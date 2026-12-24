// Smoke checks on the built pages. Needs a `dist/`: run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { imageMetadata } from 'astro/assets/utils';
import * as cheerio from 'cheerio';
import tokyoNight from '@shikijs/themes/tokyo-night';
import { READABLE_CODE_COLORS } from '../src/config/code-colors.mjs';
import { inspectPictures } from './check_pictures.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const load = page =>
  cheerio.load(readFileSync(path.join(dist, page, 'index.html')));
const hrefs = ($, selector) =>
  $(selector)
    .map((_, link) => $(link).attr('href'))
    .get();
const NEWEST_POST = hrefs(load('/blog/1/'), '#blog-archive li > a')[0];

// WCAG contrast of a code color on the code block's background.
const luminance = hex => {
  const [r, g, b] = hex
    .match(/\w{2}/g)
    .map(pair => parseInt(pair, 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = hex => (luminance(hex) + 0.05) / (luminance('#1a1b26') + 0.05);
const isBuilt = href => existsSync(path.join(dist, href, 'index.html'));

test('home shows every section, the newest posts and the courses', () => {
  const $ = load('/');
  const sections = $('main > section, main > footer')
    .map((_, section) => $(section).attr('id'))
    .get();

  // The coupon comes and goes with its date.
  const lasting = sections.filter(id => id !== 'coupon');
  assert.deepEqual(lasting, [
    'section-hero',
    'courses',
    'section-blog',
    'section-testimonials',
    'section-newsletter',
    'section-footer',
  ]);
  assert.ok($('#courses article a[href]').length > 0);

  const recent = hrefs($, '#section-blog li a');
  assert.equal(recent.length, 10);
  assert.deepEqual(recent, hrefs(load('/blog/1/'), '#blog-archive li > a'));
  assert.deepEqual(
    recent.filter(href => !isBuilt(href)),
    [],
  );
});

test('the archive links every post exactly once', () => {
  const pages = globSync('blog/*/index.html', { cwd: dist });
  const listed = pages.flatMap(file =>
    hrefs(load(path.dirname(file)), '#blog-archive li > a'),
  );
  const sources = globSync('src/content/posts/**/*.md', { cwd: root });

  assert.equal(listed.length, sources.length);
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual(
    listed.filter(href => !isBuilt(href)),
    [],
  );
});

test('archive pages link to their neighbours only', () => {
  const last = globSync('blog/*/index.html', { cwd: dist }).length;
  const neighbours = page =>
    hrefs(load(`/blog/${page}/`), '#blog-archive .pagination a').map(href =>
      href.replace(/\/$/, ''),
    );

  assert.deepEqual(neighbours(1), ['/blog/2']);
  assert.deepEqual(neighbours(2), ['/blog/1', '/blog/3']);
  assert.deepEqual(neighbours(last), [`/blog/${last - 1}`]);
});

test('a wrong address gets a page with a way out, kept out of search engines', () => {
  const $ = cheerio.load(readFileSync(path.join(dist, '404.html')));

  assert.equal($('h1').length, 1);
  assert.equal($('meta[name=robots]').attr('content'), 'noindex');
  assert.ok($('main a[href="/blog/1/"]').length > 0);
});

test('the tutorials page lists every post Otávio wrote, and no other', () => {
  const written = globSync('src/content/posts/**/*.md', { cwd: root })
    .filter(file =>
      /^author:.*Otávio Miranda/m.test(readFileSync(path.join(root, file))),
    )
    .map(file =>
      path.dirname(file).replace('src/content/posts', '').concat('/'),
    );
  const listed = hrefs(load('/tutoriais/'), '#tutorials li > a');

  assert.ok(listed.length > 30);
  assert.deepEqual(listed.toSorted(), written.toSorted());
  for (const page of ['/blog/1/', NEWEST_POST])
    assert.equal(load(page)('nav.nav a[href="/tutoriais/"]').length, 1, page);
  assert.equal(load('/')('main a[href="/tutoriais/"]').length, 1);
});

test('the search gives the posts of Otávio more weight than the news', () => {
  const posts = globSync('[0-9][0-9][0-9][0-9]/**/index.html', { cwd: dist });
  const weighted = posts.filter(
    file => load(path.dirname(file))('[data-pagefind-weight]').length,
  );

  assert.equal(
    weighted.length,
    hrefs(load('/tutoriais/'), '#tutorials li > a').length,
  );
});

test('/blog/ leads to the archive', () => {
  assert.equal(
    load('/blog/')('meta[http-equiv=refresh]').attr('content'),
    '0;url=/blog/1/',
  );
});

// The card looks for pictures in `images/`; without one it shows a course.
test('a post with a picture of its own is shared with it', () => {
  const posts = globSync('[0-9][0-9][0-9][0-9]/**/index.html', { cwd: dist });
  const wrong = posts.filter(file => {
    const $ = load(path.dirname(file));
    const card = $('meta[property="og:image"]').attr('content');
    return (
      $('.article img[src^="/_astro/"]').length > 0 &&
      !new URL(card).pathname.startsWith('/_astro/')
    );
  });

  assert.deepEqual(wrong, []);
});

// Astro stacks every frame of an animated GIF into one tall picture, while the page
// still gives the size of a single frame. Set `image:` in that post.
test('no share picture is a strip of GIF frames', async () => {
  const posts = globSync('[0-9][0-9][0-9][0-9]/**/index.html', { cwd: dist });
  const strips = [];
  for (const file of posts) {
    const card = load(path.dirname(file))('meta[property="og:image"]');
    const { pathname } = new URL(card.attr('content'));
    const picture = path.join(dist, decodeURIComponent(pathname));
    if (!existsSync(picture)) continue; // hosted elsewhere
    const { width, height } = await imageMetadata(readFileSync(picture));
    if (height > 2 * width) strips.push(file);
  }

  assert.deepEqual(strips, []);
});

test('links with the same text say where they go', () => {
  const $ = load('/');
  const names = $('main a[href]')
    .map((_, link) => $(link).attr('aria-label') ?? $(link).text().trim())
    .get();
  const targets = Map.groupBy(
    $('main a[href]').toArray(),
    (_, index) => names[index],
  );
  const vague = [...targets].filter(
    ([, links]) => new Set(links.map(link => $(link).attr('href'))).size > 1,
  );

  assert.deepEqual(
    vague.map(([name]) => name),
    [],
  );
});

test('posts link to their neighbours in the archive', () => {
  const [newest, second, third] = hrefs(
    load('/blog/1/'),
    '#blog-archive li > a',
  );
  const neighbours = post => {
    const $ = load(post);
    return [hrefs($, 'a[rel=prev]'), hrefs($, 'a[rel=next]')];
  };

  assert.deepEqual(neighbours(newest), [[second], []]);
  assert.deepEqual(neighbours(second), [[third], [newest]]);
});

// A picture copied from the dev server ("/_image?href=/@fs/...") lands here too.
test('every link and picture inside the site leads somewhere', () => {
  const site = 'https://otaviomiranda.com.br';
  const pages = new Map(
    globSync('**/*.html', { cwd: dist }).map(file => [
      `/${file.replace(/index\.html$/, '')}`,
      cheerio.load(readFileSync(path.join(dist, file))),
    ]),
  );
  const ids = new Map(
    [...pages].map(([page, $]) => [
      page,
      new Set(
        $('[id]')
          .map((_, element) => $(element).attr('id'))
          .get(),
      ),
    ]),
  );
  const dead = [];
  for (const [page, $] of pages) {
    $('a[href], img[src]').each((_, element) => {
      const target = $(element).attr('href') ?? $(element).attr('src');
      if (!URL.canParse(target, site + page)) {
        dead.push(`${page} -> ${target}`);
        return;
      }
      const { origin, pathname, hash } = new URL(target, site + page);
      if (origin !== site) return;
      const file = decodeURIComponent(pathname);
      const folder = file.endsWith('/') ? file : `${file}/`;
      const anchor = decodeURIComponent(hash.slice(1));
      const found = ids.has(folder)
        ? !anchor || ids.get(folder).has(anchor)
        : statSync(path.join(dist, file), { throwIfNoEntry: false })?.isFile();
      if (!found) dead.push(`${page} -> ${target}`);
    });
  }

  assert.deepEqual(dead, []);
});

// The site has 1 GB on GitHub Pages. A picture ends up here when no post names it, or
// when a page reads a property of an imported picture, which publishes its original.
test('every published picture is used', () => {
  const posts = path.join(root, 'src/content/posts');

  assert.deepEqual(inspectPictures({ dist, posts }).unused, []);
});

// An Astro or Vite upgrade that renames built files breaks every picture address that
// feed readers, shares and search engines hold. A feed
// original, an old card, a new card and a page's copy.
test('built pictures keep the names they were published under', () => {
  for (const name of [
    'claude-code-automatiza-permissoes-e-openclaw-tira-alguem-da-fila.BaefuxSk.jpg',
    'lgtm.DrehXNvo.jpg',
    'wireguard-1._lr78sL1_KOe1M.jpg',
    'lgtm.DrehXNvo_17L63j.webp',
  ])
    assert.ok(existsSync(path.join(dist, '_astro', name)), name);
});

test('every page has one h1 and its skip link lands on the content', () => {
  for (const page of ['/', '/blog/1/', '/contacts/', NEWEST_POST]) {
    const $ = load(page);
    // A post may bring a "# title" of its own; the page's is the first.
    if (page === NEWEST_POST) assert.ok($('h1').first().is('.post-title'));
    else assert.equal($('h1').length, 1, `${page}: h1`);

    const skip = $('a.skip-link').attr('href');
    if (page === '/')
      assert.equal(skip, undefined); // no navigation to skip
    else assert.equal($(skip).length, 1, `${page}: skip link target`);
  }
});

test('the search indexes posts, not the lists of posts', () => {
  const isIndexed = page => load(page)('[data-pagefind-body]').length === 1;

  assert.ok(isIndexed('/'));
  assert.ok(isIndexed('/contacts/'));
  assert.ok(isIndexed('/editor/'));
  assert.ok(isIndexed(NEWEST_POST));
  assert.ok(!isIndexed('/blog/1/'));
});

test('no color of the code theme is under the WCAG AA contrast', () => {
  const colors = tokyoNight.tokenColors
    .map(rule => rule.settings?.foreground?.toLowerCase())
    .filter(Boolean);
  const failing = colors
    .map(color => READABLE_CODE_COLORS[color] ?? color)
    .filter(color => contrast(color) < 4.5);

  assert.ok(colors.length > 30);
  assert.deepEqual(failing, [], 'add it to READABLE_CODE_COLORS');
});

test('posts use the readable code colors', () => {
  const posts = globSync('[0-9][0-9][0-9][0-9]/**/index.html', { cwd: dist });
  const html = posts
    .map(file => readFileSync(path.join(dist, file), 'utf8'))
    .join('');
  for (const color of Object.keys(READABLE_CODE_COLORS)) {
    assert.ok(!html.toLowerCase().includes(`style="color:${color}`), color);
  }
});

test('every post has one title, a date, comments and the site chrome', () => {
  const posts = globSync('[0-9][0-9][0-9][0-9]/**/index.html', { cwd: dist });
  assert.ok(posts.length > 0);

  for (const file of posts) {
    const $ = load(path.dirname(file));
    const body = $('#post-content');

    assert.ok($('.post-header h1').text().trim(), `${file}: title`);
    assert.ok(body.find('time[datetime]').length, `${file}: date`);
    assert.equal($('#giscus script').length, 1, `${file}: comments`);
    assert.equal($('nav.nav').length, 1, `${file}: navigation`);
    assert.equal($('#theme-mode').length, 1, `${file}: theme toggle`);
    assert.equal($('#section-footer').length, 1, `${file}: footer`);
  }
});
