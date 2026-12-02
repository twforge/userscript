import { indexByCommandId } from './command-id.ts';

export interface MatchableAttack {
  commandId?: number;
  sourceId: number;
  targetId: number;
  /** ISO timestamp. */
  arrival: string;
  /** How many identical attacks (same source, target and arrival) the entry stands for. */
  attackCount: number;
}

/** What a game row reveals about its attack. The source is unknown in rows that do not show it. */
export interface RowFacts {
  targetId: number;
  sourceId?: number;
  arrivalMs: number;
}

/**
 * Matches game rows to attacks. A row's command id is the exact key. An entry standing for several
 * identical attacks carries only one of their command ids, so a row whose id is unknown falls back to
 * target, source and arrival — but only onto such an entry, only while it has unclaimed attacks left,
 * and only when exactly one entry fits.
 *
 * `rowFacts` is called only when the fallback is needed.
 */
export function createAttackMatcher<T extends MatchableAttack>(
  attacks: ReadonlyArray<T>,
): (commandId: number | null, rowFacts: () => RowFacts | null) => T | undefined {
  const byCommandId = indexByCommandId(attacks);
  // The attack whose command id is stored is one of the identical ones, so the rest are spare.
  const spare = new Map<T, number>();
  for (const attack of attacks) {
    if (attack.commandId != null && attack.attackCount > 1) spare.set(attack, attack.attackCount - 1);
  }

  return (commandId, rowFacts) => {
    const exact = commandId == null ? undefined : byCommandId.get(commandId);
    if (exact || spare.size === 0) return exact;

    const facts = rowFacts();
    if (!facts) return undefined;
    const candidates = [...spare.keys()].filter(
      (attack) =>
        attack.targetId === facts.targetId &&
        (facts.sourceId == null || attack.sourceId === facts.sourceId) &&
        sameMoment(Date.parse(attack.arrival), facts.arrivalMs),
    );
    const [match] = candidates;
    if (!match || candidates.length > 1) return undefined;

    const left = spare.get(match)! - 1;
    if (left === 0) spare.delete(match);
    else spare.set(match, left);
    return match;
  };
}

/** Compares at the row's precision: worlds without milliseconds only show whole seconds. */
function sameMoment(attackMs: number, rowMs: number): boolean {
  return rowMs % 1000 === 0 ? Math.floor(attackMs / 1000) * 1000 === rowMs : attackMs === rowMs;
}
