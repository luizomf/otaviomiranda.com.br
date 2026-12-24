import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  comparePostsByDateDesc,
  getEntryDateLabel,
  getEntryDateTimeAttr,
  getEntrySortDate,
} from '../src/utils/post-date.ts';
import { getEntryHref, getEntrySlugPath } from '../src/utils/post-path.ts';
import { getCouponExpiryLabel, isCouponActive } from '../src/config/coupon.ts';
import { isWrittenByOtavio } from '../src/utils/post-author.ts';
import {
  hadOriginalAsCard,
  wasInPictureFeed,
} from '../src/utils/shared-pictures.ts';

const post = (id, date) => ({ id, data: { date } });

test('post URLs drop the content file name', () => {
  assert.equal(getEntrySlugPath(post('2026/my-post/text')), '2026/my-post');
  assert.equal(getEntrySlugPath(post('2018/old-post/texto')), '2018/old-post');
  assert.equal(getEntryHref(post('2026/my-post/text')), '/2026/my-post/');
});

test('post URLs keep "text" anywhere but the end', () => {
  assert.equal(
    getEntrySlugPath(post('2026/text/plain-text')),
    '2026/text/plain-text',
  );
});

test('dates are shown in São Paulo time, whatever the build machine uses', () => {
  const lateEvening = post('2026/a/text', new Date('2026-03-02T01:30:00Z'));

  assert.equal(getEntryDateLabel(lateEvening), '01/03/2026');
  assert.equal(getEntryDateTimeAttr(lateEvening), '2026-03-02T01:30:00.000Z');
});

test('a post without a valid date falls back to the year in its path', () => {
  const undated = post('2018/a/text', new Date('nope'));

  assert.equal(getEntryDateLabel(undated), '2018');
  assert.equal(getEntryDateTimeAttr(undated), '2018-01-01T00:00:00.000Z');
});

test('a post without date or year sorts last and shows no date', () => {
  const unknown = post('drafts/a/text');

  assert.equal(getEntrySortDate(unknown).getTime(), 0);
  assert.equal(getEntryDateLabel(unknown), undefined);
  assert.equal(getEntryDateTimeAttr(unknown), undefined);
});

test('posts sort newest first, ties broken by path', () => {
  const sameDay = new Date('2026-01-02T12:00:00Z');
  const posts = [
    post('2025/old/text', new Date('2025-01-01T12:00:00Z')),
    post('2026/a/text', sameDay),
    post('2026/b/text', sameDay),
  ];

  assert.deepEqual(
    posts.sort(comparePostsByDateDesc).map(({ id }) => id),
    ['2026/b/text', '2026/a/text', '2025/old/text'],
  );
});

// These dates are history: moving one breaks pictures that others still load.
test('the posts whose original pictures are out there', () => {
  assert.ok(wasInPictureFeed(new Date('2026-08-10T05:15:33-03:00')));
  assert.ok(wasInPictureFeed(new Date('2030-01-01')));
  assert.ok(!wasInPictureFeed(new Date('2026-07-31')));
  assert.ok(hadOriginalAsCard(new Date('2026-04-25T23:00:00-03:00')));
  assert.ok(!hadOriginalAsCard(new Date('2026-04-27')));
});

test('the coupon is on the home until its date, and says that date', () => {
  const coupon = {
    code: 'TEST',
    expiresAt: new Date('2026-06-08T21:14:00-03:00'),
  };

  assert.ok(isCouponActive(coupon, new Date('2026-06-09T00:13:59Z')));
  assert.ok(!isCouponActive(coupon, new Date('2026-06-09T00:14:00Z')));
  assert.equal(getCouponExpiryLabel(coupon), 'Expira em 08/06/2026 às 21h14');
});

test('only the posts signed by Otávio are his', () => {
  const by = author => isWrittenByOtavio({ data: { author } });

  assert.ok(by('Otávio Miranda'));
  assert.ok(by('Luiz Otávio Miranda'));
  assert.ok(!by('The Paper LLM'));
});
