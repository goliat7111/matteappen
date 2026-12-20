import { describe, expect, it } from "vitest";
import {
  fisherYatesShuffle,
  generateBingoCard,
  generateBingoCards,
  normalizeBingoWords,
  normalizeBingoHeader,
  generateTraditionalBingoCards,
  validateTraditionalBingoWords,
  validateBingoWords,
  generateTraditional50BingoCards,
  generateTraditional25BingoCards,
} from "./bingo-generator";

describe("bingogeneratorns ordlista", () => {
  it("trimnar rader, ignorerar tomma rader och filtrerar dubbletter utan att förändra originalet", () => {
    const input = "  Äpple\r\näpple\n\nBanana  \r\nCitron\nÖl";
    const words = normalizeBingoWords(input);

    expect(words).toEqual(["Äpple", "Banana", "Citron", "Öl"]);
    expect(input).toBe("  Äpple\r\näpple\n\nBanana  \r\nCitron\nÖl");
  });

  it("kräver minst nio unika ord", () => {
    expect(validateBingoWords("ett\ntvå\ntre")).toBe(
      "Ordlistan måste innehålla minst nio olika ord eller begrepp.",
    );
    expect(validateBingoWords(Array.from({ length: 9 }, (_, i) => `ord ${i + 1}`).join("\n"))).toBeNull();
  });

  it("hanterar svenska tecken och blandar en kopia med Fisher-Yates", () => {
    const input = ["Åska", "Älg", "Örn", "Bil", "Bok", "Dator", "Moln", "Vind", "Sol"];
    const original = [...input];
    const shuffled = fisherYatesShuffle(input, () => 0);

    expect(input).toEqual(original);
    expect(shuffled).not.toBe(input);
    expect(shuffled).toHaveLength(9);
  });
});

describe("bingogeneratorns brickor", () => {
  it("skapar exakt nio unika ruteord i en 3 x 3-bricka", () => {
    const words = Array.from({ length: 12 }, (_, i) => `ord ${i + 1}`);
    const card = generateBingoCard(words);

    expect(card).toHaveLength(3);
    expect(card.flat()).toHaveLength(9);
    expect(new Set(card.flat()).size).toBe(9);
  });

  it("skapar exakt sex olika brickor utan att ändra ordlistan", () => {
    const input = Array.from({ length: 15 }, (_, i) => `begrepp ${i + 1}`).join("\n");
    const cards = generateBingoCards(input);

    expect(cards).toHaveLength(6);
    expect(new Set(cards.map((card) => JSON.stringify(card))).size).toBe(6);
    for (const card of cards) {
      expect(card.flat()).toHaveLength(9);
      expect(new Set(card.flat()).size).toBe(9);
    }
  });

  it("behåller befintliga brickor vid valideringsfel", () => {
    expect(() => generateBingoCards("ett\ntvå")).toThrow(
      "Ordlistan måste innehålla minst nio olika ord eller begrepp.",
    );
  });
});

describe("traditionellt 75-rutsbingo", () => {
  it("accepterar fem unika bokstäver och hanterar svenska bokstäver", () => {
    expect(normalizeBingoHeader(" bingo ")).toBe("BINGO");
    expect(normalizeBingoHeader("SKÅLA")).toBe("SKÅLA");
    expect(normalizeBingoHeader("ÅÄÖ")).toBeNull();
    expect(normalizeBingoHeader("BBBCD")).toBeNull();
  });

  it("kräver inte ordlista och använder siffrorna 1–75", () => {
    expect(validateTraditionalBingoWords("")).toBeNull();
  });

  it("skapar den begärda mängden olika brickor med siffrorna 1–75", () => {
    const input = "";
    for (const count of [3, 4]) {
      const cards = generateTraditionalBingoCards(input, count);
      expect(cards).toHaveLength(count);
      expect(new Set(cards.map((card) => JSON.stringify(card))).size).toBe(count);
      for (const card of cards) {
        expect(card).toHaveLength(75);
        expect(new Set(card).size).toBe(75);
        for (let panel = 0; panel < 3; panel++) {
          for (let column = 0; column < 5; column++) {
            const values = [0, 1, 2, 3, 4].map(
              (row) => card[panel * 25 + row * 5 + column]!,
            );
            expect(values.every((value) => value >= column * 15 + 1 && value <= (column + 1) * 15)).toBe(true);
          }
        }
      }
    }
  });
});

describe("traditionellt 50-rutsbingo", () => {
  it("skapar två 5 x 5-fält med talen 1–50 i rätt kolumnintervall", () => {
    const cards = generateTraditional50BingoCards(4);
    expect(cards).toHaveLength(4);
    expect(new Set(cards.map((card) => JSON.stringify(card))).size).toBe(4);
    for (const card of cards) {
      expect(card).toHaveLength(50);
      expect(new Set(card).size).toBe(50);
      for (let panel = 0; panel < 2; panel++) {
        for (let column = 0; column < 5; column++) {
          const values = [0, 1, 2, 3, 4].map(
            (row) => card[panel * 25 + row * 5 + column]!,
          );
          expect(values.every((value) =>
            value >= column * 10 + 1 && value <= (column + 1) * 10
          )).toBe(true);
        }
      }
    }
  });
});

describe("traditionellt 25-rutsbingo", () => {
  it("skapar ett 5 x 5-fält med talen 1–25 i rätt kolumnintervall", () => {
    const cards = generateTraditional25BingoCards(4);
    expect(cards).toHaveLength(4);
    expect(new Set(cards.map((card) => JSON.stringify(card))).size).toBe(4);
    for (const card of cards) {
      expect(card).toHaveLength(25);
      expect(new Set(card).size).toBe(25);
      for (let column = 0; column < 5; column++) {
        const values = [0, 1, 2, 3, 4].map(
          (row) => card[row * 5 + column]!,
        );
        expect(values.every((value) =>
          value >= column * 5 + 1 && value <= (column + 1) * 5
        )).toBe(true);
      }
    }
  });
});
