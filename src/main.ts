import { Application, Container, Graphics } from 'pixi.js';
import { opponentColours } from './characters/donnie/art';
import { BeatClock, TICKS_PER_SECOND } from './clock';
import { Controls } from './controls';
import { loadCharacter } from './render/art';
import { FighterView } from './render/fighter-view';
import { type Intent, MovePlayer } from './rig/move-player';
import { applyPose, legLength, NORMAL, type Proportions, placement } from './rig/skeleton';
import { type Fighter, fighters } from './spike/fighters';
import { Panel } from './spike/panel';

/** The stage shows a square of this many units. A fighter is 64 units high. */
const VIEW = 180;
const FLOOR = 150;
/** The nearest that a fighter can come to the edge and to the opponent. */
const EDGE = 25;
const NEAREST = 42;
const START_X = 55;
const OPPONENT_X = 125;

const START_BPM = 120;
const STILL: Intent = { direction: 0, attack: null };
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
    background: 0x6b5a45,
  });
  stage.append(app.canvas);

  const world = new Container();
  // Plain wall and floor. Step 6 of the spike replaces them with the bar.
  world.addChild(new Graphics().rect(0, FLOOR - 12, VIEW, VIEW).fill(0x4a3929));
  app.stage.addChild(world);

  const pixelsPerUnit = (stage.clientWidth * window.devicePixelRatio) / VIEW;
  const rival = fighters[0];
  const opponentView = new FighterView(
    await loadCharacter(rival.art, pixelsPerUnit, opponentColours),
  );
  world.addChild(opponentView.container);
  const playerViews = new Map<Fighter, FighterView>();
  for (const each of fighters) {
    const view = new FighterView(await loadCharacter(each.art, pixelsPerUnit));
    view.container.visible = each === rival;
    world.addChild(view.container);
    playerViews.set(each, view);
  }
  let fighter: Fighter = rival;

  const clock = new BeatClock(START_BPM);
  const player = new MovePlayer(fighter.moves, clock);
  const opponent = new MovePlayer(rival.moves, clock);
  const controls = new Controls();
  let playerX = START_X;
  let proportions: Proportions = NORMAL;

  const tick = (intent: Intent) => {
    clock.advance();
    const x = playerX + (player.step(intent) * legLength(fighter.skeleton)) / 100;
    playerX = Math.min(Math.max(x, EDGE), OPPONENT_X - NEAREST);
    opponent.step(STILL);
  };
  const draw = () => {
    for (const [view, skeleton, { pose }, x, facing] of [
      [playerViews.get(fighter), fighter.skeleton, player, playerX, 1],
      [opponentView, rival.skeleton, opponent, OPPONENT_X, -1],
    ] as const) {
      const rigged = applyPose(skeleton, pose, proportions);
      view?.update(pose, rigged, placement({ x, y: FLOOR }, facing));
    }
  };

  const panel = parameters.has('panel')
    ? new Panel(clock, player, {
        step: () => tick(panel?.intent(controls.read()) ?? STILL),
        reset: () => {
          playerX = START_X;
        },
        setFighter: (chosen) => {
          fighter = chosen;
          player.moves = chosen.moves;
          for (const [each, { container }] of playerViews) container.visible = each === chosen;
        },
        setProportions: (changed) => {
          proportions = changed;
        },
      })
    : undefined;

  // Half a tick of slack: on a 60 Hz screen, small timing errors then never skip or double a tick.
  let pending = 0.5;
  app.ticker.add(({ deltaMS, elapsedMS }) => {
    pending += (deltaMS / 1000) * TICKS_PER_SECOND * (panel?.speed ?? 1);
    for (; pending >= 1; pending--) {
      const input = controls.read();
      tick(panel?.intent(input) ?? input);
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
