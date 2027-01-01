import { describe, expect, it } from 'vitest';
import { reach } from '../balance/measure';
import { progress, timingOf } from '../fight/attack';
import { Fight, LEAD_IN, UNIT } from '../fight/fight';
import { type Attack, STILL } from '../fight/input';
import { NEAREST } from '../fight/room';
import { distance } from '../rig/matrix';
import { rigid, sampleMove } from '../rig/pose';
import { applyPose } from '../rig/skeleton';
import { fromAddress, rulesOf } from '../settings';
import { ATTACK_MOVES, fightData } from './fight-data';
import { type Fighter, fighters } from './fighters';

const [paycheck, postal] = fighters;
if (!postal) throw new Error('No Postal');

const rules = rulesOf(fromAddress(new URLSearchParams()).settings);
/** Ticks in a beat, and the tick of the first beat on which a fighter can act. */
const BEAT_TICKS = 3600 / rules.bpm;
const FIRST = LEAD_IN * BEAT_TICKS;
const ATTACKS: readonly Attack[] = ['punch', 'kick'];
const pairs = fighters.flatMap((a) =>
  fighters.flatMap((b) => ATTACKS.map((kind) => [a.name, kind, b.name, a, b] as const)),
);

describe('how fast they walk', () => {
  it('is slower for Paycheck: about 16 units per beat forward and 12 back', () => {
    const [slow, fast] = [fightData(paycheck).walk, fightData(postal).walk];
    expect(slow).toEqual({ forward: 156, back: 120 });
    expect(fast).toEqual({ forward: 207, back: 175 });
  });
});

/** The HP of the opponent after one attack from as close as possible, in the middle of the room. */
function afterRetreat(attacker: Fighter, kind: Attack, opponent: Fighter, late: number): number {
  const fight = new Fight([fightData(attacker), fightData(opponent)], rules, 1);
  const wait = (ticks: number) => {
    for (let i = 0; i < ticks; i++) fight.step([STILL, STILL]);
  };
  wait(FIRST - 1 + late);
  const state = fight.save();
  state.fighters[1].x = state.fighters[0].x + NEAREST * UNIT;
  fight.restore(state);
  fight.step([{ direction: -1, attack: kind }, STILL]);
  wait(3 * BEAT_TICKS);
  expect(fight.state.fighters[0].press?.count).toBe(1);
  return fight.state.fighters[1].hp;
}

describe('retreat attacks', () => {
  it.each(pairs)('%s, %s: misses %s who stands still', (_, kind, __, attacker, opponent) => {
    // A press off the beat lands off the beat, so this covers the whole bob of the opponent.
    for (let late = 0; late < BEAT_TICKS; late += 2) {
      expect(afterRetreat(attacker, kind, opponent, late), `${late} ticks late`).toBe(600);
    }
  });

  // Not his kick against Postal's kick: Postal leans too far back in it. A kick that reaches him
  // would also reach a Paycheck who stands still.
  it.each([
    ['punch', paycheck],
    ['punch', postal],
    ['kick', paycheck],
  ] as const)('of Paycheck, %s: reaches an opponent who does the same: $name', (kind, opponent) => {
    const far = reach(paycheck, [kind, 'retreat'], opponent, [kind, 'normal']);
    expect(far).toBeGreaterThan(NEAREST + 1);
  });

  it.each(ATTACKS)('of Postal, %s: reach further than those of Paycheck', (kind) => {
    for (const other of ATTACKS) {
      const [his, mine] = [
        reach(postal, [kind, 'retreat'], paycheck, [other, 'normal']),
        reach(paycheck, [kind, 'retreat'], postal, [other, 'normal']),
      ];
      expect(his, `against a ${other}`).toBeGreaterThan(mine);
    }
  });
});

describe('the windup', () => {
  /** Where the fists and feet are, a quarter of a beat after a perfect press. */
  const limbs = (
    { skeleton, moves }: Fighter,
    kind: Attack,
    step: 'normal' | 'advance' | 'retreat',
  ) => {
    const move = moves[ATTACK_MOVES[kind][step]];
    if (!move.contact) throw new Error('No contact');
    const data = { contact: move.contact.tick, length: move.length };
    const times = { start: 0, ...timingOf(kind, 0, rules) };
    const tick = progress(data, times, (BEAT_TICKS / 4) * rules.bpm, rules.bpm) / 1000;
    const places = (at: number) => {
      const { arms, legs } = applyPose(skeleton, rigid(sampleMove(move, at)));
      return [arms.near.end, arms.far.end, legs.near.end, legs.far.end];
    };
    return { guard: places(0), now: places(tick) };
  };
  const furthest = (a: ReturnType<typeof limbs>['now'], b: typeof a) =>
    Math.max(...a.map((point, i) => distance(point, b[i] ?? point)));

  it.each(
    fighters.flatMap((each) =>
      (['normal', 'advance', 'retreat'] as const).map((step) => [each.name, step, each] as const),
    ),
  )('%s, %s: soon shows if a punch or a kick comes', (_, step, fighter) => {
    const [punch, kick] = [limbs(fighter, 'punch', step), limbs(fighter, 'kick', step)];
    // In units. A fist is about 7 units wide.
    expect(furthest(punch.now, punch.guard), 'punch and guard').toBeGreaterThan(8);
    expect(furthest(kick.now, kick.guard), 'kick and guard').toBeGreaterThan(8);
    expect(furthest(punch.now, kick.now), 'punch and kick').toBeGreaterThan(8);
  });
});
