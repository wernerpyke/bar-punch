import type { Effect } from '../../rig/effects';

const burst = (from: 'cheek' | 'belly', size: number): Effect => ({
  kind: 'burst',
  from,
  at: 0,
  life: 6,
  speed: { x: 0, y: 0 },
  size,
  // Behind a head, so that it does not hide the dent.
  behind: from === 'cheek',
});

const drops = (
  kind: 'sweat' | 'spit',
  from: 'hair' | 'mouth',
  size: number,
  speeds: readonly (readonly [number, number])[],
): Effect[] =>
  speeds.map(([x, y], i) => ({
    kind,
    from,
    at: i % 2,
    life: 24 + (i % 3) * 3,
    speed: { x, y },
    size: size * (1 - (i % 3) * 0.15),
  }));

const sweat = drops('sweat', 'hair', 5, [
  [-1.3, -1.5],
  [-0.7, -2],
  [-1.9, -0.9],
  [-0.1, -2.1],
  [-1.6, -1.9],
]);
/** Forward, over the fist. */
const spit = drops('spit', 'mouth', 3.5, [
  [0.7, -1.2],
  [1.1, -0.7],
  [0.3, -1.6],
  [1.3, -1.3],
]);
const tooth: Effect = {
  kind: 'tooth',
  from: 'mouth',
  at: 1,
  life: Number.POSITIVE_INFINITY,
  speed: { x: 0.34, y: -1.7 },
  size: 4.5,
};
/** From the moment that he lies still. */
const dizzy: Effect = {
  kind: 'dizzy',
  from: 'hair',
  at: 36,
  life: Number.POSITIVE_INFINITY,
  speed: { x: 0, y: 0 },
  size: 4,
};

export const headEffects = [burst('cheek', 13), ...sweat, ...spit];
export const bodyEffects = [burst('belly', 15), ...spit];
export const headKnockoutEffects = [burst('cheek', 18), ...sweat, ...spit, tooth, dizzy];
export const bodyKnockoutEffects = [burst('belly', 19), ...sweat, ...spit, dizzy];
