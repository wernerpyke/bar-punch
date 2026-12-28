import { Container, Matrix as PixiMatrix, Sprite } from 'pixi.js';
import { type Matrix, multiply } from '../rig/matrix';
import type { PartId, Pose } from '../rig/pose';
import type { Rigged } from '../rig/skeleton';
import type { CharacterImages, PartImage } from './art';

/** Darkens the limbs on the far side of the body. */
const FAR_TINT = 0xd2c6cc;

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
  private readonly images: CharacterImages;

  constructor(images: CharacterImages) {
    this.images = images;
    this.container.sortableChildren = true;
  }

  update(pose: Pose, rigged: Rigged, place: Matrix): void {
    let depth = 0;
    for (const group of rigged.order) {
      for (const layer of ['outline', 'fill'] as const) {
        for (const id of group) {
          // The face is inside the head, so it needs no outline.
          if (layer === 'outline' && id === 'face') continue;
          const image = imageOf(this.images, id, pose);
          if (!image) continue;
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
