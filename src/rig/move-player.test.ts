import { describe, expect, it } from 'vitest';
import { fighters } from '../characters/fighters';
import { BeatClock } from '../clock';
import { contactPoint } from './contact';
import { RELAXED } from './elastic';
import { distance, transform } from './matrix';
import { type Intent, MovePlayer } from './move-player';
import { type Move, type Pose, rigid, sampleMove } from './pose';
import {
  applyPose,
  armLength,
  legLength,
  type Skeleton,
  soleTarget,
  wristTarget,
} from './skeleton';
import { smearOf } from './smear';

const STILL: Intent = { direction: 0, attack: null };
const FORWARD: Intent = { direction: 1, attack: null };
const KICK: Intent = { direction: 0, attack: 'kick' };

const { moves } = fighters[0];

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
    expect(distance(before, target)).toBeGreaterThan(20);
    expect(distance(before, player.pose.nearArm)).toBeLessThan(distance(before, target) / 2);
  });

  it.each([
    [0, 'punch', 'punch'],
    [1, 'punch', 'advancePunch'],
    [-1, 'punch', 'retreatPunch'],
    [0, 'kick', 'kick'],
    [1, 'kick', 'advanceKick'],
    [-1, 'kick', 'retreatKick'],
  ] as const)('direction %s with %s gives %s', (direction, attack, name) => {
    for (const held of [0, 10]) {
      const { player, run } = game();
      run(held, { direction, attack: null });
      run(1, { direction, attack });
      expect(player.move, `held for ${held} ticks`).toBe(name);
    }
  });

  it.each(['punch', 'kick'] as const)(
    'moves the full step, without a jump at the end: %s',
    (attack) => {
      for (const direction of [1, -1] as const) {
        const { player, run } = game();
        run(1, { direction, attack });
        const move = moves[player.move];
        const far = () => player.pose.farLeg.x;
        let place = run(move.length - 1);
        const before = place + far();
        place += run(1);
        expect(player.move).toBe('idle');
        expect(place).toBeCloseTo(move.travel ?? 0);
        expect(place + far()).toBeCloseTo(before, 0);
      }
    },
  );

  it('shows a blow at once, also in the middle of an attack', () => {
    const { clock, player, run } = game();
    run(1, KICK);
    run(5);
    clock.advance();
    player.step(STILL, 'hitBody');
    expect(player.pose).toEqual(sampleMove(moves.hitBody, 0));
  });

  it('stays down after a knockout, whatever he is asked to do', () => {
    const { clock, player, run } = game();
    clock.advance();
    player.step(STILL, 'knockoutHead');
    run(200, KICK);
    expect(player.move).toBe('knockoutHead');
    player.reset();
    run(1);
    expect(player.move).toBe('idle');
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

const all = fighters.flatMap(({ name, moves, skeleton }) =>
  Object.entries<Move>(moves).map(([move, data]) => [`${name}, ${move}`, data, skeleton] as const),
);

/** Every half tick of a move. */
const samples = (move: Move) =>
  Array.from({ length: move.length * 2 + 1 }, (_, i) => ({
    tick: i / 2,
    pose: sampleMove(move, i / 2),
  }));

/** A knockout throws him off the floor just after the hit. */
const flying = (move: Move, tick: number) => move.stays === true && tick > 5;

const shoe = (skeleton: Skeleton, pose: Pose, side: 'near' | 'far', end: 'heel' | 'toe') =>
  transform(applyPose(skeleton, pose).parts[`${side}Shin`], {
    x: skeleton.shoe[end],
    y: skeleton.shin,
  });

const attacks = all.filter(([, move]) => move.contact);
const shaped = all.filter(([, move]) => move.elastic);
const LIMBS = { fist: 'nearHand', foot: 'nearShin', palm: 'farHand' } as const;

describe('cartoon deformation', () => {
  it('is in every attack and every blow', () => {
    // Six attacks, a block, two hits and two knockouts.
    expect(shaped).toHaveLength(fighters.length * 11);
  });

  it.each(shaped)('starts from and returns to the normal shape: %s', (_, move) => {
    const { contact, elastic = [[0, {}]] } = move;
    if (contact) expect(sampleMove(move, 0).elastic).toEqual(RELAXED);
    expect(sampleMove(move, elastic[elastic.length - 1]?.[0] ?? 0).elastic).toEqual(RELAXED);
    if (!move.stays) expect(sampleMove(move, move.length).elastic).toEqual(RELAXED);
  });

  it.each(attacks)('never shows the full reach before the hit: %s', (_, move, skeleton) => {
    const { contact } = move;
    if (!contact) throw new Error('No contact');
    const part = LIMBS[contact.limb];
    const reach = (tick: number) => {
      const { x } = transform(applyPose(skeleton, sampleMove(move, tick)).parts[part], {
        x: 0,
        y: contact.limb === 'foot' ? skeleton.shin : skeleton.hand,
      });
      return x + (((move.travel ?? 0) * tick) / move.length) * (legLength(skeleton) / 100);
    };
    for (let tick = 0; tick < contact.tick; tick += 0.5) {
      expect(reach(tick), `tick ${tick}`).toBeLessThan(reach(contact.tick) - 2);
    }
  });

  it.each(attacks)('never moves the contact point: %s', (_, { elastic, ...move }, skeleton) => {
    const { contact } = move;
    if (!contact) throw new Error('No contact');
    const plain = contactPoint(skeleton, move, contact);
    expect(contactPoint(skeleton, elastic ? { ...move, elastic } : move, contact)).toEqual(plain);
  });

  it.each(attacks)('draws a smear only just before the hit: %s', (_, move, skeleton) => {
    const { contact, smear } = move;
    const drawn = samples(move).flatMap(({ tick }) =>
      smearOf(skeleton, move, tick) ? [tick] : [],
    );
    if (!contact || !smear) return expect(drawn).toEqual([]);
    expect(drawn[0]).toBe(smear[1]);
    // Long enough to show behind the limb.
    const trace = smearOf(skeleton, move, smear[1]);
    const limb = contact.limb === 'fist' ? 2 * armLength(skeleton) : 0.9 * legLength(skeleton);
    expect(trace && distance(trace.tail, trace.head)).toBeGreaterThan(limb);
    expect(drawn.at(-1)).toBe(contact.tick - 0.5);
  });
});

describe('every move', () => {
  it('has a contact for the six attacks and the parry', () => {
    expect(attacks).toHaveLength(fighters.length * 7);
  });

  it.each(all)('keeps both shoes above the floor: %s', (_, move, skeleton) => {
    for (const { tick, pose } of samples(move)) {
      for (const side of ['near', 'far'] as const) {
        for (const end of ['heel', 'toe'] as const) {
          expect(shoe(skeleton, pose, side, end).y, `${side} shoe, tick ${tick}`).toBeLessThan(0.5);
        }
      }
    }
  });

  it.each(all)('has every hand and foot within reach: %s', (_, move, skeleton) => {
    for (const { tick, pose } of samples(move)) {
      if (flying(move, tick)) continue;
      const { arms, legs } = applyPose(skeleton, rigid(pose));
      for (const side of ['near', 'far'] as const) {
        const arm = pose[`${side}Arm`];
        const { root, end } = arms[side];
        const hand = wristTarget(skeleton, root, arm, arm.stretch);
        expect(distance(end, hand), `${side} hand, tick ${tick}`).toBeLessThan(0.1);
        const foot = distance(legs[side].end, soleTarget(skeleton, side, pose[`${side}Leg`]));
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

  const punches = fighters.map(
    ({ name, moves, skeleton }) => [name, moves.punch, skeleton] as const,
  );
  it.each(punches)('never slides a toe on the floor in a punch: %s', (_, move, skeleton) => {
    const list = samples(move);
    for (const [i, { tick, pose }] of list.entries()) {
      const next = list[i + 1];
      if (!next) break;
      for (const side of ['near', 'far'] as const) {
        const [a, b] = [shoe(skeleton, pose, side, 'toe'), shoe(skeleton, next.pose, side, 'toe')];
        if (Math.min(a.y, b.y) < -0.05) continue;
        expect(Math.abs(b.x - a.x), `${side} toe, tick ${tick}`).toBeLessThan(0.1);
      }
    }
  });

  it.each(all)(
    'never flattens a shin, because an ankle cannot bend that far: %s',
    (_, move, skeleton) => {
      for (const { tick, pose } of samples(move)) {
        const { parts } = applyPose(skeleton, pose);
        for (const id of ['nearShin', 'farShin'] as const) {
          const { a, b, c, d } = parts[id];
          const sine = Math.abs(a * d - b * c) / (Math.hypot(a, b) * Math.hypot(c, d));
          expect(sine, `${id}, tick ${tick}`).toBeGreaterThan(0.5);
        }
      }
    },
  );

  it.each(all)(
    'always has a toe or heel that stays in place on the floor: %s',
    (_, move, skeleton) => {
      // Blending in a straight line moves the toe slightly while the heel turns up.
      const speed = ((move.travel ?? 0) * legLength(skeleton)) / 100 / move.length;
      const list = samples(move);
      for (const [i, { tick, pose }] of list.entries()) {
        const next = list[i + 1];
        if (!next || flying(move, next.tick)) break;
        const ends = [
          ['near', 'toe'],
          ['near', 'heel'],
          ['far', 'toe'],
          ['far', 'heel'],
        ] as const;
        const slides = ends.map(([side, end]) => {
          const a = shoe(skeleton, pose, side, end);
          const b = shoe(skeleton, next.pose, side, end);
          if (Math.min(a.y, b.y) < -0.5) return Number.POSITIVE_INFINITY;
          return Math.abs(b.x - a.x + speed * (next.tick - tick));
        });
        expect(Math.min(...slides), `tick ${tick}`).toBeLessThan(0.1);
      }
    },
  );
});
