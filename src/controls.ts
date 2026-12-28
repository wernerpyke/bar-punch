import type { Attack, Intent } from './rig/move-player';

type Control = 'left' | 'right' | Attack;

const keys: Readonly<Record<string, Control>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyZ: 'punch',
  KeyX: 'kick',
};

/** The touch buttons, and keys for a computer. */
export class Controls {
  private readonly held = new Set<Control>();
  /** An attack stays here until the next tick reads it, so that a very short tap is never lost. */
  private pressed: Attack | null = null;

  constructor() {
    for (const button of document.querySelectorAll<HTMLElement>('[data-control]')) {
      const control = button.dataset.control as Control;
      button.addEventListener('pointerdown', () => this.press(control));
      for (const end of ['pointerup', 'pointercancel', 'pointerleave']) {
        button.addEventListener(end, () => this.held.delete(control));
      }
    }
    window.addEventListener('keydown', (event) => {
      const control = keys[event.code];
      if (!control || event.metaKey || event.ctrlKey || event.altKey) return;
      // The arrows also move a slider of the test panel while it is in use.
      if (event.target instanceof HTMLInputElement) return;
      // Otherwise an arrow would also change a list that was used last.
      event.preventDefault();
      if (!event.repeat) this.press(control);
    });
    window.addEventListener('keyup', (event) => {
      const control = keys[event.code];
      if (control) this.held.delete(control);
    });
    window.addEventListener('blur', () => this.held.clear());
  }

  /** The player faces right, so right is forward. */
  read(): Intent {
    const right = this.held.has('right') ? 1 : 0;
    const left = this.held.has('left') ? 1 : 0;
    const attack = this.pressed;
    this.pressed = null;
    return { direction: (right - left) as Intent['direction'], attack };
  }

  private press(control: Control): void {
    this.held.add(control);
    if (control === 'punch' || control === 'kick') this.pressed = control;
  }
}
