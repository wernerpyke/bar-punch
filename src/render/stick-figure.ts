import type { Graphics } from 'pixi.js';
import { type Matrix, type Point, transform } from '../rig/matrix';
import type { Rigged } from '../rig/skeleton';

/** Draws the bones and joints of a fighter. For checking the rig. */
export function drawStickFigure(graphics: Graphics, rigged: Rigged, place: Matrix): void {
  const { arms, legs, pelvis, neck, parts } = rigged;
  const lines: [number, Point[]][] = [
    [0x4fc3f7, [arms.far.root, arms.far.middle, arms.far.end]],
    [0x4fc3f7, [legs.far.root, legs.far.middle, legs.far.end]],
    [0xffffff, [pelvis, neck, transform(parts.head, { x: 0, y: -25 })]],
    [0xffffff, [arms.near.root, neck, arms.far.root]],
    [0xffffff, [legs.near.root, pelvis, legs.far.root]],
    [0xff7043, [arms.near.root, arms.near.middle, arms.near.end]],
    [0xff7043, [legs.near.root, legs.near.middle, legs.near.end]],
  ];
  graphics.clear();
  for (const [color, joints] of lines) {
    const points = joints.map((joint) => transform(place, joint));
    graphics.poly(points, false).stroke({ width: 1, color });
    for (const p of points) graphics.circle(p.x, p.y, 1.1).fill(color);
  }
}
