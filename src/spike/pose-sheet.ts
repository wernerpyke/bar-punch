import { autoDetectRenderer, ColorMatrixFilter, Container, Graphics } from 'pixi.js';
import { art, opponentColours } from '../characters/donnie/art';
import { type PoseName, poses } from '../characters/donnie/poses';
import { skeleton } from '../characters/donnie/skeleton';
import { loadCharacter } from '../render/art';
import { FighterView } from '../render/fighter-view';
import { drawStickFigure } from '../render/stick-figure';
import { applyPose, placement } from '../rig/skeleton';

const titles: Record<PoseName, string> = {
  idle: 'Idle',
  walkForward: 'Walk forward',
  walkBack: 'Walk back',
  punchWindup: 'Punch: windup',
  punchHit: 'Punch: hit',
  kickLift: 'Kick: foot leaves the floor',
  kickWindup: 'Kick: windup',
  kickExtend: 'Kick: leg extends',
  kickHit: 'Kick: hit',
  advancePunch: 'Advance punch',
  retreatPunch: 'Retreat punch',
  advanceKick: 'Advance kick',
  retreatKick: 'Retreat kick',
  block: 'Block',
  parry: 'Parry',
  hitHead: 'Hit in the head',
  hitBody: 'Hit in the body',
  knockoutAirborne: 'Knockout: airborne',
  knockoutStill: 'Knockout: still',
};

/** Size of one picture, in units, and the place of the fighter in it. */
const WIDTH = 118;
const HEIGHT = 76;
const FEET = { x: 50, y: 71 };

const phone = Math.min(window.innerWidth, 390) / 180;
const scales = [phone, phone * 2.2];
const density = window.devicePixelRatio;

const renderer = await autoDetectRenderer({
  preference: 'webgl',
  antialias: true,
  backgroundAlpha: 0,
});
const sets = await Promise.all(
  scales.map((scale) =>
    Promise.all([
      loadCharacter(art, scale * density),
      loadCharacter(art, scale * density, opponentColours),
    ]),
  ),
);

const input = (id: string) => document.getElementById(id) as HTMLInputElement;
const switches = ['opponent', 'bones', 'silhouette'].map(input);
// For example pose-sheet.html?bones
for (const box of switches) {
  box.checked = new URLSearchParams(location.search).has(box.id);
  box.addEventListener('change', drawSheet);
}

function drawPicture(name: PoseName, size: number): HTMLCanvasElement {
  const scale = scales[size] ?? 1;
  const opponent = input('opponent').checked;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(WIDTH * scale * density);
  canvas.height = Math.round(HEIGHT * scale * density);
  canvas.style.width = `${canvas.width / density}px`;

  const pose = poses[name];
  const rigged = applyPose(skeleton, pose);
  const place = placement(opponent ? { x: WIDTH - FEET.x, y: FEET.y } : FEET, opponent ? -1 : 1);
  const root = new Container();
  const world = new Container();
  world.scale.set(scale * density);
  root.addChild(world);
  world.addChild(new Graphics().rect(0, FEET.y - 4, WIDTH, HEIGHT).fill(0x4a3929));

  const images = sets[size]?.[opponent ? 1 : 0];
  if (!images) throw new Error('No images');
  const view = new FighterView(images);
  view.update(pose, rigged, place);
  if (input('silhouette').checked) {
    const black = new ColorMatrixFilter();
    black.brightness(0, false);
    view.container.filters = [black];
  }
  world.addChild(view.container);
  if (input('bones').checked) {
    view.container.alpha = 0.35;
    const bones = new Graphics();
    drawStickFigure(bones, rigged, place);
    world.addChild(bones);
  }

  renderer.resize(canvas.width, canvas.height);
  renderer.render(root);
  canvas.getContext('2d')?.drawImage(renderer.canvas as HTMLCanvasElement, 0, 0);
  root.destroy({ children: true });
  return canvas;
}

function drawSheet(): void {
  const figures = (Object.keys(poses) as PoseName[]).map((name) => {
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = titles[name];
    figure.append(caption, ...scales.map((_, size) => drawPicture(name, size)));
    return figure;
  });
  document.getElementById('sheet')?.replaceChildren(...figures);
}

drawSheet();
