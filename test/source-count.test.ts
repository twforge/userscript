import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dopplerCounter } from '../src/match/source-count.ts';

test('counts attacks sharing the same source village', () => {
  const dopplerOf = dopplerCounter([
    { sourceX: 500, sourceY: 501, attackCount: 1 },
    { sourceX: 500, sourceY: 501, attackCount: 1 },
    { sourceX: 499, sourceY: 498, attackCount: 1 },
  ]);

  assert.equal(dopplerOf({ sourceX: 500, sourceY: 501, attackCount: 1 }), 2);
  assert.equal(dopplerOf({ sourceX: 499, sourceY: 498, attackCount: 1 }), 1);
});

test('an entry standing for several identical attacks counts each of them', () => {
  const dopplerOf = dopplerCounter([
    { sourceX: 500, sourceY: 501, attackCount: 4 },
    { sourceX: 500, sourceY: 501, attackCount: 1 },
  ]);

  assert.equal(dopplerOf({ sourceX: 500, sourceY: 501, attackCount: 1 }), 5);
});

test('a source outside the counted attacks counts as one', () => {
  const dopplerOf = dopplerCounter([{ sourceX: 500, sourceY: 501, attackCount: 2 }]);

  assert.equal(dopplerOf({ sourceX: 1, sourceY: 2, attackCount: 1 }), 1);
});
