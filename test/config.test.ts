import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map<string, string>();
const buildings: Record<string, string> = { watchtower: '1' };
const fakeWindow = {
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  },
  game_data: { world: 'de250', screen: 'settings', village: { id: 1, name: '', x: 0, y: 0, buildings } },
};
(globalThis as Record<string, unknown>)['window'] = fakeWindow;

const config = await import('../src/config.ts');

beforeEach(() => storage.clear());

test('every page is on and the built-in template applies until the player changes them', () => {
  assert.equal(config.isPageEnabled('incomings'), true);
  assert.equal(config.isPageEnabled('overview'), true);
  assert.equal(config.getRenameTemplate(), '{size} | {doppler} | {wt}');
});

test('the built-in template has the watchtower marker only on watchtower worlds', () => {
  delete buildings['watchtower'];
  try {
    assert.equal(config.getRenameTemplate(), '{size} | {doppler}');
  } finally {
    buildings['watchtower'] = '1';
  }
});

test('a setting changed in the game wins over the default', () => {
  config.setPageEnabled('incomings', false);
  config.setRenameTemplate('{unit}');

  assert.equal(config.isPageEnabled('incomings'), false);
  assert.equal(config.getRenameTemplate(), '{unit}');
});

test('saving the default stores nothing, so a later change of the default still applies', () => {
  config.setPageEnabled('overview', true);
  config.setRenameTemplate('{size} | {doppler} | {wt}');

  assert.equal(storage.size, 0);
});

test('an empty rename template falls back to the default', () => {
  config.setRenameTemplate('{size}');
  config.setRenameTemplate('   ');

  assert.equal(storage.size, 0);
  assert.equal(config.getRenameTemplate(), '{size} | {doppler} | {wt}');
});

test('an empty rename template stored earlier falls back to the default too', () => {
  storage.set('twforge.renameTemplate', '');

  assert.equal(config.getRenameTemplate(), '{size} | {doppler} | {wt}');
});

test('the API key is stored trimmed', () => {
  config.setApiKey(' abc ');

  assert.equal(config.getApiKey(), 'abc');
});
