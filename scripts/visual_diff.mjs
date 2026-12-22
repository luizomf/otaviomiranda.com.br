/**
 * Compare how two builds of the site look, pixel by pixel.
 *
 *   npm run visual-diff -- <before-dist> <after-dist> [options]
 *
 * For CSS refactors that must not change the look: build `main`, keep its
 * `dist/`, build your branch, compare. Both builds are rendered by the same
 * browser on the same machine, so any difference comes from the code. That is
 * also why no screenshots are committed: the home page changes with every post,
 * and fonts render differently on each OS.
 *
 * Each page is shot full length per width and theme, twice: at rest and with
 * every element forced into :hover. Third-party requests are blocked and
 * animations frozen. `search` is /contacts/ with the search dialog open.
 *
 * Options:
 *   --pages=/,/contacts/   pages to compare, or `all` (default: a sample)
 *   --widths=390,1440      viewport widths
 *   --themes=light,dark    themes
 *   --out=DIR              where before/after PNGs of a difference go
 *
 * Exits 1 when anything differs.
 */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import * as cheerio from 'cheerio';

const TILE_HEIGHT = 4000; // Chrome garbles single captures over 16384px.
const SAMPLE_PAGES = [
  '/',
  '/contacts/',
  '/blog/1/',
  '/blog/2/',
  '/2026/vpn-com-wireguard-o-guia-definitivo/',
  '/2026/shiki_syntax_highlighter_generator/', // raw HTML forms and buttons
  'search',
];
const MIME_TYPES = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
};
// Software raster with images decoded up front: on the GPU, two shots of one
// page differ by a shade here and there.
const DETERMINISTIC_CHROME = [
  '--disable-gpu',
  '--disable-partial-raster',
  '--disable-checker-imaging',
  '--force-color-profile=srgb',
];
const FREEZE_CSS = `
  *, *::before, *::after { animation: none !important; transition: none !important; }
  canvas, audio, iframe { visibility: hidden !important; }
`;

function serve(root) {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    let file = path.join(root, decodeURIComponent(pathname));
    if (existsSync(file) && statSync(file).isDirectory()) {
      file = path.join(file, 'index.html');
    }
    if (!file.startsWith(root) || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    const type = MIME_TYPES[path.extname(file)];
    response.writeHead(200, type ? { 'Content-Type': type } : {});
    createReadStream(file).pipe(response);
  });

  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, origin: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function listAllPages(dist) {
  const files = await readdir(dist, { recursive: true });
  return files
    .filter(file => path.basename(file) === 'index.html')
    .map(file => `/${file.slice(0, -'index.html'.length)}`)
    .filter(page => page !== '/editor/')
    .sort();
}

function newestPost(dist) {
  const $ = cheerio.load(readFileSync(path.join(dist, 'index.html')));
  return $('#section-blog li a').first().attr('href');
}

async function openPage(browser, origin, { page: target, width, theme }) {
  const context = await browser.newContext({
    colorScheme: theme,
    reducedMotion: 'reduce',
    viewport: { width, height: 900 },
  });
  await context.route(
    url => url.origin !== origin,
    route => route.abort(),
  );
  const page = await context.newPage();
  const isSearch = target === 'search';
  await page.goto(origin + (isSearch ? '/contacts/' : target));
  await page.addStyleTag({ content: FREEZE_CSS });

  if (isSearch) {
    await page.locator('pagefind-modal-trigger button').click();
    await page.locator('pagefind-input input').fill('wireguard');
    await page.locator('.pf-result-link').first().waitFor();
    await page.waitForLoadState('networkidle');
  }

  await page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager';
    await Promise.all(
      [...document.images].map(image => image.decode().catch(() => {})),
    );
    await document.fonts.ready;
  });
  return page;
}

async function forceHover(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: 'body *:not(pre *, script, style)',
  });
  await Promise.all(
    nodeIds.map(nodeId =>
      cdp.send('CSS.forcePseudoState', {
        nodeId,
        forcedPseudoClasses: ['hover'],
      }),
    ),
  );
}

async function shoot(page, target) {
  if (target === 'search') return [await page.screenshot()];
  const { width, height } = await page.evaluate(() => ({
    width: innerWidth,
    height: document.documentElement.scrollHeight,
  }));
  const tiles = [];
  for (let y = 0; y < height; y += TILE_HEIGHT) {
    tiles.push(
      await page.screenshot({
        fullPage: true,
        clip: { x: 0, y, width, height: Math.min(TILE_HEIGHT, height - y) },
      }),
    );
  }
  return tiles;
}

async function capture(browser, origin, shot) {
  const page = await openPage(browser, origin, shot);
  const rest = await shoot(page, shot.page);
  await forceHover(page);
  const hover = await shoot(page, shot.page);
  await page.context().close();
  return { rest, hover };
}

async function compare(browser, before, after, shot, out) {
  const [a, b] = await Promise.all([
    capture(browser, before, shot),
    capture(browser, after, shot),
  ]);
  const differences = [];

  for (const state of ['rest', 'hover']) {
    const tiles = Math.max(a[state].length, b[state].length);
    for (let index = 0; index < tiles; index += 1) {
      const pair = [a[state][index], b[state][index]];
      // The encoder is deterministic: equal pixels give equal bytes.
      if (pair[0] && pair[1] && pair[0].equals(pair[1])) continue;

      const slug = shot.page.replaceAll('/', '_');
      const name = `${slug}-${shot.width}-${shot.theme}-${state}-${index}`;
      await mkdir(out, { recursive: true });
      if (pair[0])
        await writeFile(path.join(out, `${name}-before.png`), pair[0]);
      if (pair[1])
        await writeFile(path.join(out, `${name}-after.png`), pair[1]);
      differences.push(name);
    }
  }
  return differences;
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    pages: { type: 'string' },
    widths: { type: 'string', default: '390,1440' },
    themes: { type: 'string', default: 'light,dark' },
    out: { type: 'string', default: path.join(tmpdir(), 'visual-diff') },
  },
});
if (positionals.length !== 2) {
  console.error('usage: npm run visual-diff -- <before-dist> <after-dist>');
  process.exit(2);
}

const [beforeDist, afterDist] = positionals.map(dir => path.resolve(dir));
let pages = [...SAMPLE_PAGES, newestPost(beforeDist)];
if (values.pages === 'all') pages = await listAllPages(beforeDist);
else if (values.pages) pages = values.pages.split(',');

const queue = pages.flatMap(page =>
  values.widths
    .split(',')
    .flatMap(width =>
      values.themes
        .split(',')
        .map(theme => ({ page, width: Number(width), theme })),
    ),
);
const total = queue.length;
const [before, after] = await Promise.all([
  serve(beforeDist),
  serve(afterDist),
]);
const browser = await chromium.launch({
  channel: 'chrome',
  args: DETERMINISTIC_CHROME,
});
const differences = [];

async function work() {
  for (let shot = queue.shift(); shot; shot = queue.shift()) {
    differences.push(
      ...(await compare(
        browser,
        before.origin,
        after.origin,
        shot,
        values.out,
      )),
    );
  }
}

try {
  const workers = Math.max(1, Math.floor(availableParallelism() / 3));
  await Promise.all(Array.from({ length: workers }, work));
} finally {
  await browser.close();
  before.server.close();
  after.server.close();
}

if (differences.length > 0) {
  console.error(`Differences (PNGs in ${values.out}):`);
  for (const name of differences.sort()) console.error(`  ${name}`);
  process.exit(1);
}
console.log(`No visible difference in ${total} page/width/theme combinations.`);
