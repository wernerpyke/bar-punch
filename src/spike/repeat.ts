import { type Input, STILL } from '../fight/input';
import type { Tools } from '../settings';
import { inputOf } from './scene';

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
