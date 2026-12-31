import {
  type AttackData,
  type Grade,
  progress,
  type Rules,
  type Step,
  timingOf,
  within,
} from './attack';
import { BEAT } from './beat';
import type { Attack, Input } from './input';
import { EDGE, FURTHEST, NEAREST, ROOM, START_DISTANCE } from './room';

/**
 * The fight rules. They use only whole numbers, so the same inputs always give the same fight. They
 * know nothing about drawing, buttons or the browser.
 */

/** Places are in this many parts of a unit. A speed in tenths of a unit per beat is then exact. */
export const UNIT = 10 * BEAT;

/** What makes one character different from another. Speeds are in tenths of a unit per beat. */
export interface FighterData {
  readonly walk: { readonly forward: number; readonly back: number };
  readonly attacks: Readonly<Record<Attack, Readonly<Record<Step, AttackData>>>>;
}

/** An attack from the press until the fighter is free again. Times are in parts of a beat. */
export interface AttackState {
  kind: Attack;
  step: Step;
  /** When it was pressed. */
  tick: number;
  start: number;
  hitAt: number;
  freeAt: number;
  /** How far the attack has moved the fighter forward, in parts of a unit. */
  moved: number;
}

export interface FighterState {
  /** In parts of a unit, from the left wall. */
  x: number;
  walking: Input['direction'];
  attack: AttackState | null;
  /** The last attack that was pressed in time to start. */
  press: { attack: Attack; grade: Grade; off: number; count: number } | null;
}

/** Everything that changes. It is plain data, so it can be copied, saved and compared. */
export interface FightState {
  tick: number;
  /** Since the start, in parts of a beat. */
  time: number;
  seed: number;
  fighters: [FighterState, FighterState];
}

type Pair<T> = readonly [T, T];

/** Beats at the start in which nobody can act. */
export const LEAD_IN = 4;
/** A direction still counts in this many ticks after the attack button. This is 50 ms. */
const LATE_DIRECTION = 3;

const stepFor = (direction: Input['direction']): Step =>
  direction === 0 ? 'normal' : direction === 1 ? 'advance' : 'retreat';

export class Fight {
  readonly rules: Rules;
  private readonly data: Pair<FighterData>;
  private current: FightState;

  constructor(data: Pair<FighterData>, rules: Rules, seed: number) {
    this.data = data;
    this.rules = rules;
    const place = (side: 1 | -1): FighterState => ({
      x: ((ROOM + side * START_DISTANCE) / 2) * UNIT,
      walking: 0,
      attack: null,
      press: null,
    });
    this.current = { tick: 0, time: 0, seed, fighters: [place(-1), place(1)] };
  }

  get state(): Readonly<FightState> {
    return this.current;
  }

  save(): FightState {
    return structuredClone(this.current);
  }

  restore(state: FightState): void {
    this.current = structuredClone(state);
  }

  /** One tick. The first input is for the left fighter, who faces right. */
  step(inputs: Pair<Input>): void {
    const { current, data, rules } = this;
    current.tick++;
    current.time += rules.bpm;
    const [left, right] = current.fighters;
    this.move(this.act(left, inputs[0], data[0]), this.act(right, inputs[1], data[1]));
  }

  /** How far the attack of a fighter is, in thousandths of a tick of its poses. */
  progressOf(side: 0 | 1): number {
    const { attack } = this.current.fighters[side];
    if (!attack) return 0;
    const data = this.data[side].attacks[attack.kind][attack.step];
    return progress(data, attack, this.current.time, this.rules.bpm);
  }

  /** Returns how far the fighter wants to go forward. */
  private act(fighter: FighterState, input: Input, data: FighterData): number {
    const { time, tick } = this.current;
    const { bpm, good } = this.rules;
    const { direction } = input;
    const freeAt = fighter.attack?.freeAt ?? LEAD_IN * BEAT;
    let steps = 0;
    if (fighter.attack && time >= freeAt) {
      steps = this.advance(fighter.attack, data);
      fighter.attack = null;
    }
    // A press that is a little early already belongs to the beat on which the fighter is free.
    if (input.attack && within(freeAt - time, good, bpm)) {
      const { grade, off, ...times } = timingOf(input.attack, time, this.rules);
      const [kind, step] = [input.attack, stepFor(direction)];
      fighter.attack = { kind, step, tick, start: time, ...times, moved: 0 };
      fighter.press = { attack: kind, grade, off, count: (fighter.press?.count ?? 0) + 1 };
    }
    const { attack } = fighter;
    if (attack) {
      fighter.walking = 0;
      if (attack.step === 'normal' && tick - attack.tick <= LATE_DIRECTION) {
        attack.step = stepFor(direction);
      }
      return steps + this.advance(attack, data);
    }
    fighter.walking = time < LEAD_IN * BEAT ? 0 : direction;
    if (fighter.walking === 0) return steps;
    return steps + bpm * (fighter.walking === 1 ? data.walk.forward : -data.walk.back);
  }

  /** Returns how far an attack moves the fighter in this tick. */
  private advance(attack: AttackState, { attacks }: FighterData): number {
    const data = attacks[attack.kind][attack.step];
    const done = progress(data, attack, this.current.time, this.rules.bpm);
    const moved = Math.trunc((data.travel * (UNIT / 10) * done) / (data.length * 1000));
    const steps = moved - attack.moved;
    attack.moved = moved;
    return steps;
  }

  /** The fighters stop at each other, at the walls, and when the view cannot show both. */
  private move(leftStep: number, rightStep: number): void {
    const [left, right] = this.current.fighters;
    const before = right.x - left.x;
    const [near, far] = [NEAREST * UNIT, FURTHEST * UNIT];
    // The walls come first: a fighter who cannot go back does not make room for the other.
    let a = Math.max(leftStep, EDGE * UNIT - left.x);
    let b = Math.max(rightStep, right.x - (ROOM - EDGE) * UNIT);
    const gap = before - a - b;
    if (gap < near) [a, b] = shared(a, b, before - near);
    else if (gap > far)
      [a, b] = shared(-a, -b, far - before).map((step) => -step) as [number, number];
    left.x += a;
    right.x -= b;
  }
}

/** Makes two steps shorter, so that together they are `total`. Only a step above 0 gets shorter. */
function shared(a: number, b: number, total: number): [number, number] {
  if (a <= 0) return [a, total - a];
  if (b <= 0) return [total - b, b];
  const first = Math.floor((total * a) / (a + b));
  return [first, total - first];
}
