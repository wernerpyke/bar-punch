import type { AttackData, Step } from '../fight/attack';
import type { FighterData, HitData } from '../fight/fight';
import type { Attack } from '../fight/input';
import { type MoveName, TICKS_PER_BEAT } from '../rig/move-player';
import { legLength } from '../rig/skeleton';
import { hitbox, targets } from './boxes';
import type { Fighter } from './fighters';

/** The move that shows an attack. */
export const ATTACK_MOVES: Readonly<Record<Attack, Readonly<Record<Step, MoveName>>>> = {
  punch: { normal: 'punch', advance: 'advancePunch', retreat: 'retreatPunch' },
  kick: { normal: 'kick', advance: 'advanceKick', retreat: 'retreatKick' },
};

const known = new Map<Fighter, FighterData>();

/** The whole numbers that the fight rules need. They come from the poses, so the two always agree. */
export function fightData(fighter: Fighter): FighterData {
  const data = known.get(fighter) ?? make(fighter);
  known.set(fighter, data);
  return data;
}

function make(fighter: Fighter): FighterData {
  const { moves, skeleton, hp, front } = fighter;
  const tenths = (percent: number) => Math.round((percent * legLength(skeleton)) / 10);
  const speed = (name: MoveName) => {
    const { travel = 0, length } = moves[name];
    return tenths((Math.abs(travel) * TICKS_PER_BEAT) / length);
  };
  const body = (name: MoveName) => targets(fighter, moves[name]);
  const attack = (name: MoveName): AttackData => {
    const { contact, length, travel = 0 } = moves[name];
    if (!contact) throw new Error(`${name} is not an attack`);
    return {
      contact: contact.tick,
      length,
      travel: tenths(travel),
      hit: hitbox(fighter, moves[name], contact),
      body: body(name),
    };
  };
  const attacks = ({ normal, advance, retreat }: Readonly<Record<Step, MoveName>>) => ({
    normal: attack(normal),
    advance: attack(advance),
    retreat: attack(retreat),
  });
  const hit = (name: MoveName): HitData => {
    const { length, travel = 0 } = moves[name];
    return { length, travel: tenths(travel), body: body(name) };
  };
  const { block, parry } = moves;
  return {
    hp,
    guards: { block: block.length, parry: parry.length - (parry.contact?.tick ?? 0) },
    neck: Math.round(front.neck * 10),
    walk: { forward: speed('walkForward'), back: speed('walkBack') },
    attacks: { punch: attacks(ATTACK_MOVES.punch), kick: attacks(ATTACK_MOVES.kick) },
    hits: { head: hit('hitHead'), body: hit('hitBody') },
    idle: body('idle'),
    walkForward: body('walkForward'),
    walkBack: body('walkBack'),
  };
}
