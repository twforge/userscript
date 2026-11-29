// The dossier's reports: the two champion reports shown in full, and the list of the latest ones.

import type { DossierReportRef, VillageDossier } from '../api/types.ts';
import { worldUnits } from '../env.ts';
import { REPORT_ICON_UNIT, SIZE_FULL, SIZE_ICON, UNIT_ORDER } from '../labels.ts';
import { renderBattleReport } from './battle-report.ts';
import { gameImage, headerCell, panelHeader, textElement, unitImage } from './dom.ts';
import { formatK, fullMoment } from './format.ts';
import type { Loaders } from './loaders.ts';
import { portalLink, reportUrl, villageDossierUrl, villageReportsUrl } from './portal-links.ts';
import { attachReportHover } from './report-hover.ts';

const TROOP_SLOT = 'twf-report-troop';
const DEFENSE_SLOT = 'twf-report-defense';

/** The frame of the champion reports, each with a placeholder that {@link embedChampionReports} fills. */
export function renderChampionReports(dossier: VillageDossier, villageId: number): HTMLTableElement {
  const table = window.document.createElement('table');
  table.className = 'vis twf-champions';
  const body = table.createTBody();
  const title = headerCell('TW Forge · Beste Berichte');
  title.className = 'twf-dossier-title';
  body.insertRow().appendChild(title);

  const cell = body.insertRow().insertCell();
  const grid = window.document.createElement('div');
  // auto-fit with a floor of one report's narrowest readable width: two side by side when the page allows
  // it, stacked when it does not. A unit column needs about 29px for a four-digit count, so the floor grows
  // with the world's unit set (label column 56px, frame and padding 18px).
  grid.className = 'twf-champion-grid';
  const unitCount = worldUnits(UNIT_ORDER).length;
  grid.style.setProperty('--twf-report-min', `${56 + unitCount * 29 + 18}px`);
  if (dossier.reports.bestTroop) {
    grid.appendChild(
      champion(
        `Bester Truppen-Bericht · ${formatK(dossier.reports.bestTroop.seenPopulation)} BHP`,
        dossier.reports.bestTroop.report,
        TROOP_SLOT,
      ),
    );
  }
  if (dossier.reports.bestDefense) {
    grid.appendChild(champion('Bester Deff-Bericht', dossier.reports.bestDefense, DEFENSE_SLOT));
  }
  cell.appendChild(grid);

  const links = window.document.createElement('div');
  links.className = 'twf-dossier-links';
  links.append(
    portalLink(villageDossierUrl(villageId), 'Dorfakte'),
    portalLink(villageReportsUrl(villageId), 'Alle Berichte'),
  );
  cell.appendChild(links);
  return table;
}

/**
 * Loads the champion reports into their placeholders under `root`, one request each. A failure only
 * costs the embedded view; the link above it still works.
 */
export async function embedChampionReports(root: ParentNode, dossier: VillageDossier, loaders: Loaders): Promise<void> {
  const slots = [
    [dossier.reports.bestTroop?.report.id, TROOP_SLOT],
    [dossier.reports.bestDefense?.id, DEFENSE_SLOT],
  ] as const;

  await Promise.all(
    slots.map(async ([reportId, slotClass]) => {
      const slot = root.querySelector<HTMLElement>(`.${slotClass}`);
      if (reportId == null || !slot) return;
      try {
        slot.replaceChildren(renderBattleReport(await loaders.report(reportId)));
      } catch (error) {
        slot.textContent = 'Bericht konnte nicht geladen werden.';
        console.error('[twforge] failed to fetch battle report', reportId, error);
      }
    }),
  );
}

function champion(label: string, report: DossierReportRef, slotClass: string): HTMLElement {
  const block = window.document.createElement('div');
  block.className = 'twf-champion';

  const head = window.document.createElement('div');
  head.className = 'twf-champion-head';
  head.append(textElement('div', label, 'twf-champion-label'), portalLink(reportUrl(report.id), 'In TW Forge öffnen'));
  block.appendChild(head);

  const slot = window.document.createElement('div');
  slot.className = `twf-champion-body ${slotClass}`;
  slot.textContent = 'Bericht wird geladen …';
  block.appendChild(slot);
  return block;
}

/**
 * The columns mirror the web app's own report list — result, size, icons, subject, time — so the same
 * report reads the same way in both places. The subject already names both villages ("X (553|583)
 * greift Y (562|583) an"), which is why there is no separate column for them.
 */
export function renderLatestReports(dossier: VillageDossier, loaders: Loaders): HTMLElement | null {
  if (dossier.reports.latest.length === 0) return null;

  const block = window.document.createElement('div');
  block.className = 'twf-panel twf-latest';
  block.appendChild(panelHeader('TW Forge · Letzte Berichte'));

  const table = window.document.createElement('table');
  table.className = 'twf-latest-table';
  const head = table.createTHead().insertRow();
  for (const label of ['', 'Größe', 'Einheiten', 'Betreff', 'Zeit']) head.appendChild(headerCell(label));

  const body = table.createTBody();
  for (const report of dossier.reports.latest) {
    const row = body.insertRow();
    row.className = 'twf-latest-row';

    const dot = row.insertCell();
    dot.className = 'twf-latest-dot';
    if (report.dot) dot.appendChild(gameImage(`dots/${report.dot.toLowerCase()}.webp`, report.dot, 'twf-report-icon'));

    const size = row.insertCell();
    size.className = 'twf-latest-size';
    if (report.attackSize && report.attackSize in SIZE_ICON) {
      size.appendChild(
        gameImage(`command/${SIZE_ICON[report.attackSize]}.webp`, SIZE_FULL[report.attackSize], 'twf-report-icon'),
      );
    }

    const icons = row.insertCell();
    icons.className = 'twf-latest-icons';
    for (const icon of report.icons) {
      const unit = REPORT_ICON_UNIT[icon];
      if (unit) icons.appendChild(unitImage(unit, 'twf-report-icon'));
    }

    const subject = row.insertCell();
    subject.className = 'twf-latest-subject';
    subject.appendChild(portalLink(reportUrl(report.id), report.name));

    row.insertCell().textContent = fullMoment(report.time);
    attachReportHover(row, () => loaders.report(report.id));
  }
  block.appendChild(table);
  return block;
}
