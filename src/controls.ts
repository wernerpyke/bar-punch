import type { Attack, Input } from './fight/input';

type Control = 'left' | 'right' | 'pause' | Attack;

const keys: Readonly<Record<string, Control>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyZ: 'punch',
  KeyX: 'kick',
  Escape: 'pause',
};

/** The touch buttons, and keys for a computer. */
export class Controls {
  private readonly buttons = new Map<Control, HTMLElement>();
  private readonly held = new Set<Control>();
  /** An attack stays here until the next tick reads it, so that a very short tap is never lost. */
  private pressed: Attack | null = null;
  /** When the last button went down, until the next tick reads it. */
  private pressedAt: number | null = null;
  private readonly active: () => boolean;
  private readonly pause: () => void;

  /** The controls do nothing while `active` is false, for example on the select screen. */
  constructor(active: () => boolean, pause: () => void) {
    this.active = active;
    this.pause = pause;
    for (const button of document.querySelectorAll<HTMLElement>('[data-control]')) {
      const control = button.dataset.control as Control;
      this.buttons.set(control, button);
      button.addEventListener('pointerdown', (event) => this.press(control, event.timeStamp));
      for (const end of ['pointerup', 'pointercancel', 'pointerleave']) {
        button.addEventListener(end, () => this.release(control));
      }
    }
    window.addEventListener('keydown', (event) => {
      const control = keys[event.code];
      if (!control || !active() || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      if (!event.repeat) this.press(control, event.timeStamp);
    });
    window.addEventListener('keyup', (event) => {
      const control = keys[event.code];
      if (control) this.release(control);
    });
    window.addEventListener('blur', () => this.clear());
  }

  /** How long ago the player pressed a button that no tick has read yet, in milliseconds. */
  get lag(): number | null {
    return this.pressedAt === null ? null : performance.now() - this.pressedAt;
  }

  /** The player faces right, so right is forward. */
  read(): Input {
    const right = this.held.has('right') ? 1 : 0;
    const left = this.held.has('left') ? 1 : 0;
    const attack = this.pressed;
    this.pressed = null;
    this.pressedAt = null;
    return { direction: (right - left) as Input['direction'], attack };
  }

  /** For a press while the fight stands still. What is held stays. */
  forgetAttack(): void {
    this.pressed = null;
    this.pressedAt = null;
  }

  /** Forgets everything that is held or pressed. */
  clear(): void {
    this.pressed = null;
    this.pressedAt = null;
    for (const control of this.held) this.release(control);
  }

  private press(control: Control, time: number): void {
    if (!this.active()) return;
    if (control === 'pause') {
      this.pause();
      return;
    }
    this.pressedAt = time;
    this.held.add(control);
    this.buttons.get(control)?.classList.add('down');
    if (control === 'punch' || control === 'kick') this.pressed = control;
  }

  private release(control: Control): void {
    this.held.delete(control);
    this.buttons.get(control)?.classList.remove('down');
  }
}
