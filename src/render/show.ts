import type { Fighter } from '../characters/fighters';
import type { Input } from '../fight/input';
import type { Point } from '../rig/matrix';
import type { MoveName, MoveSet } from '../rig/move-player';
import type { Pose } from '../rig/pose';

/** The move that a fighter shows. */
export interface Mover {
  readonly moves: MoveSet;
  readonly move: MoveName;
  readonly moveTick: number;
  readonly pose: Pose;
  /** The fighter with the higher number is drawn in front. */
  readonly priority: number;
}

/** One fighter as the stage draws it. */
export interface Actor {
  readonly fighter: Fighter;
  /** In units, from the left wall. */
  readonly x: number;
  readonly mover: Mover;
}

/** Something that the stage can show: a fight, or a scripted scene. */
export interface Show {
  readonly left: Actor;
  readonly right: Actor;
  readonly beat: number;
  /** Where the last attack landed, relative to the fighter who was hit. */
  readonly blow: Point | null;
  /** The inputs of the left and the right fighter. */
  tick(left: Input, right?: Input): void;
}
