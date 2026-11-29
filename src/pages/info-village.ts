// screen=info_village — the dossier, placed where the page already has a home for each part: facts
// under the village's own data, notes in the game's notes panel, reports above the report list. Own
// villages get badges in the game's incoming-command widget, foreign villages a widget of our own.

import { fetchIncomingAttacks, fetchVillageDossier } from '../api/requests.ts';
import type { IncomingAttack, VillageDossier } from '../api/types.ts';
import { getApiKey } from '../config.ts';
import { gameData } from '../env.ts';
import { dopplerCounter } from '../match/source-count.ts';
import { parseInfoVillageId } from '../match/village-id.ts';
import { showApiFeedback } from './api-feedback.ts';
import { markCommandWidget } from './attack-rows.ts';
import { apiLoaders } from './loaders.ts';
import { renderFacts, renderNotes } from '../ui/dossier-facts.ts';
import { embedChampionReports, renderChampionReports, renderLatestReports } from '../ui/dossier-reports.ts';
import { renderForeignAttacks } from '../ui/foreign-attacks.ts';
import { createRatingBadge } from '../ui/rating-badge.ts';
import { attachRichHover } from '../ui/rich-tooltip.ts';
import { injectStyles } from '../ui/styles.ts';

const NOTES_ID = 'twf-village-notes';
const FACTS_ID = 'twf-village-facts';
const CHAMPIONS_ID = 'twf-village-champions';
const LATEST_REPORTS_ID = 'twf-village-latest-reports';
const FOREIGN_ATTACKS_ID = 'twf-village-attacks';

export async function runInfoVillage(): Promise<void> {
  const villageId = parseInfoVillageId(window.location.href);
  if (villageId == null) {
    console.warn('[twforge] info_village page has no valid village id');
    return;
  }

  const mount = findVillageDetailsColumn();
  if (!mount) {
    console.warn('[twforge] info_village page layout was not recognized');
    return;
  }
  if (!getApiKey()) {
    showApiFeedback(undefined, mount);
    return;
  }

  injectStyles();
  // Removing our foreign widget here also matters for the ownership check below: a second run would
  // otherwise mistake it for the game's and treat a foreign village as an own one.
  for (const id of [NOTES_ID, FACTS_ID, CHAMPIONS_ID, LATEST_REPORTS_ID, FOREIGN_ATTACKS_ID]) {
    window.document.getElementById(id)?.remove();
  }

  // The game renders this widget for every own village, even when another one is selected in
  // game_data, so its presence is the ownership signal; comparing village ids is not.
  const nativeIncomingWidget = window.document.getElementById('commands_incomings');
  const playerId = gameData().player?.id;

  // On an own village all attacks against the player, so the doppler count is the same as on the
  // incomings screen. A foreign village's attacks are only known through the village itself.
  const [dossierResult, attacksResult] = await Promise.allSettled([
    fetchVillageDossier(villageId),
    fetchIncomingAttacks(nativeIncomingWidget && playerId != null ? { defenderId: playerId } : { villageId }),
  ]);

  if (dossierResult.status === 'fulfilled') {
    const dossier = dossierResult.value;
    insertNotes(dossier);
    insertFacts(dossier);
    insertLatestReports(dossier);
    insertChampionReports(dossier, villageId);
  } else {
    console.error('[twforge] failed to fetch village dossier', dossierResult.reason);
    showApiFeedback(dossierResult.reason, mount);
  }

  if (attacksResult.status === 'rejected') {
    console.error('[twforge] failed to fetch incoming attacks', attacksResult.reason);
    showApiFeedback(attacksResult.reason, mount);
    return;
  }

  // The village filter also yields the attacks this village sends itself.
  const attacks = attacksResult.value.filter((attack) => attack.targetId === villageId);
  if (nativeIncomingWidget) {
    enrichExistingRows(nativeIncomingWidget, attacks, dopplerCounter(attacksResult.value), villageId);
  } else if (attacks.length > 0) {
    const table = renderForeignAttacks(attacks, dopplerCounter(attacks), villageId, apiLoaders);
    table.id = FOREIGN_ATTACKS_ID;
    mount.prepend(table);
  }
}

/** The right-hand details column shared by own and foreign village pages. */
function findVillageDetailsColumn(): HTMLElement | null {
  const content = window.document.getElementById('content_value');
  if (!content) return window.document.getElementById('contentContainer');

  const detailsAnchor =
    window.document.getElementById('commands_incomings') ?? window.document.getElementById('own_village_note');
  const anchoredColumn = detailsAnchor?.closest<HTMLElement>('td[valign="top"]');
  if (anchoredColumn) return anchoredColumn;

  // Village pages without notes or commands: the column next to the table with the embedded map.
  const villageInfoTable = window.document.getElementById('embedmap_village')?.closest('table');
  const infoColumn = villageInfoTable?.closest<HTMLTableCellElement>('td[valign="top"]');
  const layoutRow = infoColumn?.parentElement;
  if (layoutRow) {
    const columns = Array.from(layoutRow.children).filter((element) => element.tagName === 'TD');
    if (columns.length >= 2) return columns[1] as HTMLElement;
  }
  return content;
}

