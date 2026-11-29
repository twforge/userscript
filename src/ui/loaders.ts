import type { BattleReport, VillageDossier } from '../api/types.ts';

/** Fetches the data the ui only needs on demand, such as on hover. */
export interface Loaders {
  report(reportId: number): Promise<BattleReport>;
  dossier(villageId: number): Promise<VillageDossier>;
}
