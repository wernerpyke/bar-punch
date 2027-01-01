import { parryTiming, type Step } from './attack';
import { BEAT } from './beat';
import { type AttackState, attackOf, type Fight, type Side, UNIT } from './fight';
import { type Attack, type Input, STILL } from './input';
import { NEAREST } from './room';

/** What the computer does in practice mode. */
export interface Practice {
  readonly pattern: 'nothing' | 'punch' | 'kick' | 'both' | 'all';
  /** Beats from one attack to the next. */
  readonly every: number;
  readonly defence: 'nothing' | 'block' | 'parry';
}

type PatternAttack = readonly [Attack, Step];

const PATTERNS: Readonly<Record<Practice['pattern'], readonly PatternAttack[]>> = {
  nothing: [],
  punch: [['punch', 'normal']],
  kick: [['kick', 'normal']],
  both: [
    ['punch', 'normal'],
    ['kick', 'normal'],
  ],
  all: [
    ['punch', 'normal'],
    ['kick', 'normal'],
    ['punch', 'advance'],
    ['kick', 'advance'],
    ['punch', 'retreat'],
    ['kick', 'retreat'],
  ],
};
const DIRECTIONS = { normal: 0, advance: 1, retreat: -1 } as const;
const FORWARD: Input = { direction: 1, attack: null };
const BACK: Input = { direction: -1, attack: null };
/** It comes this much closer than it must, so that it does not take a small step all the time. */
const CLOSER = 1.5 * UNIT;

/**
 * The input of the computer for the next tick. It is an input like that of a player, and depends only
 * on the state of the fight.
 */
export function practiceInput(fight: Fight, side: Side, practice: Practice): Input {
  const { fighters, overAt, time } = fight.state;
  const me = fighters[side];
  if (overAt !== null) return STILL;
  const coming = attackOf(fighters[side === 0 ? 1 : 0]);
  if (coming && practice.defence !== 'nothing' && !me.attack) {
    return defend(fight, side, coming, practice.defence);
  }
  const now = time + fight.rules.bpm;
  if (now < me.freeAt || (me.attack && me.attack.landed === null)) return STILL;

  const list = PATTERNS[practice.pattern];
  const range = rangeOf(fight, side, list);
  // The next attack follows from the number of attacks so far.
  const next = list[(me.press?.count ?? 0) % list.length];
  if (next && fight.gap <= range && isMoment(fight, side, next, practice.every)) {
    return { direction: DIRECTIONS[next[1]], attack: next[0] };
  }
  const walks = fight.gap > (me.walking === 1 ? Math.max(range - CLOSER, NEAREST * UNIT) : range);
  return walks ? FORWARD : STILL;
}

/** The distance at which every attack of the pattern can reach. A retreat attack is not for that. */
function rangeOf(fight: Fight, side: Side, list: readonly PatternAttack[]): number {
  const steps = list.filter(([, step]) => step !== 'retreat');
  const attacks: readonly PatternAttack[] = steps.length > 0 ? steps : [['punch', 'normal']];
  const reaches = attacks.map(([kind, step]) => fight.standingReach(side, kind, step));
  return Math.max(Math.min(...reaches), NEAREST * UNIT);
}

/** True when the windup of an attack that belongs on a beat of the pattern starts in the next tick. */
function isMoment(fight: Fight, side: Side, [kind]: PatternAttack, every: number): boolean {
  const { bpm, onBeat, time, extraWindup } = fight.rules;
  const ahead = extraWindup[side] + (onBeat === 'hit' ? time[kind] : 0);
  const length = every * BEAT;
  const before = fight.state.time + ahead;
  return Math.floor((before + bpm) / length) !== Math.floor(before / length);
}

function defend(fight: Fight, side: Side, coming: AttackState, how: 'block' | 'parry'): Input {
  const { fighters, time } = fight.state;
  const { held, back } = fighters[side];
  if (how === 'parry') {
    const { grade, off } = parryTiming(time + fight.rules.bpm, coming, fight.rules);
    const done = back !== null && parryTiming(back.at, coming, fight.rules).grade !== 'miss';
    if (done) return STILL;
    // It waits for the right moment, if that is not after the blow.
    const isEarly = off < 0 && time - off < coming.hitAt + fight.rules.bpm;
    if (held === 0 && isEarly) return STILL;
    if (held === 0 && off >= 0 && grade !== 'miss') return BACK;
  }
  // Back from neutral could be a parry. From forward it is always a block.
  return held === 0 ? FORWARD : BACK;
}
