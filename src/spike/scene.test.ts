import { describe, expect, it } from 'vitest';
import { type Fighter, fighters } from '../characters/fighters';
import { BeatClock } from '../clock';
import { STILL } from '../fight/input';
import { contactPoint } from '../rig/contact';
import { MovePlayer } from '../rig/move-player';
import { legLength } from '../rig/skeleton';
import { intentOf, type Result, SCENE_LENGTH, Scene } from './scene';

const ATTACKS = [
  'punch',
  'kick',
  'advancePunch',
  'retreatPunch',
  'advanceKick',
  'retreatKick',
] as const;

const cases = fighters.flatMap((attacker) =>
  fighters.flatMap((defender) =>
    ATTACKS.map(
      (attack) =>
        [
          `${attacker.name}, ${attack}, against ${defender.name}`,
          attacker,
          defender,
          attack,
        ] as const,
    ),
  ),
);

/** Plays a scene and records every tick. */
function play(attacker: Fighter, defender: Fighter, attack: string, result: Result) {
  const intent = intentOf(attack);
  if (!intent) throw new Error(attack);
  const scene = new Scene(attacker, defender, intent, result);
  const clock = new BeatClock(120);
  const [a, d] = [new MovePlayer(attacker.moves, clock), new MovePlayer(defender.moves, clock)];
  let gap = scene.distance;
  return Array.from({ length: SCENE_LENGTH }, (_, tick) => {
    clock.advance();
    const commands = scene.commands(tick);
    gap -=
      (a.step(commands.attacker.intent, commands.attacker.reaction) *
        legLength(attacker.skeleton)) /
      100;
    gap -=
      (d.step(commands.defender.intent, commands.defender.reaction) *
        legLength(defender.skeleton)) /
      100;
    return { gap, a: a.move, aTick: a.moveTick, d: d.move, dTick: d.moveTick };
  });
}

describe('scenes', () => {
  it.each(cases)(
    'shows the reaction in the tick of the hit: %s',
    (_, attacker, defender, attack) => {
      const { contact } = attacker.moves[attack];
      for (const result of ['hit', 'blocked', 'knockout'] as const) {
        const ticks = play(attacker, defender, attack, result);
        const hit = ticks.find(({ a, aTick }) => a === attack && aTick === contact?.tick);
        expect(hit?.dTick).toBe(0);
        const reaction = { hit: /^hit/, blocked: /^block$/, knockout: /^knockout/ }[result];
        expect(hit?.d).toMatch(reaction);
      }
    },
  );

  it.each(cases)(
    'parries at the hit, and the counter reaches: %s',
    (_, attacker, defender, attack) => {
      const ticks = play(attacker, defender, attack, 'parried');
      const parry = ticks.find(
        ({ a, aTick }) => a === attack && aTick === attacker.moves[attack].contact?.tick,
      );
      expect(parry).toMatchObject({ d: 'parry', dTick: defender.moves.parry.contact?.tick });

      const counter = ticks.findIndex(({ a }) => a.startsWith('hit'));
      const now = ticks[counter];
      const before = ticks[counter - 1];
      if (!now || !before || (now.a !== 'hitHead' && now.a !== 'hitBody'))
        throw new Error('No counter');
      const move = defender.moves[now.d];
      expect(now.dTick).toBe(move.contact?.tick);
      // From where the counter began to where the attacker stands.
      const start = ticks.find(({ d, dTick }) => d === now.d && dTick === 0);
      if (!move.contact || !start) throw new Error('No contact');
      const { x } = contactPoint(defender.skeleton, move, move.contact);
      const walked =
        ((move.travel ?? 0) / move.length) * now.dTick * (legLength(defender.skeleton) / 100);
      expect(x - walked + attacker.front[now.a]).toBeGreaterThan(now.gap - 1);
    },
  );

  it.each(fighters)('has an attack that reaches every head: $name', (attacker) => {
    for (const defender of fighters) {
      const ticks = play(attacker, defender, 'retreatPunch', 'hit');
      expect(ticks.some(({ d }) => d === 'hitHead')).toBe(true);
    }
  });

  it('does nothing before the attack and after the reaction', () => {
    const [paycheck] = fighters;
    const scene = new Scene(paycheck, paycheck, { direction: 0, attack: 'punch' }, 'hit');
    expect(scene.commands(1).attacker.intent).toBe(STILL);
    expect(play(paycheck, paycheck, 'punch', 'hit').at(-1)).toMatchObject({ a: 'idle', d: 'idle' });
    expect(play(paycheck, paycheck, 'punch', 'knockout').at(-1)).toMatchObject({
      d: 'knockoutBody',
    });
  });
});
