import { type MoveSet, TICKS_PER_BEAT } from '../../rig/move-player';
import type { Move, Pose } from '../../rig/pose';
import { punchElastic } from '../shared/elastic';
import { kick } from '../shared/kick';
import { reactions } from '../shared/reactions';
import { arm, leg, type Pair, walk } from '../shared/walk';

/**
 * Postal's own moves. The foot pattern of the walk and the timing of the kick are shared. The
 * stance, the punch and the kick poses are his. He stands narrow and light, with the rear heel up.
 */

/** Stretch of the retreat attacks at the hit. They must reach further than Paycheck's attacks. */
const LONG_REACH = 1.35;

/** The bag in the guard stance, on the beat: at the front end of its swing. */
const REST = -7;

const guard: Pose = {
  hips: { x: 0, y: -94, angle: 0 },
  lean: 3,
  twist: 0,
  head: { x: 0, y: 0, angle: 0 },
  face: 'neutral',
  swing: 0,
  nearArm: arm([36, 20]),
  farArm: arm([40, 6]),
  nearLeg: leg(-22, 0, 22),
  farLeg: leg(20),
  farArmInFront: false,
  nearLegInFront: false,
  deform: {},
};

const guardLow: Pose = {
  ...guard,
  hips: { x: 4, y: -86, angle: 0 },
  lean: 8,
  head: { x: 0.5, y: 0.5, angle: 6 },
  nearArm: arm([42, 8]),
  farArm: arm([42, -4]),
  nearLeg: leg(-22, 0, 14),
};

const idle: Move = {
  keys: [
    { tick: 0, pose: guardLow, ease: 'inOut' },
    { tick: 16, pose: guard, ease: 'in' },
  ],
  length: TICKS_PER_BEAT,
  loop: true,
  swing: [
    [0, REST],
    [15, 7],
  ],
};

/** The guard stays up. The fists only pump a little, against the legs. */
const NEAR_HAND: readonly Pair[] = [
  [44, 14],
  [44, 16],
  [38, 20],
  [32, 24],
  [28, 24],
  [28, 24],
  [34, 20],
  [40, 16],
];
const FAR_HAND: readonly Pair[] = [
  [32, 12],
  [32, 12],
  [36, 8],
  [42, 4],
  [46, 0],
  [46, 0],
  [42, 4],
  [36, 8],
];

/** The body turns away and the fist goes back beside the head. Both feet stay down. */
const punchWindup: Pose = {
  ...guard,
  hips: { x: -12, y: -88, angle: -3 },
  lean: -10,
  twist: -1,
  head: { x: 0.5, y: 0, angle: -4 },
  nearArm: arm([-38, 6]),
  farArm: arm([52, 2]),
  nearLeg: leg(-22),
};

const punchExtend: Pose = {
  ...guard,
  hips: { x: 6, y: -90, angle: 0 },
  lean: 6,
  twist: 0.4,
  face: 'attacking',
  nearArm: arm([70, 6]),
  farArm: arm([34, 12]),
  nearLeg: leg(-22, 0, 25),
};

/** One straight line from the rear toe to the fist. */
const punchHit: Pose = {
  ...punchExtend,
  hips: { x: 18, y: -88, angle: 4 },
  lean: 18,
  twist: 1,
  head: { x: 0, y: 0.5, angle: 6 },
  nearArm: arm([99, -4]),
  farArm: arm([30, 14]),
  nearLeg: leg(-22, 0, 40),
};

/** The arm snaps back before the body does. */
const punchSnap: Pose = {
  ...guard,
  hips: { x: 12, y: -88, angle: 2 },
  lean: 11,
  twist: 0.5,
  head: { x: 0, y: 0.5, angle: 5 },
  nearArm: arm([40, 14]),
  farArm: arm([34, 8]),
  nearLeg: leg(-22, 0, 32),
};

const punch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    { tick: 6, pose: punchWindup, ease: 'hold' },
    { tick: 10, pose: punchExtend, ease: 'hold' },
    { tick: 12, pose: punchHit, ease: 'hold' },
    { tick: 17, pose: punchHit, ease: 'out' },
    { tick: 21, pose: punchSnap, ease: 'inOut' },
    { tick: 30, pose: guard, ease: 'hold' },
  ],
  length: 30,
  loop: false,
  contact: { tick: 12, limb: 'fist' },
  elastic: punchElastic,
  smear: [6, 10],
  // Forward as he turns away, far back with the punch, and forward again as he stops.
  swing: [
    [0, REST],
    [7, -30],
    [15, 55],
    [24, -32],
    [30, REST],
  ],
};

