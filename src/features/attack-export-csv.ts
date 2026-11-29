export const CSV_HEADER = 'commandId,source,target,player,arrivalEpochMilli,size,name';

export interface AttackExportRow {
  commandId: string;
  source: string;
  target: string;
  player: string;
  arrival: number;
  size: string;
  name: string;
}

/** Serialize one export row. The player-controlled name is always quoted per RFC 4180. */
export function serializeAttackRow(row: AttackExportRow): string {
  const name = row.name.replace(/"/g, '""');
  return `${row.commandId},${row.source},${row.target},${row.player},${row.arrival},${row.size},"${name}"`;
}
