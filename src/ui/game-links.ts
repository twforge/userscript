// Links into the game's own screens.
//
// Everything the Forge names — a village, a player, a pair of coordinates — already has a page in the
// game, and a player expects to be able to click it there. These links start from the game's own link
// base, which carries the selected village and, while sitting another account, its `t` parameter.
//
// They are deliberately plain in-game links: same tab, no rel/target. Deep links into the web app are
// a different thing, see portal-links.ts.

function gameUrl(screen: string, params: Record<string, number>): string {
  const base = window.game_data?.link_base_pure ?? '/game.php?screen=';
  const query = Object.entries(params)
    .map(([key, value]) => `&${key}=${value}`)
    .join('');
  return `${base}${screen}${query}`;
}

export function villageUrl(villageId: number): string {
  return gameUrl('info_village', { id: villageId });
}

export function playerUrl(playerId: number): string {
  return gameUrl('info_player', { id: playerId });
}

/** Centres the map on the coordinates — the same link the game offers as "Karte zentrieren". */
export function mapUrl(x: number, y: number): string {
  return gameUrl('map', { x, y });
}

// The id is typed as required by the contract but taken as optional here on purpose: the script is
// deployed separately from the API, so a client running against an older backend would otherwise
// build links ending in "id=undefined". Without an id the name is simply shown as text.
export function villageLink(label: string, villageId: number | undefined): HTMLElement {
  return villageId == null ? plain(label) : gameLink(villageUrl(villageId), label);
}

export function playerLink(label: string, playerId: number | undefined): HTMLElement {
  return playerId == null ? plain(label) : gameLink(playerUrl(playerId), label);
}

export function coordLink(x: number, y: number): HTMLAnchorElement {
  return gameLink(mapUrl(x, y), `${x}|${y}`);
}

function plain(label: string): HTMLElement {
  const node = window.document.createElement('span');
  node.textContent = label;
  return node;
}

function gameLink(href: string, label: string): HTMLAnchorElement {
  const link = window.document.createElement('a');
  link.href = href;
  link.textContent = label;
  return link;
}
