export type BingoCard = string[][];
export type TraditionalBingoCard = number[];

export function normalizeBingoWords(input: string): string[] {
  const seen = new Set<string>();
  const words: string[] = [];

  for (const line of input.split(/\r?\n/)) {
    const word = line.trim();
    if (!word) continue;
    const key = word.normalize("NFC").toLocaleLowerCase("sv");
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(word.normalize("NFC"));
  }

  return words;
}

export function validateBingoWords(input: string): string | null {
  return normalizeBingoWords(input).length >= 9
    ? null
    : "Ordlistan måste innehålla minst nio olika ord eller begrepp.";
}

export function fisherYatesShuffle<T>(values: readonly T[], random = Math.random): T[] {
  const shuffled = [...values];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled;
}

export function generateBingoCard(words: readonly string[], random = Math.random): BingoCard {
  const selected = fisherYatesShuffle(words, random).slice(0, 9);
  if (selected.length !== 9) throw new Error("Det krävs minst nio olika ord.");
  return [selected.slice(0, 3), selected.slice(3, 6), selected.slice(6, 9)];
}

export function generateBingoCards(input: string, count = 6, random = Math.random): BingoCard[] {
  if (!Number.isInteger(count) || count < 1)
    throw new Error("Antalet brickor måste vara minst ett.");
  const words = normalizeBingoWords(input);
  if (words.length < 9)
    throw new Error("Ordlistan måste innehålla minst nio olika ord eller begrepp.");

  const cards: BingoCard[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  const attemptLimit = Math.max(1000, count * 100);

  while (cards.length < count && attempts < attemptLimit) {
    attempts++;
    const card = generateBingoCard(words, random);
    const key = JSON.stringify(card);
    if (!seen.has(key)) {
      seen.add(key);
      cards.push(card);
    }
  }

  if (cards.length !== count) {
    throw new Error("Det gick inte att skapa tillräckligt många olika brickor.");
  }
  return cards;
}

export function normalizeBingoHeader(input: string): string | null {
  const header = input.trim().normalize("NFC").toLocaleUpperCase("sv");
  const letters = Array.from(header);
  if (!/^[A-ZÅÄÖ]{5}$/.test(header) || new Set(letters).size !== 5) return null;
  return header;
}

export function validateTraditionalBingoWords(input: string): string | null {
  return null;
}

export function generateTraditionalBingoCard(
  _words: readonly string[],
  random = Math.random,
): TraditionalBingoCard {
  const result: number[] = Array(75);
  for (let column = 0; column < 5; column++) {
    const first = column * 15 + 1;
    const pool = Array.from({ length: 15 }, (_, index) => first + index);
    const shuffled = fisherYatesShuffle(pool, random);
    for (let panel = 0; panel < 3; panel++) {
      for (let row = 0; row < 5; row++) {
        result[panel * 25 + row * 5 + column] = shuffled[panel * 5 + row]!;
      }
    }
  }
  return result;
}

export function generateTraditional50BingoCard(random = Math.random): TraditionalBingoCard {
  const result: number[] = Array(50);
  for (let column = 0; column < 5; column++) {
    const first = column * 10 + 1;
    const pool = Array.from({ length: 10 }, (_, index) => first + index);
    const shuffled = fisherYatesShuffle(pool, random);
    for (let panel = 0; panel < 2; panel++) {
      for (let row = 0; row < 5; row++) {
        result[panel * 25 + row * 5 + column] = shuffled[panel * 5 + row]!;
      }
    }
  }
  return result;
}

export function generateTraditional50BingoCards(
  count: number,
  random = Math.random,
): TraditionalBingoCard[] {
  if (![3, 4].includes(count)) throw new Error("Välj 3 eller 4 brickor.");
  const cards: TraditionalBingoCard[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  while (cards.length < count && attempts < count * 100) {
    attempts++;
    const card = generateTraditional50BingoCard(random);
    const key = JSON.stringify(card);
    if (!seen.has(key)) {
      seen.add(key);
      cards.push(card);
    }
  }
  if (cards.length !== count)
    throw new Error("Det gick inte att skapa tillräckligt många olika brickor.");
  return cards;
}

export function generateTraditional25BingoCard(random = Math.random): TraditionalBingoCard {
  const result: number[] = Array(25);
  for (let column = 0; column < 5; column++) {
    const first = column * 5 + 1;
    const pool = Array.from({ length: 5 }, (_, index) => first + index);
    const shuffled = fisherYatesShuffle(pool, random);
    for (let row = 0; row < 5; row++) {
      result[row * 5 + column] = shuffled[row]!;
    }
  }
  return result;
}

export function generateTraditional25BingoCards(
  count: number,
  random = Math.random,
): TraditionalBingoCard[] {
  if (![3, 4].includes(count)) throw new Error("Välj 3 eller 4 brickor.");
  const cards: TraditionalBingoCard[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  while (cards.length < count && attempts < count * 100) {
    attempts++;
    const card = generateTraditional25BingoCard(random);
    const key = JSON.stringify(card);
    if (!seen.has(key)) {
      seen.add(key);
      cards.push(card);
    }
  }
  if (cards.length !== count)
    throw new Error("Det gick inte att skapa tillräckligt många olika brickor.");
  return cards;
}

export function generateTraditionalBingoCards(
  _input: string,
  count: number,
  random = Math.random,
): TraditionalBingoCard[] {
  if (![3, 4].includes(count)) throw new Error("Välj 3 eller 4 brickor.");

  const cards: TraditionalBingoCard[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  const attemptLimit = count * 100;

  while (cards.length < count && attempts < attemptLimit) {
    attempts++;
    const card = generateTraditionalBingoCard([], random);
    const key = JSON.stringify(card);
    if (!seen.has(key)) {
      seen.add(key);
      cards.push(card);
    }
  }
  if (cards.length !== count)
    throw new Error("Det gick inte att skapa tillräckligt många olika brickor.");
  return cards;
}
