import { BEAT, thousandthsIn } from './beat';
import type { Box, Target } from './boxes';
import type { Attack } from './input';

export type Grade = 'perfect' | 'good' | 'miss';
/** Which way the fighter goes during an attack. */
export type Step = 'normal' | 'advance' | 'retreat';

/** The settings of a fight. They do not change while it runs. */
export interface Rules {
  readonly bpm: number;
  /** Which moment of an attack belongs on the beat. */
  readonly onBeat: 'press' | 'hit';
  /** In milliseconds before or after the right moment. */
  readonly perfect: number;
  readonly good: number;
  /** From the press to the hit, in parts of a beat. */
  readonly time: Readonly<Record<Attack, number>>;
  readonly parry: ParryRules;
  /** How long each side shows an attack before it starts, in parts of a beat. */
  readonly extraWindup: readonly [left: number, right: number];
  /** Nobody goes below this HP. Above 0, nobody can be knocked out. */
  readonly lowestHp: number;
}

export interface ParryRules {
  /** The press belongs on the beat of the attack, or soon after the windup starts. */
  readonly against: 'beat' | 'windup';
  /** In milliseconds after the windup starts. The beat uses the windows of the attacks. */
  readonly perfect: number;
  readonly good: number;
}

/** How long an attack keeps the fighter busy, in beats. */
const COST: Readonly<Record<Attack, number>> = { punch: 1, kick: 2 };

/** Everything that the moment of the press decides. All times are in parts of a beat. */
export interface Timing {
  readonly grade: Grade;
  /** From the right moment to the press. Below 0 is early. */
  readonly off: number;
  readonly hitAt: number;
  /** The fighter can act on the beat again. */
  readonly freeAt: number;
}

/** True when something is at most some milliseconds away. */
export const within = (distance: number, milliseconds: number, bpm: number): boolean =>
  distance * 1000 <= thousandthsIn(milliseconds, bpm);

/** The first right moment to press after a time, if an attack needs `before` until its beat. */
export const nextMoment = (time: number, before: number): number =>
  (Math.floor((time + before) / BEAT) + 1) * BEAT - before;

export function timingOf(attack: Attack, press: number, rules: Rules): Timing {
  const { bpm, onBeat, perfect, good, time } = rules;
  // The right moment is on a beat, or this much before it.
  const before = onBeat === 'hit' ? time[attack] : 0;
  const nearest = Math.round((press + before) / BEAT) * BEAT - before;
  const off = press - nearest;
  const cost = COST[attack] * BEAT;
  if (within(Math.abs(off), good, bpm)) {
    return {
      grade: within(Math.abs(off), perfect, bpm) ? 'perfect' : 'good',
      off,
      // A late press makes the windup shorter, but the hit always comes after the press.
      hitAt: Math.max(nearest + time[attack], press + bpm),
      freeAt: nearest + cost,
    };
  }
  // The fighter also misses the next beat.
  return {
    grade: 'miss',
    off,
    hitAt: press + time[attack],
    freeAt: nextMoment(press, before) + cost,
  };
}

/** How well a press of back fits an attack. Below 0 is early. */
export function parryTiming(
  press: number,
  { start, beginAt, dueAt }: Readonly<Record<'start' | 'beginAt' | 'dueAt', number>>,
  { bpm, onBeat, perfect, good, parry }: Rules,
): { readonly grade: Grade; readonly off: number } {
  const windup = parry.against === 'windup';
  const beat = Math.round((onBeat === 'hit' ? dueAt : beginAt) / BEAT) * BEAT;
  const off = press - (windup ? start : beat);
  const windows = windup ? parry : { perfect, good };
  if (windup && off < 0) return { grade: 'miss', off };
  const fits = (milliseconds: number) => within(Math.abs(off), milliseconds, bpm);
  return { grade: fits(windows.perfect) ? 'perfect' : fits(windows.good) ? 'good' : 'miss', off };
}

/** The shape of an attack, from the poses. Ticks are on the scale of the poses. */
export interface AttackData {
  readonly contact: number;
  readonly length: number;
  /** In tenths of a unit. Forward is above 0. */
  readonly travel: number;
  /** The fist or foot at the contact. */
  readonly hit: Box;
  /** The fighter's own body, for every tick of the poses. */
  readonly body: readonly Target[];
}

/** The last ticks before the hit always have the same speed, so that a slow windup hits as hard. */
const STRIKE = 6;

/**
 * How far an attack is at a moment, in thousandths of a tick of its poses. The windup and the way
 * back stretch to the beat.
 */
export function progress(
  { contact, length }: Pick<AttackData, 'contact' | 'length'>,
  { start, hitAt, freeAt }: { start: number; hitAt: number; freeAt: number },
  now: number,
  bpm: number,
): number {
  if (now >= hitAt) {
    const back = ((length - contact) * 1000 * (now - hitAt)) / (freeAt - hitAt);
    return Math.min(contact * 1000 + Math.floor(back), length * 1000);
  }
  const [passed, total] = [now - start, hitAt - start];
  const slow = total - STRIKE * bpm;
  const windup = contact - STRIKE;
  // Without enough time, everything before the hit is faster.
  if (slow < windup * bpm) return Math.floor((contact * 1000 * passed) / total);
  if (passed < slow) return Math.floor((windup * 1000 * passed) / slow);
  return windup * 1000 + Math.floor(((passed - slow) * 1000) / bpm);
}
