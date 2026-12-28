import { describe, expect, it } from 'vitest';
import { dented, folded, RELAXED, sampleElastic } from './elastic';

const cheek = { x: 14, y: -9 };

describe('a dented head', () => {
  it('pushes the cheek in, and leaves the back of the head alone', () => {
    expect(dented(cheek, cheek, 1).x).toBeLessThan(cheek.x - 6);
    expect(dented({ x: -12, y: -9 }, cheek, 1)).toEqual({ x: -12, y: -9 });
    expect(dented(cheek, cheek, 0)).toEqual(cheek);
  });

  it('never folds the picture over itself', () => {
    for (let y = -30; y < 5; y++) {
      for (let x = -16; x < 20; x += 0.5) {
        expect(dented({ x: x + 0.5, y }, cheek, 1).x).toBeGreaterThan(dented({ x, y }, cheek, 1).x);
      }
    }
  });
});

describe('a folded body', () => {
  it('pushes the belly back, and leaves the neck and the hips in place', () => {
    expect(folded({ x: 10, y: -9 }, 20, 1).x).toBeLessThan(4);
    expect(folded({ x: 0, y: -20 }, 20, 1)).toEqual({ x: 0, y: -20 });
    expect(folded({ x: 0, y: 2 }, 20, 1)).toEqual({ x: 0, y: 2 });
  });
});

describe('an elastic track', () => {
  it('goes in straight lines between keys, and is relaxed where a key says nothing', () => {
    const track = [
      [0, {}],
      [4, { dent: 1, body: 0.8 }],
      [8, {}],
    ] as const;
    expect(sampleElastic(track, 2)).toEqual({ ...RELAXED, dent: 0.5, body: 0.9 });
    expect(sampleElastic(track, 4)).toEqual({ ...RELAXED, dent: 1, body: 0.8 });
    expect(sampleElastic(track, 100)).toEqual(RELAXED);
  });
});
