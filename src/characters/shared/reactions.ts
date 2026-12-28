import type { Reaction } from '../../rig/move-player';
import { type ArmPose, type LegPose, type Move, mixPose, type Pose } from '../../rig/pose';
import { arm, leg, type Pair } from './walk';

export interface ReactionStyle {
  /** How far a hit pushes the fighter back, in percent of the leg length. */
  readonly stagger: number;
  /** Height of the hips above the floor when he lies on his back. */
  readonly lying: number;
  /** Changes the raised forearms of the block into the character's own way to block. */
  readonly block?: Partial<Pose>;
}

const palm = (place: Pair, more: Partial<ArmPose> = {}): ArmPose => ({
  ...arm(place),
  shape: 'palm',
  ...more,
});

const moved = <T extends { x: number }>(part: T, x: number): T => ({ ...part, x: part.x + x });

/**
 * What happens to a fighter. All characters use these poses. They start from the feet of `guard`, so
 * each character keeps his own stance.
 *
 * Tick 0 is the moment of the hit, so a reaction shows its strongest pose at once.
 */
export function reactions(
  guard: Pose,
  { stagger, lying, block: ownBlock }: ReactionStyle,
): Readonly<Record<Reaction, Move>> {
  const { hips, nearLeg, farLeg } = guard;
  const flat = { ...nearLeg, angle: 0 };

  /** The front foot steps back under the body, then the rear foot. One foot always stands. */
  const hit = (impact: Pose, length: number): Move => {
    const back = -stagger;
    const end: Pose = {
      ...guard,
      hips: moved(hips, back),
      nearLeg: moved(nearLeg, back),
      farLeg: moved(farLeg, back),
    };
    const after = (share: number, near: LegPose, far: LegPose): Pose => {
      const pose = mixPose(impact, end, share);
      // The hands close again halfway.
      const { shape } = share < 0.5 ? impact.nearArm : guard.nearArm;
      return {
        ...pose,
        nearArm: { ...pose.nearArm, shape },
        farArm: { ...pose.farArm, shape },
        nearLeg: near,
        farLeg: far,
      };
    };
    const rearUp = { ...nearLeg, angle: 25 };
    return {
      keys: [
        { tick: 0, pose: impact, ease: 'hold' },
        { tick: 4, pose: impact, ease: 'linear' },
        {
          tick: 8,
          pose: after(0.25, flat, { ...moved(farLeg, back * 0.6), y: -9, angle: -12 }),
          ease: 'linear',
        },
        { tick: 12, pose: after(0.45, rearUp, moved(farLeg, back)), ease: 'linear' },
        {
          tick: 16,
          pose: after(
            0.7,
            { ...moved(nearLeg, back * 0.6), y: -9, angle: 15 },
            moved(farLeg, back),
          ),
          ease: 'linear',
        },
        {
          tick: 20,
          pose: { ...after(0.9, moved(nearLeg, back), moved(farLeg, back)), face: 'neutral' },
          ease: 'out',
        },
        { tick: length, pose: end, ease: 'hold' },
      ],
      length,
      loop: false,
      travel: back,
    };
  };

  const hitHead: Pose = {
    ...guard,
    hips: { x: hips.x - 14, y: -86, angle: -6 },
    lean: -20,
    twist: -0.3,
    head: { x: -4, y: 1, angle: -28 },
    face: 'hurt',
    swing: -35,
    nearArm: palm([-33, 60]),
    farArm: palm([70, 28]),
    nearLeg: flat,
    farLeg: { ...farLeg, y: -6, angle: -25 },
  };
  const hitBody: Pose = {
    ...guard,
    hips: { x: hips.x - 28, y: -77, angle: 12 },
    lean: 34,
    head: { x: 2, y: 4, angle: 24 },
    face: 'hurt',
    swing: -50,
    nearArm: palm([23, 74]),
    farArm: palm([60, 42]),
    nearLeg: flat,
  };

  const block: Pose = {
    ...guard,
    hips: { x: hips.x - 9, y: -82, angle: 0 },
    lean: -3,
    twist: 0.25,
    head: { x: -1, y: 2, angle: 7 },
    nearArm: arm([51, -42]),
    farArm: { ...arm([23, -51]), angle: -10 },
    farArmInFront: true,
    ...ownBlock,
  };
  /** The force of the blow: he is pushed back over his rear foot, behind his arms. */
  const blockJolt: Pose = {
    ...block,
    hips: { x: hips.x - 19, y: -78, angle: -4 },
    lean: block.lean - 10,
    head: { ...block.head, x: block.head.x - 1, angle: block.head.angle - 5 },
    nearArm: moved(block.nearArm, -10),
    farArm: moved(block.farArm, -9),
    // What he holds goes back with his hands.
    ...(block.carry && { carry: moved(block.carry, -3) }),
  };

  const parryReady: Pose = {
    ...guard,
    hips: { x: hips.x, y: -84, angle: 0 },
    twist: 0,
    farArm: palm([30, -60], { angle: -35 }),
    farArmInFront: true,
  };
  /** He sways back, and the front hand slaps the attack down. The near fist is ready behind. */
  const parry: Pose = {
    ...guard,
    hips: { x: hips.x - 14, y: -80, angle: 0 },
    lean: 4,
    twist: -0.6,
    head: { x: 0, y: 0, angle: 4 },
    face: 'attacking',
    swing: 14,
    nearArm: arm([-47, 14]),
    farArm: palm([66, 12], { angle: -10 }),
    farArmInFront: true,
  };

  const struck: Pose = { ...hitHead, lean: -28, head: { x: -5, y: 1, angle: -40 } };
  const airborne: Pose = {
    ...hitHead,
    hips: { x: hips.x - 60, y: -112, angle: -55 },
    lean: -72,
    twist: 0,
    head: { x: -2, y: 1, angle: -95 },
    face: 'knockedOut',
    swing: 60,
    nearArm: palm([51, -65]),
    farArm: palm([70, -47]),
    nearLeg: leg(50, -72, -60),
    farLeg: leg(10, -138, -75),
  };
  const lyingAt = (height: number, kick: number): Pose => ({
    ...airborne,
    hips: { x: hips.x - 112, y: -lying - height, angle: -88 },
    lean: -90,
    twist: 0.4,
    head: { x: 0, y: 0, angle: -86 },
    nearArm: palm([65, 5], { bend: -1 }),
    farArm: palm([56, 37]),
    nearLeg: leg(-112 + 145, -kick, -80),
    farLeg: leg(-112 + 25, -kick),
  });

  return {
    hitHead: hit(hitHead, 30),
    hitBody: hit(hitBody, 32),
    block: {
      keys: [
        { tick: 0, pose: blockJolt, ease: 'hold' },
        { tick: 4, pose: blockJolt, ease: 'out' },
        { tick: 10, pose: block, ease: 'hold' },
        { tick: 13, pose: block, ease: 'inOut' },
        { tick: 20, pose: guard, ease: 'hold' },
      ],
      length: 20,
      loop: false,
    },
    // Starts before the hit: the hand meets the attack at the contact tick.
    parry: {
      keys: [
        { tick: 0, pose: parryReady, ease: 'hold' },
        { tick: 3, pose: parryReady, ease: 'hold' },
        { tick: 4, pose: parry, ease: 'hold' },
        { tick: 9, pose: parry, ease: 'inOut' },
        { tick: 14, pose: guard, ease: 'hold' },
      ],
      length: 14,
      loop: false,
      contact: { tick: 4, limb: 'palm' },
    },
    knockout: {
      keys: [
        { tick: 0, pose: struck, ease: 'hold' },
        { tick: 5, pose: struck, ease: 'out' },
        { tick: 13, pose: airborne, ease: 'in' },
        { tick: 24, pose: lyingAt(0, 0), ease: 'out' },
        { tick: 29, pose: lyingAt(14, 12), ease: 'in' },
        { tick: 34, pose: lyingAt(0, 0), ease: 'hold' },
      ],
      length: 34,
      loop: false,
      stays: true,
    },
  };
}
