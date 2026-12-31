import { Container, Graphics, Matrix } from 'pixi.js';
import { FLOOR, HORIZON, project } from '../camera';
import { ROOM, VIEW } from '../fight/room';

/** Depth of the two layers behind the fighters. See `project`. */
const WALL = 0.6;
const COUNTER = 0.8;
/** The floor continues in front of the fighters, down to the bottom of the view. */
const FRONT = (VIEW - HORIZON) / (FLOOR - HORIZON);
const CEILING = 190;
const COUNTER_HEIGHT = 42;

export const CEILING_COLOUR = 0x1f1a15;

type Points = readonly (readonly [x: number, y: number])[];

const poly = (g: Graphics, colour: number, points: Points, alpha = 1): Graphics =>
  g.poly(points.flat()).fill({ color: colour, alpha });

/** A closed shape with straight sides around a point. */
const ring = (x: number, y: number, radius: number, sides: number, turn = 0): Points =>
  Array.from({ length: sides }, (_, i) => {
    const angle = turn + (i * 2 * Math.PI) / sides;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius] as const;
  });

/** Places on a layer. The layer itself moves with the camera. */
const layer = (depth: number) => ({
  x: (x: number) => project(x, 0, depth, 0).x,
  y: (height: number) => project(0, height, depth, 0).y,
});

function bottle(g: Graphics, x: number, y: number, height: number, colour: number, light: number) {
  const top = y - height;
  const neck = y - height * 0.6;
  poly(g, colour, [
    [x - 2.6, y],
    [x - 2.6, neck + 1.5],
    [x - 1, neck - 1],
    [x - 1, top],
    [x + 1, top],
    [x + 1, neck - 1],
    [x + 2.6, neck + 1.5],
    [x + 2.6, y],
  ]);
  poly(g, light, [
    [x - 1.8, y - 1],
    [x - 1.8, neck + 2],
    [x - 0.7, neck + 1],
    [x - 0.9, y - 1],
  ]);
}

function porthole(g: Graphics, x: number, y: number) {
  poly(g, 0x6d5530, ring(x, y, 14, 10));
  poly(g, 0x8a6d3e, ring(x - 0.6, y - 0.8, 12.6, 10));
  poly(g, 0x2c4650, ring(x, y, 10, 10));
  poly(g, 0x8f9c86, ring(x + 3.5, y - 3.5, 2.4, 7));
  poly(g, 0x1d323b, [
    [x - 9.5, y + 2],
    [x - 4, y + 0.5],
    [x + 1, y + 2.5],
    [x + 5, y + 1],
    [x + 9.5, y + 2.5],
    [x + 6, y + 8],
    [x, y + 10],
    [x - 6, y + 8],
  ]);
  for (const [bx, by] of ring(x, y, 12.1, 5, 0.3)) poly(g, 0x4d3b21, ring(bx, by, 0.9, 5));
}

function stuffedFish(g: Graphics, x: number, y: number) {
  poly(g, 0x3c2718, [
    [x - 25, y - 9],
    [x + 24, y - 10],
    [x + 27, y],
    [x + 23, y + 10],
    [x - 24, y + 9],
    [x - 28, y],
  ]);
  poly(g, 0x6f7a62, [
    [x - 21, y + 1],
    [x - 12, y - 6],
    [x + 2, y - 7],
    [x + 14, y - 1.5],
    [x + 22, y - 7],
    [x + 20, y],
    [x + 22, y + 6],
    [x + 13, y + 1.5],
    [x, y + 6],
    [x - 13, y + 5],
  ]);
  poly(g, 0x929779, [
    [x - 19, y + 2],
    [x - 6, y + 1.5],
    [x + 13, y + 1],
    [x, y + 6],
    [x - 13, y + 5],
  ]);
  poly(g, 0x515c49, [
    [x - 7, y - 6.5],
    [x + 1, y - 9.5],
    [x + 6, y - 5],
  ]);
  poly(g, 0xd8cfa6, ring(x - 14.5, y - 1.5, 1.7, 6));
  poly(g, 0x16120f, ring(x - 14.5, y - 1.5, 0.8, 5));
}

