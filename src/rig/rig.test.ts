import { describe, expect, it } from 'vitest';
import { poses } from '../characters/donnie/poses';
import { skeleton } from '../characters/donnie/skeleton';
import { skeleton as postman } from '../characters/postman/skeleton';
import { RELAXED } from './elastic';
import { solveLimb } from './ik';
import { distance, multiply, type Point, transform } from './matrix';
import { type Move, mixPose, type Pose, sampleMove } from './pose';
import {
  applyPose,
  drawOrder,
  legLength,
  placement,
  type Rigged,
  soleTarget,
  wristTarget,
} from './skeleton';

const named = Object.entries<Pose>(poses);
const root = { x: 3, y: -40 };

/** Positive when the middle joint is clockwise from the line between root and end. */
const side = (limb: { root: Point; middle: Point; end: Point }) =>
  (limb.end.x - limb.root.x) * (limb.middle.y - limb.root.y) -
  (limb.end.y - limb.root.y) * (limb.middle.x - limb.root.x);

const numbers = (value: unknown): number[] =>
  typeof value === 'number'
    ? [value]
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(numbers)
      : [];

describe('two-bone IK', () => {
  it('puts the end on a target within reach', () => {
    const limb = solveLimb(root, { x: 15, y: -31 }, 9, 12.5, 1);
    expect(distance(limb.end, { x: 15, y: -31 })).toBeCloseTo(0);
  });

  it.each([
    ['within reach', { x: 15, y: -31 }],
    ['too far', { x: 300, y: 20 }],
    ['too close', { x: 3.5, y: -40 }],
    ['on the root', root],
  ])('keeps the bone lengths for a target %s', (_, target) => {
    const limb = solveLimb(root, target, 9, 12.5, 1);
    expect(distance(limb.root, limb.middle)).toBeCloseTo(9);
    expect(distance(limb.middle, limb.end)).toBeCloseTo(12.5);
  });

  it('points straight at a target that is too far', () => {
    const limb = solveLimb({ x: 0, y: 0 }, { x: 300, y: 400 }, 9, 12.5, 1);
    expect(limb.end.x).toBeCloseTo(21.5 * 0.6);
    expect(limb.end.y).toBeCloseTo(21.5 * 0.8);
  });

  it('bends to the chosen side', () => {
    const target = { x: 15, y: -31 };
    expect(side(solveLimb(root, target, 9, 12.5, 1))).toBeGreaterThan(0);
    expect(side(solveLimb(root, target, 9, 12.5, -1))).toBeLessThan(0);
  });
});

