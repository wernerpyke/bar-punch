import { describe, expect, it } from 'vitest';
import document from '../../dev-docs/brief/BALANCE.md?raw';
import { fighters } from '../characters/fighters';
import { hitTick, reach } from './measure';
import { compare, readRules } from './rules';

const [paycheck, postal] = fighters;
if (!postal) throw new Error('No Postal');

const rules = readRules(document);
const ruled = rules.flatMap((rule) =>
  compare(rule).map((result) => {
    const { winner, loser, on } = rule;
    const [a, b] = [
      `${winner.fighter.name} ${result.winner.join(' ')}`,
      `${loser.fighter.name} ${result.loser.join(' ')}`,
    ];
    return [`${rule.id}: ${a} beats ${b} on ${on}`, result.margin, rule.by] as const;
  }),
);

describe('the balance rules in dev-docs/brief/BALANCE.md', () => {
  it('exist', () => expect(rules.length).toBeGreaterThan(0));

  it.each(ruled)('%s', (_, margin, by) => {
    expect(margin).toBeGreaterThanOrEqual(by);
  });
});

const table = (...rows: string[]) =>
  `# Title\n\n## Rules\n\n| ID | a | b | c | d | e |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n\n## Other\n`;
const read = (row: string) => () => readRules(table(row));

describe('reading a rule', () => {
  it('finds the fighters, the attacks and the amount', () => {
    const [rule] = readRules(
      table(
        '| R7 | Postal: kick, retreat punch | Paycheck: any attack | speed | 2 ticks | both attack |',
      ),
    );
    expect(rule).toMatchObject({ id: 'R7', on: 'speed', by: 2, when: 'both attack' });
    expect(rule?.winner).toEqual({
      fighter: postal,
      attacks: [
        ['kick', 'normal'],
        ['punch', 'retreat'],
      ],
    });
    expect(rule?.loser.fighter).toBe(paycheck);
    expect(rule?.loser.attacks).toHaveLength(6);
  });

  it.each([
    ['| R1 | Donnie: kick | Postal: kick | reach | 1 units | both attack |', 'no fighter "Donnie"'],
    ['| R1 | Postal: slap | Paycheck: kick | reach | 1 units | both attack |', 'no attack "slap"'],
    ['| R1 | Postal: kick | Paycheck: kick | luck | 1 units | both attack |', 'compare "luck"'],
    ['| R1 | Postal: kick | Paycheck: kick | speed | 1 units | both attack |', 'number of ticks'],
    [
      '| R1 | Postal: kick | Paycheck: kick | reach | 1 units | sometimes |',
      'situation "sometimes"',
    ],
    ['| R1 | Postal: kick | Paycheck: kick | reach | 1 units |', 'six columns'],
  ])('explains what is wrong: %s', (row, problem) => {
    expect(read(row)).toThrow(problem);
  });

  it('does not accept the same ID twice', () => {
    const row = '| R1 | Postal: kick | Paycheck: kick | reach | 1 units | both attack |';
    expect(() => readRules(table(row, row))).toThrow('R1 is used twice');
  });
});

describe('comparing', () => {
  const margin = (row: string) => compare(readRules(table(row))[0] as never)[0]?.margin ?? 0;

  it('knows that a lunge and a lean change the reach', () => {
    const rule = '| R1 | Postal: retreat punch | Paycheck: advance punch | reach | 1 units |';
    expect(margin(`${rule} both attack |`)).toBeGreaterThan(5);
    expect(margin(`${rule} opponent stands still |`)).toBeLessThan(-5);
  });

  it('prefers the earlier hit and the higher hit', () => {
    const pair = (on: string) =>
      margin(`| R1 | Postal: punch | Postal: advance kick | ${on} | both attack |`);
    const ticks = hitTick(['kick', 'advance']) - hitTick(['punch', 'normal']);
    expect(ticks).toBeGreaterThan(0);
    expect(pair('speed | 1 ticks')).toBe(ticks);
    expect(pair('height | 1 units')).toBeGreaterThan(20);
  });

  it('takes the worst tempo for reach', () => {
    const row =
      '| R1 | Postal: retreat punch | Paycheck: advance kick | reach | 1 units | both attack |';
    const at = (bpm: number) =>
      reach(postal, ['punch', 'retreat'], paycheck, ['kick', 'advance'], bpm) -
      reach(paycheck, ['kick', 'advance'], postal, ['punch', 'retreat'], bpm);
    expect(at(80)).toBeLessThan(at(180) - 1);
    expect(margin(row)).toBeLessThanOrEqual(at(80));
  });

  it('measures the legs only for a sweep', () => {
    // The shoe against a shin. The knee would touch the body only from much closer.
    const sweep = reach(postal, ['kick', 'advance'], paycheck, null);
    expect(sweep).toBeGreaterThan(reach(postal, ['kick', 'normal'], paycheck, null) + 10);
  });
});
