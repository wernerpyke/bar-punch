import { type Fighter, fighters } from './characters/fighters';
import { Controls } from './controls';
import { TICKS_PER_SECOND } from './fight/beat';
import { STILL } from './fight/input';
import type { Show } from './render/show';
import { Stage } from './render/stage';
import { Flow } from './screens/flow';
import { selectScreen } from './screens/select';
import { type FightSettings, fromAddress, type Tools, toAddress } from './settings';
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
  const newShow = (): Show =>
    new SpikeShow([fighterOf(settings.left), fighterOf(settings.right)], settings.tempo, tools);
  let show = newShow();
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
    for (let i = 0; i < (tools.tick ?? 0); i++) show.tick(STILL);
    frozen = tools.tick !== null;
  }
  update();

  const stage = await Stage.create(element('#stage'));
  // Half a tick of slack: on a 60 Hz screen, small timing errors then never skip or double a tick.
  let pending = 0.5;
  stage.onFrame((milliseconds) => {
    if (!frozen) pending += (milliseconds / 1000) * TICKS_PER_SECOND * SPEEDS[tools.speed];
    for (; pending >= 1; pending--) {
      const { screen } = flow;
      if (flow.tick(settings.tempo)) show.tick(controls.read());
      else controls.forgetAttack();
      if (flow.screen !== screen) update();
    }
    const lantern = tools.lantern === 'on' ? show.beat - flow.behind : null;
    stage.draw(show, lantern, tools.deformation === 'on');
  });
  // For the screenshot script.
  element('#stage').dataset.ready = 'true';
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
