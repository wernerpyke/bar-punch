import {
  type AttackData,
  type Grade,
  nextMoment,
  progress,
  type Rules,
  type Step,
  timingOf,
  within,
} from './attack';
import { BEAT, TICKS_PER_BEAT, TICKS_PER_SECOND } from './beat';
import { reachOf, type Target } from './boxes';
import { type Attack, type Input, STILL } from './input';
import { EDGE, FURTHEST, NEAREST, ROOM, START_DISTANCE } from './room';

/**
 * The fight rules. They use only whole numbers, so the same inputs always give the same fight. They
 * know nothing about drawing, buttons or the browser.
 */

/** Places are in this many parts of a unit. A speed in tenths of a unit per beat is then exact. */
export const UNIT = 10 * BEAT;

/** All HP is in tenths of a percent, so that half of each value is a whole number. */
export const FULL_HP = 1000;
const START_HP = 600;

/** What changes the HP of a character. */
export interface HpSheet {
  /** Lost when a punch or a kick hits this fighter. */
  readonly hitBy: Readonly<Record<Attack, number>>;
  /** Won when an attack of this fighter hits. */
  readonly reward: Readonly<Record<Step, number>>;
}

/** A fighter who is hit. Travel is in tenths of a unit, and below 0 is back. */
export interface HitData {
  readonly length: number;
  readonly travel: number;
  readonly body: readonly Target[];
}

/** What makes one character different from another. Speeds are in tenths of a unit per beat. */
export interface FighterData {
  readonly hp: HpSheet;
  /** A blow above this height is a hit in the head. In tenths of a unit. */
  readonly neck: number;
  readonly walk: { readonly forward: number; readonly back: number };
  readonly attacks: Readonly<Record<Attack, Readonly<Record<Step, AttackData>>>>;
  readonly hits: Readonly<Record<'head' | 'body', HitData>>;
  /** The body in every tick of the moves that follow the beat. */
  readonly idle: readonly Target[];
  readonly walkForward: readonly Target[];
  readonly walkBack: readonly Target[];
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
  grade: Grade;
  /** Null until the moment of the hit. */
  landed: boolean | null;
}

/** A blow that the fighter has taken. */
export interface HurtState {
  where: 'head' | 'body';
  tick: number;
  moved: number;
  /** Knocked out: the fighter does not get up. */
  out: boolean;
}

export interface FighterState {
  /** In parts of a unit, from the left wall. */
  x: number;
  hp: number;
  walking: Input['direction'];
  attack: AttackState | null;
  hurt: HurtState | null;
  /** The fighter can act from this moment, in parts of a beat. */
  freeAt: number;
  /** The last attack that was pressed in time to start. */
  press: { attack: Attack; grade: Grade; off: number; count: number } | null;
}

/** Everything that changes. It is plain data, so it can be copied, saved and compared. */
export interface FightState {
  tick: number;
  /** Since the start, in parts of a beat. */
  time: number;
  seed: number;
  /** The tick of the knockout. */
  overAt: number | null;
  fighters: [FighterState, FighterState];
}

type Pair<T> = readonly [T, T];

