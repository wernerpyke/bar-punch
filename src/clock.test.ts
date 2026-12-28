import { expect, it } from 'vitest';
import { BeatClock } from './clock';

const run = (clock: BeatClock, ticks: number) => {
  for (let i = 0; i < ticks; i++) clock.advance();
};

it('has 30 ticks in a beat at 120 BPM and 20 at 180 BPM', () => {
  for (const [bpm, ticks] of [
    [120, 30],
    [180, 20],
  ] as const) {
    const clock = new BeatClock(bpm);
    run(clock, ticks);
    expect(clock.beat).toBeCloseTo(1);
  }
});

it('does not jump when the tempo changes', () => {
  const clock = new BeatClock(120);
  run(clock, 45);
  clock.bpm = 180;
  expect(clock.beat).toBeCloseTo(1.5);
  run(clock, 10);
  expect(clock.beat).toBeCloseTo(2);
});
