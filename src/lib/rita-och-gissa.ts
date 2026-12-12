export const CLUES = [1, 2, 3, 4, 5, 6] as const;
export type Clue = (typeof CLUES)[number];
export type FigureRound = { player: 1 | 2; clue: Clue; points: number | null };
export const FIGURE_RULES = [
  "En elev håller figuren hemlig och ger en ledtråd i taget om dess egenskaper.",
  "Motspelaren ritar en figur som stämmer efter varje ledtråd och gissar vilken figur det är.",
  "Rätt gissning efter ledtråd 1–6 ger 6, 5, 4, 3, 2 respektive 1 poäng.",
  "Om ingen gissning är rätt efter sex ledtrådar blir det 0 poäng. Den som ger ledtrådarna avgör om gissningen är rätt.",
  "Byt roller efter varje omgång. Spela lika många omgångar var och jämför era poäng.",
] as const;
export function cluePoints(clue: Clue) {
  return 7 - clue;
}
export function judgeFigure(round: FigureRound, correct: boolean): FigureRound {
  if (round.points !== null) return round;
  if (correct) return { ...round, points: cluePoints(round.clue) };
  if (round.clue === 6) return { ...round, points: 0 };
  const next = CLUES[round.clue];
  return next ? { ...round, clue: next } : round;
}
