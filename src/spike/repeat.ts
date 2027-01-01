import { type Input, STILL } from '../fight/input';
import type { Tools } from '../settings';
import { inputOf } from './scene';

/** In beats. Back is then held too early for a parry. */
const EARLY = 0.45;

/**
 * The input of "repeat" in the address. A walk is held. An attack comes on every second beat, when
 * the beat goes from `before` to `now`. Both are in beats, and count from the right moment to press.
 */
export function repeated(repeat: Tools['repeat'], before: number, now: number): Input {
  if (repeat === 'walk-forward') return { direction: 1, attack: null };
  if (repeat === 'walk-back') return { direction: -1, attack: null };
  const crossed = Math.floor(now / 2) !== Math.floor(before / 2);
  return (crossed && inputOf(repeat)) || STILL;
}

/**
 * The input of "defence" in the address, against the attacks of `repeated`. `next` is the time to the
 * next attack and `hit` the time to the blow of this one, in beats. `late` waits for the blow.
 */
export function defended(
  defence: Tools['defence'],
  { next, hit, late }: { next: number; hit: number | null; late: boolean },
): Input {
  const back: Input = { direction: -1, attack: null };
  if (defence === 'block') return hit !== null || next < EARLY ? back : STILL;
  if (defence === 'parry') return hit !== null && (!late || hit < 0.05) ? back : STILL;
  return STILL;
}
