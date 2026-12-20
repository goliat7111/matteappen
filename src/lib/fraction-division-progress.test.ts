import { describe, expect, it } from "vitest";
import {
  FRACTION_DIVISION_MOMENTS,
  FRACTION_DIVISION_PRESETS,
  fractionDivisionProgressPageSize,
  fractionDivisionResult,
  makeFractionDivisionProgressTasks,
} from "./fraction-division-progress";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

describe("nivåbaserad bråkdivision", () => {
  it("genererar korrekta kvoter och nivåegenskaper för alla 60 moment", () => {
    expect(FRACTION_DIVISION_MOMENTS).toHaveLength(60);
    for (let moment = 1; moment <= 60; moment++)
      for (let seed = 0; seed < 80; seed++) {
        const task = makeFractionDivisionProgressTasks([moment], 1, seed)[0]!;
        const terms = task.terms,
          a = terms[0]!,
          b = terms[1]!;
        const result = fractionDivisionResult(terms);
        expect(task.pictures).toBe(moment === 11);
        for (const term of terms) {
          expect(term.d).toBeGreaterThan(0);
          if (term.kind === "mixed")
            expect(term.n).toBe((term.whole * term.d + term.part) * (term.negative ? -1 : 1));
          if (term.kind === "decimal")
            expect(Number(term.text.replace(",", "."))).toBe(Math.abs(term.n / term.d));
          if (term.kind === "percent") expect(Number(term.text.replace(" %", ""))).toBe(term.n);
        }
        if (moment >= 58) {
          const stack = task.divisionStack;
          if (!stack) throw new Error("Sammansatt bråk saknas.");
          const top = stack.top.reduce((v, t) => ({ n: v.n * t.d + t.n * v.d, d: v.d * t.d }), {
            n: 0,
            d: 1,
          });
          const bottom = stack.bottom.reduce(
            (v, t, i) => ({ n: v.n * t.d + (i ? -1 : 1) * t.n * v.d, d: v.d * t.d }),
            { n: 0, d: 1 },
          );
          expect(top.n * a.d).toBe(a.n * top.d);
          expect(bottom.n * b.d).toBe(b.n * bottom.d);
          if (moment === 59) expect(bottom.n).toBeGreaterThan(0);
        } else {
          expect(task.divisionStack).toBeUndefined();
        }
        if (moment === 60) {
          expect(result).toEqual({ defined: false, reason: "division-by-zero" });
          expect(b.n).toBe(0);
          continue;
        }
        if (!result.defined) throw new Error(`Odefinierad kvot i D${moment}.`);
        const independent = terms
          .slice(1)
          .reduce((v, t) => ({ n: v.n * t.d, d: v.d * t.n }), { n: a.n, d: a.d });
        expect(result.n * independent.d, `D${moment}`).toBe(independent.n * result.d);
        expect(result.d).toBeGreaterThan(0);
        expect(gcd(result.n, result.d)).toBe(1);
        expect(result.rawN * result.d).toBe(result.n * result.rawD);
        if (moment === 1) expect([a.n, b.n]).toEqual([1, 2]);
        if (moment === 2) expect([a.n, b.n]).toEqual([1, 4]);
        if (moment <= 10) expect(a.kind === "whole" && b.kind === "whole").toBe(true);
        if (moment === 3) expect(a.n).toBe(1);
        if (moment === 4 || moment === 5) expect(a.n).toBeLessThan(b.n);
        if (moment === 6 || moment === 9) expect(gcd(a.n, b.n)).toBeGreaterThan(1);
        if (moment >= 7 && moment <= 10) expect(result.n).toBeGreaterThan(result.d);
        if (moment === 8) expect(result.n).toBeGreaterThan(2 * result.d);
        if (moment === 9) expect(result.d).toBeGreaterThan(1);
        if (moment === 10) {
          let d = result.d;
          while (d % 2 === 0) d /= 2;
          while (d % 5 === 0) d /= 5;
          expect(d).toBeGreaterThan(1);
        }
        if (moment === 11) expect([a.n, a.d, b.n]).toEqual([1, 2, 2]);
        if (moment === 12) expect(a.n === 1 && b.kind === "whole").toBe(true);
        if (moment === 13) expect(a.n % b.n).toBe(0);
        if (moment === 14 || moment === 15 || moment === 18) expect(a.n % b.n).not.toBe(0);
        if (moment === 15 || moment === 18) expect(gcd(a.n, a.d * b.n)).toBeGreaterThan(1);
        if (moment === 16) expect(a.n).toBeGreaterThan(a.d);
        if (moment === 17) expect(a.kind === "mixed" && b.kind === "whole").toBe(true);
        if (moment === 18) expect(a.d).toBeGreaterThanOrEqual(20);
        if (moment === 19) expect([a.n, b.n, b.d]).toEqual([1, 1, 2]);
        if (moment === 20) expect([b.n, b.d]).toEqual([1, 4]);
        if (moment === 21) expect(b.n).toBe(1);
        if (moment === 22 || moment === 39) expect(result.d).toBe(1);
        if (moment === 23) expect(result.d).toBeGreaterThan(1);
        if (moment === 24) expect(b.n).toBeGreaterThan(b.d);
        if (moment === 25) expect(b.kind).toBe("mixed");
        if (moment === 26) expect(a.n >= 20 && gcd(a.n, b.n) > 1).toBe(true);
        if (moment === 27 || moment === 32 || moment === 37)
          expect(result.n).toBeLessThan(result.d);
        if (moment === 28) expect(result).toMatchObject({ n: 1, d: 1 });
        if (moment === 29 || moment === 30) {
          expect(a.d).toBe(b.d);
          expect(moment === 29 ? result.d === 1 : result.d > 1).toBe(true);
        }
        if (moment === 31) expect(a.n === 1 && b.n === 1 && result.d === 1).toBe(true);
        if (moment === 32) expect(a.n === 1 && b.n === 1).toBe(true);
        if (moment === 33) expect(b.n).toBe(1);
        if (moment === 34) expect(a.n === 1 && b.n > 1).toBe(true);
        if (moment === 35 || moment === 39) expect(b.d).toBe(2 * a.d);
        if (moment === 36) expect(a.d % b.d !== 0 && b.d % a.d !== 0).toBe(true);
        if (moment === 38) expect(result.n).toBeGreaterThan(result.d);
        if (moment === 40) expect(gcd(a.n, b.n) > 1 !== gcd(a.d, b.d) > 1).toBe(true);
        if (moment === 41 || moment === 49)
          expect(gcd(a.n, b.n) > 1 && gcd(a.d, b.d) > 1).toBe(true);
        if (moment === 42) expect(a.n > a.d && b.n > b.d).toBe(true);
        if (moment === 43) expect(gcd(a.n, a.d) > 1 && gcd(b.n, b.d) > 1).toBe(true);
        if (moment === 44) expect(terms).toHaveLength(3);
        if (moment === 45) expect(a.kind === "mixed" && b.n === 1).toBe(true);
        if (moment === 46) expect(a.kind === "mixed" && b.n > 1 && b.n < b.d).toBe(true);
        if (moment === 47) expect(a.kind === "fraction" && b.kind === "mixed").toBe(true);
        if (moment === 48 || moment === 49)
          expect(a.kind === "mixed" && b.kind === "mixed").toBe(true);
        if (moment === 50 || moment === 51 || moment === 53) expect(result.n).toBeLessThan(0);
        if (moment === 52 || moment === 57) expect(result.n).toBeGreaterThan(0);
        if (moment === 53) expect(a.kind === "mixed" && a.n < 0 && b.kind === "mixed").toBe(true);
        if (moment === 54) expect(b.kind).toBe("decimal");
        if (moment === 55) expect(a.kind).toBe("decimal");
        if (moment === 56) expect(b.kind).toBe("percent");
        if (moment === 57) expect(a.kind === "decimal" && a.n < 0 && b.n < 0).toBe(true);
      }
  });

  it("fördelar grupper och val samt skiljer division med noll från felaktiga indata", () => {
    const groups = FRACTION_DIVISION_PRESETS.flatMap(([start, end]) => {
      expect(end - start + 1).toBeGreaterThanOrEqual(3);
      expect(end - start + 1).toBeLessThanOrEqual(4);
      return Array.from({ length: end - start + 1 }, (_, index) => start + index);
    });
    expect(groups).toEqual(FRACTION_DIVISION_MOMENTS.map((m) => m.id));
    const tasks = makeFractionDivisionProgressTasks([1, 2, 3, 4], 12, 4);
    expect(makeFractionDivisionProgressTasks([1, 2, 3, 4], 12, 4)).toEqual(tasks);
    for (let m = 1; m <= 4; m++) expect(tasks.filter((t) => t.moment === m)).toHaveLength(3);
    expect(fractionDivisionProgressPageSize(tasks)).toBe(12);
    expect(fractionDivisionProgressPageSize(makeFractionDivisionProgressTasks([11], 1, 1))).toBe(6);
    expect(
      fractionDivisionResult([
        { n: 0, d: 1 },
        { n: 2, d: 1 },
      ]),
    ).toMatchObject({ defined: true, n: 0, d: 1 });
    expect(
      fractionDivisionResult([
        { n: 1, d: 1 },
        { n: 0, d: 1 },
      ]),
    ).toEqual({ defined: false, reason: "division-by-zero" });
    expect(() =>
      fractionDivisionResult([
        { n: 1, d: 0 },
        { n: 1, d: 1 },
      ]),
    ).toThrow();
    expect(() => fractionDivisionResult([])).toThrow();
    expect(() => makeFractionDivisionProgressTasks([], 1, 1)).toThrow();
    expect(() => makeFractionDivisionProgressTasks([1, 1], 2, 1)).toThrow();
    expect(() => makeFractionDivisionProgressTasks([61], 1, 1)).toThrow();
    expect(() => makeFractionDivisionProgressTasks([1, 2], 1, 1)).toThrow();
  });
});
