// Expands a rename template against an attack. No DOM access.
//
// The script owns what stands between RENAME_OPEN and RENAME_CLOSE in an attack's name: before it is
// the name the attack had, between them the template's output, after it whatever the player added by
// hand. Renaming again therefore replaces only the previous output instead of appending to it — on any
// device, after a reload, and for attacks a tribe mate renamed with the script.

import type { IncomingAttack } from '../api/types.ts';
import { RENAME_UNIT_LABEL, SIZE_SHORT } from '../labels.ts';
import { formatArrivalDate, type ServerClock } from '../match/parse.ts';

export const RENAME_OPEN = '»';
export const RENAME_CLOSE = '«';

export interface Placeholder {
  key: string;
  desc: string;
  /** Only relevant on watchtower worlds. */
  watchtowerOnly?: boolean;
}

export const RENAME_PLACEHOLDERS: ReadonlyArray<Placeholder> = [
  { key: 'size', desc: 'Größenkategorie (Groß/Mittel/M-Kl/Klein/Fake)' },
  { key: 'doppler', desc: 'Anzahl Angriffe aus dem Quelldorf (Doppler)' },
  { key: 'wt', desc: 'WT, wenn vom Quelldorf Angriffe erkannt wurden', watchtowerOnly: true },
  { key: 'unit', desc: 'Langsamste Einheit (z.B. LKav)' },
  { key: 'coord', desc: 'Herkunftskoordinate (x|y)' },
  { key: 'player', desc: 'Angreifer' },
  { key: 'arrival', desc: 'Ankunftszeit mit Datum (z.B. 03.12. 14:18:55)' },
];

/**
 * The name an attack should carry: the parts of `currentName` outside the markers, with the template's
 * output between them. `doppler` fills {doppler}, `clock` writes {arrival} as a fixed date in server
 * time, since the name outlives the day; empty placeholders collapse. A template that yields nothing leaves the name without markers.
 */
export function buildRenameName(
  attack: IncomingAttack,
  template: string,
  currentName: string,
  doppler: number,
  clock: ServerClock,
): string {
  const { before, after } = splitRenamedName(currentName);
  const context = renameContext(attack, doppler, clock);
  const addition = cleanup(template.replace(/\{(\w+)\}/g, (_match, key: string) => context[key] ?? ''));
  const middle = addition ? `${RENAME_OPEN} ${addition} ${RENAME_CLOSE}` : '';
  return [before, middle, after].filter(Boolean).join(' ');
}

/**
 * Splits a name into what stood before the script's part and what the player added after it. A name
 * the script never touched is all `before`. Without a closing marker, everything after the opening one
 * counts as the script's.
 */
export function splitRenamedName(name: string): { before: string; after: string } {
  const open = name.indexOf(RENAME_OPEN);
  if (open < 0) return { before: name.trim(), after: '' };
  const close = name.indexOf(RENAME_CLOSE, open);
  return {
    before: name.slice(0, open).trim(),
    after: close < 0 ? '' : name.slice(close + RENAME_CLOSE.length).trim(),
  };
}

/** Collapse spaces and drop pipe separators left dangling by empty placeholders. */
function cleanup(text: string): string {
  return text
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\|\s*(?:\|\s*)+/g, ' | ') // repeated pipes (empty middle segment) -> one
    .replace(/^\s*\|\s*/, '') // leading pipe (empty first segment)
    .replace(/\s*\|\s*$/, '') // trailing pipe (empty last segment)
    .trim();
}

function renameContext(attack: IncomingAttack, doppler: number, clock: ServerClock): Record<string, string> {
  const rating = attack.rating;
  const size = rating?.defensiveSourceVillage ? 'Fake' : rating ? (SIZE_SHORT[rating.attackSize] ?? '') : '';
  return {
    // Templates written before the marker existed started with {name}; the original name is kept anyway.
    name: '',
    size,
    doppler: doppler > 1 ? String(doppler) : '',
    wt: rating?.watchtowerDetected ? 'WT' : '',
    unit: RENAME_UNIT_LABEL[attack.unit] ?? attack.unit,
    coord: `${attack.sourceX}|${attack.sourceY}`,
    player: attack.attackerName,
    arrival: formatArrivalDate(Date.parse(attack.arrival), clock),
  };
}