describe('applying a pose', () => {
  it('bends the elbows down and the knees forward in the guard stance', () => {
    const { arms, legs } = applyPose(skeleton, poses.idle);
    expect(arms.far.middle.y).toBeGreaterThan(arms.far.end.y);
    for (const leg of [legs.near, legs.far]) {
      expect(side(leg)).toBeLessThan(0);
    }
  });

  it('keeps a planted sole on the floor and flat, whatever the hips do', () => {
    const standing = skeleton.hip.near.x + (poses.idle.nearLeg.x * legLength(skeleton)) / 100;
    for (const [x, y] of [
      [0, -86],
      [18, -77],
      [-18, -73],
    ] as const) {
      const pose = { ...poses.idle, hips: { x, y, angle: 0 } };
      const { parts } = applyPose(skeleton, pose);
      for (const end of [-6, 0, 9]) {
        const sole = transform(parts.nearShin, { x: end, y: skeleton.shin });
        expect(sole.x).toBeCloseTo(standing + end);
        expect(sole.y).toBeCloseTo(0);
      }
    }
  });

  it('stretches the limb but not the hand', () => {
    const { nearArm } = poses.punchHit;
    const stretched = { ...poses.punchHit, nearArm: { ...nearArm, stretch: 1.3 } };
    const { arms, parts } = applyPose(skeleton, stretched);
    expect(distance(arms.near.root, arms.near.middle)).toBeCloseTo(skeleton.upperArm * 1.3);
    expect(distance(arms.near.middle, arms.near.end)).toBeCloseTo(skeleton.forearm * 1.3);
    const wrist = transform(parts.nearHand, { x: 0, y: 0 });
    expect(distance(wrist, transform(parts.nearHand, { x: 0, y: 10 }))).toBeCloseTo(10);
  });

  it('deforms one part without moving the others', () => {
    const before = applyPose(skeleton, poses.idle).parts;
    const deform = { torso: { scaleY: 0.8, skew: 10 } };
    const after = applyPose(skeleton, { ...poses.idle, deform }).parts;
    expect(after.torso).not.toEqual(before.torso);
    expect({ ...after, torso: before.torso }).toEqual(before);
  });

  it('mirrors the opponent', () => {
    const { parts } = applyPose(skeleton, poses.punchHit);
    const fist = { x: 0, y: 12 };
    const right = transform(multiply(placement({ x: 50, y: 0 }, 1), parts.nearHand), fist);
    const left = transform(multiply(placement({ x: 50, y: 0 }, -1), parts.nearHand), fist);
    expect(right.x).toBeGreaterThan(80);
    expect(left.x - 50).toBeCloseTo(50 - right.x);
    expect(left.y).toBeCloseTo(right.y);
  });

  it('draws a raised near leg in front of a tie, but behind a bag on the near hip', () => {
    const place = (nearSide: boolean) => {
      const body = { ...skeleton, ornament: { joint: skeleton.neck, nearSide } };
      const order = drawOrder(body, poses.kickHit).flat();
      return order.indexOf('ornament') - order.indexOf('nearShin');
    };
    expect(place(false)).toBeLessThan(0);
    expect(place(true)).toBeGreaterThan(0);
    const bag = { ...skeleton, ornament: { joint: skeleton.neck, nearSide: true } };
    expect(drawOrder(bag, poses.idle)).toContainEqual(['ornament']);
  });

  it('bends the face, the hat and the torso, but only when the pose says so', () => {
    const { cheek, neck } = postman;
    const belly = { x: 5, y: neck.y / 2 };
    const bent = { ...poses.idle, elastic: { ...RELAXED, dent: 1, fold: 1 } };
    const [plain, hit] = [applyPose(postman, poses.idle).bends, applyPose(postman, bent).bends];
    expect(plain.head?.(cheek)).toEqual(cheek);
    expect(plain.torso?.(belly)).toEqual(belly);
    expect(hit.head?.(cheek).x).toBeLessThan(cheek.x - 3);
    expect(hit.torso?.(belly).x).toBeLessThan(belly.x - 3);
    // The same place on the head, as the hat and as the head.
    const hat = postman.headdress?.joint ?? { x: 0, y: 0 };
    const onHat = hit.headdress?.({ x: cheek.x - hat.x, y: cheek.y - hat.y });
    expect((onHat?.x ?? 0) + hat.x).toBeCloseTo(hit.head?.(cheek).x ?? 0);
  });

  it('keeps the far sleeve behind the body when the far fist is in front', () => {
    const order = drawOrder(skeleton, { ...poses.idle, farArmInFront: true }).flat();
    expect(order.indexOf('farUpperArm')).toBeLessThan(order.indexOf('torso'));
    expect(order.indexOf('farForearm')).toBeGreaterThan(order.indexOf('head'));
  });

  it('carries the ornament away from its joint', () => {
    const rest = applyPose(skeleton, poses.idle).parts.ornament;
    const held = applyPose(skeleton, { ...poses.idle, carry: { x: 5, y: -8 } }).parts.ornament;
    expect(held.tx - rest.tx).toBeCloseTo(5);
    expect(held.ty - rest.ty).toBeCloseTo(-8);
  });

  it('tilts a hat with the head, and keeps a hovering headdress upright above it', () => {
    const wearing = (hovers: boolean, angle: number) => {
      const body = { ...skeleton, headdress: { joint: { x: 0, y: -30 }, hovers } };
      const pose = { ...poses.idle, head: { x: 0, y: 0, angle } };
      const { parts, neck } = applyPose(body, pose);
      const { a, b, tx, ty } = parts.headdress;
      return { angle: (Math.atan2(b, a) * 180) / Math.PI, x: tx - neck.x, y: ty - neck.y };
    };
    const hat = wearing(false, 90);
    expect(hat.angle).toBeCloseTo(90);
    expect(hat.x).toBeCloseTo(30);
    const parrot = wearing(true, 90);
    expect(parrot.angle).toBeCloseTo(0);
    expect(parrot.x).toBeCloseTo(0);
    expect(parrot.y).toBeCloseTo(-30);
  });

  it.each(named)('draws every part once: %s', (_, pose) => {
    const order = drawOrder(skeleton, pose).flat();
    expect([...order].sort()).toEqual(Object.keys(applyPose(skeleton, pose).parts).sort());
  });
});

