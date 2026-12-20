import { describe, expect, it } from "vitest";
import { fractionProgressResult } from "./fraction-addition-progress";
import {
  FRACTION_SUBTRACTION_MOMENTS,
  FRACTION_SUBTRACTION_PRESETS,
  fractionSubtractionProgressPageSize,
  makeFractionSubtractionProgressTasks,
} from "./fraction-subtraction-progress";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

describe("nivåbaserad bråksubtraktion", () => {
  it("genererar korrekta differenser och de utlovade egenskaperna för alla moment", () => {
    expect(FRACTION_SUBTRACTION_MOMENTS).toHaveLength(50);
    for (let moment = 1; moment <= 50; moment++) {
      for (let seed = 0; seed < 80; seed++) {
        const task = makeFractionSubtractionProgressTasks([moment], 1, seed)[0]!;
        const terms = task.terms;
        const a = terms[0]!,
          b = terms[1]!;
        const result = fractionProgressResult(terms, "sub");
        const independently = terms.reduce(
          (sum, term, index) => ({
            n: sum.n * term.d + (index === 0 ? 1 : -1) * term.n * sum.d,
            d: sum.d * term.d,
          }),
          { n: 0, d: 1 },
        );
        expect(result.n * independently.d, `S${moment}`).toBe(independently.n * result.d);
        expect(result.d).toBeGreaterThan(0);
        expect(gcd(result.n, result.d)).toBe(1);
        expect(task.pictures).toBe([1, 2, 13].includes(moment));
        for (const term of terms) {
          expect(term.d).toBeGreaterThan(0);
          if (term.kind === "mixed") {
            expect(term.n).toBe((term.whole * term.d + term.part) * (term.negative ? -1 : 1));
            expect(term.part).toBeGreaterThan(0);
            expect(term.part).toBeLessThan(term.d);
          }
          if (term.kind === "compound")
            expect(term.n * term.top.d * term.bottom.n).toBe(term.d * term.top.n * term.bottom.d);
        }
        const common = lcm(a.d, b.d);
        const raw = (a.n * common) / a.d - (b.n * common) / b.d;
        if (moment === 1 || moment === 6) expect(a.kind).toBe("whole");
        if (moment === 2 || moment === 3) expect(b.n).toBe(1);
        if (moment === 4) expect(a.n > 1 && b.n > 1 && a.d === b.d).toBe(true);
        if (moment === 5) expect(result.n).toBe(0);
        if ([7, 17, 22].includes(moment)) expect(gcd(raw, common)).toBeGreaterThan(1);
        if (moment === 8) expect(a.d).toBeGreaterThanOrEqual(16);
        if (moment === 9) expect(a.n > a.d && b.n < b.d).toBe(true);
        if (moment === 10) expect(a.n > a.d && b.n > b.d).toBe(true);
        if (moment === 11 || moment === 12) {
          expect(terms).toHaveLength(3);
          expect(terms.every((t) => t.d === a.d)).toBe(true);
          expect(result.n).toBeGreaterThan(0);
          if (moment === 12) expect(result.n < result.d && a.n > a.d).toBe(true);
        }
        if (moment === 14) expect(b.d).toBe(2 * a.d);
        if (moment === 15) expect(b.d % a.d).toBe(0);
        if (moment === 16 || moment === 17) expect(a.d % b.d).toBe(0);
        if (moment === 18) expect(a.n === 1 && b.n === 1).toBe(true);
        if ([19, 20, 21, 22, 23, 24, 37, 38].includes(moment)) {
          expect(a.d % b.d).not.toBe(0);
          expect(b.d % a.d).not.toBe(0);
        }
        if ([20, 21, 22, 24, 38].includes(moment)) expect(gcd(a.d, b.d)).toBeGreaterThan(1);
        if ([19, 20, 21, 22, 23, 24, 35, 36, 37, 38].includes(moment)) {
          expect(gcd(a.kind === "mixed" ? a.part : a.n, a.d)).toBe(1);
          expect(gcd(b.kind === "mixed" ? b.part : b.n, b.d)).toBe(1);
        }
        if (moment === 23) expect(raw * 12).toBeLessThanOrEqual(common);
        if (moment === 24) expect(Math.min(a.d, b.d)).toBeGreaterThanOrEqual(24);
        if (moment === 25 || moment === 26) {
          expect(terms).toHaveLength(3);
          expect(new Set(terms.map((t) => t.d)).size).toBe(3);
          expect(result.n).toBeGreaterThan(0);
          if (moment === 26)
            expect(
              terms.every((t, i) => terms.slice(i + 1).every((u) => gcd(t.d, u.d) === 1)),
            ).toBe(true);
        }
        if (moment === 27) expect(a.kind === "mixed" && b.kind === "whole").toBe(true);
        if (moment === 28 || moment === 29 || (moment >= 33 && moment <= 38)) {
          if (a.kind !== "mixed") throw new Error("Blandad form saknas.");
          const part = b.kind === "mixed" ? b.part : b.n;
          const comparison = a.part * b.d - part * a.d;
          expect(
            moment === 28 || moment === 29 || moment === 35 ? comparison > 0 : comparison < 0,
          ).toBe(true);
          if (moment === 34 || moment === 38)
            expect(gcd(common + (comparison * common) / (a.d * b.d), common)).toBeGreaterThan(1);
        }
        if (moment === 30 || moment === 31 || moment === 32) expect(a.kind).toBe("whole");
        if (moment === 30) expect(b.n).toBe(1);
        if (moment === 31) expect(b.n).toBeGreaterThan(1);
        if (moment === 32) expect(b.kind).toBe("mixed");
        if (moment === 36) expect(b.d % a.d).toBe(0);
        if (moment === 39)
          expect(a.kind === "fraction" && a.n > a.d && b.kind === "mixed").toBe(true);
        if (moment === 40) {
          const c = terms[2]!;
          if (a.kind !== "mixed" || b.kind !== "mixed" || c.kind !== "mixed")
            throw new Error("Blandad form saknas.");
          expect(a.part * b.d).toBeLessThan(b.part * a.d);
          expect((a.d * b.d + a.part * b.d - b.part * a.d) * c.d).toBeLessThan(c.part * a.d * b.d);
          expect(result.n).toBeGreaterThan(0);
        }
        if (moment === 41 || moment === 42 || moment === 43) expect(result.n).toBeLessThan(0);
        if (moment === 43) expect(a.n < 0 && b.n > 0).toBe(true);
        if (moment === 44) expect(a.n > 0 && b.n < 0).toBe(true);
        if (moment === 45 || moment === 46) expect(a.n < 0 && b.n < 0).toBe(true);
        if (moment === 47)
          expect(a.kind === "mixed" && a.n < 0 && b.kind === "mixed" && b.n > 0).toBe(true);
        if (moment === 48) expect(a.kind === "decimal" && b.kind === "fraction").toBe(true);
        if (moment === 49) expect(a.kind === "decimal" && a.n < 0 && b.n < 0).toBe(true);
        if (moment === 50) expect(terms.every((t) => t.kind === "compound")).toBe(true);
      }
    }
  });

  it("fördelar grupper och val samt avvisar ogiltiga indata", () => {
    const groups = FRACTION_SUBTRACTION_PRESETS.flatMap(([start, end]) => {
      expect(end - start + 1).toBeGreaterThanOrEqual(3);
      expect(end - start + 1).toBeLessThanOrEqual(4);
      return Array.from({ length: end - start + 1 }, (_, index) => start + index);
    });
    expect(groups).toEqual(FRACTION_SUBTRACTION_MOMENTS.map((m) => m.id));
    const tasks = makeFractionSubtractionProgressTasks([1, 2, 3, 4], 12, 4);
    expect(makeFractionSubtractionProgressTasks([1, 2, 3, 4], 12, 4)).toEqual(tasks);
    for (let m = 1; m <= 4; m++) expect(tasks.filter((t) => t.moment === m)).toHaveLength(3);
    expect(fractionSubtractionProgressPageSize(tasks)).toBe(12);
    expect(
      fractionSubtractionProgressPageSize(makeFractionSubtractionProgressTasks([9], 1, 1)),
    ).toBe(6);
    expect(() => makeFractionSubtractionProgressTasks([], 1, 1)).toThrow();
    expect(() => makeFractionSubtractionProgressTasks([1, 1], 2, 1)).toThrow();
    expect(() => makeFractionSubtractionProgressTasks([51], 1, 1)).toThrow();
    expect(() => makeFractionSubtractionProgressTasks([1, 2], 1, 1)).toThrow();
  });
});
