/**
 * Checks the built pictures: `dist/_astro` holds what someone still loads, no less.
 *
 * Fails when:
 *   - a page, the feed or a card names a file the build didn't publish;
 *   - the feed links a picture of a post that the rule in shared-pictures.ts doesn't
 *     cover: it would go offline as soon as the post left the feed;
 *   - an original that feed readers or old social cards hold is gone (which posts
 *     those are: src/utils/shared-pictures.ts).
 * Pictures that nothing uses only waste space, so here they are a warning; the
 * pull request checks (test:pages) refuse them.
 */
import { globSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import yaml from 'js-yaml';
import { Marked } from 'marked';
import {
  hadOriginalAsCard,
  wasInPictureFeed,
} from '../src/utils/shared-pictures.ts';

const SITE = 'https://otaviomiranda.com.br';
// What the feed can link: src/pages/rss.xml.ts, lowercase like there.
const PICTURE = /\.(?:png|jpe?g|gif|webp|avif|tiff|svg)$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/** The addresses in a page's attributes, `srcset` included. Prose doesn't count. */
function addressesIn($) {
  const addresses = [];
  for (const element of $('*').toArray()) {
    for (const [name, value] of Object.entries(element.attribs ?? {})) {
      if (!value.includes('/_astro/')) continue;
      addresses.push(
        ...(name.endsWith('srcset')
          ? value.split(',').map(entry => entry.trim().split(/\s+/)[0])
          : [value.trim()]),
      );
    }
  }
  return addresses;
}

/** Built files under `_astro/` that pages and the feed name, with who names each. */
function linkedFiles(dist) {
  const linked = new Map();
  const uncovered = [];
  const add = (addresses, from) => {
    for (const address of addresses) {
      if (!URL.canParse(address, SITE)) continue;
      const { origin, pathname } = new URL(address, SITE);
      const file = decodeURIComponent(pathname).slice(1);
      if (origin === SITE && file.startsWith('_astro/') && !linked.has(file))
        linked.set(file, from);
    }
  };
  for (const page of globSync('**/*.html', { cwd: dist }))
    add(
      addressesIn(cheerio.load(readFileSync(path.join(dist, page), 'utf8'))),
      page,
    );
  const feed = cheerio.load(readFileSync(path.join(dist, 'rss.xml'), 'utf8'), {
    xml: true,
  });
  for (const item of feed('item').toArray()) {
    const addresses = addressesIn(
      cheerio.load(feed(item).find('content\\:encoded').text()),
    );
    add(addresses, 'rss.xml');
    if (
      addresses.length > 0 &&
      !wasInPictureFeed(new Date(feed(item).find('pubDate').text()))
    )
      uncovered.push(feed(item).find('link').text());
  }
  return { linked, uncovered };
}

/** Source files whose originals the outside world was given, with the reason. */
function sharedOriginals(posts) {
  const shared = new Map();
  for (const file of globSync('**/*.md', { cwd: posts })) {
    const text = readFileSync(path.join(posts, file), 'utf8');
    const front = FRONTMATTER.exec(text);
    if (!front) throw new Error(`${file}: no frontmatter`);
    const { date, image } = yaml.load(front[1]) ?? {};
    const published = new Date(date);
    if (!date || Number.isNaN(published.getTime()))
      throw new Error(`${file}: no date, so no telling who has its pictures`);

    const pictures = [];
    const marked = new Marked();
    marked.walkTokens(marked.lexer(text.slice(front[0].length)), token => {
      if (token.type === 'image') pictures.push(token.href);
    });
    const wanted = wasInPictureFeed(published) ? pictures : [];
    if (hadOriginalAsCard(published)) {
      // The card was `image`, whatever way it's written, or the post's first picture.
      if (image) wanted.push(`images/${path.basename(image)}`);
      wanted.push(pictures.find(picture => picture.startsWith('./images/')));
    }
    for (const picture of wanted) {
      if (!picture || /^(?:[a-z][a-z\d+.-]*:|\/)/i.test(picture)) continue;
      const source = path.join(posts, path.dirname(file), picture);
      // The feed leaves out a picture it can't find, so nobody has it.
      if (
        PICTURE.test(source) &&
        statSync(source, { throwIfNoEntry: false })?.isFile()
      )
        shared.set(source, file);
    }
  }
  return shared;
}

export function inspectPictures({ dist, posts }) {
  const { linked, uncovered } = linkedFiles(dist);
  const built = globSync('_astro/**/*', { cwd: dist }).filter(file =>
    statSync(path.join(dist, file)).isFile(),
  );
  const missing = [...linked]
    .filter(([file]) => !built.includes(file))
    .map(([file, from]) => `${from} -> /${file}`);

  // Originals are published byte for byte, as name.hash.ext. Two equal files share
  // one address, so a new post's copy of an old picture could rename the old one.
  const bySize = Map.groupBy(
    built.filter(file => PICTURE.test(file)),
    file => statSync(path.join(dist, file)).size,
  );
  const lost = [];
  const kept = new Set();
  for (const [source, post] of sharedOriginals(posts)) {
    const bytes = readFileSync(source);
    const copies = (bySize.get(bytes.length) ?? []).filter(
      file =>
        path.basename(file).startsWith(`${path.parse(source).name}.`) &&
        readFileSync(path.join(dist, file)).equals(bytes),
    );
    if (copies.length === 0)
      lost.push(`${post}: ${path.relative(posts, source)}`);
    copies.forEach(file => kept.add(file));
  }

  const code = globSync('_astro/**/*.{css,js}', { cwd: dist })
    .map(file => readFileSync(path.join(dist, file), 'utf8'))
    .join('\n');
  const unused = built.filter(
    file =>
      PICTURE.test(file) &&
      !linked.has(file) &&
      !kept.has(file) &&
      !code.includes(path.basename(file)),
  );
  return {
    missing,
    lost,
    uncovered,
    unused,
    linked: linked.size,
    kept: kept.size,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(import.meta.dirname, '..');
  const { missing, lost, uncovered, unused, linked, kept } = inspectPictures({
    dist: path.join(root, 'dist'),
    posts: path.join(root, 'src/content/posts'),
  });
  if (unused.length > 0)
    console.warn(`Published but used by nothing:\n- ${unused.join('\n- ')}`);
  if (missing.length > 0)
    console.error(`Named but not published:\n- ${missing.join('\n- ')}`);
  if (lost.length > 0)
    console.error(
      `Feed readers or old shares load these originals, and they are gone:\n- ${lost.join('\n- ')}`,
    );
  if (uncovered.length > 0)
    console.error(
      `In the feed, but dated before FEED_PICTURES_SINCE in shared-pictures.ts:\n- ${uncovered.join('\n- ')}`,
    );
  if (missing.length + lost.length + uncovered.length > 0) process.exit(1);
  console.log(
    `Pictures validated: ${linked} linked, ${kept} kept for old links.`,
  );
}
