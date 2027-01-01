import type { HpSheet } from '../../fight/fight';

/** A tank: he can take many hits. In tenths of a percent. */
export const hp: HpSheet = {
  hitBy: { punch: 100, kick: 150 },
  reward: { normal: 0, advance: 50, retreat: 100 },
  parry: 200,
  block: 50,
};
