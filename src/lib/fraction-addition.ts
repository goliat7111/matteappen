import { reduce } from "./sannolikhet";
import type { MatchValue } from "./para-ihop";

export const MAX_FRACTION_TASKS = 24;
export const FRACTION_TASKS_PER_PAGE = 12;
export const MAX_FRACTION_NUMERATOR = 1000;
export const MAX_FRACTION_DENOMINATOR = 100;
export const MAX_PICTURE_UNITS = 48;
export type FractionGraphic = "none" | "circle" | "rectangle";
export type FractionTermKind = "fraction" | "whole" | "mixed";
export type FractionTermDraft = { kind: FractionTermKind; whole: string; n: string; d: string };
export type FractionTerm = { kind: FractionTermKind; whole: number; n: number; d: number };
export type FractionLevel = 1 | 2 | 3 | 4 | 5;
export type FractionTaskKind = "addition" | "subtraction" | "comparison" | "ordering";
export type FractionAdditionTask = {
  terms: FractionTerm[];
  graphic: FractionGraphic;
  level: FractionLevel | null;
  kind: FractionTaskKind;
};
export type FractionAdditionDraft = {
  terms: FractionTermDraft[];
  graphic: FractionGraphic;
  level: FractionLevel | null;
  kind: FractionTaskKind;
};

export const FRACTION_CHALLENGES = [
  { id: "same-under", level: 1, label: "Lika nämnare, summa under ett" },
  { id: "same-one", level: 1, label: "Summan blir exakt ett" },
  { id: "whole-fraction", level: 1, label: "Heltal och bråk" },
  { id: "compare", level: 1, label: "Jämför bråk med lika nämnare" },
  { id: "compare-same-numerator-basic", level: 1, label: "Jämför bråk med samma täljare" },
  { id: "extend-one", level: 2, label: "Addera bråk där ena nämnaren är en multipel av den andra" },
  { id: "compare-double", level: 2, label: "Jämför bråk med dubbla nämnare" },
  {
    id: "compare-same-numerator",
    level: 2,
    label: "Jämför bråk med samma täljare och 3–5 gånger större nämnare",
  },
  { id: "reduce", level: 3, label: "Hitta gemensam nämnare och förkorta summan" },
  { id: "mixed-answer", level: 3, label: "Hitta gemensam nämnare och skriv summan i blandad form" },
  { id: "mixed-same", level: 3, label: "Blandad form med enkla olika nämnare" },
  { id: "common-denominator", level: 3, label: "Hitta en gemensam nämnare" },
  { id: "extend-both", level: 3, label: "Förläng båda bråken" },
  { id: "extend-reduce", level: 3, label: "Förläng och förkorta" },
  { id: "extend-mixed", level: 3, label: "Förläng och skriv i blandad form" },
  { id: "compare-extend", level: 3, label: "Jämför bråk genom att förlänga" },
  { id: "compare-reduce", level: 3, label: "Jämför bråk genom att förkorta" },
  { id: "lcm", level: 4, label: "Hitta minsta gemensamma nämnare" },
  { id: "lcm-reduce", level: 4, label: "Hitta minsta gemensamma nämnare och förkorta summan" },
  { id: "mixed-different", level: 4, label: "Blandad form med olika nämnare" },
  { id: "carry-whole", level: 4, label: "Bilda ytterligare en hel" },
  { id: "three-same", level: 5, label: "Addera tre bråk där två har lika nämnare" },
  { id: "three-different", level: 5, label: "Addera tre bråk med olika nämnare" },
  {
    id: "extend-reduce-mixed",
    level: 5,
    label: "Addera tre bråk, förkorta och skriv i blandad form",
  },
  { id: "three-mixed", level: 5, label: "Addera tre tal i blandad form" },
  { id: "large-denominators", level: 5, label: "Hitta gemensam nämnare för större tal" },
  { id: "ordering", level: 5, label: "Sortera tre bråk från minst till störst" },
] as const;
export type FractionChallenge = (typeof FRACTION_CHALLENGES)[number]["id"];

function termValue(term: FractionTerm): MatchValue {
  if (term.kind === "whole") return { n: term.whole, d: 1 };
  return { n: term.n + (term.kind === "mixed" ? term.whole * term.d : 0), d: term.d };
}
export { termValue };