function net(g: Graphics, left: number, right: number, top: number) {
  const width = right - left;
  const sag = (t: number, row: number) => top + row * 8 + Math.sin(Math.PI * t) * (5 + row * 3);
  const line = { color: 0x9a8a62, width: 0.6, alpha: 0.75 };
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i <= 8; i++) {
      const x = left + (width * i) / 8;
      const next = left + (width * (i + 1)) / 8;
      if (i < 8 && (row === 0 || row === 4)) {
        g.moveTo(x, sag(i / 8, row)).lineTo(next, sag((i + 1) / 8, row));
      }
      if (row === 4) continue;
      if (i < 8) g.moveTo(x, sag(i / 8, row)).lineTo(next, sag((i + 1) / 8, row + 1));
      if (i > 0) {
        g.moveTo(x, sag(i / 8, row)).lineTo(
          left + (width * (i - 1)) / 8,
          sag((i - 1) / 8, row + 1),
        );
      }
    }
  }
  g.stroke(line);
  for (const t of [0.15, 0.5, 0.85]) {
    poly(g, 0x7c4a2a, ring(left + width * t, sag(t, 4) + 1.5, 2.6, 7));
    poly(g, 0x99643b, ring(left + width * t - 0.5, sag(t, 4) + 0.8, 1.4, 6));
  }
}

const BOTTLES = [
  [0x3f5a3a, 0x5f7d52],
  [0x6b4a22, 0x94703a],
  [0x3d5458, 0x5f7a7c],
  [0x70402c, 0x96604a],
] as const;

function backWall(): Graphics {
  const g = new Graphics();
  const { x, y } = layer(WALL);
  const [left, right] = [x(0), x(ROOM)];
  const [top, bottom] = [y(CEILING), y(0)];
  g.rect(left, top, right - left, bottom - top).fill(0x59593f);
  // Dirty panels, each a little different.
  const width = (right - left) / 12;
  for (let i = 0; i < 12; i++) {
    const from = left + i * width;
    const shade = [0x5e5e43, 0x54553c, 0x5a5b40][i % 3] ?? 0;
    g.rect(from, top, width - 0.6, bottom - top).fill(shade);
    poly(g, 0x4b4d37, [
      [from, top],
      [from + width - 0.6, top],
      [from + width - 0.6, top + 10 + ((i * 7) % 11)],
      [from + width * 0.4, top + 5 + ((i * 5) % 9)],
      [from, top + 9 + ((i * 3) % 8)],
    ]);
  }
  g.rect(left, top, right - left, 4).fill(0x33241a);

  porthole(g, right - 18, 84);
  stuffedFish(g, (left + right) / 2, 32);
  net(g, right - 42, right, top + 4);

  // Two shelves behind the counter.
  for (const [row, shelf] of [71, 95].entries()) {
    const [from, to] = [left + 38, right - 38];
    for (let i = 0; i < 9; i++) {
      if ((i * 3 + row * 2) % 7 === 6) continue;
      const [colour, light] = BOTTLES[(i * 3 + row) % 4] ?? BOTTLES[0];
      bottle(g, from + 5 + i * 7.3, shelf, 13 + ((i * 5 + row * 3) % 5), colour, light);
    }
    g.rect(from - 2, shelf, to - from + 4, 2.4).fill(0x3f2a1b);
    g.rect(from - 2, shelf, to - from + 4, 0.7).fill(0x6a4a2e);
  }
  return g;
}

/** The left wall, as it looks when the camera is at that wall. The right wall is its mirror image. */
function sideWall(door: boolean): Graphics {
  const g = new Graphics();
  const at = (depth: number, height: number) => {
    const { x, y } = project(0, height, depth, 0);
    return [x, y] as const;
  };
  const band = (colour: number, [near, far]: Points[0], [low, high]: Points[0]) =>
    poly(g, colour, [at(far, low), at(far, high), at(near, high), at(near, low)]);
  band(0x484a35, [FRONT, WALL], [0, CEILING]);
  for (let height = 60; height < CEILING; height += 22) {
    band(0x3d3f2d, [FRONT, WALL], [height, height + 1.5]);
  }
  band(0x3c281a, [FRONT, WALL], [0, 48]);
  band(0x5a3f28, [FRONT, WALL], [48, 51]);
  if (door) {
    band(0x2a1c12, [1.12, 0.84], [0, 96]);
    band(0x5b3b23, [1.09, 0.86], [0, 92]);
    band(0x492e1b, [1.055, 0.99], [8, 84]);
    band(0x492e1b, [0.955, 0.89], [8, 84]);
  }
  return g;
}

