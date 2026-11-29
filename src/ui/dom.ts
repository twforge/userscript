import { imageBase, worldUnits } from '../env.ts';
import { UNIT_ORDER, unitLabel } from '../labels.ts';

/** An image from the game's own graphics; the label is its alt text and tooltip. */
export function gameImage(path: string, label: string, className = ''): HTMLImageElement {
  const img = window.document.createElement('img');
  if (className) img.className = className;
  img.src = `${imageBase()}${path}`;
  img.alt = label;
  img.title = label;
  return img;
}

export function unitImage(unit: string, className = ''): HTMLImageElement {
  return gameImage(`unit/unit_${unit}.webp`, unitLabel(unit), className);
}

export function textElement(tag: 'div' | 'span', value: string, className: string): HTMLElement {
  const node = window.document.createElement(tag);
  node.className = className;
  node.textContent = value;
  return node;
}

export function panelHeader(label: string): HTMLElement {
  return textElement('div', label, 'twf-panel-header');
}

export function headerCell(label: string): HTMLTableCellElement {
  const cell = window.document.createElement('th');
  cell.textContent = label;
  return cell;
}

/** A unit icon followed by a count. */
export function unitChip(unit: string, text: string, className: string, iconClassName = ''): HTMLElement {
  const chip = window.document.createElement('span');
  chip.className = className;
  chip.append(unitImage(unit, iconClassName), window.document.createTextNode(text));
  return chip;
}

/** One chip per unit of the world that has a count, in the game's order. Null when none has. */
export function unitGrid(units: Record<string, number | undefined> | undefined, className = ''): HTMLElement | null {
  const chips = worldUnits(UNIT_ORDER).flatMap((unit) => {
    const count = units?.[unit] ?? 0;
    return count > 0 ? [unitChip(unit, count.toLocaleString('de-DE'), 'twf-unit-chip')] : [];
  });
  if (chips.length === 0) return null;

  const grid = window.document.createElement('div');
  grid.className = `twf-unit-grid ${className}`.trim();
  grid.append(...chips);
  return grid;
}
