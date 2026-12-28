import { art as donnieArt } from '../characters/donnie/art';
import { skeleton as donnie } from '../characters/donnie/skeleton';
import type { CharacterArt } from '../render/art';
import type { MoveSet } from '../rig/move-player';
import type { Skeleton } from '../rig/skeleton';
import { combined } from './combined';
import { exampleOnly } from './example-only';
import { art as postmanArt } from './postman/art';
import { postmanMoves } from './postman/moves';
import { skeleton as postman } from './postman/skeleton';

/** A body with a set of moves. Every body can play every set. */
export interface Fighter {
  readonly name: string;
  readonly skeleton: Skeleton;
  readonly art: CharacterArt;
  readonly moves: MoveSet;
}

/** The first one is used at the start, and is also the opponent. */
export const fighters: readonly [Fighter, ...Fighter[]] = [
  { name: 'Donnie, 4B: combined', skeleton: donnie, art: donnieArt, moves: combined },
  { name: 'Donnie, 4A: example only', skeleton: donnie, art: donnieArt, moves: exampleOnly },
  { name: 'Postman, own moves', skeleton: postman, art: postmanArt, moves: postmanMoves },
  { name: "Postman, Donnie's 4B moves", skeleton: postman, art: postmanArt, moves: combined },
];
