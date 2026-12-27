export type Item = { id: string; title: string; count: number };
export const initial: Item[] = [
  "Орбита",
  "Призма",
  "Сетка",
  "Течение",
  "Баланс",
].map((title, i) => ({
  title,
  id: String(i + 1),
  count: [12, 36, 0, 9, 24][i]!,
}));
export function valid(item: Item) {
  return (
    !!item &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    Number.isSafeInteger(item.count) &&
    item.count >= 0
  );
}
export function save(items: Item[], item: Item) {
  const next = { ...item, title: item.title.trim() };
  if (!valid(next)) throw new Error("Проверьте название и остаток");
  return items.some((row) => row.id === item.id)
    ? items.map((row) => (row.id === item.id ? next : row))
    : [next, ...items];
}
export function parse(raw: string | null): Item[] {
  if (raw === null) return initial;
  const items = JSON.parse(raw);
  if (!Array.isArray(items) || !items.every(valid))
    throw new Error("Invalid data");
  return items;
}
