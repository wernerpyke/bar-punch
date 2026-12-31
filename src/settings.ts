/**
 * Every setting of a fight, and the tools for tests and pictures. All of them can be in the page
 * address. A mistake there throws, so that nobody tests something else than the address says.
 */

interface Choice<T extends string> {
  readonly label: string;
  /** What the address says, and what the select screen shows. */
  readonly options: readonly (readonly [value: T, label: string])[];
  readonly start: T;
}
interface Range<S extends number | null> {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit: string;
  readonly start: S;
}
export type Setting = Choice<string> | Range<number | null>;
type List = Readonly<Record<string, Setting>>;
type Values<L extends List> = {
  readonly [K in keyof L]: L[K] extends Choice<infer T> ? T : L[K]['start'];
};

const choice = <T extends string>(
  label: string,
  start: NoInfer<T>,
  options: Choice<T>['options'],
): Choice<T> => ({ label, start, options });
const range = <S extends number | null>(
  label: string,
  start: S,
  [min, max, step]: readonly [number, number, number],
  unit = '',
): Range<S> => ({ label, start: start as S, min, max, step, unit });

const FIGHTERS = [
  ['paycheck', 'Paycheck'],
  ['postal', 'Postal'],
] as const;

export const FIGHT_SETTINGS = {
  left: choice('You', 'paycheck', FIGHTERS),
  right: choice('Opponent', 'postal', FIGHTERS),
  tempo: range<number>('Tempo', 120, [80, 180, 1], 'BPM'),
};
export type FightSettings = Values<typeof FIGHT_SETTINGS>;

/** The order on the select screen. */
export const GROUPS: readonly (readonly [string, readonly (keyof FightSettings)[]])[] = [
  ['Fighters', ['left', 'right']],
  ['Tempo', ['tempo']],
];

const SWITCH = [
  ['on', 'On'],
  ['off', 'Off'],
] as const;
const ATTACKS = [
  ['punch', 'Punch'],
  ['kick', 'Kick'],
  ['advance-punch', 'Advance punch'],
  ['retreat-punch', 'Retreat punch'],
  ['advance-kick', 'Advance kick'],
  ['retreat-kick', 'Retreat kick'],
] as const;

/** Only in the address. */
export const TOOLS = {
  tick: range<number | null>('Tick', null, [0, 36_000, 1]),
  repeat: choice('Repeat', 'nothing', [
    ['nothing', 'Nothing'],
    ['walk-forward', 'Walk forward'],
    ['walk-back', 'Walk back'],
    ...ATTACKS,
  ]),
  result: choice('Result', 'no-reaction', [
    ['no-reaction', 'No reaction'],
    ['hit', 'Hit'],
    ['blocked', 'Blocked'],
    ['parry-and-counter', 'Parry and counter'],
    ['knockout', 'Knockout'],
  ]),
  attacker: choice('Attacker', 'left', [
    ['left', 'Left'],
    ['right', 'Right'],
  ]),
  place: choice('Place', 'middle', [
    ['middle', 'Middle'],
    ['left-wall', 'Left wall'],
    ['right-wall', 'Right wall'],
  ]),
  speed: choice('Speed', 'normal', [
    ['normal', 'Normal'],
    ['1/2', '1/2'],
    ['1/4', '1/4'],
    ['1/8', '1/8'],
  ]),
  deformation: choice('Deformation', 'on', SWITCH),
  lantern: choice('Lantern pulse', 'on', SWITCH),
  measure: choice('Measure', 'off', SWITCH),
};
export type Tools = Values<typeof TOOLS>;

const word = (text: string): string => text.toLowerCase().replaceAll(' ', '-');

function read(key: string, setting: Setting, text: string): string | number {
  if ('options' in setting) {
    const values = setting.options.map(([value]) => value);
    // `?measure` is short for `?measure=on`.
    const wanted = text === '' && values.includes('on') ? 'on' : word(text);
    if (values.includes(wanted)) return wanted;
    throw new Error(`${key}=${text}: use ${values.join(', ')}`);
  }
  const { min, max, step } = setting;
  const value = Number(text);
  if (text.trim() !== '' && value >= min && value <= max && (value - min) % step === 0)
    return value;
  const steps = step === 1 ? 'a whole number' : `a step of ${step}`;
  throw new Error(`${key}=${text}: use ${steps} from ${min} to ${max}`);
}

const readAll = <L extends List>(list: L, address: URLSearchParams): Values<L> =>
  Object.fromEntries(
    Object.entries(list).map(([key, setting]) => {
      const text = address.get(key);
      return [key, text === null ? setting.start : read(key, setting, text)];
    }),
  ) as Values<L>;

export function fromAddress(address: URLSearchParams): { settings: FightSettings; tools: Tools } {
  const known = [...Object.keys(FIGHT_SETTINGS), ...Object.keys(TOOLS)];
  for (const key of address.keys()) {
    if (!known.includes(key)) throw new Error(`No setting "${key}". Use ${known.join(', ')}`);
    if (address.getAll(key).length > 1) throw new Error(`"${key}" is in the address twice`);
  }
  return { settings: readAll(FIGHT_SETTINGS, address), tools: readAll(TOOLS, address) };
}

/** Only what differs from the start values, so that the address stays short. Empty if nothing does. */
export function toAddress(settings: FightSettings, tools: Tools): string {
  const parts = [
    [FIGHT_SETTINGS, settings],
    [TOOLS, tools],
  ].flatMap(([list, values]) =>
    Object.entries(list as List).flatMap(([key, { start }]) => {
      const value = (values as Readonly<Record<string, unknown>>)[key];
      return value === start ? [] : [`${key}=${value}`];
    }),
  );
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}
