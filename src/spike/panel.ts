import './panel.css';
import { type Fighter, fighters } from '../characters/fighters';
import type { BeatClock } from '../clock';
import type { Input } from '../fight/input';
import { ROOM } from '../fight/room';
import type { MoveName, MovePlayer } from '../rig/move-player';
import { NORMAL, type Proportions } from '../rig/skeleton';
import { checkKeys, chosenIndex, chosenNumber } from './address';
import { intentOf, type Result } from './scene';

interface Actions {
  readonly step: () => void;
  /** Puts the fighter back at the start position. */
  readonly toStart: () => void;
  /** The middle between the fighters at the start. */
  readonly setPlace: (middle: number) => void;
  /** Also stops every move and scene. */
  readonly reset: () => void;
  readonly setLeft: (fighter: Fighter) => void;
  readonly setRight: (fighter: Fighter) => void;
  readonly setProportions: (proportions: Proportions) => void;
}

const REPEAT: readonly (readonly [string, MoveName])[] = [
  ['Nothing', 'idle'],
  ['Walk forward', 'walkForward'],
  ['Walk back', 'walkBack'],
  ['Punch', 'punch'],
  ['Kick', 'kick'],
  ['Advance punch', 'advancePunch'],
  ['Retreat punch', 'retreatPunch'],
  ['Advance kick', 'advanceKick'],
  ['Retreat kick', 'retreatKick'],
];
const RESULTS: readonly (readonly [string, Result | null])[] = [
  ['No reaction', null],
  ['Hit', 'hit'],
  ['Blocked', 'blocked'],
  ['Parry and counter', 'parried'],
  ['Knockout', 'knockout'],
];
/** Ten minutes. */
const MAX_TICK = 36000;
const SPEEDS = [1, 0.5, 0.25, 0.125];

/** The test panel of the visual spike. Not part of the game. */
export class Panel {
  private readonly clock: BeatClock;
  private readonly player: MovePlayer;
  private readonly actions: Actions;
  private readonly address: URLSearchParams;
  /** The settings that the address can use. */
  private readonly labels = ['Panel', 'Measure', 'Tick'];
  /** From the address: go to this tick, and stop there. */
  readonly startTick: number | null;
  private readonly root = document.createElement('details');
  private readonly light = document.createElement('span');
  private readonly text = document.createElement('span');
  private repeat: MoveName = 'idle';
  private result: Result | null = null;
  private leftAttacks = true;
  /** Stretch, squash, dents and smears. */
  elastic = true;
  /** The lantern pulses with the beat. */
  lantern = true;
  private slow = 1;
  private paused = false;
  private lastBeat = 0;
  private frames: number[] = [];

  constructor(clock: BeatClock, player: MovePlayer, actions: Actions, address: URLSearchParams) {
    this.clock = clock;
    this.player = player;
    this.actions = actions;
    this.address = address;
    this.startTick = chosenNumber(address, 'Tick', 0, MAX_TICK);
    this.paused = this.startTick !== null;
    this.root.id = 'panel';
    this.root.open = true;
    const summary = document.createElement('summary');
    summary.textContent = 'Test panel';
    this.root.append(summary);

    const state = document.createElement('div');
    state.className = 'state';
    this.light.className = 'beat';
    state.append(this.light, this.text);
    this.root.append(state);

    const buttons = document.createElement('div');
    const pause = this.button(buttons, this.paused ? 'Play' : 'Pause', () => {
      this.paused = !this.paused;
      pause.textContent = this.paused ? 'Play' : 'Pause';
    });
    this.button(buttons, 'Step', () => {
      this.paused = true;
      pause.textContent = 'Play';
      actions.step();
    });
    this.root.append(buttons);

    this.select('Repeat', REPEAT, (move) => {
      this.repeat = move;
      actions.reset();
    });
    this.select('Result', RESULTS, (result) => {
      this.result = result;
      actions.reset();
    });
    this.select(
      'Attacker',
      [
        ['Left', true],
        ['Right', false],
      ],
      (left) => {
        this.leftAttacks = left;
        actions.reset();
      },
    );
    const characters = fighters.map((fighter) => [fighter.name, fighter] as const);
    this.select('Left Character', characters, actions.setLeft);
    this.select('Right Character', characters, actions.setRight);
    this.select(
      'Place',
      [
        ['Middle', ROOM / 2],
        ['Left wall', 75],
        ['Right wall', ROOM - 75],
      ],
      actions.setPlace,
    );
    this.select(
      'Speed',
      SPEEDS.map((speed) => [speed === 1 ? 'Normal' : `1/${1 / speed}`, speed] as const),
      (speed) => {
        this.slow = speed;
      },
    );
    this.select(
      'Deformation',
      [
        ['On', true],
        ['Off', false],
      ],
      (on) => {
        this.elastic = on;
      },
    );
    this.select(
      'Lantern pulse',
      [
        ['On', true],
        ['Off', false],
      ],
      (on) => {
        this.lantern = on;
      },
    );
    this.slider('Tempo', [90, 200, 1], clock.bpm, (bpm) => {
      clock.bpm = bpm;
    });
    let proportions = NORMAL;
    for (const [label, key] of [
      ['Head', 'head'],
      ['Arm', 'arm'],
      ['Fist', 'fist'],
    ] as const) {
      this.slider(label, [0.6, 1.6, 0.05], 1, (size) => {
        proportions = { ...proportions, [key]: size };
        actions.setProportions(proportions);
      });
    }
    checkKeys(address, this.labels);
    document.body.append(this.root);
  }

