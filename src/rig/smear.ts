import { contactPoint } from './contact';
import { distance, type Point } from './matrix';
import type { Move } from './pose';
import { armLength, legLength, type Skeleton } from './skeleton';

/** The trace of a fast fist or foot. Relative to the fighter, like a rigged pose. */
export interface Smear {
  readonly limb: 'fist' | 'foot';
  readonly tail: Point;
  readonly head: Point;
  readonly width: number;
}

/** From the windup to where the limb is now. Only in the ticks just before the hit. */
export function smearOf(skeleton: Skeleton, move: Move, tick: number): Smear | null {
  const { contact, smear, travel = 0, length } = move;
  if (!contact || contact.limb === 'palm' || !smear) return null;
  const [windup, start] = smear;
  if (tick < start || tick >= contact.tick) return null;
  const root = (((travel * tick) / length) * legLength(skeleton)) / 100;
  const at = (time: number): Point => {
    const { x, y } = contactPoint(skeleton, move, { ...contact, tick: time });
    return { x: x - root, y };
  };
  const [begin, head] = [at(windup), at(tick)];
  // A short path would hide behind the limb, so the trace starts further back.
  const least = contact.limb === 'fist' ? 2.1 * armLength(skeleton) : legLength(skeleton);
  const longer = Math.max(1, least / distance(begin, head));
  const from = {
    x: head.x + (begin.x - head.x) * longer,
    y: Math.min(head.y + (begin.y - head.y) * longer, -skeleton.hand / 2),
  };
  // The tail follows, so the trace gets shorter in each tick.
  const share = (0.6 * (tick - start)) / (contact.tick - start);
  return {
    limb: contact.limb,
    tail: { x: from.x + (head.x - from.x) * share, y: from.y + (head.y - from.y) * share },
    head,
    width: skeleton.hand,
  };
}
