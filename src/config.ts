// User-editable settings, changed in the game's settings dialog and persisted in localStorage (per browser, per world
// subdomain). Only deviations from the defaults are stored, so a later change of a default still takes effect for
// every setting the player has left alone.

import { worldHasWatchtower } from './env.ts';

const KEYS = {
  apiKey: 'twforge.apiKey',
  renameTemplate: 'twforge.renameTemplate',
  overviewEnabled: 'twforge.page.overview',
  infoVillageEnabled: 'twforge.page.infoVillage',
  incomingsEnabled: 'twforge.page.incomings',
} as const;

export type ScriptPage = 'overview' | 'infoVillage' | 'incomings';

const PAGE_KEYS: Record<ScriptPage, string> = {
  overview: KEYS.overviewEnabled,
  infoVillage: KEYS.infoVillageEnabled,
  incomings: KEYS.incomingsEnabled,
};

/** The watchtower marker only on watchtower worlds. */
function defaultRenameTemplate(): string {
  return worldHasWatchtower() ? '{size} | {doppler} | {wt}' : '{size} | {doppler}';
}

export function getApiKey(): string | null {
  return window.localStorage.getItem(KEYS.apiKey);
}

export function setApiKey(key: string): void {
  window.localStorage.setItem(KEYS.apiKey, key.trim());
}

/** The template that applies for an entered one: an empty entry means the default. */
export function resolveRenameTemplate(template: string): string {
  return template.trim() || defaultRenameTemplate();
}

export function getRenameTemplate(): string {
  return resolveRenameTemplate(window.localStorage.getItem(KEYS.renameTemplate) ?? '');
}

export function setRenameTemplate(template: string): void {
  storeDeviation(KEYS.renameTemplate, resolveRenameTemplate(template), defaultRenameTemplate());
}

/** Every page is on unless the player turned it off. */
export function isPageEnabled(page: ScriptPage): boolean {
  return window.localStorage.getItem(PAGE_KEYS[page]) !== '0';
}

export function setPageEnabled(page: ScriptPage, enabled: boolean): void {
  storeDeviation(PAGE_KEYS[page], enabled ? '1' : '0', '1');
}

function storeDeviation(key: string, value: string, fallback: string): void {
  if (value === fallback) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, value);
}
