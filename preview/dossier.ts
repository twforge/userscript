// Visual preview of the village dossier's building blocks. It calls the very same render functions the
// game page calls and injects the very same stylesheet, so what you see here cannot drift from the real
// thing. Build with `npm run preview`, then open preview/dossier.html in a browser — no server, no backend:
// whatever the blocks load on demand comes from sample data.

import type { BattleReport, DossierNote, IncomingAttack, VillageDossier } from '../src/api/types.ts';
import { dopplerCounter } from '../src/match/source-count.ts';
import { renderFacts, renderNotes } from '../src/ui/dossier-facts.ts';
import { embedChampionReports, renderChampionReports, renderLatestReports } from '../src/ui/dossier-reports.ts';
import { renderForeignAttacks } from '../src/ui/foreign-attacks.ts';
import { renderBattleReport } from '../src/ui/battle-report.ts';
import type { Loaders } from '../src/ui/loaders.ts';
import { injectStyles } from '../src/ui/styles.ts';

// The render functions read the game globals for world links; outside the game we supply them.
window.game_data = { world: 'de250', screen: 'info_village' };
window.TWForgeConfig = { baseUrl: 'http://localhost:4200' };

const VILLAGE_ID = 5143;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();

const FULL: VillageDossier = {
  orientation: 'DEFENSIVE',
  bunker: true,
  bunkerDefPopulation: 18250,
  buildings: { watchtowerLevel: 7, churchLevel: 3, firstChurch: false },
  lastConquest: hoursAgo(24 * 12),
  loyalty: {
    values: [64, 41],
    observedAt: hoursAgo(4),
    fullAt: hoursAgo(-60),
    source: 'REPORT',
    conquestsComplete: true,
    report: {
      id: 4,
      time: hoursAgo(4),
      name: 'Adelung von Bauernhof',
      icons: ['SNOB'],
      attackSize: 'MEDIUM',
      dot: 'RED_YELLOW',
    },
  },
  troopsOutside: [
    {
      units: { axe: 6000, light: 3000 },
      observedAt: hoursAgo(1),
      estimatedReturn: hoursAgo(-1),
      report: {
        id: 1,
        time: hoursAgo(1),
        name: 'Angriff auf Bauernhof',
        icons: [],
        attackSize: 'MEDIUM',
        dot: 'GREEN',
      },
    },
    {
      units: { spear: 12000, sword: 5000, heavy: 250 },
      observedAt: hoursAgo(2),
      estimatedReturn: hoursAgo(-3),
      report: {
        id: 2,
        time: hoursAgo(2),
        name: 'Angriff auf Bauernhof',
        icons: ['KNIGHT'],
        attackSize: 'LARGE',
        dot: 'YELLOW',
      },
    },
  ],
  reports: {
    bestTroop: {
      report: {
        id: 1,
        time: hoursAgo(2),
        name: 'Angriff auf Bauernhof',
        icons: ['KNIGHT'],
        attackSize: 'LARGE',
        dot: 'YELLOW',
      },
      seenPopulation: 24500,
    },
    bestDefense: { id: 2, time: hoursAgo(72), name: 'Verteidigung von Bauernhof', icons: [], dot: 'GREEN' },
    latest: [
      {
        id: 1,
        time: hoursAgo(2),
        name: 'Angriff auf Bauernhof',
        icons: ['KNIGHT'],
        attackSize: 'LARGE',
        dot: 'YELLOW',
      },
      {
        id: 3,
        time: hoursAgo(30),
        name: 'Spähangriff auf Bauernhof',
        icons: ['SPY'],
        attackSize: 'SMALL',
        dot: 'BLUE',
      },
      {
        id: 4,
        time: hoursAgo(96),
        name: 'Adelung von Bauernhof',
        icons: ['SNOB'],
        attackSize: 'MEDIUM',
        dot: 'RED_YELLOW',
      },
    ],
  },
  notes: [],
};

/** Little is known, and the watchtower was seen to be missing. */
const SPARSE: VillageDossier = {
  orientation: 'OFFENSIVE',
  buildings: { watchtowerLevel: 0 },
  reports: {
    latest: [{ id: 5, time: hoursAgo(8), name: 'Angriff auf Bauernhof', icons: [], attackSize: 'MEDIUM', dot: 'RED' }],
  },
  troopsOutside: [],
  notes: [],
};

