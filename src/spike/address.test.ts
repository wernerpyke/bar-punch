import { expect, it } from 'vitest';
import { checkKeys, chosenIndex, chosenNumber, keyOf } from './address';

const address = (text: string) => new URLSearchParams(text);
const NAMES = ['Nothing', 'Advance punch', '1/2'];

it('uses the first word of a label', () => {
  expect(keyOf('Left Character')).toBe('left');
});

it('finds an option by name, in small or large letters', () => {
  expect(chosenIndex(address('repeat=advance-punch'), 'Repeat', NAMES)).toBe(1);
  expect(chosenIndex(address('repeat=Advance punch'), 'Repeat', NAMES)).toBe(1);
  expect(chosenIndex(address('repeat=1/2'), 'Repeat', NAMES)).toBe(2);
  expect(chosenIndex(address(''), 'Repeat', NAMES)).toBeNull();
});

it('reads a number', () => {
  expect(chosenNumber(address('tempo=150'), 'Tempo', 90, 200)).toBe(150);
  expect(chosenNumber(address(''), 'Tempo', 90, 200)).toBeNull();
});

it('explains a mistake', () => {
  expect(() => chosenIndex(address('repeat=slap'), 'Repeat', NAMES)).toThrow('use nothing, adv');
  for (const wrong of ['999', '1', 'fast', '']) {
    expect(() => chosenNumber(address(`tempo=${wrong}`), 'Tempo', 90, 200)).toThrow('90 to 200');
  }
  expect(() => chosenNumber(address('tick='), 'Tick', 0, 99)).toThrow('0 to 99');
  expect(() => checkKeys(address('panel&repat=punch'), ['Panel', 'Repeat'])).toThrow('"repat"');
  expect(() => checkKeys(address('panel&repeat=punch'), ['Panel', 'Repeat'])).not.toThrow();
});
