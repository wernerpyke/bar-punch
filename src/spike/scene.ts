import type { Fighter } from '../characters/fighters';
import { contactPoint } from '../rig/contact';
import type { Attack, Intent, Reaction } from '../rig/move-player';
import type { Move } from '../rig/pose';
import { legLength } from '../rig/skeleton';

export type Result = 'hit' | 'blocked' | 'parried' | 'knockout';

export interface Command {
  readonly intent: Intent;
  readonly reaction: Reaction | null;
}

export const STILL: Intent = { direction: 0, attack: null };
const WAIT: Command = { intent: STILL, reaction: null };

/** How deep the fist or foot goes into the body. */
const DEPTH = 4;
/** Ticks before a new scene can start. */
export const SCENE_LENGTH = 110;

function attackOf(fighter: Fighter, { direction, attack }: Intent) {
  const step = { 1: 'advance', 0: '', '-1': 'retreat' }[direction];
  const name = attack === 'kick' ? 'Kick' : 'Punch';
  const move: Move =
    fighter.moves[step ? (`${step}${name}` as 'advancePunch') : (attack ?? 'punch')];
  if (!move.contact) throw new Error('An attack needs a contact');
  const point = contactPoint(fighter.skeleton, move, move.contact);
  return { tick: move.contact.tick, x: point.x, height: -point.y };
}

/**
 * A fixed sequence for two fighters. It is not a fight rule: it already knows the result, and places
 * the fighters so that the attack lands. The fight rules will send the same reactions later.
 */
export class Scene {
  /** Between the two fighters at the start, in units. */
  readonly distance: number;
  private readonly attacks = new Map<number, Intent>();
  private readonly reactions = new Map<number, Reaction>();
  private readonly counterAttack = new Map<number, Intent>();
  private readonly counterReaction = new Map<number, Reaction>();

  constructor(attacker: Fighter, defender: Fighter, intent: Intent, result: Result) {
    const attack = attackOf(attacker, intent);
    const zone = zoneOf(defender, attack.height);
    // A parry happens where the attack would have landed. The counter then reaches too.
    const { block } = defender.front;
    const surface = result === 'blocked' ? block : defender.front[zone] - DEPTH;
    this.distance = attack.x + surface;
    this.attacks.set(0, intent);
    if (result === 'parried') {
      const { contact, length } = defender.moves.parry;
      const start = attack.tick - (contact?.tick ?? 0);
      this.reactions.set(start, 'parry');
      this.counter(attacker, defender, start + length, intent);
    } else {
      const knockout = zone === 'hitHead' ? 'knockoutHead' : 'knockoutBody';
      const reaction = { hit: zone, blocked: 'block', knockout } as const;
      this.reactions.set(attack.tick, reaction[result]);
    }
  }

  commands(tick: number): { readonly attacker: Command; readonly defender: Command } {
    return {
      attacker: command(this.attacks.get(tick), this.counterReaction.get(tick)),
      defender: command(this.counterAttack.get(tick), this.reactions.get(tick)),
    };
  }

  /** The defender punches back, with a step if the attacker is too far away. */
  private counter(attacker: Fighter, defender: Fighter, start: number, { direction }: Intent) {
    const attack = direction * 0.5 * legLength(attacker.skeleton);
    const gap = this.distance - attack;
    const near = attackOf(defender, { direction: 0, attack: 'punch' });
    const reaches = near.x + attacker.front[zoneOf(attacker, near.height)] >= gap;
    const intent: Intent = { direction: reaches ? 0 : 1, attack: 'punch' };
    const { tick, height } = attackOf(defender, intent);
    this.counterAttack.set(start, intent);
    this.counterReaction.set(start + tick, zoneOf(attacker, height));
  }
}

const zoneOf = (fighter: Fighter, height: number): 'hitHead' | 'hitBody' =>
  height > fighter.front.neck ? 'hitHead' : 'hitBody';

const command = (intent: Intent = STILL, reaction: Reaction | null = null): Command =>
  intent === STILL && !reaction ? WAIT : { intent, reaction };

/** For the lists in the test panel, for example "advancePunch". */
export function intentOf(move: string): Intent | null {
  const match = /^(advance|retreat)?(punch|kick)$/i.exec(move);
  if (!match) return null;
  const direction = match[1] === 'advance' ? 1 : match[1] === 'retreat' ? -1 : 0;
  return { direction, attack: match[2]?.toLowerCase() as Attack };
}