/** Nothing is known — the facts block shows only the full loyalty. */
const EMPTY: VillageDossier = { reports: { latest: [] }, troopsOutside: [], notes: [] };

const ONE_NOTE: DossierNote[] = [
  {
    note: 'Fake-Schleuder, schickt fast nur Kleinangriffe. Trotzdem beobachten.',
    addedByUser: 'JanBam',
    lastModifiedAt: hoursAgo(5),
    type: 'OFFENSIVE',
  },
];

const MANY_NOTES: DossierNote[] = [
  {
    note: 'Deff steht seit dem letzten Angriff wieder voll.\nZweite Zeile, um den Umbruch zu prüfen.',
    addedByUser: 'sKiLeRiX',
    lastModifiedAt: hoursAgo(1),
    type: 'DEFENSIVE',
  },
  {
    note: 'Spieler ist meistens abends aktiv, morgens kaum Reaktion.',
    addedByUser: 'JanBam',
    lastModifiedAt: hoursAgo(20),
  },
  {
    note: 'Sehr lange Notiz zum Prüfen des Umbruchs: Dieses Dorf wurde in den letzten Wochen mehrfach angegriffen, hält aber weiterhin eine erhebliche Verteidigung und sollte nicht mit einer einzelnen Welle angefasst werden.',
    addedByUser: 'Ziegenbauer.',
    lastModifiedAt: hoursAgo(50),
    type: 'OFFENSIVE',
  },
];

// Numbers taken from a real report, so the embedded view is judged against realistic column widths.
const REPORT: BattleReport = {
  id: 11563294,
  name: 'Ziegenbauer. greift Bauernhof an',
  title: 'Ziegenbauer. hat gewonnen',
  time: hoursAgo(2),
  luck: 20.4,
  morale: 100,
  dot: 'YELLOW',
  attackSize: 'LARGE',
  attacker: { id: 1, name: 'Ziegenbauer.', villages: 209, points: 2113802, rank: 37, deleted: false },
  attackerVillage: { id: 5143, name: 'Bauernhof', x: 553, y: 583, points: 10206, bonus: 0 },
  attackerQuantity: { spear: 7211, sword: 7685, spy: 471, heavy: 5, ram: 20, catapult: 216 },
  attackerLosses: { spear: 6008, sword: 6403, spy: 2, heavy: 4, ram: 17, catapult: 180 },
  defender: { id: 2, name: '~WUNDERSCHÖN~', villages: 88, points: 900000, rank: 91, deleted: false },
  defenderVillage: { id: 9268, name: '~WUNDERSCHÖN~', x: 562, y: 583, points: 9500, bonus: 0 },
  defenderQuantity: { sword: 5, axe: 5873, spy: 12, light: 2627, heavy: 5, ram: 371, catapult: 65 },
  defenderLosses: { sword: 5, axe: 5873, spy: 12, light: 2627, heavy: 5, ram: 371, catapult: 65 },
  resources: { wood: 383399, stone: 383399, iron: 383397 },
  buildings: {
    main: 20,
    barracks: 25,
    stable: 20,
    garage: 7,
    smith: 20,
    place: 1,
    market: 25,
    wood: 30,
    stone: 30,
    iron: 30,
    farm: 30,
    storage: 30,
    hide: 1,
  },
  haul: { wood: 16451, stone: 16451, iron: 16453 },
  ramDamage: { levelBefore: 1, levelAfter: 0 },
  catapultDamage: { building: 'snob', levelBefore: 1, levelAfter: 0 },
};

/** What redaction leaves behind: the defender's side is stripped, the attacker's stays. */
const REPORT_REDACTED: BattleReport = {
  id: REPORT.id,
  name: REPORT.name,
  title: REPORT.title,
  time: REPORT.time,
  luck: REPORT.luck,
  morale: REPORT.morale,
  dot: REPORT.dot,
  attacker: REPORT.attacker,
  attackerVillage: REPORT.attackerVillage,
  attackerQuantity: REPORT.attackerQuantity,
  attackerLosses: REPORT.attackerLosses,
};

/** A barbarian village as the defender, and an attacker deleted after the import. */
const REPORT_BARBARIAN: BattleReport = {
  ...REPORT,
  attacker: { ...REPORT.attacker!, deleted: true },
  defender: undefined,
};

