import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readIncomingsRowFacts, readLinkedId, readRowArrival } from '../src/match/row-facts.ts';

const clock = { nowMs: Date.UTC(2026, 6, 11, 10, 0, 0), utcOffsetSec: 7200 };
const ARRIVAL_MS = Date.UTC(2026, 6, 11, 12, 18, 55);

const commandCell = (label: string) => ({ querySelector: () => ({}), textContent: label });
const plainCell = (content: string) => ({ querySelector: () => null, textContent: content });

function row(hrefs: string[], cells: unknown[]): HTMLTableRowElement {
  return {
    cells,
    querySelector: (selector: string) => {
      const matches = (href: string) =>
        selector.split(', ').some((part) => {
          const [, operator, value] = part.match(/a\[href(\$|\*)="(.+)"\]/) ?? [];
          return operator === '$' ? href.endsWith(value!) : href.includes(value!);
        });
      const href = hrefs.find(matches);
      return href == null ? null : { getAttribute: () => href };
    },
  } as unknown as HTMLTableRowElement;
}

const arrivalCell = plainCell('heute um 14:18:55');

test('an arrival in the attack name is not taken for the arrival of the row', () => {
  const renamed = row([], [commandCell('Ramme » morgen um 09:00:00 «'), arrivalCell]);

  assert.equal(readRowArrival(renamed, clock), ARRIVAL_MS);
});

test('a hidden source column leaves the source out instead of losing the row', () => {
  const withoutSource = row(['/game.php?village=528&screen=overview'], [commandCell('Ramme'), arrivalCell]);

  assert.deepEqual(readIncomingsRowFacts(withoutSource, clock), {
    targetId: 528,
    sourceId: undefined,
    arrivalMs: ARRIVAL_MS,
  });
});

test('a link to a screen with a longer name does not count', () => {
  const root = row(['/game.php?village=1&screen=overview_villages&mode=incomings'], []);

  assert.equal(readLinkedId(root, 'overview', 'village'), null);
});

test('reads a linked id with further parameters behind the screen', () => {
  const root = row(['/game.php?village=1&t=2&screen=info_village&id=6627'], []);

  assert.equal(readLinkedId(root, 'info_village', 'id'), 6627);
});
