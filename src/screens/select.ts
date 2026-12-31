import { FIGHT_SETTINGS, type FightSettings, GROUPS, type Setting } from '../settings';

type Change = (key: string, value: string | number, done: boolean) => void;

function field(key: string, setting: Setting, value: string | number, change: Change): HTMLElement {
  const row = document.createElement('div');
  row.className = 'setting';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', setting.label);
  const label = document.createElement('span');
  label.textContent = setting.label;
  row.append(label);

  if ('options' in setting) {
    const options = document.createElement('div');
    options.className = 'options';
    for (const [option, text] of setting.options) {
      const choice = document.createElement('label');
      const input = document.createElement('input');
      Object.assign(input, { type: 'radio', name: key, value: option, checked: option === value });
      input.addEventListener('change', () => change(key, option, true));
      const shown = document.createElement('span');
      shown.textContent = text;
      choice.append(input, shown);
      options.append(choice);
    }
    row.append(options);
    return row;
  }

  const { min, max, step, unit } = setting;
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min, max, step });
  input.value = String(value);
  input.setAttribute('aria-label', setting.label);
  const output = document.createElement('output');
  const show = () => {
    output.textContent = `${input.value} ${unit}`;
  };
  show();
  input.addEventListener('input', () => {
    show();
    change(key, input.valueAsNumber, false);
  });
  input.addEventListener('change', () => change(key, input.valueAsNumber, true));
  row.append(input, output);
  return row;
}

/**
 * Fills the select screen with every setting of a fight. `change` gets all of them after each change.
 * `done` is false while a finger still moves a slider.
 */
export function selectScreen(
  root: HTMLElement,
  start: FightSettings,
  change: (settings: FightSettings, done: boolean) => void,
): void {
  let settings = start;
  for (const [title, keys] of GROUPS) {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = title;
    group.append(legend);
    for (const key of keys) {
      group.append(
        field(key, FIGHT_SETTINGS[key], start[key], (changed, value, done) => {
          settings = { ...settings, [changed]: value };
          change(settings, done);
        }),
      );
    }
    root.append(group);
  }
}
