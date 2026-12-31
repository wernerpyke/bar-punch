/** All sizes are in units. A fighter is about 64 units high. */

/** The stage shows a square of this many units. */
export const VIEW = 180;
/** Width of the room. The camera stops at its walls. */
export const ROOM = 240;
/** The nearest that a fighter can come to a wall, and to the edge of the view. */
export const EDGE = 25;
/** The nearest that the fighters can come to each other. */
export const NEAREST = 42;
/** Then both fighters are visible, wherever they stand. */
export const FURTHEST = VIEW - 2 * EDGE;
/** Between the fighters at the start. */
export const START_DISTANCE = 70;
