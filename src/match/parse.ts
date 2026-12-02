// Converts between the game's arrival string and an epoch. No DOM access.

export interface ServerClock {
  /** Real epoch (ms) of "now" on the server (game_data.time_generated). */
  nowMs: number;
  /** Server timezone offset from UTC at `nowMs` in seconds (global server_utc_diff, e.g. 7200 for UTC+2). */
  utcOffsetSec: number;
  /** IANA zone whose daylight saving shifts apply to other moments. Without it the offset is constant. */
  timeZone?: string;
}

/** The zone of the die-staemme.de servers, the only market the script runs on. */
export const GAME_TIME_ZONE = 'Europe/Berlin';

const zoneFormatters = new Map<string, Intl.DateTimeFormat>();

function zoneOffsetMs(epochMs: number, timeZone: string): number {
  let formatter = zoneFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    zoneFormatters.set(timeZone, formatter);
  }
  const part = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(formatter.formatToParts(epochMs).find((candidate) => candidate.type === type)?.value);
  const wallClock = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
    part('second'),
  );
  return wallClock - Math.floor(epochMs / 1000) * 1000;
}

/** The server's offset from UTC at `epochMs`: its current one, moved by any daylight saving shift since. */
function utcOffsetMsAt(epochMs: number, clock: ServerClock): number {
  const current = clock.utcOffsetSec * 1000;
  if (!clock.timeZone) return current;
  return current + zoneOffsetMs(epochMs, clock.timeZone) - zoneOffsetMs(clock.nowMs, clock.timeZone);
}

// "heute um 14:18:55:127" / "morgen um 14:59:25" / "am 13.07. um 10:57:54:419". Milliseconds optional.
const ARRIVAL_RE = /(?:(heute|morgen)|am\s+(\d{1,2})\.(\d{1,2})\.)\s*um\s*(\d{1,2}):(\d{2}):(\d{2})(?::(\d{1,3}))?/i;

/**
 * Parse a game arrival string to an epoch in ms. Self-describing: reads whatever precision the string
 * carries (full ms on ms-worlds, second-precision otherwise). Returns null if the text doesn't match.
 */
export function parseArrival(text: string, clock: ServerClock): number | null {
  const match = text.match(ARRIVAL_RE);
  if (!match) return null;

  const relDay = match[1]?.toLowerCase();
  const dd = match[2];
  const mm = match[3];
  const hh = Number(match[4]);
  const min = Number(match[5]);
  const ss = Number(match[6]);
  const ms = match[7] ? Number(match[7].padEnd(3, '0')) : 0;
  const offsetMs = clock.utcOffsetSec * 1000;
  const toEpoch = (y: number, m: number, d: number): number => {
    const wallClock = Date.UTC(y, m, d, hh, min, ss, ms);
    return wallClock - utcOffsetMsAt(wallClock - offsetMs, clock);
  };

  // Shift "now" by the server offset so getUTC* reads the server wall clock.
  const localNow = new Date(clock.nowMs + offsetMs);
  let year = localNow.getUTCFullYear();
  let month = localNow.getUTCMonth();
  let day = localNow.getUTCDate();

  if (relDay === 'morgen') {
    day += 1;
  } else if (dd && mm) {
    month = Number(mm) - 1;
    day = Number(dd);
    // No year in the string: pick the upcoming occurrence.
    if (toEpoch(year, month, day) < clock.nowMs) year += 1;
  }
  // "heute" or default: today's date as-is. Date.UTC normalises day/month overflow (e.g. morgen -> next month).

  return toEpoch(year, month, day);
}

/**
 * Format an epoch the way the game writes an arrival, e.g. "heute um 14:18:55:127". Milliseconds are
 * only written when there are any, so second-precision worlds read like the game's own columns.
 */
export function formatArrival(epochMs: number, clock: ServerClock): string {
  const { arrival, date, time } = serverMoment(epochMs, clock);
  const today = new Date(clock.nowMs + clock.utcOffsetSec * 1000);
  const dayDiff = Math.round(
    (Date.UTC(arrival.getUTCFullYear(), arrival.getUTCMonth(), arrival.getUTCDate()) -
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())) /
      86_400_000,
  );

  if (dayDiff === 0) return `heute um ${time}`;
  if (dayDiff === 1) return `morgen um ${time}`;
  return `am ${date} um ${time}`;
}

/**
 * Format an epoch as a fixed server-time date, e.g. "11.07. 14:18:55:127": unlike {@link formatArrival} it reads
 * the same on any later day. Milliseconds as in {@link formatArrival}.
 */
export function formatArrivalDate(epochMs: number, clock: ServerClock): string {
  const { date, time } = serverMoment(epochMs, clock);
  return `${date} ${time}`;
}

function serverMoment(epochMs: number, clock: ServerClock): { arrival: Date; date: string; time: string } {
  const arrival = new Date(epochMs + utcOffsetMsAt(epochMs, clock));
  const pad = (value: number, length = 2): string => String(value).padStart(length, '0');
  const ms = arrival.getUTCMilliseconds();
  return {
    arrival,
    date: `${pad(arrival.getUTCDate())}.${pad(arrival.getUTCMonth() + 1)}.`,
    time:
      `${pad(arrival.getUTCHours())}:${pad(arrival.getUTCMinutes())}:${pad(arrival.getUTCSeconds())}` +
      (ms > 0 ? `:${pad(ms, 3)}` : ''),
  };
}
