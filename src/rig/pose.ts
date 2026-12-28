import type { Bend } from './ik';
import type { Point } from './matrix';

export type Side = 'near' | 'far';
export type Face = 'neutral' | 'attacking' | 'hurt' | 'knockedOut';
export type HandShape = 'fist' | 'palm';

export type PartId =
  | 'head'
  | 'face'
  | 'torso'
  | 'tie'
  | 'hips'
  | `${Side}${'UpperArm' | 'Forearm' | 'Hand' | 'Thigh' | 'Shin'}`;

/** Changes the shape of one part around its joint. Parts attached to it do not follow. */
export interface Deform {
  readonly scaleX?: number;
  readonly scaleY?: number;
  /** Degrees. */
  readonly skew?: number;
}

export interface ArmPose {
  /** The wrist, relative to the shoulder. In units, for an arm of normal length. */
  readonly x: number;
  readonly y: number;
  /** Turns the hand away from the line of the forearm. */
  readonly angle: number;
  readonly shape: HandShape;
  readonly bend: Bend;
  /** Lengthens the arm but not the hand. 1 is normal. */
  readonly stretch: number;
}

export interface LegPose {
  /** The middle of the sole, relative to the fighter's position on the floor. */
  readonly x: number;
  readonly y: number;
  /** The direction of the sole. 0 is flat on the floor. */
  readonly angle: number;
  readonly bend: Bend;
  readonly stretch: number;
}

/** A fighter that faces right. Units: a standing fighter is 64 high. The floor is y = 0. */
export interface Pose {
  readonly hips: Point & { readonly angle: number };
  /** Torso angle. Positive leans forward. */
  readonly lean: number;
  /** Turns the body: 0 is the guard stance, 1 has the near shoulder in front, -1 is wound up. */
  readonly twist: number;
  /** Angle is absolute: it does not follow the torso. x and y move the head from the neck. */
  readonly head: Point & { readonly angle: number };
  readonly face: Face;
  readonly tie: number;
  readonly nearArm: ArmPose;
  readonly farArm: ArmPose;
  readonly nearLeg: LegPose;
  readonly farLeg: LegPose;
  /** Draws the far arm in front of the head and body. */
  readonly farArmInFront: boolean;
  /** Draws the near leg in front of the body, for a raised knee or a kick. */
  readonly nearLegInFront: boolean;
  readonly deform: Partial<Record<PartId, Deform>>;
}

/** How to get from a key to the next one. `hold` keeps the pose, then changes at once. */
export type Ease = 'hold' | 'linear' | 'in' | 'out' | 'inOut';

export interface Key {
  readonly tick: number;
  readonly pose: Pose;
  readonly ease: Ease;
}

export interface Move {
  /** Sorted by tick. The first key is at tick 0. */
  readonly keys: readonly [Key, ...Key[]];
  /** Total length in ticks. */
  readonly length: number;
  /** A looping move eases from its last key back to its first. */
  readonly loop: boolean;
  /** How far the fighter walks forward in one full length, in units. */
  readonly travel?: number;
}

const eases: Record<Ease, (t: number) => number> = {
  hold: () => 0,
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)),
};

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

function mixDeform(a: Pose['deform'], b: Pose['deform'], t: number): Pose['deform'] {
  const result: Partial<Record<PartId, Deform>> = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<PartId>) {
    result[id] = {
      scaleX: mix(a[id]?.scaleX ?? 1, b[id]?.scaleX ?? 1, t),
      scaleY: mix(a[id]?.scaleY ?? 1, b[id]?.scaleY ?? 1, t),
      skew: mix(a[id]?.skew ?? 0, b[id]?.skew ?? 0, t),
    };
  }
  return result;
}

/** Mixes all the numbers. Everything else (face, hand shape, bend) stays as in `a` until t is 1. */
export function mixPose(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const placed = <T extends Point & { angle: number }>(p: T, q: T): T => ({
    ...p,
    x: mix(p.x, q.x, t),
    y: mix(p.y, q.y, t),
    angle: mix(p.angle, q.angle, t),
  });
  const limb = <T extends ArmPose | LegPose>(p: T, q: T): T => ({
    ...placed(p, q),
    stretch: mix(p.stretch, q.stretch, t),
  });
  return {
    ...a,
    hips: placed(a.hips, b.hips),
    lean: mix(a.lean, b.lean, t),
    twist: mix(a.twist, b.twist, t),
    head: placed(a.head, b.head),
    tie: mix(a.tie, b.tie, t),
    nearArm: limb(a.nearArm, b.nearArm),
    farArm: limb(a.farArm, b.farArm),
    nearLeg: limb(a.nearLeg, b.nearLeg),
    farLeg: limb(a.farLeg, b.farLeg),
    deform: mixDeform(a.deform, b.deform, t),
  };
}

/** The pose of a move at a tick. Past the end, a move that does not loop keeps its last pose. */
export function sampleMove(move: Move, tick: number): Pose {
  const { keys, length, loop } = move;
  const time = loop ? ((tick % length) + length) % length : Math.max(0, tick);
  let index = 0;
  while ((keys[index + 1]?.tick ?? Number.POSITIVE_INFINITY) <= time) index++;
  const from = keys[index] ?? keys[0];
  const next = keys[index + 1];
  if (!next && !loop) return from.pose;
  const to = next ?? keys[0];
  const end = next?.tick ?? length;
  return mixPose(from.pose, to.pose, eases[from.ease]((time - from.tick) / (end - from.tick)));
}
