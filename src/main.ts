import '@fontsource/press-start-2p/latin-400.css';
import { type Fighter, fighters } from './characters/fighters';
import { Controls } from './controls';
import { BEAT, TICKS_PER_SECOND } from './fight/beat';
import { type Input, STILL } from './fight/input';
import { FightShow } from './render/fight-show';
import type { Show } from './render/show';
import { Stage } from './render/stage';
import { Announcer, announcementAt } from './screens/announcer';
import { Flow } from './screens/flow';
import { HpBar } from './screens/hp-bar';
import { selectScreen } from './screens/select';
import { Stars } from './screens/stars';
import { type FightSettings, fromAddress, rulesOf, type Tools, toAddress } from './settings';
import { defended, repeated } from './spike/repeat';
import { SpikeShow } from './spike/spike-show';

const SPEEDS: Readonly<Record<Tools['speed'], number>> = {
  normal: 1,
  '1/2': 0.5,
  '1/4': 0.25,
  '1/8': 0.125,
};

const element = <T extends HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`Missing element: ${selector}`);
  return found;
};

const fighterOf = (name: string): Fighter =>
  fighters.find((each) => each.name.toLowerCase() === name) ?? fighters[0];

async function start(): Promise<void> {
  const address = fromAddress(new URLSearchParams(location.search));
  const { tools } = address;
  let { settings } = address;
  if (tools.measure === 'on') showMeasurements();

  const game = element('#game');
  const flow = new Flow();
  const newShow = (): Show => {
    const pair = [fighterOf(settings.left), fighterOf(settings.right)] as const;
    return (
      SpikeShow.from(pair, settings.tempo, tools) ??
      new FightShow(pair, rulesOf(settings), Date.now() % 2 ** 31)
    );
  };
  let show = newShow();
  /** The input of both fighters. "repeat" and "defence" in the address act for one who does nothing. */
  const inputsOf = (input: Input): readonly [Input, Input] => {
    if (flow.screen !== 'fight') return [input, STILL];
    const { bpm, onBeat, time, parry } = rulesOf(settings);
    const early = onBeat === 'hit' ? time[tools.repeat.endsWith('kick') ? 'kick' : 'punch'] : 0;
    const now = show.beat + early / BEAT;
    const attack = repeated(tools.repeat, now, now + bpm / BEAT);
    const isLeft = tools.attacker === 'left';
    const blow = show instanceof FightShow ? show.attackOf(isLeft ? 0 : 1) : null;
    const defence = defended(tools.defence, {
      next: 2 - (now % 2),
      hit: blow && blow.hitAt - show.beat,
      late: onBeat === 'hit' && parry.against === 'beat',
    });
    const [left, right] = isLeft ? [attack, defence] : [defence, attack];
    return [input.direction !== 0 || input.attack ? input : left, right];
  };
  /** A picture of an exact tick stays as it is. */
  let frozen = false;

  const update = () => {
    game.dataset.screen = flow.screen;
  };
  const pause = () => {
    flow.pause();
    controls.clear();
    update();
  };
  const fight = () => {
    show = newShow();
    controls.clear();
    flow.start();
    update();
  };
  const controls = new Controls(() => flow.screen === 'fight' || flow.screen === 'count-in', pause);

  selectScreen(element('#settings'), settings, (changed: FightSettings, done) => {
    settings = changed;
    show = newShow();
    if (done) history.replaceState(null, '', toAddress(settings, tools) || location.pathname);
  });
  element('#fight').addEventListener('click', fight);
  element('#continue').addEventListener('click', () => {
    flow.continue();
    update();
  });
  element('#exit').addEventListener('click', () => {
    flow.exit();
    frozen = false;
    show = newShow();
    update();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });

  if (tools.tick !== null || tools.repeat !== 'nothing') {
    fight();
    for (let i = 0; i < (tools.tick ?? 0); i++) show.tick(...inputsOf(STILL));
    frozen = tools.tick !== null;
  }
  update();

  const stars = [...document.querySelectorAll<HTMLElement>('.stars')].map(
    (each) => new Stars(each),
  );
  const bars = [...document.querySelectorAll<HTMLElement>('.bar')].map((each) => new HpBar(each));
  const announcer = new Announcer(element('#announcer'));
  const [stage] = await Promise.all([
    Stage.create(element('#stage')),
    // Before the first fight needs it. Without the font, the texts use another one.
    document.fonts.load('16px "Press Start 2P"').catch(() => []),
  ]);
  // Half a tick of slack: on a 60 Hz screen, small timing errors then never skip or double a tick.
  let pending = 0.5;
  stage.onFrame((milliseconds) => {
    if (!frozen) pending += (milliseconds / 1000) * TICKS_PER_SECOND * SPEEDS[tools.speed];
    for (; pending >= 1; pending--) {
      const { screen } = flow;
      if (flow.tick(settings.tempo)) show.tick(...inputsOf(controls.read()));
      else controls.forgetAttack();
      if (show instanceof FightShow && show.over) {
        flow.finish();
        controls.clear();
        show = newShow();
      }
      if (flow.screen !== screen) update();
    }
    const lantern = tools.lantern === 'on' ? show.beat - flow.behind : null;
    const fight = show instanceof FightShow ? show : null;
    // The bars of a new fight are at their start at once.
    const animate = !frozen && flow.screen !== 'select';
    for (const side of [0, 1] as const) {
      stars[side]?.show(fight?.pressOf(side) ?? null, animate);
      bars[side]?.show(fight?.hpOf(side) ?? 1, animate);
    }
    announcer.show(fight && flow.screen !== 'select' ? announcementAt(fight.beat) : null);
    if (tools.grades === 'on') showGrade(show);
    const boxes = tools.boxes === 'on' ? (fight?.boxes ?? []) : [];
    stage.draw(show, lantern, tools.deformation === 'on', boxes);
  });
  // For the screenshot script.
  element('#stage').dataset.ready = 'true';
}

/** Add ?grades to the address to show your last attack and parry: the grade, and how early or late. */
function showGrade(show: Show): void {
  if (!(show instanceof FightShow)) return;
  const [press, parry] = [show.pressOf(0), show.parryOf(0)];
  const line = (name: string, { grade, milliseconds, count }: NonNullable<typeof parry>) => {
    const off = `${Math.abs(Math.round(milliseconds))} ms ${milliseconds < 0 ? 'early' : 'late'}`;
    return `${count}. ${name}: ${grade}, ${milliseconds === 0 ? 'exact' : off}`;
  };
  element('#grade').textContent = [
    ...(press ? [line(press.attack, press)] : []),
    ...(parry ? [line('parry', parry)] : []),
  ].join('\n');
}

/** Add ?measure to the address to show how much room the phone gives us. */
function showMeasurements(): void {
  const output = document.createElement('pre');
  output.id = 'measure';
  document.body.append(output);
  const update = () => {
    const stage = element('#stage').getBoundingClientRect();
    const controls = element('#controls').getBoundingClientRect();
    output.textContent =
      `window ${window.innerWidth} x ${window.innerHeight}, screen ${screen.width} x ${screen.height}\n` +
      `stage ${Math.round(stage.width)}, controls ${Math.round(controls.height)}`;
  };
  window.addEventListener('resize', update);
  update();
}

try {
  await start();
} catch (error) {
  element('#problem-text').textContent = error instanceof Error ? error.message : String(error);
  element('#problem').hidden = false;
  throw error;
}
