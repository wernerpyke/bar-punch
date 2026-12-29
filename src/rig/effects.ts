import { type Matrix, type Point, rotation, transform } from './matrix';
import { type Move, rigid, sampleMove } from './pose';
import { applyPose, legLength, type Rigged, type Skeleton } from './skeleton';

export type EffectKind = 'burst' | 'sweat' | 'spit' | 'tooth' | 'dizzy';

/** Something that a blow sets free. Its path is fixed: it depends only on the tick. */
export interface Effect {
  readonly kind: EffectKind;
  readonly from: 'cheek' | 'belly' | 'mouth' | 'hair';
  /** The tick of the move at which it appears, and for how many ticks it stays. */
  readonly at: number;
  readonly life: number;
  /** Units per tick. The blow comes from the front, so back is negative. */
  readonly speed: Point;
  readonly size: number;
  /** Drawn behind the fighter. */
  readonly behind?: boolean;
}

/** An effect at one tick, relative to the fighter, like a rigged pose. */
export interface Shape {
  readonly kind: EffectKind;
  readonly place: Point;
  readonly angle: number;
  readonly size: number;
  readonly behind: boolean;
}

/** Units per tick, per tick. */
const GRAVITY = 0.12;
const SHRINK = 5;
/** In degrees. A tooth turns once in the air and lands on its side. It bounces without turning. */
const TOOTH_TURN = 360 + 90;

/**
 * A thrown object that bounces on the floor (y = 0), and then lies still. `fallen` goes from 0 to 1
 * until it first touches the floor.
 */
export function flight(start: Point, speed: Point, bounces: number, time: number) {
  let { x, y } = start;
  let { x: across, y: down } = speed;
  let left = time;
  for (let bounce = 0; ; bounce++) {
    const fall = (Math.sqrt(down * down - 2 * GRAVITY * Math.min(y, 0)) - down) / GRAVITY;
    if (left < fall) {
      const place = { x: x + across * left, y: y + down * left + (GRAVITY * left * left) / 2 };
      return { place, fallen: bounce > 0 ? 1 : left / fall, resting: false };
    }
    x += across * fall;
    y = 0;
    if (bounce === bounces) return { place: { x, y }, fallen: 1, resting: true };
    left -= fall;
    down = -(down + GRAVITY * fall) * 0.4;
    across *= 0.5;
  }
}

function origin({ parts }: Rigged, { cheek, neck }: Skeleton, from: Effect['from']): Point {
  switch (from) {
    case 'cheek':
      return transform(parts.head, cheek);
    case 'mouth':
      return transform(parts.head, { x: cheek.x * 0.7, y: -3 });
    case 'hair':
      return transform(parts.head, { x: 0, y: cheek.y * 2 });
    case 'belly':
      return transform(parts.torso, { x: cheek.x * 0.8, y: neck.y / 2 });
  }
}

/** How far the fighter has moved between two ticks of a move, in units. */
const moved = (skeleton: Skeleton, { travel = 0, length }: Move, from: number, to: number) =>
  (((travel * (to - from)) / length) * legLength(skeleton)) / 100;

/** `blow` is where the fist or foot landed, relative to the fighter at the start of the move. */
export function effectsOf(
  skeleton: Skeleton,
  move: Move,
  tick: number,
  blow: Point | null = null,
): readonly Shape[] {
  return (move.effects ?? []).flatMap((effect): Shape[] => {
    const { kind, from, at, life, speed, size, behind: isBehind = false } = effect;
    const age = tick - at;
    if (age < 0 || age >= life) return [];
    if (kind === 'dizzy') return dizzy(skeleton, move, tick, size);
    const rigged = applyPose(skeleton, rigid(sampleMove(move, at)));
    const start = (kind === 'burst' && blow) || origin(rigged, skeleton, from);
    // What has left the body stays behind when the body moves on.
    const behind = moved(skeleton, move, at, tick);
    if (kind === 'burst') {
      const place = { x: start.x - behind, y: start.y };
      return [
        {
          kind,
          place,
          angle: 0,
          behind: isBehind,
          size: size * Math.min(0.7 + age * 0.3, 1.2 - age * 0.1),
        },
      ];
    }
    const { place, fallen, resting } = flight(start, speed, kind === 'tooth' ? 2 : 0, age);
    // Drops are gone when they reach the floor.
    if (resting && kind !== 'tooth') return [];
    const heading = (Math.atan2(speed.y + GRAVITY * age, speed.x) * 180) / Math.PI;
    return [
      {
        kind,
        // A tooth lies on the floor, and not in it.
        place: { x: place.x - behind, y: place.y - (kind === 'tooth' ? size * 0.4 : 0) },
        angle: kind === 'tooth' ? TOOTH_TURN * fallen : heading,
        size: size * Math.min(1, (life - age) / SHRINK),
        behind: isBehind,
      },
    ];
  });
}

/** Three stars that circle over the head of a fighter who is down. */
function dizzy(skeleton: Skeleton, move: Move, tick: number, size: number): Shape[] {
  const { parts } = applyPose(skeleton, rigid(sampleMove(move, tick)));
  const middle = transform(parts.head, { x: 0, y: skeleton.cheek.y });
  return [0, 1, 2].map((star) => {
    const turn = ((tick * 5 + star * 120) * Math.PI) / 180;
    return {
      kind: 'dizzy',
      place: {
        x: middle.x + Math.cos(turn) * 12,
        y: middle.y - skeleton.cheek.x - 8 + Math.sin(turn) * 3.5,
      },
      angle: tick * 3,
      // Smaller at the back of the circle.
      size: size * (1 + Math.sin(turn) * 0.25),
      behind: false,
    };
  });
}

/** The hat goes straight up as the head is knocked from under it, turns once and lands at his feet. */
const HAT_SPEED = { x: 0.22, y: -1.9 };
/** From the joint of the hat to the lowest point of its brim. */
const BRIM = 3;

/** Where a lost hat is. Null while it is still on the head, or if there is none to lose. */
export function lostHat(skeleton: Skeleton, move: Move, tick: number): Matrix | null {
  const { headdress } = skeleton;
  const { losesHat } = move;
  if (!headdress || headdress.hovers || losesHat === undefined || tick < losesHat) return null;
  const { parts } = applyPose(skeleton, rigid(sampleMove(move, losesHat)));
  const { tx, ty, a, b } = parts.headdress;
  const start = { x: tx, y: ty + BRIM };
  const age = tick - losesHat;
  const { place, fallen } = flight(start, HAT_SPEED, 1, age);
  const tilt = (Math.atan2(b, a) * 180) / Math.PI;
  const angle = fallen === 1 ? 0 : tilt + (360 - tilt) * fallen;
  return rotation({ x: place.x, y: place.y - BRIM }, angle);
}
