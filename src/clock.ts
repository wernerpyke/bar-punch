export const TICKS_PER_SECOND = 60;

/** Counts ticks and beats. A new tempo changes the length of the beats that follow, not the past. */
export class BeatClock {
  private ticks = 0;
  private tempo: number;
  /** The tick and beat of the last tempo change. Adding up small steps would lose accuracy. */
  private changed = { tick: 0, beat: 0 };

  constructor(bpm: number) {
    this.tempo = bpm;
  }

  get tick(): number {
    return this.ticks;
  }

  /** Beats since the start. A whole number is exactly on the beat. */
  get beat(): number {
    const { tick, beat } = this.changed;
    return beat + ((this.ticks - tick) * this.tempo) / (60 * TICKS_PER_SECOND);
  }

  get bpm(): number {
    return this.tempo;
  }

  set bpm(bpm: number) {
    this.changed = { tick: this.ticks, beat: this.beat };
    this.tempo = bpm;
  }

  advance(): void {
    this.ticks++;
  }
}
