import type { BeatClock } from '../clock';
import { type Move, mixPose, type Pose, sampleMove } from './pose';

export type Attack = 'punch' | 'kick';
export type MoveName = 'idle' | 'walkForward' | 'walkBack' | Attack;
export type MoveSet = Readonly<Record<MoveName, Move>>;

/** What a fighter is asked to do in one tick. */
export interface Intent {
  /** 1 is forward, -1 is back. */
  readonly direction: 1 | 0 | -1;
  readonly attack: Attack | null;
}

/** Looping moves follow the beat. Their keys are written for 120 BPM, where a beat has 30 ticks. */
export const TICKS_PER_BEAT = 30;

/** Ticks to go from any pose into a new move. */
const BLEND = 4;

/** Plays the moves of one fighter. The same intents at the same ticks always give the same poses. */
export class MovePlayer {
  moves: MoveSet;
  private readonly clock: BeatClock;
  private current: MoveName = 'idle';
  private started = Number.NEGATIVE_INFINITY;
  private from: Pose;
  private shown: Pose;
  private lastBeat: number;

  constructor(moves: MoveSet, clock: BeatClock) {
    this.moves = moves;
    this.clock = clock;
    this.lastBeat = clock.beat;
    this.from = this.shown = sampleMove(moves.idle, this.moveTick);
  }

  get pose(): Pose {
    return this.shown;
  }

  get move(): MoveName {
    return this.current;
  }

  /** The tick of the current move, on the scale of its keys. */
  get moveTick(): number {
    const { loop, length } = this.moves[this.current];
    return loop ? (this.clock.beat * TICKS_PER_BEAT) % length : this.clock.tick - this.started;
  }

  /** Call once after each tick of the clock. Returns how far to walk, in percent of the leg length. */
  step({ direction, attack }: Intent): number {
    const beats = this.clock.beat - this.lastBeat;
    this.lastBeat = this.clock.beat;

    const playing = this.moves[this.current];
    // An attack always plays to its end. The fight rules will decide this later.
    if (playing.loop || this.moveTick >= playing.length) {
      const walk = direction === 1 ? 'walkForward' : direction === -1 ? 'walkBack' : 'idle';
      const next = attack ?? walk;
      if (next !== this.current || !playing.loop) this.start(next);
    }
    const pose = sampleMove(this.moves[this.current], this.moveTick);
    const blend = (this.clock.tick - this.started + 1) / (BLEND + 1);
    this.shown = blend < 1 ? mixPose(this.from, pose, blend) : pose;

    const { travel = 0, length } = this.moves[this.current];
    return (travel * beats * TICKS_PER_BEAT) / length;
  }

  private start(name: MoveName): void {
    this.from = this.shown;
    this.current = name;
    this.started = this.clock.tick;
  }
}
