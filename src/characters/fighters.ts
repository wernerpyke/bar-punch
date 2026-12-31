import type { HpSheet } from '../fight/fight';
import type { CharacterArt } from '../render/art';
import type { MoveSet } from '../rig/move-player';
import type { Skeleton } from '../rig/skeleton';
import { art as paycheckArt, opponentColours as paycheckRight } from './paycheck/art';
import { hp as paycheckHp } from './paycheck/hp';
import { paycheckMoves } from './paycheck/moves';
import { skeleton as paycheck } from './paycheck/skeleton';
import { art as postalArt, opponentColours as postalRight } from './postal/art';
import { hp as postalHp } from './postal/hp';
import { postalMoves } from './postal/moves';
import { skeleton as postal } from './postal/skeleton';

export interface Fighter {
  readonly name: string;
  readonly skeleton: Skeleton;
  readonly art: CharacterArt;
  readonly moves: MoveSet;
  readonly hp: HpSheet;
  /** Other colours for the right side, so that two of the same fighter look different. */
  readonly rightColours?: Readonly<Record<string, string>>;
  /** How far the head, the body and a block come forward, and the height
   * from which a blow counts as a hit in the head. */
  readonly front: Readonly<Record<'hitHead' | 'hitBody' | 'block' | 'neck', number>>;
}

/** The first one is on both sides at the start. */
export const fighters: readonly [Fighter, ...Fighter[]] = [
  {
    name: 'Paycheck',
    skeleton: paycheck,
    art: paycheckArt,
    moves: paycheckMoves,
    hp: paycheckHp,
    rightColours: paycheckRight,
    front: { hitHead: 15, hitBody: 16, block: 12, neck: 36.5 },
  },
  {
    name: 'Postal',
    skeleton: postal,
    art: postalArt,
    moves: postalMoves,
    hp: postalHp,
    rightColours: postalRight,
    front: { hitHead: 11, hitBody: 8, block: 14, neck: 36.5 },
  },
];
