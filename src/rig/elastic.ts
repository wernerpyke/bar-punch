import type { Point } from './matrix';

/**
 * Cartoon deformation. It is only for the eye: it never moves a contact point, and a switch can turn
 * it off. 1 is the normal shape. A part that gets longer also gets thinner.
 */
export interface Elastic {
  /** Length of the near arm. */
  readonly arm: number;
  /** Length of the near leg. */
  readonly leg: number;
  /** Length of the near fist, along the forearm. */
  readonly fist: number;
  /** Length of the torso, along the spine. The head and arms move with it. */
  readonly body: number;
  /** Height of the head. */
  readonly head: number;
  /** 0 is a normal face, 1 is fully dented, and a negative number bulges out. */
  readonly dent: number;
  /** 0 is a straight back, 1 is folded around a fist in the belly. */
  readonly fold: number;
  /** Width of the body ornament, for a bag that takes a blow. */
  readonly bag: number;
}

export const RELAXED: Elastic = {
  arm: 1,
  leg: 1,
  fist: 1,
  body: 1,
  head: 1,
  dent: 0,
  fold: 0,
  bag: 1,
};

/** A tick, and everything that is not relaxed at that tick. */
export type ElasticKey = readonly [tick: number, shape: Partial<Elastic>];
/** Sorted by tick. The first key is at tick 0. */
export type ElasticTrack = readonly [ElasticKey, ...ElasticKey[]];

export function mixElastic(a: Partial<Elastic>, b: Partial<Elastic>, t: number): Elastic {
  const mix = (key: keyof Elastic) => {
    const from = a[key] ?? RELAXED[key];
    return from + ((b[key] ?? RELAXED[key]) - from) * t;
  };
  return {
    arm: mix('arm'),
    leg: mix('leg'),
    fist: mix('fist'),
    body: mix('body'),
    head: mix('head'),
    dent: mix('dent'),
    fold: mix('fold'),
    bag: mix('bag'),
  };
}

/** Straight lines between the keys. After the last key, it stays as it is. */
export function sampleElastic(track: ElasticTrack, tick: number): Elastic {
  let index = 0;
  while ((track[index + 1]?.[0] ?? Number.POSITIVE_INFINITY) <= tick) index++;
  const [start, from] = track[index] ?? track[0];
  const next = track[index + 1];
  if (!next) return mixElastic(from, from, 0);
  return mixElastic(from, next[1], (tick - start) / (next[0] - start));
}

/** Size of the dent, as a share of the distance from the middle of the head to the cheek. */
const DEPTH = 0.6;
const RADIUS = 1.2;

/**
 * Pushes in the face around the cheek. All points are in the space of the head. The slope is less
 * than 1, so the picture never folds over itself.
 */
export function dented(p: Point, cheek: Point, amount: number): Point {
  const far = Math.hypot(p.x - cheek.x, p.y - cheek.y) / (RADIUS * cheek.x);
  if (far >= 1) return p;
  return { x: p.x - amount * DEPTH * cheek.x * (1 - far * far) ** 2, y: p.y };
}

/**
 * Pushes the middle of the torso back, front and back together, so that the body bends like a bow.
 * The neck and the hips stay in place. `neck` is the height of the neck above the hips.
 */
export function folded(p: Point, neck: number, amount: number): Point {
  const far = Math.abs(p.y + neck * 0.45) / (neck * 0.55);
  if (far >= 1) return p;
  return { x: p.x - amount * 0.36 * neck * (1 - far * far) ** 2, y: p.y };
}
