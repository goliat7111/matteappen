import { describe, expect, it } from "vitest";
import {
  FRACTION_ADDITION_MOMENTS,
  FRACTION_ADDITION_PRESETS,
  fractionAdditionProgressPageSize,
  fractionAdditionSum,
  makeFractionAdditionProgressTasks,
} from "./fraction-addition-progress";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

describe("nivåbaserad bråkaddition", () => {
  it("genererar samtliga moment och beräknar summor exakt", () => {
    expect(FRACTION_ADDITION_MOMENTS).toHaveLength(48);
    for (let moment = 1; moment <= 48; moment++)
      for (let seed = 0; seed < 30; seed++) {
        const tasks = makeFractionAdditionProgressTasks([moment], 1, seed);
        const task = tasks[0]!;
        expect(task.moment).toBe(moment);
        const result = fractionAdditionSum(task.terms);
        const independent = task.terms.reduce(
          (sum, term) => ({ n: sum.n * term.d + term.n * sum.d, d: sum.d * term.d }),
          { n: 0, d: 1 },
        );
        expect(result.n * independent.d).toBe(independent.n * result.d);
        expect(result.d).toBeGreaterThan(0);
        expect(gcd(result.n, result.d)).toBe(1);
        expect(task.pictures).toBe([1, 2, 14].includes(moment));
      }
  });

  it("behåller varje moments centrala matematiska egenskaper", () => {
    for (let moment = 1; moment <= 48; moment++)
      for (let seed = 0; seed < 20; seed++) {
        const { terms } = makeFractionAdditionProgressTasks([moment], 1, seed)[0]!;
        const a = terms[0]!,
          b = terms[1]!;
        const common = lcm(a.d, b.d);
        const raw = a.n * (common / a.d) + b.n * (common / b.d);
        if (moment <= 13 && moment !== 10) expect(terms.every((term) => term.d === a.d)).toBe(true);
        if (moment <= 3 || moment === 14 || moment === 20)
          expect(terms.every((term) => term.n === 1)).toBe(true);
        if (moment === 4) expect(a.n > 1 && b.n === 1).toBe(true);
        if (moment === 5) expect(a.n > 1 && b.n > 1).toBe(true);
        if (moment === 6) expect(raw).toBe(common);
        if (moment === 7 || moment === 9 || moment === 19 || moment === 25)
          expect(gcd(raw, common)).toBeGreaterThan(1);
        if (moment === 8 || moment === 9 || moment === 18 || moment === 24)
          expect(raw).toBeGreaterThan(common);
        if (moment === 10) expect(a.d).toBeGreaterThanOrEqual(12);
        if (moment >= 11 && moment <= 13) {
          expect(terms).toHaveLength(3);
          const total = terms.reduce((sum, term) => sum + term.n, 0);
          if (moment === 11) expect(total).toBeLessThan(a.d);
          if (moment === 12) expect(total).toBeGreaterThan(a.d);
          if (moment === 13) expect(total).toBeGreaterThan(2 * a.d);
        }
        if (moment === 15) expect(b.d).toBe(2 * a.d);
        if (moment === 16 || moment === 17) expect(b.d / a.d).toBeGreaterThanOrEqual(3);
        if (moment === 17) expect(a.n).toBeGreaterThan(1);
        if (moment === 20) expect(gcd(a.d, b.d)).toBe(1);
        if ([21, 22, 23, 24, 25, 26, 36, 37, 38].includes(moment)) {
          expect(a.d % b.d).not.toBe(0);
          expect(b.d % a.d).not.toBe(0);
        }
        if ([22, 23, 25, 26].includes(moment)) expect(gcd(a.d, b.d)).toBeGreaterThan(1);
        if (moment === 26) expect(Math.min(a.d, b.d)).toBeGreaterThanOrEqual(24);
        if (moment >= 27 && moment <= 29) expect(terms).toHaveLength(3);
        if (moment === 27)
          expect(terms.every((term) => Math.max(...terms.map((v) => v.d)) % term.d === 0)).toBe(
            true,
          );
        if (moment === 29)
          expect(
            terms.every((term, i) =>
              terms.slice(i + 1).every((other) => gcd(term.d, other.d) === 1),
            ),
          ).toBe(true);
        if (moment === 30) expect(a.kind).toBe("whole");
        if (moment >= 31 && moment <= 37) expect(a.kind).toBe("mixed");
        if (moment === 31 || moment === 32 || moment === 33 || moment === 34 || moment === 37) {
          if (a.kind !== "mixed") throw new Error("Blandad form saknas.");
          const bn = b.kind === "mixed" ? b.part : b.n;
          const fractionSum = a.part * (common / a.d) + bn * (common / b.d);
          expect(moment === 31 || moment === 33 ? fractionSum < common : fractionSum > common).toBe(
            true,
          );
        }
        if (moment === 38) expect(terms.every((term) => term.n > term.d)).toBe(true);
        if (moment === 39) expect(fractionAdditionSum(terms).n).toBeGreaterThan(0);
        if (moment === 40 || moment === 41) expect(fractionAdditionSum(terms).n).toBeLessThan(0);
        if (moment === 41) expect(terms.every((term) => term.n < 0)).toBe(true);
        if (moment === 44) expect(terms.some((term) => term.kind === "decimal")).toBe(true);
        if (moment === 45)
          expect(
            terms.some((term) => term.kind === "percent") &&
              terms.some((term) => term.kind === "decimal"),
          ).toBe(true);
        if (moment === 47) expect(fractionAdditionSum(terms)).toEqual({ n: 2, d: 1 });
        if (moment === 48) expect(terms.every((term) => term.kind === "compound")).toBe(true);
      }
  });

  it("fördelar tolv uppgifter jämnt och avvisar ogiltiga val", () => {
    const tasks = makeFractionAdditionProgressTasks([1, 2, 3, 4], 12, 4);
    for (let moment = 1; moment <= 4; moment++)
      expect(tasks.filter((task) => task.moment === moment)).toHaveLength(3);
    expect(makeFractionAdditionProgressTasks([1, 2, 3, 4], 12, 4)).toEqual(tasks);
    expect(() => makeFractionAdditionProgressTasks([], 12, 1)).toThrow();
    expect(() => makeFractionAdditionProgressTasks([1, 1], 12, 1)).toThrow();
    expect(() => makeFractionAdditionProgressTasks([49], 1, 1)).toThrow();
    expect(() => makeFractionAdditionProgressTasks([1, 2], 1, 1)).toThrow();
  });

  it("samlar progressionens moment i grupper om tre eller fyra", () => {
    const moments = FRACTION_ADDITION_PRESETS.flatMap(([start, end]) => {
      expect(end - start + 1).toBeGreaterThanOrEqual(3);
      expect(end - start + 1).toBeLessThanOrEqual(4);
      return Array.from({ length: end - start + 1 }, (_, index) => start + index);
    });
    expect(moments).toEqual(FRACTION_ADDITION_MOMENTS.map((moment) => moment.id));
  });

  it("anpassar sidstorleken efter uppgifternas omfattning", () => {
    expect(fractionAdditionProgressPageSize(makeFractionAdditionProgressTasks([1, 4], 12, 1))).toBe(
      12,
    );
    expect(
      fractionAdditionProgressPageSize(makeFractionAdditionProgressTasks([4, 11], 12, 1)),
    ).toBe(6);
  });

  it("varierar de sammansatta bråkens summa och hanterar noll och negativa svar", () => {
    const sums = new Set(
      Array.from({ length: 20 }, (_, seed) =>
        JSON.stringify(
          fractionAdditionSum(makeFractionAdditionProgressTasks([48], 1, seed)[0]!.terms),
        ),
      ),
    );
    expect(sums.size).toBeGreaterThan(1);
    expect(
      fractionAdditionSum([
        { kind: "fraction", n: 1, d: 2 },
        { kind: "fraction", n: -2, d: 4 },
      ]),
    ).toEqual({ n: 0, d: 1 });
    expect(
      fractionAdditionSum([
        { kind: "fraction", n: 1, d: 4 },
        { kind: "fraction", n: -3, d: 4 },
      ]),
    ).toEqual({ n: -1, d: 2 });
  });
});
