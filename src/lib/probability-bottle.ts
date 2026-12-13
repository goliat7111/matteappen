export type WeightedOption = {
  id: string;
  count: number;
};

export type BottleHint =
  { kind: "total"; count: number } | { kind: "color"; id: string; count: number };

function countBalls(options: readonly WeightedOption[]): number {
  let total = 0;
  for (const option of options) {
    if (!Number.isSafeInteger(option.count) || option.count < 0) {
      throw new RangeError("Antalet måste vara ett heltal som inte är negativt.");
    }
    total += option.count;
    if (!Number.isSafeInteger(total)) {
      throw new RangeError("Det totala antalet är för stort.");
    }
  }
  if (total === 0) throw new RangeError("Det måste finnas minst en kula.");
  return total;
}

export function bottleHints(options: readonly WeightedOption[]): BottleHint[] {
  const total = countBalls(options);
  return [
    { kind: "total", count: total },
    ...options
      .filter((option) => option.count > 0)
      .map((option): BottleHint => ({ kind: "color", id: option.id, count: option.count })),
  ];
}

export function randomBottleContents(
  colorIds: readonly string[],
  random: () => number = Math.random,
): WeightedOption[] {
  if (colorIds.length < 4 || new Set(colorIds).size !== colorIds.length) {
    throw new RangeError("Det behövs minst fyra olika färger.");
  }
  function randomIndex(size: number) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("Slumptalet måste vara mellan 0 och 1.");
    }
    return Math.floor(value * size);
  }

  const colorCount = 2 + randomIndex(3);
  const minimumTotal = Math.max(3, colorCount);
  const total = minimumTotal + randomIndex(13 - minimumTotal);
  const available = [...colorIds];
  const contents: WeightedOption[] = [];
  for (let i = 0; i < colorCount; i++) {
    const selected = available.splice(randomIndex(available.length), 1)[0];
    if (selected === undefined) throw new Error("Kunde inte välja en färg.");
    contents.push({ id: selected, count: 1 });
  }
  for (let i = colorCount; i < total; i++) {
    const selected = contents[randomIndex(contents.length)];
    if (!selected) throw new Error("Kunde inte välja en färg.");
    selected.count++;
  }
  return contents;
}

export function drawWeightedOption(
  options: readonly WeightedOption[],
  random: () => number = Math.random,
): string {
  const total = countBalls(options);

  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("Slumptalet måste vara mellan 0 och 1.");
  }

  let draw = value * total;
  for (const option of options) {
    if (draw < option.count) return option.id;
    draw -= option.count;
  }
  throw new Error("Kunde inte välja ett utfall.");
}

export function drawWeightedOptions(
  options: readonly WeightedOption[],
  count: number,
  random: () => number = Math.random,
): string[] {
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new RangeError("Antalet skakningar måste vara ett heltal större än noll.");
  }
  return Array.from({ length: count }, () => drawWeightedOption(options, random));
}
