import { fightData } from '../characters/fight-data';
import type { Fighter } from '../characters/fighters';
import { type AttackData, progress, type Rules, type Step, timingOf } from '../fight/attack';
import { reachOf } from '../fight/boxes';
import type { Attack } from '../fight/input';
import { fromAddress, rulesOf } from '../settings';

/** Measures the boxes of the fight rules, with the start values of all settings except the tempo. */

export type AttackId = readonly [Attack, Step];

/** From the slowest tempo on the select screen to the fastest. */
export const TEMPOS = Array.from({ length: 11 }, (_, i) => 80 + 10 * i);

const rules: Rules = rulesOf(fromAddress(new URLSearchParams()).settings);

const dataOf = (fighter: Fighter, [kind, step]: AttackId): AttackData =>
  fightData(fighter).attacks[kind][step];

/** A perfect attack that is pressed at time 0. */
const timesOf = ([kind]: AttackId) => ({ start: 0, ...timingOf(kind, 0, rules) });

/**
 * The largest distance between two fighters at which an attack still hits the other one, in units.
 * Both start on the same beat. Without a defence, the other one stands still.
 */
export function reach(
  attacker: Fighter,
  attack: AttackId,
  defender: Fighter,
  defence: AttackId | null,
  bpm = rules.bpm,
): number {
  const { hit, travel, contact, length } = dataOf(attacker, attack);
  const { hitAt } = timesOf(attack);
  const walked = (travel * contact) / length;
  if (!defence) {
    const { idle } = fightData(defender);
    // The bob moves the body a little. The attack must reach at any moment.
    const reaches = idle.map((target) => reachOf(hit, target) ?? Number.NEGATIVE_INFINITY);
    return (Math.min(...reaches) + walked) / 10;
  }
  const other = dataOf(defender, defence);
  const done = progress(other, timesOf(defence), hitAt, bpm) / 1000;
  const target = other.body[Math.floor(done)];
  const touched = target ? reachOf(hit, target) : null;
  if (touched === null) return Number.NEGATIVE_INFINITY;
  return (touched + walked + (other.travel * done) / other.length) / 10;
}

/** Ticks until the hit. */
export const hitTick = (attack: AttackId): number => timesOf(attack).hitAt / rules.bpm;

/** The height of the fist or foot at the hit, in units above the floor. */
export function height(fighter: Fighter, attack: AttackId): number {
  const { bottom, top } = dataOf(fighter, attack).hit;
  return (bottom + top) / 20;
}