/** Beats at the start in which nobody can act. */
export const LEAD_IN = 4;
/** A direction still counts in this many ticks after the attack button. This is 50 ms. */
const LATE_DIRECTION = 3;
/** How long a knockout shows before the fight is over. */
export const KNOCKOUT = 3 * TICKS_PER_SECOND;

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
      hp: START_HP,
      walking: 0,
      attack: null,
      hurt: null,
      freeAt: LEAD_IN * BEAT,
      press: null,
    });
    this.current = { tick: 0, time: 0, seed, overAt: null, fighters: [place(-1), place(1)] };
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
    // After a knockout nobody can act, but the winner still finishes an attack.
    const [first, second] = current.overAt === null ? inputs : [STILL, STILL];
    this.move(this.act(left, first, data[0]), this.act(right, second, data[1]));
    if (current.overAt === null) this.hit();
  }

  /** True when the knockout has been on screen long enough. */
  get over(): boolean {
    const { tick, overAt } = this.current;
    return overAt !== null && tick - overAt >= KNOCKOUT;
  }

  dataOf(side: 0 | 1, { kind, step }: Pick<AttackState, 'kind' | 'step'>): AttackData {
    return this.data[side].attacks[kind][step];
  }

  /** How far the attack of a fighter is, in thousandths of a tick of its poses. */
  progressOf(side: 0 | 1): number {
    const { attack } = this.current.fighters[side];
    if (!attack) return 0;
    return progress(this.dataOf(side, attack), attack, this.current.time, this.rules.bpm);
  }

  /** What the other fighter can hit now. */
  targetOf(side: 0 | 1): Target {
    const { attack, hurt, walking } = this.current.fighters[side];
    const { attacks, hits, idle, walkForward, walkBack } = this.data[side];
    const at = (list: readonly Target[], tick: number): Target => {
      const target = list[tick] ?? list[list.length - 1];
      if (!target) throw new Error('A move needs a body');
      return target;
    };
    if (attack) {
      return at(attacks[attack.kind][attack.step].body, Math.floor(this.progressOf(side) / 1000));
    }
    if (hurt) return at(hits[hurt.where].body, this.current.tick - hurt.tick);
    const loop = walking === 0 ? idle : walking === 1 ? walkForward : walkBack;
    return at(loop, Math.floor((this.current.time * TICKS_PER_BEAT) / BEAT) % loop.length);
  }

  /** Returns how far the fighter wants to go forward. */
  private act(fighter: FighterState, input: Input, data: FighterData): number {
    if (fighter.hurt?.out) return 0;
    const { time, tick } = this.current;
    const { bpm, good } = this.rules;
    const { direction } = input;
    let steps = 0;
    if (fighter.attack && time >= fighter.freeAt) {
      steps += this.advance(fighter.attack, data);
      fighter.attack = null;
    }
    if (fighter.hurt) {
      steps += this.stagger(fighter.hurt, data);
      if (tick - fighter.hurt.tick >= data.hits[fighter.hurt.where].length) fighter.hurt = null;
    }
    // A press that is a little early already belongs to the beat on which the fighter is free. It
    // cannot stop an attack that has not landed yet.
    const landed = fighter.attack?.landed !== null;
    if (input.attack && landed && within(fighter.freeAt - time, good, bpm)) {
      const { grade, off, ...times } = timingOf(input.attack, time, this.rules);
      const [kind, step] = [input.attack, stepFor(direction)];
      fighter.attack = { kind, step, tick, start: time, ...times, moved: 0, grade, landed: null };
      fighter.press = { attack: kind, grade, off, count: (fighter.press?.count ?? 0) + 1 };
      fighter.freeAt = times.freeAt;
      fighter.hurt = null;
    }
    const { attack } = fighter;
    if (attack) {
      fighter.walking = 0;
      if (attack.step === 'normal' && tick - attack.tick <= LATE_DIRECTION) {
        attack.step = stepFor(direction);
      }
      return steps + this.advance(attack, data);
    }
    fighter.walking = time < fighter.freeAt ? 0 : direction;
    if (fighter.walking === 0) return steps;
    fighter.hurt = null;
    return steps + bpm * (fighter.walking === 1 ? data.walk.forward : -data.walk.back);
  }

  /** Returns how far a blow moves the fighter in this tick. */
  private stagger(hurt: HurtState, { hits }: FighterData): number {
    const { travel, length } = hits[hurt.where];
    const age = Math.min(this.current.tick - hurt.tick, length);
    const moved = Math.trunc((travel * (UNIT / 10) * age) / length);
    const steps = moved - hurt.moved;
    hurt.moved = moved;
    return steps;
  }

  /** Lets every attack land that is at its moment. Both are decided before either has an effect. */
  private hit(): void {
    const { fighters, tick } = this.current;
    // A blow stops the attack of the victim, so both attacks are read before the first blow.
    const landing = ([0, 1] as const).flatMap((side) => {
      const { attack } = fighters[side];
      return attack && this.lands(side, attack) ? [{ side, attack }] : [];
    });
    for (const { side, attack } of landing) this.strike(side, attack);
    if (fighters.some(({ hurt }) => hurt?.out)) this.current.overAt = tick;
  }

  /** True when the attack of a fighter hits in this tick. */
  private lands(side: 0 | 1, attack: AttackState): boolean {
    const { fighters, time } = this.current;
    if (attack.landed !== null || time < attack.hitAt) return false;
    const { hit } = this.dataOf(side, attack);
    const reach = reachOf(hit, this.targetOf(side === 0 ? 1 : 0));
    const gap = fighters[1].x - fighters[0].x;
    attack.landed = reach !== null && reach * (UNIT / 10) >= gap;
    return attack.landed;
  }

  private strike(side: 0 | 1, attack: AttackState): void {
    const other = side === 0 ? 1 : 0;
    const [attacker, victim] = [this.current.fighters[side], this.current.fighters[other]];
    const [{ hp }, victimData] = [this.data[side], this.data[other]];
    const { kind, step, grade, hitAt } = attack;
    const reward = hp.reward[step];
    const won = grade === 'perfect' ? reward : grade === 'good' ? reward / 2 : 0;
    attacker.hp = Math.min(attacker.hp + won, FULL_HP);
    const damage = victimData.hp.hitBy[kind];
    victim.hp = Math.max(victim.hp - (grade === 'miss' ? damage / 2 : damage), 0);
    const { bottom, top } = this.dataOf(side, attack).hit;
    victim.attack = null;
    victim.walking = 0;
    victim.hurt = {
      where: (bottom + top) / 2 > victimData.neck ? 'head' : 'body',
      tick: this.current.tick,
      moved: 0,
      out: victim.hp === 0,
    };
    // Free on the first beat after the hit. If the hit belongs on the beat, a punch for that beat
    // starts earlier.
    const { onBeat, time } = this.rules;
    victim.freeAt = nextMoment(hitAt, onBeat === 'hit' ? time.punch : 0);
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
