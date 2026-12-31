import { describe, expect, it } from 'vitest';
import type { Rules } from './attack';
import { BEAT } from './beat';
import type { Box, Target } from './boxes';
import { Fight, type FighterData, type FightState, KNOCKOUT, LEAD_IN, UNIT } from './fight';
import { type Input, STILL } from './input';
import { random } from './random';
import { EDGE, FURTHEST, NEAREST, ROOM, START_DISTANCE } from './room';

const FORWARD: Input = { direction: 1, attack: null };
const BACK: Input = { direction: -1, attack: null };
const box = (back: number, front: number, bottom: number, top: number): Box => ({
  back,
  front,
  bottom,
  top,
});
/** The body reaches 10 units forward, and the front leg 20. */
const target = (body = 100): Target => ({
  body: [box(-100, body, 400, 600), box(-100, body, 150, 400)],
  legs: [box(-50, 200, 0, 150)],
});
/** A punch reaches 35 units and a kick 33. A retreat attack goes back 9 units. */
const punch = (travel: number, front = 350) => ({
  contact: 12,
  length: 30,
  travel,
  hit: box(0, front, 200, 260),
  body: Array.from({ length: 31 }, () => target()),
});
const kick = (travel: number, front = 330) => ({
  contact: 16,
  length: 40,
  travel,
  hit: box(0, front, 420, 480),
  body: Array.from({ length: 41 }, () => target()),
});
const hit = (travel: number) => ({ length: 36, travel, body: [target()] });
const attacks = {
  punch: { normal: punch(0), advance: punch(100), retreat: punch(-90, 400) },
  kick: { normal: kick(0), advance: kick(110), retreat: kick(-80, 400) },
};
const common = {
  attacks,
  neck: 365,
  hits: { head: hit(-50), body: hit(-50) },
  idle: [target()],
  walkForward: [target()],
  walkBack: [target()],
};
const reward = { normal: 0, advance: 50, retreat: 100 };
const slow: FighterData = {
  ...common,
  walk: { forward: 130, back: 100 },
  hp: { hitBy: { punch: 100, kick: 150 }, reward },
};
const fast: FighterData = {
  ...common,
  walk: { forward: 173, back: 146 },
  hp: { hitBy: { punch: 150, kick: 200 }, reward },
};
const rules = (bpm: number, more: Partial<Rules> = {}): Rules => ({
  bpm,
  onBeat: 'press',
  perfect: 50,
  good: 100,
  time: { punch: BEAT / 2, kick: BEAT },
  ...more,
});

const newFight = (bpm = 120, more: Partial<Rules> = {}) =>
  new Fight([slow, fast], rules(bpm, more), 1);

function run(fight: Fight, ticks: number, left = STILL, right = STILL) {
  for (let i = 0; i < ticks; i++) fight.step([left, right]);
  const [a, b] = fight.state.fighters;
  return { left: a.x / UNIT, right: b.x / UNIT, gap: (b.x - a.x) / UNIT };
}
/** The last tick in which nobody can act. */
const leadIn = (bpm = 120) => Math.ceil((LEAD_IN * BEAT) / bpm) - 1;

describe('the beat', () => {
  it.each([
    [80, 45],
    [120, 30],
    [180, 20],
  ])('at %s BPM has %s ticks', (bpm, ticks) => {
    const fight = newFight(bpm);
    run(fight, ticks);
    expect(fight.state.time).toBe(BEAT);
  });

  it('is exact after ten minutes, at a tempo that does not fit the ticks', () => {
    const fight = newFight(137);
    run(fight, 36_000);
    expect(fight.state.time).toBe(1370 * BEAT);
  });
});

