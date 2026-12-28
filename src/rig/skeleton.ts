import { dented, folded, RELAXED } from './elastic';
import { type Limb, solveLimb } from './ik';
import {
  add,
  direction,
  fromAxes,
  type Matrix,
  multiply,
  type Point,
  radians,
  rotation,
  transform,
} from './matrix';
import type { ArmPose, Deform, LegPose, PartId, Pose, Side } from './pose';

/** The place of a joint at twist 0, and how far it moves when the body turns. */
export interface TurningJoint extends Point {
  /** Movement along x at twist 1. */
  readonly forward: number;
  /** Movement along x at twist -1. */
  readonly back: number;
}

/** The sizes of a character, in units. The stage is 180 units wide. Each joint is relative to the part it is on. */
export interface Skeleton {
  readonly shoulder: Readonly<Record<Side, TurningJoint>>;
  readonly hip: Readonly<Record<Side, TurningJoint>>;
  readonly neck: TurningJoint;
  /** The front of the face, relative to the neck. A blow dents the head here. */
  readonly cheek: Point;
  /** Something that hangs from the torso and swings, such as a tie or a bag. */
  readonly ornament?: {
    readonly joint: TurningJoint;
    /** On the near hip: a raised near leg goes behind it. Otherwise the leg goes in front. */
    readonly nearSide: boolean;
  };
  /** Something on the head, such as a hat, or above it, such as a parrot. */
  readonly headdress?: {
    /** Relative to the neck, for an upright head. */
    readonly joint: Point;
    /** Goes where the head goes, but stays upright. Otherwise it tilts with the head. */
    readonly hovers: boolean;
  };
  readonly upperArm: number;
  /** From the wrist to the knuckles. */
  readonly hand: number;
  readonly forearm: number;
  readonly thigh: number;
  /** From the knee to the sole. */
  readonly shin: number;
  /** The ends of the sole, from the line of the shin. The heel is negative. */
  readonly shoe: { readonly heel: number; readonly toe: number };
}

export const armLength = ({ upperArm, forearm }: Skeleton): number => upperArm + forearm;
export const legLength = ({ thigh, shin }: Skeleton): number => thigh + shin;

/** 1 is the size as drawn. */
export interface Proportions {
  readonly head: number;
  readonly arm: number;
  readonly fist: number;
}

export const NORMAL: Proportions = { head: 1, arm: 1, fist: 1 };

export interface Rigged {
  /** From the space of each part, with its joint at the origin, to the space of the fighter. */
  readonly parts: Readonly<Record<PartId, Matrix>>;
  readonly arms: Readonly<Record<Side, Limb>>;
  readonly legs: Readonly<Record<Side, Limb>>;
  readonly pelvis: Point;
  /** The parts from back to front. All the outlines of a group are behind all its fills. */
  readonly order: readonly (readonly PartId[])[];
  readonly neck: Point;
  /** Parts that change their shape in a way that a matrix cannot. In the space of the part. */
  readonly bends: Partial<Record<PartId, (p: Point) => Point>>;
}

function turned(joint: TurningJoint, twist: number): Point {
  return { x: joint.x + twist * (twist > 0 ? joint.forward : -joint.back), y: joint.y };
}

function deformed(m: Matrix, deform: Deform | undefined): Matrix {
  if (!deform) return m;
  const { scaleX = 1, scaleY = 1, skew = 0 } = deform;
  return multiply(m, {
    a: scaleX,
    b: 0,
    c: Math.tan(radians(skew)) * scaleY,
    d: scaleY,
    tx: 0,
    ty: 0,
  });
}

/** Longer along y and thinner, or shorter and wider. */
const longer = (size: number): Deform => ({ scaleX: 1 / size, scaleY: size });

const scaled = (size: number): Deform => ({ scaleX: size, scaleY: size });

