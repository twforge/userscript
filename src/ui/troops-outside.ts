// Detail panel for the "troops outside" fact. A village can have several armies out at once, one per
// attack it sent, each returning at its own time. The panel lists them one by one with what is in the
// stack, when it lands and the report it was read from.
//
// A scouting report's "units outside" is deliberately not among them: it says troops were away at the
// moment of the scout and nothing about now. The backend filters those out.

import type { DossierTroopsOutside as TroopsOutside, DossierReportRef } from '../api/types.ts';
import { serverNowMs } from '../env.ts';
import { textElement, unitGrid } from './dom.ts';
import { fullMoment, humanDuration } from './format.ts';
import { attachHoverPanel } from './hover-panel.ts';
import type { Loaders } from './loaders.ts';
import { portalLink, reportUrl } from './portal-links.ts';
import { attachReportHover } from './report-hover.ts';

export function attachTroopsOutsideHover(anchor: HTMLElement, movements: TroopsOutside[], loaders: Loaders): void {
  anchor.classList.add('twf-has-detail');
  attachHoverPanel(anchor, {
    className: 'twf-troops-panel',
    placement: 'beside',
    open: () => renderTroopsOutside(movements, loaders),
  });
}

export function countOf(movement: TroopsOutside): number {
  return Object.values(movement.units).reduce((sum, value) => sum + (value ?? 0), 0);
}

function renderTroopsOutside(movements: TroopsOutside[], loaders: Loaders): HTMLElement {
  const block = window.document.createElement('div');
  block.className = 'twf-troops';
  block.append(
    textElement('span', 'Truppen außerhalb', 'twf-troops-title'),
    textElement('span', summary(movements), 'twf-troops-origin'),
  );
  for (const movement of movements) block.appendChild(renderMovement(movement, loaders));
  block.appendChild(
    textElement('span', 'Geschätzt: langsamste Einheit, direkt zurück, ohne Zwischenstopp.', 'twf-troops-note'),
  );
  return block;
}

function summary(movements: TroopsOutside[]): string {
  const total = movements.reduce((sum, movement) => sum + countOf(movement), 0);
  return movements.length === 1
    ? 'Überlebende eines eigenen Angriffs, auf dem Rückweg.'
    : `${movements.length} Befehle unterwegs, zusammen ${total.toLocaleString('de-DE')} Einheiten.`;
}

function renderMovement(movement: TroopsOutside, loaders: Loaders): HTMLElement {
  const section = window.document.createElement('div');
  section.className = 'twf-troops-movement';
  const units = unitGrid(movement.units, 'twf-troops-grid');
  if (units) section.appendChild(units);
  section.append(row('Zurück', returnLabel(movement)), source(movement.report, loaders));
  return section;
}

function returnLabel(movement: TroopsOutside): string {
  const remaining = Date.parse(movement.estimatedReturn) - serverNowMs();
  // The page may stay open long enough for an arrival to pass.
  return remaining > 0
    ? `~${fullMoment(movement.estimatedReturn)} · in ${humanDuration(remaining)}`
    : `~${fullMoment(movement.estimatedReturn)} · sollte da sein`;
}

function source(report: DossierReportRef, loaders: Loaders): HTMLElement {
  const line = window.document.createElement('div');
  line.className = 'twf-troops-row';
  line.appendChild(textElement('span', 'Quelle', 'twf-troops-label'));

  const link = portalLink(reportUrl(report.id), 'Bericht');
  attachReportHover(link, () => loaders.report(report.id));
  line.appendChild(link);
  return line;
}

function row(label: string, value: string): HTMLElement {
  const line = window.document.createElement('div');
  line.className = 'twf-troops-row';
  line.append(textElement('span', label, 'twf-troops-label'), textElement('span', value, 'twf-troops-value'));
  return line;
}
