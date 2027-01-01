import { describe, expect, it } from 'vitest';
import { fightData } from '../characters/fight-data';
import { fighters } from '../characters/fighters';
import type { Input } from '../fight/input';
import { STILL } from '../fight/input';
import { distance } from '../rig/matrix';
import { sampleMove } from '../rig/pose';
import { legLength } from '../rig/skeleton';
import { fromAddress, rulesOf } from '../settings';
import { FightShow } from './fight-show';

const [paycheck, postal] = [fighters[0], fighters[1] ?? fighters[0]];
const newShow = (address = 'tempo=120') =>
  new FightShow(
    [paycheck, postal],
    { ...rulesOf(fromAddress(new URLSearchParams(address)).settings), lowestHp: 0 },
    1,
  );
const run = (show: FightShow, ticks: number, input: Input = STILL) => {
  for (let i = 0; i < ticks; i++) show.tick(input);
};
const PUNCH: Input = { direction: 0, attack: 'punch' };

it.each(fighters)('has whole numbers from the poses: $name', (fighter) => {
  const { walk, attacks } = fightData(fighter);
  const { travel = 0 } = fighter.moves.walkBack;
  expect(walk.back / 10).toBeCloseTo((-travel * legLength(fighter.skeleton)) / 200, 1);
  expect(attacks.punch.normal).toMatchObject({ contact: 12, length: 30, travel: 0 });
  expect(attacks.kick.retreat.travel).toBeLessThan(0);
  const numbers = JSON.stringify([walk, attacks]).match(/-?\d+(\.\d+)?/g) ?? [];
  expect(numbers.map(Number).every(Number.isInteger)).toBe(true);
});

describe('showing a fight', () => {
  it('has the lowest pose of the idle on the beat, at every tempo', () => {
    for (const [tempo, ticks] of [
      [80, 45],
      [180, 20],
    ] as const) {
      const show = newShow(`tempo=${tempo}`);
      run(show, ticks);
      expect(show.left.mover.pose).toEqual(sampleMove(paycheck.moves.idle, 0));
    }
  });

  it('shows the full pose of the hit in the tick of the hit, also after a short windup', () => {
    // At 180 BPM, beat 4 is tick 80, and a punch lands 10 ticks later. This press is 6 ticks late.
    const show = newShow('tempo=180');
    run(show, 85);
    run(show, 1, PUNCH);
    expect(show.pressOf(0)).toMatchObject({ grade: 'good', milliseconds: 100, count: 1 });
    run(show, 3);
    expect(show.left.mover.pose).not.toEqual(sampleMove(paycheck.moves.punch, 12));
    run(show, 1);
    expect(show.left.mover.pose).toEqual(sampleMove(paycheck.moves.punch, 12));
  });

  it('shows the full pose of the hit one tick after the latest press', () => {
    const show = newShow('tempo=180&good=150');
    run(show, 88);
    run(show, 1, PUNCH);
    run(show, 1);
    expect(show.left.mover.pose).toEqual(sampleMove(paycheck.moves.punch, 12));
  });

  it('starts smoothly when the same attack comes before the last one has ended', () => {
    const show = newShow();
    run(show, 119);
    run(show, 1, PUNCH);
    run(show, 23);
    const before = show.left.mover.pose.nearArm;
    run(show, 1, PUNCH);
    expect(show.pressOf(0)?.count).toBe(2);
    expect(show.pressOf(1)).toBeNull();
    expect(show.left.mover.moveTick).toBe(0);
    const start = sampleMove(paycheck.moves.punch, 0).nearArm;
    const jump = distance(before, start);
    expect(jump).toBeGreaterThan(5);
    expect(distance(before, show.left.mover.pose.nearArm)).toBeCloseTo(jump / 5, 1);
  });

  it('starts a new move smoothly, also the same attack twice', () => {
    const show = newShow();
    run(show, 119);
    let before = show.left.mover.pose.nearArm;
    for (let tick = 120; tick < 260; tick++) {
      show.tick(tick % 30 === 0 ? PUNCH : STILL);
      const { pose, moveTick } = show.left.mover;
      // Only the strike itself is allowed to jump.
      if (moveTick < 9 || moveTick > 13) {
        expect(distance(before, pose.nearArm), `tick ${tick}`).toBeLessThan(30);
      }
      before = pose.nearArm;
    }
    expect(show.pressOf(0)?.count).toBe(5);
  });

  it('keeps the standing foot in place when an attack moves the fighter', () => {
    const show = newShow();
    run(show, 119);
    const foot = () => {
      const { x, mover } = show.left;
      return x + (mover.pose.nearLeg.x * legLength(paycheck.skeleton)) / 100;
    };
    show.tick({ direction: 1, attack: 'punch' });
    const start = foot();
    for (let tick = 0; tick < 15; tick++) {
      show.tick(STILL);
      expect(foot(), `tick ${tick}`).toBeCloseTo(start, 1);
    }
  });

  it('shows the blow in the tick of the hit, and then the knockout', () => {
    const show = newShow('tempo=120&left=paycheck');
    // Walk into range first: from beat 4 to beat 6.
    run(show, 119);
    run(show, 60, { direction: 1, attack: null });
    const hp = [show.hpOf(1)];
    for (let i = 0; i < 4; i++) {
      run(show, 1, { direction: 1, attack: 'punch' });
      run(show, 14);
      expect(show.right.mover.move).not.toMatch(/knockout/);
      run(show, 1);
      const last = i === 3;
      expect(show.right.mover).toMatchObject({
        move: last ? 'knockoutBody' : 'hitBody',
        moveTick: 0,
      });
      expect(show.right.mover.pose).toEqual(
        sampleMove(postal.moves[last ? 'knockoutBody' : 'hitBody'], 0),
      );
      // The fist lands on the front of the body, not behind it or in the air.
      expect(Math.abs(show.blow?.x ?? 99)).toBeLessThan(20);
      hp.push(show.hpOf(1));
      if (!last) run(show, 14);
    }
    expect(hp).toEqual([0.6, 0.45, 0.3, 0.15, 0]);
    run(show, 180);
    expect(show.over).toBe(true);
    expect(show.right.mover.move).toBe('knockoutBody');
  });
});
