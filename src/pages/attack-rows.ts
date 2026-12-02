// Puts TW Forge's rating marker into the first cell of the game's attack rows.

import type { IncomingAttack } from '../api/types.ts';
import { serverClock } from '../env.ts';
import { createAttackMatcher } from '../match/attack-matcher.ts';
import { readCommandId } from '../match/command-id.ts';
import { readWidgetRowFacts } from '../match/row-facts.ts';

export interface MarkedRow {
  row: HTMLTableRowElement;
  attack: IncomingAttack;
}

/**
 * Gives every row an attack is found for a marker, replacing one from an earlier run so a row never
 * carries two. Nothing re-runs it when the game re-renders the rows on its own. Returns the rows that
 * got a marker.
 */
export function markAttackRows(
  rows: Iterable<HTMLTableRowElement>,
  findAttack: (row: HTMLTableRowElement) => IncomingAttack | undefined,
  createMarker: (attack: IncomingAttack) => HTMLElement,
): MarkedRow[] {
  const marked: MarkedRow[] = [];
  for (const row of rows) {
    const attack = findAttack(row);
    const cell = row.cells[0];
    if (!attack || !cell) continue;

    cell.querySelector('.twf-wrap')?.remove();
    cell.appendChild(createMarker(attack));
    marked.push({ row, attack });
  }
  return marked;
}

/**
 * {@link markAttackRows} over the game's incoming-commands widget of one village. Rows without a
 * command id are matched by their facts, which needs the village. Returns how many rows got a marker.
 */
export function markCommandWidget(
  widget: HTMLElement,
  attacks: IncomingAttack[],
  villageId: number | undefined,
  createMarker: (attack: IncomingAttack) => HTMLElement,
): number {
  const match = createAttackMatcher(attacks);
  const clock = serverClock();
  return markAttackRows(
    widget.querySelectorAll<HTMLTableRowElement>('tr.command-row'),
    (row) => match(readCommandId(row), () => (villageId == null ? null : readWidgetRowFacts(row, villageId, clock))),
    createMarker,
  ).length;
}
