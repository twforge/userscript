import assert from 'node:assert/strict';
import test from 'node:test';

import { parseInfoVillageId } from '../src/match/village-id.ts';

test('reads a valid village id without depending on parameter order', () => {
  assert.equal(parseInfoVillageId('https://de250.die-staemme.de/game.php?screen=info_village&id=12345'), 12345);
  assert.equal(parseInfoVillageId('https://de250.die-staemme.de/game.php?id=77&screen=info_village'), 77);
});

test('rejects missing, non-positive and malformed village ids', () => {
  assert.equal(parseInfoVillageId('https://de250.die-staemme.de/game.php?screen=info_village'), null);
  assert.equal(parseInfoVillageId('https://de250.die-staemme.de/game.php?id=0'), null);
  assert.equal(parseInfoVillageId('https://de250.die-staemme.de/game.php?id=12x'), null);
  assert.equal(parseInfoVillageId('https://de250.die-staemme.de/game.php?id=9007199254740992'), null);
});
