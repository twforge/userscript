import { fetchBattleReport, fetchVillageDossier } from '../api/requests.ts';
import type { Loaders } from '../ui/loaders.ts';

/** Loads from the TW Forge API. */
export const apiLoaders: Loaders = {
  report: (reportId) => fetchBattleReport(reportId),
  dossier: (villageId) => fetchVillageDossier(villageId),
};
