// Hover preview for a report row: loads the full report on hover and renders it in place.
//
// Deliberately lazy — ten rows would otherwise mean ten requests for reports nobody looks at.

import type { BattleReport } from '../api/types.ts';

import { renderBattleReport } from './battle-report.ts';
import { attachHoverPanel } from './hover-panel.ts';

export function attachReportHover(anchor: HTMLElement, load: () => Promise<BattleReport>): void {
  attachHoverPanel(anchor, {
    className: 'twf-report-hover',
    placement: 'beside',
    open: () => message('Bericht wird geladen …'),
    load: async () => {
      try {
        return renderBattleReport(await load());
      } catch (error) {
        console.error('[twforge] failed to load battle report for hover', error);
        return message('Bericht konnte nicht geladen werden.');
      }
    },
  });
}

function message(text: string): HTMLElement {
  const node = window.document.createElement('div');
  node.className = 'twf-report-hover-loading';
  node.textContent = text;
  return node;
}