export function parseFractionAddition(draft: FractionAdditionDraft): FractionAdditionTask | null {
  if (draft.terms.length < 2 || draft.terms.length > 3) return null;
  if (draft.kind === "comparison" && draft.terms.length !== 2) return null;
  if (draft.kind === "ordering" && draft.terms.length !== 3) return null;
  const terms: FractionTerm[] = [];
  for (const term of draft.terms) {
    const values =
      term.kind === "whole"
        ? [term.whole]
        : term.kind === "mixed"
          ? [term.whole, term.n, term.d]
          : [term.n, term.d];
    if (!values.every((value) => /^\d+$/.test(value))) return null;
    const whole = term.kind === "fraction" ? 0 : Number(term.whole);
    const n = term.kind === "whole" ? 0 : Number(term.n);
    const d = term.kind === "whole" ? 1 : Number(term.d);
    if (whole > 12 || n > MAX_FRACTION_NUMERATOR || d < 1 || d > MAX_FRACTION_DENOMINATOR)
      return null;
    if (term.kind === "mixed" && (whole < 1 || n < 1 || n >= d)) return null;
    terms.push({ kind: term.kind, whole, n, d });
  }
  const common = terms.reduce((result, term) => (result * term.d) / gcd(result, term.d), 1);
  if (common > MAX_FRACTION_DENOMINATOR) return null;
  return { terms, graphic: draft.graphic, level: draft.level, kind: draft.kind };
}

export function picturesFit(task: FractionAdditionTask): boolean {
  return task.terms.every((term) => {
    const value = termValue(term);
    return Math.ceil(value.n / value.d) <= MAX_PICTURE_UNITS;
  });
}

export function addFractions(left: MatchValue, right: MatchValue): MatchValue {
  const [n, d] = reduce(left.n * right.d + right.n * left.d, left.d * right.d);
  return { n, d };
}
export function compareFractions(left: MatchValue, right: MatchValue): "<" | ">" | "=" {
  const difference = left.n * right.d - right.n * left.d;
  return difference < 0 ? "<" : difference > 0 ? ">" : "=";
}
export function sumFractionTerms(terms: readonly FractionTerm[]): MatchValue {
  return terms.map(termValue).reduce(addFractions, { n: 0, d: 1 });
}

function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

type Spec = [number, number, number?];
const fraction = (n: number, d: number): Spec => [n, d];
const mixed = (whole: number, n: number, d: number): Spec => [n, d, whole];
const whole = (value: number): Spec => [value, 1];
const simplePairs: [number, number][] = [
  [2, 3],
  [3, 4],
  [4, 6],
  [6, 8],
];
const advancedPairs: [number, number][] = [
  [6, 8],
  [6, 10],
  [8, 9],
  [8, 10],
  [9, 10],
];

function candidates(
  pairs: readonly [number, number][],
  predicate: (a: number, b: number, denominator: number) => boolean,
): [Spec, Spec][] {
  const result: [Spec, Spec][] = [];
  for (const [d1, d2] of pairs) {
    const common = (d1 * d2) / gcd(d1, d2);
    for (let a = 1; a < d1; a++) {
      for (let b = 1; b < d2; b++) {
        if (predicate(a * (common / d1), b * (common / d2), common)) {
          result.push([fraction(a, d1), fraction(b, d2)]);
        }
      }
    }
  }
  return result;
}

