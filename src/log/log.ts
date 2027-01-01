import type { Rules } from '../fight/attack';
import { BEAT, TICKS_PER_SECOND, toMilliseconds } from '../fight/beat';
import { Fight, type FightEvent, type FighterData, UNIT } from '../fight/fight';
import type { Input } from '../fight/input';

/** What is known before the fight starts. */
export interface LogHead {
  /** Also the name of the file. */
  readonly id: string;
  /** The settings in the page address, to open the same fight again. */
  readonly address: string;
  readonly fighters: readonly [left: string, right: string];
  readonly settings: Readonly<Record<string, string | number>>;
  readonly rules: Rules;
  readonly seed: number;
  readonly device: string;
}

type Code = readonly [direction: Input['direction'], attack: Input['attack']];
/** From this tick on. An attack is pressed in this tick only. */
type InputChange = readonly [tick: number, left: Code, right: Code];
type Entry = Readonly<Record<string, unknown>> & { readonly tick: number; readonly kind: string };

export interface FightLogData extends LogHead {
  readonly version: 1;
  /** Null while the fight goes on. */
  readonly end: 'knockout' | 'exit' | null;
  readonly ticks: number;
  readonly hp: readonly [number, number];
  readonly events: readonly Entry[];
  readonly inputs: readonly InputChange[];
}

const round = (value: number, digits: number): number => Number(value.toFixed(digits));
const code = ({ direction, attack }: Input): Code => [direction, attack];
const same = (a: Code, b: Code): boolean => a[0] === b[0] && a[1] === null && b[1] === null;

/** Writes down one fight. It only reads the fight, and the fight does not know about it. */
export class FightLog {
  private readonly head: LogHead;
  private readonly fight: Fight;
  private readonly events: Entry[] = [];
  private readonly inputs: InputChange[] = [];
  private end: FightLogData['end'] = null;

  constructor(head: LogHead, fight: Fight) {
    this.head = head;
    this.fight = fight;
  }

  get id(): string {
    return this.head.id;
  }

  /** Call after each tick. `lag` is how long ago the player pressed, in milliseconds. */
  tick([left, right]: readonly [Input, Input], lag: number | null): void {
    const { tick } = this.fight.state;
    const [a, b] = [code(left), code(right)];
    const last = this.inputs.at(-1);
    if (!last || !same(last[1], a) || !same(last[2], b)) this.inputs.push([tick, a, b]);
    for (const event of this.fight.events) this.add(event, lag);
  }

  note(kind: 'pause' | 'continue'): void {
    this.events.push({ tick: this.fight.state.tick, kind });
  }

  finish(end: 'knockout' | 'exit'): void {
    this.end = end;
  }

  get data(): FightLogData {
    const { tick, fighters } = this.fight.state;
    const [left, right] = fighters;
    return {
      version: 1,
      ...this.head,
      end: this.end,
      ticks: tick,
      hp: [left.hp / 10, right.hp / 10],
      events: this.events,
      inputs: this.inputs,
    };
  }

  private add(event: FightEvent, lag: number | null): void {
    const { rules, state, gap } = this.fight;
    const { kind, side, ...more } = event;
    const inMs = <T extends { off: number }>(timing: T) => {
      const { off, ...others } = timing;
      return { ...others, ms: round(toMilliseconds(off, rules.bpm), 1) };
    };
    const isPress = kind === 'press' || kind === 'back' || kind === 'ignored';
    const entry = {
      tick: state.tick,
      beat: round(state.time / BEAT, 3),
      kind,
      side: side === 0 ? 'left' : 'right',
      ...('off' in more ? inMs(more) : more),
      ...('defence' in more && { defence: more.defence && inMs(more.defence) }),
      ...(isPress && side === 0 && lag !== null && { at: pressedAt(state.tick, lag) }),
      hp: state.fighters.map(({ hp }) => hp / 10),
      distance: round(gap / UNIT, 1),
    };
    this.events.push(entry);
  }
}

/** The exact time of a press, in milliseconds since the start of the fight, without the pauses. */
const pressedAt = (tick: number, lag: number): number =>
  round((tick * 1000) / TICKS_PER_SECOND - lag, 1);

/** One line for each event, so that people and tools can read the file. */
export function toText({ events, inputs, ...head }: FightLogData): string {
  const lines = (list: readonly unknown[]) =>
    list.length === 0 ? '[]' : `[\n${list.map((each) => JSON.stringify(each)).join(',\n')}\n]`;
  const start = Object.entries(head).map(
    ([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`,
  );
  return `{\n${[...start, `"events": ${lines(events)}`, `"inputs": ${lines(inputs)}`].join(',\n')}\n}\n`;
}

/** Plays the fight of a log again. */
export function replay(
  { inputs, ticks, rules, seed }: FightLogData,
  data: readonly [FighterData, FighterData],
): Fight {
  const fight = new Fight(data, rules, seed);
  let next = 0;
  let held: readonly [Input, Input] = [
    { direction: 0, attack: null },
    { direction: 0, attack: null },
  ];
  for (let tick = 1; tick <= ticks; tick++) {
    const change = inputs[next];
    held = held.map(({ direction }) => ({ direction, attack: null })) as [Input, Input];
    if (change?.[0] === tick) {
      const [, ...both] = change;
      held = both.map(([direction, attack]) => ({ direction, attack })) as [Input, Input];
      next++;
    }
    fight.step(held);
  }
  return fight;
}
