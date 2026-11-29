import { test } from 'node:test';
import assert from 'node:assert/strict';

(globalThis as Record<string, unknown>)['window'] = {};

const { humanDuration, timeAgo } = await import('../src/ui/format.ts');

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

test('durations get coarser the longer they are', () => {
  assert.equal(humanDuration(5 * 60_000), '5 Min.');
  assert.equal(humanDuration(2 * 3600_000), '2 Std.');
  assert.equal(humanDuration(2 * 3600_000 + 15 * 60_000), '2 Std. 15 Min.');
  assert.equal(humanDuration(24 * 3600_000), '1 Tg.');
  assert.equal(humanDuration(27 * 3600_000), '1 Tg. 3 Std.');
});

test('time ago reads "gerade eben" under a minute and abbreviates the unit otherwise', () => {
  assert.equal(timeAgo(ago(10_000)), 'gerade eben');
  assert.equal(timeAgo(ago(24 * 3600_000)), 'vor 1 Tg.');
  assert.equal(timeAgo(ago(3 * 24 * 3600_000)), 'vor 3 Tg.');
});
