import { describe, expect, it } from 'vitest';
import { fighters } from '../characters/fighters';
import { effectsOf, flight, lostHat } from './effects';
import { transform } from './matrix';
import { rigid, sampleMove } from './pose';
import { applyPose, legLength } from './skeleton';

const [paycheck, postal] = fighters;
if (!postal) throw new Error('No postal');

describe('a thrown object', () => {
  it('goes up, falls, bounces lower, and stays on the floor', () => {
    const path = Array.from({ length: 200 }, (_, t) =>
      flight({ x: 0, y: -30 }, { x: 0.5, y: -1.5 }, 2, t),
    );
    const heights = path.map(({ place }) => -place.y);
    const landing = path.findIndex(({ fallen }) => fallen === 1);
    expect(Math.max(...heights)).toBeGreaterThan(35);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...heights.slice(landing))).toBeLessThan(20);
    expect(path[199]).toEqual(path[150]);
    expect(path[199]?.resting).toBe(true);
  });
});

describe('effects', () => {
  it.each(fighters)('show in the tick of the blow, and are gone after a hit: $name', (fighter) => {
    const { moves, skeleton } = fighter;
    for (const name of ['hitHead', 'hitBody'] as const) {
      expect(effectsOf(skeleton, moves[name], 0).map(({ kind }) => kind)).toContain('burst');
      expect(effectsOf(skeleton, moves[name], moves[name].length)).toEqual([]);
    }
    for (const name of ['idle', 'punch', 'block', 'parry'] as const) {
      expect(effectsOf(skeleton, moves[name], 4)).toEqual([]);
    }
  });

  it('stay in place in the room when the body moves on', () => {
    const { hitHead } = paycheck.moves;
    const still = { ...hitHead, effects: [{ ...hitHead.effects?.[0], speed: { x: 0, y: 0 } }] };
    const [first, later] = [0, 5].map((tick) => {
      const x = effectsOf(paycheck.skeleton, still as typeof hitHead, tick)[0]?.place.x ?? 0;
      const root = (((hitHead.travel ?? 0) * tick) / hitHead.length) * legLength(paycheck.skeleton);
      return x + root / 100;
    });
    expect(later).toBeCloseTo(first ?? Number.NaN);
  });

  it('show the burst where the blow landed, behind a head but in front of a body', () => {
    const { skeleton, moves } = paycheck;
    const shin = { x: 6, y: -5 };
    const body = effectsOf(skeleton, moves.hitBody, 0, shin)[0];
    expect(body).toMatchObject({ kind: 'burst', place: shin, behind: false });
    expect(effectsOf(skeleton, moves.hitHead, 0, shin)[0]).toMatchObject({ behind: true });
  });

  it('knock out one tooth, and only with a blow to the head', () => {
    const teeth = (name: 'knockoutHead' | 'knockoutBody', tick: number) =>
      effectsOf(paycheck.skeleton, paycheck.moves[name], tick).filter(
        ({ kind }) => kind === 'tooth',
      );
    expect(teeth('knockoutHead', 20)).toHaveLength(1);
    expect(teeth('knockoutHead', 500)).toEqual(teeth('knockoutHead', 400));
    expect(teeth('knockoutBody', 20)).toHaveLength(0);
  });
});

describe('a flying tooth', () => {
  const tooth = (tick: number) =>
    effectsOf(paycheck.skeleton, paycheck.moves.knockoutHead, tick).find(
      ({ kind }) => kind === 'tooth',
    );
  const path = Array.from({ length: 200 }, (_, tick) => tooth(tick + 1));
  const angles = path.map((shape) => shape?.angle ?? Number.NaN);
  const landing = angles.indexOf(angles.at(-1) ?? 0);

  it('does not turn after it has touched the floor, also while it bounces', () => {
    const heights = path.slice(landing).map((shape) => shape?.place.y ?? 0);
    expect(Math.min(...heights)).toBeLessThan((heights.at(-1) ?? 0) - 2);
    expect(new Set(angles.slice(landing)).size).toBe(1);
  });

  it('turns slowly enough to see, and lies on its side', () => {
    for (let i = 1; i <= landing; i++) {
      expect((angles[i] ?? 0) - (angles[i - 1] ?? 0)).toBeGreaterThan(0);
      expect((angles[i] ?? 0) - (angles[i - 1] ?? 0)).toBeLessThan(16);
    }
    expect((angles.at(-1) ?? 0) % 180).toBe(90);
  });
});

describe('a lost hat', () => {
  const { skeleton, moves } = postal;
  const move = moves.knockoutHead;
  const leaves = move.losesHat ?? Number.NaN;

  it('leaves from its place on the head', () => {
    expect(lostHat(skeleton, move, leaves - 1)).toBeNull();
    const worn = applyPose(skeleton, rigid(sampleMove(move, leaves))).parts.headdress;
    const hat = lostHat(skeleton, move, leaves);
    const joint = { x: 0, y: 0 };
    expect(hat && transform(hat, joint).x).toBeCloseTo(transform(worn, joint).x, 0);
    expect(hat && transform(hat, joint).y).toBeCloseTo(transform(worn, joint).y, 0);
  });

  it('ends upright on the floor', () => {
    const hat = lostHat(skeleton, move, 200);
    expect(hat).toMatchObject({ a: 1, b: 0 });
    expect(hat?.ty).toBeGreaterThan(-5);
    expect(hat?.ty).toBeLessThanOrEqual(0);
  });

  it('stays on the head in every other move, and does not exist for Paycheck', () => {
    expect(lostHat(skeleton, moves.hitHead, 20)).toBeNull();
    expect(lostHat(paycheck.skeleton, paycheck.moves.knockoutHead, 20)).toBeNull();
  });
});
