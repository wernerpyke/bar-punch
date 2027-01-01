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
  guards: { block: 25, parry: 10 },
  idle: [target()],
  walkForward: [target()],
  walkBack: [target()],
};
const reward = { normal: 0, advance: 50, retreat: 100 };
const slow: FighterData = {
  ...common,
  walk: { forward: 130, back: 100 },
  hp: { hitBy: { punch: 100, kick: 150 }, reward, parry: 200, block: 50 },
};
const fast: FighterData = {
  ...common,
  walk: { forward: 173, back: 146 },
  hp: { hitBy: { punch: 150, kick: 200 }, reward, parry: 200, block: 50 },
};
const rules = (bpm: number, more: Partial<Rules> = {}): Rules => ({
  bpm,
  onBeat: 'press',
  perfect: 50,
  good: 100,
  time: { punch: BEAT / 2, kick: BEAT },
  parry: { against: 'beat', perfect: 350, good: 500 },
  extraWindup: [0, 0],
  lowestHp: 0,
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
  it('starts after two beats', () => {
    const fight = newFight();
    expect(run(fight, 59, FORWARD, FORWARD).gap).toBe(START_DISTANCE);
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

  it('cannot start in the first two beats, except a little early for the third', () => {
    expect(press(newFight(), 53, PUNCH).attack).toBeNull();
    expect(press(newFight(), 54, PUNCH).press).toMatchObject({ grade: 'good' });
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
    // The blow waits 6 ticks for a late parry.
    expect(fight.frozen).toBe(true);
    run(fight, 6);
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

describe('block and parry', () => {
  const PUNCH: Input = { direction: 0, attack: 'punch' };
  const KICK: Input = { direction: 0, attack: 'kick' };
  /**
   * The right fighter attacks the left one, who holds back in some ticks. Tick 0 is beat 4, and a beat
   * has 30 ticks. Returns the fight after the last tick.
   */
  const play = (
    attacks: Readonly<Record<number, Input>>,
    back: readonly (readonly [from: number, to: number])[],
    last: number,
    more: Partial<Rules> = {},
    change: (state: FightState) => void = () => {},
  ) => {
    const fight = newFight(120, more);
    run(fight, 100);
    const state = fight.save();
    state.fighters[0].x = 100 * UNIT;
    state.fighters[1].x = 142 * UNIT;
    change(state);
    fight.restore(state);
    for (let tick = -19; tick <= last; tick++) {
      const held = back.some(([from, to]) => tick >= from && tick <= to);
      fight.step([held ? BACK : STILL, attacks[tick] ?? STILL]);
    }
    return fight;
  };
  const me = (fight: Fight) => fight.state.fighters[0];
  const other = (fight: Fight) => fight.state.fighters[1];

  it('blocks when back is held at the moment of the hit, also if it is pressed just before', () => {
    for (const from of [-8, 8, 15]) {
      const fight = play({ 0: PUNCH }, [[from, 15]], 15);
      expect(me(fight), `from ${from}`).toMatchObject({
        hp: 600,
        blocks: 1,
        guard: { kind: 'block' },
        hurt: null,
      });
    }
    expect(me(play({ 0: PUNCH }, [[-8, 14]], 15))).toMatchObject({ hp: 500, blocks: 0 });
  });

  it('stands still to block, and walks on when the block has ended', () => {
    const x = (last: number) => me(play({ 0: PUNCH }, [[-8, 99]], last)).x;
    expect(x(0)).toBeLessThan(x(-1));
    expect(x(1)).toBe(x(0));
    expect(x(39)).toBe(x(0));
    expect(x(40)).toBeLessThan(x(0));
  });

  it('gives no time to the attacker: both can act on the next beat', () => {
    const fight = play({ 0: PUNCH }, [[8, 20]], 29);
    fight.step([PUNCH, PUNCH]);
    for (const { press } of fight.state.fighters) expect(press?.grade).toBe('perfect');
  });

  it('costs HP from the third block in a row, and can knock out', () => {
    const attacks = { 0: PUNCH, 30: PUNCH, 60: PUNCH, 90: PUNCH };
    const hp = [15, 45, 75, 105].map((last) => me(play(attacks, [[-8, 200]], last)).hp);
    expect(hp).toEqual([600, 600, 550, 500]);
    const weak = play(attacks, [[-8, 200]], 75, {}, (state) => {
      state.fighters[0].hp = 50;
    });
    expect(me(weak)).toMatchObject({ hp: 0, hurt: { out: true } });
    expect(weak.state.overAt).not.toBeNull();
  });

  it('ends a row of blocks with a hit, a parry or an attack, but not when back is released', () => {
    const row = (state: FightState) => {
      state.fighters[0].blocks = 2;
    };
    expect(me(play({ 0: PUNCH }, [[8, 15]], 15, {}, row)).blocks).toBe(3);
    expect(me(play({ 0: PUNCH }, [], 15, {}, row)).blocks).toBe(0);
    expect(me(play({ 0: PUNCH }, [[0, 1]], 15, {}, row)).blocks).toBe(0);
    const fight = play({}, [], -1, {}, row);
    fight.step([PUNCH, STILL]);
    expect(me(fight).blocks).toBe(0);
  });

  it.each([
    [-7, 500, 'miss'],
    [-6, 700, 'good'],
    [-3, 800, 'perfect'],
    [0, 800, 'perfect'],
    [3, 800, 'perfect'],
    [6, 700, 'good'],
    [7, 500, 'miss'],
  ])('parries on the beat of the attack: a tap %s ticks late', (at, hp, grade) => {
    const fight = play({ 0: PUNCH }, [[at, at]], 15);
    expect(me(fight)).toMatchObject({ hp, parry: { grade, count: 1 } });
    expect(me(fight).guard?.kind ?? null).toBe(grade === 'miss' ? null : 'parry');
  });

  it('grades against the beat, and not against an attack that is a little late', () => {
    expect(me(play({ 5: PUNCH }, [[-5, -5]], 15)).parry).toMatchObject({ grade: 'good' });
  });

  it('blocks after a missed parry if back is still held', () => {
    expect(me(play({ 0: PUNCH }, [[8, 15]], 15))).toMatchObject({ hp: 600, blocks: 1 });
  });

  it('gives no new parry for a beat after a missed one', () => {
    const second = (at: number) =>
      me(
        play(
          { 0: PUNCH },
          [
            [at, at],
            [0, 0],
          ],
          15,
        ),
      ).hp;
    expect(second(-15)).toBe(500);
    expect(second(-19)).toBe(500);
    // Back again on the beat after the missed one.
    const fight = play(
      { 60: PUNCH },
      [
        [30, 30],
        [60, 60],
      ],
      75,
    );
    expect(me(fight).parry?.grade).toBe('perfect');
  });

  it('only parries from neutral', () => {
    const fight = play({}, [], -5);
    for (let tick = -4; tick <= 15; tick++) {
      fight.step([tick < 0 ? FORWARD : BACK, tick === 0 ? PUNCH : STILL]);
    }
    expect(me(fight)).toMatchObject({ parry: null, blocks: 1 });
  });

  it('parries the same attack every time, without a wait after a parry', () => {
    const taps = [0, 60, 120].map((tick) => [tick, tick] as const);
    const fight = play({ 0: PUNCH, 60: PUNCH, 120: PUNCH }, taps, 135);
    expect(me(fight)).toMatchObject({ hp: 1000, parry: { count: 3 } });
  });

  it('gives a free beat: a counterpunch always hits, and a counterkick can be blocked', () => {
    for (const [counter, blocked] of [
      [PUNCH, false],
      [KICK, true],
    ] as const) {
      const fight = play({ 0: PUNCH }, [[0, 1]], 29);
      // The attacker tries to act, and holds back.
      fight.step([counter, PUNCH]);
      expect(other(fight).press?.count).toBe(1);
      for (let tick = 31; tick <= 60; tick++) fight.step([STILL, BACK]);
      expect(other(fight).hp, counter.attack ?? '').toBe(blocked ? 600 : 450);
    }
  });

  it('gives the beat after the one on which a kick lands', () => {
    const fight = play({ 0: KICK }, [[0, 1]], 30);
    expect(me(fight).guard?.kind).toBe('parry');
    expect(other(fight).freeAt).toBe(7 * BEAT);
  });

  it('does nothing against an attack that does not reach', () => {
    const far = (state: FightState) => {
      state.fighters[1].x = 170 * UNIT;
    };
    for (const back of [
      [0, 0],
      [8, 15],
    ] as const) {
      const fight = play({ 0: PUNCH }, [back], 15, {}, far);
      expect(me(fight)).toMatchObject({ hp: 600, blocks: 0, guard: null, parry: null });
      expect(other(fight).freeAt).toBe(5 * BEAT);
    }
  });

  it('can parry again at once after a good press against an attack that does not reach', () => {
    // Late for the first attack and early for the second one: less than a beat apart.
    const fight = play({ 0: PUNCH }, [[6, 6]], 20, {}, (state) => {
      state.fighters[1].x = 170 * UNIT;
    });
    const state = fight.save();
    state.fighters[1].x = state.fighters[0].x + 42 * UNIT;
    fight.restore(state);
    for (let tick = 21; tick <= 45; tick++) {
      fight.step([tick === 24 ? BACK : STILL, tick === 30 ? PUNCH : STILL]);
    }
    expect(me(fight)).toMatchObject({ hp: 700, parry: { grade: 'good' } });
  });

  it('takes back and then an attack within 50 ms as a retreat attack', () => {
    for (const [late, attacks] of [
      [3, true],
      [4, false],
    ] as const) {
      const fight = play({ 0: PUNCH }, [[0, late - 1]], late - 1);
      fight.step([{ direction: -1, attack: 'punch' }, STILL]);
      expect(me(fight).attack?.step ?? null, `${late} ticks`).toBe(attacks ? 'retreat' : null);
    }
  });

  it('cannot block while an own attack is not over', () => {
    const fight = play({}, [], -1);
    fight.step([KICK, STILL]);
    fight.step([BACK, PUNCH]);
    for (let tick = 2; tick <= 16; tick++) fight.step([BACK, STILL]);
    expect(me(fight)).toMatchObject({ hp: 500, blocks: 0 });
  });

  it.each([
    [-1, 500, 'miss'],
    [1, 800, 'perfect'],
    [21, 800, 'perfect'],
    [22, 700, 'good'],
    [30, 700, 'good'],
  ])('can time a parry against the windup: %s ticks after it starts', (at, hp, grade) => {
    const parry = { against: 'windup', perfect: 350, good: 500 } as const;
    const fight = play({ 0: KICK }, [[at, at]], 30, { parry });
    expect(me(fight)).toMatchObject({ hp: grade === 'miss' ? 450 : hp, parry: { grade } });
  });

  it('gives the full reward against a long windup at a fast tempo', () => {
    // 450 ms is more than a beat at 180 BPM.
    const parry = { against: 'windup', perfect: 450, good: 500 } as const;
    const fight = newFight(180, { parry, time: { punch: BEAT / 2, kick: 1.5 * BEAT } });
    run(fight, 79);
    const state = fight.save();
    state.fighters[1].x = state.fighters[0].x + 42 * UNIT;
    fight.restore(state);
    run(fight, 1, STILL, KICK);
    run(fight, 24);
    run(fight, 1, BACK);
    run(fight, 5);
    expect(me(fight)).toMatchObject({ hp: 800, parry: { grade: 'perfect' } });
  });

  describe('with the hit on the beat', () => {
    const more = { onBeat: 'hit' } as const;
    /** Pressed at tick 15, so that it hits at tick 30. */
    const late = (back: readonly (readonly [number, number])[], last: number) =>
      play({ 15: PUNCH }, back, last, more);

    it('grades against the beat of the hit', () => {
      for (const [at, hp] of [
        [24, 700],
        [27, 800],
        [30, 800],
      ] as const) {
        expect(me(late([[at, at]], 30)).hp, `tick ${at}`).toBe(hp);
      }
      expect(me(late([[23, 23]], 30)).hp).toBe(500);
      // A kick starts a full beat before its hit.
      expect(me(play({ 0: KICK }, [[30, 30]], 30, more)).hp).toBe(800);
      expect(me(play({ 0: KICK }, [[0, 0]], 37, more)).hp).toBe(450);
    });

    it('waits for a late parry while the beat goes on', () => {
      const wait = late([], 32);
      expect(wait.frozen).toBe(true);
      expect(wait.state.time).toBe((4 + 32 / 30) * BEAT);
      expect(wait.progressOf(1)).toBe(12_000);
      expect(me(wait).hp).toBe(600);
      expect(me(late([[33, 33]], 33)).hp).toBe(800);
      expect(me(late([[36, 36]], 36)).hp).toBe(700);
      const hit = late([[37, 37]], 37);
      expect(hit.frozen).toBe(false);
      expect(me(hit).hp).toBe(500);
    });

    it('does not wait for somebody who cannot parry', () => {
      expect(me(late([[20, 30]], 30))).toMatchObject({ hp: 600, blocks: 1 });
      expect(me(late([[20, 20]], 30)).hp).toBe(500);
    });

    it('gives a free beat after a late parry too', () => {
      const fight = late([[36, 36]], 44);
      fight.step([PUNCH, STILL]);
      for (let tick = 46; tick <= 60; tick++) fight.step([STILL, BACK]);
      expect(other(fight).hp).toBe(450);
    });

    it('goes on without a jump when the recovery is short', () => {
      const fight = newFight(180, { ...more, good: 150, time: { punch: 0.75 * BEAT, kick: BEAT } });
      run(fight, 84);
      const state = fight.save();
      state.fighters[1].x = state.fighters[0].x + 43 * UNIT;
      fight.restore(state);
      run(fight, 1, STILL, PUNCH);
      for (let i = 0; i < 40; i++) {
        run(fight, 1);
        expect(Number.isFinite(fight.progressOf(1))).toBe(true);
      }
      expect(me(fight).hp).toBe(500);
    });
  });
});

describe('an extra windup', () => {
  const extra: Partial<Rules> = { extraWindup: [0, BEAT] };
  const attack = (input: Input, more: Partial<Rules> = {}, left: Input = STILL) => {
    const fight = newFight(120, { ...extra, ...more });
    run(fight, 89);
    const state = fight.save();
    state.fighters[1].x = state.fighters[0].x + 42 * UNIT;
    fight.restore(state);
    // Pressed on beat 3, so that the attack starts on beat 4.
    fight.step([left, input]);
    return fight;
  };
  const me = (fight: Fight) => fight.state.fighters[0];
  const other = (fight: Fight) => fight.state.fighters[1];

  it('makes the attack later, but not the grade or the cost', () => {
    const fight = attack({ direction: 0, attack: 'punch' });
    expect(other(fight)).toMatchObject({ press: { grade: 'perfect' }, freeAt: 5 * BEAT });
    run(fight, 44);
    expect(me(fight).hp).toBe(600);
    run(fight, 1);
    expect(me(fight).hp).toBe(500);
  });

  it('is only for its own side', () => {
    const fight = attack(STILL, {}, { direction: 0, attack: 'punch' });
    run(fight, 15);
    expect(other(fight).hp).toBe(450);
  });

  it('does not show or move a step attack before it starts', () => {
    const fight = attack({ direction: 1, attack: 'punch' });
    const normal = attack({ direction: 0, attack: 'punch' });
    const { right } = run(fight, 29);
    run(normal, 29);
    const shown = (each: Fight) => {
      const { attack: now } = other(each);
      return now && each.stepOf(now);
    };
    expect(right).toBe(run(normal, 0).right);
    expect(shown(fight)).toBe('normal');
    expect(fight.progressOf(1)).toBe(normal.progressOf(1));
    run(fight, 1);
    expect(shown(fight)).toBe('advance');
    while (other(fight).attack) run(fight, 1);
    // It makes its full step, but not through the opponent.
    expect(run(fight, 0).gap).toBe(NEAREST);
  });

  it('can be stopped by a hit', () => {
    const fight = attack({ direction: 0, attack: 'kick' }, {}, { direction: 0, attack: 'punch' });
    run(fight, 15);
    expect(other(fight)).toMatchObject({ attack: null, hp: 450 });
  });

  it('leaves the player free to walk back until the attack starts', () => {
    const fight = attack({ direction: 0, attack: 'punch' });
    const start = me(fight).x;
    run(fight, 29, BACK);
    const before = me(fight).x;
    expect(before).toBeLessThan(start);
    run(fight, 2, BACK);
    const x = me(fight).x;
    run(fight, 10, BACK);
    expect(me(fight).x).toBe(x);
  });

  it('is parried on the beat, or from the moment it shows', () => {
    const beat = attack({ direction: 0, attack: 'punch' });
    run(beat, 29);
    run(beat, 1, BACK);
    run(beat, 15);
    expect(me(beat)).toMatchObject({ hp: 800, parry: { grade: 'perfect' } });
    const parry = { against: 'windup', perfect: 350, good: 500 } as const;
    const windup = attack({ direction: 0, attack: 'punch' }, { parry });
    run(windup, 20);
    run(windup, 1, BACK);
    run(windup, 24);
    expect(me(windup)).toMatchObject({ hp: 800, parry: { grade: 'perfect' } });
  });
});

it('never goes below the lowest HP', () => {
  const fight = newFight(120, { lowestHp: 50 });
  const state = fight.save();
  state.fighters[0].hp = 100;
  state.fighters[1].x = state.fighters[0].x + 42 * UNIT;
  fight.restore(state);
  run(fight, 59);
  for (let i = 0; i < 3; i++) {
    run(fight, 1, STILL, { direction: 0, attack: 'punch' });
    run(fight, 29);
  }
  expect(fight.state.fighters[0].hp).toBe(50);
  expect(fight.state.overAt).toBeNull();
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
