import type { Grade } from '../fight/attack';

const STARS: Readonly<Record<Grade, number>> = { perfect: 3, good: 2, miss: 0 };

/** How many stars to fill. Without an attack there are none. */
export const starsFor = (grade: Grade | undefined): number => (grade ? STARS[grade] : 0);

const POP = [{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }];
const SHAKE = [0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` }));

/** The stars below an HP bar: the grade of the last attack. They stay until the next attack. */
export class Stars {
  private readonly root: HTMLElement;
  private readonly stars: readonly HTMLElement[];
  private count = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.stars = [1, 2, 3].map(() => document.createElement('span'));
    root.append(...this.stars);
    this.fill(undefined);
  }

  /** Every new attack moves the stars, so that the same grade twice and a miss are also visible. */
  show(press: { readonly grade: Grade; readonly count: number } | null, animate: boolean): void {
    const count = press?.count ?? 0;
    if (count === this.count) return;
    this.count = count;
    this.fill(press?.grade);
    if (!press || !animate) return;
    if (press.grade === 'miss') this.root.animate(SHAKE, 250);
    else for (const star of this.stars) star.animate(POP, { duration: 180, easing: 'ease-out' });
  }

  private fill(grade: Grade | undefined): void {
    const filled = starsFor(grade);
    this.root.setAttribute('aria-label', grade ?? 'No attack yet');
    this.stars.forEach((star, i) => {
      star.classList.toggle('filled', i < filled);
    });
  }
}
