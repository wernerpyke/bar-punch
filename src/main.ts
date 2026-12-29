import { Application, Container } from 'pixi.js';
import {
  cameraX,
  EDGE,
  FLOOR,
  insideRoom,
  lyingSpace,
  type Place,
  pulse,
  ROOM,
  VIEW,
} from './camera';
import { type Fighter, fighters } from './characters/fighters';
import { BeatClock, TICKS_PER_SECOND } from './clock';
import { Controls } from './controls';
import { loadCharacter } from './render/art';
import { BarView, CEILING_COLOUR } from './render/bar';
import { FighterView } from './render/fighter-view';
import { contactPoint } from './rig/contact';
import { effectsOf, lostHat } from './rig/effects';
import type { Point } from './rig/matrix';
import { type Intent, MovePlayer, type Reaction } from './rig/move-player';
import { rigid } from './rig/pose';
import { applyPose, legLength, NORMAL, type Proportions, placement } from './rig/skeleton';
import { smearOf } from './rig/smear';
import { Panel } from './spike/panel';
import { SCENE_LENGTH, Scene, STILL } from './spike/scene';

/** The nearest that a fighter can come to the opponent. */
const NEAREST = 42;
/** Between the fighters at the start. */
const START_DISTANCE = 70;
/** Then both fighters are visible, wherever they stand. */
const FURTHEST = VIEW - 2 * EDGE;

const START_BPM = 120;
const parameters = new URLSearchParams(location.search);

const element = <T extends HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`Missing element: ${selector}`);
  return found;
};

