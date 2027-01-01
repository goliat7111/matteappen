import { describe, expect, it } from "vitest";
import {
  generateFractionAddition,
  compareFractions,
  parseFractionAddition,
  termValue,
  type FractionTerm,
} from "./fraction-addition";
import {
  SUBTRACTION_CHALLENGES,
  generateFractionSubtraction,
  subtractFractionTerms,
  subtractFractions,
} from "./fraction-subtraction";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const partLess = (a: FractionTerm, b: FractionTerm) => a.n * b.d < b.n * a.d;
const partGreater = (a: FractionTerm, b: FractionTerm) => a.n * b.d > b.n * a.d;

function matches(id: string, terms: FractionTerm[]): boolean {
  const [a, b, c] = terms;
  if (!a || !b) throw new Error("Två termer krävs.");
  const common = lcm(a.d, b.d);
  const raw = a.n * (common / a.d) - b.n * (common / b.d);
  const extendedOne = a.d !== b.d && (a.d % b.d === 0 || b.d % a.d === 0);
  const extendedBoth = a.d % b.d !== 0 && b.d % a.d !== 0;
  const result = subtractFractionTerms(terms);
  switch (id) {
    case "sub-same":
      return a.d === b.d && raw > 0;
    case "sub-zero":
      return a.d === b.d && result.n === 0;
    case "sub-one":
      return a.kind === "whole" && a.whole === 1 && b.kind === "fraction";
    case "sub-reduce":
      return a.d === b.d && raw > 0 && gcd(raw, common) > 1;
    case "sub-extend-one":
      return extendedOne && result.n > 0;
    case "sub-wholes":
      return a.kind === "whole" && a.whole > 1 && b.kind === "fraction";
    case "sub-mixed-same":
      return a.kind === "mixed" && b.kind === "mixed" && a.d === b.d && partGreater(a, b);
    case "sub-extend-both":
      return extendedBoth && result.n > 0;
    case "sub-borrow-same":
      return a.kind === "mixed" && b.kind === "mixed" && a.d === b.d && partLess(a, b);
    case "sub-mixed-different":
      return a.kind === "mixed" && b.kind === "mixed" && a.d !== b.d && partGreater(a, b);
    case "sub-two-steps":
      return !!c && a.d === b.d && b.d === c.d && result.n > 0;
    case "sub-borrow-extend":
      return (
        a.kind === "mixed" && b.kind === "mixed" && a.d !== b.d && partLess(a, b) && result.n >= 0
      );
    case "sub-lcm":
      return extendedBoth && result.n > 0;
    case "sub-extend-reduce":
      return extendedOne && raw > 0 && gcd(raw, common) > 1;
    case "sub-three-denominators":
      return !!c && new Set(terms.map((term) => term.d)).size === 3 && result.n > 0;
    case "sub-borrow-reduce":
      return (
        a.kind === "mixed" &&
        b.kind === "mixed" &&
        a.d !== b.d &&
        partLess(a, b) &&
        gcd(common + raw, common) > 1 &&
        result.n > 0
      );
    case "sub-double-borrow": {
      if (!c || !terms.every((term) => term.kind === "mixed")) return false;
      const first = subtractFractions(termValue(a), termValue(b));
      const remainder = first.n % first.d;
      return partLess(a, b) && remainder * c.d < c.n * first.d && result.n >= 0;
    }
    case "sub-negative":
      return terms.every((term) => term.kind === "fraction") && result.n < 0;
    case "sub-negative-mixed":
      return terms.every((term) => term.kind === "mixed") && result.n < 0;
    default:
      throw new Error(`Okänd testutmaning: ${id}`);
  }
}

describe("bråksubtraktion", () => {
  it("räknar och förkortar positiva, negativa och stegvisa differenser exakt", () => {
    expect(subtractFractions({ n: 1, d: 3 }, { n: 1, d: 2 })).toEqual({ n: -1, d: 6 });
    expect(subtractFractions({ n: 2, d: 3 }, { n: 2, d: 3 })).toEqual({ n: 0, d: 1 });
    const term = (whole: number, n: number, d: number): FractionTerm => ({
      kind: "mixed",
      whole,
      n,
      d,
    });
    expect(subtractFractionTerms([term(6, 1, 4), term(2, 2, 3), term(1, 3, 4)])).toEqual({
      n: 11,
      d: 6,
    });
    expect(subtractFractionTerms([term(2, 1, 3), term(4, 3, 5)])).toEqual({ n: -34, d: 15 });
  });

  it.each(SUBTRACTION_CHALLENGES.filter((entry) => entry.id.startsWith("sub-")))(
    "$label följer matrisen och ger giltiga uppgifter",
    ({ id, level }) => {
      let seed = 193;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let batch = 0; batch < 20; batch++) {
        for (const draft of generateFractionSubtraction([id], 24, random)) {
          expect(draft.kind).toBe("subtraction");
          expect(draft.level).toBe(level);
          expect(draft.graphic).toBe("rectangle");
          const task = parseFractionAddition(draft);
          expect(task, id).not.toBeNull();
          expect(matches(id, task!.terms), id).toBe(true);
          const common = task!.terms.reduce((d, term) => lcm(d, term.d), 1);
          expect(common).toBeLessThanOrEqual(100);
          if (level < 5) expect(subtractFractionTerms(task!.terms).n).toBeGreaterThanOrEqual(0);
        }
      }
    },
  );

  it("fördelar utmaningar jämnt och behåller valbara jämförelser", () => {
    const tasks = generateFractionSubtraction(["sub-same", "sub-zero", "compare"], 12, () => 0.4);
    expect(tasks.filter((task) => task.kind === "comparison")).toHaveLength(4);
    const subtraction = tasks.filter((task) => task.kind === "subtraction");
    const zero = subtraction.filter(
      (task) => subtractFractionTerms(parseFractionAddition(task)!.terms).n === 0,
    );
    expect(zero).toHaveLength(4);
    expect(generateFractionSubtraction(["ordering"], 1, () => 0.4)[0]?.kind).toBe("ordering");
    const comparisons = generateFractionSubtraction(["compare"], 12, () => 0.4).map((draft) => {
      const [a, b] = parseFractionAddition(draft)!.terms;
      return compareFractions(termValue(a!), termValue(b!));
    });
    expect(comparisons.filter((symbol) => symbol === "<")).toHaveLength(4);
    expect(comparisons.filter((symbol) => symbol === ">")).toHaveLength(4);
    expect(comparisons.filter((symbol) => symbol === "=")).toHaveLength(4);
    expect(() => generateFractionSubtraction([], 12)).toThrow();
    expect(() => generateFractionSubtraction(["sub-same"], 121)).toThrow();
    expect(generateFractionAddition(["same-under"], 1)[0]?.kind).toBe("addition");
  });
});
