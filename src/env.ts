// Access to the game's page globals (typed in globals.d.ts) and the loader config.

import { twforgeBaseUrl } from './api/client.ts';
import { GAME_TIME_ZONE, type ServerClock } from './match/parse.ts';

/** Base URL for the game's unit icons (falls back to empty so the img alt text still shows). */
export function imageBase(): string {
  return window.image_base ?? '';
}

export function gameData(): GameData {
  const data = window.game_data;
  if (!data) throw new Error('game_data is missing: not a Tribal Wars game page?');
  return data;
}

/** The TW Forge web app the loader points at, for deep links. */
export function twforgeBase(): string {
  return twforgeBaseUrl(window.TWForgeConfig?.baseUrl);
}

/**
 * The units of the current world, in game order. Worlds differ (archers, paladins), and a report
 * table only lines up with the game's when it uses the same columns — so prefer what the page says.
 */
export function worldUnits(fallback: readonly string[]): readonly string[] {
  const units = window.game_data?.units;
  return units && units.length > 0 ? units : fallback;
}

/** The server clock, for turning displayed arrival strings into exact timestamps. */
export function serverClock(): ServerClock {
  return {
    nowMs: gameData().time_generated ?? Date.now(),
    utcOffsetSec: window.server_utc_diff ?? 0,
    timeZone: GAME_TIME_ZONE,
  };
}

const scriptStartedAt = Date.now();

/** The server's current time, going by the page's generation time rather than the player's clock. */
export function serverNowMs(): number {
  return (window.game_data?.time_generated ?? scriptStartedAt) + Date.now() - scriptStartedAt;
}

/**
 * Whether the current world has watchtowers. Heuristic: the watchtower building only appears in a
 * village's building set on watchtower worlds. Not yet verified on a world without watchtowers.
 */
export function worldHasWatchtower(): boolean {
  const buildings = gameData().village?.buildings;
  return buildings != null && 'watchtower' in buildings;
}
