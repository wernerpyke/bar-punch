import { kick } from '../characters/donnie/moves';
import { poses } from '../characters/donnie/poses';
import { type MoveSet, TICKS_PER_BEAT } from '../rig/move-player';
import type { Move, Pose } from '../rig/pose';

/** Swaps between the guard stance and one other pose, once in two beats. */
const shuffle = (pose: Pose, travel: number): Move => ({
  keys: [
    { tick: 0, pose: poses.idle, ease: 'inOut' },
    { tick: TICKS_PER_BEAT, pose, ease: 'inOut' },
  ],
  length: 2 * TICKS_PER_BEAT,
  loop: true,
  travel,
});

/** Uses the still poses of step 3. Steps 4A and 4B replace everything here except the kick. */
const placeholder: MoveSet = {
  idle: {
    keys: [{ tick: 0, pose: poses.idle, ease: 'hold' }],
    length: TICKS_PER_BEAT,
    loop: true,
  },
  walkForward: shuffle(poses.walkForward, 24),
  walkBack: shuffle(poses.walkBack, -20),
  punch: {
    keys: [
      { tick: 0, pose: poses.idle, ease: 'out' },
      { tick: 8, pose: poses.punchWindup, ease: 'hold' },
      { tick: 12, pose: poses.punchHit, ease: 'hold' },
      { tick: 18, pose: poses.punchHit, ease: 'inOut' },
      { tick: 30, pose: poses.idle, ease: 'hold' },
    ],
    length: 30,
    loop: false,
  },
  kick,
};

export interface NamedMoves {
  readonly name: string;
  readonly moves: MoveSet;
}

/** The sets that the test panel can switch between. The first one is used at the start. */
export const moveSets: readonly [NamedMoves, ...NamedMoves[]] = [
  { name: 'Placeholder', moves: placeholder },
];