describe('walking', () => {
  it('starts after four beats', () => {
    const fight = newFight();
    expect(run(fight, 119, FORWARD, FORWARD).gap).toBe(START_DISTANCE);
    expect(run(fight, 1, FORWARD, FORWARD).gap).toBeLessThan(START_DISTANCE);
  });

  it.each([120, 180])('covers the same distance in a beat at %s BPM', (bpm) => {
    const fight = newFight(bpm);
    const start = run(fight, leadIn(bpm));
    const end = run(fight, BEAT / bpm, BACK, BACK);
    expect(end.left - start.left).toBeCloseTo(-10, 9);
    expect(end.right - start.right).toBeCloseTo(14.6, 9);
  });

  it('stops exactly at the opponent, and both give way for their share', () => {
    const fight = newFight(137);
    run(fight, leadIn(137));
    let [before, after] = [run(fight, 0), run(fight, 1, FORWARD, FORWARD)];
    while (after.gap > NEAREST) [before, after] = [after, run(fight, 1, FORWARD, FORWARD)];
    expect(after.gap).toBe(NEAREST);
    const [left, right] = [after.left - before.left, before.right - after.right];
    expect(left / right).toBeCloseTo(13 / 17.3, 3);
    for (const { x } of fight.state.fighters) expect(Number.isInteger(x)).toBe(true);
  });

  it('does not push an opponent who stands still', () => {
    const fight = newFight();
    const start = run(fight, leadIn());
    expect(run(fight, 200, FORWARD)).toMatchObject({ gap: NEAREST, right: start.right });
  });

  it.each(['left', 'right'] as const)('catches up with a slower opponent: %s', (side) => {
    const isLeft = side === 'left';
    const data = isLeft ? ([fast, slow] as const) : ([slow, fast] as const);
    const fight = new Fight(data, rules(120), 1);
    const inputs = isLeft ? ([FORWARD, BACK] as const) : ([BACK, FORWARD] as const);
    run(fight, leadIn());
    // Close behind each other first, because the slower one soon reaches the wall.
    run(fight, 200, ...(isLeft ? ([FORWARD, STILL] as const) : ([STILL, FORWARD] as const)));
    const start = run(fight, 0);
    const end = run(fight, 30, ...inputs);
    expect(end.gap).toBe(NEAREST);
    const walked = isLeft ? end.right - start.right : start.left - end.left;
    expect(walked).toBeCloseTo(10, 9);
  });

  it('stops at the walls, and before the view cannot show both', () => {
    const alone = newFight();
    run(alone, leadIn());
    expect(run(alone, 600, STILL, BACK).right).toBe(ROOM - EDGE);
    const chased = newFight();
    run(chased, leadIn());
    expect(run(chased, 900, BACK, FORWARD)).toEqual({
      left: EDGE,
      right: EDGE + NEAREST,
      gap: NEAREST,
    });
    const other = newFight();
    run(other, leadIn());
    expect(run(other, 900, FORWARD, BACK)).toMatchObject({ right: ROOM - EDGE, gap: NEAREST });
    const both = newFight();
    run(both, leadIn());
    expect(run(both, 600, BACK, BACK).gap).toBe(FURTHEST);
  });
});

describe('attacks', () => {
  const PUNCH: Input = { direction: 0, attack: 'punch' };
  const KICK: Input = { direction: 0, attack: 'kick' };
  /** Goes to a tick and presses there. At 120 BPM a beat has 30 ticks, and beat 4 is tick 120. */
  const press = (fight: Fight, tick: number, input: Input) => {
    run(fight, tick - 1 - fight.state.tick);
    run(fight, 1, input);
    return fight.state.fighters[0];
  };

  it('cannot start in the first four beats, except a little early for the fifth', () => {
    expect(press(newFight(), 113, PUNCH).attack).toBeNull();
    expect(press(newFight(), 114, PUNCH).press).toMatchObject({ grade: 'good' });
  });

  it('is at the hit in the exact tick, whether the press is early or late', () => {
    for (const tick of [114, 117, 120, 123, 126]) {
      const fight = newFight();
      press(fight, tick, PUNCH);
      run(fight, 134 - tick);
      expect(fight.progressOf(0)).toBeLessThan(12_000);
      run(fight, 1);
      expect(fight.progressOf(0)).toBe(12_000);
    }
  });

  it('costs one beat for a punch and two for a kick', () => {
    for (const [input, free] of [
      [PUNCH, 150],
      [KICK, 180],
    ] as const) {
      const early = newFight();
      press(early, 120, input);
      expect(press(early, free - 7, PUNCH).press?.count).toBe(1);
      expect(press(early, free - 6, PUNCH).press?.count).toBe(2);
      const idle = newFight();
      press(idle, 120, input);
      run(idle, free - 121);
      expect(idle.state.fighters[0].attack).not.toBeNull();
      run(idle, 1);
      expect(idle.state.fighters[0].attack).toBeNull();
    }
  });

  it('takes a direction until 50 ms after the button', () => {
    for (const [late, step] of [
      [0, 'advance'],
      [3, 'advance'],
      [4, 'normal'],
    ] as const) {
      const fight = newFight();
      press(fight, 120, late === 0 ? { direction: 1, attack: 'punch' } : PUNCH);
      if (late > 0) press(fight, 120 + late, FORWARD);
      expect(fight.state.fighters[0].attack?.step, `${late} ticks`).toBe(step);
    }
  });

  it('keeps its first direction', () => {
    const fight = newFight();
    press(fight, 120, { direction: -1, attack: 'kick' });
    run(fight, 2, FORWARD);
    expect(fight.state.fighters[0].attack?.step).toBe('retreat');
  });

  it.each([120, 137, 180])('moves the full step, and nothing else, at %s BPM', (bpm) => {
    for (const [direction, distance] of [
      [0, 0],
      [1, 10],
      [-1, -9],
    ] as const) {
      const fight = newFight(bpm);
      const { left } = run(fight, leadIn(bpm));
      run(fight, 1, { direction, attack: 'punch' });
      while (fight.state.fighters[0].attack) run(fight, 1);
      expect(run(fight, 0).left - left).toBeCloseTo(distance, 9);
    }
  });
});

