import { art as donnieArt, opponentColours as donnieRight } from '../characters/donnie/art';
import { donnieMoves } from '../characters/donnie/moves';
import { skeleton as donnie } from '../characters/donnie/skeleton';
import { art as postmanArt, opponentColours as postmanRight } from '../characters/postman/art';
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
  /** Other colours for the right side, so that two of the same fighter look different. */
  readonly rightColours?: Readonly<Record<string, string>>;
  /** How far the head, the body and a block come forward, and the height
   * from which a blow counts as a hit in the head. */
  readonly front: Readonly<Record<'hitHead' | 'hitBody' | 'block' | 'neck', number>>;
}

/** The first one is on both sides at the start. */
export const fighters: readonly [Fighter, ...Fighter[]] = [
  {
    name: 'Donnie',
    skeleton: donnie,
    art: donnieArt,
    moves: donnieMoves,
    rightColours: donnieRight,
    front: { hitHead: 15, hitBody: 16, block: 12, neck: 36.5 },
  },
  {
    name: 'Postman',
    skeleton: postman,
    art: postmanArt,
    moves: postmanMoves,
    rightColours: postmanRight,
    front: { hitHead: 11, hitBody: 8, block: 14, neck: 36.5 },
  },
];
