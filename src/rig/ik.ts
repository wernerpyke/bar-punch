import type { Point } from './matrix';

/** The side of the line from root to target on which the middle joint lies. 1 is clockwise. */
export type Bend = 1 | -1;

export interface Limb {
  readonly root: Point;
  readonly middle: Point;
  readonly end: Point;
}

/**
 * Two-bone inverse kinematics. The bone lengths never change. A target that is too far or too
 * close moves to the nearest distance the limb can reach.
 */
export function solveLimb(
  root: Point,
  target: Point,
  upper: number,
  lower: number,
  bend: Bend,
): Limb {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const wanted = Math.hypot(dx, dy);
  // A target exactly on the root has no direction. Point down, as a relaxed limb does.
  const ux = wanted > 0 ? dx / wanted : 0;
  const uy = wanted > 0 ? dy / wanted : 1;
  const reach = Math.min(Math.max(wanted, Math.abs(upper - lower)), upper + lower);

  // Distance along the line to the point beside the middle joint, and out from the line to it.
  const along = reach > 0 ? (upper * upper - lower * lower + reach * reach) / (2 * reach) : 0;
  const out = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;

  return {
    root,
    middle: { x: root.x + ux * along - uy * out, y: root.y + uy * along + ux * out },
    end: { x: root.x + ux * reach, y: root.y + uy * reach },
  };
}
