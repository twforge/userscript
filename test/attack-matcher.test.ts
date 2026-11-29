import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAttackMatcher, type MatchableAttack } from '../src/match/attack-matcher.ts';
import { readLinkedId } from '../src/match/row-facts.ts';

const ARRIVAL = '2026-07-11T12:18:55.127Z';
const ARRIVAL_MS = Date.parse(ARRIVAL);

function attack(over: Partial<MatchableAttack>): MatchableAttack {
  return { commandId: 1, sourceId: 10, targetId: 20, arrival: ARRIVAL, attackCount: 1, ...over };
}

const row = { targetId: 20, sourceId: 10, arrivalMs: ARRIVAL_MS };

test('the command id matches exactly, without reading the row', () => {
  const train = attack({ attackCount: 3 });
  const match = createAttackMatcher([train]);

  assert.equal(
    match(1, () => assert.fail('row facts are not needed')),
    train,
  );
});

test('the other rows of identical attacks fall back onto the entry, as often as it has spare attacks', () => {
  const train = attack({ attackCount: 3 });
  const match = createAttackMatcher([train]);

  assert.equal(
    match(2, () => row),
    train,
  );
  assert.equal(
    match(3, () => row),
    train,
  );
  assert.equal(
    match(4, () => row),
    undefined,
  );
});

test('an entry for a single attack never takes a foreign row', () => {
  const match = createAttackMatcher([attack({})]);

  assert.equal(
    match(2, () => row),
    undefined,
  );
});

test('an entry without command id is not a fallback target', () => {
  const match = createAttackMatcher([attack({ commandId: undefined, attackCount: 2 })]);

  assert.equal(
    match(2, () => row),
    undefined,
  );
});

test('target, source and arrival all have to fit', () => {
  const match = createAttackMatcher([attack({ attackCount: 4 })]);

  assert.equal(
    match(2, () => ({ ...row, targetId: 21 })),
    undefined,
  );
  assert.equal(
    match(2, () => ({ ...row, sourceId: 11 })),
    undefined,
  );
  assert.equal(
    match(2, () => ({ ...row, arrivalMs: ARRIVAL_MS + 1 })),
    undefined,
  );
});

test('a row without source matches on target and arrival', () => {
  const train = attack({ attackCount: 2 });
  const match = createAttackMatcher([train]);

  assert.equal(
    match(2, () => ({ targetId: 20, arrivalMs: ARRIVAL_MS })),
    train,
  );
});

test('two fitting entries are ambiguous and match nothing', () => {
  const match = createAttackMatcher([
    attack({ commandId: 1, sourceId: 10, attackCount: 2 }),
    attack({ commandId: 5, sourceId: 11, attackCount: 2 }),
  ]);

  assert.equal(
    match(2, () => ({ targetId: 20, arrivalMs: ARRIVAL_MS })),
    undefined,
  );
});

test('a row showing whole seconds matches an arrival with milliseconds', () => {
  const train = attack({ attackCount: 2 });
  const match = createAttackMatcher([train]);

  assert.equal(
    match(2, () => ({ ...row, arrivalMs: ARRIVAL_MS - 127 })),
    train,
  );
});

test('reads an id from the link to a game screen', () => {
  const root = {
    querySelector: (selector: string) =>
      selector.includes('info_village')
        ? { getAttribute: () => '/game.php?village=6627&screen=info_village&id=6627' }
        : null,
  } as unknown as ParentNode;

  assert.equal(readLinkedId(root, 'info_village', 'id'), 6627);
  assert.equal(readLinkedId(root, 'overview', 'village'), null);
});
