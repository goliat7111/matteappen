import { describe, expect, it } from "vitest";
import {
  FRACTION_CHALLENGES,
  addFractions,
  compareFractions,
  generateFractionAddition,
  parseFractionAddition,
  picturesFit,
  sumFractionTerms,
  type FractionChallenge,
  type FractionTerm,
} from "./fraction-addition";

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const fractions = (terms: FractionTerm[]) => terms.map((t) => t.n / t.d);

function matches(id: FractionChallenge, terms: FractionTerm[]): boolean {
  const [a, b, c] = terms;
  if (!a || !b) throw new Error("Uppgiften måste ha minst två termer");
  const sum = fractions(terms).reduce((x, y) => x + y, 0);
  const common = lcm(a.d, b.d);
  const raw = a.n * (common / a.d) + b.n * (common / b.d);
  const extendedOne = a.d !== b.d && (a.d % b.d === 0 || b.d % a.d === 0);
  const extendedBoth = a.d % b.d !== 0 && b.d % a.d !== 0;
  switch (id) {
    case "same-under":
      return a.d === b.d && sum < 1;
    case "same-one":
      return a.d === b.d && a.n + b.n === a.d;
    case "whole-fraction":
      return a.kind === "whole" && b.kind === "fraction";
    case "compare":
      return terms.length === 2 && a.d === b.d;
    case "compare-same-numerator-basic":
      return terms.length === 2 && a.n > 0 && a.n === b.n && a.d !== b.d;
    case "compare-double":
      return terms.length === 2 && (a.d === 2 * b.d || b.d === 2 * a.d);
    case "compare-same-numerator": {
      const ratio = Math.max(a.d, b.d) / Math.min(a.d, b.d);
      return (
        terms.length === 2 && a.n === b.n && Number.isInteger(ratio) && ratio >= 3 && ratio <= 5
      );
    }
    case "compare-extend":
      return terms.length === 2 && extendedBoth;
    case "compare-reduce":
      return terms.length === 2 && gcd(a.n, a.d) > 1;
    case "common-denominator":
      return terms.length === 2 && a.d !== b.d && a.d <= 8 && b.d <= 8;
    case "lcm-reduce":
      return terms.length === 2 && extendedBoth && gcd(raw, common) > 1 && raw % common !== 0;
    case "ordering":
      return (
        terms.length === 3 &&
        !!c &&
        new Set(
          terms.map((term) => `${term.n / gcd(term.n, term.d)}/${term.d / gcd(term.n, term.d)}`),
        ).size === 3 &&
        (a.n * b.d > b.n * a.d || b.n * c.d > c.n * b.d)
      );
    case "reduce":
      return a.d !== b.d && gcd(raw, common) > 1;
    case "mixed-answer":
      return a.d !== b.d && sum > 1 && raw % common !== 0;
    case "extend-one":
      return extendedOne;
    case "mixed-same":
      return a.kind === "mixed" && b.kind === "mixed" && a.d !== b.d;
    case "extend-both":
      return extendedBoth;
    case "extend-reduce":
      return extendedOne && gcd(raw, common) > 1;
    case "extend-mixed":
      return extendedOne && sum > 1 && raw % common !== 0;
    case "three-same":
      return !!c && a.d !== b.d && b.d === c.d;
    case "lcm":
      return extendedBoth;
    case "mixed-different":
      return a.kind === "mixed" && b.kind === "mixed" && a.d !== b.d;
    case "carry-whole":
      return a.kind === "mixed" && b.kind === "mixed" && sum >= 1;
    case "three-different":
      return !!c && new Set(terms.map((t) => t.d)).size === 3;
    case "extend-reduce-mixed": {
      if (!c) return false;
      const allCommon = lcm(common, c.d);
      const total = terms.reduce((result, term) => result + term.n * (allCommon / term.d), 0);
      return sum > 1 && total % allCommon !== 0 && gcd(total, allCommon) > 1;
    }
    case "three-mixed":
      return terms.length === 3 && terms.every((t) => t.kind === "mixed");
    case "large-denominators":
      return terms.length === 3 && Math.max(...terms.map((term) => term.d)) > 12;
  }
}

