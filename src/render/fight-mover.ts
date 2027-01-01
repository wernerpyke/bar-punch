import { BLOWS, type MoveName, type MoveSet } from '../rig/move-player';
import { mixPose, type Pose, sampleMove, shifted } from '../rig/pose';
import type { Mover } from './show';

/** Ticks to go from any pose into a new move. */
const BLEND = 4;

/** Shows the moves that the fight asks for, and makes the change between two moves smooth. */
export class FightMover implements Mover {
  readonly moves: MoveSet;
  move: MoveName = 'idle';
  moveTick = 0;
  pose: Pose;
  private from: Pose;
  private started = Number.NEGATIVE_INFINITY;
  private age = BLEND;

  constructor(moves: MoveSet) {
    this.moves = moves;
    this.from = this.pose = sampleMove(moves.idle, 0);
  }

  get priority(): number {
    if (this.move === 'parry') return 2;
    return this.moves[this.move].contact ? 1 : 0;
  }

  /**
   * Call once in each tick. `started` tells two of the same move apart. `moved` is how far the
   * fighter went forward in this tick, in percent of the leg length.
   */
  show(move: MoveName, moveTick: number, started: number, moved: number): void {
    if (move !== this.move || started !== this.started) {
      this.from = this.pose;
      this.age = 0;
    }
    this.age++;
    // The fighter moves on during the change. The feet of the old pose do not.
    this.from = shifted(this.from, -moved);
    Object.assign(this, { move, moveTick, started });
    const { contact } = this.moves[move];
    const pose = sampleMove(this.moves[move], moveTick);
    // A blow shows at once. The hit always shows its full pose, also after a very short windup.
    const done = this.age > BLEND || BLOWS.has(move) || (contact && moveTick >= contact.tick);
    this.pose = done ? pose : mixPose(this.from, pose, this.age / (BLEND + 1));
  }
}