function floor(): Graphics {
  const g = new Graphics();
  const BOARD = 16;
  const at = (x: number, depth: number) => {
    const { x: px, y } = project(x, 0, depth, 0);
    return [px, y] as const;
  };
  const piece = (colour: number, [from, to]: Points[0], [far, near]: Points[0]) =>
    poly(g, colour, [at(from, far), at(to, far), at(to, near), at(from, near)]);
  piece(0x3a2819, [0, ROOM], [WALL, FRONT]);
  for (let i = 0; i < ROOM / BOARD; i++) {
    const colour = [0x5c412a, 0x553b26, 0x624630, 0x583e28][(i * 3) % 4] ?? 0;
    const [from, to] = [i * BOARD, (i + 1) * BOARD - 0.8];
    // Each board has one joint, at a different place.
    const joint = 0.88 + ((i * 5) % 7) * 0.08;
    piece(colour, [from, to], [WALL, joint]);
    piece(colour, [from, to], [joint + 0.01, FRONT]);
  }
  // Old spilled beer.
  for (const [x, depth, size] of [
    [62, 1.14, 13],
    [171, 1.27, 17],
  ] as const) {
    const [px, py] = at(x, depth);
    const flat = ring(px, py, size, 9, 0.4).map(([a, b]) => [a, py + (b - py) * 0.24] as const);
    poly(g, 0x3f2b1b, flat, 0.7);
  }
  return g;
}

function barrel(g: Graphics, x: number, bottom: number, height: number) {
  const half = height * 0.36;
  const top = bottom - height;
  const middle = (top + bottom) / 2;
  const side = (at: number) => half * (0.82 + 0.18 * (1 - ((at - middle) / (height / 2)) ** 2));
  const slice = (colour: number, from: number, to: number, a = -1, b = 1) =>
    poly(g, colour, [
      [x + a * side(from), from],
      [x + b * side(from), from],
      [x + b * side(middle), Math.min(Math.max(middle, from), to)],
      [x + b * side(to), to],
      [x + a * side(to), to],
      [x + a * side(middle), Math.min(Math.max(middle, from), to)],
    ]);
  slice(0x5e3d24, top, bottom);
  slice(0x744d2e, top, bottom, -0.55, -0.05);
  slice(0x4a2f1c, top, bottom, 0.5, 1);
  for (const at of [0.14, 0.76]) {
    slice(0x35322e, top + height * at, top + height * (at + 0.09));
  }
}

function stool(g: Graphics, x: number, bottom: number, seat: number) {
  for (const [from, to] of [
    [-3, -6],
    [3, 6],
  ] as const) {
    poly(g, 0x2f1f14, [
      [x + from - 1, seat],
      [x + from + 1, seat],
      [x + to + 1, bottom],
      [x + to - 1, bottom],
    ]);
  }
  g.rect(x - 5, (seat + bottom) / 2 + 2, 10, 1.4).fill(0x2f1f14);
  poly(g, 0x68452a, [
    [x - 8, seat - 2.5],
    [x + 8, seat - 2.5],
    [x + 7, seat + 1.5],
    [x - 7, seat + 1.5],
  ]);
  g.rect(x - 8, seat - 2.5, 16, 1).fill(0x855c39);
}

