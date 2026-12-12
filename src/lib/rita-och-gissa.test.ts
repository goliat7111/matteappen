import { describe, expect, it } from "vitest";
import { judgeFigure, type FigureRound } from "./rita-och-gissa";
describe("Rita och gissa figuren", () => {
  it("ger tre poäng efter första ledtråden", () => {
    expect(judgeFigure({ player: 1, clue: 1, points: null }, true).points).toBe(3);
  });
  it("ger två poäng efter andra ledtråden", () => {
    expect(judgeFigure({ player: 1, clue: 2, points: null }, true).points).toBe(2);
  });
  it("ger en poäng efter tredje ledtråden", () => {
    expect(judgeFigure({ player: 2, clue: 3, points: null }, true).points).toBe(1);
  });
  it("går vidare vid fel gissning och avslutar med noll efter tredje", () => {
    let round: FigureRound = { player: 1, clue: 1, points: null };
    round = judgeFigure(round, false);
    expect(round.clue).toBe(2);
    round = judgeFigure(round, false);
    expect(round.clue).toBe(3);
    expect(judgeFigure(round, false).points).toBe(0);
  });
  it("kan inte ge poäng två gånger i samma omgång", () => {
    const round = judgeFigure({ player: 1, clue: 1, points: null }, true);
    expect(judgeFigure(round, true)).toEqual(round);
  });
});
