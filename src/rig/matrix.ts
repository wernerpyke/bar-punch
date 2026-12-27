/** Screen space: x to the right, y down. Angles are in degrees, clockwise. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Maps (x, y) to (a*x + c*y + tx, b*x + d*y + ty), as PixiJS does. */
export interface Matrix {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly tx: number;
  readonly ty: number;
}

export const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** The unit vector at an angle. 0 points right, 90 points down. */
export function direction(degrees: number): Point {
  return { x: Math.cos(radians(degrees)), y: Math.sin(radians(degrees)) };
}

/** A matrix from its two axes. Axes that are not at right angles give skew. */
export function fromAxes(origin: Point, xAxis: Point, yAxis: Point): Matrix {
  return { a: xAxis.x, b: xAxis.y, c: yAxis.x, d: yAxis.y, tx: origin.x, ty: origin.y };
}

export function rotation(origin: Point, degrees: number): Matrix {
  return fromAxes(origin, direction(degrees), direction(degrees + 90));
}

/** The matrix that applies `inner` first, then `outer`. */
export function multiply(outer: Matrix, inner: Matrix): Matrix {
  const { a, b, c, d } = outer;
  const origin = transform(outer, { x: inner.tx, y: inner.ty });
  return {
    a: a * inner.a + c * inner.b,
    b: b * inner.a + d * inner.b,
    c: a * inner.c + c * inner.d,
    d: b * inner.c + d * inner.d,
    tx: origin.x,
    ty: origin.y,
  };
}

export function transform(m: Matrix, p: Point): Point {
  return { x: m.a * p.x + m.c * p.y + m.tx, y: m.b * p.x + m.d * p.y + m.ty };
}

export function add(p: Point, q: Point): Point {
  return { x: p.x + q.x, y: p.y + q.y };
}

export function distance(p: Point, q: Point): number {
  return Math.hypot(q.x - p.x, q.y - p.y);
}