function counter(): Graphics {
  const g = new Graphics();
  const { x, y } = layer(COUNTER);
  const [left, right] = [x(0), x(ROOM)];
  const [top, bottom] = [y(COUNTER_HEIGHT), y(0)];
  g.rect(left, top, right - left, bottom - top).fill(0x54371f);
  const width = (right - left) / 8;
  for (let i = 0; i < 8; i++) {
    const from = left + i * width;
    g.rect(from + 2, top + 7, width - 4, bottom - top - 12).fill(0x482e1a);
    g.rect(from + 2, top + 7, width - 4, 1).fill(0x39240f);
  }
  g.rect(left, bottom - 3, right - left, 3).fill(0x2f1e12);
  g.rect(left, top - 2, right - left, 2.5).fill(0x8a6138);
  g.rect(left, top + 0.5, right - left, 3).fill(0x6a4727);
  // Two mugs, and a bottle that somebody left.
  for (const at of [84, 150]) {
    g.rect(at + 2.5, top - 7, 3, 4).stroke({ color: 0x8f8a72, width: 0.9 });
    g.rect(at - 3, top - 8.5, 6, 6.5).fill(0x9a7434);
    g.rect(at - 3, top - 10, 6, 2.2).fill(0xb9ae8c);
  }
  bottle(g, 117, top - 2, 14, 0x3f5a3a, 0x5f7d52);
  for (const at of [72, 102, 132, 162]) stool(g, at, bottom + 2, y(27));
  barrel(g, left + 14, bottom + 3, 31);
  barrel(g, right - 32, bottom + 1, 28);
  barrel(g, right - 12, bottom + 3, 33);
  return g;
}

/** Where the lantern stands, on the layer of the counter. */
const LANTERN = { x: 56, y: layer(COUNTER).y(COUNTER_HEIGHT) - 2 };

function lantern(): Graphics {
  const g = new Graphics();
  const { x, y } = LANTERN;
  const IRON = 0x2b2622;
  g.poly([x - 5, y - 18, x - 4, y - 25, x + 4, y - 25, x + 5, y - 18], false);
  g.stroke({ color: IRON, width: 1 });
  poly(g, IRON, [
    [x - 2, y - 22],
    [x + 2, y - 22],
    [x + 6.5, y - 17],
    [x - 6.5, y - 17],
  ]);
  poly(g, 0xd98f35, [
    [x - 5, y - 17],
    [x + 5, y - 17],
    [x + 6, y - 3],
    [x - 6, y - 3],
  ]);
  poly(g, 0xffd27a, [
    [x, y - 15],
    [x + 3, y - 8],
    [x + 1.6, y - 4],
    [x - 1.6, y - 4],
    [x - 3, y - 8],
  ]);
  g.rect(x - 0.6, y - 17, 1.2, 14).fill(IRON);
  g.rect(x - 7.5, y - 3, 15, 3).fill(IRON);
  return g;
}

/** Light around the lantern, in flat steps. It is wide, because a fighter can hide the flame. */
function glow(): Graphics {
  const g = new Graphics();
  g.blendMode = 'add';
  for (const [radius, alpha] of [
    [66, 0.1],
    [42, 0.13],
    [21, 0.22],
  ] as const) {
    poly(g, 0xff9a3c, ring(LANTERN.x, LANTERN.y - 10, radius, 9, radius), alpha);
  }
  return g;
}

/** The room behind the fighters. Nothing is drawn in front of them. */
export class BarView {
  readonly container = new Container();
  private readonly wall = backWall();
  private readonly left = sideWall(true);
  private readonly right = sideWall(false);
  private readonly floor = floor();
  private readonly counter = new Container();
  private readonly glow = glow();

  constructor() {
    this.counter.addChild(counter(), this.glow, lantern());
    this.container.addChild(this.wall, this.left, this.right, this.floor, this.counter);
  }

  /** Light goes from 0 to 1. */
  update(camera: number, light: number): void {
    const middle = VIEW / 2;
    this.wall.x = -camera * WALL;
    this.counter.x = -camera * COUNTER;
    // A side wall only becomes wider or narrower, around the middle of the view.
    const leftWidth = (camera + middle) / middle;
    const rightWidth = (ROOM - camera - middle) / middle;
    this.left.setFromMatrix(new Matrix(leftWidth, 0, 0, 1, middle * (1 - leftWidth), 0));
    this.right.setFromMatrix(new Matrix(-rightWidth, 0, 0, 1, middle * (1 + rightWidth), 0));
    // The near part of the floor moves faster than the far part, so the floor leans.
    const lean = camera / (FLOOR - HORIZON);
    this.floor.setFromMatrix(new Matrix(1, 0, -lean, 1, lean * HORIZON, 0));
    this.glow.alpha = 0.45 + 0.55 * light;
  }
}