const simpleReducible = candidates(simplePairs, (a, b, d) => a + b < d && gcd(a + b, d) > 1);
const simpleMixedAnswer = candidates(simplePairs, (a, b, d) => a + b > d && (a + b) % d !== 0);
const oneExtendPairs: [number, number][] = [
  [2, 4],
  [2, 6],
  [3, 6],
  [3, 9],
  [4, 8],
  [5, 10],
  [6, 12],
];
const comparisonMultiplePairs: [number, number][] = [
  [2, 6],
  [2, 8],
  [2, 10],
  [3, 9],
  [3, 12],
  [4, 12],
];
const extendReduce = candidates(oneExtendPairs, (a, b, d) => a + b < d && gcd(a + b, d) > 1);
const extendMixed = candidates(oneExtendPairs, (a, b, d) => a + b > d && (a + b) % d !== 0);
const advancedReducible = candidates(
  advancedPairs,
  (a, b, d) => gcd(a + b, d) > 1 && (a + b) % d !== 0,
);
const threeMixedCandidates: [Spec, Spec, Spec][] = [];
const orderingCandidates: [Spec, Spec, Spec][] = [];
for (const [d1, d2, d3] of [
  [3, 4, 6],
  [4, 6, 9],
  [4, 5, 6],
  [3, 4, 5],
] as const) {
  const common = (d1 * d2) / gcd(d1, d2);
  const denominator = (common * d3) / gcd(common, d3);
  for (let a = 1; a < d1; a++) {
    for (let b = 1; b < d2; b++) {
      for (let c = 1; c < d3; c++) {
        const sum = a * (denominator / d1) + b * (denominator / d2) + c * (denominator / d3);
        const terms: [Spec, Spec, Spec] = [fraction(a, d1), fraction(b, d2), fraction(c, d3)];
        if (sum > denominator && sum % denominator !== 0 && gcd(sum, denominator) > 1)
          threeMixedCandidates.push(terms);
        if (a * d2 !== b * d1 && a * d3 !== c * d1 && b * d3 !== c * d2)
          orderingCandidates.push(terms);
      }
    }
  }
}
const comparisonsByExtension = [
  candidates(simplePairs, (a, b) => a === b),
  candidates(simplePairs, (a, b) => a < b),
  candidates(simplePairs, (a, b) => a > b),
];

function challengeSpecs(
  id: FractionChallenge,
  random: () => number,
  comparisonIndex: number,
): Spec[] {
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const pick = <T>(values: readonly T[]): T => values[int(0, values.length - 1)]!;
  const proper = (d: number) => fraction(int(1, d - 1), d);
  const mixedAt = (d: number) => mixed(int(1, 3), int(1, d - 1), d);
  switch (id) {
    case "same-under": {
      const d = int(3, 12),
        a = int(1, d - 2);
      return [fraction(a, d), fraction(int(1, d - a - 1), d)];
    }
    case "same-one": {
      const d = int(2, 12),
        a = int(1, d - 1);
      return [fraction(a, d), fraction(d - a, d)];
    }
    case "whole-fraction":
      return [whole(int(1, 5)), proper(int(2, 12))];
    case "compare": {
      const d = int(3, 10);
      if (comparisonIndex % 3 === 0) {
        const n = int(1, d - 1);
        return [fraction(n, d), fraction(n, d)];
      }
      const smaller = int(1, d - 2);
      const larger = int(smaller + 1, d - 1);
      return comparisonIndex % 3 === 1
        ? [fraction(smaller, d), fraction(larger, d)]
        : [fraction(larger, d), fraction(smaller, d)];
    }
    case "compare-same-numerator-basic": {
      const d = int(2, 9);
      const n = int(1, d - 1);
      const smaller = fraction(n, int(d + 1, 10));
      const larger = fraction(n, d);
      return comparisonIndex % 2 === 0 ? [smaller, larger] : [larger, smaller];
    }
    case "compare-double": {
      const d = int(2, 6);
      const n = int(1, d - 1);
      const adjustment = comparisonIndex % 3 === 0 ? 0 : comparisonIndex % 3 === 1 ? 1 : -1;
      return [fraction(n, d), fraction(n * 2 + adjustment, d * 2)];
    }
    case "compare-same-numerator": {
      const [d, largerDenominator] = pick(comparisonMultiplePairs);
      const n = int(1, d - 1);
      const smaller = fraction(n, largerDenominator);
      const larger = fraction(n, d);
      return comparisonIndex % 2 === 0 ? [smaller, larger] : [larger, smaller];
    }
    case "compare-extend":
      return pick(comparisonsByExtension[comparisonIndex % 3]!);
    case "compare-reduce": {
      const d = int(3, 5);
      const comparison = comparisonIndex % 3;
      const n = comparison === 1 ? int(1, d - 2) : comparison === 2 ? int(2, d - 1) : int(1, d - 1);
      const other = comparison === 1 ? int(n + 1, d - 1) : comparison === 2 ? int(1, n - 1) : n;
      const factor = int(2, 3);
      return [fraction(n * factor, d * factor), fraction(other, d)];
    }
    case "reduce":
      return pick(simpleReducible);
    case "mixed-answer":
      return pick(simpleMixedAnswer);
    case "extend-one": {
      const [a, b] = pick(oneExtendPairs);
      return [proper(a), proper(b)];
    }
    case "common-denominator": {
      const [a, b] = pick(simplePairs);
      return [proper(a), proper(b)];
    }
    case "mixed-same": {
      const [a, b] = pick(simplePairs);
      return [mixedAt(a), mixedAt(b)];
    }
    case "extend-both": {
      const [a, b] = pick(simplePairs);
      return [proper(a), proper(b)];
    }
    case "extend-reduce":
      return pick(extendReduce);
    case "extend-mixed":
      return pick(extendMixed);
    case "three-same": {
      const [a, b] = pick(oneExtendPairs);
      return [proper(a), proper(b), proper(b)];
    }
    case "lcm": {
      const [a, b] = pick(advancedPairs);
      return [proper(a), proper(b)];
    }
    case "lcm-reduce":
      return pick(advancedReducible);
    case "mixed-different": {
      const [a, b] = pick(advancedPairs);
      return [mixedAt(a), mixedAt(b)];
    }
    case "carry-whole": {
      const [a, b] = pick(advancedPairs);
      return [mixed(int(1, 3), a - 1, a), mixed(int(1, 3), b - 1, b)];
    }
    case "three-different": {
      const [a, b, c] = pick([
        [2, 3, 4],
        [2, 3, 5],
        [2, 3, 7],
        [2, 3, 8],
        [3, 4, 6],
        [4, 5, 10],
        [3, 5, 6],
      ]);
      return [proper(a), proper(b), proper(c)];
    }
    case "extend-reduce-mixed":
      return pick(threeMixedCandidates);
    case "three-mixed": {
      const [a, b, c] = pick([
        [3, 4, 5],
        [4, 6, 9],
        [4, 5, 6],
      ]);
      return [mixedAt(a), mixedAt(b), mixedAt(c)];
    }
    case "large-denominators": {
      const [a, b, c] = pick([
        [24, 36, 18],
        [20, 25, 50],
        [30, 45, 90],
        [11, 22, 33],
      ]);
      return [proper(a), proper(b), proper(c)];
    }
    case "ordering": {
      const [a, b, c] = pick(orderingCandidates);
      const sorted = [a, b, c].sort((left, right) => left[0] * right[1] - right[0] * left[1]);
      const [small, middle, large] = sorted;
      return pick([
        [small!, large!, middle!],
        [middle!, small!, large!],
        [middle!, large!, small!],
        [large!, small!, middle!],
        [large!, middle!, small!],
      ]);
    }
  }
}

