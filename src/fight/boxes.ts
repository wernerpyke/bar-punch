/** In tenths of a unit: forward from the feet of the fighter, and up from the floor. */
export interface Box {
  readonly back: number;
  readonly front: number;
  readonly bottom: number;
  readonly top: number;
}

/** What a blow can land on. Arms are not here: a raised arm is a guard, not a target. */
export interface Target {
  /** The head, the torso and the hips. */
  readonly body: readonly Box[];
  /** Only for an attack that is too low for the body, such as a sweep. */
  readonly legs: readonly Box[];
}

const sameHeight = (a: Box, b: Box): boolean => a.top > b.bottom && a.bottom < b.top;

/**
 * The largest distance between two fighters who face each other at which a hitbox touches the
 * other one, in tenths of a unit. Null if it goes over or under everything.
 */
export function reachOf(hit: Box, { body, legs }: Target): number | null {
  const low = (hit.top + hit.bottom) / 2 < Math.min(...body.map(({ bottom }) => bottom));
  const touched = (low ? legs : body).filter((box) => sameHeight(hit, box));
  if (touched.length === 0) return null;
  return hit.front + Math.max(...touched.map(({ front }) => front));
}
