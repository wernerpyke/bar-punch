import type { Skeleton } from '../../rig/skeleton';

/** A standing Paycheck is 64 units high. The head is about 40% of that. */
export const skeleton: Skeleton = {
  shoulder: {
    near: { x: -12, y: -17.5, forward: 20, back: -3 },
    far: { x: 11.5, y: -17.5, forward: -18, back: 2 },
  },
  hip: {
    near: { x: -5.5, y: 0, forward: 8, back: -1 },
    far: { x: 5.5, y: 0, forward: -8, back: 1 },
  },
  neck: { x: 0.5, y: -20, forward: 3, back: -1 },
  cheek: { x: 14, y: -9 },
  // His tie.
  ornament: { joint: { x: 4.5, y: -20, forward: 7, back: -4 }, nearSide: false },
  upperArm: 9,
  hand: 12,
  forearm: 12.5,
  thigh: 10,
  shin: 12,
  shoe: { heel: -6.6, toe: 9.9 },
};
