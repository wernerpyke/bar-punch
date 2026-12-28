import {
  Container,
  Graphics,
  MeshPlane,
  Matrix as PixiMatrix,
  Sprite,
  type Texture,
} from 'pixi.js';
import type { Shape } from '../rig/effects';
import { type Matrix, multiply, type Point, transform } from '../rig/matrix';
import type { PartId, Pose } from '../rig/pose';
import type { Rigged } from '../rig/skeleton';
import type { Smear } from '../rig/smear';
import { type CharacterImages, OUTLINE_COLOUR, type PartImage } from './art';
import { drawEffects } from './effects';

const HAT: readonly PartId[] = ['headdress'];

/** Darkens the limbs on the far side of the body. */
const FAR_TINT = 0xd2c6cc;

/** Points of the mesh along each side. */
const GRID = 10;

/** One image that can change its shape. Its points are in units, with the joint at the origin. */
class BendyImage {
  readonly mesh: MeshPlane;

  constructor(texture: Texture) {
    this.mesh = new MeshPlane({ texture, verticesX: GRID, verticesY: GRID });
    this.mesh.autoResize = false;
  }

  update(texture: Texture, { anchor, pixel }: PartImage, bend: (p: Point) => Point): void {
    if (this.mesh.texture !== texture) this.mesh.texture = texture;
    const buffer = this.mesh.geometry.getBuffer('aPosition');
    const { data } = buffer;
    const [width, height] = [texture.width * pixel, texture.height * pixel];
    for (let i = 0; i < GRID * GRID; i++) {
      const { x, y } = bend({
        x: ((i % GRID) / (GRID - 1) - anchor.x) * width,
        y: (Math.floor(i / GRID) / (GRID - 1) - anchor.y) * height,
      });
      data[i * 2] = x;
      data[i * 2 + 1] = y;
    }
    buffer.update();
  }
}

/** The trace of a fist: along its path from 0 to 1, and across it from -0.5 to 0.5. */
const SMEAR = [
  [0, -0.3],
  [0.5, -0.45],
  [1, -0.5],
  [1, 0.5],
  [0.45, 0.45],
  [0.1, 0.42],
  [0.3, 0.2],
  [-0.12, 0.1],
  [0.22, -0.08],
] as const;
const STREAKS = [
  [
    [0.2, -0.26],
    [0.7, -0.32],
    [0.35, -0.16],
  ],
  [
    [0.35, 0.36],
    [0.9, 0.24],
    [0.5, 0.18],
  ],
] as const;

/** Everything that is not a part of the body. */
export interface Extras {
  readonly smear: Smear | null;
  readonly effects: readonly Shape[];
  /** The place of a hat that has left the head. */
  readonly hat: Matrix | null;
}
const NOTHING: Extras = { smear: null, effects: [], hat: null };

interface PartSprites {
  readonly fill: Sprite;
  readonly outline: Sprite;
}

function imageOf(images: CharacterImages, id: PartId, pose: Pose): PartImage | undefined {
  switch (id) {
    case 'face':
      return images.faces[pose.face];
    case 'nearHand':
      return images.hands[pose.nearArm.shape];
    case 'farHand':
      return images.hands[pose.farArm.shape];
    case 'nearUpperArm':
    case 'farUpperArm':
      return images.upperArm;
    case 'nearForearm':
    case 'farForearm':
      return images.forearm;
    case 'nearThigh':
    case 'farThigh':
      return images.thigh;
    case 'nearShin':
    case 'farShin':
      return images.shin;
    default:
      return images[id];
  }
}

/** Draws one fighter. In each group of parts, all outlines are behind all fills. */
export class FighterView {
  readonly container = new Container();
  private readonly sprites = new Map<PartId, PartSprites>();
  private readonly bendy = new Map<string, BendyImage>();
  private readonly trace = new Graphics();
  private readonly bursts = new Graphics();
  private readonly effects = new Graphics();
  private readonly images: CharacterImages;

