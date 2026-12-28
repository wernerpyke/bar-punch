import { describe, expect, it } from 'vitest';
import { kick } from '../characters/donnie/moves';
import { poses } from '../characters/donnie/poses';
import { skeleton } from '../characters/donnie/skeleton';
import { BeatClock } from '../clock';
import { moveSets } from '../spike/move-sets';
import { transform } from './matrix';
import { type Intent, MovePlayer } from './move-player';
import { sampleMove } from './pose';
import { applyPose } from './skeleton';

const STILL: Intent = { direction: 0, attack: null };
const FORWARD: Intent = { direction: 1, attack: null };
const KICK: Intent = { direction: 0, attack: 'kick' };

function game(bpm = 120) {
  const clock = new BeatClock(bpm);
  const player = new MovePlayer(moveSets[0].moves, clock);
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
    expect(player.pose).not.toEqual(poses.kickHit);
    run(1);
    expect(player.pose).toEqual(poses.kickHit);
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
    run(40, FORWARD);
    const before = player.pose;
    run(1);
    expect(player.move).toBe('idle');
    expect(Math.abs(before.lean)).toBeGreaterThan(2);
    expect(Math.abs(player.pose.lean - before.lean)).toBeLessThan(Math.abs(before.lean) / 2);
  });

  it('walks the same distance in a beat at every tempo', () => {
    expect(game(120).run(60, FORWARD)).toBeCloseTo(24);
    expect(game(180).run(40, FORWARD)).toBeCloseTo(24);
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

describe("Donnie's kick", () => {
  const ticks = Array.from({ length: kick.length + 1 }, (_, tick) => tick);

  it('stands still on the far foot', () => {
    for (const tick of ticks) {
      expect(sampleMove(kick, tick).farLeg, `tick ${tick}`).toMatchObject({ x: 12, y: 0 });
    }
  });

  it('keeps both shoes above the floor', () => {
    for (const tick of ticks) {
      const { parts } = applyPose(skeleton, sampleMove(kick, tick));
      for (const id of ['nearShin', 'farShin'] as const) {
        for (const x of [-6.6, 9.9]) {
          const { y } = transform(parts[id], { x, y: skeleton.shin });
          expect(y, `${id}, tick ${tick}`).toBeLessThan(0.5);
        }
      }
    }
  });
});
