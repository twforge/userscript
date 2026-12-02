// Renders a stored report the way the game's own report page does.
//
// It does not restyle anything: it emits the game's own markup and class names — `vis` tables,
// `unit-item`/`hidden` cells, `icon header wood` resource sprites — so the game's stylesheet applies
// and the report keeps looking like one across game updates.
//
// Every field is optional in the contract for two reasons: the report may not have carried it (no
// scouting, no ram damage), or it describes a side this user may not see. Both are treated the same —
// the section is left out.

import type { BattleReport } from '../api/types.ts';
import { worldUnits } from '../env.ts';
import { buildingLabel, compareBuildings, UNIT_ORDER } from '../labels.ts';
import { gameImage, headerCell, textElement, unitImage } from './dom.ts';
import { exactMoment } from './format.ts';
import { playerLink, villageLink } from './game-links.ts';

type Troops = NonNullable<BattleReport['attackerQuantity']>;
type Resources = NonNullable<BattleReport['resources']>;
type Village = NonNullable<BattleReport['attackerVillage']>;
type Player = NonNullable<BattleReport['attacker']>;

const RESOURCES: ReadonlyArray<readonly [keyof Resources, string]> = [
  ['wood', 'Holz'],
  ['stone', 'Lehm'],
  ['iron', 'Eisen'],
];

export function renderBattleReport(report: BattleReport): HTMLElement {
  const units = worldUnits(UNIT_ORDER);

  const block = window.document.createElement('div');
  block.className = 'twf-report';
  block.append(headline(report), luck(report));

  // A report names no player only when the game showed no player link. Barbarians never attack, so a
  // nameless attacker was deleted before the import; a nameless defender is a barbarian village. A player
  // deleted after the import is still named and carries the deleted flag.
  const attacker = side(
    'Angreifer',
    'Herkunft',
    report.attacker,
    'Gelöschter Spieler',
    report.attackerVillage,
    report.attackerQuantity,
    report.attackerLosses,
    units,
  );
  if (attacker) block.appendChild(attacker);

  const defender = side(
    'Verteidiger',
    'Ziel',
    report.defender,
    'Barbaren',
    report.defenderVillage,
    report.defenderQuantity,
    report.defenderLosses,
    units,
  );
  if (defender) block.appendChild(defender);

  const scouted = renderScouted(report, units);
  if (scouted) block.appendChild(scouted);

  const results = renderResults(report);
  if (results) block.appendChild(results);
  return block;
}

function headline(report: BattleReport): HTMLElement {
  const table = visTable();
  const body = table.createTBody();
  const time = body.insertRow();
  time.appendChild(headerCell('Kampfzeit'));
  time.insertCell().textContent = exactMoment(report.time);

  const result = body.insertRow();
  const cell = result.insertCell();
  cell.colSpan = 2;
  const heading = window.document.createElement('h4');
  heading.className = 'twf-report-headline';
  heading.textContent = report.title;
  cell.appendChild(heading);
  return table;
}

/** Luck and morale. The luck bar uses the game's own two images over a 100px track, half per side. */
function luck(report: BattleReport): HTMLElement {
  const wrap = window.document.createElement('div');
  wrap.className = 'twf-report-luck';

  wrap.appendChild(gameImage('rabe_grau.webp', 'Pech', 'twf-report-luck-icon'));

  const track = window.document.createElement('div');
  track.className = 'twf-report-luck-track';
  const bar = window.document.createElement('div');
  bar.className =
    report.luck >= 0 ? 'twf-report-luck-bar twf-report-luck-good' : 'twf-report-luck-bar twf-report-luck-bad';
  // The bar grows out of the middle: right for good luck, left for bad. Luck of ±25 fills its half.
  bar.style.width = `${Math.min(50, Math.abs(report.luck) * 2)}%`;
  track.appendChild(bar);
  wrap.appendChild(track);

  wrap.append(
    gameImage('klee.webp', 'Glück', 'twf-report-luck-icon'),
    textElement(
      'span',
      `${report.luck > 0 ? '+' : ''}${report.luck.toLocaleString('de-DE', { maximumFractionDigits: 1 })}%`,
      'twf-report-luck-value',
    ),
    textElement('span', `Moral: ${report.morale}%`, 'twf-report-morale'),
  );
  return wrap;
}

function side(
  label: string,
  villageLabel: string,
  player: Player | undefined,
  withoutPlayer: string,
  village: Village | undefined,
  quantity: Troops | undefined,
  losses: Troops | undefined,
  units: readonly string[],
): HTMLElement | null {
  if (!player && !village && !quantity) return null;

  const table = visTable();
  const body = table.createTBody();

  const head = body.insertRow();
  const who = headerCell('');
  if (!player) who.textContent = withoutPlayer;
  // A deleted player has no page in the game any more, so the name stays plain text.
  else if (player.deleted) who.textContent = `${player.name} (gelöscht)`;
  else who.appendChild(playerLink(player.name, player.id));
  head.append(headerCell(`${label}:`), who);

  if (village) {
    const place = body.insertRow();
    place.insertCell().textContent = villageLabel;
    place.insertCell().appendChild(villageLink(`${village.name} (${village.x}|${village.y})`, village.id));
  }

  if (quantity || losses) {
    const row = body.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 2;
    cell.className = 'twf-report-units-cell';
    cell.appendChild(unitTable(quantity, losses, units));
  }
  return table;
}

