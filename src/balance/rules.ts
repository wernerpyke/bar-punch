import { type Fighter, fighters } from '../characters/fighters';
import type { MoveName } from '../rig/move-player';
import { height, hitTick, reach } from './measure';

const ATTACKS = {
  punch: 'punch',
  kick: 'kick',
  'advance punch': 'advancePunch',
  'advance kick': 'advanceKick',
  'retreat punch': 'retreatPunch',
  'retreat kick': 'retreatKick',
} as const satisfies Record<string, MoveName>;
const UNITS = { reach: 'units', speed: 'ticks', height: 'units' } as const;
const SITUATIONS = ['both attack', 'opponent stands still'] as const;

export interface Side {
  readonly fighter: Fighter;
  readonly attacks: readonly MoveName[];
}

/** One row of `dev-docs/brief/BALANCE.md`. */
export interface Rule {
  readonly id: string;
  readonly winner: Side;
  readonly loser: Side;
  readonly on: keyof typeof UNITS;
  readonly by: number;
  readonly when: (typeof SITUATIONS)[number];
}

const has = <T extends object>(options: T, key: string): key is keyof T & string =>
  Object.hasOwn(options, key);

/** Reads the first table under "Rules". */
export function readRules(document: string): Rule[] {
  const section = document.split(/^## /m).find((part) => part.startsWith('Rules')) ?? '';
  const rows = section.split('\n').filter((line) => line.startsWith('|'));
  const rules = rows.slice(2).map(readRow);
  const ids = rules.map(({ id }) => id);
  const twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) throw new Error(`${twice} is used twice`);
  return rules;
}

function readRow(row: string): Rule {
  const cells = row.split('|').slice(1, -1);
  const [id = '', winner = '', loser = '', on = '', by = '', when = ''] = cells.map((cell) =>
    cell.trim(),
  );
  const fail = (problem: string): never => {
    throw new Error(`Rule ${id || row}: ${problem}`);
  };
  const side = (text: string): Side => {
    const [name = '', list = ''] = text.split(':').map((part) => part.trim());
    const fighter = fighters.find((each) => each.name === name);
    if (!fighter) return fail(`there is no fighter "${name}"`);
    if (list === 'any attack') return { fighter, attacks: Object.values(ATTACKS) };
    const attacks = list
      .split(',')
      .map((part) => part.trim())
      .map((attack) => (has(ATTACKS, attack) ? ATTACKS[attack] : fail(`no attack "${attack}"`)));
    return { fighter, attacks };
  };
  if (!id || cells.length !== 6) return fail('a rule needs an ID and six columns');
  if (!has(UNITS, on)) return fail(`cannot compare "${on}"`);
  const amount = /^(\d+(?:\.\d+)?) (units|ticks)$/.exec(by);
  if (amount?.[2] !== UNITS[on]) return fail(`"${by}" must be a number of ${UNITS[on]}`);
  const situation = SITUATIONS.find((each) => each === when);
  if (!situation) return fail(`unknown situation "${when}"`);
  return {
    id,
    winner: side(winner),
    loser: side(loser),
    on,
    by: Number(amount[1]),
    when: situation,
  };
}

export interface Comparison {
  readonly winner: MoveName;
  readonly loser: MoveName;
  /** By how much the winner is better. Negative if the other one is better. */
  readonly margin: number;
}

/** Measures every pair of attacks in a rule. */
export function compare({ winner, loser, on, when }: Rule): Comparison[] {
  const [a, b] = [winner.fighter, loser.fighter];
  const margin = (mine: MoveName, other: MoveName): number => {
    if (on === 'speed') return hitTick(b, other) - hitTick(a, mine);
    if (on === 'height') return height(a, mine) - height(b, other);
    return when === 'both attack'
      ? reach(a, mine, b, other) - reach(b, other, a, mine)
      : reach(a, mine, b, 'idle') - reach(b, other, a, 'idle');
  };
  return winner.attacks.flatMap((mine) =>
    loser.attacks.map((other) => ({ winner: mine, loser: other, margin: margin(mine, other) })),
  );
}
