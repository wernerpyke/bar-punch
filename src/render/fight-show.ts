import { insideRoom } from '../camera';
import { ATTACK_MOVES, fightData } from '../characters/fight-data';
import type { Fighter } from '../characters/fighters';
import type { Grade, Rules } from '../fight/attack';
import { BEAT, toMilliseconds } from '../fight/beat';
import { Fight, FULL_HP, type HurtState, UNIT } from '../fight/fight';
import { type Attack, type Input, STILL } from '../fight/input';
import { NEAREST } from '../fight/room';
import { contactPoint } from '../rig/contact';
import type { Point } from '../rig/matrix';
import { type MoveName, TICKS_PER_BEAT } from '../rig/move-player';
import { legLength } from '../rig/skeleton';
import type { ShownBox } from './boxes';
import { FightMover } from './fight-mover';
import type { Actor, Show } from './show';
import { placeOf } from './stage';

const HURT: Readonly<Record<HurtState['where'], readonly [hit: MoveName, out: MoveName]>> = {
  head: ['hitHead', 'knockoutHead'],
  body: ['hitBody', 'knockoutBody'],
};

/** Shows a fight. It only reads the state of the fight. */
export class FightShow implements Show {
  blow: Point | null = null;
  private readonly fight: Fight;
  private readonly pair: readonly [Fighter, Fighter];
  private readonly movers: readonly [FightMover, FightMover];

  constructor(pair: readonly [Fighter, Fighter], rules: Rules, seed: number) {
    this.pair = pair;
    this.fight = new Fight([fightData(pair[0]), fightData(pair[1])], rules, seed);
    this.movers = [new FightMover(pair[0].moves), new FightMover(pair[1].moves)];
  }

  get beat(): number {
    return this.fight.state.time / BEAT;
  }
  get left(): Actor {
    return this.actor(0);
  }
  get right(): Actor {
    return this.actor(1);
  }

  /** From 0 to 1. */
  hpOf(side: 0 | 1): number {
    return this.fight.state.fighters[side].hp / FULL_HP;
  }
  /** True when the knockout has been on screen long enough. */
  get over(): boolean {
    return this.fight.over;
  }

  /** The last attack of a fighter. */
  pressOf(
    side: 0 | 1,
  ): { attack: Attack; grade: Grade; milliseconds: number; count: number } | null {
    const { press } = this.fight.state.fighters[side];
    if (!press) return null;
    return { ...press, milliseconds: toMilliseconds(press.off, this.fight.rules.bpm) };
  }

  /** The last try of a fighter to parry a blow. */
  parryOf(side: 0 | 1): { grade: Grade; milliseconds: number; count: number } | null {
    const { parry } = this.fight.state.fighters[side];
    if (!parry) return null;
    return { ...parry, milliseconds: toMilliseconds(parry.off, this.fight.rules.bpm) };
  }

  /** The attack of a fighter that has not landed yet. Its times are in beats. */
  attackOf(side: 0 | 1): { hitAt: number } | null {
    const { attack } = this.fight.state.fighters[side];
    return attack?.landed === null ? { hitAt: attack.dueAt / BEAT } : null;
  }

  tick(left: Input, right: Input = STILL): void {
    const wasFrozen = this.fight.frozen;
    const before = this.fight.state.fighters.map(({ x }) => x);
    this.fight.step([left, right]);
    // The picture stands still while a blow waits for a late parry. Its first tick shows the blow.
    if (wasFrozen && this.fight.frozen) return;
    const { tick } = this.fight.state;
    this.movers.forEach((mover, i) => {
      const side = i as 0 | 1;
      const { x, walking, attack, hurt } = this.fight.state.fighters[side];
      const steps = ((x - (before[i] ?? x)) / UNIT) * (side === 0 ? 1 : -1);
      const moved = (steps * 100) / legLength(this.pair[side].skeleton);
      if (attack) {
        const name = ATTACK_MOVES[attack.kind][attack.step];
        mover.show(name, this.fight.progressOf(side) / 1000, attack.start, moved);
        return;
      }
      if (hurt) {
        if (hurt.tick === tick) this.blow = this.landing(side === 0 ? 1 : 0);
        mover.show(HURT[hurt.where][hurt.out ? 1 : 0], tick - hurt.tick, hurt.tick, moved);
        return;
      }
      if (this.showGuard(side, moved)) return;
      const name = walking === 0 ? 'idle' : walking === 1 ? 'walkForward' : 'walkBack';
      const { length } = mover.moves[name];
      mover.show(name, (this.beat * TICKS_PER_BEAT) % length, Number.NEGATIVE_INFINITY, moved);
    });
  }

  private showGuard(side: 0 | 1, moved: number): boolean {
    const guard = this.fight.guardOf(side);
    if (!guard) return false;
    const mover = this.movers[side];
    const loop = Number.NEGATIVE_INFINITY;
    const contact = mover.moves.parry.contact?.tick ?? 0;
    if (guard.kind !== 'ready') {
      const isBlock = guard.kind === 'block';
      const started = isBlock ? this.fight.state.tick - guard.age : loop;
      mover.show(guard.kind, guard.age + (isBlock ? 0 : contact), started, moved);
    } else if (guard.parries) {
      // The open hand is up until just before the blow, and then meets it.
      mover.show('parry', Math.max(0, contact - guard.left), loop, moved);
    } else {
      mover.show('guard', 0, loop, moved);
    }
    return true;
  }

  /** The boxes of the fight rules in this tick. A hitbox shows from the hit until the next move. */
  get boxes(): readonly ShownBox[] {
    return ([0, 1] as const).flatMap((side): ShownBox[] => {
      const { x: place, attack } = this.fight.state.fighters[side];
      const shown = { x: place / UNIT, facing: side === 0 ? 1 : -1 } as const;
      const { body, legs } = this.fight.targetOf(side);
      const half = NEAREST * 5;
      const push = { back: -half, front: half, bottom: 0, top: 640 };
      const hit = attack && attack.landed !== null && this.fight.dataOf(side, attack).hit;
      return [
        { ...shown, kind: 'push', box: push },
        ...legs.map((box) => ({ ...shown, kind: 'legs', box }) as const),
        ...body.map((box) => ({ ...shown, kind: 'body', box }) as const),
        ...(hit ? [{ ...shown, kind: 'hit', box: hit } as const] : []),
      ];
    });
  }

  /** Where the attack of a fighter lands, relative to the other one. They face each other. */
  private landing(side: 0 | 1): Point | null {
    const { fighters } = this.fight.state;
    const { attack } = fighters[side];
    if (!attack) return null;
    const { skeleton, moves } = this.pair[side];
    const move = moves[ATTACK_MOVES[attack.kind][attack.step]];
    if (!move.contact) return null;
    const { x, y } = contactPoint(skeleton, move, move.contact);
    const { tick } = move.contact;
    const walked = ((((move.travel ?? 0) * tick) / move.length) * legLength(skeleton)) / 100;
    return { x: (fighters[1].x - fighters[0].x) / UNIT - (x - walked), y };
  }

  private actor(side: 0 | 1): Actor {
    const { x, hurt } = this.fight.state.fighters[side];
    const actor = { fighter: this.pair[side], x: x / UNIT, mover: this.movers[side] };
    if (!hurt?.out) return actor;
    // Somebody who lies on the floor needs more space than the feet, so the picture moves over.
    return { ...actor, x: insideRoom(placeOf(actor), side === 0 ? 'left' : 'right') };
  }
}
