import { describe, expect, it } from "vitest";
import { compareGameNames, searchGames } from "./game-sort";

describe("Spelens bokstavsordning", () => {
  it("placerar spel som börjar med siffror före bokstäver", () => {
    expect(["Algebra", "21-spelet", "3-spelet"].sort(compareGameNames)).toEqual([
      "3-spelet",
      "21-spelet",
      "Algebra",
    ]);
  });

  describe("Sökning efter spel", () => {
    const games = [
      { label: "Först till 21", to: "/forst-till-21" },
      { label: "Sänka skepp", to: "/sanka-skepp" },
      { label: "Sudoku", to: "/sudoku" },
      { label: "Stäng lådan", to: "/stang-ladan" },
      { label: "Ordgömma", to: "/ordgomma" },
      { label: "Gör en hel", to: "/gor-en-hel" },
    ];

    it("placerar namn som börjar med söktexten före övriga träffar i svensk ordning", () => {
      expect(searchGames(games, "  S  ").map((game) => game.label)).toEqual([
        "Stäng lådan",
        "Sudoku",
        "Sänka skepp",
        "Först till 21",
      ]);
    });

    it("hittar text inuti namn och hanterar skiftläge och svenska bokstäver", () => {
      expect(searchGames(games, "GÖM")).toEqual([{ label: "Ordgömma", to: "/ordgomma" }]);
      expect(searchGames(games, "go\u0308r").map((game) => game.label)).toEqual(["Gör en hel"]);
      expect(searchGames(games, "xyz")).toEqual([]);
      expect(searchGames(games, "  ")).toEqual([]);
    });
  });

  it("använder svensk bokstavsordning A–Ö", () => {
    expect(["Övning", "Ämnen", "Zebra", "Algebra", "Åtta", "Bråk"].sort(compareGameNames)).toEqual([
      "Algebra",
      "Bråk",
      "Zebra",
      "Åtta",
      "Ämnen",
      "Övning",
    ]);
  });
});
