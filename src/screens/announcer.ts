/** One text for each beat before the fighters can act. */
export const TEXTS = ['Ready', 'Fight!'] as const;

/** The part of the beat in which a text comes in, and in which it goes out. */
const IN = 0.2;
const OUT = 0.2;

export interface Announcement {
  readonly text: string;
  readonly scale: number;
  readonly opacity: number;
}

/** What the announcer says at a moment of the fight, in beats. */
export function announcementAt(beat: number): Announcement | null {
  const text = TEXTS[Math.floor(beat)];
  if (!text) return null;
  const part = beat % 1;
  if (part < IN) {
    // From large to normal. It slows down, so that it lands like a stamp.
    const left = (1 - part / IN) ** 2;
    return { text, scale: 1 + 1.5 * left, opacity: 1 - left };
  }
  const gone = Math.max(0, (part - (1 - OUT)) / OUT);
  return { text, scale: 1 + 0.6 * gone ** 2, opacity: 1 - gone };
}

/** The texts at the start of a fight. They follow the fight clock, so they also stop in a pause. */
export class Announcer {
  private readonly root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  show(announcement: Announcement | null): void {
    this.root.hidden = !announcement;
    if (!announcement) return;
    const { text, scale, opacity } = announcement;
    this.root.dataset.text = text;
    this.root.style.transform = `scale(${scale})`;
    this.root.style.opacity = String(opacity);
  }
}
