import { describe, expect, it } from "vitest";
import { CLUES, judgeFigure, type FigureRound } from "./rita-och-gissa";
describe("Rita och gissa figuren", () => {
  for (const [clue, points] of [
    [1, 6],
    [2, 5],
    [3, 4],
    [4, 3],
    [5, 2],
    [6, 1],
  ] as const) {
    it(`ger ${points} poäng efter ledtråd ${clue}`, () => {
      expect(judgeFigure({ player: 1, clue, points: null }, true).points).toBe(points);
    });
  }
  it("går vidare efter fel gissningar och ger noll först efter sjätte ledtråden", () => {
    let round: FigureRound = { player: 1, clue: 1, points: null };
    for (const clue of CLUES) {
      expect(round.clue).toBe(clue);
      expect(round.points).toBeNull();
      round = judgeFigure(round, false);
    }
    expect(round.clue).toBe(6);
    expect(round.points).toBe(0);
  });
  it("kan inte ge poäng två gånger i samma omgång", () => {
    const round = judgeFigure({ player: 1, clue: 1, points: null }, true);
    expect(judgeFigure(round, true)).toEqual(round);
  });
});