export function generateFractionAddition(
  selected: readonly FractionChallenge[],
  count: number,
  random: () => number = Math.random,
): FractionAdditionDraft[] {
  if (
    selected.length === 0 ||
    !Number.isInteger(count) ||
    count < selected.length ||
    count > MAX_FRACTION_TASKS
  ) {
    throw new Error("Välj mellan 1 och 24 uppgifter och minst en uppgift per utmaning.");
  }
  const order = [...selected];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const comparisonOffset = order.some((id) => id.startsWith("compare"))
    ? Math.floor(random() * 3)
    : 0;
  return Array.from({ length: count }, (_, index) => {
    const challenge = FRACTION_CHALLENGES.find((entry) => entry.id === order[index % order.length]);
    if (!challenge) throw new Error("Okänd bråkutmaning.");
    const specs = challengeSpecs(
      challenge.id,
      random,
      comparisonOffset + Math.floor(index / order.length),
    );
    return {
      graphic: "rectangle",
      level: challenge.level,
      kind:
        challenge.id === "ordering"
          ? "ordering"
          : challenge.id.startsWith("compare")
            ? "comparison"
            : "addition",
      terms: specs.map(([n, d, w]) =>
        w !== undefined
          ? { kind: "mixed", whole: String(w), n: String(n), d: String(d) }
          : d === 1
            ? { kind: "whole", whole: String(n), n: "0", d: "1" }
            : { kind: "fraction", whole: "0", n: String(n), d: String(d) },
      ),
    };
  });
}
