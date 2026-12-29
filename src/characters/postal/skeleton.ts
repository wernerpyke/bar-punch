import type { Skeleton } from '../../rig/skeleton';

/** Postal, a postman: a small, thin fighter with long limbs and a small head. About 57 units high. */
export const skeleton: Skeleton = {
  shoulder: {
    near: { x: -5, y: -15, forward: 9, back: -2 },
    far: { x: 5, y: -15, forward: -8, back: 1 },
  },
  hip: {
    near: { x: -2.5, y: 0, forward: 4, back: -1 },
    far: { x: 2.5, y: 0, forward: -4, back: 1 },
  },
  neck: { x: 0.5, y: -17, forward: 2, back: -1 },
  cheek: { x: 7.5, y: -8 },
  // His bag, hanging from the strap. The pivot is high, so that the bag swings far.
  ornament: { joint: { x: -3.5, y: -7, forward: 4, back: -1 }, nearSide: true },
  // His cap.
  headdress: { joint: { x: 0, y: -12 }, hovers: false },
  upperArm: 12.5,
  hand: 9,
  forearm: 14,
  thigh: 13,
  shin: 14,
  shoe: { heel: -5, toe: 8.5 },
};
