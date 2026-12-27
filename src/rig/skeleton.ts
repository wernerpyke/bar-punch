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

/** The sizes of a character. Each joint is relative to the part it is on. */
export interface Skeleton {
  readonly shoulder: Readonly<Record<Side, TurningJoint>>;
  readonly hip: Readonly<Record<Side, TurningJoint>>;
  readonly neck: TurningJoint;
  readonly knot: TurningJoint;
  readonly upperArm: number;
  readonly forearm: number;
  readonly thigh: number;
  /** From the knee to the sole. */
  readonly shin: number;
}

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
  readonly neck: Point;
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

const scaled = (size: number): Deform => ({ scaleX: size, scaleY: size });

/** The angle that points the y axis of a part along a bone. */
function boneAngle(from: Point, to: Point): number {
  return (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI - 90;
}

export function applyPose(skeleton: Skeleton, pose: Pose, proportions = NORMAL): Rigged {
  const { twist } = pose;
  const hips = rotation(pose.hips, pose.hips.angle);
  const torso = rotation(pose.hips, pose.lean);
  const neck = add(transform(torso, turned(skeleton.neck, twist)), pose.head);
  const head = deformed(rotation(neck, pose.head.angle), scaled(proportions.head));
  const knot = transform(torso, turned(skeleton.knot, twist));

  const arm = (side: Side, p: ArmPose) => {
    const length = proportions.arm * p.stretch;
    const root = transform(torso, turned(skeleton.shoulder[side], twist));
    const target = { x: root.x + p.x * length, y: root.y + p.y * length };
    const upper = skeleton.upperArm * length;
    const limb = solveLimb(root, target, upper, skeleton.forearm * length, p.bend);
    const forearmAngle = boneAngle(limb.middle, limb.end);
    const long = { scaleY: length };
    return {
      limb,
      upperArm: deformed(rotation(root, boneAngle(root, limb.middle)), long),
      forearm: deformed(rotation(limb.middle, forearmAngle), long),
      hand: deformed(rotation(limb.end, forearmAngle + p.angle), scaled(proportions.fist)),
    };
  };

  const leg = (side: Side, p: LegPose) => {
    const root = transform(hips, turned(skeleton.hip[side], twist));
    const { thigh, shin } = skeleton;
    const limb = solveLimb(root, p, thigh * p.stretch, shin * p.stretch, p.bend);
    // The shin and shoe are one part. It is sheared, so that the sole keeps its own direction
    // whatever the angle of the shin: a planted foot is always flat on the floor.
    const down = direction(boneAngle(limb.middle, limb.end) + 90);
    const long = { scaleY: p.stretch };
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
    tie: rotation(knot, pose.lean + pose.tie),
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
    pelvis: pose.hips,
    neck,
  };
}

/** Places a fighter in the room. `facing` -1 is the mirror image, which faces left. */
export function placement(position: Point, facing: 1 | -1): Matrix {
  return { a: facing, b: 0, c: 0, d: 1, tx: position.x, ty: position.y };
}

const FAR_ARM: readonly PartId[] = ['farUpperArm', 'farForearm', 'farHand'];
const NEAR_ARM: readonly PartId[] = ['nearUpperArm', 'nearForearm', 'nearHand'];
const FAR_LEG: readonly PartId[] = ['farThigh', 'farShin'];
const NEAR_LEG: readonly PartId[] = ['nearThigh', 'nearShin'];
const BODY: readonly PartId[] = ['hips', 'torso', 'tie', 'head', 'face'];

/** The parts from back to front, in groups. A limb that crosses the body is a group of its own. */
export function drawOrder(pose: Pose): readonly (readonly PartId[])[] {
  const body = pose.nearLegInFront
    ? [[...FAR_LEG, ...BODY], NEAR_LEG]
    : [[...FAR_LEG, ...NEAR_LEG, ...BODY]];
  return pose.farArmInFront ? [...body, FAR_ARM, NEAR_ARM] : [FAR_ARM, ...body, NEAR_ARM];
}
