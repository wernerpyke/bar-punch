import { describe, expect, it } from 'vitest';
import { skeleton } from '../characters/donnie/skeleton';
import { BeatClock } from '../clock';
import { moveSets } from '../spike/move-sets';
import { distance, transform } from './matrix';
import { type Intent, MovePlayer } from './move-player';
import { type Move, type Pose, sampleMove } from './pose';
import { applyPose } from './skeleton';

const STILL: Intent = { direction: 0, attack: null };
const FORWARD: Intent = { direction: 1, attack: null };
const KICK: Intent = { direction: 0, attack: 'kick' };

const { moves } = moveSets[0];

function game(bpm = 120) {
  const clock = new BeatClock(bpm);
  const player = new MovePlayer(moves, clock);
  /** Plays some ticks and returns the distance walked. */
  const run = (ticks: number, intent = STILL) => {
    let distance = 0;
    for (let i = 0; i < ticks; i++) {
      clock.advance();
      distance += player.step(intent);
    }
    return distance;
  };
  return { clock, player, run };
}

describe('playing moves', () => {
  it('shows the hit exactly 16 ticks after a kick starts', () => {
    const { player, run } = game();
    run(1, KICK);
    run(15);
    expect(player.pose).not.toEqual(sampleMove(moves.kick, 16));
    run(1);
    expect(player.pose).toEqual(sampleMove(moves.kick, 16));
  });

  it('plays an attack to its end, then returns to idle', () => {
    const { player, run } = game();
    run(1, KICK);
    run(39, FORWARD);
    expect(player.move).toBe('kick');
    run(1);
    expect(player.move).toBe('idle');
  });

  it('does not jump when a move starts', () => {
    const { player, run } = game();
    run(31, FORWARD);
    const before = player.pose.nearArm;
    run(1);
    expect(player.move).toBe('idle');
    const target = sampleMove(moves.idle, player.moveTick).nearArm;
    expect(distance(before, target)).toBeGreaterThan(5);
    expect(distance(before, player.pose.nearArm)).toBeLessThan(distance(before, target) / 2);
  });

  it('walks the same distance in a beat at every tempo', () => {
    expect(game(120).run(60, FORWARD)).toBeCloseTo(moves.walkForward.travel ?? 0);
    expect(game(180).run(40, FORWARD)).toBeCloseTo(moves.walkForward.travel ?? 0);
  });

  it('keeps looping moves on the beat, whenever they start', () => {
    const early = game();
    early.run(60, FORWARD);
    const late = game();
    late.run(17);
    late.run(43, FORWARD);
    expect(late.player.pose).toEqual(early.player.pose);
  });
});

const all = moveSets.flatMap(({ name, moves }) =>
  Object.entries<Move>(moves).map(([move, data]) => [`${name}, ${move}`, data] as const),
);

/** Every half tick of a move. */
const samples = (move: Move) =>
  Array.from({ length: move.length * 2 + 1 }, (_, i) => ({
    tick: i / 2,
    pose: sampleMove(move, i / 2),
  }));

const HEEL = -6.6;
const TOE = 9.9;
const shoe = (pose: Pose, side: 'near' | 'far', x: number) =>
  transform(applyPose(skeleton, pose).parts[`${side}Shin`], { x, y: skeleton.shin });

describe('every move', () => {
  it.each(all)('keeps both shoes above the floor: %s', (_, move) => {
    for (const { tick, pose } of samples(move)) {
      for (const side of ['near', 'far'] as const) {
        for (const x of [HEEL, TOE]) {
          expect(shoe(pose, side, x).y, `${side} shoe, tick ${tick}`).toBeLessThan(0.5);
        }
      }
    }
  });

  it.each(all)('has every hand and foot within reach: %s', (_, move) => {
    for (const { tick, pose } of samples(move)) {
      const { arms, legs } = applyPose(skeleton, pose);
      for (const side of ['near', 'far'] as const) {
        const { x, y, stretch } = pose[`${side}Arm`];
        const { root, end } = arms[side];
        const hand = { x: root.x + x * stretch, y: root.y + y * stretch };
        expect(distance(end, hand), `${side} hand, tick ${tick}`).toBeLessThan(0.1);
        const foot = distance(legs[side].end, pose[`${side}Leg`]);
        expect(foot, `${side} foot, tick ${tick}`).toBeLessThan(0.1);
      }
    }
  });

  it.each(all)('never slides a foot that is flat on the floor: %s', (_, move) => {
    const speed = (move.travel ?? 0) / move.length;
    const list = samples(move);
    for (const [i, { tick, pose }] of list.entries()) {
      const next = list[i + 1];
      if (!next) break;
      for (const side of ['nearLeg', 'farLeg'] as const) {
        const [a, b] = [pose[side], next.pose[side]];
        if (a.y !== 0 || b.y !== 0) continue;
        const slide = b.x - a.x + speed * (next.tick - tick);
        expect(slide, `${side}, tick ${tick}`).toBeCloseTo(0);
      }
    }
  });

  const punches = moveSets.map(({ name, moves }) => [name, moves.punch] as const);
  it.each(punches)('never slides a toe on the floor in a punch: %s', (_, move) => {
    const list = samples(move);
    for (const [i, { tick, pose }] of list.entries()) {
      const next = list[i + 1];
      if (!next) break;
      for (const side of ['near', 'far'] as const) {
        const [a, b] = [shoe(pose, side, TOE), shoe(next.pose, side, TOE)];
        if (Math.min(a.y, b.y) < -0.05) continue;
        expect(Math.abs(b.x - a.x), `${side} toe, tick ${tick}`).toBeLessThan(0.1);
      }
    }
  });

  it.each(all)('always has a toe that stays in place on the floor: %s', (_, move) => {
    // Blending in a straight line moves the toe slightly while the heel turns up.
    const speed = (move.travel ?? 0) / move.length;
    const list = samples(move);
    for (const [i, { tick, pose }] of list.entries()) {
      const next = list[i + 1];
      if (!next) break;
      const slides = (['near', 'far'] as const).map((side) => {
        const a = shoe(pose, side, TOE);
        const b = shoe(next.pose, side, TOE);
        if (Math.min(a.y, b.y) < -0.5) return Number.POSITIVE_INFINITY;
        return Math.abs(b.x - a.x + speed * (next.tick - tick));
      });
      expect(Math.min(...slides), `tick ${tick}`).toBeLessThan(0.1);
    }
  });
});