  constructor(images: CharacterImages) {
    this.images = images;
    this.container.sortableChildren = true;
    this.container.addChild(this.trace, this.bursts, this.effects);
  }

  update(pose: Pose, rigged: Rigged, place: Matrix, extras = NOTHING): void {
    const { smear, effects, hat } = extras;
    // A lost hat is in front of everything, with its own outline.
    const order = hat
      ? [...rigged.order.map((group) => group.filter((id) => id !== 'headdress')), HAT]
      : rigged.order;
    let depth = 0;
    this.trace.clear();
    for (const group of order) {
      if (smear && group.includes(smear.limb === 'fist' ? 'nearHand' : 'nearShin')) {
        this.drawSmear(smear, place);
        this.trace.zIndex = depth++;
      }
      for (const layer of ['outline', 'fill'] as const) {
        for (const id of group) {
          // The face is inside the head, so it needs no outline.
          if (layer === 'outline' && id === 'face') continue;
          const image = imageOf(this.images, id, pose);
          if (!image) continue;
          const lost = id === 'headdress' ? hat : null;
          const bend = lost ? (p: Point) => p : rigged.bends[id];
          if (bend) {
            const { mesh } = this.bend(id, layer, image, bend);
            const m = multiply(place, lost ?? rigged.parts[id]);
            mesh.setFromMatrix(new PixiMatrix(m.a, m.b, m.c, m.d, m.tx, m.ty));
            mesh.zIndex = depth++;
            continue;
          }
          const sprite = this.spritesOf(id)[layer];
          sprite.texture = image[layer];
          sprite.anchor.copyFrom(image.anchor);
          const pixel = { a: image.pixel, b: 0, c: 0, d: image.pixel, tx: 0, ty: 0 };
          const m = multiply(multiply(place, rigged.parts[id]), pixel);
          sprite.setFromMatrix(new PixiMatrix(m.a, m.b, m.c, m.d, m.tx, m.ty));
          sprite.zIndex = depth++;
        }
      }
    }
    this.effects.clear();
    this.effects.zIndex = depth;
    drawEffects(
      this.effects,
      effects.filter(({ behind }) => !behind),
      place,
    );
    this.bursts.clear();
    this.bursts.zIndex = -1;
    drawEffects(
      this.bursts,
      effects.filter(({ behind }) => behind),
      place,
    );
  }

  private bend(
    id: PartId,
    layer: 'fill' | 'outline',
    image: PartImage,
    shape: (p: Point) => Point,
  ): BendyImage {
    const key = `${id} ${layer}`;
    let bendy = this.bendy.get(key);
    if (!bendy) {
      bendy = new BendyImage(image[layer]);
      this.container.addChild(bendy.mesh);
      this.bendy.set(key, bendy);
    }
    bendy.update(image[layer], image, shape);
    return bendy;
  }

  private drawSmear({ limb, tail, head, width }: Smear, place: Matrix): void {
    const [light, dark] = this.images.smear[limb];
    const along = { x: head.x - tail.x, y: head.y - tail.y };
    const length = Math.hypot(along.x, along.y) || 1;
    const across = { x: (-along.y / length) * width, y: (along.x / length) * width };
    const at = ([s, t]: readonly [number, number]) =>
      transform(place, {
        x: tail.x + along.x * s + across.x * t,
        y: tail.y + along.y * s + across.y * t,
      });
    const shape = SMEAR.map(at);
    this.trace.poly(shape).stroke({ color: OUTLINE_COLOUR, width: 2.2, join: 'round' });
    this.trace.poly(shape).fill(light);
    for (const streak of STREAKS) this.trace.poly(streak.map(at)).fill(dark);
  }

  private spritesOf(id: PartId): PartSprites {
    let sprites = this.sprites.get(id);
    if (!sprites) {
      sprites = { fill: new Sprite(), outline: new Sprite() };
      if (id.startsWith('far')) sprites.fill.tint = FAR_TINT;
      this.container.addChild(sprites.outline, sprites.fill);
      this.sprites.set(id, sprites);
    }
    return sprites;
  }
}
