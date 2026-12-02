import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatArrival, formatArrivalDate, GAME_TIME_ZONE, parseArrival } from '../src/match/parse.ts';

// Real values from the de251 sample page (ms-world).
const clock = { nowMs: 1783770672928, utcOffsetSec: 7200 };

// arrival string -> countdown shown in the "Ankunft in" column (seconds). Arrival ≈ now + countdown.
const cases: Array<[string, number]> = [
  ['heute um 14:18:55:127', 27 * 60 + 43], // 0:27:43
  ['heute um 22:38:17:561', 8 * 3600 + 47 * 60 + 5], // 8:47:05
  ['morgen um 14:59:25:232', 25 * 3600 + 8 * 60 + 13], // 25:08:13
  ['morgen um 22:33:28:588', 32 * 3600 + 42 * 60 + 16], // 32:42:16
  ['am 13.07. um 10:57:54:419', 45 * 3600 + 6 * 60 + 42], // 45:06:42
  ['am 16.07. um 20:58:18:964', 127 * 3600 + 7 * 60 + 6], // 127:07:06
];

for (const [text, countdownSec] of cases) {
  test(`parseArrival "${text}"`, () => {
    const parsed = parseArrival(text, clock);
    assert.notEqual(parsed, null, 'should parse');
    const expected = clock.nowMs + countdownSec * 1000;
    // Countdown is second-truncated and arrival carries ms, so allow ~2s slack.
    assert.ok(
      Math.abs(parsed! - expected) < 2000,
      `arrival ${parsed} vs now+countdown ${expected} (diff ${parsed! - expected}ms)`,
    );
  });
}

test('parseArrival second-precision (non-ms) arrival', () => {
  const parsed = parseArrival('heute um 14:18:55', clock);
  assert.notEqual(parsed, null);
  assert.equal(parsed! % 1000, 0, 'no ms component');
});

test('parseArrival returns null for non-arrival text', () => {
  assert.equal(parseArrival('N/A', clock), null);
});

// Every arrival string of the sample page survives the round trip through an epoch.
for (const [text] of cases) {
  test(`formatArrival writes "${text}" back`, () => {
    assert.equal(formatArrival(parseArrival(text, clock)!, clock), text);
  });
}

// Summer time ends on 2026-10-25 and starts on 2027-03-28.
const beforeWinterTime = { nowMs: Date.UTC(2026, 9, 24, 10), utcOffsetSec: 7200, timeZone: GAME_TIME_ZONE };
const beforeSummerTime = { nowMs: Date.UTC(2027, 2, 27, 10), utcOffsetSec: 3600, timeZone: GAME_TIME_ZONE };

test('an arrival behind a change to winter time uses the offset of that day', () => {
  const epoch = Date.UTC(2026, 9, 26, 9);
  assert.equal(parseArrival('am 26.10. um 10:00:00', beforeWinterTime), epoch);
  assert.equal(formatArrival(epoch, beforeWinterTime), 'am 26.10. um 10:00:00');
});

test('an arrival behind a change to summer time uses the offset of that day', () => {
  const epoch = Date.UTC(2027, 2, 29, 8);
  assert.equal(parseArrival('am 29.03. um 10:00:00', beforeSummerTime), epoch);
  assert.equal(formatArrival(epoch, beforeSummerTime), 'am 29.03. um 10:00:00');
});

test('an arrival shortly after the change, on the day itself', () => {
  assert.equal(parseArrival('morgen um 03:30:00', beforeWinterTime), Date.UTC(2026, 9, 25, 2, 30));
});

test('an arrival before the change keeps the current offset', () => {
  assert.equal(parseArrival('heute um 14:00:00', beforeWinterTime), Date.UTC(2026, 9, 24, 12));
});

test('formatArrival leaves out milliseconds when there are none', () => {
  assert.equal(formatArrival(parseArrival('heute um 14:18:55', clock)!, clock), 'heute um 14:18:55');
});

test('formatArrivalDate writes the date even for today and tomorrow', () => {
  assert.equal(formatArrivalDate(parseArrival('heute um 14:18:55:127', clock)!, clock), '11.07. 14:18:55:127');
  assert.equal(formatArrivalDate(parseArrival('morgen um 14:59:25', clock)!, clock), '12.07. 14:59:25');
});

test('formatArrivalDate uses the offset of the arrival day', () => {
  assert.equal(formatArrivalDate(Date.UTC(2026, 9, 26, 9), beforeWinterTime), '26.10. 10:00:00');
});
