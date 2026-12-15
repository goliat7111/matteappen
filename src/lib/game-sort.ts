const swedishOrder = new Intl.Collator("sv", { numeric: true, sensitivity: "base" });

export function compareGameNames(a: string, b: string): number {
  const aStartsWithNumber = /^\d/.test(a);
  const bStartsWithNumber = /^\d/.test(b);
  if (aStartsWithNumber !== bStartsWithNumber) return aStartsWithNumber ? -1 : 1;
  return swedishOrder.compare(a, b);
}

export function searchGames<T extends { label: string }>(games: readonly T[], query: string): T[] {
  const search = query.trim().normalize("NFC").toLocaleLowerCase("sv");
  if (!search) return [];

  const matchingGames = games
    .map((game) => ({ game, name: game.label.normalize("NFC").toLocaleLowerCase("sv") }))
    .filter(({ name }) => name.includes(search));

  return matchingGames
    .sort(
      (a, b) =>
        Number(b.name.startsWith(search)) - Number(a.name.startsWith(search)) ||
        compareGameNames(a.game.label, b.game.label),
    )
    .map(({ game }) => game);
}
