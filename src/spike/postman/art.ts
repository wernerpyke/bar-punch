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
  hands: { fist: part('fist'), palm: part('palm') },
  faces: {
    neutral: part('face-neutral'),
    attacking: part('face-attacking'),
    hurt: part('face-hurt'),
    knockedOut: part('face-knocked-out'),
  },
};
