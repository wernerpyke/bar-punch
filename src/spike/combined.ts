import { kick } from '../characters/donnie/moves';
import { type MoveSet, TICKS_PER_BEAT } from '../rig/move-player';
import type { Move, Pose } from '../rig/pose';
import { arm, heelUp, leg, type Pair, walk } from './walk';

/**
 * Step 4B: Donnie's frames give the stance, the style and the order of the punch. The assembled
 * example gives the movement of the feet, the shift of weight and the turn of the shoulders.
 */

/** Donnie's idle, last frame: wide stance, far fist beside the head, near forearm level. */
const guard: Pose = {
  hips: { x: 0, y: -20, angle: 0 },
  lean: 0,
  twist: 0,
  head: { x: 0, y: 0, angle: 0 },
  face: 'neutral',
  tie: 0,
  nearArm: arm([2.5, 7]),
  farArm: arm([10, -4]),
  nearLeg: leg(-12.5),
  farLeg: leg(12.5),
  farArmInFront: false,
  nearLegInFront: false,
  deform: {},
};

/** Donnie's first frame: he sits down into the stance. The fists rise, as in the example. */
const guardLow: Pose = {
  ...guard,
  hips: { x: 0.5, y: -17.4, angle: 1 },
  lean: 3,
  head: { x: 0, y: 0.8, angle: 4 },
  tie: 5,
  nearArm: arm([4.5, 4]),
  farArm: arm([10.5, -7]),
};

/** The same timing as in 4A, so that only the poses differ. */
const idle: Move = {
  keys: [
    { tick: 0, pose: guardLow, ease: 'inOut' },
    { tick: 16, pose: guard, ease: 'in' },
  ],
  length: TICKS_PER_BEAT,
  loop: true,
};

/** Donnie walks with his elbows out and his hands at the waist. */
const FORWARD_NEAR: readonly Pair[] = [
  [4, 12],
  [4, 12.5],
  [0, 14],
  [-5, 13],
  [-9, 11],
  [-10, 10.5],
  [-6, 13],
  [0, 14],
];
const FORWARD_FAR: readonly Pair[] = [
  [3, 13],
  [3, 13],
  [6, 11],
  [9, 8],
  [11, 5.5],
  [11, 5.5],
  [8, 9],
  [5, 12],
];
/** Walking back keeps the guard up, because back is also the block. No reference shows this. */
const BACK_NEAR: readonly Pair[] = [
  [4, 3],
  [4, 3.5],
  [3, 5],
  [2, 6],
  [1, 6],
  [1, 6],
  [2, 5],
  [3, 4],
];
const BACK_FAR: readonly Pair[] = [
  [8.5, -3],
  [8.5, -3],
  [9, -4],
  [10, -5.5],
  [10.5, -6.5],
  [10.5, -6.5],
  [10, -5],
  [9, -4],
];

/** Donnie's frames 1 to 3: front foot up, front arm across the face, near fist far behind. */
const punchWindup: Pose = {
  ...guard,
  hips: { x: -6, y: -20, angle: -5 },
  lean: -9,
  twist: -1,
  head: { x: 1, y: 0, angle: -5 },
  tie: -12,
  nearArm: arm([-11, 6]),
  farArm: arm([-5, -4]),
  farLeg: leg(8, -9.5, 12),
  farArmInFront: true,
};

/** The front foot stamps down and the arm swings through. Step 5 adds Donnie's smear here. */
const punchExtend: Pose = {
  ...guard,
  hips: { x: 0, y: -18.5, angle: 2 },
  lean: 8,
  twist: 0.3,
  head: { x: 0, y: 0, angle: 3 },
  face: 'attacking',
  tie: -20,
  nearArm: arm([15, 5]),
  farArm: arm([2, 4]),
  nearLeg: heelUp(-12.5, 12),
};

/** Donnie's frame 5: a low lunge with the far elbow high behind. The arm is straight. */
const punchHit: Pose = {
  ...punchExtend,
  hips: { x: 4, y: -16, angle: 6 },
  lean: 20,
  twist: 1,
  head: { x: 0, y: 1, angle: 9 },
  tie: 30,
  nearArm: arm([20.7, 4.5]),
  farArm: arm([-6, 5]),
  nearLeg: heelUp(-12.5, 28),
};

/** Donnie's frames 6 to 8: he stays low, and the arm sinks a little. */
const punchFollow: Pose = {
  ...punchHit,
  tie: 10,
  nearArm: arm([19.3, 8]),
};

/** Donnie's frame 9: the arm bends before the body comes back up. */
const punchRecover: Pose = {
  ...guard,
  hips: { x: 2.5, y: -17, angle: 3 },
  lean: 11,
  twist: 0.6,
  head: { x: 0, y: 0.5, angle: 5 },
  tie: 5,
  nearArm: arm([12, 8]),
  farArm: arm([2, 6]),
  nearLeg: heelUp(-12.5, 15),
};

/** The hit is on the same tick as in 4A. */
const punch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    { tick: 6, pose: punchWindup, ease: 'hold' },
    { tick: 10, pose: punchExtend, ease: 'hold' },
    { tick: 12, pose: punchHit, ease: 'linear' },
    { tick: 18, pose: punchFollow, ease: 'in' },
    { tick: 23, pose: punchRecover, ease: 'out' },
    { tick: 30, pose: guard, ease: 'hold' },
  ],
  length: 30,
  loop: false,
};

export const combined: MoveSet = {
  idle,
  walkForward: walk(1, {
    base: guard,
    stride: 20,
    lift: 0.7,
    landing: -18,
    lean: [5, 6, 2, 1],
    head: [3, 5, 2, 1],
    hipsY: [-18.4, -18.2, -20.2, -19.8],
    hipsX: 1.5,
    twist: 0.15,
    tie: 5,
    nearHand: FORWARD_NEAR,
    farHand: FORWARD_FAR,
  }),
  walkBack: walk(-1, {
    base: guard,
    stride: 14,
    lift: 0.6,
    landing: -5,
    lean: [-8, -6, -4, -5],
    head: [-5, -4, -2, -3],
    hipsY: [-18.2, -18, -19.6, -19.2],
    hipsX: -0.5,
    twist: 0,
    tie: -4,
    nearHand: BACK_NEAR,
    farHand: BACK_FAR,
  }),
  punch,
  kick: kick(guard),
};