describe("bråkaddition", () => {
  it("adderar tre bråk exakt och förkortar", () => {
    expect(addFractions({ n: 1, d: 2 }, { n: 1, d: 3 })).toEqual({ n: 5, d: 6 });
    const [draft] = generateFractionAddition(["three-mixed"], 1, () => 0);
    if (!draft) throw new Error("Uppgiften saknas");
    const task = parseFractionAddition(draft);
    expect(task).not.toBeNull();
    expect(sumFractionTerms(task!.terms)).toEqual({ n: 227, d: 60 });
  });

  it("validerar egna bråk och blandad form", () => {
    const [draft] = generateFractionAddition(["same-under"], 1, () => 0);
    if (!draft) throw new Error("Uppgiften saknas");
    expect(parseFractionAddition(draft)).not.toBeNull();
    for (const [field, value] of [
      ["n", ""],
      ["n", "1001"],
      ["d", "0"],
      ["d", "101"],
    ] as const) {
      const terms = draft.terms.map((term, i) => (i === 0 ? { ...term, [field]: value } : term));
      expect(parseFractionAddition({ ...draft, terms })).toBeNull();
    }
    const mixed = {
      ...draft,
      terms: [{ kind: "mixed" as const, whole: "1", n: "2", d: "2" }, draft.terms[1]!],
    };
    expect(parseFractionAddition(mixed)).toBeNull();
  });

  it.each(FRACTION_CHALLENGES)("$label genererar rätt sorts uppgifter", ({ id }) => {
    let seed = 193;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (const draft of generateFractionAddition([id], 24, random)) {
      const task = parseFractionAddition(draft);
      expect(task, id).not.toBeNull();
      expect(matches(id, task!.terms), id).toBe(true);
      if (id.startsWith("compare")) expect(draft.kind).toBe("comparison");
    }
  });

  it.each(FRACTION_CHALLENGES)(
    "$label håller nämnare och förlängning inom 100",
    ({ id, level }) => {
      let seed = 937;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let batch = 0; batch < 20; batch++) {
        for (const draft of generateFractionAddition([id], 24, random)) {
          expect(draft.level).toBe(level);
          const task = parseFractionAddition(draft);
          expect(task).not.toBeNull();
          const fractional = task!.terms.filter((term) => term.kind !== "whole");
          const common = fractional.reduce((result, term) => lcm(result, term.d), 1);
          expect(common).toBeLessThanOrEqual(100);
          for (const term of fractional) {
            expect(term.d).toBeLessThanOrEqual(100);
          }
        }
      }
    },
  );

  it("håller nivå 2 bildvänlig, nivå 4 inom tabellerna och nivå 5 till tre bråk", () => {
    let seed = 193;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (const challenge of FRACTION_CHALLENGES) {
      for (const draft of generateFractionAddition([challenge.id], 24, random)) {
        const terms = parseFractionAddition(draft)!.terms;
        if (challenge.level === 2) {
          expect(terms).toHaveLength(2);
          const denominators = terms.map((term) => term.d).sort((a, b) => a - b);
          expect(denominators[1]).toBeLessThanOrEqual(12);
          expect(denominators[1]! % denominators[0]!).toBe(0);
          expect(denominators[1]).toBeGreaterThan(denominators[0]!);
        }
        if (challenge.level === 4) {
          expect(terms).toHaveLength(2);
          expect(terms.every((term) => term.d <= 10)).toBe(true);
        }
        if (challenge.level === 5) expect(terms).toHaveLength(3);
      }
    }
  });

  it("genererar additionsuppgifter med olika nämnare på nivå 2–5", () => {
    let seed = 812;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (const challenge of FRACTION_CHALLENGES.filter((entry) => entry.level > 1)) {
      for (let batch = 0; batch < 20; batch++) {
        for (const draft of generateFractionAddition([challenge.id], 24, random)) {
          if (draft.kind !== "addition") continue;
          const task = parseFractionAddition(draft);
          expect(task, challenge.id).not.toBeNull();
          expect(new Set(task!.terms.map((term) => term.d)).size, challenge.id).toBeGreaterThan(1);
        }
      }
    }
  });

  it("kräver exakt tre termer för sortering", () => {
    const [ordering] = generateFractionAddition(["ordering"], 1, () => 0.4);
    expect(ordering?.kind).toBe("ordering");
    expect(parseFractionAddition(ordering!)).not.toBeNull();
    expect(parseFractionAddition({ ...ordering!, terms: ordering!.terms.slice(0, 2) })).toBeNull();
  });

  it("tillåter 33 och avvisar gemensam nämnare över 100", () => {
    const term = (n: string, d: string) => ({ kind: "fraction" as const, whole: "0", n, d });
    const draft = {
      terms: [term("1", "33"), term("1", "11")],
      graphic: "none" as const,
      level: null,
      kind: "addition" as const,
    };
    expect(parseFractionAddition(draft)).not.toBeNull();
    expect(
      parseFractionAddition({ ...draft, terms: [term("1", "11"), term("1", "13")] }),
    ).toBeNull();
    expect(
      parseFractionAddition({ ...draft, terms: [term("1", "100"), term("1", "100")] }),
    ).not.toBeNull();
    const [large] = generateFractionAddition(["large-denominators"], 1, () => 0.9);
    expect(large?.terms.some((item) => item.d === "33")).toBe(true);
    const [extended] = generateFractionAddition(["three-different"], 1, () => 0.45);
    expect(extended?.terms.map((item) => item.d)).toEqual(["2", "3", "8"]);
    expect(parseFractionAddition(extended!)).not.toBeNull();
  });

  it("begränsar stora bildstöd utan att hindra egna tal utan bilder", () => {
    const term = (n: string) => ({ kind: "fraction" as const, whole: "0", n, d: "1" });
    const draft = {
      terms: [term("48"), term("1")],
      graphic: "circle" as const,
      level: null,
      kind: "addition" as const,
    };
    expect(picturesFit(parseFractionAddition(draft)!)).toBe(true);
    const large = parseFractionAddition({ ...draft, terms: [term("49"), term("1")] });
    expect(large).not.toBeNull();
    expect(picturesFit(large!)).toBe(false);
  });

  it("genererar jämförelser jämnt och jämför exakta bråkvärden", () => {
    const drafts = generateFractionAddition(["compare"], 12, () => 0.4);
    const symbols = drafts.map((draft) => {
      expect(draft.kind).toBe("comparison");
      const task = parseFractionAddition(draft)!;
      const [a, b] = task.terms;
      expect(a).toBeDefined();
      expect(b).toBeDefined();
      return compareFractions(a!, b!);
    });

    expect(symbols.filter((s) => s === "<")).toHaveLength(4);
    expect(symbols.filter((s) => s === ">")).toHaveLength(4);
    expect(symbols.filter((s) => s === "=")).toHaveLength(4);
    expect(compareFractions({ n: 1, d: 2 }, { n: 2, d: 4 })).toBe("=");
    const [draft] = drafts;
    expect(
      parseFractionAddition({ ...draft!, terms: [...draft!.terms, draft!.terms[0]!] }),
    ).toBeNull();
  });

  it.each(["compare-double", "compare-extend", "compare-reduce"] as const)(
    "%s innehåller större än, mindre än och lika med",
    (challenge) => {
      const symbols = generateFractionAddition([challenge], 12, () => 0.4).map((draft) => {
        expect(draft.kind).toBe("comparison");
        const [a, b] = parseFractionAddition(draft)!.terms;
        return compareFractions(a!, b!);
      });
      expect(symbols.filter((symbol) => symbol === "<")).toHaveLength(4);
      expect(symbols.filter((symbol) => symbol === ">")).toHaveLength(4);
      expect(symbols.filter((symbol) => symbol === "=")).toHaveLength(4);
    },
  );

  it.each(["compare-same-numerator-basic", "compare-same-numerator"] as const)(
    "%s jämför med både större och mindre värden",
    (challenge) => {
      const tasks = generateFractionAddition([challenge], 12, () => 0.4);
      const symbols = tasks.map((draft) => {
        const [a, b] = parseFractionAddition(draft)!.terms;
        expect(matches(challenge, [a!, b!])).toBe(true);
        return compareFractions(a!, b!);
      });
      expect(symbols.filter((symbol) => symbol === "<")).toHaveLength(6);
      expect(symbols.filter((symbol) => symbol === ">")).toHaveLength(6);
    },
  );

  it("fördelar uppgifterna jämnt mellan valda utmaningar", () => {
    const tasks = generateFractionAddition(
      ["same-one", "whole-fraction", "three-same"],
      11,
      () => 0.4,
    ).map((draft) => parseFractionAddition(draft)!);
    const counts = [
      tasks.filter((task) => matches("same-one", task.terms) && task.terms.length === 2).length,
      tasks.filter((task) => task.terms[0]?.kind === "whole").length,
      tasks.filter((task) => task.terms.length === 3).length,
    ];
    expect(counts.sort()).toEqual([3, 4, 4]);
    expect(() => generateFractionAddition([], 12)).toThrow();
    expect(() => generateFractionAddition(["same-one"], 121)).toThrow();
    expect(() => generateFractionAddition(["same-one", "same-under"], 1)).toThrow();
  });

  it("väljer rektanglar som standard för slumpade uppgifter", () => {
    const tasks = generateFractionAddition(["same-under", "compare", "three-mixed"], 12);
    expect(tasks.every((task) => task.graphic === "rectangle")).toBe(true);
  });
});