describe("Donnie's poses", () => {
  it.each(named)('has every hand and foot within reach: %s', (_, pose) => {
    const { arms, legs }: Rigged = applyPose(skeleton, pose);
    for (const which of ['near', 'far'] as const) {
      const arm = pose[`${which}Arm`];
      const { root: shoulder, end } = arms[which];
      const wanted = wristTarget(skeleton, shoulder, arm, arm.stretch);
      expect(distance(end, wanted), `${which} hand`).toBeLessThan(0.01);
      const sole = soleTarget(skeleton, which, pose[`${which}Leg`]);
      expect(distance(legs[which].end, sole), `${which} foot`).toBeLessThan(0.01);
    }
  });
});

describe("Donnie's feet", () => {
  it.each(named)('do not go through the floor: %s', (_, pose) => {
    const { parts } = applyPose(skeleton, pose);
    for (const id of ['nearShin', 'farShin'] as const) {
      // The heel and the toe of the drawn shoe.
      for (const x of Object.values(skeleton.shoe)) {
        expect(transform(parts[id], { x, y: skeleton.shin }).y).toBeLessThan(0.5);
      }
    }
  });
});

describe('sampling a move', () => {
  const { idle, punchWindup, punchHit } = poses;
  const punch: Move = {
    keys: [
      { tick: 0, pose: idle, ease: 'linear' },
      { tick: 4, pose: punchWindup, ease: 'hold' },
      { tick: 10, pose: punchHit, ease: 'hold' },
    ],
    length: 20,
    loop: false,
  };

  it('is exactly on each key at its tick', () => {
    expect(sampleMove(punch, 0)).toEqual(idle);
    expect(sampleMove(punch, 4)).toEqual(punchWindup);
    expect(sampleMove(punch, 10)).toEqual(punchHit);
  });

  it('holds a pose until the next key', () => {
    expect(sampleMove(punch, 9)).toEqual(punchWindup);
  });

  it('eases between keys', () => {
    expect(sampleMove(punch, 1).lean).toBeCloseTo(punchWindup.lean / 4);
  });

  it('keeps its last pose, or returns to its first in a loop', () => {
    expect(sampleMove(punch, 99)).toEqual(punchHit);
    const loop: Move = {
      keys: [
        { tick: 0, pose: idle, ease: 'linear' },
        { tick: 10, pose: punchHit, ease: 'linear' },
      ],
      length: 20,
      loop: true,
    };
    expect(sampleMove(loop, 15).lean).toBeCloseTo(punchHit.lean / 2);
    expect(sampleMove(loop, 25)).toEqual(sampleMove(loop, 5));
  });

  it('swings the ornament with its own timing, whatever the lean', () => {
    const swinging: Move = {
      ...punch,
      swing: [
        [0, -20],
        [14, 40],
      ],
    };
    const angle = (tick: number) => {
      const { a, b } = applyPose(skeleton, sampleMove(swinging, tick)).parts.ornament;
      return (Math.atan2(b, a) * 180) / Math.PI;
    };
    expect(angle(0)).toBeCloseTo(-20);
    expect(angle(7)).toBeCloseTo(10);
    expect(angle(14)).toBeCloseTo(40);
    expect(angle(99)).toBeCloseTo(40);
    const loop: Move = { ...swinging, loop: true };
    expect(sampleMove(loop, 17).swing + sampleMove(loop, 17).lean).toBeCloseTo(10);
  });

  it('never makes a broken number between any two poses', () => {
    for (const [, a] of named) {
      for (const [, b] of named) {
        const rigged = applyPose(skeleton, mixPose(a, b, 0.5));
        expect(numbers(rigged).every(Number.isFinite)).toBe(true);
      }
    }
  });
});
