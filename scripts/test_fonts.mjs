import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url));
const directory = 'public/fonts/fira-mono-nerd';
const hashes = {
  Regular: 'd75de06ed7a441f92a1b65e9b6d77757225ed2fd242045192b1500b4ce254ba0',
  Medium: 'ed979bd056261d3b4891a28fe5222350a49d922f5737a6db34beddb9f29a834f',
  Bold: '16bac0d6c65d895ee6427403a175b182c9d7d34aad552900b12b977b7a6dca8e',
  'Regular-text':
    'f5570a95a14c229450e8a7f1d8164361363e47e43910acebbdf86993389090c5',
  'Medium-text':
    '85eabb332f249b487931d300178ce3d0e458661214f4627d52c7c7d07ac6ec45',
  'Bold-text':
    '288300ba57df7deff6e754e8496e294858f04980f1d3c8aa011fdcdd2c048308',
};

for (const [face, hash] of Object.entries(hashes)) {
  test(`${face} retains the verified WOFF2 binary`, () => {
    const font = read(`${directory}/FiraMonoNerdFont-${face}.woff2`);
    assert.equal(font.subarray(0, 4).toString(), 'wOF2');
    assert.equal(createHash('sha256').update(font).digest('hex'), hash);
  });
}

test('all weights and preloads resolve to local assets', () => {
  const css = read('src/styles/fonts.css').toString();
  for (const weight of [400, 500, 700]) {
    assert.match(css, new RegExp(`font-weight: ${weight};`));
  }
  const layout = read('src/layouts/BaseLayout.astro').toString();
  const urls = [...css.matchAll(/url\('([^']+)'\)/g)].map(match => match[1]);
  assert.equal(urls.length, 6);
  for (const url of urls) {
    assert.ok(url.startsWith('/fonts/fira-mono-nerd/'));
    assert.ok(read(`public${url}`).length);
  }
  const preloads = [...layout.matchAll(/href='([^']+\.woff2)'/g)];
  assert.equal(preloads.length, 2);
  for (const [, url] of preloads) {
    assert.ok(urls.includes(url));
    assert.match(url, /-text\.woff2$/, 'preloading a full face costs 1.2 MB');
  }
  assert.ok(!existsSync(new URL('../public/fonts/fira-code', import.meta.url)));
});

test('each weight splits all of Unicode between text and icons', () => {
  const css = read('src/styles/fonts.css').toString();
  const faces = [...css.matchAll(/@font-face \{[^}]+\}/g)].map(([face]) => ({
    weight: face.match(/font-weight: (\d+)/)[1],
    text: face.includes('-text.woff2'),
    ranges: [...face.matchAll(/U\+([0-9A-F]+)-([0-9A-F]+)/g)].map(range =>
      range.slice(1).map(hex => parseInt(hex, 16)),
    ),
  }));
  const isIcon = code => (code >= 0xe000 && code <= 0xf8ff) || code >= 0xf0000;

  for (const weight of ['400', '500', '700']) {
    const pair = faces.filter(face => face.weight === weight);
    assert.deepEqual(
      pair.map(face => face.text),
      [true, false],
    );
    const ranges = pair
      .flatMap(face => face.ranges.map(range => [...range, face.text]))
      .sort((a, b) => a[0] - b[0]);
    let next = 0;
    for (const [from, to, text] of ranges) {
      assert.equal(from, next, 'gap or overlap between the two files');
      assert.equal(isIcon(from), !text);
      assert.equal(isIcon(to), !text);
      next = to + 1;
    }
    assert.equal(next, 0x110000);
  }
});

test('site and isolated editor share the family without programming ligatures', () => {
  const global = read('src/styles/global.css').toString();
  const page = read('src/pages/editor.astro').toString();
  const editor = read('src/scripts/editor/index.js').toString();
  assert.match(global, /@import '\.\/fonts.css'/);
  assert.match(page, /import '\.\.\/styles\/fonts.css'/);
  for (const text of [global, page, editor]) {
    assert.ok(text.includes('FiraMono Nerd Font'));
    assert.ok(!text.includes('Fira Code'));
  }
  assert.match(editor, /fontLigatures: false/);
  assert.match(editor, /remeasureFonts\(\)/);
  assert.match(global, /font-variant-ligatures: none/);
  assert.match(page, /font-variant-ligatures: none/);
});

test('redistribution notices and icon provenance remain available', () => {
  assert.match(
    read(`${directory}/LICENSE`).toString(),
    /Mozilla Foundation and Telefonica/,
  );
  assert.match(
    read(`${directory}/UPSTREAM-README.md`).toString(),
    /Font Logos.*unlicensed/,
  );
  assert.match(
    read(`${directory}/FONT-LOGOS-LICENSE`).toString(),
    /public domain/,
  );
  assert.match(
    read(`${directory}/NERD-FONTS-LICENSE`).toString(),
    /patched fonts/,
  );
});