const ATTACKS: IncomingAttack[] = [
  {
    id: 1,
    name: 'Angriff',
    commandId: 1,
    sourceId: 100,
    targetId: VILLAGE_ID,
    sourceX: 510,
    sourceY: 520,
    arrival: hoursAgo(-1),
    sendTime: hoursAgo(1),
    unit: 'ram',
    attackerName: 'Dabocka',
    attackerId: 1577344226,
    actions: [],
    attackCount: 2,
    rating: { attackSize: 'LARGE', isOffensive: true, watchtowerDetected: true, units: { axe: 6000, light: 3000 } },
  },
  {
    id: 2,
    name: 'Angriff',
    commandId: 2,
    sourceId: 101,
    targetId: VILLAGE_ID,
    sourceX: 511,
    sourceY: 521,
    arrival: hoursAgo(-26),
    sendTime: hoursAgo(1),
    unit: 'light',
    attackerName: 'Dwight Schrute',
    attackerId: 1577344227,
    actions: [],
    attackCount: 1,
    rating: { attackSize: 'SMALL', isOffensive: false, defensiveSourceVillage: true },
  },
];

/** Every hover shows the sample report, after a short delay so the loading state is visible too. */
const LOADERS: Loaders = {
  report: async (reportId) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { ...REPORT, id: reportId };
  },
  dossier: async () => FULL,
};

function loadedChampionReports(): HTMLElement {
  const table = renderChampionReports(FULL, VILLAGE_ID);
  void embedChampionReports(table, FULL, LOADERS);
  return table;
}

const scenarios: ReadonlyArray<readonly [string, string, () => HTMLElement | null]> = [
  ['Notiz — eine', 'wide', () => renderNotes(ONE_NOTE)],
  ['Notizen — mehrere, mit Umbruch', 'wide', () => renderNotes(MANY_NOTES)],
  ['Fakten — alles bekannt', 'column', () => renderFacts(FULL, LOADERS)],
  ['Fakten — wenig bekannt, kein Wachturm', 'column', () => renderFacts(SPARSE, LOADERS)],
  ['Fakten — nichts bekannt (nur Zustimmung 100)', 'column', () => renderFacts(EMPTY, LOADERS)],
  ['Letzte Berichte', 'panel', () => renderLatestReports(FULL, LOADERS)],
  ['Letzte Berichte — keine sichtbaren (rendert nichts)', 'panel', () => renderLatestReports(EMPTY, LOADERS)],
  ['Eingebetteter Bericht', 'panel', () => panel('TW Forge · Beste Berichte', [renderBattleReport(REPORT)])],
  [
    'Eingebetteter Bericht — zensiert',
    'panel',
    () => panel('TW Forge · Beste Berichte', [renderBattleReport(REPORT_REDACTED)]),
  ],
  [
    'Eingebetteter Bericht — gelöschter Angreifer, Barbarendorf',
    'panel',
    () => panel('TW Forge · Beste Berichte', [renderBattleReport(REPORT_BARBARIAN)]),
  ],
  ['Beste Berichte — Gerüst vor dem Laden', 'wide', () => renderChampionReports(FULL, VILLAGE_ID)],
  ['Beste Berichte — geladen', 'wide', loadedChampionReports],
  [
    'Eintreffend — fremdes Dorf',
    'panel',
    () => renderForeignAttacks(ATTACKS, dopplerCounter(ATTACKS), VILLAGE_ID, LOADERS),
  ],
];

function panel(title: string, children: HTMLElement[]): HTMLElement {
  const table = document.createElement('table');
  table.className = 'vis twf-dossier';
  const body = table.createTBody();
  const heading = document.createElement('th');
  heading.className = 'twf-dossier-title';
  heading.textContent = title;
  body.insertRow().appendChild(heading);
  body
    .insertRow()
    .insertCell()
    .append(...children);
  return table;
}

injectStyles();
const root = document.getElementById('scenarios')!;
for (const [title, width, build] of scenarios) {
  const card = document.createElement('section');
  card.className = `card card-${width}`;
  const heading = document.createElement('h2');
  heading.textContent = title;
  card.appendChild(heading);

  const rendered = build();
  if (rendered) {
    card.appendChild(rendered);
  } else {
    const empty = document.createElement('p');
    empty.className = 'nothing';
    empty.textContent = 'Es wird nichts eingefügt — genau so soll es sein.';
    card.appendChild(empty);
  }
  root.appendChild(card);
}