/** Under the game's own notes panel, where a player already looks for what is known about a village. */
function insertNotes(dossier: VillageDossier): void {
  const block = renderNotes(dossier.notes);
  if (!block) return;
  block.id = NOTES_ID;

  // The notes panel is found by its edit link rather than by position or wording.
  const nativeNotes = window.document
    .querySelector<HTMLElement>('[onclick*="VillageInfo.Notes.toggleEdit"]')
    ?.closest('table');
  if (nativeNotes) {
    const cell = nativeNotes.insertRow().insertCell();
    cell.className = 'twf-notes-cell';
    cell.appendChild(block);
    return;
  }
  // Foreign villages have no notes panel.
  findVillageDetailsColumn()?.prepend(block);
}

function insertFacts(dossier: VillageDossier): void {
  const mapCell = window.document.getElementById('embedmap_village') as HTMLTableCellElement | null;
  const table = mapCell?.closest('table');
  const body = table?.tBodies[0];
  if (!table || !body) return;

  const row = window.document.createElement('tr');
  row.id = FACTS_ID;
  const cell = window.document.createElement('td');
  cell.colSpan = mapCell?.colSpan ?? 2;
  cell.className = 'twf-facts-cell';
  cell.appendChild(renderFacts(dossier, apiLoaders));
  row.appendChild(cell);

  // Below the tribe row, not under the map: it keeps the cell order of this table intact. Snipe
  // scripts address the coordinates positionally — singleVillageSnipe.js reads
  // `#content_value table table td:eq(2)` — so a row inserted above them hands those scripts the
  // wrong text. Anything appended after the existing rows is invisible to that kind of lookup.
  const tribeRow = table.querySelector('a[href*="screen=info_ally"]')?.closest('tr');
  if (tribeRow && tribeRow.parentElement === body) tribeRow.insertAdjacentElement('afterend', row);
  else body.appendChild(row);
}

/**
 * The champion reports get the full content width: a report's unit table is 9 columns wide by the
 * game's own measurements, and two of them side by side do not fit into the details column.
 */
function insertChampionReports(dossier: VillageDossier, villageId: number): void {
  if (!dossier.reports.bestTroop && !dossier.reports.bestDefense) return;

  const anchor =
    outermostBlockOf(window.document.getElementById('embedmap_village')) ??
    window.document.getElementById('report_table');
  if (!anchor) return;
  const table = renderChampionReports(dossier, villageId);
  table.id = CHAMPIONS_ID;
  anchor.insertAdjacentElement('afterend', table);
  void embedChampionReports(table, dossier, apiLoaders);
}

/**
 * Directly above the game's report list but outside its form, so the game's "select all" and delete
 * never sweep up our rows. Without reports of the village the game omits that list; then they follow
 * the village layout.
 */
function insertLatestReports(dossier: VillageDossier): void {
  const block = renderLatestReports(dossier, apiLoaders);
  if (!block) return;
  block.id = LATEST_REPORTS_ID;

  const reportForm = window.document.getElementById('report_table');
  if (reportForm) {
    reportForm.insertAdjacentElement('beforebegin', block);
    return;
  }
  outermostBlockOf(window.document.getElementById('embedmap_village'))?.insertAdjacentElement('afterend', block);
}

/** The child of #content_value that contains the element: the level where the full content width starts. */
function outermostBlockOf(element: Element | null): Element | null {
  const content = window.document.getElementById('content_value');
  if (!element || !content?.contains(element)) return null;

  let current: Element = element;
  while (current.parentElement && current.parentElement !== content) {
    current = current.parentElement;
  }
  return current.parentElement === content ? current : null;
}

function enrichExistingRows(
  widget: HTMLElement,
  attacks: IncomingAttack[],
  dopplerOf: (attack: IncomingAttack) => number,
  villageId: number,
): void {
  const matched = markCommandWidget(widget, attacks, villageId, (attack) => {
    const badge = createRatingBadge(attack.rating, dopplerOf(attack), false);
    attachRichHover(badge, attack, dopplerOf(attack), apiLoaders);
    return badge;
  });
  console.log(`[twforge] info_village: ${attacks.length} attacks → ${matched} matched in the native widget`);
}
