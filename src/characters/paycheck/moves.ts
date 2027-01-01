import { type MoveSet, TICKS_PER_BEAT } from '../../rig/move-player';
import type { Move, Pose } from '../../rig/pose';
import { punchElastic } from '../shared/elastic';
import { type KickPoses, kick } from '../shared/kick';
import { reactions } from '../shared/reactions';
import { arm, leg, type Pair, walk } from '../shared/walk';

/**
 * Paycheck is heavy: a wide stance, a stamp and a low lunge. The old `donnie` frames give the stance, the style and the order of the punch. The assembled
 * example gives the movement of the feet, the shift of weight and the turn of the shoulders.
 */

/** Last frame of the old `donnie` idle: wide stance, far fist beside the head, near forearm level. */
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

/** First frame of the old `donnie` idle: he sits down into the stance. The fists rise, as in the example. */
const guardLow: Pose = {
  ...guard,
  hips: { x: 2, y: -79, angle: 1 },
  lean: 3,
  head: { x: 0, y: 0.8, angle: 4 },
  swing: 5,
  nearArm: arm([21, 19]),
  farArm: arm([49, -33]),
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

/** Paycheck walks with his elbows out and his hands at the waist. */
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

/** Frames 1 to 3 of the old `donnie` punch: front foot up, front arm across the face, near fist far behind. */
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

/** The front foot stamps down and the arm swings through. */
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

/** Frame 5 of the old `donnie` punch: a low lunge with the far elbow high behind. The arm is straight. */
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

/** Frames 6 to 8 of the old `donnie` punch: he stays low, and the arm sinks a little. */
const punchFollow: Pose = {
  ...punchHit,
  swing: 10,
  nearArm: arm([90, 37]),
};

/** Frame 9 of the old `donnie` punch: the arm bends before the body comes back up. */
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

/** The hit is on tick 12 in every punch. */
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
  contact: { tick: 12, limb: 'fist' },
  elastic: punchElastic,
  smear: [6, 10],
};

/** The stamp goes far forward, and the whole body falls into the punch. The rear foot follows. */
const ADVANCE = 45;
const advanceHit: Pose = {
  ...punchHit,
  hips: { x: 34, y: -68, angle: 10 },
  lean: 30,
  twist: 0.8,
  head: { x: 0, y: 1, angle: 14 },
  swing: 40,
  nearLeg: leg(-32, 0, 45),
  farLeg: leg(32 + ADVANCE),
};
const advancePunch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    { tick: 6, pose: { ...punchWindup, farArm: arm([30, -14]), farArmInFront: false }, ease: 'in' },
    {
      tick: 10,
      pose: {
        ...punchExtend,
        hips: { x: 22, y: -82, angle: 5 },
        lean: 16,
        nearLeg: leg(-32, 0, 32),
        farLeg: leg(66, -14, -10),
      },
      ease: 'hold',
    },
    { tick: 12, pose: advanceHit, ease: 'linear' },
    { tick: 19, pose: { ...advanceHit, swing: 12, nearArm: punchFollow.nearArm }, ease: 'in' },
    {
      tick: 27,
      pose: {
        ...punchRecover,
        hips: { x: 46, y: -80, angle: 3 },
        nearLeg: leg(4, -8, 25),
        farLeg: leg(32 + ADVANCE),
      },
      ease: 'out',
    },
    {
      tick: 36,
      pose: {
        ...guard,
        hips: { ...guard.hips, x: ADVANCE },
        nearLeg: leg(-32 + ADVANCE),
        farLeg: leg(32 + ADVANCE),
      },
      ease: 'hold',
    },
  ],
  length: 36,
  loop: false,
  contact: { tick: 12, limb: 'fist' },
  elastic: punchElastic,
  smear: [6, 10],
  travel: ADVANCE,
};

/** His only attack that reaches a head. He drops back onto the rear foot and punches up as the front foot leaves the floor. */
const RETREAT = -35;
const retreatHit: Pose = {
  ...punchExtend,
  hips: { x: -36, y: -80, angle: -6 },
  lean: -20,
  twist: 0.8,
  head: { x: 1, y: 0, angle: -12 },
  swing: -10,
  // A little stretch, so that it reaches an opponent who punches, but not one who stands still.
  nearArm: { ...arm([91, -36]), stretch: 1.1 },
  farArm: arm([-4, 30]),
  nearLeg: leg(-32 + RETREAT),
  farLeg: leg(-6, -7, -22),
};
const retreatPunch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    {
      tick: 6,
      pose: {
        ...punchWindup,
        hips: { x: -17, y: -84, angle: -4 },
        lean: -6,
        nearLeg: leg(-54, -10, 12),
        farLeg: leg(32),
        farArm: arm([30, -14]),
        farArmInFront: false,
      },
      ease: 'linear',
    },
    {
      tick: 10,
      pose: {
        ...punchExtend,
        hips: { x: -21, y: -82, angle: -4 },
        lean: -12,
        twist: 0,
        nearArm: arm([66, 2]),
        nearLeg: leg(-32 + RETREAT),
        farLeg: leg(32, 0, -15),
      },
      ease: 'hold',
    },
    { tick: 12, pose: retreatHit, ease: 'hold' },
    { tick: 18, pose: retreatHit, ease: 'inOut' },
    {
      tick: 34,
      pose: {
        ...guard,
        hips: { ...guard.hips, x: RETREAT },
        nearLeg: leg(-32 + RETREAT),
        farLeg: leg(32 + RETREAT),
      },
      ease: 'hold',
    },
  ],
  length: 34,
  loop: false,
  contact: { tick: 12, limb: 'fist' },
  elastic: punchElastic,
  smear: [6, 10],
  travel: RETREAT,
};

