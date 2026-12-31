import type { Box, Target } from '../fight/boxes';
import { type Point, transform } from '../rig/matrix';
import { type Contact, type Move, type PartId, rigid, sampleMove } from '../rig/pose';
import { applyPose } from '../rig/skeleton';
import type { Fighter } from './fighters';

/** Makes the boxes of the fight rules from the drawn parts, without the cartoon deformation. */

type Part = readonly [PartId, 'head' | 'torso' | 'hips' | 'thigh' | 'shin'];

const BODY: readonly Part[] = [
  ['head', 'head'],
  ['torso', 'torso'],
  ['hips', 'hips'],
];
const LEGS: readonly Part[] = [
  ['nearThigh', 'thigh'],
  ['farThigh', 'thigh'],
  ['nearShin', 'shin'],
  ['farShin', 'shin'],
];
const LIMBS = { fist: 'nearHand', palm: 'farHand', foot: 'nearShin' } as const;
/** Height of the tallest shoe, in units. */
const SHOE = 4;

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

function around(points: readonly Point[]): Box {
  const xs = points.map(({ x }) => Math.round(x * 10));
  const ys = points.map(({ y }) => Math.round(-y * 10));
  return {
    back: Math.min(...xs),
    front: Math.max(...xs),
    bottom: Math.min(...ys),
    top: Math.max(...ys),
  };
}

const partsAt = ({ skeleton }: Fighter, move: Move, tick: number) =>
  applyPose(skeleton, rigid(sampleMove(move, tick))).parts;

/** What a blow can land on, for every tick of a move. */
export function targets(fighter: Fighter, move: Move): readonly Target[] {
  const shapes = (list: readonly Part[]) =>
    list.map(([id, name]) => [id, polygons(fighter.art[name]).flat()] as const);
  const [body, legs] = [shapes(BODY), shapes(LEGS)];
  // A loop starts again at its length. Any other move also has a last pose.
  return Array.from({ length: move.length + (move.loop ? 0 : 1) }, (_, tick) => {
    const parts = partsAt(fighter, move, tick);
    const boxes = (list: typeof body) =>
      list.map(([id, points]) => around(points.map((point) => transform(parts[id], point))));
    return { body: boxes(body), legs: boxes(legs) };
  });
}

/**
 * The box of a fist or shoe at the hit. It starts at the feet of the attacker, so that an opponent
 * who is very close does not stand behind the fist.
 */
export function hitbox(fighter: Fighter, move: Move, { tick, limb }: Contact): Box {
  const { art, skeleton } = fighter;
  // A kick lands with the shoe. The shin and the knee above it do not count.
  const weapon =
    limb === 'foot'
      ? polygons(art.shin).filter((shape) => shape.every(({ y }) => y >= skeleton.shin - SHOE))
      : polygons(art.hands[limb]);
  const matrix = partsAt(fighter, move, tick)[LIMBS[limb]];
  return { ...around(weapon.flat().map((point) => transform(matrix, point))), back: 0 };
}
