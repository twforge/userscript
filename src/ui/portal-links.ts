// Links into the TW Forge web app. They open in a new tab and say so with an icon; links into the
// game's own screens are in game-links.ts.

import { gameData, twforgeBase } from '../env.ts';

function portalUrl(path: string): string {
  return `${twforgeBase()}/worlds/${gameData().world}${path}`;
}

export function reportUrl(reportId: number): string {
  return portalUrl(`/reports/list/${reportId}`);
}

export function villageDossierUrl(villageId: number): string {
  return portalUrl(`/villages/${villageId}`);
}

export function villageReportsUrl(villageId: number): string {
  return portalUrl(`/reports/list?village-id=${villageId}`);
}

export function attackImportUrl(): string {
  return portalUrl('/analyser/import');
}

export function portalLink(href: string, label: string): HTMLAnchorElement {
  const link = window.document.createElement('a');
  link.className = 'twf-new-tab-link';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener';
  link.append(label, newTabIcon());
  return link;
}

/** Material's "open in new" glyph, so it scales with the text and needs no image from anywhere. */
function newTabIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = window.document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = window.document.createElementNS(ns, 'path');
  path.setAttribute(
    'd',
    'M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
  );
  svg.appendChild(path);
  return svg;
}
