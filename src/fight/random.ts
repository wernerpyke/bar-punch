/** Part of the fight state, so that a replay makes the same choices. */
export interface Random {
  seed: number;
}

/** A whole number from 0 up to but not including `limit`. This is Mulberry32. */
export function random(state: Random, limit: number): number {
  state.seed = (state.seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(state.seed ^ (state.seed >>> 15), 1 | state.seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) * limit) / 2 ** 32);
}
