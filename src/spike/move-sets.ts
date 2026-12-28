import type { MoveSet } from '../rig/move-player';
import { combined } from './combined';
import { exampleOnly } from './example-only';

export interface NamedMoves {
  readonly name: string;
  readonly moves: MoveSet;
}

/** The sets that the test panel can switch between. The first one is used at the start. */
export const moveSets: readonly [NamedMoves, ...NamedMoves[]] = [
  { name: '4A: example only', moves: exampleOnly },
  { name: '4B: combined', moves: combined },
];
