import type { AttackData, Step } from '../fight/attack';
import type { FighterData } from '../fight/fight';
import type { Attack } from '../fight/input';
import { type MoveName, TICKS_PER_BEAT } from '../rig/move-player';
import { legLength } from '../rig/skeleton';
import type { Fighter } from './fighters';

/** The move that shows an attack. */
export const ATTACK_MOVES: Readonly<Record<Attack, Readonly<Record<Step, MoveName>>>> = {
  punch: { normal: 'punch', advance: 'advancePunch', retreat: 'retreatPunch' },
  kick: { normal: 'kick', advance: 'advanceKick', retreat: 'retreatKick' },
};

/** The whole numbers that the fight rules need. They come from the poses, so the two always agree. */
export function fightData({ moves, skeleton }: Fighter): FighterData {
  const tenths = (percent: number) => Math.round((percent * legLength(skeleton)) / 10);
  const speed = (name: MoveName) => {
    const { travel = 0, length } = moves[name];
    return tenths((Math.abs(travel) * TICKS_PER_BEAT) / length);
  };
  const attack = (name: MoveName): AttackData => {
    const { contact, length, travel = 0 } = moves[name];
    if (!contact) throw new Error(`${name} is not an attack`);
    return { contact: contact.tick, length, travel: tenths(travel) };
  };
  const attacks = ({ normal, advance, retreat }: Readonly<Record<Step, MoveName>>) => ({
    normal: attack(normal),
    advance: attack(advance),
    retreat: attack(retreat),
  });
  return {
    walk: { forward: speed('walkForward'), back: speed('walkBack') },
    attacks: { punch: attacks(ATTACK_MOVES.punch), kick: attacks(ATTACK_MOVES.kick) },
  };
}