/** The tie moves after the body: forward as he turns away, far back with the blow. */
const late = (move: Move, hit: number): Move => ({
  ...move,
  swing: [
    [0, 4],
    [hit - 4, -26],
    [hit + 3, 52],
    [hit + 10, -22],
    [Math.min(hit + 16, move.length - 2), 10],
    [move.length, 4],
  ],
});

/** Paycheck's legs are short, so a kick stretches the leg. */
const KICK_STRETCH = 1.4;

/** He stands on the far foot. It stays where it is in the guard, and the body moves over it. */
const kickPoses = {
  kickReady: {
    ...guard,
    hips: { x: 38, y: -92, angle: -4 },
    lean: -4,
    twist: 0.2,
    head: { x: 0, y: 0, angle: 0 },
    swing: -8,
    nearArm: arm([-37, 51]),
    farArm: arm([42, 42]),
    nearLeg: leg(80, -38, 8),
    farLeg: leg(30),
    nearLegInFront: true,
  },
  kickLift: {
    ...guard,
    hips: { x: 32, y: -86, angle: 2 },
    lean: 5,
    twist: 0.1,
    head: { x: 0, y: 0, angle: 3 },
    swing: -8,
    nearArm: arm([5, 42]),
    farArm: arm([51, -33]),
    nearLeg: leg(3, -6, 35),
    farLeg: leg(30),
  },
  kickWindup: {
    ...guard,
    hips: { x: 50, y: -95, angle: -8 },
    lean: -12,
    twist: 0.4,
    head: { x: 1, y: 0, angle: -4 },
    swing: 10,
    nearArm: arm([-51, 33]),
    farArm: arm([47, -37]),
    nearLeg: leg(131, -35, -20),
    farLeg: leg(30),
    nearLegInFront: true,
  },
  kickExtend: {
    ...guard,
    hips: { x: 55, y: -93, angle: -12 },
    lean: -20,
    twist: 0.5,
    head: { x: 2, y: 0, angle: -8 },
    face: 'attacking',
    nearArm: arm([-60, 33]),
    farArm: arm([51, -28]),
    nearLeg: leg(190, -51, -60, { stretch: 1.15 }),
    farLeg: leg(30),
    nearLegInFront: true,
  },
  kickHit: {
    ...guard,
    hips: { x: 59, y: -93, angle: -14 },
    lean: -26,
    twist: 0.6,
    head: { x: 2, y: 1, angle: -10 },
    face: 'attacking',
    swing: 30,
    nearArm: arm([-65, 33]),
    farArm: arm([51, -23]),
    nearLeg: leg(247, -98, -100, { stretch: KICK_STRETCH }),
    farLeg: leg(30),
    nearLegInFront: true,
  },
} satisfies KickPoses;

/** With a step the leg stretches less, so that these kicks do not reach further than Postal's. */
const shorter = (x: number, stretch: number): KickPoses => ({
  ...kickPoses,
  kickHit: { ...kickPoses.kickHit, nearLeg: leg(x, -98, -100, { stretch }) },
});

/** The foot starts nearer to the body, so that the short kick is still a fast swing. */
const retreatKickPoses: KickPoses = {
  ...shorter(199, 1.2),
  kickWindup: { ...kickPoses.kickWindup, nearLeg: leg(95, -35, -10) },
  kickExtend: { ...kickPoses.kickExtend, nearLeg: leg(169, -58, -60, { stretch: 1.15 }) },
};

const advanceKickPoses: KickPoses = {
  ...shorter(215, 1.25),
  kickExtend: { ...kickPoses.kickExtend, nearLeg: leg(183, -51, -60, { stretch: 1.15 }) },
};

export const paycheckMoves: MoveSet = {
  ...reactions(guard, { stagger: 26, lying: 57, rest: 4 }),
  idle,
  walkForward: walk(1, {
    base: guard,
    // Slow for a tank: 15.6 units per beat, and 12 back.
    stride: 70.8,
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
    stride: 54.6,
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
  punch: late(punch, 12),
  kick: late(kick(guard, kickPoses), 16),
  advancePunch: late(advancePunch, 12),
  retreatPunch: late(retreatPunch, 12),
  advanceKick: late(kick(guard, advanceKickPoses, { travel: 50, lean: 16 }), 16),
  retreatKick: late(kick(guard, retreatKickPoses, { travel: -35, lean: -12 }), 16),
};
