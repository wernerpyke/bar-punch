import { expect, it } from 'vitest';
import { LEAD_IN } from '../fight/fight';
import { announcementAt, TEXTS } from './announcer';

it('says "Ready" on the first beat and "Fight!" on the second, and then nothing', () => {
  expect(announcementAt(0)?.text).toBe('Ready');
  expect(announcementAt(0.99)?.text).toBe('Ready');
  expect(announcementAt(1)?.text).toBe('Fight!');
  expect(announcementAt(1.99)?.text).toBe('Fight!');
  expect(announcementAt(2)).toBeNull();
});

it('ends when the fighters can act', () => expect(TEXTS.length).toBe(LEAD_IN));

it.each([0, 1])('comes in, stays and goes out in beat %s', (beat) => {
  expect(announcementAt(beat)?.opacity).toBe(0);
  expect(announcementAt(beat)?.scale).toBeGreaterThan(2);
  expect(announcementAt(beat + 0.5)).toMatchObject({ scale: 1, opacity: 1 });
  expect(announcementAt(beat + 0.99)?.opacity).toBeLessThan(0.1);
});
