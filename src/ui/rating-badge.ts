// The rating of an attack row: coloured by size and showing the worst-case core-offensive units.

import { setTooltip } from './game-tooltip.ts';
import type { AttackSize, AttackRating } from '../api/types.ts';
import { CORE_UNIT_KEYS, SIZE_FULL, SIZE_SHORT } from '../labels.ts';
import { gameImage, unitChip } from './dom.ts';
import { formatK } from './format.ts';

const SIZE_CLASS: Record<AttackSize, string> = {
  LARGE: 'twf-large',
  MEDIUM: 'twf-medium',
  MEDIUM_SMALL: 'twf-medium-small',
  SMALL: 'twf-small',
};

/**
 * @param sourceCount how many of the user's incoming attacks come from this attack's source village
 *   (the "doppler" count).
 * @param simpleTooltip attach the plain game tooltip. Pass false when the badge gets the rich hover
 *   instead, so the two don't stack.
 */
export function createRatingBadge(
  rating: AttackRating | undefined,
  sourceCount: number,
  simpleTooltip = true,
): HTMLElement {
  const wrap = window.document.createElement('span');
  wrap.className = 'twf-wrap';

  const badge = window.document.createElement('span');
  badge.className = 'twf-badge';
  wrap.appendChild(badge);

  // A size this script does not know yet is shown like a missing rating rather than a broken badge.
  if (!rating || !(rating.attackSize in SIZE_CLASS)) {
    badge.classList.add('twf-unknown');
    badge.textContent = '?';
    if (simpleTooltip) setTooltip(badge, 'TWForge: Keine Info');
  } else if (rating.defensiveSourceVillage === true) {
    badge.classList.add('twf-fake');
    badge.textContent = 'Fake';
    if (simpleTooltip) setTooltip(badge, describe(true, 'Wahrscheinlich Fake', false));
  } else {
    badge.classList.add(SIZE_CLASS[rating.attackSize]);
    const hasTroops = fillUnits(badge, rating);
    if (simpleTooltip) setTooltip(badge, describe(false, SIZE_FULL[rating.attackSize], hasTroops));
  }

  appendIndicators(wrap, rating, sourceCount, simpleTooltip);
  return wrap;
}

/** The badge reduced to its colour, with the same indicators. Carries no tooltip; pair it with the rich hover. */
export function createRatingDot(rating: AttackRating | undefined, sourceCount: number): HTMLElement {
  const wrap = window.document.createElement('span');
  wrap.className = 'twf-wrap';
  const dot = window.document.createElement('span');
  dot.className = `twf-dot ${colourClass(rating)}`;
  wrap.appendChild(dot);
  appendIndicators(wrap, rating, sourceCount, false);
  return wrap;
}

function colourClass(rating: AttackRating | undefined): string {
  if (!rating || !(rating.attackSize in SIZE_CLASS)) return 'twf-unknown';
  if (rating.defensiveSourceVillage === true) return 'twf-fake';
  return SIZE_CLASS[rating.attackSize];
}

/** Returns whether any troops were shown; without any the badge carries the size label instead. */
function fillUnits(badge: HTMLElement, rating: AttackRating): boolean {
  const units = rating.units ?? {};
  const chips: HTMLElement[] = [];
  for (const key of [...CORE_UNIT_KEYS, 'snob']) {
    const count = units[key];
    if (count && count > 0) chips.push(unitChip(key, formatK(count), 'twf-unit', 'twf-unit-ic'));
  }

  if (chips.length === 0) {
    badge.textContent = SIZE_SHORT[rating.attackSize];
    return false;
  }
  badge.append(...chips);
  return true;
}

/**
 * The watchtower icon when medium/large attacks from the source were detected, and the doppler count
 * when more than one attack runs from the source village. Shown outside the coloured pill, and for a
 * "?" badge too.
 */
function appendIndicators(
  wrap: HTMLElement,
  rating: AttackRating | undefined,
  sourceCount: number,
  simpleTooltip: boolean,
): void {
  if (rating?.watchtowerDetected === true) {
    const wt = window.document.createElement('span');
    wt.className = 'twf-wt';
    if (simpleTooltip) setTooltip(wt, 'TW Forge: Vom Quelldorf wurden bereits mittlere/große Angriffe erkannt.');
    const img = gameImage('buildings/watchtower.webp', '‼', 'twf-wt-ic');
    img.removeAttribute('title');
    wt.appendChild(img);
    wrap.appendChild(wt);
  }

  if (sourceCount > 1) {
    const dop = window.document.createElement('span');
    dop.className = 'twf-dop';
    dop.textContent = String(sourceCount);
    if (simpleTooltip) setTooltip(dop, `TW Forge: ${sourceCount} Angriffe aus diesem Quelldorf (Doppler).`);
    wrap.appendChild(dop);
  }
}

function describe(defensive: boolean, full: string, hasTroops: boolean): string {
  if (defensive) return `TW Forge — ${full}: Quelldorf ist als Deff-Dorf klassifiziert.`;
  if (hasTroops) {
    return `TW Forge — ${full}.\nAngezeigte Truppen = Worst Case (maximal mögliche Zusammensetzung).`;
  }
  return `TW Forge — ${full}.`;
}
