// TW Forge's list of the attacks on a foreign village, wearing the game's clothes.
//
// Snipe scripts pick a landing time by clicking a command row, and they address it structurally:
// singleVillageSnipe.js binds to `#commands_incomings table tbody tr.command-row` and reads the
// arrival out of `td:eq(1)`. The game only renders that widget for a player's own villages, so on a
// foreign one those scripts find nothing at all. Emitting the same container id, the same row class
// and the same first two columns makes them work against our data. Our extra columns come after the
// two the game defines.

import type { IncomingAttack } from '../api/types.ts';

import { unitLabel } from '../labels.ts';
import { gameImage, headerCell, textElement } from './dom.ts';
import { gameArrival } from './format.ts';
import { playerLink, villageLink } from './game-links.ts';
import type { Loaders } from './loaders.ts';
import { createRatingBadge } from './rating-badge.ts';
import { attachRichHover } from './rich-tooltip.ts';

export function renderForeignAttacks(
  attacks: IncomingAttack[],
  dopplerOf: (attack: IncomingAttack) => number,
  villageId: number,
  loaders: Loaders,
): HTMLTableElement {
  const table = window.document.createElement('table');
  table.className = 'vis twf-attack-table';
  const outer = table.createTBody();
  outer.insertRow().appendChild(headerCell('Eintreffend · TW Forge'));
  const container = outer.insertRow().insertCell();

  const commands = window.document.createElement('div');
  commands.id = 'commands_incomings';
  commands.className = 'commands-container';
  commands.dataset['type'] = 'towards_village';
  commands.dataset['village'] = String(villageId);
  commands.dataset['commands'] = String(attacks.reduce((sum, attack) => sum + attack.attackCount, 0));

  const inner = window.document.createElement('table');
  inner.className = 'vis twf-foreign-attack-table';
  const head = inner.createTHead().insertRow();
  for (const label of ['Befehl', 'Ankunft', 'Herkunft', 'Angreifer', 'Bewertung']) {
    head.appendChild(headerCell(label));
  }

  const body = inner.createTBody();
  for (const attack of attacks) {
    // One row per command, as in the game's own widget: an entry may stand for several identical attacks.
    for (let i = 0; i < attack.attackCount; i++) appendRow(body, attack, dopplerOf(attack), loaders);
  }

  commands.appendChild(inner);
  container.appendChild(commands);
  return table;
}

function appendRow(body: HTMLTableSectionElement, attack: IncomingAttack, doppler: number, loaders: Loaders): void {
  const row = body.insertRow();
  row.className = 'command-row';

  // Column 0 and 1 are the game's: the command itself, then its arrival. Nothing may move them.
  const command = row.insertCell();
  command.append(
    gameImage('command/attack.webp', 'Angriff', 'twf-report-icon'),
    textElement('div', unitLabel(attack.unit), 'twf-attack-unit'),
  );
  row.insertCell().textContent = gameArrival(attack.arrival);

  row.insertCell().appendChild(villageLink(`${attack.sourceX}|${attack.sourceY}`, attack.sourceId));
  row.insertCell().appendChild(playerLink(attack.attackerName, attack.attackerId));
  const badge = createRatingBadge(attack.rating, doppler, false);
  attachRichHover(badge, attack, doppler, loaders);
  row.insertCell().appendChild(badge);
}