/** Long legs need no stretch. The knee comes up high, and the kick goes to the head. */
const kickPoses = {
  kickReady: {
    ...guard,
    hips: { x: 20, y: -94, angle: -5 },
    lean: -8,
    twist: 0.2,
    nearArm: arm([-24, 48]),
    farArm: arm([32, 40]),
    nearLeg: leg(44, -56, 5),
    nearLegInFront: true,
  },
  kickLift: {
    ...guard,
    hips: { x: 16, y: -91, angle: 0 },
    lean: 2,
    nearLeg: leg(-4, -10, 35),
  },
  kickWindup: {
    ...guard,
    hips: { x: 24, y: -94, angle: -8 },
    lean: -10,
    twist: 0.3,
    head: { x: 0.5, y: 0, angle: -4 },
    nearArm: arm([-20, 40]),
    farArm: arm([40, 0]),
    nearLeg: leg(60, -52, -15),
    nearLegInFront: true,
  },
  kickExtend: {
    ...guard,
    hips: { x: 24, y: -94, angle: -14 },
    lean: -20,
    twist: 0.5,
    head: { x: 1, y: 0, angle: -8 },
    face: 'attacking',
    nearArm: arm([-45, 35]),
    farArm: arm([38, 4]),
    nearLeg: leg(108, -92, -70),
    nearLegInFront: true,
  },
  kickHit: {
    ...guard,
    hips: { x: 22, y: -94, angle: -20 },
    lean: -30,
    twist: 0.6,
    head: { x: 1.5, y: 0.5, angle: -12 },
    face: 'attacking',
    nearArm: arm([-60, 35]),
    farArm: arm([34, 10]),
    nearLeg: leg(146, -119, -115),
    nearLegInFront: true,
  },
} satisfies Record<string, Pose>;

/** Back and kick: he leans far back, and the leg reaches long and diagonally up. */
const highKickPoses = {
  ...kickPoses,
  kickExtend: {
    ...kickPoses.kickExtend,
    hips: { x: 28, y: -93, angle: -20 },
    lean: -36,
    twist: 0.7,
    head: { x: 1.5, y: 0, angle: -14 },
    nearLeg: leg(118, -108, -90),
  },
  kickHit: {
    ...kickPoses.kickHit,
    hips: { x: 30, y: -92, angle: -26 },
    lean: -50,
    twist: 0.8,
    head: { x: 2, y: 0.5, angle: -22 },
    nearLeg: leg(167, -148, -122, { stretch: LONG_REACH }),
  },
};

/** Forward and kick: he squats, and the heel sweeps just above the floor into the shin. */
const sweepPoses = {
  kickReady: kickPoses.kickReady,
  kickLift: { ...kickPoses.kickLift, hips: { x: 18, y: -78, angle: 0 }, lean: 10 },
  kickWindup: {
    ...kickPoses.kickWindup,
    hips: { x: 28, y: -66, angle: 0 },
    lean: 16,
    head: { x: 0.5, y: 0, angle: 6 },
    nearArm: arm([-10, 40]),
    nearLeg: leg(4, -10, 30),
  },
  kickExtend: {
    ...kickPoses.kickExtend,
    hips: { x: 28, y: -65, angle: -4 },
    lean: 6,
    head: { x: 0.5, y: 0, angle: 4 },
    nearArm: arm([-35, 40]),
    nearLeg: leg(88, -4, -25),
  },
  kickHit: {
    ...kickPoses.kickHit,
    hips: { x: 28, y: -64, angle: -8 },
    lean: -4,
    twist: 0.5,
    head: { x: 0.5, y: 0.5, angle: 2 },
    nearArm: arm([-55, 35]),
    nearLeg: leg(135, -2, -66),
  },
};

const KICK_SWING: NonNullable<Move['swing']> = [
  [0, REST],
  [8, 24],
  [14, -20],
  [20, 40],
  [30, -30],
  [40, REST],
];

/** The torso dives forward until the shoulder is at the height of the hips. The fist stays level. */
const ADVANCE = 60;
const advanceHit: Pose = {
  ...punchHit,
  hips: { x: 50, y: -70, angle: 16 },
  lean: 65,
  head: { x: 0, y: 0, angle: 24 },
  nearArm: arm([99, 3]),
  farArm: arm([10, 38]),
  nearLeg: leg(-22, 0, 55),
  farLeg: leg(20 + ADVANCE),
};
const advancePunch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    {
      tick: 5,
      pose: { ...punchWindup, hips: { x: -4, y: -80, angle: 0 }, lean: 6, nearLeg: leg(-22) },
      ease: 'in',
    },
    {
      tick: 10,
      pose: {
        ...punchExtend,
        hips: { x: 32, y: -76, angle: 8 },
        lean: 38,
        head: { x: 0, y: 0, angle: 16 },
        nearLeg: leg(-22, 0, 40),
        farLeg: leg(66, -4, -8),
      },
      ease: 'hold',
    },
    { tick: 12, pose: advanceHit, ease: 'hold' },
    { tick: 17, pose: advanceHit, ease: 'out' },
    {
      tick: 23,
      pose: {
        ...punchSnap,
        hips: { x: 56, y: -80, angle: 5 },
        lean: 30,
        head: { x: 0, y: 0, angle: 12 },
        nearLeg: leg(14, -8, 35),
        farLeg: leg(20 + ADVANCE),
      },
      ease: 'inOut',
    },
    {
      tick: 32,
      pose: {
        ...guard,
        hips: { ...guard.hips, x: ADVANCE },
        nearLeg: leg(-22 + ADVANCE, 0, 22),
        farLeg: leg(20 + ADVANCE),
      },
      ease: 'hold',
    },
  ],
  length: 32,
  loop: false,
  contact: { tick: 12, limb: 'fist' },
  elastic: punchElastic,
  smear: [6, 10],
  travel: ADVANCE,
  swing: [
    [0, REST],
    [7, 24],
    [15, 58],
    [24, -34],
    [32, REST],
  ],
};

