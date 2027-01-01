import { expect, it } from 'vitest';
import { FIGHT_SETTINGS, fromAddress, GROUPS, rulesOf, toAddress } from './settings';

const open = (text: string) => fromAddress(new URLSearchParams(text));
const again = (text: string) => {
  const { settings, tools } = open(text);
  return toAddress(settings, tools);
};

it('has start values for an empty address', () => {
  expect(open('').settings).toMatchObject({ left: 'paycheck', right: 'postal', tempo: 100 });
  expect(open('').tools).toMatchObject({ tick: null, repeat: 'nothing', measure: 'off' });
});

it('reads settings, in small or large letters', () => {
  expect(open('left=Postal&tempo=150').settings).toMatchObject({ left: 'postal', tempo: 150 });
  expect(open('repeat=Advance punch&speed=1/4').tools).toMatchObject({
    repeat: 'advance-punch',
    speed: '1/4',
  });
  expect(open('measure').tools.measure).toBe('on');
});

it('writes only what differs, and reads it back', () => {
  expect(again('')).toBe('');
  expect(again('left=paycheck&tempo=100')).toBe('');
  const all = '?left=postal&right=paycheck&tempo=90&tick=0&repeat=kick&speed=1/2';
  expect(again(all)).toBe(all);
});

it('explains a mistake', () => {
  expect(() => open('repeat=slap')).toThrow('use nothing, walk-forward');
  for (const wrong of ['999', '1', 'fast', '', '120.5']) {
    expect(() => open(`tempo=${wrong}`)).toThrow('a whole number from 80 to 180');
  }
  expect(() => open('tick=')).toThrow('from 0 to 36000');
  expect(() => open('panel&left=postal')).toThrow('No setting "panel"');
  expect(() => open('tempo=90&tempo=100')).toThrow('twice');
});

it('has every setting on the select screen, once', () => {
  const shown = GROUPS.flatMap(([, keys]) => keys);
  expect([...shown].sort()).toEqual(Object.keys(FIGHT_SETTINGS).sort());
});

it('gives the fight whole parts of a beat', () => {
  const { settings } = open('tempo=120&on-beat=hit&punch-time=0.75&kick-time=1.25&good=120');
  expect(rulesOf(settings)).toEqual({
    bpm: 120,
    onBeat: 'hit',
    perfect: 50,
    good: 120,
    time: { punch: 2700, kick: 4500 },
    parry: { against: 'beat', perfect: 350, good: 500 },
    extraWindup: [0, 3600],
    lowestHp: 50,
  });
});
