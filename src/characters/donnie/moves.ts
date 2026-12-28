import type { Move } from '../../rig/pose';
import { poses } from './poses';

/**
 * 14 ticks of windup, 2 of extension, 6 held at the hit, 18 of recovery. The foot goes up under the
 * body, over the knee and out, as in the reference. The way back is our own: it has no reference.
 */
export const kick: Move = {
  keys: [
    { tick: 0, pose: poses.idle, ease: 'in' },
    { tick: 5, pose: poses.kickLift, ease: 'linear' },
    { tick: 10, pose: poses.kickWindup, ease: 'hold' },
    { tick: 14, pose: poses.kickExtend, ease: 'hold' },
    { tick: 16, pose: poses.kickHit, ease: 'hold' },
    { tick: 22, pose: poses.kickHit, ease: 'inOut' },
    { tick: 28, pose: poses.kickWindup, ease: 'linear' },
    { tick: 33, pose: poses.kickLift, ease: 'out' },
    { tick: 40, pose: poses.idle, ease: 'hold' },
  ],
  length: 40,
  loop: false,
};
