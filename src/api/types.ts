// Short names for the contract's schemas, plus what the script already reads ahead of the contract.

import type { components } from '@twforge/developer-api';

type Schemas = components['schemas'];

export type AttackRating = Schemas['AttackRating'];
export type AttackSize = Schemas['AttackSize'];
export type BattleReport = Schemas['BattleReport'];
export type DossierLoyalty = Schemas['DossierLoyalty'];
export type DossierNote = Schemas['DossierNote'];
export type DossierReportIcon = Schemas['DossierReportIcon'];
export type DossierReportRef = Schemas['DossierReportRef'];
export type DossierTroopsOutside = Schemas['DossierTroopsOutside'];
export type IncomingAttack = Schemas['IncomingAttack'];
export type Troops = Schemas['Troops'];
export type VillageDossier = Schemas['VillageDossier'] & PendingDossierFields;

/**
 * Dossier facts the script already shows but the contract does not carry yet. Shaped like the earlier
 * draft of the contract, so the backend can start delivering them without a script change; drop this
 * once the contract has them.
 */
interface PendingDossierFields {
  /** Whether the village holds a notable defensive garrison. Absent means unknown. */
  bunker?: boolean;
  /** Defensive farm population behind the bunker classification. */
  bunkerDefPopulation?: number;
}
