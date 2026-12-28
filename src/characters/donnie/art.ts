import { type CharacterArt, partReader } from '../../render/art';

const part = partReader(
  import.meta.glob<string>('./parts/*.svg', { query: '?raw', import: 'default', eager: true }),
);

/** The origin of every SVG file is the joint of that part. Limbs point down. */
export const art: CharacterArt = {
  head: part('head'),
  torso: part('torso'),
  ornament: part('tie'),
  hips: part('hips'),
  upperArm: part('upper-arm'),
  forearm: part('forearm'),
  thigh: part('thigh'),
  shin: part('shin'),
  smear: { fist: ['#f3cf9e', '#dca27a'], foot: ['#f2f1f5', '#c6c5d4'] },
  hands: { fist: part('fist'), palm: part('palm') },
  faces: {
    neutral: part('face-neutral'),
    attacking: part('face-attacking'),
    hurt: part('face-hurt'),
    knockedOut: part('face-knocked-out'),
  },
};

/** Colours of the opponent: a red shirt and brown trousers. Keys are the colours in the files. */
export const opponentColours: Readonly<Record<string, string>> = {
  // Shirt
  '#262b52': '#a3302a',
  '#181b36': '#751f22',
  '#353c6c': '#c1463a',
  '#1e2244': '#8a2626',
  '#4a528a': '#d9675a',
  // Trousers
  '#f2f1f5': '#8a6240',
  '#c6c5d4': '#64452e',
  // Shoes
  '#a7a6ba': '#3f3029',
  '#d9d8e3': '#5a463b',
};
