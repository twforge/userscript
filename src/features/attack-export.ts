// CSV export of the checked incoming attacks, carrying the game command ids into TW Forge. It only
// writes to the clipboard; the player pastes it into the web app's import page.

import { serverClock } from '../env.ts';
import { readCommandId } from '../match/command-id.ts';
import type { ServerClock } from '../match/parse.ts';
import { readLinkedId, readRowArrival } from '../match/row-facts.ts';
import { addActionButton } from '../ui/action-bar.ts';
import { CSV_HEADER, serializeAttackRow } from './attack-export-csv.ts';

// Game watchtower icon (command/attack_*.webp) -> the AttackSize the backend expects.
const SIZE_BY_ICON: ReadonlyArray<readonly [string, string]> = [
  ['attack_small', 'SMALL'],
  ['attack_medium', 'MEDIUM'],
  ['attack_large', 'LARGE'],
];

export function addExportButton(): void {
  addActionButton('twf-export-action', 'CSV-Export', openExportDialog);
}

function openExportDialog(): void {
  const checked = window.document.querySelectorAll<HTMLInputElement>(
    '#incomings_table input[type="checkbox"][name^="id_"]:checked',
  );
  if (checked.length === 0) {
    showDialog('<p>Bitte markiere zuerst die Angriffe, die exportiert werden sollen.</p>');
    return;
  }

  const clock = serverClock();
  const lines: string[] = [];
  for (const checkbox of checked) {
    const line = exportRow(checkbox.closest('tr'), clock);
    if (line) lines.push(line);
  }

  const skipped = checked.length - lines.length;
  const csv = [CSV_HEADER, ...lines].join('\n');
  const summary =
    `${lines.length} von ${checked.length} markierten Angriffen exportiert.` +
    (skipped > 0 ? ` ${skipped} übersprungen (Zeile unvollständig oder Ankunft nicht lesbar).` : '');

  showDialog(`
    <h2>TW Forge — Angriffe exportieren</h2>
    <p>In der TW Forge Web-App unter „Angriffe importieren" einfügen.</p>
    <textarea id="twf-export-csv" rows="8" style="width: 97%" readonly></textarea>
    <p id="twf-export-summary"></p>
    <button id="twf-export-copy" class="btn btn-confirm-yes">Kopieren</button>
  `);

  const textarea = window.document.getElementById('twf-export-csv') as HTMLTextAreaElement | null;
  if (textarea) textarea.value = csv;
  const summaryEl = window.document.getElementById('twf-export-summary');
  if (summaryEl) summaryEl.textContent = summary;
  const copyButton = window.document.getElementById('twf-export-copy');
  copyButton?.addEventListener('click', () => {
    void window.navigator.clipboard
      .writeText(csv)
      .then(() => {
        copyButton.textContent = 'Kopiert ✓';
      })
      .catch(() => {
        copyButton.textContent = 'Kopieren fehlgeschlagen — bitte Text manuell kopieren';
        textarea?.select();
      });
  });
}

/** One CSV line from a table row; null when a required cell can't be read. */
function exportRow(row: HTMLTableRowElement | null, clock: ServerClock): string | null {
  if (!row) return null;
  const commandId = readCommandId(row);
  // The columns of this table are configurable, so cells are found by the screen they link to: the
  // target is the player's own village (overview), the source the attacker's (info_village).
  const target = readLinkedId(row, 'overview', 'village');
  const source = readLinkedId(row, 'info_village', 'id');
  const player = readLinkedId(row, 'info_player', 'id');
  const arrival = readRowArrival(row, clock);
  if (commandId == null || target == null || source == null || player == null || arrival == null) return null;

  const iconSrcs = [...row.querySelectorAll<HTMLImageElement>('.icon-container img')].map((img) => img.src);
  const size = SIZE_BY_ICON.find(([icon]) => iconSrcs.some((src) => src.includes(icon)))?.[1] ?? '';
  const name = (row.querySelector('.quickedit-label')?.textContent ?? '').trim();
  return serializeAttackRow({
    commandId: String(commandId),
    source: String(source),
    target: String(target),
    player: String(player),
    arrival,
    size,
    name,
  });
}

function showDialog(html: string): void {
  const dialog = window.Dialog;
  if (dialog) {
    dialog.show('twf-export', html);
  } else {
    console.warn('[twforge] game Dialog API missing — cannot show export dialog');
  }
}
