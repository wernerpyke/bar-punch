import { Graphics } from 'pixi.js';
import { FLOOR } from '../camera';
import type { Box } from '../fight/boxes';

/** One box to draw. `facing` is 1 for the left fighter. */
export interface ShownBox {
  readonly kind: 'body' | 'legs' | 'hit' | 'push';
  /** The feet of the fighter, in units from the left wall. */
  readonly x: number;
  readonly facing: 1 | -1;
  readonly box: Box;
}

const COLOURS = { body: 0x4fa3ff, legs: 0x9fd0ff, hit: 0xff3b30, push: 0xffd36b } as const;

/** The boxes of the fight rules, for `?boxes`. */
export class BoxView {
  readonly graphics = new Graphics();

  draw(boxes: readonly ShownBox[]): void {
    this.graphics.clear();
    for (const { kind, x, facing, box } of boxes) {
      const [a, b] = [x + (facing * box.back) / 10, x + (facing * box.front) / 10];
      this.graphics
        .rect(Math.min(a, b), FLOOR - box.top / 10, Math.abs(b - a), (box.top - box.bottom) / 10)
        .fill({ color: COLOURS[kind], alpha: kind === 'push' ? 0 : 0.25 })
        .stroke({ color: COLOURS[kind], width: 0.6 });
    }
  }
}
