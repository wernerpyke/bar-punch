import { ATTACK_MOVES, fightData } from '../characters/fight-data';
import type { Fighter } from '../characters/fighters';
import type { Grade, Rules } from '../fight/attack';
import { BEAT, toMilliseconds } from '../fight/beat';
import { Fight, UNIT } from '../fight/fight';
import { type Attack, type Input, STILL } from '../fight/input';
import { TICKS_PER_BEAT } from '../rig/move-player';
import { legLength } from '../rig/skeleton';
import { FightMover } from './fight-mover';
import type { Actor, Show } from './show';

/** Shows a fight. It only reads the state of the fight. */
export class FightShow implements Show {
  readonly blow = null;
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

  /** The last attack of a fighter. */
  pressOf(
    side: 0 | 1,
  ): { attack: Attack; grade: Grade; milliseconds: number; count: number } | null {
    const { press } = this.fight.state.fighters[side];
    if (!press) return null;
    return { ...press, milliseconds: toMilliseconds(press.off, this.fight.rules.bpm) };
  }

  tick(input: Input): void {
    const before = this.fight.state.fighters.map(({ x }) => x);
    this.fight.step([input, STILL]);
    this.movers.forEach((mover, i) => {
      const side = i as 0 | 1;
      const { x, walking, attack } = this.fight.state.fighters[side];
      const steps = ((x - (before[i] ?? x)) / UNIT) * (side === 0 ? 1 : -1);
      const moved = (steps * 100) / legLength(this.pair[side].skeleton);
      if (attack) {
        const name = ATTACK_MOVES[attack.kind][attack.step];
        mover.show(name, this.fight.progressOf(side) / 1000, attack.start, moved);
        return;
      }
      const name = walking === 0 ? 'idle' : walking === 1 ? 'walkForward' : 'walkBack';
      const { length } = mover.moves[name];
      mover.show(name, (this.beat * TICKS_PER_BEAT) % length, Number.NEGATIVE_INFINITY, moved);
    });
  }

  private actor(side: 0 | 1): Actor {
    const { x } = this.fight.state.fighters[side];
    return { fighter: this.pair[side], x: x / UNIT, mover: this.movers[side] };
  }
}
