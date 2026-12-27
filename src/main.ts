import { Application, Container, Graphics } from 'pixi.js';
import { art, opponentColours } from './characters/donnie/art';
import { poses } from './characters/donnie/poses';
import { skeleton } from './characters/donnie/skeleton';
import { loadCharacter } from './render/art';
import { FighterView } from './render/fighter-view';
import { applyPose, placement } from './rig/skeleton';

/** The stage shows a square of this many units. A fighter is 64 units high. */
const VIEW = 180;
const FLOOR = 150;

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
  const places = [placement({ x: 55, y: FLOOR }, 1), placement({ x: 125, y: FLOOR }, -1)];
  const rigged = applyPose(skeleton, poses.idle);
  fighters.forEach((images, i) => {
    const place = places[i];
    if (!place) return;
    const view = new FighterView(images);
    view.update(poses.idle, rigged, place);
    world.addChild(view.container);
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

if (new URLSearchParams(location.search).has('measure')) showMeasurements();
await start();
