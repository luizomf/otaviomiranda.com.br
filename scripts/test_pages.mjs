// Smoke checks on the built pages. Needs a `dist/`: run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as cheerio from 'cheerio';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const load = page =>
  cheerio.load(readFileSync(path.join(dist, page, 'index.html')));
const hrefs = ($, selector) =>
  $(selector)
    .map((_, link) => $(link).attr('href'))
    .get();
const isBuilt = href => existsSync(path.join(dist, href, 'index.html'));

test('home shows every section, the newest posts and the courses', () => {
  const $ = load('/');
  const sections = $('main > section, main > footer')
    .map((_, section) => $(section).attr('id'))
    .get();

  assert.deepEqual(sections, [
    'section-hero',
    'courses',
    'coupon',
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
