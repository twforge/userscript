// The detailed hover of a rated attack: the full worst-case composition, the troops already seen in
// transit, the source village's most telling report and links into TW Forge.

import type { DossierReportRef, IncomingAttack, Troops, VillageDossier } from '../api/types.ts';
import { SIZE_FULL } from '../labels.ts';
import { textElement, unitGrid } from './dom.ts';
import { gameArrival } from './format.ts';
import { playerLink, villageLink } from './game-links.ts';
import { attachHoverPanel } from './hover-panel.ts';
import type { Loaders } from './loaders.ts';
import { portalLink, reportUrl, villageDossierUrl, villageReportsUrl } from './portal-links.ts';
import { attachReportHover } from './report-hover.ts';

/**
 * The source village's report is loaded on hover and the panel is rebuilt once it arrives. The rest
 * is on screen immediately, because waiting for a request before showing anything would make the
 * hover feel broken.
 */
export function attachRichHover(
  wrap: HTMLElement,
  attack: IncomingAttack,
  sourceCount: number,
  loaders: Loaders,
): void {
  attachHoverPanel(wrap, {
    className: 'twf-rich',
    placement: 'below',
    open: () => fragment(buildContent(attack, sourceCount, loaders)),
    load: async () => {
      const report = await relevantReport(attack, loaders);
      return report ? fragment(buildContent(attack, sourceCount, loaders, report)) : null;
    },
  });
}

/** The source village's most telling report, or null when there is none or the dossier is unavailable. */
async function relevantReport(attack: IncomingAttack, loaders: Loaders): Promise<DossierReportRef | null> {
  try {
    const dossier = await loaders.dossier(attack.sourceId);
    return chooseRelevantReport(dossier, attack) ?? null;
  } catch (error) {
    console.debug('[twforge] no dossier report context available', error);
    return null;
  }
}

function chooseRelevantReport(dossier: VillageDossier, attack: IncomingAttack) {
  return attack.rating?.defensiveSourceVillage
    ? (dossier.reports.bestDefense ?? dossier.reports.bestTroop?.report)
    : (dossier.reports.bestTroop?.report ?? dossier.reports.bestDefense);
}

/** The heading is the link itself; hovering it shows the whole report. */
function reportSection(report: DossierReportRef, loaders: Loaders): HTMLElement {
  const section = textElement('div', '', 'twf-rich-section twf-rich-report');
  const link = portalLink(reportUrl(report.id), 'Bester Quelldorf-Bericht');
  link.classList.add('twf-rich-section-title');
  attachReportHover(link, () => loaders.report(report.id));
  section.appendChild(link);
  return section;
}

function fragment(nodes: HTMLElement[]): DocumentFragment {
  const target = window.document.createDocumentFragment();
  target.append(...nodes);
  return target;
}

function buildContent(
  attack: IncomingAttack,
  sourceCount: number,
  loaders: Loaders,
  report?: DossierReportRef,
): HTMLElement[] {
  const rating = attack.rating;
  const nodes: HTMLElement[] = [];

  const title = rating?.defensiveSourceVillage
    ? 'Wahrscheinlich Fake'
    : rating
      ? (SIZE_FULL[rating.attackSize] ?? 'Keine Info')
      : 'Keine Info';
  nodes.push(textElement('div', `TW Forge — ${title}`, 'twf-rich-title'));
  nodes.push(subline(attack));

  if (rating?.watchtowerDetected) {
    nodes.push(textElement('div', '‼ Vom Quelldorf wurden bereits mittlere/große Angriffe erkannt.', 'twf-rich-note'));
  }
  if (rating?.defensiveSourceVillage) {
    nodes.push(textElement('div', 'Quelldorf ist als Deff-Dorf klassifiziert.', 'twf-rich-note'));
  }
  if (sourceCount > 1) {
    nodes.push(textElement('div', `${sourceCount} Angriffe aus diesem Quelldorf (Doppler).`, 'twf-rich-note'));
  }

  const units = troopSection('Worst Case (max. mögliche Zusammensetzung)', rating?.units);
  if (units) nodes.push(units);
  const transit = troopSection('Sicher unterwegs (bereits gesehen)', rating?.transit, 'twf-rich-transit');
  if (transit) nodes.push(transit);

  if (report) nodes.push(reportSection(report, loaders));
  nodes.push(links(attack.sourceId));
  return nodes;
}

function subline(attack: IncomingAttack): HTMLElement {
  const line = window.document.createElement('div');
  line.className = 'twf-rich-sub';
  line.append(
    window.document.createTextNode('von '),
    playerLink(attack.attackerName, attack.attackerId),
    window.document.createTextNode(' ('),
    villageLink(`${attack.sourceX}|${attack.sourceY}`, attack.sourceId),
    window.document.createTextNode(`) · ${gameArrival(attack.arrival)}`),
  );
  return line;
}

/** A titled grid of unit chips, or null when there are no troops to show. */
function troopSection(title: string, troops: Troops | undefined, extraClass = ''): HTMLElement | null {
  const grid = unitGrid(troops);
  if (!grid) return null;

  const section = window.document.createElement('div');
  section.className = `twf-rich-section ${extraClass}`.trim();
  section.append(textElement('div', title, 'twf-rich-section-title'), grid);
  return section;
}

function links(sourceId: number): HTMLElement {
  const row = window.document.createElement('div');
  row.className = 'twf-rich-links';
  row.append(portalLink(villageDossierUrl(sourceId), 'Dorfakte'), portalLink(villageReportsUrl(sourceId), 'Berichte'));
  return row;
}
