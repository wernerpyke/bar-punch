import { Texture } from 'pixi.js';
import type { Face, HandShape } from '../rig/pose';

/** The SVG text of every part. */
export interface CharacterArt extends Record<BodyPart, string> {
  /** Each character can have up to two decorations. The skeleton says where they go. */
  readonly ornament?: string;
  readonly headdress?: string;
  readonly hands: Readonly<Record<HandShape, string>>;
  readonly faces: Readonly<Record<Face, string>>;
  /** Light and dark colours of the trace behind a fast fist or foot. */
  readonly smear: SmearColours;
}

export type SmearColours = Readonly<
  Record<'fist' | 'foot', readonly [light: string, dark: string]>
>;

export type BodyPart = 'head' | 'torso' | 'hips' | 'upperArm' | 'forearm' | 'thigh' | 'shin';

/** Finds the SVG files of a character by name. */
export function partReader(files: Readonly<Record<string, string>>): (name: string) => string {
  return (name) => {
    const svg = files[`./parts/${name}.svg`];
    if (!svg) throw new Error(`Missing part: ${name}.svg`);
    return svg;
  };
}

/** The SVG files use ten points for each unit of the room. */
const SVG_PER_UNIT = 10;
const OUTLINE_WIDTH = 1.1 * SVG_PER_UNIT;
export const OUTLINE_COLOUR = '#0b0a10';
/** Empty space around each part, for the outline and smooth edges. */
const MARGIN = OUTLINE_WIDTH + 4;

/** One part as images. */
export interface PartImage {
  readonly fill: Texture;
  /** The same shape, larger by the width of the outline. */
  readonly outline: Texture;
  /** The joint, as a fraction of the image. */
  readonly anchor: { readonly x: number; readonly y: number };
  /** Size of one image pixel, in units. */
  readonly pixel: number;
}

export interface CharacterImages extends Record<BodyPart, PartImage> {
  readonly ornament?: PartImage;
  readonly headdress?: PartImage;
  readonly hands: Readonly<Record<HandShape, PartImage>>;
  readonly faces: Readonly<Record<Face, PartImage>>;
  readonly smear: SmearColours;
}

async function draw(svg: string, width: number, height: number): Promise<Texture> {
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  context.drawImage(image, 0, 0, width, height);
  return Texture.from(canvas);
}

async function loadPart(
  source: string,
  pixelsPerUnit: number,
  colours: Readonly<Record<string, string>>,
): Promise<PartImage> {
  const match = source.match(/<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/);
  const [x, y, w, h] = (match?.[1] ?? '').split(' ').map(Number);
  const shapes = match?.[2]?.replace(/#[0-9a-f]{6}/g, (colour) => colours[colour] ?? colour);
  if (x === undefined || y === undefined || !w || !h || !shapes) throw new Error('Bad part SVG');

  const scale = pixelsPerUnit / SVG_PER_UNIT;
  const width = Math.ceil((w + 2 * MARGIN) * scale);
  const height = Math.ceil((h + 2 * MARGIN) * scale);
  // The view box follows the rounded pixel size, so that the scale is exact.
  const box = `${x - MARGIN} ${y - MARGIN} ${width / scale} ${height / scale}`;
  const wrap = (group: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${width}" height="${height}">` +
    `<g ${group}>${shapes}</g></svg>`;
  const stroke = `stroke="${OUTLINE_COLOUR}" stroke-width="${2 * OUTLINE_WIDTH}" stroke-linejoin="round"`;

  const [fill, outline] = await Promise.all([
    draw(wrap(''), width, height),
    draw(wrap(stroke), width, height),
  ]);
  return {
    fill,
    outline,
    anchor: { x: ((MARGIN - x) * scale) / width, y: ((MARGIN - y) * scale) / height },
    pixel: 1 / pixelsPerUnit,
  };
}

/** Makes the images of a character, at the size at which they appear on this screen. */
export async function loadCharacter(
  art: CharacterArt,
  pixelsPerUnit: number,
  colours: Readonly<Record<string, string>> = {},
): Promise<CharacterImages> {
  const loadAll = async <K extends string>(sources: Readonly<Record<K, string>>) => {
    const entries = Object.entries<string>(sources).map(
      async ([name, svg]) => [name, await loadPart(svg, pixelsPerUnit, colours)] as const,
    );
    return Object.fromEntries(await Promise.all(entries)) as Record<K, PartImage>;
  };
  const { hands, faces, ornament, headdress, smear, ...body } = art;
  const recolour = ([light, dark]: readonly [string, string]) =>
    [colours[light] ?? light, colours[dark] ?? dark] as const;
  const [bodyImages, handImages, faceImages, ornamentImage, headdressImage] = await Promise.all([
    loadAll<BodyPart>(body),
    loadAll(hands),
    loadAll(faces),
    ornament ? loadAll({ ornament }) : {},
    headdress ? loadAll({ headdress }) : {},
  ]);
  return {
    ...bodyImages,
    ...ornamentImage,
    ...headdressImage,
    hands: handImages,
    faces: faceImages,
    smear: { fist: recolour(smear.fist), foot: recolour(smear.foot) },
  };
}
