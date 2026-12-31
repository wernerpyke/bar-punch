import { expect, it } from 'vitest';
import { Flow } from './flow';

const ticks = (flow: Flow, count: number, bpm = 120) =>
  Array.from({ length: count }, () => flow.tick(bpm)).filter(Boolean).length;

it('runs on the select screen and in a fight, and stops in a pause', () => {
  const flow = new Flow();
  expect(ticks(flow, 10)).toBe(10);
  flow.start();
  expect(ticks(flow, 10)).toBe(10);
  flow.pause();
  expect(flow.screen).toBe('paused');
  expect(ticks(flow, 10)).toBe(0);
});

it('waits two beats after "Continue", and the lantern then arrives at the fight', () => {
  const flow = new Flow();
  flow.start();
  flow.pause();
  flow.continue();
  expect(flow.behind).toBe(2);
  expect(ticks(flow, 30)).toBe(0);
  expect(flow.behind).toBe(1);
  expect(ticks(flow, 30)).toBe(0);
  expect(flow).toMatchObject({ behind: 0, screen: 'fight' });
  expect(ticks(flow, 10)).toBe(10);
});

it('can pause again during the two beats, and then waits two full beats', () => {
  const flow = new Flow();
  flow.start();
  flow.pause();
  flow.continue();
  ticks(flow, 45);
  flow.pause();
  expect(ticks(flow, 60)).toBe(0);
  flow.continue();
  expect(flow.behind).toBe(2);
  flow.pause();
  flow.exit();
  expect(flow.behind).toBe(0);
});

it('goes back to the select screen only from a pause', () => {
  const flow = new Flow();
  flow.pause();
  expect(flow.screen).toBe('select');
  flow.start();
  flow.exit();
  flow.continue();
  expect(flow.screen).toBe('fight');
  flow.pause();
  flow.exit();
  expect(flow).toMatchObject({ screen: 'select', behind: 0 });
});

it('goes back to the select screen after a knockout, but not from a pause', () => {
  const flow = new Flow();
  flow.start();
  flow.pause();
  flow.finish();
  expect(flow.screen).toBe('paused');
  flow.start();
  flow.finish();
  expect(flow.screen).toBe('select');
});
