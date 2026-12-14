import { seededRandom } from "./produktjakten";

export const INITIAL_ANGLE_SEED = 20261214;

export type AngleLevel = "acuteRight" | "withObtuse";
export type Player = 1 | 2;
type Point = { x: number; y: number };

export const ANGLE_LEVELS: Record<AngleLevel, { label: string; shortLabel: string }> = {
  acuteRight: { label: "1. Spetsiga och räta vinklar", shortLabel: "Spetsiga och räta" },
  withObtuse: { label: "2. Lägg till trubbiga vinklar", shortLabel: "Även trubbiga" },
};

export const ANGLE_RULES = [
  "Spelarna turas om att rita varsin vinkel mot samma målvinkel, utan gradskiva.",
  "Det fasta vinkelbenet är ritat. Dra eller tryck i rutan för att placera det andra vinkelbenet.",
  "När båda har låst sina vinklar mäts de. Jämför med målvinkeln.",
  "Den som ligger närmast målet får 1 poäng. Vid lika avstånd får båda 1 poäng.",
  "Börja med spetsiga och räta vinklar. Lägg till trubbiga vinklar när ni är redo.",
];

/** Mäter vinkeln mot det horisontella, högerriktade vinkelbenet. */
export function angleFromPoint(vertex: Point, point: Point): number {
  const radians = Math.atan2(vertex.y - point.y, point.x - vertex.x);
  const degrees = (radians * 180) / Math.PI;
  return Math.max(1, Math.min(179, Math.round(degrees)));
}

/** Konstruerar vinkelben och bågar ur vinkeln, inte ur en visuell uppskattning. */
export function rayEndpoint(vertex: Point, length: number, angle: number): Point {
  const radians = (angle * Math.PI) / 180;
  return {
    x: vertex.x + length * Math.cos(radians),
    y: vertex.y - length * Math.sin(radians),
  };
}

export function angleArcPath(vertex: Point, radius: number, angle: number): string {
  const end = rayEndpoint(vertex, radius, angle);
  return `M ${vertex.x + radius} ${vertex.y} A ${radius} ${radius} 0 0 0 ${end.x} ${end.y}`;
}

export function scoreAngleDuel(target: number, first: number, second: number) {
  const firstDifference = Math.abs(target - first);
  const secondDifference = Math.abs(target - second);
  const winners: Player[] =
    firstDifference === secondDifference ? [1, 2] : firstDifference < secondDifference ? [1] : [2];
  return {
    differences: { 1: firstDifference, 2: secondDifference } as Record<Player, number>,
    points: {
      1: winners.includes(1) ? 1 : 0,
      2: winners.includes(2) ? 1 : 0,
    } as Record<Player, number>,
    winners,
  };
}

/** Räta vinklar ingår i varje tvårundssekvens; trubbiga ingår i den utökade nivån. */
export function targetForRound(seed: number, level: AngleLevel, round: number): number {
  const safeRound = Math.max(1, Math.floor(round));
  const random = seededRandom((seed + Math.imul(safeRound, 0x9e3779b1)) >>> 0)();
  const phase = (safeRound - 1) % (level === "withObtuse" ? 3 : 2);
  if (phase === 1) return 90;
  if (phase === 2) return 100 + Math.floor(random * 66);
  return 15 + Math.floor(random * 66);
}

export function makeAngleTargets(seed: number, level: AngleLevel, count = 4): number[] {
  return Array.from({ length: count }, (_, index) => targetForRound(seed, level, index + 1));
}
