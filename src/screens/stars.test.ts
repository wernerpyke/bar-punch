import { expect, it } from 'vitest';
import { starsFor } from './stars';

it('gives three stars for perfect, two for good and none for a miss', () => {
  expect([starsFor('perfect'), starsFor('good'), starsFor('miss')]).toEqual([3, 2, 0]);
  expect(starsFor(undefined)).toBe(0);
});
