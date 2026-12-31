import { BEAT } from './beat';
import type { Input } from './input';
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
}

/** The settings of a fight. They do not change while it runs. */
export interface Rules {
  readonly bpm: number;
}

export interface FighterState {
  /** In parts of a unit, from the left wall. */
  x: number;
  walking: Input['direction'];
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

  /** Returns how far the fighter wants to go forward. */
  private act(fighter: FighterState, { direction }: Input, { walk }: FighterData): number {
    fighter.walking = this.current.time < LEAD_IN * BEAT ? 0 : direction;
    if (fighter.walking === 0) return 0;
    return this.rules.bpm * (fighter.walking === 1 ? walk.forward : -walk.back);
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
