import { test } from 'node:test';
import assert from 'node:assert/strict';

const fakeWindow: { game_data?: { link_base_pure: string } } = {
  game_data: { link_base_pure: '/game.php?village=6627&t=4711&screen=' },
};
(globalThis as Record<string, unknown>)['window'] = fakeWindow;

const { mapUrl, playerUrl, villageUrl } = await import('../src/ui/game-links.ts');

test('links keep the active village and the sitter parameter of the game', () => {
  assert.equal(villageUrl(12), '/game.php?village=6627&t=4711&screen=info_village&id=12');
  assert.equal(playerUrl(34), '/game.php?village=6627&t=4711&screen=info_player&id=34');
  assert.equal(mapUrl(500, 501), '/game.php?village=6627&t=4711&screen=map&x=500&y=501');
});

test('without the game data the link still reaches the screen', () => {
  const gameData = fakeWindow.game_data;
  delete fakeWindow.game_data;
  try {
    assert.equal(villageUrl(12), '/game.php?screen=info_village&id=12');
  } finally {
    fakeWindow.game_data = gameData;
  }
});
