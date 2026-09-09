export const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const matchesSearch = (
  search: string,
  ...fields: (string | null | undefined)[]
) => {
  const needle = normalizeText(search.trim());
  if (needle === "") return true;
  return fields.some((field) => field != null && normalizeText(field).includes(needle));
};
