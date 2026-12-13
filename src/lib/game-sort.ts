const swedishOrder = new Intl.Collator("sv", { numeric: true, sensitivity: "base" });

export function compareGameNames(a: string, b: string): number {
  const aStartsWithNumber = /^\d/.test(a);
  const bStartsWithNumber = /^\d/.test(b);
  if (aStartsWithNumber !== bStartsWithNumber) return aStartsWithNumber ? -1 : 1;
  return swedishOrder.compare(a, b);
}