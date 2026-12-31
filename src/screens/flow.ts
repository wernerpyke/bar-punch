import { BEAT } from '../fight/beat';

/** Beats after "Continue" in which only the lantern moves. */
export const COUNT_IN = 2;

/** Which screen is open, and if the fight runs. It does not know the page or the fight. */
export class Flow {
  private open: 'select' | 'fight' | 'paused' | 'count-in' = 'select';
  /** Of the count-in, in parts of a beat. */
  private left = 0;

  get screen() {
    return this.open;
  }

  /** How many beats the lantern is behind the fight, so that it arrives at the same moment. */
  get behind(): number {
    return this.left / BEAT;
  }

  start(): void {
    this.open = 'fight';
    this.left = 0;
  }

  pause(): void {
    if (this.open === 'fight' || this.open === 'count-in') this.open = 'paused';
  }

  continue(): void {
    if (this.open !== 'paused') return;
    this.open = 'count-in';
    this.left = COUNT_IN * BEAT;
  }

  /** After a knockout. */
  finish(): void {
    if (this.open === 'fight') this.open = 'select';
  }

  exit(): void {
    if (this.open !== 'paused') return;
    this.open = 'select';
    this.left = 0;
  }

  /** One tick. False when the fighters stand still. */
  tick(bpm: number): boolean {
    if (this.open === 'count-in') {
      this.left = Math.max(0, this.left - bpm);
      if (this.left === 0) this.open = 'fight';
      return false;
    }
    return this.open !== 'paused';
  }
}
