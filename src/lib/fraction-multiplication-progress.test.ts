import { describe, expect, it } from "vitest";
import {
  FRACTION_MULTIPLICATION_MOMENTS,
  FRACTION_MULTIPLICATION_PRESETS,
  fractionMultiplicationProduct,
  fractionMultiplicationProgressPageSize,
  makeFractionMultiplicationProgressTasks,
} from "./fraction-multiplication-progress";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

describe("nivåbaserad bråkmultiplikation", () => {
  it("genererar korrekta produkter och nivåegenskaper för alla 50 moment", () => {
    expect(FRACTION_MULTIPLICATION_MOMENTS).toHaveLength(50);
    for (let moment = 1; moment <= 50; moment++)
      for (let seed = 0; seed < 80; seed++) {
        const task = makeFractionMultiplicationProgressTasks([moment], 1, seed)[0]!;
        const terms = task.terms,
          a = terms[0]!,
          b = terms[1];
        const result = fractionMultiplicationProduct(terms);
        const independent = terms.reduce((p, t) => ({ n: p.n * t.n, d: p.d * t.d }), {
          n: 1,
          d: 1,
        });
        expect(result.n * independent.d, `M${moment}`).toBe(independent.n * result.d);
        expect(result.d).toBeGreaterThan(0);
        expect(gcd(result.n, result.d)).toBe(1);
        expect(task.pictures).toBe(moment <= 5 || moment === 16);
        for (const term of terms) {
          expect(term.d).toBeGreaterThan(0);
          if (term.kind === "mixed")
            expect(term.n).toBe((term.whole * term.d + term.part) * (term.negative ? -1 : 1));
          if (term.kind === "compound")
            expect(term.n * term.top.d * term.bottom.n).toBe(term.d * term.top.n * term.bottom.d);
          if (term.kind === "decimal")
            expect(Number(term.text.replace(",", "."))).toBe(Math.abs(term.n / term.d));
          if (term.kind === "percent") expect(Number(term.text.replace(" %", ""))).toBe(term.n);
          if (term.kind === "power") {
            const e = Math.abs(term.exponent);
            const expectedN = term.exponent < 0 ? term.base.d ** e : term.base.n ** e;
            const expectedD = term.exponent < 0 ? term.base.n ** e : term.base.d ** e;
            expect(term.n * expectedD).toBe(expectedN * term.d);
          }
        }
        if (moment <= 5) {
          if (!b) throw new Error("Heltal saknas.");
          expect(a.kind === "fraction" && b.kind === "whole").toBe(true);
          expect(b.n % a.d).toBe(0);
          expect(b.n).toBeLessThanOrEqual(24);
          if (moment === 1) expect([a.n, a.d]).toEqual([1, 2]);
          if (moment === 2) expect([a.n, a.d]).toEqual([1, 4]);
          if (moment === 3) expect([a.n, a.d]).toEqual([1, 3]);
          if (moment === 4) expect(a.n).toBe(1);
          if (moment === 5) expect(a.n).toBeGreaterThan(1);
        }
        if (moment >= 6 && moment <= 15) {
          if (!b) throw new Error("Faktor saknas.");
          const w = moment === 15 ? b : a,
            f = moment === 15 ? a : b;
          expect(w.kind).toBe("whole");
          expect(f.kind).toBe("fraction");
          if (moment <= 8) expect(f.n).toBe(1);
          if (moment === 7) expect(result).toEqual({ n: 1, d: 1 });
          if (moment === 8) expect(result.n).toBeGreaterThan(result.d);
          if (moment === 9) expect(f.n).toBeGreaterThan(1);
          if (moment === 10) expect(gcd(w.n * f.n, f.d)).toBeGreaterThan(1);
          if (moment === 11 || moment === 14) expect(gcd(w.n, f.d)).toBeGreaterThan(1);
          if (moment === 12) expect(result.d).toBe(1);
          if (moment === 13) expect(result.n > result.d && result.d > 1).toBe(true);
          if (moment === 14) expect(w.n).toBeGreaterThanOrEqual(24);
          if (moment === 15) expect(result.d).toBeGreaterThan(1);
        }
        if (moment >= 16 && moment <= 30) {
          if (!b) throw new Error("Faktor saknas.");
          if (moment === 16)
            expect(terms.map((t) => [t.n, t.d])).toEqual([
              [1, 2],
              [1, 2],
            ]);
          if (moment === 17) expect(a.n === 1 && a.d === 2 && b.n === 1).toBe(true);
          if (moment === 18) expect(a.n === 1 && b.n === 1 && a.d !== b.d).toBe(true);
          if (moment === 19) expect(a.n === 1 && b.n > 1).toBe(true);
          if (moment === 20) expect(gcd(a.n * b.n, a.d * b.d)).toBe(1);
          if (moment === 21) expect(a.d).toBe(b.d);
          if (moment === 22) expect(gcd(a.n * b.n, a.d * b.d)).toBeGreaterThan(1);
          if (moment === 23) expect(gcd(a.n, b.d) > 1 !== gcd(b.n, a.d) > 1).toBe(true);
          if (moment === 24 || moment === 25) {
            expect(gcd(a.n, b.d)).toBeGreaterThan(1);
            expect(gcd(b.n, a.d)).toBeGreaterThan(1);
          }
          if (moment === 25)
            expect(
              [4, 6, 8, 9, 10, 12].some((v) => gcd(a.n, b.d) === v || gcd(b.n, a.d) === v),
            ).toBe(true);
          if (moment === 26) expect(gcd(a.n, a.d) > 1 && gcd(b.n, b.d) > 1).toBe(true);
          if (moment === 27) expect(a.n > a.d && b.n < b.d).toBe(true);
          if (moment === 28) expect(a.n > a.d && b.n > b.d).toBe(true);
          if (moment === 29) expect(result).toEqual({ n: 1, d: 1 });
          if (moment === 30) expect(result.d === 1 && a.n > a.d && b.n > b.d).toBe(true);
        }
        if (moment >= 31 && moment <= 33) {
          expect(terms).toHaveLength(3);
          if (moment === 31) expect(terms.every((t) => t.n === 1)).toBe(true);
          if (moment === 32 || moment === 33)
            expect(a.n === terms[1]!.d || a.d === terms[1]!.n).toBe(true);
        }
        if (moment >= 34 && moment <= 39) {
          expect(a.kind).toBe("mixed");
          if (moment === 34) expect(b?.kind).toBe("whole");
          if (moment === 35) expect(b?.n).toBe(1);
          if (moment === 36) expect(b && b.n > 1 && b.n < b.d).toBe(true);
          if (moment === 37 || moment === 38 || moment === 39) expect(b?.kind).toBe("mixed");
          if (moment === 38 && b) expect(gcd(a.n, b.d) > 1 || gcd(b.n, a.d) > 1).toBe(true);
          if (moment === 39) expect(terms).toHaveLength(3);
        }
        if (moment === 40 || moment === 43) expect(result.n).toBeLessThan(0);
        if (moment === 41 || moment === 42 || moment === 46) expect(result.n).toBeGreaterThan(0);
        if (moment === 42) expect(terms.filter((t) => t.n < 0)).toHaveLength(2);
        if (moment === 43) expect(a.kind === "mixed" && a.n < 0).toBe(true);
        if (moment === 44) expect(terms.some((t) => t.kind === "decimal")).toBe(true);
        if (moment === 45) expect(terms.some((t) => t.kind === "percent")).toBe(true);
        if (moment === 46) expect(a.kind === "decimal" && a.n < 0 && b && b.n < 0).toBe(true);
        if (moment >= 47 && moment <= 49) {
          if (a.kind !== "power") throw new Error("Potens saknas.");
          expect(terms).toHaveLength(1);
          if (moment === 47) expect(a.base.n > 0 && a.exponent > 0).toBe(true);
          if (moment === 48) expect(a.base.n < 0 && a.exponent > 0).toBe(true);
          if (moment === 49) expect(a.base.n > 0 && a.exponent < 0).toBe(true);
        }
        if (moment === 50) expect(terms.every((t) => t.kind === "compound")).toBe(true);
      }
  });

  it("fördelar grupper och val samt avvisar ogiltiga indata", () => {
    const groups = FRACTION_MULTIPLICATION_PRESETS.flatMap(([start, end]) => {
      expect(end - start + 1).toBeGreaterThanOrEqual(3);
      expect(end - start + 1).toBeLessThanOrEqual(4);
      return Array.from({ length: end - start + 1 }, (_, index) => start + index);
    });
    expect(groups).toEqual(FRACTION_MULTIPLICATION_MOMENTS.map((m) => m.id));
    const tasks = makeFractionMultiplicationProgressTasks([1, 2, 3, 4], 12, 4);
    expect(makeFractionMultiplicationProgressTasks([1, 2, 3, 4], 12, 4)).toEqual(tasks);
    for (let m = 1; m <= 4; m++) expect(tasks.filter((t) => t.moment === m)).toHaveLength(3);
    expect(fractionMultiplicationProgressPageSize(tasks)).toBe(12);
    expect(
      fractionMultiplicationProgressPageSize(makeFractionMultiplicationProgressTasks([16], 1, 1)),
    ).toBe(6);
    expect(() => makeFractionMultiplicationProgressTasks([], 1, 1)).toThrow();
    expect(() => makeFractionMultiplicationProgressTasks([1, 1], 2, 1)).toThrow();
    expect(() => makeFractionMultiplicationProgressTasks([51], 1, 1)).toThrow();
    expect(() => makeFractionMultiplicationProgressTasks([1, 2], 1, 1)).toThrow();
  });
});
