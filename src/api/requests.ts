// The requests the script makes, on the client for the TW Forge base URL of the loader config.
// Nothing outlives the page: every page load asks the backend again, so what changed in TW Forge shows up on the next
// reload. Within one page a request is only made once, because the hovers ask for the same report or dossier every
// time the pointer passes over them.

import { getApiKey } from '../config.ts';
import { gameData } from '../env.ts';
import { ApiError, createApiClient } from './client.ts';
import type { BattleReport, IncomingAttack, VillageDossier } from './types.ts';

/** Restricts the incoming attacks to those against one player, or those from or onto one village. */
export type AttackScope = { defenderId: number } | { villageId: number };

/** Whether the request failed because the API key is missing, invalid or lacks the permission. */
export function isAuthError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

const ATTACKS_PAGE_SIZE = 1000;
// Far beyond what one player has incoming at once; only stops a misbehaving backend from looping forever.
const ATTACKS_MAX_PAGES = 20;

/** In-flight and finished requests of this page, keyed by API key and request. */
const requests = new Map<string, Promise<unknown>>();

/**
 * Fetch every still-upcoming incoming attack the user may see within the scope, soonest arrival first.
 * Includes attacks imported by other users.
 */
export function fetchIncomingAttacks(scope: AttackScope): Promise<IncomingAttack[]> {
  const filter = 'defenderId' in scope ? { 'defender-id': [scope.defenderId] } : { 'village-id': [scope.villageId] };
  return once(`attacks?${JSON.stringify(filter)}`, async (apiKey) => {
    const attacks: IncomingAttack[] = [];
    for (let page = 0; page < ATTACKS_MAX_PAGES; page++) {
      const result = await client(apiKey).request('get', '/analyser/tw/worlds/{world}/incoming-attacks', {
        path: { world: gameData().world },
        query: { page, size: ATTACKS_PAGE_SIZE, ...filter },
      });
      attacks.push(...result.content);
      if (page + 1 >= result.totalPages) break;
    }
    return attacks;
  });
}

export function fetchVillageDossier(villageId: number): Promise<VillageDossier> {
  return once(`dossier/${villageId}`, (apiKey) =>
    client(apiKey).request('get', '/reports/tw/worlds/{world}/villages/{villageId}/dossier', {
      path: { world: gameData().world, villageId },
    }),
  );
}

/** Fetch one stored battle report in full, already redacted by the backend. */
export function fetchBattleReport(reportId: number): Promise<BattleReport> {
  return once(`report/${reportId}`, (apiKey) =>
    client(apiKey).request('get', '/reports/tw/worlds/{world}/reports/{reportId}', {
      path: { world: gameData().world, reportId },
    }),
  );
}

/** Validate an API key without changing the saved key. */
export async function checkApiConnection(apiKey: string): Promise<void> {
  await client(apiKey.trim()).request('get', '/analyser/tw/worlds/{world}/incoming-attacks', {
    path: { world: gameData().world },
    query: { size: 1 },
  });
}

function client(apiKey: string) {
  return createApiClient(window.TWForgeConfig?.baseUrl, () => apiKey);
}

/** Runs `load` once per page and API key; a failed request is forgotten, so the next caller retries. */
function once<T>(name: string, load: (apiKey: string) => Promise<T>): Promise<T> {
  const apiKey = getApiKey();
  if (!apiKey) return Promise.reject(new ApiError(401, undefined));

  const key = `${apiKey}|${name}`;
  const existing = requests.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const request = load(apiKey);
  requests.set(key, request);
  request.catch(() => requests.delete(key));
  return request;
}
