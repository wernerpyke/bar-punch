import type { Graphics } from 'pixi.js';
import type { EffectKind, Shape } from '../rig/effects';
import { type Matrix, multiply, type Point, rotation, transform } from '../rig/matrix';
import { OUTLINE_COLOUR } from './art';

/** A star with straight sides. The first point is at the top, one unit from the middle. */
const star = (points: number, inner: number): Point[] =>
  Array.from({ length: points * 2 }, (_, i) => {
    const turn = (i * Math.PI) / points;
    const far = i % 2 ? inner : 1;
    return { x: Math.sin(turn) * far, y: -Math.cos(turn) * far };
  });

/** Points to the right, in the direction of flight. */
const drop: Point[] = [
  { x: -0.7, y: 0 },
  { x: 0.05, y: -0.32 },
  { x: 0.42, y: -0.2 },
  { x: 0.5, y: 0.08 },
  { x: 0.2, y: 0.34 },
];
const tooth: Point[] = [
  { x: -0.4, y: -0.5 },
  { x: 0, y: -0.36 },
  { x: 0.4, y: -0.5 },
  { x: 0.42, y: 0.05 },
  { x: 0.26, y: 0.55 },
  { x: 0.02, y: 0.15 },
  { x: -0.24, y: 0.55 },
  { x: -0.42, y: 0.05 },
];

const LOOKS: Readonly<Record<EffectKind, { shape: Point[]; colour: number }>> = {
  burst: { shape: star(9, 0.55), colour: 0xffd95a },
  sweat: { shape: drop, colour: 0x9fdcff },
  spit: { shape: drop, colour: 0xeaf7ff },
  tooth: { shape: tooth, colour: 0xfffaf0 },
  dizzy: { shape: star(5, 0.45), colour: 0xffd95a },
};
/** The bright middle of a burst. */
const CORE = star(7, 0.5);

export function drawEffects(graphics: Graphics, shapes: readonly Shape[], fighter: Matrix): void {
  for (const { kind, place, angle, size } of shapes) {
    const { shape, colour } = LOOKS[kind];
    const m = multiply(fighter, rotation(place, angle));
    const at = (scale: number) => (p: Point) => transform(m, { x: p.x * scale, y: p.y * scale });
    const points = shape.map(at(size));
    // A thinner line around a small drop, or only a black dot is left.
    const width = Math.min(1.6, size * 0.4);
    graphics.poly(points).stroke({ color: OUTLINE_COLOUR, width, join: 'miter' });
    graphics.poly(points).fill(colour);
    if (kind === 'burst') graphics.poly(CORE.map(at(size * 0.55))).fill(0xffffff);
  }
}
