/**
 * Which posts gave the address of a picture's original file to the outside world.
 *
 * Pages show resized copies, so Astro deletes an original at the end of the build
 * unless something read its `src`. Feed readers and old social cards still load
 * these from here, long after the page or the feed stopped naming them.
 * scripts/check_pictures.mjs fails the build when one goes missing.
 */

// The feed links originals since 2026-09-05 (#216), when its oldest post was from
// August 10. Readers keep old items, so a post stays here after leaving the feed.
const FEED_PICTURES_SINCE = new Date('2026-08-01T00:00:00-03:00');

// Until 2026-04-25 a post's social card was the original; since then it's a copy.
const ORIGINAL_CARDS_UNTIL = new Date('2026-04-26T00:00:00-03:00');

export const wasInPictureFeed = (date: Date) => date >= FEED_PICTURES_SINCE;

export const hadOriginalAsCard = (date: Date) => date < ORIGINAL_CARDS_UNTIL;
