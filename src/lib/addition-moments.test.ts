import { describe, expect, it } from "vitest";
import { addCarries, addSubResult, hasRegroup, maxDec, scaledTerms } from "./addsub";
import {
  ADDITION_GRADES,
  ADDITION_GROUPS,
  ADDITION_MENTAL_MATH_MOMENTS,
  ADDITION_MOMENTS,
  generateAdditionMoment,
  supportsAdditionMentalMath,
  signedSum,
} from "./addition-moments";
import { sumFractionTerms } from "./fraction-addition";

function randomSource() {
  let state = 314159;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

describe("additionens 44 moment", () => {
  it("begränsar nolltermer på nivå 1 utan att ta bort dem helt", () => {
    for (const moment of [1, 2, 3, 4, 5, 6]) {
      for (const count of [4, 12, 24]) {
        const tasks = generateAdditionMoment(moment, count, randomSource());
        const zeroTasks = tasks.filter(
          (entry) => entry.kind === "setup" && entry.task.terms.includes(0),
        );
        expect(zeroTasks.length).toBeLessThanOrEqual(Math.floor(count / 10));
      }
    }
    for (const moment of [1, 2, 5]) {
      const tasks = generateAdditionMoment(moment, 12, () => 0);
      expect(
        tasks.filter((entry) => entry.kind === "setup" && entry.task.terms.includes(0)),
      ).toHaveLength(1);
    }
  });

  it("täcker momenten exakt en gång i åtta huvudnivåer", () => {
    expect(ADDITION_GRADES).toHaveLength(ADDITION_MOMENTS.length);
    expect(
      ADDITION_GROUPS.flatMap((group) =>
        Array.from({ length: group.last - group.first + 1 }, (_, index) => group.first + index),
      ),
    ).toEqual(ADDITION_MOMENTS.map((_, index) => index + 1));
  });

  it("begränsar huvudräkning till den gemensamma momentlistan och skapar 30 uppgifter", () => {
    expect(ADDITION_MENTAL_MATH_MOMENTS).toEqual([1, 2, 4, 5, 6, 7, 8, 10, 14, 34, 35]);

    for (const moment of ADDITION_MENTAL_MATH_MOMENTS) {
      expect(supportsAdditionMentalMath(moment)).toBe(true);
      const tasks = generateAdditionMoment(moment, 30, randomSource());
      expect(tasks).toHaveLength(30);
      if (moment <= 33) {
        expect(tasks.every((entry) => entry.kind === "setup")).toBe(true);
      } else {
        expect(tasks.every((entry) => entry.kind === "fraction")).toBe(true);
        for (const entry of tasks) {
          if (entry.kind !== "fraction") throw new Error("Momentet ska skapa bråkuppgifter.");
          const [a, b] = entry.task.terms;
          if (!a || !b) throw new Error("Bråkterm saknas.");
          expect(a.d).toBe(b.d);
          if (moment === 35) expect(a.n + b.n).toBeGreaterThan(a.d);
        }
      }
    }

    for (const moment of [3, 9, 33, 36]) {
      expect(supportsAdditionMentalMath(moment)).toBe(false);
    }

    for (const moment of [9, 33, 36]) {
      expect(() => generateAdditionMoment(moment, 30, randomSource())).toThrow(RangeError);
    }
  });

  it("fördelar moment 23 jämnt mellan större och mindre tal först", () => {
    for (const count of [12, 24]) {
      const tasks = generateAdditionMoment(23, count, randomSource());
      const orders = tasks.map((entry) => {
        if (entry.kind !== "setup") throw new Error("Moment 23 är inte en uppställning.");
        const [first, second] = entry.task.terms;
        return first! > second! ? "större först" : "mindre först";
      });

      expect(orders.filter((order) => order === "större först")).toHaveLength(count / 2);
      expect(orders.filter((order) => order === "mindre först")).toHaveLength(count / 2);
    }

    const oddTasks = generateAdditionMoment(23, 11, randomSource());
    const largerFirst = oddTasks.filter(
      (entry) => entry.kind === "setup" && entry.task.terms[0]! > entry.task.terms[1]!,
    ).length;
    expect(Math.abs(largerFirst - (oddTasks.length - largerFirst))).toBe(1);
  });

  it("blandar tre- och fyrsiffriga uppgifter i moment 27", () => {
    for (const count of [6, 8, 12, 24]) {
      const digitCounts = generateAdditionMoment(27, count, randomSource()).map((entry) => {
        if (entry.kind !== "setup") throw new Error("Moment 27 är inte en uppställning.");
        const positions = entry.task.terms.map((term) => String(term).length);
        expect(positions).toHaveLength(4);
        expect(new Set(positions).size).toBe(1);
        expect([3, 4]).toContain(positions[0]);
        return positions[0]!;
      });

      expect(digitCounts.filter((digits) => digits === 3)).toHaveLength(count / 2);
      expect(digitCounts.filter((digits) => digits === 4)).toHaveLength(count / 2);
      expect(digitCounts.slice(0, count / 2).every((digits) => digits === 3)).toBe(true);
      expect(digitCounts.slice(count / 2).every((digits) => digits === 4)).toBe(true);
    }

    const oddTasks = generateAdditionMoment(27, 11, randomSource());
    const oddDigitCounts = oddTasks.map((entry) => {
      if (entry.kind !== "setup") throw new Error("Moment 27 är inte en uppställning.");
      return String(entry.task.terms[0]).length;
    });
    expect(
      oddDigitCounts.slice(0, Math.ceil(oddTasks.length / 2)).every((digits) => digits === 3),
    ).toBe(true);
    expect(
      oddDigitCounts.slice(Math.ceil(oddTasks.length / 2)).every((digits) => digits === 4),
    ).toBe(true);
  });

  it("genererar uppgifter med rätt talområde och växling för varje heltals- och decimalmoment", () => {
    const random = randomSource();
    for (let moment = 1; moment <= 33; moment++) {
      for (const entry of generateAdditionMoment(moment, 24, random)) {
        if (entry.kind !== "setup") throw new Error(`Moment ${moment} är inte en uppställning.`);
        const t = entry.task;
        const [a = 0, b = 0] = t.terms;
        const sum = addSubResult(t) / 10 ** maxDec(t);
        const carry = addCarries(scaledTerms(t));
        const c = (i: number) => carry[i] ?? 0;
        const check = (condition: boolean) =>
          expect(condition, `moment ${moment}: ${JSON.stringify(t)}`).toBe(true);
        if (moment === 1) check(sum <= 5 && !hasRegroup(t));
        if (moment === 2) check(sum <= 10 && !hasRegroup(t));
        if (moment === 3) check(sum === 10);
        if (moment === 4) check(a <= 10 && b <= 10 && sum > 10 && hasRegroup(t));
        if (moment === 5) check(sum <= 20 && !hasRegroup(t));
        if (moment === 6) check(sum === 20);
        if (moment === 7) check(a % 10 === 0 && b % 10 === 0 && sum <= 100);
        if (moment === 8) check(a >= 10 && b < 10 && sum <= 100 && !hasRegroup(t));
        if (moment === 9) check(a >= 10 && b < 10 && sum <= 100 && c(1) > 0);
        if (moment === 10) check(a >= 10 && b >= 10 && sum <= 100 && !hasRegroup(t));
        if (moment === 11) check(sum <= 100 && c(1) > 0 && c(2) === 0);
        if (moment === 12) check(sum >= 100 && sum <= 200 && c(1) === 0 && c(2) > 0);
        if (moment === 13) check(sum <= 200 && c(1) > 0 && c(2) > 0);
        if (moment === 14) check(a % 100 === 0 && b % 100 === 0 && sum <= 1000);
        if (moment === 15) check(a >= 100 && b >= 100 && sum <= 1000 && !hasRegroup(t));
        if (moment === 16) check(sum <= 1000 && c(1) > 0 && c(2) === 0 && c(3) === 0);
        if (moment === 17) check(sum <= 1000 && c(1) === 0 && c(2) > 0 && c(3) === 0);
        if (moment === 18) check(sum <= 1000 && c(1) > 0 && c(2) > 0 && c(3) === 0);
        if (moment === 19) check(sum >= 1000 && sum <= 2000 && c(3) > 0);
        if (moment === 20) check(sum <= 10000 && !hasRegroup(t));
        if (moment === 21) check(sum <= 10000 && c(1) > 0 && c(2) === 0 && c(3) > 0);
        if (moment === 22) check(a % 100 === 99 && b < 10 && c(1) > 0 && c(2) > 0);
        if (moment === 23)
          check(
            Math.max(a, b) >= 10000 &&
              Math.min(a, b) >= 100 &&
              Math.min(a, b) < 1000 &&
              sum <= 100000,
          );
        if (moment === 24)
          check(
            a >= 100000 && b >= 100000 && sum <= 1000000 && carry.filter((n) => n > 0).length >= 2,
          );
        if (moment === 25) check(t.terms.length === 3 && !hasRegroup(t));
        if (moment === 26) check(t.terms.length === 3 && carry.filter((n) => n > 0).length >= 2);
        if (moment === 27) check(t.terms.length === 4 && carry.some((n) => n > 1));
        if (moment === 28) check(t.decs.every((n) => n === 1) && !hasRegroup(t));
        if (moment === 29) check(t.decs.every((n) => n === 1) && c(1) > 0);
        if (moment === 30) check(t.decs.every((n) => n === 2));
        if (moment === 31) check(t.decs[0] === 1 && t.decs[1] === 2);
        if (moment === 32) check(t.decs[0] === 0 && t.decs[1] === 3);
        if (moment === 33) check(t.decs.join(",") === "1,2,3");
      }
    }
  });

  it("genererar de angivna bråkrelationerna och beräknar svaren exakt", () => {
    const random = randomSource();
    for (let moment = 34; moment <= 39; moment++) {
      for (const entry of generateAdditionMoment(moment, 24, random)) {
        if (entry.kind !== "fraction") throw new Error(`Moment ${moment} är inte ett bråk.`);
        const [a, b] = entry.task.terms;
        if (!a || !b) throw new Error("Bråkterm saknas.");
        const sum = sumFractionTerms(entry.task.terms);
        expect(sum.n * a.d * b.d).toBe(
          ((a.whole * a.d + a.n) * b.d + (b.whole * b.d + b.n) * a.d) * sum.d,
        );
        if (moment === 34 || moment === 35) expect(a.d).toBe(b.d);
        if (moment === 35) expect(a.n + b.n).toBeGreaterThan(a.d);
        if (moment === 36) expect(b.d % a.d).toBe(0);
        if (moment === 37) {
          expect(gcd(a.d, b.d)).toBeGreaterThan(1);
          expect(b.d % a.d).not.toBe(0);
        }
        if (moment === 38) expect(gcd(a.d, b.d)).toBe(1);
        if (moment === 39) {
          expect(a.kind).toBe("mixed");
          expect(b.kind).toBe("mixed");
          expect(a.n * b.d + b.n * a.d).toBeGreaterThan(a.d * b.d);
        }
      }
    }
  });

  it("behåller tecken och ger exakta svar för negativa tal", () => {
    const random = randomSource();
    for (let moment = 40; moment <= 44; moment++) {
      for (const entry of generateAdditionMoment(moment, 24, random)) {
        if (entry.kind !== "signed") throw new Error(`Moment ${moment} är inte tecknat.`);
        const result = signedSum(entry.terms);
        if (moment === 40) expect(result.n).toBeGreaterThan(0);
        if (moment === 41 || moment === 42) expect(result.n).toBeLessThan(0);
        if (moment === 43)
          expect(entry.terms.every((term) => term.kind === "decimal" && term.decimals === 2)).toBe(
            true,
          );
        if (moment === 44) {
          const [a, b] = entry.terms;
          if (a?.kind !== "fraction" || b?.kind !== "fraction") throw new Error("Bråk saknas.");
          expect(a.numerator).toBeLessThan(0);
          expect(a.denominator).not.toBe(b.denominator);
          expect(result.n * a.denominator * b.denominator).toBe(
            (a.numerator * b.denominator + b.numerator * a.denominator) * result.d,
          );
        }
      }
    }
    expect(
      signedSum([
        { kind: "decimal", value: -375, decimals: 2 },
        { kind: "decimal", value: 186, decimals: 2 },
      ]),
    ).toEqual({ n: -189, d: 100 });
  });
});
