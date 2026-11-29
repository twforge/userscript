import type { RowFacts } from './attack-matcher.ts';
import { parseArrival, type ServerClock } from './parse.ts';

/** A row of the incomings overview. The source is left out when the player hid its column. */
export function readIncomingsRowFacts(row: HTMLTableRowElement, clock: ServerClock): RowFacts | null {
  const targetId = readLinkedId(row, 'overview', 'village');
  const sourceId = readLinkedId(row, 'info_village', 'id') ?? undefined;
  const arrivalMs = readRowArrival(row, clock);
  return targetId == null || arrivalMs == null ? null : { targetId, sourceId, arrivalMs };
}

/** A row of a village's incoming-command widget, which shows the arrival only. */
export function readWidgetRowFacts(row: HTMLTableRowElement, villageId: number, clock: ServerClock): RowFacts | null {
  const arrivalMs = readRowArrival(row, clock);
  return arrivalMs == null ? null : { targetId: villageId, arrivalMs };
}

/**
 * The arrival of a command row: the first cell reading as a game arrival. The command's own cell is
 * skipped, since a renamed attack may carry an arrival in its label.
 */
export function readRowArrival(row: HTMLTableRowElement, clock: ServerClock): number | null {
  for (const cell of row.cells) {
    if (cell.querySelector('.quickedit')) continue;
    const arrival = parseArrival(cell.textContent ?? '', clock);
    if (arrival != null) return arrival;
  }
  return null;
}

/** A numeric query parameter of the first link in `root` to exactly the given game screen, not a prefix of it. */
export function readLinkedId(root: ParentNode, screen: string, param: string): number | null {
  const href = root
    .querySelector<HTMLAnchorElement>(`a[href$="screen=${screen}"], a[href*="screen=${screen}&"]`)
    ?.getAttribute('href');
  if (!href) return null;
  const value = Number(new URLSearchParams(href.split('?')[1] ?? '').get(param));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
