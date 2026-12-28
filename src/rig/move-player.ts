import type { BeatClock } from '../clock';
import { type Move, mixPose, type Pose, sampleMove, shifted } from './pose';

export type Attack = 'punch' | 'kick';
/** What happens to a fighter in a fight. */
export type Reaction = 'block' | 'parry' | 'hitHead' | 'hitBody' | 'knockoutHead' | 'knockoutBody';
export type MoveName =
  | 'idle'
  | 'walkForward'
  | 'walkBack'
  | Attack
  | 'advancePunch'
  | 'retreatPunch'
  | 'advanceKick'
  | 'retreatKick'
  | Reaction;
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
const BLOWS: ReadonlySet<MoveName> = new Set([
  'block',
  'hitHead',
  'hitBody',
  'knockoutHead',
  'knockoutBody',
]);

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

  /** The fighter with the higher number is drawn in front: a parry, then an attack. */
  get priority(): number {
    if (this.current === 'parry') return 2;
    return this.moves[this.current].contact ? 1 : 0;
  }

  /** True when a new attack can start. */
  get free(): boolean {
    const { loop, length, stays } = this.moves[this.current];
    return loop || (!stays && this.moveTick >= length);
  }

  /** The tick of the current move, on the scale of its keys. */
  get moveTick(): number {
    const { loop, length } = this.moves[this.current];
    return loop ? (this.clock.beat * TICKS_PER_BEAT) % length : this.clock.tick - this.started;
  }

  /** Stands still again, at once. */
  reset(): void {
    this.current = 'idle';
    this.started = Number.NEGATIVE_INFINITY;
  }

  /**
   * Call once after each tick of the clock. Returns how far to move, in percent of the leg length. A
   * reaction stops any move, and its first pose shows in this same tick.
   */
  step(intent: Intent, reaction: Reaction | null = null): number {
    const beats = this.clock.beat - this.lastBeat;
    this.lastBeat = this.clock.beat;

    const playing = this.moves[this.current];
    // The tick that has just passed still belongs to the attack, also when it is the last one.
    const attacked = playing.loop ? 0 : (playing.travel ?? 0) / playing.length;
    // An attack always plays to its end. The fight rules will decide this later.
    if (reaction) {
      this.start(reaction, attacked);
    } else if (this.free) {
      const next = moveFor(intent);
      if (next !== this.current || !playing.loop) this.start(next, attacked);
    }
    const pose = sampleMove(this.moves[this.current], this.moveTick);
    // A blow lands at once. Only a parry is his own action, so he moves into it.
    const sudden = BLOWS.has(this.current);
    const blend = sudden ? 1 : (this.clock.tick - this.started + 1) / (BLEND + 1);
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