/**
 * One column per unit of the world, the empty ones included and faded out like in the game. That is
 * what lines the attacker and defender rows up under each other.
 */
function unitTable(quantity: Troops | undefined, losses: Troops | undefined, units: readonly string[]): HTMLElement {
  const table = visTable();
  table.classList.add('twf-report-units');

  const head = table.createTHead().insertRow();
  head.className = 'center';
  head.appendChild(window.document.createElement('td'));
  for (const unit of units) {
    const cell = window.document.createElement('td');
    const icon = unitImage(unit);
    if ((quantity?.[unit] ?? 0) === 0 && (losses?.[unit] ?? 0) === 0) icon.className = 'faded';
    cell.appendChild(icon);
    head.appendChild(cell);
  }

  const body = table.createTBody();
  if (quantity) appendCounts(body, 'Anzahl:', quantity, units);
  if (losses) appendCounts(body, 'Verluste:', losses, units);
  return table;
}

function appendCounts(body: HTMLTableSectionElement, label: string, troops: Troops, units: readonly string[]): void {
  const row = body.insertRow();
  row.insertCell().textContent = label;
  for (const unit of units) {
    const count = troops[unit] ?? 0;
    const cell = row.insertCell();
    cell.className = count === 0 ? 'unit-item hidden' : 'unit-item';
    cell.textContent = String(count);
  }
}

function renderScouted(report: BattleReport, units: readonly string[]): HTMLElement | null {
  const buildings = Object.entries(report.buildings ?? {})
    .filter(([, level]) => level > 0)
    .sort(([a], [b]) => compareBuildings(a, b));
  if (!report.resources && buildings.length === 0 && !report.unitsOutside) return null;

  const section = window.document.createElement('div');
  section.appendChild(sectionTitle('Spionage'));

  if (report.resources) {
    const table = visTable();
    const row = table.createTBody().insertRow();
    row.appendChild(headerCell('Erspähte Rohstoffe:'));
    row.insertCell().appendChild(resourceList(report.resources));
    section.appendChild(table);
  }

  if (buildings.length > 0) {
    // The game splits the buildings over two tables side by side, the first one taking the odd row.
    const split = Math.ceil(buildings.length / 2);
    const columns = window.document.createElement('div');
    columns.className = 'twf-report-building-columns';
    columns.append(buildingTable(buildings.slice(0, split)), buildingTable(buildings.slice(split)));
    section.appendChild(columns);
  }

  if (report.unitsOutside) {
    section.append(sectionTitle('Einheiten außerhalb:'), unitTable(report.unitsOutside, undefined, units));
  }
  return section;
}

function buildingTable(entries: ReadonlyArray<readonly [string, number]>): HTMLTableElement {
  const table = visTable();
  table.className = 'vis twf-report-buildings';
  const head = table.createTHead().insertRow();
  head.append(headerCell('Gebäude'), headerCell('Stufe'));

  const body = table.createTBody();
  for (const [building, level] of entries) {
    const row = body.insertRow();
    const name = row.insertCell();
    name.append(
      gameImage(`buildings/${building}.webp`, buildingLabel(building), 'twf-report-building-icon'),
      window.document.createTextNode(` ${buildingLabel(building)}`),
    );
    row.insertCell().textContent = String(level);
  }
  return table;
}

function renderResults(report: BattleReport): HTMLElement | null {
  const rows: Array<readonly [string, HTMLElement | string]> = [];
  if (report.haul) rows.push(['Beute:', resourceList(report.haul)]);
  if (report.ramDamage) {
    rows.push([
      'Schaden durch Rammböcke:',
      `Wall beschädigt von Level ${report.ramDamage.levelBefore} auf Level ${report.ramDamage.levelAfter}`,
    ]);
  }
  if (report.catapultDamage) {
    const damage = report.catapultDamage;
    const building = damage.building ? buildingLabel(damage.building) : 'Gebäude';
    rows.push([
      'Schaden durch Katapultbeschuss:',
      `${building} beschädigt von Level ${damage.levelBefore} auf Level ${damage.levelAfter}`,
    ]);
  }
  if (report.loyalty) {
    rows.push(['Zustimmung:', `${report.loyalty.before} auf ${report.loyalty.after}`]);
  }
  if (rows.length === 0) return null;

  const table = visTable();
  const body = table.createTBody();
  for (const [label, value] of rows) {
    const row = body.insertRow();
    row.appendChild(headerCell(label));
    const cell = row.insertCell();
    if (typeof value === 'string') cell.textContent = value;
    else cell.appendChild(value);
  }
  return table;
}

function resourceList(resources: Resources): HTMLElement {
  const wrap = window.document.createElement('span');
  for (const [key, name] of RESOURCES) {
    const chip = window.document.createElement('span');
    chip.className = 'nowrap twf-report-resource';
    // The game draws resource icons as CSS sprites, not images.
    const icon = window.document.createElement('span');
    icon.className = `icon header ${key}`;
    icon.title = name;
    icon.textContent = ' ';
    chip.append(icon, window.document.createTextNode(resources[key].toLocaleString('de-DE')));
    wrap.appendChild(chip);
  }
  return wrap;
}

function visTable(): HTMLTableElement {
  const table = window.document.createElement('table');
  table.className = 'vis';
  return table;
}

function sectionTitle(label: string): HTMLElement {
  const heading = window.document.createElement('h4');
  heading.className = 'twf-report-section-title';
  heading.textContent = label;
  return heading;
}
