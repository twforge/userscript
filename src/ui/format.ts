// Labels for times and counts. Times are in server time like everything the game itself shows.
//
// The rule everywhere: never print a bare clock time for something that may be days old. "Stand
// 14:37" reads as "just now" no matter how old the report actually is, which is exactly the wrong
// impression for a fact whose whole value lies in how fresh it is.

import { serverClock, serverNowMs } from '../env.ts';
import { formatArrival, GAME_TIME_ZONE } from '../match/parse.ts';

/** Compact count, e.g. 6000 -> "6k", 3200 -> "3.2k". */
export function formatK(value: number): string {
  return value >= 1000 ? `${Math.round(value / 100) / 10}k` : String(value);
}

/** An ISO timestamp from the API, written the way the game writes arrivals. */
export function gameArrival(iso: string): string {
  return formatArrival(Date.parse(iso), serverClock());
}

/** Date and time, always both. For places where the exact moment is the point. */
export function fullMoment(value: string): string {
  return new Date(value).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short', timeZone: GAME_TIME_ZONE });
}

/** {@link fullMoment} down to the second. */
export function exactMoment(value: string): string {
  return new Date(value).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'medium', timeZone: GAME_TIME_ZONE });
}

/** A span of time in words, coarse on purpose — minutes stop mattering once it is days ago. */
export function humanDuration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes} Min.`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return rest === 0 ? `${hours} Std.` : `${hours} Std. ${rest} Min.`;
  }
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return rest === 0 ? `${days} Tg.` : `${days} Tg. ${rest} Std.`;
}

/** How long ago a moment was, measured on the server clock. */
export function timeAgo(value: string): string {
  const ms = serverNowMs() - Date.parse(value);
  return ms < 60_000 ? 'gerade eben' : `vor ${humanDuration(ms)}`;
}
