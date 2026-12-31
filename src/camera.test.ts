import { expect, it } from 'vitest';
import { cameraX, FLOOR, insideRoom, lyingSpace, project, pulse } from './camera';
import { fighters } from './characters/fighters';
import { EDGE, ROOM, VIEW } from './fight/room';
import { sampleMove } from './rig/pose';

const at = (x: number, behind = EDGE) => ({ x, behind });

it('follows the middle between the fighters', () => {
  expect(cameraX(at(85), at(155)) + VIEW / 2).toBe(120);
  expect(cameraX(at(95), at(155)) - cameraX(at(85), at(155))).toBe(5);
});

it('stops at the walls', () => {
  expect(cameraX(at(EDGE), at(EDGE + 40))).toBe(0);
  expect(cameraX(at(ROOM - EDGE - 40), at(ROOM - EDGE))).toBe(ROOM - VIEW);
});

it('shows both fighters, wherever they stand', () => {
  const furthest = VIEW - 2 * EDGE;
  for (let left = EDGE; left <= ROOM - EDGE; left++) {
    for (let right = left; right <= Math.min(left + furthest, ROOM - EDGE); right++) {
      const camera = cameraX(at(left), at(right));
      expect(left - camera).toBeGreaterThanOrEqual(EDGE);
      expect(right - camera).toBeLessThanOrEqual(VIEW - EDGE);
    }
  }
});

it('keeps a fighter away from the walls', () => {
  expect(insideRoom(at(-10), 'left')).toBe(EDGE);
  expect(insideRoom(at(ROOM), 'right')).toBe(ROOM - EDGE);
  expect(insideRoom(at(100), 'left')).toBe(100);
  expect(insideRoom(at(ROOM, 60), 'right')).toBe(ROOM - 60);
  expect(insideRoom(at(0, 60), 'left')).toBe(60);
});

it('shows all of a fighter who lies on the floor', () => {
  expect(cameraX(at(85), at(155, 70)) + VIEW).toBe(155 + 70);
  expect(cameraX(at(85, 70), at(155))).toBe(85 - 70);
});

it.each(fighters)('needs more space for a body on the floor, without a jump: $name', (fighter) => {
  const { skeleton, moves } = fighter;
  const space = (tick: number) => lyingSpace(skeleton, sampleMove(moves.knockoutHead, tick));
  expect(space(moves.knockoutHead.length)).toBeGreaterThan(EDGE + 20);
  expect(lyingSpace(skeleton, sampleMove(moves.idle, 0))).toBe(EDGE);
  for (let tick = 0; tick < 40; tick++) {
    expect(Math.abs(space(tick + 1) - space(tick))).toBeLessThan(15);
  }
});

it('moves the floor under the fighters exactly as the fighters move', () => {
  expect(project(70, 0, 1, 20)).toEqual({ x: 50, y: FLOOR });
});

it('moves a layer that is further away more slowly', () => {
  const moved = (depth: number) => project(70, 0, depth, 0).x - project(70, 0, depth, 10).x;
  expect(moved(1)).toBeCloseTo(10);
  expect(moved(0.6)).toBeCloseTo(6);
});

it('is brightest on the beat and has no jumps', () => {
  expect(pulse(3)).toBe(1);
  for (let beat = 0; beat < 2; beat += 0.005) {
    expect(pulse(beat)).toBeLessThanOrEqual(1);
    expect(Math.abs(pulse(beat + 0.005) - pulse(beat))).toBeLessThan(0.05);
  }
  expect(pulse(0.8)).toBeLessThan(0.05);
});