async function start(): Promise<void> {
  const stage = element('#stage');
  const app = new Application();
  await app.init({
    preference: 'webgl',
    width: stage.clientWidth,
    height: stage.clientHeight,
    resolution: window.devicePixelRatio,
    autoDensity: true,
    antialias: true,
    background: CEILING_COLOUR,
  });
  stage.append(app.canvas);

  const world = new Container();
  const bar = new BarView();
  /** The fighters, in units of the room. */
  const actors = new Container({ sortableChildren: true });
  world.addChild(bar.container, actors);
  app.stage.addChild(world);

  const pixelsPerUnit = (stage.clientWidth * window.devicePixelRatio) / VIEW;
  /** The views of all fighters for one side. */
  const loadSide = async (layer: number, colours: (each: Fighter) => Fighter['rightColours']) => {
    const views = new Map<Fighter, FighterView>();
    for (const each of fighters) {
      const view = new FighterView(await loadCharacter(each.art, pixelsPerUnit, colours(each)));
      view.container.visible = each === fighters[0];
      view.container.zIndex = layer;
      actors.addChild(view.container);
      views.set(each, view);
    }
    return views;
  };
  const showOnly = (views: ReadonlyMap<Fighter, FighterView>, chosen: Fighter) => {
    for (const [each, { container }] of views) container.visible = each === chosen;
  };
  const opponentViews = await loadSide(1, (each) => each.rightColours);
  const playerViews = await loadSide(2, () => undefined);
  let fighter: Fighter = fighters[0];
  let rival: Fighter = fighters[0];

  const clock = new BeatClock(START_BPM);
  const player = new MovePlayer(fighter.moves, clock);
  const opponent = new MovePlayer(rival.moves, clock);
  const controls = new Controls();
  /** The middle between the fighters at the start. */
  let place = ROOM / 2;
  let playerX = place - START_DISTANCE / 2;
  let opponentX = place + START_DISTANCE / 2;
  let scene: { readonly script: Scene; readonly leftAttacks: boolean; tick: number } | null = null;
  let blow: Point | null = null;
  let proportions: Proportions = NORMAL;

  const reset = () => {
    playerX = place - START_DISTANCE / 2;
    opponentX = place + START_DISTANCE / 2;
    scene = null;
    player.reset();
    opponent.reset();
  };
  const movePlayer = (intent: Intent, reaction: Reaction | null = null) => {
    playerX += (player.step(intent, reaction) * legLength(fighter.skeleton)) / 100;
  };
  const moveOpponent = (intent: Intent, reaction: Reaction | null = null) => {
    opponentX -= (opponent.step(intent, reaction) * legLength(rival.skeleton)) / 100;
  };
  const placeOf = (x: number, { moves, move, pose }: MovePlayer, { skeleton }: Fighter): Place => ({
    x,
    behind: moves[move].stays ? lyingSpace(skeleton, pose) : EDGE,
  });
  /** Where the attack lands, relative to the other fighter. They face each other. */
  const landing = ({ moves, move }: MovePlayer, { skeleton }: Fighter): Point | null => {
    const { contact, travel = 0, length } = moves[move];
    if (!contact) return null;
    const { x, y } = contactPoint(skeleton, moves[move], contact);
    const walked = (((travel * contact.tick) / length) * legLength(skeleton)) / 100;
    return { x: opponentX - playerX - (x - walked), y };
  };
  const tick = (input: Intent) => {
    const beat = Math.floor(clock.beat);
    clock.advance();
    const chosen = panel?.scene;
    if (!chosen) {
      movePlayer(panel?.intent(input) ?? input);
      playerX = Math.max(playerX, EDGE, opponentX - FURTHEST);
      playerX = Math.min(playerX, opponentX - NEAREST);
      moveOpponent(STILL);
      return;
    }
    // A scene starts on a beat, like the attacks that repeat.
    if (Math.floor(clock.beat) !== beat && (scene?.tick ?? SCENE_LENGTH) >= SCENE_LENGTH) {
      const pair = chosen.leftAttacks ? ([fighter, rival] as const) : ([rival, fighter] as const);
      const script = new Scene(...pair, chosen.intent, chosen.result);
      reset();
      playerX = place - script.distance / 2;
      opponentX = place + script.distance / 2;
      scene = { script, leftAttacks: chosen.leftAttacks, tick: 0 };
    }
    const { attacker, defender } = scene?.script.commands(scene.tick++) ?? {};
    const [left, right] = scene?.leftAttacks ? [attacker, defender] : [defender, attacker];
    movePlayer(left?.intent ?? STILL, left?.reaction);
    moveOpponent(right?.intent ?? STILL, right?.reaction);
    playerX = insideRoom(placeOf(playerX, player, fighter), 'left');
    opponentX = insideRoom(placeOf(opponentX, opponent, rival), 'right');
    if (right?.reaction) blow = landing(player, fighter);
    else if (left?.reaction) blow = landing(opponent, rival);
  };
  const draw = () => {
    const camera = cameraX(placeOf(playerX, player, fighter), placeOf(opponentX, opponent, rival));
    actors.x = -camera;
    bar.update(camera, (panel?.lantern ?? true) ? pulse(clock.beat) : 0.5);
    const opponentView = opponentViews.get(rival);
    // The player is layer 2.
    if (opponentView) {
      opponentView.container.zIndex = opponent.priority > player.priority ? 3 : 1;
    }
    const elastic = panel?.elastic ?? true;
    for (const [view, skeleton, mover, x, facing] of [
      [playerViews.get(fighter), fighter.skeleton, player, playerX, 1],
      [opponentView, rival.skeleton, opponent, opponentX, -1],
    ] as const) {
      const pose = elastic ? mover.pose : rigid(mover.pose);
      const [move, time] = [mover.moves[mover.move], mover.moveTick];
      const extras = {
        smear: elastic ? smearOf(skeleton, move, time) : null,
        effects: effectsOf(skeleton, move, time, blow),
        hat: lostHat(skeleton, move, time),
      };
      const rigged = applyPose(skeleton, pose, proportions);
      view?.update(pose, rigged, placement({ x, y: FLOOR }, facing), extras);
    }
  };

  const panel = parameters.has('panel')
    ? new Panel(
        clock,
        player,
        {
          step: () => tick(controls.read()),
          toStart: () => {
            playerX = place - START_DISTANCE / 2;
          },
          setPlace: (middle) => {
            place = middle;
            reset();
          },
          reset,
          setLeft: (chosen) => {
            fighter = chosen;
            player.moves = chosen.moves;
            reset();
            showOnly(playerViews, chosen);
          },
          setRight: (chosen) => {
            rival = chosen;
            opponent.moves = chosen.moves;
            reset();
            showOnly(opponentViews, chosen);
          },
          setProportions: (changed) => {
            proportions = changed;
          },
        },
        parameters,
      )
    : undefined;
  for (let i = 0; i < (panel?.startTick ?? 0); i++) tick(STILL);

  // Half a tick of slack: on a 60 Hz screen, small timing errors then never skip or double a tick.
  let pending = 0.5;
  app.ticker.add(({ deltaMS, elapsedMS }) => {
    pending += (deltaMS / 1000) * TICKS_PER_SECOND * (panel?.speed ?? 1);
    for (; pending >= 1; pending--) {
      tick(controls.read());
    }
    draw();
    panel?.update(elapsedMS);
  });

  const resize = () => {
    app.renderer.resize(stage.clientWidth, stage.clientHeight);
    world.scale.set(stage.clientWidth / VIEW);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  // For the screenshot script.
  stage.dataset.ready = 'true';
}

/** Add ?measure to the address to show how much room the phone gives us. */
function showMeasurements(): void {
  const output = document.createElement('pre');
  output.id = 'measure';
  document.body.append(output);
  const update = () => {
    const stage = element('#stage').getBoundingClientRect();
    const controls = element('#controls').getBoundingClientRect();
    output.textContent =
      `window ${window.innerWidth} x ${window.innerHeight}, screen ${screen.width} x ${screen.height}\n` +
      `stage ${Math.round(stage.width)}, controls ${Math.round(controls.height)}`;
  };
  window.addEventListener('resize', update);
  update();
}

if (parameters.has('measure')) showMeasurements();
await start();
