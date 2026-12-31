export type Attack = 'punch' | 'kick';

/**
 * What a fighter is asked to do in one tick. The fight does not know who asks: the touch buttons, the
 * keyboard, the computer or a replay.
 */
export interface Input {
  /** Held. 1 is forward, -1 is back. */
  readonly direction: 1 | 0 | -1;
  /** Pressed in this tick. */
  readonly attack: Attack | null;
}

export const STILL: Input = { direction: 0, attack: null };
