import { describe, expect, it } from 'vitest';
import { progress, type Rules, timingOf } from './attack';
import { BEAT } from './beat';

const rules = (more: Partial<Rules> = {}): Rules => ({
  bpm: 120,
  onBeat: 'press',
  perfect: 50,
  good: 100,
  parry: { against: 'beat', perfect: 350, good: 500 },
  time: { punch: BEAT / 2, kick: BEAT },
  extraWindup: [0, 0],
  lowestHp: 0,
  ...more,
});
/** At 120 BPM: 30 ticks in a beat. */
const TICK = 120;
const at = (beat: number, ticks = 0) => beat * BEAT + ticks * TICK;

describe('timing with the press on the beat', () => {
  it.each([
    [0, 'perfect'],
    [3, 'perfect'],
    [-3, 'perfect'],
    [4, 'good'],
    [-6, 'good'],
    [6, 'good'],
    [7, 'miss'],
    [-7, 'miss'],
  ] as const)('%s ticks from the beat is %s', (ticks, grade) => {
    expect(timingOf('punch', at(5, ticks), rules())).toMatchObject({ grade, off: ticks * TICK });
  });

  it('has the same windows in milliseconds at every tempo', () => {
    // 50 ms are 3 ticks, and one tick adds the BPM.
    for (const bpm of [80, 137, 180]) {
      expect(timingOf('kick', at(5) + 3 * bpm, rules({ bpm })).grade).toBe('perfect');
      expect(timingOf('kick', at(5) + 3 * bpm + 1, rules({ bpm })).grade).toBe('good');
      expect(timingOf('kick', at(5) + 6 * bpm + 1, rules({ bpm })).grade).toBe('miss');
    }
  });

  it('hits half a beat later with a punch, and a beat later with a kick', () => {
    for (const ticks of [-6, 0, 6]) {
      const press = at(5, ticks);
      expect(timingOf('punch', press, rules())).toMatchObject({ hitAt: at(5.5), freeAt: at(6) });
      expect(timingOf('kick', press, rules())).toMatchObject({ hitAt: at(6), freeAt: at(7) });
    }
  });

  it('counts a miss from the press, and also takes the next beat', () => {
    // Late for beat 5, so beat 6 is lost. Early for beat 5, so beat 5 is lost.
    expect(timingOf('punch', at(5, 10), rules())).toMatchObject({
      hitAt: at(5.5, 10),
      freeAt: at(7),
    });
    expect(timingOf('punch', at(5, -10), rules()).freeAt).toBe(at(6));
    expect(timingOf('kick', at(5, 10), rules())).toMatchObject({
      hitAt: at(6, 10),
      freeAt: at(8),
    });
  });
});

describe('timing with the hit on the beat', () => {
  const onHit = rules({ onBeat: 'hit' });

  it('wants the press before the beat, and hits on the beat', () => {
    expect(timingOf('punch', at(4.5), onHit)).toEqual({
      grade: 'perfect',
      off: 0,
      hitAt: at(5),
      freeAt: at(5.5),
    });
    expect(timingOf('punch', at(4.5, 6), onHit)).toMatchObject({ grade: 'good', hitAt: at(5) });
    expect(timingOf('punch', at(5), onHit).grade).toBe('miss');
    expect(timingOf('kick', at(4), onHit)).toMatchObject({ hitAt: at(5), freeAt: at(6) });
  });

  it('follows the time of the punch', () => {
    const slow = rules({ onBeat: 'hit', time: { punch: 0.75 * BEAT, kick: BEAT } });
    expect(timingOf('punch', at(4.25), slow)).toMatchObject({ grade: 'perfect', hitAt: at(5) });
  });

  it('loses the next right moment after a miss', () => {
    expect(timingOf('punch', at(5), onHit)).toMatchObject({ hitAt: at(5.5), freeAt: at(6.5) });
  });
});

it('always hits after the press, also with the shortest windup and the largest window', () => {
  const extreme = rules({ bpm: 180, good: 150, time: { punch: BEAT / 4, kick: BEAT } });
  const press = at(5) + 9 * 180;
  expect(timingOf('punch', press, extreme)).toMatchObject({ grade: 'good', hitAt: press + 180 });
});

describe('progress', () => {
  const punch = { contact: 12, length: 30 };
  const played = (start: number, hitAt: number, freeAt: number, bpm = 120) => {
    const list: number[] = [];
    for (let now = start; now <= freeAt; now += bpm) {
      list.push(progress(punch, { start, hitAt, freeAt }, now, bpm));
    }
    return list;
  };

  it('goes from the start over the hit to the end', () => {
    const list = played(0, at(0.5), at(1));
    expect([list[0], list[15], list[30]]).toEqual([0, 12_000, 30_000]);
  });

  it('keeps the speed of the last six ticks before the hit', () => {
    expect(played(0, at(2), at(3)).slice(54, 61)).toEqual([
      6000, 7000, 8000, 9000, 10_000, 11_000, 12_000,
    ]);
  });

  it.each([1, 4, 11, 12, 13, 40])('never goes back or jumps with %s ticks of windup', (ticks) => {
    const list = played(0, ticks * TICK, ticks * TICK + BEAT);
    const steps = list.slice(1).map((each, i) => each - (list[i] ?? 0));
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect(Math.max(...steps.slice(0, ticks))).toBeLessThanOrEqual(
      Math.max(1000, Math.ceil(12_000 / ticks)),
    );
    expect(list[ticks]).toBe(12_000);
    expect(list.every(Number.isInteger)).toBe(true);
  });
});
