import { reduce } from "./sannolikhet";
import {
  FRACTION_CHALLENGES,
  MAX_FRACTION_TASKS,
  generateFractionAddition,
  termValue,
  type FractionAdditionDraft,
  type FractionTerm,
} from "./fraction-addition";
import type { MatchValue } from "./para-ihop";

const comparisonChallenges = FRACTION_CHALLENGES.filter(
  (challenge) =>
    challenge.id === "compare" ||
    challenge.id === "compare-same-numerator-basic" ||
    challenge.id === "compare-double" ||
    challenge.id === "compare-same-numerator" ||
    challenge.id === "compare-extend" ||
    challenge.id === "compare-reduce" ||
    challenge.id === "ordering",
);

export const SUBTRACTION_CHALLENGES = [
  { id: "sub-same", level: 1, label: "Lika nämnare" },
  { id: "sub-zero", level: 1, label: "Differensen blir noll" },
  { id: "sub-one", level: 1, label: "Subtrahera från ett helt" },
  { id: "sub-reduce", level: 2, label: "Förkorta differensen" },
  { id: "sub-extend-one", level: 2, label: "Förläng ett bråk" },
  { id: "sub-wholes", level: 2, label: "Subtrahera från flera hela" },
  { id: "sub-mixed-same", level: 2, label: "Blandad form utan växling" },
  { id: "sub-extend-both", level: 3, label: "Förläng båda bråken" },
  { id: "sub-borrow-same", level: 3, label: "Växla med lika nämnare" },
  { id: "sub-mixed-different", level: 3, label: "Olika nämnare utan växling" },
  { id: "sub-two-steps", level: 3, label: "Subtrahera i två steg" },
  { id: "sub-borrow-extend", level: 4, label: "Växla och förläng" },
  { id: "sub-lcm", level: 4, label: "Hitta minsta gemensamma nämnare" },
  { id: "sub-extend-reduce", level: 4, label: "Förläng och förkorta" },
  { id: "sub-three-denominators", level: 4, label: "Hantera tre olika nämnare" },
  { id: "sub-borrow-reduce", level: 5, label: "Växla, förläng och förkorta" },
  { id: "sub-double-borrow", level: 5, label: "Växla två gånger vid stegvis beräkning" },
  { id: "sub-negative", level: 5, label: "Negativ differens" },
  { id: "sub-negative-mixed", level: 5, label: "Negativ differens med blandad form" },
  ...comparisonChallenges,
] as const;
export type FractionSubtractionChallenge = (typeof SUBTRACTION_CHALLENGES)[number]["id"];

type Spec = { kind: "fraction" | "whole" | "mixed"; n: number; d: number; whole: number };
const fraction = (n: number, d: number): Spec => ({ kind: "fraction", n, d, whole: 0 });
const whole = (value: number): Spec => ({ kind: "whole", n: 0, d: 1, whole: value });
const mixed = (whole: number, n: number, d: number): Spec => ({ kind: "mixed", n, d, whole });
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

export function subtractFractions(left: MatchValue, right: MatchValue): MatchValue {
  const numerator = left.n * right.d - right.n * left.d;
  const [n, d] = reduce(Math.abs(numerator), left.d * right.d);
  return { n: numerator < 0 ? -n : n, d };
}

export function subtractFractionTerms(terms: readonly FractionTerm[]): MatchValue {
  if (terms.length === 0) throw new Error("Minst en term krävs för subtraktion.");
  return terms.slice(1).map(termValue).reduce(subtractFractions, termValue(terms[0]!));
}

const oneExtendPairs: [number, number][] = [
  [4, 2],
  [6, 2],
  [6, 3],
  [8, 4],
  [9, 3],
  [10, 5],
  [12, 6],
];
const simplePairs: [number, number][] = [
  [2, 3],
  [3, 4],
  [4, 6],
  [6, 8],
];
const advancedPairs: [number, number][] = [
  [4, 6],
  [5, 6],
  [6, 8],
  [8, 12],
  [8, 9],
];

function pairs(
  denominators: readonly [number, number][],
  predicate: (a: number, b: number, common: number) => boolean,
): [Spec, Spec][] {
  const result: [Spec, Spec][] = [];
  for (const [d1, d2] of denominators) {
    const common = lcm(d1, d2);
    for (let a = 1; a < d1; a++) {
      for (let b = 1; b < d2; b++) {
        if (predicate(a * (common / d1), b * (common / d2), common))
          result.push([fraction(a, d1), fraction(b, d2)]);
      }
    }
  }
  return result;
}

const positiveOne = pairs(oneExtendPairs, (a, b) => a > b);
const sameReducing = pairs(
  [
    [6, 6],
    [8, 8],
    [9, 9],
    [10, 10],
    [12, 12],
  ],
  (a, b, d) => a > b && gcd(a - b, d) > 1,
);
const positiveSimple = pairs(simplePairs, (a, b) => a > b);
const positiveAdvanced = pairs(advancedPairs, (a, b) => a > b);
const borrowingAdvanced = pairs(advancedPairs, (a, b) => a < b);
const reducingOne = pairs(oneExtendPairs, (a, b, d) => a > b && gcd(a - b, d) > 1);
const borrowingReducible = pairs(advancedPairs, (a, b, d) => a < b && gcd(d + a - b, d) > 1);
const negativeFractions = pairs(simplePairs, (a, b) => a < b);

