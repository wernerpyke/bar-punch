import { transform } from './rig/matrix';
import type { Pose } from './rig/pose';
import { applyPose, type Skeleton } from './rig/skeleton';

/** The stage shows a square of this many units. A fighter is 64 units high. */
export const VIEW = 180;
/** Width of the room. The camera stops at its walls. */
export const ROOM = 240;
/** Height at which the fighters stand, measured from the top of the view. */
export const FLOOR = 150;
/** Height of the eye. Everything that is further away moves closer to this line. */
export const HORIZON = 90;
/** The nearest that a fighter can come to a wall, and to the edge of the view. */
export const EDGE = 25;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** A fighter in the room, and the space needed behind the fighter's back. */
export interface Place {
  readonly x: number;
  readonly behind: number;
}

/** The left side of the view, in units of the room. It follows the middle between the fighters. */
export function cameraX(left: Place, right: Place): number {
  const middle = (left.x + right.x - VIEW) / 2;
  // Somebody who lies on the floor needs more space, so the camera moves over a little.
  const shown = clamp(middle, right.x + right.behind - VIEW, left.x - left.behind);
  return clamp(shown, 0, ROOM - VIEW);
}

/** Keeps a fighter between the walls. The left fighter has the left wall behind him. */
export const insideRoom = ({ x, behind }: Place, side: 'left' | 'right'): number =>
  side === 'left' ? clamp(x, behind, ROOM - EDGE) : clamp(x, EDGE, ROOM - behind);

/** From the neck to beyond the top of the head, with room for the stars. */
const HEAD = 34;

/** The space that a fighter who falls or lies on the floor needs behind the feet. */
export function lyingSpace(skeleton: Skeleton, pose: Pose): number {
  const { x } = transform(applyPose(skeleton, pose).parts.head, { x: 0, y: -HEAD });
  return Math.max(EDGE, -x);
}

/**
 * Where a point of the room appears in the view. Depth 1 is the line of the fighters, and smaller
 * is further away. Depth is also the speed at which a layer moves against the camera.
 */
export const project = (x: number, height: number, depth: number, camera: number) => ({
  x: VIEW / 2 + (x - camera - VIEW / 2) * depth,
  y: HORIZON + (FLOOR - HORIZON - height) * depth,
});

/** Brightness of the lantern, from 0 to 1. Brightest exactly on the beat, then it fades. */
export function pulse(beat: number): number {
  const RISE = 0.12;
  const part = beat - Math.floor(beat);
  if (part > 1 - RISE) return (part - (1 - RISE)) / RISE;
  return (1 - part / (1 - RISE)) ** 2;
}
