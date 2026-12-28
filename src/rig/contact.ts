import { type Point, transform } from './matrix';
import { type Contact, type Move, rigid, sampleMove } from './pose';
import { applyPose, legLength, type Skeleton } from './skeleton';

const part = { fist: 'nearHand', palm: 'farHand', foot: 'nearShin' } as const;

/** The knuckles or the sole at the hit, relative to where the move starts. */
export function contactPoint(skeleton: Skeleton, move: Move, { tick, limb }: Contact): Point {
  const { parts } = applyPose(skeleton, rigid(sampleMove(move, tick)));
  const end = limb === 'foot' ? skeleton.shin : skeleton.hand;
  const { x, y } = transform(parts[part[limb]], { x: 0, y: end });
  const travelled = move.loop ? 0 : ((move.travel ?? 0) * tick) / move.length;
  return { x: x + (travelled * legLength(skeleton)) / 100, y };
}