/** He skips back, leans far away and punches upwards, 20 degrees above level. */
const RETREAT = -55;
const retreatHit: Pose = {
  ...punchExtend,
  hips: { x: -41, y: -84, angle: -14 },
  lean: -36,
  twist: 0.9,
  head: { x: 1.5, y: 0.5, angle: -26 },
  nearArm: { ...arm([93, -34]), stretch: LONG_REACH },
  farArm: arm([32, 10]),
  nearLeg: leg(-22 + RETREAT),
  farLeg: leg(-14, -6, -18),
};
const retreatPunch: Move = {
  keys: [
    { tick: 0, pose: guard, ease: 'out' },
    {
      tick: 5,
      pose: {
        ...punchWindup,
        hips: { x: -24, y: -90, angle: -3 },
        // Low, so that the fist passes under the shoulder and not through it.
        nearArm: arm([-28, 28]),
        nearLeg: leg(-56, -8, 14),
      },
      ease: 'linear',
    },
    {
      tick: 10,
      pose: {
        ...punchExtend,
        hips: { x: -32, y: -86, angle: -5 },
        lean: -26,
        head: { x: 1, y: 0, angle: -16 },
        nearArm: arm([62, -10]),
        twist: 0.2,
        nearLeg: leg(-22 + RETREAT),
        farLeg: leg(20, 0, -15),
      },
      ease: 'hold',
    },
    { tick: 12, pose: retreatHit, ease: 'hold' },
    { tick: 17, pose: retreatHit, ease: 'inOut' },
    {
      tick: 30,
      pose: {
        ...guard,
        hips: { ...guard.hips, x: RETREAT },
        nearLeg: leg(-22 + RETREAT, 0, 22),
        farLeg: leg(20 + RETREAT),
      },
      ease: 'hold',
    },
  ],
  length: 30,
  loop: false,
  contact: { tick: 12, limb: 'fist' },
  elastic: punchElastic,
  smear: [6, 10],
  travel: RETREAT,
  // The body goes back, so the bag stays in front.
  swing: [
    [0, REST],
    [8, -42],
    [16, 34],
    [23, -18],
    [30, REST],
  ],
};

/** He holds up his bag as a shield: the near hand grips the strap, and the far hand is behind it. */
const shield: Partial<Pose> = {
  twist: 0,
  lean: 14,
  head: { x: 0, y: 2, angle: 12 },
  carry: { x: 24, y: -16 },
  // Larger, so that it reads as a shield on a phone.
  deform: { ornament: { scaleX: 1.5, scaleY: 1.5 } },
  nearArm: arm([76, -12]),
  farArm: arm([26, 12]),
  farArmInFront: false,
  swing: 0,
};

const own = reactions(guard, { stagger: 42, lying: 36, rest: REST, block: shield });

export const postalMoves: MoveSet = {
  ...own,
  idle,
  walkForward: {
    swing: [
      [0, -26],
      [30, 34],
    ],
    ...walk(1, {
      base: guard,
      stride: 76.8,
      lift: 1,
      landing: -20,
      lean: [8, 9, 5, 5],
      head: [4, 5, 2, 2],
      hipsY: [-88, -87, -95, -93],
      hipsX: 5,
      twist: 0,
      swing: 0,
      nearHand: NEAR_HAND,
      farHand: FAR_HAND,
    }),
  },
  walkBack: {
    swing: [
      [0, 26],
      [30, -34],
    ],
    ...walk(-1, {
      base: guard,
      stride: 64.8,
      lift: 0.7,
      landing: -5,
      lean: [-5, -4, -1, -2],
      head: [-3, -3, 0, -1],
      hipsY: [-88, -87, -94, -92],
      hipsX: -2,
      twist: 0,
      swing: 0,
      nearHand: NEAR_HAND,
      farHand: FAR_HAND,
    }),
  },
  punch,
  kick: { ...kick(guard, kickPoses), swing: KICK_SWING },
  advancePunch,
  retreatPunch,
  advanceKick: { ...kick(guard, sweepPoses, { travel: 60, lean: 0, drop: 28 }), swing: KICK_SWING },
  retreatKick: {
    ...kick(guard, highKickPoses, {
      travel: -50,
      lean: 0,
      drop: 8,
      dodge: { hips: -48, lean: -47 },
    }),
    swing: KICK_SWING,
  },
};
