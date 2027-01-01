import { expect, it } from 'vitest';
import { fightData } from '../characters/fight-data';
import { fighters } from '../characters/fighters';
import { practiceInput } from '../fight/computer';
import { Fight } from '../fight/fight';
import type { Input } from '../fight/input';
import { random } from '../fight/random';
import { fromAddress, practiceOf, rulesOf } from '../settings';
import { FightLog, type FightLogData, replay, toText } from './log';

const pair = [fightData(fighters[0]), fightData(fighters[1] ?? fighters[0])] as const;

/** A player who presses at random, against the computer. */
function play(address: string, ticks: number) {
  const { settings } = fromAddress(new URLSearchParams(address));
  const fight = new Fight(pair, rulesOf(settings), 5);
  const log = new FightLog(
    {
      id: 'test',
      address: `?${address}`,
      fighters: [settings.left, settings.right],
      settings,
      rules: fight.rules,
      seed: 5,
      device: 'test',
    },
    fight,
  );
  const source = { seed: 3 };
  let direction: Input['direction'] = 0;
  for (let i = 0; i < ticks; i++) {
    if (random(source, 12) === 0) direction = (random(source, 3) - 1) as Input['direction'];
    const attack = ([null, 'punch', 'kick'] as const)[random(source, 40)] ?? null;
    const inputs = [{ direction, attack }, practiceInput(fight, 1, practiceOf(settings))] as const;
    fight.step(inputs);
    log.tick(inputs, attack ? 8.04 : null);
  }
  return { fight, log };
}

it.each(['pattern=all&every=2&defence=parry', 'on-beat=hit&tempo=137', 'parry=windup'])(
  'can be read and played again: %s',
  (address) => {
    const { fight, log } = play(address, 4000);
    log.finish('exit');
    const read = JSON.parse(toText(log.data)) as FightLogData;
    expect(read).toMatchObject({ version: 1, end: 'exit', ticks: 4000, seed: 5 });
    expect(read.events.length).toBeGreaterThan(20);
    expect(replay(read, pair).state).toEqual(fight.state);
  },
);

it('has the exact time, the grade and the result of each attack', () => {
  const { settings } = fromAddress(new URLSearchParams('pattern=nothing'));
  const fight = new Fight(pair, rulesOf(settings), 1);
  const head = {
    id: 'a',
    address: '',
    fighters: ['paycheck', 'postal'],
    settings,
    rules: fight.rules,
    seed: 1,
    device: '',
  } as const;
  const log = new FightLog(head, fight);
  for (let tick = 1; tick <= 170; tick++) {
    // At 100 BPM beat 4 is tick 144. Tick 150 is too soon for a second attack.
    const attack = tick === 146 || tick === 150 ? 'punch' : null;
    const inputs = [
      { direction: tick < 140 ? 1 : 0, attack },
      { direction: 0, attack: null },
    ] as const;
    fight.step(inputs);
    log.tick(inputs, attack ? 8 : null);
  }
  log.note('pause');
  const { events } = log.data;
  expect(events.map(({ kind }) => kind)).toEqual(['press', 'ignored', 'hit', 'pause']);
  expect(events[0]).toMatchObject({ tick: 146, side: 'left', grade: 'perfect', ms: 33.3 });
  expect(events[0]?.at).toBe(2425.3);
  expect(events[2]).toMatchObject({ attack: 'punch', step: 'normal', defence: null, distance: 42 });
  expect(events[2]?.hp).toEqual([60, 45]);
});
