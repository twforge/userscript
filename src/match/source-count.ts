export interface AttackSource {
  sourceX: number;
  sourceY: number;
  /** How many identical attacks the entry stands for. */
  attackCount: number;
}

/**
 * Counts the attacks per source village. The returned function gives the count for an attack's
 * source, 1 for a source that is not among `attacks`.
 */
export function dopplerCounter(attacks: ReadonlyArray<AttackSource>): (attack: AttackSource) => number {
  const counts = new Map<string, number>();
  for (const attack of attacks) {
    const key = sourceKey(attack);
    counts.set(key, (counts.get(key) ?? 0) + attack.attackCount);
  }
  return (attack) => counts.get(sourceKey(attack)) ?? 1;
}

function sourceKey(attack: AttackSource): string {
  return `${attack.sourceX}|${attack.sourceY}`;
}
