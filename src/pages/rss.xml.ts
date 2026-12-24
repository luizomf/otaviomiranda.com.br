import rss from '@astrojs/rss';
import type { APIContext, ImageMetadata } from 'astro';
import { posix } from 'node:path';
import { getCollection } from 'astro:content';
import { Marked } from 'marked';
import { getEntryHref } from '../utils/post-path';
import { wasInPictureFeed } from '../utils/shared-pictures';

const RSS_POST_LIMIT = 30;

// Same extensions in scripts/check_pictures.mjs, which checks what the feed gave out.
const postImages = import.meta.glob<ImageMetadata>(
  '/src/content/posts/**/*.{png,jpg,jpeg,gif,webp,avif,tiff,svg}',
  { eager: true, import: 'default' },
);

function isHtmlComment(value: string): boolean {
  const trimmedValue = value.trim();
  return trimmedValue.startsWith('<!--') && trimmedValue.endsWith('-->');
}

export async function GET(context: APIContext) {
  const posts = await getCollection('posts');
  // Posts that left the feed are rendered too: reading their pictures' addresses
  // keeps those files online for the readers that stored the item.
  const everInFeed = posts
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .filter(
      (post, index) =>
        index < RSS_POST_LIMIT || wasInPictureFeed(post.data.date),
    );

  return rss({
    title: 'Otávio Miranda',
    description: 'Blog do Otávio Miranda — Tech, Linux e DevOps',
    site: context.site!.href,
    items: await Promise.all(
      everInFeed.map(async post => {
        const marked = new Marked({
          renderer: {
            html(token) {
              return isHtmlComment(token.text) ? '' : false;
            },
            link(token) {
              // Readers show the item away from the site, where /a/path/ leads nowhere.
              if (token.href.startsWith('/') && !token.href.startsWith('//'))
                token.href = new URL(token.href, context.site).href;
              return false;
            },
            image(token) {
              // Keep external and public-root references on Marked's normal path.
              if (/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(token.href)) return false;
              if (!post.filePath) return '';

              // Literal source-relative paths only; unknown references are optional.
              const key = posix.join(
                '/',
                posix.dirname(post.filePath),
                token.href,
              );
              const image = postImages[key];
              if (!image) return '';

              token.href = new URL(image.src, context.site).href;
              return false;
            },
          },
        });
        return {
          title: post.data.title,
          description: post.data.description,
          pubDate: post.data.date,
          link: getEntryHref(post),
          content: await marked.parse(post.body ?? ''),
        };
      }),
    ).then(items => items.slice(0, RSS_POST_LIMIT)),
  });
}
