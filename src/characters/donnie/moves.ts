import type { Move, Pose } from '../../rig/pose';
import { poses } from './poses';

/**
 * 14 ticks of windup, 2 of extension, 6 held at the hit, 18 of recovery. The foot goes up under the
 * body, over the knee and out, as in the reference. The way back is our own: it has no reference.
 *
 * It starts and ends in `guard`, and stands where the far foot is in that pose.
 */
export function kick(guard: Pose): Move {
  const over = (pose: Pose): Pose => {
    const shift = guard.farLeg.x - pose.farLeg.x;
    const moved = <T extends { x: number }>(part: T): T => ({ ...part, x: part.x + shift });
    return {
      ...pose,
      hips: moved(pose.hips),
      nearLeg: moved(pose.nearLeg),
      farLeg: moved(pose.farLeg),
    };
  };
  const [lift, windup, extend, hit] = [
    over(poses.kickLift),
    over(poses.kickWindup),
    over(poses.kickExtend),
    over(poses.kickHit),
  ];
  return {
    keys: [
      { tick: 0, pose: guard, ease: 'in' },
      { tick: 5, pose: lift, ease: 'linear' },
      { tick: 10, pose: windup, ease: 'hold' },
      { tick: 14, pose: extend, ease: 'hold' },
      { tick: 16, pose: hit, ease: 'hold' },
      { tick: 22, pose: hit, ease: 'inOut' },
      { tick: 28, pose: windup, ease: 'linear' },
      { tick: 33, pose: lift, ease: 'out' },
      { tick: 40, pose: guard, ease: 'hold' },
    ],
    length: 40,
    loop: false,
  };
}
