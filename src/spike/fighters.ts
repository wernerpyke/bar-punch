import { art as donnieArt } from '../characters/donnie/art';
import { donnieMoves } from '../characters/donnie/moves';
import { skeleton as donnie } from '../characters/donnie/skeleton';
import { art as postmanArt } from '../characters/postman/art';
import { postmanMoves } from '../characters/postman/moves';
import { skeleton as postman } from '../characters/postman/skeleton';
import type { CharacterArt } from '../render/art';
import type { MoveSet } from '../rig/move-player';
import type { Skeleton } from '../rig/skeleton';

export interface Fighter {
  readonly name: string;
  readonly skeleton: Skeleton;
  readonly art: CharacterArt;
  readonly moves: MoveSet;
}

/** The first one is used at the start, and is also the opponent. */
export const fighters: readonly [Fighter, ...Fighter[]] = [
  { name: 'Donnie', skeleton: donnie, art: donnieArt, moves: donnieMoves },
  { name: 'Postman', skeleton: postman, art: postmanArt, moves: postmanMoves },
];
