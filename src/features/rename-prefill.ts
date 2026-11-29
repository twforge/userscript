// Opens the game's own name editor of each rated attack and fills in the suggested name, like the
// established rename script. The player confirms each one with Enter; nothing is sent from here.
// Attacks whose name already is what the template yields stay closed.

import { serverClock } from '../env.ts';
import { addActionButton } from '../ui/action-bar.ts';
import { buildRenameName } from './rename.ts';
import type { IncomingAttack } from '../api/types.ts';

export interface RenamableAttack {
  quickedit: HTMLElement;
  attack: IncomingAttack;
  doppler: number;
}

export function addRenameButton(items: RenamableAttack[], template: string): void {
  addActionButton('twf-rename-action', 'TWF-Umbenennen', () => prepareRenames(items, template));
}

function prepareRenames(items: RenamableAttack[], template: string): void {
  const clock = serverClock();
  for (const { quickedit, attack, doppler } of items) {
    const labelEl = quickedit.querySelector<HTMLElement>('.quickedit-label');
    const renameIcon = quickedit.querySelector<HTMLElement>('.rename-icon');
    if (!labelEl || !renameIcon) continue;

    // The label keeps the confirmed name until the player confirms a new one, so it is a stable base.
    const current = (labelEl.textContent ?? '').trim();
    const suggestion = buildRenameName(attack, template, current, doppler, clock);
    if (suggestion === current) continue;

    if (!quickedit.querySelector('.quickedit-edit')) renameIcon.click();
    const input = quickedit.querySelector<HTMLInputElement>('.quickedit-edit > input');
    if (input) input.value = suggestion;
  }
}
