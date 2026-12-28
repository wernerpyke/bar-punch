import { kick } from '../characters/donnie/moves';
import { type MoveSet, TICKS_PER_BEAT } from '../rig/move-player';
import type { ArmPose, Key, LegPose, Move, Pose } from '../rig/pose';

/**
 * Step 4A: moves made only from the assembled example, without Donnie's frames. Hand positions are
 * measured in the example as a part of its arm length. The feet are further apart than in the
 * example, because Donnie's shoes are almost as long as his legs.
 */

type Pair = readonly [number, number];

const arm = ([x, y]: Pair): ArmPose => ({ x, y, angle: 0, shape: 'fist', bend: 1, stretch: 1 });
const leg = (x: number, y = 0, angle = 0): LegPose => ({ x, y, angle, bend: -1, stretch: 1 });

/** Idle, first frame: the top of the bob. */
const guard: Pose = {
  hips: { x: 0, y: -20.3, angle: 0 },
  lean: 0,
  twist: 0,
  head: { x: 0, y: 0, angle: 0 },
  face: 'neutral',
  tie: 0,
  nearArm: arm([2, 10]),
  farArm: arm([6, 8.5]),
  nearLeg: leg(-8.5),
  farLeg: leg(9),
  farArmInFront: false,
  nearLegInFront: false,
  deform: {},
};

/** Idle, last frame: the body sinks and leans in a little, and the fists rise. */
const guardLow: Pose = {
  ...guard,
  hips: { x: 0.8, y: -18.8, angle: 1 },
  lean: 4,
  head: { x: 0, y: 0.4, angle: 6 },
  tie: 4,
  nearArm: arm([6, 5]),
  farArm: arm([8, 4.5]),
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

/** Each foot moves around its own line, because Donnie's hips are wide. */
const TRACK = { near: -3, far: 3 };

/** From the middle of the sole to the toe. */
const TOE = 9.9;

/** The foot with its toe on the floor and its heel up. `x` is the place of the flat foot. */
function heelUp(x: number, angle: number): LegPose {
  const turn = (angle * Math.PI) / 180;
  return leg(x + TOE * (1 - Math.cos(turn)), -TOE * Math.sin(turn), angle);
}

interface Walk {
  /** How far a planted foot moves under the body in one step. */
  readonly stride: number;
  /** 1 is the lift of the example. */
  readonly lift: number;
  /** For the four quarters of a step. */
  readonly lean: readonly [number, number, number, number];
  readonly head: readonly [number, number, number, number];
  readonly hipsX: number;
  readonly tie: number;
}

/** The hands in the eight quarters of two steps. */
const NEAR_HAND: readonly Pair[] = [
  [9, 15],
  [8, 16],
  [1, 19.5],
  [-5, 19],
  [-9.5, 17],
  [-11, 15.5],
  [-7, 18],
  [0, 19.5],
];
const FAR_HAND: readonly Pair[] = [
  [0, 19],
  [1, 19],
  [5, 18.5],
  [10, 16.5],
  [13, 13.5],
  [12, 13],
  [8, 17],
  [3, 19],
];
/** Low when a foot lands, high when the other foot passes. */
const HIPS_Y = [-18.6, -18.3, -20, -19.6] as const;

/** Two steps, one on each beat. Backward plays the same steps in reverse. */
function walk(direction: 1 | -1, style: Walk): Move {
  const { stride, lift } = style;
  const half = stride / 2;
  const poses = NEAR_HAND.map((nearHand, i): Pose => {
    const quarter = (i % 4) as 0 | 1 | 2 | 3;
    const planted = (track: number) => leg(track + half - (quarter * stride) / 4);
    const swinging = (track: number) =>
      [
        heelUp(track - half, 25),
        leg(track - half + 1, -9 * lift, 60 * lift),
        leg(track, -6 * lift, 25 * lift),
        leg(track + half - 1, -3.5 * lift, -5),
      ][quarter] ?? leg(track);
    const farPlanted = i < 4;
    return {
      ...guard,
      hips: { x: style.hipsX, y: HIPS_Y[quarter], angle: 0 },
      lean: style.lean[quarter],
      head: { x: 0, y: 0, angle: style.head[quarter] },
      tie: style.tie,
      nearArm: arm(nearHand),
      farArm: arm(FAR_HAND[i] ?? [0, 19]),
      nearLeg: farPlanted ? swinging(TRACK.near) : planted(TRACK.near),
      farLeg: farPlanted ? planted(TRACK.far) : swinging(TRACK.far),
    };
  });
  const [first, ...rest] = poses;
  if (!first) throw new Error('A walk needs poses');
  const ordered = direction === 1 ? rest : rest.reverse();
  const key = (pose: Pose, i: number): Key => ({
    tick: (i * TICKS_PER_BEAT) / 4,
    pose,
    ease: 'linear',
  });
  return {
    keys: [key(first, 0), ...ordered.map((pose, i) => key(pose, i + 1))],
    length: 2 * TICKS_PER_BEAT,
    loop: true,
    travel: direction * 2 * stride,
  };
}

/** Punch_Still, first frame: the near shoulder is back and the elbow behind the body. */
const punchWindup: Pose = {
  ...guard,
  hips: { x: -1.5, y: -19.5, angle: 0 },
  lean: 5,
  twist: -0.8,
  head: { x: 0, y: 0, angle: 8 },
  tie: -8,
  nearArm: arm([0, 8]),
  farArm: arm([6, 5]),
};

/** Frame 5 of 7: the body is already over the front foot, and the arm is not yet straight. */
const punchExtend: Pose = {
  ...guard,
  hips: { x: 2.5, y: -19.2, angle: 2 },
  lean: 10,
  twist: 0.3,
  head: { x: 0, y: 0.5, angle: 13 },
  face: 'attacking',
  tie: 5,
  nearArm: arm([16, 9]),
  farArm: arm([4, 11]),
  nearLeg: heelUp(-8.5, 10),
};

/** Last frame: the arm is straight at the height of the shoulder. The far fist is at the ribs. */
const punchHit: Pose = {
  ...punchExtend,
  hips: { x: 4.5, y: -18.8, angle: 3 },
  lean: 14,
  twist: 0.8,
  head: { x: 0, y: 1, angle: 20 },
  tie: 18,
  nearArm: arm([21.3, 0]),
  farArm: arm([4, 13]),
  nearLeg: heelUp(-8.5, 18),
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
    stride: 16,
    lift: 1,
    lean: [8, 10, 4, 3],
    head: [5, 10, 5, 4],
    hipsX: 1,
    tie: 5,
  }),
  walkBack: walk(-1, {
    stride: 13,
    lift: 0.8,
    lean: [-8, -6, -4, -5],
    head: [-7, -5, -3, -4],
    hipsX: -0.5,
    tie: -4,
  }),
  punch,
  kick: kick(guard),
};
