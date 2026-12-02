export interface CommandRating {
  commandId?: number;
}

/** Build the exact game-command lookup used by every page that enriches incoming attacks. */
export function indexByCommandId<T extends CommandRating>(ratings: ReadonlyArray<T>): Map<number, T> {
  const result = new Map<number, T>();
  for (const rating of ratings) {
    if (rating.commandId != null) result.set(rating.commandId, rating);
  }
  return result;
}

/** Read the game command id from a quickedit container, returning null for absent/invalid ids. */
export function readCommandId(root: ParentNode): number | null {
  const raw = root.querySelector<HTMLElement>('.quickedit')?.dataset['id'];
  if (!raw) return null;

  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
