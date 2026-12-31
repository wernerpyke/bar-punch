/** An HP bar. A loss leaves a pale trail that follows, and a gain grows. It shows no numbers. */
export class HpBar {
  private readonly root: HTMLElement;
  private readonly trail = document.createElement('span');
  private readonly fill = document.createElement('span');
  private hp: number | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.trail.className = 'trail';
    this.fill.className = 'fill';
    root.append(this.trail, this.fill);
  }

  /** HP goes from 0 to 1. Without `animate`, for example in a new fight, it changes at once. */
  show(hp: number, animate: boolean): void {
    if (hp === this.hp) return;
    this.hp = hp;
    this.root.classList.toggle('still', !animate);
    for (const part of [this.trail, this.fill]) part.style.width = `${hp * 100}%`;
    this.root.setAttribute('aria-label', `HP ${Math.round(hp * 100)}%`);
  }
}
