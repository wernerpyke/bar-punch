import { type CharacterArt, partReader } from '../../render/art';

const part = partReader(
  import.meta.glob<string>('./parts/*.svg', { query: '?raw', import: 'default', eager: true }),
);

/** A postman with a shoulder bag and a cap. */
export const art: CharacterArt = {
  head: part('head'),
  torso: part('torso'),
  ornament: part('bag'),
  headdress: part('cap'),
  hips: part('hips'),
  upperArm: part('upper-arm'),
  forearm: part('forearm'),
  thigh: part('thigh'),
  shin: part('shin'),
  smear: { fist: ['#e8b48c', '#c98a66'], foot: ['#2a69a8', '#1c4b7d'] },
  hands: { fist: part('fist'), palm: part('palm') },
  faces: {
    neutral: part('face-neutral'),
    attacking: part('face-attacking'),
    hurt: part('face-hurt'),
    knockedOut: part('face-knocked-out'),
  },
};

/** A dark green uniform for the right side. Keys are the colours in the files. */
export const opponentColours: Readonly<Record<string, string>> = {
  // Shirt
  '#62a3e6': '#3d7a4c',
  '#437fc4': '#2a5a38',
  '#8dc0f2': '#5c9a69',
  // Trousers
  '#2a69a8': '#23513a',
  '#1c4b7d': '#173827',
  // Cap
  '#1f6fb8': '#245c3a',
  '#154d85': '#163f27',
  '#3f92da': '#3b7d53',
  // Bag and its strap
  '#122848': '#0f2618',
  '#1b3a68': '#173a26',
  '#2a5290': '#2c6644',
};
