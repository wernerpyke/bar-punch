import type { Effect } from './effects';
import { type Elastic, type ElasticTrack, mixElastic, sampleElastic } from './elastic';
import type { Bend } from './ik';
import type { Point } from './matrix';

export type Side = 'near' | 'far';
export type Face = 'neutral' | 'attacking' | 'hurt' | 'knockedOut';
export type HandShape = 'fist' | 'palm';

export type PartId =
  | 'head'
  | 'face'
  | 'torso'
  | 'ornament'
  | 'headdress'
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
  /** The wrist, relative to the shoulder. 100 is the length of the arm. */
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
  /**
   * Where the foot stands, relative to its hip joint in the guard stance and to the floor. 100 is the
   * length of the leg. This is the middle of the flat sole. A tilted shoe turns around its toe or
   * heel, whichever is lower, so `y` is always the height of the lowest point.
   */
  readonly x: number;
  readonly y: number;
  /** The direction of the sole. 0 is flat on the floor. Positive has the toe down. */
  readonly angle: number;
  readonly bend: Bend;
  readonly stretch: number;
}

/**
 * A fighter that faces right. The floor is y = 0. Hands, feet and hips are in percent of the length
 * of the limb, so that every character can use every pose.
 */
export interface Pose {
  /** 100 is the length of the leg. */
  readonly hips: Point & { readonly angle: number };
  /** Torso angle. Positive leans forward. */
  readonly lean: number;
  /** Turns the body: 0 is the guard stance, 1 has the near shoulder in front, -1 is wound up. */
  readonly twist: number;
  /** Angle is absolute: it does not follow the torso. x and y move the head from the neck, in units. */
  readonly head: Point & { readonly angle: number };
  readonly face: Face;
  /** Angle of the body ornament, for example a tie. 0 follows the torso. */
  readonly swing: number;
  /** Lifts the body ornament away from its joint, in units. For example a bag held up as a shield. */
  readonly carry?: Point;
  readonly nearArm: ArmPose;
  readonly farArm: ArmPose;
  readonly nearLeg: LegPose;
  readonly farLeg: LegPose;
  /** Draws the far forearm and hand in front of the head and body. The sleeve stays behind. */
  readonly farArmInFront: boolean;
  /** Draws the near leg in front of the body, for a raised knee or a kick. */
  readonly nearLegInFront: boolean;
  readonly deform: Partial<Record<PartId, Deform>>;
  /** Comes from the move, with its own timing. See `rigid`. */
  readonly elastic?: Elastic;
}

/** How to get from a key to the next one. `hold` keeps the pose, then changes at once. */
export type Ease = 'hold' | 'linear' | 'in' | 'out' | 'inOut';

export interface Key {
  readonly tick: number;
  readonly pose: Pose;
  readonly ease: Ease;
}

/** A tick, and an angle from hanging straight down. Positive swings back. */
export type SwingKey = readonly [tick: number, angle: number];

/** The moment and the limb of a hit. The place comes from the pose: see `contactPoint`. */
export interface Contact {
  readonly tick: number;
  readonly limb: 'fist' | 'palm' | 'foot';
}

export interface Move {
  /** Sorted by tick. The first key is at tick 0. */
  readonly keys: readonly [Key, ...Key[]];
  /** Total length in ticks. */
  readonly length: number;
  /** A looping move eases from its last key back to its first. */
  readonly loop: boolean;
  /**
   * How far the fighter moves forward in one full length, at a constant speed. 100 is the length of
   * the leg. The poses of a loop are relative to the moving fighter. The poses of any other move are
   * relative to where it starts, so a foot that stands still keeps its x.
   */
  readonly travel?: number;
  /**
   * Moves the body ornament with its own timing, so that it can swing after the body stops. Without
   * it, the ornament follows `swing` in the poses. Sorted by tick, and the first is at tick 0.
   */
  readonly swing?: readonly [SwingKey, ...SwingKey[]];
  readonly contact?: Contact;
  readonly elastic?: ElasticTrack;
  readonly effects?: readonly Effect[];
  /** The tick at which a hat flies off. */
  readonly losesHat?: number;
  /** Draws a trace from the limb at the first tick, from the second tick until the contact. */
  readonly smear?: readonly [windup: number, start: number];
  /** Keeps its last pose for good, for a knockout. It cannot have `travel`. */
  readonly stays?: boolean;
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
    swing: mix(a.swing, b.swing, t),
    carry: {
      x: mix(a.carry?.x ?? 0, b.carry?.x ?? 0, t),
      y: mix(a.carry?.y ?? 0, b.carry?.y ?? 0, t),
    },
    nearArm: limb(a.nearArm, b.nearArm),
    farArm: limb(a.farArm, b.farArm),
    nearLeg: limb(a.nearLeg, b.nearLeg),
    farLeg: limb(a.farLeg, b.farLeg),
    deform: mixDeform(a.deform, b.deform, t),
    ...((a.elastic || b.elastic) && { elastic: mixElastic(a.elastic ?? {}, b.elastic ?? {}, t) }),
  };
}

/** Slows down at each key, as a pendulum does. */
function sampleSwing(swing: NonNullable<Move['swing']>, time: number, end: number, loop: boolean) {
  let index = 0;
  while ((swing[index + 1]?.[0] ?? Number.POSITIVE_INFINITY) <= time) index++;
  const [start, from] = swing[index] ?? swing[0];
  const next = swing[index + 1];
  if (!next && !loop) return from;
  const [stop, to] = next ?? [end, swing[0][1]];
  return mix(from, to, (1 - Math.cos((Math.PI * (time - start)) / (stop - start))) / 2);
}

/** The pose of a move at a tick. Past the end, a move that does not loop keeps its last pose. */
export function sampleMove(move: Move, tick: number): Pose {
  const { length, loop, swing } = move;
  const time = loop ? ((tick % length) + length) % length : Math.max(0, tick);
  const moved = loop ? 0 : ((move.travel ?? 0) * Math.min(time, length)) / length;
  const posed = shifted(sampleKeys(move, time), -moved);
  const pose = move.elastic ? { ...posed, elastic: sampleElastic(move.elastic, time) } : posed;
  if (!swing) return pose;
  return { ...pose, swing: sampleSwing(swing, time, length, loop) - pose.lean };
}

/** The pose without cartoon deformation: what the fight rules would see. */
export function rigid({ elastic: _, ...pose }: Pose): Pose {
  return pose;
}

/** Moves the whole body along the floor, in percent of the leg length. */
export function shifted(pose: Pose, distance: number): Pose {
  if (distance === 0) return pose;
  const by = <T extends Point>(part: T): T => ({ ...part, x: part.x + distance });
  return { ...pose, hips: by(pose.hips), nearLeg: by(pose.nearLeg), farLeg: by(pose.farLeg) };
}

function sampleKeys({ keys, length, loop }: Move, time: number): Pose {
  let index = 0;
  while ((keys[index + 1]?.tick ?? Number.POSITIVE_INFINITY) <= time) index++;
  const from = keys[index] ?? keys[0];
  const next = keys[index + 1];
  if (!next && !loop) return from.pose;
  const to = next ?? keys[0];
  const end = next?.tick ?? length;
  return mixPose(from.pose, to.pose, eases[from.ease]((time - from.tick) / (end - from.tick)));
}
