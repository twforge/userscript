import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexByCommandId, readCommandId } from '../src/match/command-id.ts';

test('indexes only ratings carrying a game command id', () => {
  const withId = { commandId: 42, name: 'csv' };
  const index = indexByCommandId([withId, { commandId: undefined, name: 'sos' }]);

  assert.equal(index.size, 1);
  assert.equal(index.get(42), withId);
});

test('reads the command id from the row quickedit container', () => {
  const row = {
    querySelector: () => ({ dataset: { id: '987654321' } }),
  } as unknown as ParentNode;

  assert.equal(readCommandId(row), 987654321);
});

test('rejects an invalid command id', () => {
  const row = {
    querySelector: () => ({ dataset: { id: 'invalid' } }),
  } as unknown as ParentNode;

  assert.equal(readCommandId(row), null);
});

test('rejects an absent or empty command id', () => {
  const withoutQuickedit = { querySelector: () => null } as unknown as ParentNode;
  const withEmptyId = {
    querySelector: () => ({ dataset: { id: '' } }),
  } as unknown as ParentNode;

  assert.equal(readCommandId(withoutQuickedit), null);
  assert.equal(readCommandId(withEmptyId), null);
});
