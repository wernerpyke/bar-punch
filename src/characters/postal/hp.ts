import type { HpSheet } from '../../fight/fight';

/** A glass cannon: he cannot take many hits. In tenths of a percent. */
export const hp: HpSheet = {
  hitBy: { punch: 150, kick: 200 },
  reward: { normal: 0, advance: 50, retreat: 100 },
  parry: 200,
  block: 50,
};
