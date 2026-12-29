// The work of shot.sh. See there for the options.
import { mkdir } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { type Browser, chromium, webkit } from 'playwright-core';
import { createServer } from 'vite';

const FOLDER = 'screenshots';
/** The part of an iPhone 16e that Safari leaves for the page. An estimate. */
const PHONE = { width: 390, height: 663 };
/** Units along each side of the stage. */
const VIEW = 180;
const TOGETHER = 3;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    webkit: { type: 'boolean', default: false },
    full: { type: 'boolean', default: false },
    crop: { type: 'string' },
    scale: { type: 'string', default: '2' },
  },
});

function fail(problem: string): never {
  console.error(`✗ ${problem}`);
  process.exit(1);
}

if (positionals.length === 0 || positionals.length % 2) {
  fail('Give a name and an address for each picture. See the top of dev-scripts/shot.sh');
}
const pictures = Array.from({ length: positionals.length / 2 }, (_, i) => ({
  name: positionals[i * 2] ?? '',
  address: positionals[i * 2 + 1] ?? '',
}));
const badName = pictures.find(({ name }) => !/^[\w-]+$/.test(name));
if (badName) fail(`"${badName.name}" is not a name. Use letters, numbers, - and _`);
const crop = values.crop?.split(',').map(Number);
if (crop && (crop.length !== 4 || !crop.every(Number.isFinite))) fail('Use --crop=x,y,w,h');
const scale = Number(values.scale);
if (!(scale > 0 && scale <= 4)) fail('Use a scale from 1 to 4');

async function launch(): Promise<Browser> {
  try {
    return await (values.webkit ? webkit : chromium).launch();
  } catch (error) {
    const browser = values.webkit ? 'webkit' : '--only-shell chromium';
    console.error(String(error).split('\n')[0]);
    return fail(`No browser. Run: npx playwright-core install ${browser}`);
  }
}

// Its own server, so it does not depend on one that is running, and does not disturb it.
const server = await createServer({
  cacheDir: 'node_modules/.vite-shot',
  // The page reports its own errors, below.
  logLevel: 'silent',
  optimizeDeps: { include: ['pixi.js'] },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
});
await server.listen();
const [home] = server.resolvedUrls?.local ?? [];
if (!home) fail('The server did not start');
const browser = await launch();
await mkdir(FOLDER, { recursive: true });

let failed = false;

async function take({ name, address }: (typeof pictures)[number]): Promise<void> {
  const page = await browser.newPage({ viewport: PHONE, deviceScaleFactor: scale });
  const problems: string[] = [];
  page.on('pageerror', ({ message }) => problems.push(message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  await page.goto(address ? `${home}?panel&${address}` : home);
  // Stop waiting as soon as the page reports an error.
  const ready = page.waitForSelector('#stage[data-ready]', { timeout: 15_000 }).then(
    () => true,
    () => false,
  );
  const broken = page.waitForEvent('pageerror', { timeout: 15_000 }).then(
    () => false,
    () => false,
  );
  const shown = problems.length === 0 && (await Promise.race([ready, broken]));
  if (shown) {
    await page.addStyleTag({ content: '#panel { visibility: hidden }' });
    // The first frame draws the picture, and the second one shows it.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    const stage = await page.locator('#stage').boundingBox();
    if (!stage) fail('No stage');
    const unit = stage.width / VIEW;
    const [x = 0, y = 0, width = VIEW, height = VIEW] = crop ?? [];
    const clip = {
      x: stage.x + x * unit,
      y: stage.y + y * unit,
      width: width * unit,
      height: height * unit,
    };
    const path = `${FOLDER}/${name}.png`;
    await page.screenshot(values.full ? { path } : { path, clip });
    console.log(`✓ ${path}`);
  }
  if (!shown || problems.length > 0) {
    failed = true;
    console.error(`✗ ${name}: ${[...new Set(problems)].join('\n  ') || 'the page did not start'}`);
  }
  await page.close();
}

// A few at a time: each page draws without a graphics card.
for (let i = 0; i < pictures.length; i += TOGETHER) {
  await Promise.all(pictures.slice(i, i + TOGETHER).map(take));
}
await browser.close();
await server.close();
process.exit(failed ? 1 : 0);