describe('hits', () => {
  const NORMAL: Input = { direction: 0, attack: 'punch' };
  const KICK: Input = { direction: 0, attack: 'kick' };
  /** Both fighters at a distance, in units, one tick before beat 4. */
  const apart = (distance: number, more: Partial<Rules> = {}) => {
    const fight = newFight(120, more);
    run(fight, 119);
    const state = fight.save();
    state.fighters[0].x = (120 - distance / 2) * UNIT;
    state.fighters[1].x = (120 + distance / 2) * UNIT;
    fight.restore(state);
    return fight;
  };
  const hpOf = (fight: Fight) => fight.state.fighters.map(({ hp }) => hp);

  it('starts with 60% HP', () => {
    expect(hpOf(newFight())).toEqual([600, 600]);
  });

  it('hits in the tick of the hit, and only within reach', () => {
    for (const [distance, landed] of [
      [45, true],
      [45.2, false],
    ] as const) {
      const fight = apart(distance);
      run(fight, 1, NORMAL);
      run(fight, 14);
      expect(hpOf(fight)).toEqual([600, 600]);
      run(fight, 1);
      expect(fight.state.fighters[0].attack?.landed).toBe(landed);
      expect(hpOf(fight)).toEqual([600, landed ? 450 : 600]);
    }
  });

  it('counts one attack once', () => {
    const fight = apart(43);
    run(fight, 1, KICK);
    run(fight, 60);
    expect(hpOf(fight)).toEqual([600, 400]);
  });

  it('takes the HP on the sheet of the fighter who is hit, also from the right side', () => {
    const fight = apart(43);
    run(fight, 1, STILL, NORMAL);
    run(fight, 15);
    expect(hpOf(fight)).toEqual([500, 600]);
    const kicked = apart(43);
    run(kicked, 1, STILL, KICK);
    run(kicked, 30);
    expect(hpOf(kicked)).toEqual([450, 600]);
  });

  it('gives full damage for perfect and good, and half for a miss', () => {
    for (const [late, hp] of [
      [0, 450],
      [6, 450],
      [10, 525],
    ] as const) {
      const fight = apart(43);
      run(fight, late);
      run(fight, 1, NORMAL);
      run(fight, 16);
      expect(hpOf(fight)[1], `${late} ticks late`).toBe(hp);
    }
  });

  it('gives the full reward for perfect, half for good and none for a miss', () => {
    for (const [late, advance, retreat] of [
      [0, 650, 700],
      [6, 625, 650],
      [10, 600, 600],
    ] as const) {
      for (const [direction, hp] of [
        [1, advance],
        [-1, retreat],
      ] as const) {
        const fight = apart(43);
        run(fight, late);
        run(fight, 1, { direction, attack: 'punch' });
        run(fight, 16);
        expect(hpOf(fight)[0], `${direction}, ${late} ticks late`).toBe(hp);
      }
    }
  });

  it('stops the victim, who moves back and can act on the next beat', () => {
    const fight = apart(43);
    // The victim's kick would hit half a beat after the punch.
    run(fight, 1, NORMAL, KICK);
    const { right } = run(fight, 15);
    const victim = () => fight.state.fighters[1];
    expect(victim()).toMatchObject({ attack: null, hurt: { where: 'body' }, freeAt: 5 * BEAT });
    run(fight, 8, STILL, FORWARD);
    expect(victim().walking).toBe(0);
    run(fight, 1, STILL, NORMAL);
    expect(victim()).toMatchObject({ hurt: null, attack: { kind: 'punch' } });
    expect(run(fight, 0).right).toBeGreaterThan(right);
    expect(hpOf(fight)[0]).toBe(600);
  });

  it('moves the victim back by the full stagger', () => {
    const fight = apart(43);
    run(fight, 1, NORMAL);
    const { right } = run(fight, 15);
    run(fight, 35);
    expect(fight.state.fighters[1].hurt).not.toBeNull();
    expect(run(fight, 1).right - right).toBeCloseTo(5, 9);
    expect(fight.state.fighters[1].hurt).toBeNull();
  });

  it('lets the victim act in time for a hit on the next beat', () => {
    const fight = apart(43, { onBeat: 'hit' });
    run(fight, 15);
    run(fight, 1, NORMAL);
    run(fight, 15);
    // Hit on beat 5. A punch for beat 6 starts at beat 5.5.
    expect(fight.state.fighters[1].freeAt).toBe(5.5 * BEAT);
  });

  it('shows a hit above the neck as a hit in the head', () => {
    const fight = apart(43);
    run(fight, 1, KICK);
    run(fight, 30);
    expect(fight.state.fighters[1].hurt?.where).toBe('head');
  });

  it('lets both hit when they land in the same tick', () => {
    const fight = apart(43);
    run(fight, 1, NORMAL, NORMAL);
    run(fight, 15);
    expect(hpOf(fight)).toEqual([500, 450]);
  });

  it('never goes above 100%', () => {
    const fight = apart(43);
    const state = fight.save();
    state.fighters[0].hp = 980;
    fight.restore(state);
    run(fight, 1, { direction: 1, attack: 'punch' });
    run(fight, 15);
    expect(hpOf(fight)[0]).toBe(1000);
  });

  it('does not let an early press stop an attack that has not landed', () => {
    // At 180 BPM a quarter of a beat is 5 ticks, less than the 6 ticks of the good window.
    const fight = newFight(180, { time: { punch: 0.75 * BEAT, kick: BEAT } });
    run(fight, 79);
    run(fight, 1, NORMAL);
    run(fight, 13);
    run(fight, 1, NORMAL);
    expect(fight.state.fighters[0].press?.count).toBe(1);
    run(fight, 1);
    expect(fight.state.fighters[0].attack?.landed).not.toBeNull();
    run(fight, 1, NORMAL);
    expect(fight.state.fighters[0].press?.count).toBe(2);
  });

  it('knocks out at 0%, and is over after three seconds in which nobody can act', () => {
    const fight = apart(43);
    const state = fight.save();
    state.fighters[1].hp = 150;
    fight.restore(state);
    run(fight, 1, NORMAL);
    run(fight, 14);
    expect(fight.state.overAt).toBeNull();
    run(fight, 1);
    expect(fight.state.fighters[1]).toMatchObject({ hp: 0, hurt: { out: true } });
    const { left, right } = run(fight, 0);
    expect(run(fight, KNOCKOUT - 1, FORWARD, BACK)).toMatchObject({ left, right });
    expect(fight.over).toBe(false);
    run(fight, 1, NORMAL);
    expect(fight.over).toBe(true);
    expect(fight.state.fighters[0].press?.count).toBe(1);
  });
});