  get speed(): number {
    return this.paused ? 0 : this.slow;
  }

  /** The scene that is chosen. Null when there is no attack or no result. */
  get scene(): { intent: Input; result: Result; leftAttacks: boolean } | null {
    const intent = intentOf(this.repeat);
    if (!intent || !this.result) return null;
    return { intent, result: this.result, leftAttacks: this.leftAttacks };
  }

  /** Adds the repeated move, unless the player does something. Call once in each tick. */
  intent(input: Input): Input {
    const beat = Math.floor(this.clock.beat);
    const start = beat !== this.lastBeat && beat % 2 === 0;
    this.lastBeat = beat;
    if (input.direction !== 0 || input.attack) return input;
    switch (this.repeat) {
      case 'walkForward':
        return { direction: 1, attack: null };
      case 'walkBack':
        return { direction: -1, attack: null };
      case 'punch':
      case 'kick':
        return { direction: 0, attack: start ? this.repeat : null };
      case 'advancePunch':
      case 'advanceKick':
        return this.repeatStep(start, 1);
      case 'retreatPunch':
      case 'retreatKick':
        return this.repeatStep(start, -1);
      default:
        return input;
    }
  }

  /** Starts from the same place each time, so that he never stops at a wall or the opponent. */
  private repeatStep(start: boolean, direction: 1 | -1): Input {
    if (!start || !this.player.free) return { direction: 0, attack: null };
    this.actions.toStart();
    return { direction, attack: this.repeat.endsWith('Kick') ? 'kick' : 'punch' };
  }

  /** Call once in each frame. */
  update(frameTime: number): void {
    this.frames = [...this.frames.slice(-59), frameTime];
    const average = this.frames.reduce((sum, time) => sum + time, 0) / this.frames.length;
    const { beat } = this.clock;
    this.light.style.opacity = beat % 1 < 0.15 ? '1' : '0.15';
    this.text.textContent =
      `${this.player.move}, tick ${this.player.moveTick.toFixed(0)}, beat ${beat.toFixed(2)}\n` +
      `frame ${average.toFixed(1)} ms, longest ${Math.max(...this.frames).toFixed(1)}`;
  }

  private button(parent: HTMLElement, label: string, action: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    parent.append(button);
    return button;
  }

  private row(label: string, control: HTMLElement, value = ''): HTMLOutputElement {
    const row = document.createElement('label');
    const output = document.createElement('output');
    output.textContent = value;
    row.append(label, control, output);
    this.root.append(row);
    return output;
  }

  private select<T>(
    label: string,
    options: readonly (readonly [string, T])[],
    change: (value: T) => void,
  ): void {
    const select = document.createElement('select');
    select.append(...options.map(([name]) => new Option(name)));
    select.addEventListener('change', () => {
      const option = options[select.selectedIndex];
      if (option) change(option[1]);
      // Otherwise the arrow keys would change this list and not move the fighter.
      select.blur();
    });
    this.row(label, select);
    this.labels.push(label);
    const names = options.map(([name]) => name);
    const chosen = options[chosenIndex(this.address, label, names) ?? -1];
    if (chosen) {
      select.selectedIndex = options.indexOf(chosen);
      change(chosen[1]);
    }
  }

  private slider(
    label: string,
    [min, max, step]: readonly [number, number, number],
    value: number,
    change: (value: number) => void,
  ): void {
    const input = document.createElement('input');
    input.type = 'range';
    Object.assign(input, { min, max, step });
    input.value = String(value);
    const output = this.row(label, input, input.value);
    // Gives the arrow keys back to the fighter.
    input.addEventListener('pointerup', () => input.blur());
    input.addEventListener('input', () => {
      output.textContent = input.value;
      change(input.valueAsNumber);
    });
    this.labels.push(label);
    const chosen = chosenNumber(this.address, label, min, max);
    if (chosen !== null) {
      input.value = String(chosen);
      input.dispatchEvent(new Event('input'));
    }
  }
}