/** The angle that points the y axis of a part along a bone. */
function boneAngle(from: Point, to: Point): number {
  return (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI - 90;
}

/** The place that the wrist should reach. `length` is 1 for an arm of normal length. */
export function wristTarget(skeleton: Skeleton, shoulder: Point, p: ArmPose, length = 1): Point {
  const percent = (armLength(skeleton) * length) / 100;
  return { x: shoulder.x + p.x * percent, y: shoulder.y + p.y * percent };
}

/** The place that the middle of the sole should reach. */
export function soleTarget(skeleton: Skeleton, side: Side, p: LegPose): Point {
  const percent = legLength(skeleton) / 100;
  const pivot = p.angle > 0 ? skeleton.shoe.toe : skeleton.shoe.heel;
  const { x: cos, y: sin } = direction(p.angle);
  return {
    x: skeleton.hip[side].x + p.x * percent + pivot * (1 - cos),
    y: p.y * percent - pivot * sin,
  };
}

export function applyPose(skeleton: Skeleton, pose: Pose, proportions = NORMAL): Rigged {
  const { twist } = pose;
  const percent = legLength(skeleton) / 100;
  const pelvis = { x: pose.hips.x * percent, y: pose.hips.y * percent };
  const hips = rotation(pelvis, pose.hips.angle);
  const { elastic = RELAXED } = pose;
  // The neck and shoulders follow the shape of the torso.
  const torso = deformed(rotation(pelvis, pose.lean), longer(elastic.body));
  const neck = add(transform(torso, turned(skeleton.neck, twist)), pose.head);
  const head = deformed(
    deformed(rotation(neck, pose.head.angle), scaled(proportions.head)),
    longer(elastic.head),
  );
  const joint = transform(torso, turned(skeleton.ornament?.joint ?? skeleton.neck, twist));
  const hanging = add(joint, pose.carry ?? { x: 0, y: 0 });
  const { joint: hat = { x: 0, y: 0 }, hovers = false } = skeleton.headdress ?? {};
  const size = proportions.head;
  const headdress = hovers
    ? deformed(rotation(add(neck, { x: hat.x * size, y: hat.y * size }), 0), scaled(size))
    : multiply(head, rotation(hat, 0));

  const dent = (p: Point) => dented(p, skeleton.cheek, elastic.dent);

  const arm = (side: Side, p: ArmPose) => {
    const { arm: extra, fist } = side === 'near' ? elastic : RELAXED;
    const length = proportions.arm * p.stretch * extra;
    const root = transform(torso, turned(skeleton.shoulder[side], twist));
    const target = wristTarget(skeleton, root, p, length);
    const upper = skeleton.upperArm * length;
    const limb = solveLimb(root, target, upper, skeleton.forearm * length, p.bend);
    const forearmAngle = boneAngle(limb.middle, limb.end);
    const long = { scaleX: 1 / Math.sqrt(extra), scaleY: length };
    return {
      limb,
      upperArm: deformed(rotation(root, boneAngle(root, limb.middle)), long),
      forearm: deformed(rotation(limb.middle, forearmAngle), long),
      hand: deformed(
        deformed(rotation(limb.end, forearmAngle + p.angle), scaled(proportions.fist)),
        longer(fist),
      ),
    };
  };

  const leg = (side: Side, p: LegPose) => {
    const root = transform(hips, turned(skeleton.hip[side], twist));
    const extra = side === 'near' ? elastic.leg : 1;
    const length = p.stretch * extra;
    const sole = soleTarget(skeleton, side, p);
    const target = {
      x: root.x + (sole.x - root.x) * extra,
      // A longer leg may reach further, but not into the floor.
      y: Math.min(root.y + (sole.y - root.y) * extra, sole.y),
    };
    const { thigh, shin } = skeleton;
    const limb = solveLimb(root, target, thigh * length, shin * length, p.bend);
    // The shin and shoe are one part. It is sheared, so that the sole keeps its own direction
    // whatever the angle of the shin: a planted foot is always flat on the floor.
    const down = direction(boneAngle(limb.middle, limb.end) + 90);
    const long = { scaleX: 1 / Math.sqrt(extra), scaleY: length };
    return {
      limb,
      thigh: deformed(rotation(root, boneAngle(root, limb.middle)), long),
      shin: deformed(fromAxes(limb.middle, direction(p.angle), down), long),
    };
  };

  const nearArm = arm('near', pose.nearArm);
  const farArm = arm('far', pose.farArm);
  const nearLeg = leg('near', pose.nearLeg);
  const farLeg = leg('far', pose.farLeg);

  const parts: Record<PartId, Matrix> = {
    head,
    face: head,
    torso,
    headdress,
    ornament: deformed(rotation(hanging, pose.lean + pose.swing), {
      scaleX: elastic.bag,
      // Only a little taller: a crushed bag also loses air.
      scaleY: 1 + (1 - elastic.bag) * 0.25,
    }),
    hips,
    nearUpperArm: nearArm.upperArm,
    nearForearm: nearArm.forearm,
    nearHand: nearArm.hand,
    farUpperArm: farArm.upperArm,
    farForearm: farArm.forearm,
    farHand: farArm.hand,
    nearThigh: nearLeg.thigh,
    nearShin: nearLeg.shin,
    farThigh: farLeg.thigh,
    farShin: farLeg.shin,
  };
  for (const id of Object.keys(pose.deform) as PartId[]) {
    parts[id] = deformed(parts[id], pose.deform[id]);
  }

  return {
    parts,
    arms: { near: nearArm.limb, far: farArm.limb },
    legs: { near: nearLeg.limb, far: farLeg.limb },
    pelvis,
    order: drawOrder(skeleton, pose),
    neck,
    bends: {
      head: dent,
      face: dent,
      torso: (p) => folded(p, -skeleton.neck.y, elastic.fold),
      // The hat bends with the head, so it uses its place on the head.
      ...(skeleton.headdress &&
        !hovers && {
          headdress: (p: Point) => add(dent(add(p, hat)), { x: -hat.x, y: -hat.y }),
        }),
    },
  };
}

/** Places a fighter in the room. `facing` -1 is the mirror image, which faces left. */
export function placement(position: Point, facing: 1 | -1): Matrix {
  return { a: facing, b: 0, c: 0, d: 1, tx: position.x, ty: position.y };
}

const FAR_FIST: readonly PartId[] = ['farForearm', 'farHand'];
const FAR_ARM: readonly PartId[] = ['farUpperArm', ...FAR_FIST];
const NEAR_ARM: readonly PartId[] = ['nearUpperArm', 'nearForearm', 'nearHand'];
const FAR_LEG: readonly PartId[] = ['farThigh', 'farShin'];
const NEAR_LEG: readonly PartId[] = ['nearThigh', 'nearShin'];
const TRUNK: readonly PartId[] = ['hips', 'torso'];
const HEAD: readonly PartId[] = ['head', 'face', 'headdress'];

/** The parts from back to front, in groups. A limb that crosses the body is a group of its own. */
export function drawOrder(skeleton: Skeleton, pose: Pose): readonly (readonly PartId[])[] {
  const bag = skeleton.ornament?.nearSide;
  const trunk: readonly PartId[] = bag ? [...TRUNK, ...HEAD] : [...TRUNK, 'ornament', ...HEAD];
  const body: (readonly PartId[])[] = pose.nearLegInFront
    ? [[...FAR_LEG, ...trunk], NEAR_LEG]
    : [[...FAR_LEG, ...NEAR_LEG, ...trunk]];
  // A group of its own has its own outline, so a dark bag stays clear against dark trousers.
  if (bag) body.push(['ornament']);
  // The far shoulder is behind the body, also when the fist is in front of it.
  return pose.farArmInFront
    ? [['farUpperArm'], ...body, FAR_FIST, NEAR_ARM]
    : [FAR_ARM, ...body, NEAR_ARM];
}
