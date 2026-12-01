import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRenameName, splitRenamedName } from '../src/features/rename.ts';
import type { IncomingAttack } from '../src/api/types.ts';

// 12:00 server time (UTC+2) on 2026-07-11.
const clock = { nowMs: Date.UTC(2026, 6, 11, 10, 0, 0), utcOffsetSec: 7200 };

function attack(over: Partial<IncomingAttack>): IncomingAttack {
  return {
    id: 1,
    name: 'Angriff',
    sourceId: 1,
    targetId: 1,
    sourceX: 480,
    sourceY: 655,
    arrival: '2026-07-11T12:18:55Z',
    sendTime: '2026-07-11T11:00:00Z',
    unit: 'light',
    attackerName: 'JanBam',
    attackerId: 1577344226,
    actions: [],
    attackCount: 1,
    rating: { attackSize: 'MEDIUM', isOffensive: true, watchtowerDetected: true, units: {} },
    ...over,
  };
}

function rename(over: Partial<IncomingAttack>, template: string, name = 'Ramme', doppler = 1): string {
  return buildRenameName(attack(over), template, name, doppler, clock);
}

const LARGE = { rating: { attackSize: 'LARGE', isOffensive: true } } as const;

test('keeps the name and puts the template between the markers', () => {
  assert.equal(rename({}, '{size} | {wt}'), 'Ramme » Mittel | WT «');
});

test('renaming again replaces only what stands between the markers', () => {
  const first = rename({}, '{size} | {doppler} | {wt}', 'Ramme', 2);
  assert.equal(first, 'Ramme » Mittel | 2 | WT «');
  assert.equal(rename(LARGE, '{size} | {doppler}', first, 3), 'Ramme » Groß | 3 «');
});

test('what the player added after the closing marker is kept', () => {
  assert.equal(rename(LARGE, '{size}', 'Ramme » Mittel « gedefft'), 'Ramme » Groß « gedefft');
});

test('a name that already is the result comes back unchanged, so it can be skipped', () => {
  const renamed = `${rename({}, '{size} | {wt}')} gedefft`;
  assert.equal(rename({}, '{size} | {wt}', renamed), renamed);
});

test('without a closing marker everything after the opening one is replaced', () => {
  assert.equal(rename(LARGE, '{size}', 'Ramme » Mittel | 2'), 'Ramme » Groß «');
});

test('a template that yields nothing removes the markers and keeps both sides', () => {
  assert.equal(rename({ rating: undefined }, '{size}', 'Ramme » Mittel « gedefft'), 'Ramme gedefft');
});

test('templates from before the markers still work: {name} stays empty', () => {
  assert.equal(rename({}, '{name} | {size} | {wt}'), 'Ramme » Mittel | WT «');
});

test('splits a name into the parts the script keeps', () => {
  assert.deepEqual(splitRenamedName('Ramme » Groß | 2 « gedefft'), { before: 'Ramme', after: 'gedefft' });
  assert.deepEqual(splitRenamedName('Ramme | alter Zusatz'), { before: 'Ramme | alter Zusatz', after: '' });
});

test('empty middle placeholder does not leave a double pipe', () => {
  const noWt = { rating: { attackSize: 'SMALL', isOffensive: false } } as const;
  assert.equal(rename(noWt, '{size} | {wt} | {unit}'), 'Ramme » Klein | LKav «');
});

test('defensive source renders as Fake', () => {
  const fake = { rating: { attackSize: 'SMALL', isOffensive: false, defensiveSourceVillage: true } } as const;
  assert.equal(rename(fake, '{size} | {coord}'), 'Ramme » Fake | 480|655 «');
});

test('arrival is written as a fixed date in server time, so the name still holds on a later day', () => {
  assert.equal(rename({}, '{arrival}'), 'Ramme » 11.07. 14:18:55 «');
  assert.equal(rename({ arrival: '2026-07-12T12:18:55.127Z' }, '{arrival}'), 'Ramme » 12.07. 14:18:55:127 «');
});

test('unit key maps to a short label', () => {
  assert.equal(rename({ unit: 'axe' }, '{unit}'), 'Ramme » Axt «');
});

test('doppler shows the count only when greater than one', () => {
  assert.equal(rename({}, '{size} | {doppler}', 'Ramme', 3), 'Ramme » Mittel | 3 «');
  assert.equal(rename({}, '{size} | {doppler}', 'Ramme', 1), 'Ramme » Mittel «');
});
