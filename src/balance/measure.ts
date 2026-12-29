import type { Fighter } from '../characters/fighters';
import { contactPoint } from '../rig/contact';
import { type Point, transform } from '../rig/matrix';
import type { MoveName } from '../rig/move-player';
import { type PartId, rigid, sampleMove } from '../rig/pose';
import { applyPose, legLength } from '../rig/skeleton';

type Target = readonly [PartId, 'head' | 'torso' | 'hips' | 'thigh' | 'shin'];

/** What a blow can land on. Arms do not count: a raised arm is a guard, not a target. */
const BODY: readonly Target[] = [
  ['head', 'head'],
  ['torso', 'torso'],
  ['hips', 'hips'],
];
/** Only for an attack that is too low for the body, such as a sweep. */
const LEGS: readonly Target[] = [
  ['nearThigh', 'thigh'],
  ['farThigh', 'thigh'],
  ['nearShin', 'shin'],
  ['farShin', 'shin'],
];
const LIMBS = { fist: 'nearHand', palm: 'farHand', foot: 'nearShin' } as const;

/** The polygons of a part, in units. The files use ten points for each unit. */
const polygons = (svg: string): Point[][] =>
  [...svg.matchAll(/points="([^"]+)"/g)].map(([, points = '']) =>
    points
      .trim()
      .split(/\s+/)
      .map((pair) => {
        const [x = 0, y = 0] = pair.split(',').map(Number);
        return { x: x / 10, y: y / 10 };
      }),
  );

/** The most forward place of a shape at one height, or null if the shape is not at that height. */
function frontAt(shape: readonly Point[], y: number): number | null {
  let front: number | null = null;
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length] ?? a;
    if (y < Math.min(a.y, b.y) || y > Math.max(a.y, b.y)) return;
    const x = a.y === b.y ? Math.max(a.x, b.x) : a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
    front = Math.max(front ?? x, x);
  });
  return front;
}

/** The shapes of some parts at a tick, relative to where the move starts. Without deformation. */
function shapesAt({ skeleton, moves }: Fighter, name: MoveName, tick: number) {
  const move = moves[name];
  const { parts } = applyPose(skeleton, rigid(sampleMove(move, tick)));
  const time = Math.min(tick, move.length);
  const travelled = move.loop ? 0 : ((move.travel ?? 0) * time) / move.length;
  const walked = (travelled * legLength(skeleton)) / 100;
  return (id: PartId, shapes: readonly Point[][]): Point[][] =>
    shapes.map((shape) =>
      shape.map((point) => {
        const { x, y } = transform(parts[id], point);
        return { x: x + walked, y };
      }),
    );
}

/** Height of the tallest shoe, in units. */
const SHOE = 4;

/** A kick lands with the shoe. The shin and the knee above it do not count. */
function weaponOf({ art, skeleton }: Fighter, limb: keyof typeof LIMBS): Point[][] {
  if (limb !== 'foot') return polygons(art.hands[limb]);
  return polygons(art.shin).filter((shape) => shape.every(({ y }) => y >= skeleton.shin - SHOE));
}

function contactOf({ moves }: Fighter, attack: MoveName) {
  const { contact } = moves[attack];
  if (!contact) throw new Error(`${attack} is not an attack`);
  return contact;
}

/**
 * The largest distance between two fighters at which an attack still touches the head or body of the
 * other one, in units. Both moves start on the same tick, which is on the beat.
 */
export function reach(
  attacker: Fighter,
  attack: MoveName,
  defender: Fighter,
  defence: MoveName,
): number {
  const { tick, limb } = contactOf(attacker, attack);
  const weapon = shapesAt(attacker, attack, tick)(LIMBS[limb], weaponOf(attacker, limb));
  const body = shapesAt(defender, defence, tick);
  const against = (targets: readonly Target[]) =>
    touching(
      weapon,
      targets.flatMap(([id, part]) => body(id, polygons(defender.art[part]))),
    );
  return against(BODY) ?? against(LEGS) ?? Number.NEGATIVE_INFINITY;
}

/** The largest distance at which two groups of shapes that face each other touch. */
function touching(weapon: readonly Point[][], targets: readonly Point[][]): number | null {
  let furthest: number | null = null;
  for (const a of weapon) {
    for (const b of targets) {
      // The two fronts are straight between these heights, so the best place is one of them.
      for (const { y } of [...a, ...b]) {
        const [from, to] = [frontAt(a, y), frontAt(b, y)];
        if (from !== null && to !== null) furthest = Math.max(furthest ?? from + to, from + to);
      }
    }
  }
  return furthest;
}

/** Ticks until the hit. */
export const hitTick = (fighter: Fighter, attack: MoveName): number =>
  contactOf(fighter, attack).tick;

/** The height of the fist or foot at the hit, in units above the floor. */
export const height = (fighter: Fighter, attack: MoveName): number =>
  -contactPoint(fighter.skeleton, fighter.moves[attack], contactOf(fighter, attack)).y;