const positiveTriples: [Spec, Spec, Spec][] = [];
const doubleBorrowTriples: [Spec, Spec, Spec][] = [];
for (const [d1, d2, d3] of [
  [5, 6, 4],
  [6, 4, 3],
  [4, 3, 4],
  [3, 4, 6],
  [4, 5, 6],
] as const) {
  const common = lcm(lcm(d1, d2), d3);
  for (let a = 1; a < d1; a++) {
    for (let b = 1; b < d2; b++) {
      for (let c = 1; c < d3; c++) {
        const x = a * (common / d1);
        const y = b * (common / d2);
        const z = c * (common / d3);
        const terms: [Spec, Spec, Spec] = [fraction(a, d1), fraction(b, d2), fraction(c, d3)];
        if (new Set([d1, d2, d3]).size === 3 && x > y + z) positiveTriples.push(terms);
        if (x < y && common + x - y < z) doubleBorrowTriples.push(terms);
      }
    }
  }
}

function challengeSpecs(id: FractionSubtractionChallenge, random: () => number): Spec[] {
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const pick = <T>(values: readonly T[]): T => values[int(0, values.length - 1)]!;
  const proper = (d: number) => fraction(int(1, d - 1), d);
  const mixedPair = ([a, b]: [Spec, Spec]) => [
    mixed(int(3, 6), a.n, a.d),
    mixed(int(1, 2), b.n, b.d),
  ];
  switch (id) {
    case "sub-same": {
      const d = int(3, 10),
        a = int(2, d - 1);
      return [fraction(a, d), fraction(int(1, a - 1), d)];
    }
    case "sub-zero": {
      const d = int(2, 10),
        n = int(1, d - 1);
      return [fraction(n, d), fraction(n, d)];
    }
    case "sub-one":
      return [whole(1), proper(int(2, 10))];
    case "sub-reduce":
      return pick(sameReducing);
    case "sub-extend-one":
      return pick(positiveOne);
    case "sub-wholes":
      return [whole(int(2, 5)), proper(int(2, 10))];
    case "sub-mixed-same": {
      const d = int(3, 10),
        n = int(2, d - 1);
      return [mixed(int(3, 6), n, d), mixed(int(1, 2), int(1, n - 1), d)];
    }
    case "sub-extend-both":
      return pick(positiveSimple);
    case "sub-borrow-same": {
      const d = int(3, 10),
        n = int(1, d - 2);
      return [mixed(int(3, 6), n, d), mixed(int(1, 2), int(n + 1, d - 1), d)];
    }
    case "sub-mixed-different":
      return mixedPair(pick(positiveSimple));
    case "sub-two-steps": {
      const d = int(5, 12),
        a = int(3, d - 1),
        b = int(1, a - 2);
      return [fraction(a, d), fraction(b, d), fraction(int(1, a - b - 1), d)];
    }
    case "sub-borrow-extend":
      return mixedPair(pick(borrowingAdvanced));
    case "sub-lcm":
      return pick(positiveAdvanced);
    case "sub-extend-reduce":
      return pick(reducingOne);
    case "sub-three-denominators":
      return pick(positiveTriples);
    case "sub-borrow-reduce":
      return mixedPair(pick(borrowingReducible));
    case "sub-double-borrow": {
      const [a, b, c] = pick(doubleBorrowTriples);
      return [mixed(int(6, 8), a.n, a.d), mixed(int(1, 2), b.n, b.d), mixed(int(1, 2), c.n, c.d)];
    }
    case "sub-negative":
      return pick(negativeFractions);
    case "sub-negative-mixed": {
      const [a, b] = pick(simplePairs);
      const first = int(1, 3);
      const x = proper(a),
        y = proper(b);
      return [mixed(first, x.n, x.d), mixed(first + int(1, 3), y.n, y.d)];
    }
    default:
      throw new Error("Okänd subtraktionsutmaning.");
  }
}

export function generateFractionSubtraction(
  selected: readonly FractionSubtractionChallenge[],
  count: number,
  random: () => number = Math.random,
): FractionAdditionDraft[] {
  if (
    !selected.length ||
    !Number.isInteger(count) ||
    count < selected.length ||
    count > MAX_FRACTION_TASKS
  )
    throw new Error("Välj mellan 1 och 24 uppgifter och minst en uppgift per utmaning.");
  const order = [...selected];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const comparisons = order.map((id, index) => {
    const challenge = comparisonChallenges.find((entry) => entry.id === id);
    return challenge
      ? generateFractionAddition(
          [challenge.id],
          Math.floor((count - 1 - index) / order.length) + 1,
          random,
        )
      : null;
  });
  return Array.from({ length: count }, (_, index) => {
    const slot = index % order.length;
    const id = order[slot];
    const challenge = SUBTRACTION_CHALLENGES.find((entry) => entry.id === id);
    if (!challenge) throw new Error("Okänd subtraktionsutmaning.");
    const comparison = comparisons[slot];
    if (comparison) return comparison[Math.floor(index / order.length)]!;
    return {
      kind: "subtraction",
      level: challenge.level,
      graphic: "rectangle",
      terms: challengeSpecs(challenge.id, random).map((term) => ({
        kind: term.kind,
        whole: String(term.whole),
        n: String(term.n),
        d: String(term.d),
      })),
    };
  });
}
