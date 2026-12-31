import type { Key, Move, Pose } from '../../rig/pose';
import { kickElastic } from './elastic';

export type KickPoses = Readonly<
  Record<'kickReady' | 'kickLift' | 'kickWindup' | 'kickExtend' | 'kickHit', Pose>
>;

/** Turns a kick into an advance or retreat kick. */
export interface KickStep {
  /** How far the fighter steps before the kick. Negative is back. */
  readonly travel: number;
  /** Added to the lean of the body. Positive leans into the kick. */
  readonly lean: number;
  /** How far the hips sink during the step, for a low kick. */
  readonly drop?: number;
  /** Leans away during the step, before the kick itself. */
  readonly dodge?: { readonly hips: number; readonly lean: number };
}

/**
 * The timing of every kick: 14 ticks of windup, 2 of extension, 6 held at the hit, 18 of recovery.
 * The first pose, `kickReady`, tells the opponent that a kick comes: the knee is up and the fists are
 * low. With a step the feet are busy, so only the fists show it.
 *
 * The foot goes up under the body, over the knee and out, as in the assembled example. The way back
 * is our own: it has no reference.
 *
 * It starts and ends in `guard`, and stands on the far foot. With a step, the far foot moves first.
 */
export function kick(guard: Pose, own: KickPoses, step?: KickStep): Move {
  const { travel, lean, drop = 0, dodge = { hips: 0, lean: 0 } } = step ?? { travel: 0, lean: 0 };
  const placed = (pose: Pose, extraLean = 0): Pose => {
    const shift = guard.farLeg.x + travel - pose.farLeg.x;
    const moved = <T extends { x: number }>(part: T): T => ({ ...part, x: part.x + shift });
    return {
      ...pose,
      hips: { ...moved(pose.hips), angle: pose.hips.angle + extraLean * 0.3 },
      lean: pose.lean + extraLean,
      head: { ...pose.head, angle: pose.head.angle + extraLean * 0.6 },
      nearLeg: moved(pose.nearLeg),
      farLeg: moved(pose.farLeg),
    };
  };
  const { nearArm, farArm } = own.kickReady;
  const lift = placed(own.kickLift);
  const windup = placed(own.kickWindup, lean / 2);
  const hit = placed(own.kickHit, lean);

  // The near toe pushes, and the far foot goes to its new place.
  const pushing = (heel: number) => ({ ...guard.nearLeg, angle: heel });
  const start: readonly Key[] = step
    ? [
        {
          tick: 3,
          pose: {
            ...guard,
            hips: {
              ...guard.hips,
              x: guard.hips.x + travel * 0.35 + dodge.hips * 0.8,
              y: guard.hips.y + drop * 0.3,
            },
            lean: guard.lean + lean * 0.3 + dodge.lean * 0.8,
            nearArm,
            farArm,
            nearLeg: pushing(travel > 0 ? 28 : 12),
            farLeg: { ...guard.farLeg, x: guard.farLeg.x + travel * 0.55, y: -12 },
          },
          ease: 'linear',
        },
        {
          tick: 7,
          pose: {
            ...guard,
            hips: {
              ...guard.hips,
              x: guard.hips.x + travel * 0.7 + 14 + dodge.hips,
              y: guard.hips.y + drop * 0.7,
            },
            lean: guard.lean + lean * 0.5 + dodge.lean,
            nearArm,
            farArm,
            nearLeg: pushing(travel > 0 ? 45 : 25),
            farLeg: { ...guard.farLeg, x: guard.farLeg.x + travel },
          },
          ease: 'linear',
        },
      ]
    : [{ tick: 3, pose: placed(own.kickReady), ease: 'linear' }];

  return {
    keys: [
      { tick: 0, pose: guard, ease: 'in' },
      ...start,
      { tick: 10, pose: windup, ease: 'hold' },
      { tick: 14, pose: placed(own.kickExtend, lean), ease: 'hold' },
      { tick: 16, pose: hit, ease: 'hold' },
      { tick: 22, pose: hit, ease: 'inOut' },
      { tick: 28, pose: windup, ease: 'linear' },
      { tick: 33, pose: lift, ease: 'out' },
      { tick: 40, pose: placed(guard), ease: 'hold' },
    ],
    length: 40,
    loop: false,
    contact: { tick: 16, limb: 'foot' },
    elastic: kickElastic,
    smear: [10, 14],
    travel,
  };
}
