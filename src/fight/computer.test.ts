import { describe, expect, it } from 'vitest';
import { fightData } from '../characters/fight-data';
import { type Fighter, fighters } from '../characters/fighters';
import { fromAddress, practiceOf, rulesOf } from '../settings';
import { BEAT } from './beat';
import { practiceInput } from './computer';
import { Fight, type FightEvent, UNIT } from './fight';
import { type Attack, type Input, STILL } from './input';
import { NEAREST } from './room';

const [paycheck, postal] = [fighters[0], fighters[1] ?? fighters[0]];
type Event = FightEvent & { readonly beat: number };

/** The player on the left does what `player` says in each tick. Returns everything that happened. */
function play(
  address: string,
  beats: number,
  player: (fight: Fight) => Input = () => STILL,
  pair: readonly [Fighter, Fighter] = [paycheck, postal],
) {
  const { settings } = fromAddress(new URLSearchParams(address));
  const fight = new Fight([fightData(pair[0]), fightData(pair[1])], rulesOf(settings), 1);
  const events: Event[] = [];
  while (fight.state.time < beats * BEAT) {
    fight.step([player(fight), practiceInput(fight, 1, practiceOf(settings))]);
    const beat = fight.state.time / BEAT;
    events.push(...fight.events.map((event) => ({ ...event, beat })));
  }
  const by = (side: 0 | 1, ...kinds: FightEvent['kind'][]) =>
    events.filter((event) => event.side === side && kinds.includes(event.kind));
  return { fight, by };
}
const LANDED = ['hit', 'block', 'parry', 'short'] as const;
const pairs = fighters.flatMap((a) => fighters.map((b) => [a.name, b.name, a, b] as const));
/** Holds back from forward, so that it is never a parry. */
const block = (fight: Fight): Input => ({
  direction: fight.state.fighters[0].held === 0 ? 1 : -1,
  attack: null,
});

describe('the pattern of the computer', () => {
  it.each(pairs)('comes into range and hits: %s against %s', (_, __, left, right) => {
    const { by, fight } = play('pattern=both', 40, undefined, [left, right]);
    expect(by(1, ...LANDED).length).toBeGreaterThan(5);
    expect(by(1, 'short')).toEqual([]);
    expect(fight.state.fighters[0].hp).toBe(50);
  });

  it.each([80, 100, 137, 180])('hits at the same place in the beat, at %s BPM', (bpm) => {
    const presses = play(`tempo=${bpm}`, 30).by(1, 'press');
    expect(presses.length).toBeGreaterThan(3);
    for (const { beat } of presses) {
      // One beat ahead of beat 4, 8 and so on.
      expect((beat + 1) % 4).toBeLessThan(0.06);
    }
  });

  it('attacks as often as the setting says, if the player blocks', () => {
    for (const every of [2, 3, 4]) {
      const { by } = play(`every=${every}`, 38, block);
      const beats = by(1, 'block').map(({ beat }) => beat);
      const later = beats.slice(1).map((beat, i) => Math.round(beat - (beats[i] ?? 0)));
      expect(later.length, `every ${every}`).toBeGreaterThan(5);
      expect(new Set(later)).toEqual(new Set([every]));
    }
  });

  it('puts the hit on the beat with that setting', () => {
    for (const pattern of ['punch', 'kick']) {
      const { by } = play(`on-beat=hit&pattern=${pattern}`, 30, block);
      const blows = by(1, 'block', 'short');
      expect(blows.length).toBeGreaterThan(3);
      for (const { beat } of blows) expect(beat % 4).toBeLessThan(0.05);
    }
  });

  it('plays all attacks in turn', () => {
    const seen = play('pattern=all', 60)
      .by(1, 'press')
      .flatMap((event) => (event.kind === 'press' ? [`${event.step} ${event.attack}`] : []));
    expect(seen.slice(0, 7)).toEqual([
      'normal punch',
      'normal kick',
      'advance punch',
      'advance kick',
      'retreat punch',
      'retreat kick',
      'normal punch',
    ]);
  });

  it('only stands in range without a pattern', () => {
    const { by, fight } = play('pattern=nothing', 20);
    expect(by(1, 'press')).toEqual([]);
    expect(fight.gap).toBeLessThanOrEqual(fight.standingReach(1, 'punch', 'normal'));
    expect(fight.gap).toBeGreaterThanOrEqual(NEAREST * UNIT);
  });
});

describe('the defence of the computer', () => {
  const TIMINGS = ['', 'on-beat=hit', 'parry=windup', 'on-beat=hit&parry=windup'];
  /** Attacks every four beats, some ticks early or late, from close by. */
  const attacks = (kind: Attack, late: number) => (fight: Fight) => {
    const { time, onBeat, bpm } = fight.rules;
    const before = onBeat === 'hit' ? time[kind] : 0;
    const now = fight.state.time + before - late * bpm + bpm;
    const isNow = Math.floor(now / (4 * BEAT)) !== Math.floor((now - bpm) / (4 * BEAT));
    if (isNow) return { direction: 0, attack: kind } as const;
    const isFree = fight.state.fighters[0].attack === null;
    return isFree && fight.gap > NEAREST * UNIT ? ({ direction: 1, attack: null } as const) : STILL;
  };
  const cases = TIMINGS.flatMap((timing) =>
    (['punch', 'kick'] as const).flatMap((kind) =>
      [80, 100, 180].map((bpm) => [timing || 'the start values', kind, bpm, timing] as const),
    ),
  );

  it.each(cases)('always blocks: %s, %s, %s BPM', (_, kind, bpm, timing) => {
    for (const late of [-5, 0, 5, 12]) {
      const address = `tempo=${bpm}&pattern=nothing&defence=block&${timing}`;
      const { by } = play(address, 30, attacks(kind, late));
      expect(by(0, 'block').length, `${late} ticks late`).toBeGreaterThan(4);
      expect(by(0, 'hit', 'parry')).toEqual([]);
    }
  });

  it.each(cases)('always parries an attack on the beat: %s, %s, %s BPM', (_, kind, bpm, timing) => {
    for (const late of [-5, 0, 4]) {
      const address = `tempo=${bpm}&pattern=nothing&defence=parry&${timing}`;
      const { by } = play(address, 30, attacks(kind, late));
      expect(by(0, 'parry').length, `${late} ticks late`).toBeGreaterThan(4);
      expect(by(0, 'hit', 'block')).toEqual([]);
    }
  });

  it('blocks an attack off the beat that it cannot parry', () => {
    const { by } = play('pattern=nothing&defence=parry', 30, attacks('punch', 12));
    expect(by(0, 'block').length).toBeGreaterThan(4);
    expect(by(0, 'hit')).toEqual([]);
  });

  it('still attacks between its parries', () => {
    const { by } = play('defence=parry', 40, attacks('punch', 36 * 2));
    expect(by(0, 'parry').length).toBeGreaterThan(2);
    expect(by(1, 'press').length).toBeGreaterThan(2);
  });
});
