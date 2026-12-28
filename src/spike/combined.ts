import { kick } from '../characters/donnie/moves';
import { type MoveSet, TICKS_PER_BEAT } from '../rig/move-player';
import type { Move, Pose } from '../rig/pose';
import { arm, leg, type Pair, walk } from './walk';

/**
 * Step 4B: Donnie's frames give the stance, the style and the order of the punch. The assembled
 * example gives the movement of the feet, the shift of weight and the turn of the shoulders.
 */

/** Donnie's idle, last frame: wide stance, far fist beside the head, near forearm level. */
const guard: Pose = {
  hips: { x: 0, y: -91, angle: 0 },
  lean: 0,
  twist: 0,
  head: { x: 0, y: 0, angle: 0 },
  face: 'neutral',
  swing: 0,
  nearArm: arm([12, 33]),
  farArm: arm([47, -19]),
  nearLeg: leg(-32),
  farLeg: leg(32),
  farArmInFront: false,
  nearLegInFront: false,
  deform: {},
};

/** Donnie's first frame: he sits down into the stance. The fists rise, as in the example. */
const guardLow: Pose = {
  ...guard,
  hips: { x: 2, y: -79, angle: 1 },
  lean: 3,
  head: { x: 0, y: 0.8, angle: 4 },
  swing: 5,
  nearArm: arm([21, 19]),
  farArm: arm([49, -33]),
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
  [19, 56],
  [19, 58],
  [0, 65],
  [-23, 60],
  [-42, 51],
  [-47, 49],
  [-28, 60],
  [0, 65],
];
const FORWARD_FAR: readonly Pair[] = [
  [14, 60],
  [14, 60],
  [28, 51],
  [42, 37],
  [51, 26],
  [51, 26],
  [37, 42],
  [23, 56],
];
/** Walking back keeps the guard up, because back is also the block. No reference shows this. */
const BACK_NEAR: readonly Pair[] = [
  [19, 14],
  [19, 16],
  [14, 23],
  [9, 28],
  [5, 28],
  [5, 28],
  [9, 23],
  [14, 19],
];
const BACK_FAR: readonly Pair[] = [
  [40, -14],
  [40, -14],
  [42, -19],
  [47, -26],
  [49, -30],
  [49, -30],
  [47, -23],
  [42, -19],
];

/** Donnie's frames 1 to 3: front foot up, front arm across the face, near fist far behind. */
const punchWindup: Pose = {
  ...guard,
  hips: { x: -27, y: -91, angle: -5 },
  lean: -9,
  twist: -1,
  head: { x: 1, y: 0, angle: -5 },
  swing: -12,
  nearArm: arm([-51, 28]),
  farArm: arm([-23, -19]),
  farLeg: leg(10, -34, 12),
  farArmInFront: true,
};

/** The front foot stamps down and the arm swings through. Step 5 adds Donnie's smear here. */
const punchExtend: Pose = {
  ...guard,
  hips: { x: 0, y: -84, angle: 2 },
  lean: 8,
  twist: 0.3,
  head: { x: 0, y: 0, angle: 3 },
  face: 'attacking',
  swing: -20,
  nearArm: arm([70, 23]),
  farArm: arm([9, 19]),
  nearLeg: leg(-32, 0, 12),
};

/** Donnie's frame 5: a low lunge with the far elbow high behind. The arm is straight. */
const punchHit: Pose = {
  ...punchExtend,
  hips: { x: 18, y: -73, angle: 6 },
  lean: 20,
  twist: 1,
  head: { x: 0, y: 1, angle: 9 },
  swing: 30,
  nearArm: arm([96, 21]),
  farArm: arm([-28, 23]),
  nearLeg: leg(-32, 0, 28),
};

/** Donnie's frames 6 to 8: he stays low, and the arm sinks a little. */
const punchFollow: Pose = {
  ...punchHit,
  swing: 10,
  nearArm: arm([90, 37]),
};

/** Donnie's frame 9: the arm bends before the body comes back up. */
const punchRecover: Pose = {
  ...guard,
  hips: { x: 11, y: -77, angle: 3 },
  lean: 11,
  twist: 0.6,
  head: { x: 0, y: 0.5, angle: 5 },
  swing: 5,
  nearArm: arm([56, 37]),
  farArm: arm([9, 28]),
  nearLeg: leg(-32, 0, 15),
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
    stride: 91,
    lift: 0.7,
    landing: -18,
    lean: [5, 6, 2, 1],
    head: [3, 5, 2, 1],
    hipsY: [-84, -83, -92, -90],
    hipsX: 7,
    twist: 0.15,
    swing: 5,
    nearHand: FORWARD_NEAR,
    farHand: FORWARD_FAR,
  }),
  walkBack: walk(-1, {
    base: guard,
    stride: 64,
    lift: 0.6,
    landing: -5,
    lean: [-8, -6, -4, -5],
    head: [-5, -4, -2, -3],
    hipsY: [-83, -82, -89, -87],
    hipsX: -2,
    twist: 0,
    swing: -4,
    nearHand: BACK_NEAR,
    farHand: BACK_FAR,
  }),
  punch,
  kick: kick(guard),
};