it('gives the same fight for the same inputs, also after it is saved and restored (adr-t16)', () => {
  const source = { seed: 7 };
  const any = (): Input => ({
    direction: (random(source, 3) - 1) as Input['direction'],
    attack: ([null, null, null, 'punch', 'kick'] as const)[random(source, 5)] ?? null,
  });
  const inputs = Array.from({ length: 3000 }, () => [any(), any()] as const);
  const play = (fight: Fight, from: number, to: number) => {
    for (const each of inputs.slice(from, to)) fight.step(each);
    return fight.save();
  };
  const whole = play(newFight(137), 0, 3000);

  const saved = JSON.stringify(play(newFight(137), 0, 1234));
  const other = newFight(137);
  play(other, 0, 50);
  other.restore(JSON.parse(saved) as FightState);
  expect(play(other, 1234, 3000)).toEqual(whole);

  const numbers = JSON.stringify(whole).match(/-?\d+(\.\d+)?/g) ?? [];
  expect(numbers.every((number) => Number.isSafeInteger(Number(number)))).toBe(true);
});

it('chooses every number about equally often, and the same ones for the same seed', () => {
  const choose = (seed: number) => {
    const state = { seed };
    return Array.from({ length: 6000 }, () => random(state, 6));
  };
  expect(choose(1)).toEqual(choose(1));
  expect(choose(1)).not.toEqual(choose(2));
  for (const face of [0, 1, 2, 3, 4, 5]) {
    const count = choose(3).filter((number) => number === face).length;
    expect(count).toBeGreaterThan(850);
    expect(count).toBeLessThan(1150);
  }
});
