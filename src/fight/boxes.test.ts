import { expect, it } from 'vitest';
import { type Box, reachOf } from './boxes';

const box = (front: number, bottom: number, top: number): Box => ({
  back: 0,
  front,
  bottom,
  top,
});
const target = { body: [box(90, 380, 600), box(120, 150, 400)], legs: [box(200, 0, 200)] };

it('reaches the most forward box at its own height', () => {
  expect(reachOf(box(300, 450, 500), target)).toBe(390);
  expect(reachOf(box(300, 200, 250), target)).toBe(420);
  expect(reachOf(box(300, 370, 450), target)).toBe(420);
});

it('touches the legs only with an attack that is too low for the body', () => {
  expect(reachOf(box(300, 0, 160), target)).toBe(500);
  expect(reachOf(box(300, 140, 200), target)).toBe(420);
});

it('misses when it goes over the head', () => {
  expect(reachOf(box(300, 600, 700), target)).toBeNull();
});
