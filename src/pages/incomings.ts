// screen=overview_villages&mode=incomings — a rating badge on every attack row TW Forge knows.

import { gameData, serverClock } from '../env.ts';
import { getApiKey, getRenameTemplate } from '../config.ts';
import { fetchIncomingAttacks } from '../api/requests.ts';
import { injectStyles } from '../ui/styles.ts';
import { createRatingBadge } from '../ui/rating-badge.ts';
import { bindGameTooltips } from '../ui/game-tooltip.ts';
import { addRenameButton, type RenamableAttack } from '../features/rename-prefill.ts';
import { addExportButton } from '../features/attack-export.ts';
import { createAttackMatcher } from '../match/attack-matcher.ts';
import { readCommandId } from '../match/command-id.ts';
import { readIncomingsRowFacts } from '../match/row-facts.ts';
import { dopplerCounter } from '../match/source-count.ts';
import { showApiFeedback } from './api-feedback.ts';
import { markAttackRows } from './attack-rows.ts';
import { attackImportUrl } from '../ui/portal-links.ts';

export async function runIncomings(): Promise<void> {
  injectStyles();
  // Needs no API key: exporting is how attacks get into TW Forge in the first place.
  addExportButton();

  if (!getApiKey()) {
    console.warn('[twforge] no API key set — open the TW Forge settings (screen=settings)');
    showApiFeedback(undefined, window.document.getElementById('incomings_table')?.parentElement);
    return;
  }

  const playerId = gameData().player?.id;
  if (playerId == null) return;

  let attacks;
  try {
    attacks = await fetchIncomingAttacks({ defenderId: playerId });
  } catch (error) {
    console.error('[twforge] failed to fetch incoming attacks', error);
    showApiFeedback(error, window.document.getElementById('incomings_table')?.parentElement);
    return;
  }

  const match = createAttackMatcher(attacks);
  const clock = serverClock();
  let sosOnly = 0;
  for (const attack of attacks) {
    if (attack.commandId == null) sosOnly += attack.attackCount;
  }
  const dopplerOf = dopplerCounter(attacks);

  const rows = window.document.querySelectorAll<HTMLTableRowElement>('#incomings_table tr.nowrap');
  const marked = markAttackRows(
    rows,
    (row) => match(readCommandId(row), () => readIncomingsRowFacts(row, clock)),
    (attack) => createRatingBadge(attack.rating, dopplerOf(attack)),
  );

  const renamable: RenamableAttack[] = [];
  for (const { row, attack } of marked) {
    // A "?" badge has nothing to name the attack after.
    const quickedit = row.querySelector<HTMLElement>('.quickedit');
    if (quickedit && attack.rating) renamable.push({ quickedit, attack, doppler: dopplerOf(attack) });
  }

  addSosHintBanner(sosOnly);
  // The game's tooltip engine has already swept the page; the badges have to be registered with it.
  bindGameTooltips();
  addRenameButton(renamable, getRenameTemplate());

  console.log(
    `[twforge] incomings: ${rows.length} rows, ${attacks.length} attacks ` +
      `(${sosOnly} SoS-only) → ${marked.length} matched`,
  );
}

/**
 * Attacks imported from an SoS request carry no command id and can't be matched to rows, so they get
 * one banner above the table. It goes away once they are re-imported via CSV.
 */
function addSosHintBanner(sosOnly: number): void {
  window.document.getElementById('twf-sos-banner')?.remove();
  if (sosOnly === 0) return;
  const table = window.document.getElementById('incomings_table');
  if (!table) return;

  const banner = window.document.createElement('div');
  banner.id = 'twf-sos-banner';
  banner.className = 'twf-banner';
  banner.innerHTML =
    `<b>TW Forge:</b> ${sosOnly} Angriffe wurden per SoS-Anfrage importiert und können hier nicht ` +
    `angezeigt werden. Markiere sie und nutze „CSV-Export", dann per CSV im ` +
    `<a href="${attackImportUrl()}" target="_blank" rel="noopener">Forge-Import</a> einlesen.`;
  table.parentElement?.insertBefore(banner, table);
}
