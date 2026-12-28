import { TICKS_PER_BEAT } from '../rig/move-player';
import type { ArmPose, Key, LegPose, Move, Pose } from '../rig/pose';

/** The foot pattern of the assembled example. Both sets of step 4 use it, each with its own style. */

export type Pair = readonly [number, number];
type Quarters = readonly [number, number, number, number];

export const arm = ([x, y]: Pair): ArmPose => ({
  x,
  y,
  angle: 0,
  shape: 'fist',
  bend: 1,
  stretch: 1,
});

export const leg = (x: number, y = 0, angle = 0): LegPose => ({
  x,
  y,
  angle,
  bend: -1,
  stretch: 1,
});

/** From the middle of the sole to the toe. */
const TOE = 9.9;

/** The foot with its toe on the floor and its heel up. `x` is the place of the flat foot. */
export function heelUp(x: number, angle: number): LegPose {
  const turn = (angle * Math.PI) / 180;
  return leg(x + TOE * (1 - Math.cos(turn)), -TOE * Math.sin(turn), angle);
}

/** Each foot moves around its own line, because Donnie's hips are wide. */
const TRACK = { near: -3, far: 3 };

export interface WalkStyle {
  /** Everything that the walk does not change. */
  readonly base: Pose;
  /** How far a planted foot moves under the body in one step. */
  readonly stride: number;
  /** 1 is the lift of the example. */
  readonly lift: number;
  /** Angle of the shoe just before it lands. Negative has the toe up. */
  readonly landing: number;
  /** For the four quarters of a step. The first is when a foot lands. */
  readonly lean: Quarters;
  readonly head: Quarters;
  readonly hipsY: Quarters;
  readonly hipsX: number;
  readonly twist: number;
  readonly tie: number;
  /** The hands in the eight quarters of two steps. The near foot is behind in the first. */
  readonly nearHand: readonly Pair[];
  readonly farHand: readonly Pair[];
}

/** Two steps, one on each beat. Backward plays the same steps in reverse. */
export function walk(direction: 1 | -1, style: WalkStyle): Move {
  const { stride, lift } = style;
  const half = stride / 2;
  const poses = style.nearHand.map((nearHand, i): Pose => {
    const quarter = (i % 4) as 0 | 1 | 2 | 3;
    const planted = (track: number) => leg(track + half - (quarter * stride) / 4);
    const swinging = (track: number) =>
      [
        heelUp(track - half, 25),
        leg(track - half + 1, -9 * lift, 60 * lift),
        leg(track, -6 * lift, 25 * lift),
        leg(track + half - 1, -3.5 * lift, style.landing),
      ][quarter] ?? leg(track);
    const farPlanted = i < 4;
    return {
      ...style.base,
      hips: { x: style.hipsX, y: style.hipsY[quarter], angle: 0 },
      lean: style.lean[quarter],
      twist: style.twist,
      head: { x: 0, y: 0, angle: style.head[quarter] },
      tie: style.tie,
      nearArm: arm(nearHand),
      farArm: arm(style.farHand[i] ?? nearHand),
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
