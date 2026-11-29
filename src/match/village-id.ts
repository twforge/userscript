/** Read and validate the external village id from an info_village URL. */
export function parseInfoVillageId(url: string): number | null {
  const value = new URL(url).searchParams.get('id');
  if (!value || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
