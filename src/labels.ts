// German labels for the enums the API hands out, in one place so they cannot drift apart. No DOM access.

import type { AttackSize, DossierReportIcon } from './api/types.ts';

/** Short size labels, for places where space is tight. */
export const SIZE_SHORT: Record<AttackSize, string> = {
  LARGE: 'Groß',
  MEDIUM: 'Mittel',
  MEDIUM_SMALL: 'M-Kl',
  SMALL: 'Klein',
};

/** Full size labels. */
export const SIZE_FULL: Record<AttackSize, string> = {
  LARGE: 'Großer Angriff',
  MEDIUM: 'Mittlerer Angriff',
  MEDIUM_SMALL: 'Mittel-kleiner Angriff',
  SMALL: 'Kleiner Angriff',
};

/**
 * The game's own attack graphic for a size: a green, yellow or red axe, the same three the game puts
 * in front of an incoming command. It only has three of them for our four sizes, so MEDIUM_SMALL
 * shares the yellow one with MEDIUM — the exact size stays readable in the tooltip.
 */
export const SIZE_ICON: Record<AttackSize, string> = {
  LARGE: 'attack_large',
  MEDIUM: 'attack_medium',
  MEDIUM_SMALL: 'attack_medium',
  SMALL: 'attack_small',
};

/** All attack-capable units in game order, with the label shown next to their icon. */
export const UNIT_LABELS: ReadonlyArray<readonly [string, string]> = [
  ['spear', 'Speer'],
  ['sword', 'Schwert'],
  ['axe', 'Axt'],
  ['archer', 'Bogen'],
  ['spy', 'Späher'],
  ['light', 'LKav'],
  ['marcher', 'MBS'],
  ['heavy', 'SKav'],
  ['ram', 'Ramme'],
  ['catapult', 'Kata'],
  ['knight', 'Paladin'],
  ['snob', 'AG'],
];

/** The keys of {@link UNIT_LABELS}, in game order. */
export const UNIT_ORDER: readonly string[] = UNIT_LABELS.map(([key]) => key);

const UNIT_LABEL_BY_KEY: Record<string, string> = Object.fromEntries(UNIT_LABELS);

/** Label for a game unit key, falling back to the raw key for units we do not know yet. */
export function unitLabel(key: string): string {
  return UNIT_LABEL_BY_KEY[key] ?? key;
}

/** The core units of an offensive army. */
export const CORE_UNIT_KEYS: readonly string[] = ['axe', 'light', 'marcher'];

/** Abbreviated harder than {@link UNIT_LABELS}: these end up inside village names. */
export const RENAME_UNIT_LABEL: Record<string, string> = {
  spear: 'Sp',
  sword: 'Schw',
  axe: 'Axt',
  archer: 'Bogen',
  spy: 'Späh',
  light: 'LKav',
  marcher: 'MBS',
  heavy: 'SKav',
  ram: 'Ramme',
  catapult: 'Kata',
  knight: 'Pala',
  snob: 'AG',
};

/** Building names as the game writes them, keyed by the building id a report carries, in the game's building order. */
export const BUILDING_LABEL: Record<string, string> = {
  main: 'Hauptgebäude',
  barracks: 'Kaserne',
  stable: 'Stall',
  garage: 'Werkstatt',
  church: 'Kirche',
  church_f: 'Erste Kirche',
  watchtower: 'Wachturm',
  snob: 'Adelshof',
  smith: 'Schmiede',
  place: 'Versammlungsplatz',
  statue: 'Statue',
  market: 'Marktplatz',
  wood: 'Holzfällerlager',
  stone: 'Lehmgrube',
  iron: 'Eisenmine',
  farm: 'Bauernhof',
  storage: 'Speicher',
  hide: 'Versteck',
  wall: 'Wall',
};

const BUILDING_ORDER = Object.keys(BUILDING_LABEL);

/** Orders building ids the way the game lists them; ids it doesn't know yet go last. */
export function compareBuildings(a: string, b: string): number {
  return buildingRank(a) - buildingRank(b);
}

function buildingRank(id: string): number {
  const index = BUILDING_ORDER.indexOf(id);
  return index === -1 ? BUILDING_ORDER.length : index;
}

/** Label for a building id, falling back to the raw id for anything the game adds later. */
export function buildingLabel(id: string): string {
  return BUILDING_LABEL[id] ?? id;
}

/** The game unit behind a report icon. */
export const REPORT_ICON_UNIT: Record<DossierReportIcon, string> = {
  KNIGHT: 'knight',
  SNOB: 'snob',
  SPY: 'spy',
};
