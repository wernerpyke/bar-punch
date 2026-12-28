import { Application, Container, Graphics } from 'pixi.js';
import { art, opponentColours } from './characters/donnie/art';
import { skeleton } from './characters/donnie/skeleton';
import { BeatClock, TICKS_PER_SECOND } from './clock';
import { Controls } from './controls';
import { loadCharacter } from './render/art';
import { FighterView } from './render/fighter-view';
import { type Intent, MovePlayer } from './rig/move-player';
import { applyPose, NORMAL, type Proportions, placement } from './rig/skeleton';
import { moveSets } from './spike/move-sets';
import { Panel } from './spike/panel';

/** The stage shows a square of this many units. A fighter is 64 units high. */
const VIEW = 180;
const FLOOR = 150;
/** The nearest that a fighter can come to the edge and to the opponent. */
const EDGE = 25;
const NEAREST = 42;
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
  const fighters = await Promise.all([
    loadCharacter(art, pixelsPerUnit),
    loadCharacter(art, pixelsPerUnit, opponentColours),
  ]);
  const [playerView, opponentView] = fighters.map((images) => new FighterView(images));
  if (!playerView || !opponentView) throw new Error('A fighter is missing');
  world.addChild(opponentView.container, playerView.container);

  const clock = new BeatClock(START_BPM);
  const player = new MovePlayer(moveSets[0].moves, clock);
  const opponent = new MovePlayer(moveSets[0].moves, clock);
  const controls = new Controls();
  let playerX = 55;
  let proportions: Proportions = NORMAL;

  const tick = (intent: Intent) => {
    clock.advance();
    const x = playerX + player.step(intent);
    playerX = Math.min(Math.max(x, EDGE), OPPONENT_X - NEAREST);
    opponent.step(STILL);
  };
  const draw = () => {
    for (const [view, { pose }, x, facing] of [
      [playerView, player, playerX, 1],
      [opponentView, opponent, OPPONENT_X, -1],
    ] as const) {
      const rigged = applyPose(skeleton, pose, proportions);
      view.update(pose, rigged, placement({ x, y: FLOOR }, facing));
    }
  };

  const panel = parameters.has('panel')
    ? new Panel(clock, player, {
        step: () => tick(panel?.intent(controls.read()) ?? STILL),
        setMoves: (moves) => {
          player.moves = opponent.moves = moves;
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
