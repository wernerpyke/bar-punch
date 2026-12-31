import { BEAT } from './fight/beat';

/** Counts ticks and beats for the scripted scenes, in whole numbers. A fight has its own state. */
export class BeatClock {
  private ticks = 0;
  private time = 0;
  bpm: number;

  constructor(bpm: number) {
    this.bpm = bpm;
  }

  get tick(): number {
    return this.ticks;
  }

  /** Beats since the start. A whole number is exactly on the beat. */
  get beat(): number {
    return this.time / BEAT;
  }

  advance(): void {
    this.ticks++;
    this.time += this.bpm;
  }
}
