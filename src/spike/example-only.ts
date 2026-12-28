import { kick } from '../characters/donnie/moves';
import { type MoveSet, TICKS_PER_BEAT } from '../rig/move-player';
import type { Move, Pose } from '../rig/pose';
import { arm, leg, type Pair, walk } from './walk';

/**
 * Step 4A: moves made only from the assembled example, without Donnie's frames. Hand positions are
 * measured in the example as a part of its arm length. The feet are further apart than in the
 * example, because Donnie's shoes are almost as long as his legs.
 */

/** Idle, first frame: the top of the bob. */
const guard: Pose = {
  hips: { x: 0, y: -92, angle: 0 },
  lean: 0,
  twist: 0,
  head: { x: 0, y: 0, angle: 0 },
  face: 'neutral',
  swing: 0,
  nearArm: arm([9, 47]),
  farArm: arm([28, 40]),
  nearLeg: leg(-14),
  farLeg: leg(16),
  farArmInFront: false,
  nearLegInFront: false,
  deform: {},
};

/** Idle, last frame: the body sinks and leans in a little, and the fists rise. */
const guardLow: Pose = {
  ...guard,
  hips: { x: 4, y: -85, angle: 1 },
  lean: 4,
  head: { x: 0, y: 0.4, angle: 6 },
  swing: 4,
  nearArm: arm([28, 23]),
  farArm: arm([37, 21]),
};

/** Lowest exactly on the beat. The drop speeds up, so that the beat is a clear stop. */
const idle: Move = {
  keys: [
    { tick: 0, pose: guardLow, ease: 'inOut' },
    { tick: 16, pose: guard, ease: 'in' },
  ],
  length: TICKS_PER_BEAT,
  loop: true,
};

/** The hands in the eight quarters of two steps. */
const NEAR_HAND: readonly Pair[] = [
  [42, 70],
  [37, 74],
  [5, 91],
  [-23, 88],
  [-44, 79],
  [-51, 72],
  [-33, 84],
  [0, 91],
];
const FAR_HAND: readonly Pair[] = [
  [0, 88],
  [5, 88],
  [23, 86],
  [47, 77],
  [60, 63],
  [56, 60],
  [37, 79],
  [14, 88],
];
/** Low when a foot lands, high when the other foot passes. */
const HIPS_Y = [-85, -83, -91, -89] as const;

/** Punch_Still, first frame: the near shoulder is back and the elbow behind the body. */
const punchWindup: Pose = {
  ...guard,
  hips: { x: -7, y: -89, angle: 0 },
  lean: 5,
  twist: -0.8,
  head: { x: 0, y: 0, angle: 8 },
  swing: -8,
  nearArm: arm([0, 37]),
  farArm: arm([28, 23]),
};

/** Frame 5 of 7: the body is already over the front foot, and the arm is not yet straight. */
const punchExtend: Pose = {
  ...guard,
  hips: { x: 11, y: -87, angle: 2 },
  lean: 10,
  twist: 0.3,
  head: { x: 0, y: 0.5, angle: 13 },
  face: 'attacking',
  swing: 5,
  nearArm: arm([74, 42]),
  farArm: arm([19, 51]),
  nearLeg: leg(-14, 0, 10),
};

/** Last frame: the arm is straight at the height of the shoulder. The far fist is at the ribs. */
const punchHit: Pose = {
  ...punchExtend,
  hips: { x: 20, y: -85, angle: 3 },
  lean: 14,
  twist: 0.8,
  head: { x: 0, y: 1, angle: 20 },
  swing: 18,
  nearArm: arm([99, 0]),
  farArm: arm([19, 60]),
  nearLeg: leg(-14, 0, 18),
};

const punch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    { tick: 7, pose: punchWindup, ease: 'hold' },
    { tick: 10, pose: punchExtend, ease: 'hold' },
    { tick: 12, pose: punchHit, ease: 'hold' },
    { tick: 18, pose: punchHit, ease: 'inOut' },
    { tick: 30, pose: guard, ease: 'hold' },
  ],
  length: 30,
  loop: false,
};

export const exampleOnly: MoveSet = {
  idle,
  walkForward: walk(1, {
    base: guard,
    landing: -5,
    hipsY: HIPS_Y,
    twist: 0,
    nearHand: NEAR_HAND,
    farHand: FAR_HAND,
    stride: 73,
    lift: 1,
    lean: [8, 10, 4, 3],
    head: [5, 10, 5, 4],
    hipsX: 5,
    swing: 5,
  }),
  walkBack: walk(-1, {
    base: guard,
    landing: -5,
    hipsY: HIPS_Y,
    twist: 0,
    nearHand: NEAR_HAND,
    farHand: FAR_HAND,
    stride: 59,
    lift: 0.8,
    lean: [-8, -6, -4, -5],
    head: [-7, -5, -3, -4],
    hipsX: -2,
    swing: -4,
  }),
  punch,
  kick: kick(guard),
};
