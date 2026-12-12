export type Clue = 1 | 2 | 3;
export type FigureRound = { player: 1 | 2; clue: Clue; points: number | null };
export const FIGURE_RULES = [
  "En elev håller figuren hemlig och ger en ledtråd i taget om dess egenskaper.",
  "Motspelaren ritar en figur som stämmer efter varje ledtråd och gissar vilken figur det är.",
  "Rätt gissning efter första ledtråden ger 3 poäng, efter andra 2 poäng och efter tredje 1 poäng.",
  "Om ingen gissning är rätt efter tre ledtrådar blir det 0 poäng. Den som ger ledtrådarna avgör om gissningen är rätt.",
  "Byt roller efter varje omgång. Spela lika många omgångar var och jämför era poäng.",
] as const;
export function cluePoints(clue: Clue) {
  return 4 - clue;
}
export function judgeFigure(round: FigureRound, correct: boolean): FigureRound {
  if (round.points !== null) return round;
  if (correct) return { ...round, points: cluePoints(round.clue) };
  if (round.clue === 3) return { ...round, points: 0 };
  return { ...round, clue: round.clue === 1 ? 2 : 3 };
}
