import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CSV_HEADER, serializeAttackRow } from '../src/features/attack-export-csv.ts';

test('declares the stable TW Forge CSV columns', () => {
  assert.equal(CSV_HEADER, 'commandId,source,target,player,arrivalEpochMilli,size,name');
});

test('serializes command ids and RFC-4180-quotes a renamed attack', () => {
  const line = serializeAttackRow({
    commandId: '444',
    source: '111',
    target: '222',
    player: '333',
    arrival: 1783779535127,
    size: 'MEDIUM',
    name: 'Off, "sicher"',
  });

  assert.equal(line, '444,111,222,333,1783779535127,MEDIUM,"Off, ""sicher"""');
});
