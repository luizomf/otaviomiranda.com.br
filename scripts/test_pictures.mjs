// The guard of the published pictures, on small made-up builds.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { inspectPictures } from './check_pictures.mjs';

const root = mkdtempSync(path.join(tmpdir(), 'site-pictures-test-'));
after(() => rmSync(root, { recursive: true, force: true }));

const post = (date, body, image = '') =>
  `---\ntitle: 'Post'\ndate: ${date}\n${image && `image: '${image}'\n`}---\n\n${body}\n`;
const feed = (html, date = '2026-09-05') =>
  `<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><item><link>/post/</link><pubDate>${date}</pubDate><content:encoded>${html
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')}</content:encoded></item></channel></rss>`;

let count = 0;
function inspect({ dist = {}, posts = {} }) {
  const site = path.join(root, String(count++));
  const files = {
    'dist/rss.xml': feed(''),
    'posts/2026/none/text.md': post('2026-05-01', 'No pictures.'),
  };
  for (const [name, data] of Object.entries(dist)) files[`dist/${name}`] = data;
  for (const [name, data] of Object.entries(posts))
    files[`posts/${name}`] = data;
  for (const [name, data] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, name)), { recursive: true });
    writeFileSync(path.join(site, name), data);
  }
  const { missing, lost, uncovered, unused } = inspectPictures({
    dist: path.join(site, 'dist'),
    posts: path.join(site, 'posts'),
  });
  return { missing, lost, uncovered, unused };
}
const fine = { missing: [], lost: [], uncovered: [], unused: [] };

test('a picture that a page, a card or the feed names must be published', () => {
  const page =
    '<meta property="og:image" content="https://otaviomiranda.com.br/_astro/card.jpg">' +
    '<img src="/_astro/a%20b.webp" srcset="/_astro/s.webp 640w, /_astro/l.webp 1280w">';
  const dist = {
    'index.html': page,
    'rss.xml': feed('<img src="https://otaviomiranda.com.br/_astro/feed.jpg">'),
  };
  assert.deepEqual(inspect({ dist }).missing, [
    'index.html -> /_astro/card.jpg',
    'index.html -> /_astro/a b.webp',
    'index.html -> /_astro/s.webp',
    'index.html -> /_astro/l.webp',
    'rss.xml -> /_astro/feed.jpg',
  ]);
  for (const name of ['card.jpg', 'a b.webp', 's.webp', 'l.webp', 'feed.jpg'])
    dist[`_astro/${name}`] = name;
  assert.deepEqual(inspect({ dist }), fine);
});

test("prose and other sites' addresses are not ours to publish", () => {
  const page =
    '<p>Astro writes to /_astro/photo.jpg</p><img src="https://example.test/_astro/x.jpg">';
  assert.deepEqual(inspect({ dist: { 'index.html': page } }), fine);
});

test('a post that has been in the feed keeps the originals of its pictures', () => {
  const posts = {
    '2026/fed/text.md': post(
      '2026-08-10T05:15:33-03:00',
      '![x](./images/x.jpg)',
    ),
    '2026/fed/images/x.jpg': 'original',
  };
  assert.deepEqual(inspect({ posts }).lost, [
    '2026/fed/text.md: 2026/fed/images/x.jpg',
  ]);
  assert.deepEqual(
    inspect({ posts, dist: { '_astro/x.hash.jpg': 'original' } }),
    fine,
  );
  assert.equal(
    inspect({ posts, dist: { '_astro/x.hash.jpg': 'ORIGINAL' } }).lost.length,
    1,
    'same size, other bytes',
  );
  assert.equal(
    inspect({ posts, dist: { '_astro/copy.hash.jpg': 'original' } }).lost
      .length,
    1,
    'same bytes, published under another name',
  );
});

test('a post from when cards were originals keeps its card, however written', () => {
  for (const image of [
    './images/x.jpg',
    'https://otaviomiranda.com.br/content/posts/2026/old/images/x.jpg',
  ]) {
    const posts = {
      '2026/old/text.md': post('2026-04-24', '![y](./images/y.jpg)', image),
      '2026/old/images/x.jpg': 'card',
      '2026/old/images/y.jpg': 'first',
    };
    assert.equal(inspect({ posts }).lost.length, 2);
  }
});

test('an original nobody was given is unused', () => {
  const posts = {
    '2026/quiet/text.md': post('2026-06-01', '![x](./images/x.jpg)'),
    '2026/quiet/images/x.jpg': 'original',
  };
  const dist = { '_astro/x.hash.jpg': 'original' };
  assert.deepEqual(inspect({ posts, dist }), {
    ...fine,
    unused: ['_astro/x.hash.jpg'],
  });
});

test('the feed links pictures only of posts that the rule covers', () => {
  const dist = {
    'rss.xml': feed('<img src="/_astro/x.jpg">', '2026-07-20'),
    '_astro/x.jpg': 'original',
  };
  assert.deepEqual(inspect({ dist }), { ...fine, uncovered: ['/post/'] });
});

test('a picture the feed never carried is not missed', () => {
  const posts = {
    '2026/fed/text.md': post('2026-09-01', '![x](./images/X.JPG)'),
    '2026/fed/images/X.JPG': 'original',
  };
  assert.deepEqual(inspect({ posts }), fine);
});

test('a post without a date stops the check', () => {
  assert.throws(
    () => inspect({ posts: { '2026/a/text.md': '---\ntitle: a\n---\n' } }),
    /no date/,
  );
});
