import type { BeatClock } from '../clock';
import { type Move, mixPose, type Pose, sampleMove, shifted } from './pose';

export type Attack = 'punch' | 'kick';
export type MoveName =
  | 'idle'
  | 'walkForward'
  | 'walkBack'
  | Attack
  | 'advancePunch'
  | 'retreatPunch'
  | 'advanceKick'
  | 'retreatKick';
export type MoveSet = Readonly<Record<MoveName, Move>>;

const ADVANCE = { punch: 'advancePunch', kick: 'advanceKick' } as const;
const RETREAT = { punch: 'retreatPunch', kick: 'retreatKick' } as const;

/** The move for a held direction and an attack that is pressed. */
function moveFor({ direction, attack }: Intent): MoveName {
  if (direction === 1) return attack ? ADVANCE[attack] : 'walkForward';
  if (direction === -1) return attack ? RETREAT[attack] : 'walkBack';
  return attack ?? 'idle';
}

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

  /** True when a new attack can start. */
  get free(): boolean {
    const { loop, length } = this.moves[this.current];
    return loop || this.moveTick >= length;
  }

  /** The tick of the current move, on the scale of its keys. */
  get moveTick(): number {
    const { loop, length } = this.moves[this.current];
    return loop ? (this.clock.beat * TICKS_PER_BEAT) % length : this.clock.tick - this.started;
  }

  /** Call once after each tick of the clock. Returns how far to move, in percent of the leg length. */
  step(intent: Intent): number {
    const beats = this.clock.beat - this.lastBeat;
    this.lastBeat = this.clock.beat;

    const playing = this.moves[this.current];
    // The tick that has just passed still belongs to the attack, also when it is the last one.
    const attacked = playing.loop ? 0 : (playing.travel ?? 0) / playing.length;
    // An attack always plays to its end. The fight rules will decide this later.
    if (this.free) {
      const next = moveFor(intent);
      if (next !== this.current || !playing.loop) this.start(next, attacked);
    }
    const pose = sampleMove(this.moves[this.current], this.moveTick);
    const blend = (this.clock.tick - this.started + 1) / (BLEND + 1);
    this.shown = blend < 1 ? mixPose(this.from, pose, blend) : pose;

    const { travel = 0, length, loop } = this.moves[this.current];
    return attacked + (loop ? (travel * beats * TICKS_PER_BEAT) / length : 0);
  }

  private start(name: MoveName, moved: number): void {
    // The fighter has moved on since the last pose. Its feet have not.
    this.from = shifted(this.shown, -moved);
    this.current = name;
    this.started = this.clock.tick;
  }
}
