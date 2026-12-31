export const TICKS_PER_SECOND = 60;
/**
 * One beat. Each tick adds the BPM, because a beat has 60 x 60 / BPM ticks. All places in the beat
 * are then whole numbers, at every tempo.
 */
export const BEAT = 60 * TICKS_PER_SECOND;

/** The poses are written for 120 BPM, where a beat has this many ticks. */
export const TICKS_PER_BEAT = 30;

/** The parts of a beat in some milliseconds, times 1000, so that the result is a whole number. */
export const thousandthsIn = (milliseconds: number, bpm: number): number =>
  milliseconds * bpm * TICKS_PER_SECOND;

/** For people. The fight rules do not use this. */
export const toMilliseconds = (parts: number, bpm: number): number =>
  (parts * 1000) / (bpm * TICKS_PER_SECOND);
