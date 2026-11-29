// The village's own facts and notes from the dossier. Each fact is carried by the game's own icon for
// it. Anything not known is left out entirely; an absent fact is never a "no".

import type { DossierLoyalty, DossierNote, VillageDossier } from '../api/types.ts';

import { gameImage, panelHeader, textElement } from './dom.ts';
import { timeAgo } from './format.ts';
import type { Loaders } from './loaders.ts';
import { attachReportHover } from './report-hover.ts';
import { attachTroopsOutsideHover, countOf } from './troops-outside.ts';

export function renderNotes(notes: DossierNote[]): HTMLElement | null {
  if (notes.length === 0) return null;

  const block = window.document.createElement('div');
  block.className = 'twf-panel twf-notes';
  block.appendChild(panelHeader(`TW Forge · ${notes.length === 1 ? 'Notiz' : 'Notizen'}`));

  for (const note of notes) {
    const entry = window.document.createElement('div');
    entry.className = 'twf-note';
    // Player-written free text: textContent only, and pre-wrap so line breaks survive.
    entry.appendChild(textElement('div', note.note, 'twf-note-text'));

    const meta = window.document.createElement('div');
    meta.className = 'twf-note-meta';
    if (note.type) {
      meta.appendChild(
        textElement(
          'div',
          note.type === 'OFFENSIVE' ? 'Off' : 'Deff',
          `twf-note-type ${note.type === 'OFFENSIVE' ? 'twf-note-off' : 'twf-note-def'}`,
        ),
      );
    }
    meta.appendChild(textElement('div', `${note.addedByUser} · ${timeAgo(note.lastModifiedAt)}`, 'twf-note-author'));
    entry.appendChild(meta);
    block.appendChild(entry);
  }
  return block;
}

export function renderFacts(dossier: VillageDossier, loaders: Loaders): HTMLElement {
  const facts: HTMLElement[] = [loyaltyFact(dossier.loyalty, loaders)];

  if (dossier.orientation === 'OFFENSIVE' || dossier.orientation === 'DEFENSIVE') {
    const offensive = dossier.orientation === 'OFFENSIVE';
    facts.push(
      fact(`unit/unit_${offensive ? 'axe' : 'sword'}.webp`, 'Ausrichtung', offensive ? 'Off-Dorf' : 'Deff-Dorf'),
    );
  }
  if (dossier.bunker) {
    facts.push(
      fact(
        'buildings/wall.webp',
        'Bunker',
        dossier.bunkerDefPopulation == null ? 'Ja' : `${dossier.bunkerDefPopulation.toLocaleString('de-DE')} Deff-BHP`,
      ),
    );
  }
  // Level 0 is an observation too: the building was seen to be missing.
  const watchtowerLevel = dossier.buildings?.watchtowerLevel;
  if (watchtowerLevel != null) {
    facts.push(
      fact('buildings/watchtower.webp', 'Wachturm', watchtowerLevel === 0 ? 'keiner' : `Stufe ${watchtowerLevel}`),
    );
  }
  const churchLevel = dossier.buildings?.churchLevel;
  if (churchLevel != null) {
    facts.push(
      fact(
        'buildings/church.webp',
        dossier.buildings?.firstChurch ? 'Erste Kirche' : 'Kirche',
        churchLevel === 0 ? 'keine' : `Stufe ${churchLevel}`,
      ),
    );
  }
  const movements = dossier.troopsOutside;
  if (movements.length > 0) {
    const total = movements.reduce((sum, movement) => sum + countOf(movement), 0);
    const commands = movements.length === 1 ? '1 Befehl' : `${movements.length} Befehle`;
    const row = fact('unit/unit_light.webp', 'Truppen außerhalb', `${total.toLocaleString('de-DE')} · ${commands}`);
    attachTroopsOutsideHover(row, movements, loaders);
    facts.push(row);
  }
  if (dossier.lastConquest) {
    facts.push(fact('unit/unit_snob.webp', 'Zuletzt geadelt', timeAgo(dossier.lastConquest)));
  }

  const block = window.document.createElement('div');
  block.className = 'twf-panel twf-facts';
  block.append(panelHeader('TW Forge · Dorfakte'), ...facts);
  return block;
}

/** Without an estimate nothing is known to have lowered the loyalty, so it reads as full. */
function loyaltyFact(loyalty: DossierLoyalty | undefined, loaders: Loaders): HTMLElement {
  const row = fact('buildings/snob.webp', 'Zustimmung', loyalty?.values.join(' / ') ?? '100');
  const info = textElement('div', 'i', 'twf-info');
  info.title = 'Zustimmung auf Basis der verfügbaren Adelungen und Berichte';
  row.querySelector('.twf-fact-value')?.prepend(info);
  if (loyalty?.report) {
    row.classList.add('twf-has-detail');
    const { id } = loyalty.report;
    attachReportHover(row, () => loaders.report(id));
  }
  return row;
}

function fact(iconPath: string, label: string, value: string): HTMLElement {
  const row = window.document.createElement('div');
  row.className = 'twf-fact';
  row.append(
    gameImage(iconPath, label, 'twf-fact-icon'),
    textElement('div', label, 'twf-fact-label'),
    textElement('div', value, 'twf-fact-value'),
  );
  return row;
}
