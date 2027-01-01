import { describe, expect, it } from "vitest";
import { genDivision, divisionSteps } from "./division";

describe("Divisionsblad", () => {
  it("ger åtta exakta divisioner inom valda intervall", () => {
    for (const [lo, hi] of [
      [2, 9],
      [10, 99],
      [100, 999],
    ] as const) {
      for (const divisor of [2, 9]) {
        const tasks = genDivision(lo, hi, divisor, divisor);
        expect(tasks).toHaveLength(8);
        for (const task of tasks) {
          expect(task.divisor).toBe(divisor);
          expect(task.dividend).toBeGreaterThanOrEqual(lo);
          expect(task.dividend).toBeLessThanOrEqual(hi);
          expect(task.dividend / task.divisor).toBe(task.quotient);
          expect(task.remainder).toBe(0);
          const steps = divisionSteps(task);
          expect(Number(steps.map((s) => s.quotientDigit).join(""))).toBe(task.quotient);
          expect(steps.at(-1)?.remainder).toBe(0);
        }
      }
    }
  });
  it("visar överförd rest framför rätt siffra, även när kvoten innehåller noll", () => {
    const steps = divisionSteps({ dividend: 816, divisor: 4, quotient: 204, remainder: 0 });
    expect(steps.map((s) => s.incoming)).toEqual([0, 0, 1]);
    expect(steps.map((s) => s.quotientDigit)).toEqual([2, 0, 4]);
  });
  it("ger alltid en positiv rest mindre än nämnaren när rest är vald", () => {
    for (let divisor = 2; divisor <= 9; divisor++) {
      for (const task of genDivision(10, 99, divisor, divisor, 8, true)) {
        expect(task.dividend).toBe(task.divisor * task.quotient + task.remainder);
        expect(task.remainder).toBeGreaterThan(0);
        expect(task.remainder).toBeLessThan(task.divisor);
        expect(task.dividend).toBeGreaterThanOrEqual(10);
        expect(task.dividend).toBeLessThanOrEqual(99);
        const steps = divisionSteps(task);
        expect(steps.at(-1)?.remainder).toBe(task.remainder);
        expect(Number(steps.map((s) => s.quotientDigit).join(""))).toBe(task.quotient);
      }
    }
  });
  it("håller täljaren inom valt talområde med blandade nämnare", () => {
    for (const task of genDivision(20, 50, 2, 9, 40)) {
      expect(task.dividend).toBeGreaterThanOrEqual(20);
      expect(task.dividend).toBeLessThanOrEqual(50);
      expect(task.divisor).toBeGreaterThanOrEqual(2);
      expect(task.divisor).toBeLessThanOrEqual(9);
      expect(task.dividend / task.divisor).toBe(task.quotient);
    }
  });
  it("kan skapa 100 jämna heltalsdivisioner till sexminutersbladet", () => {
    const tasks = genDivision(10, 99, 2, 9, 100);
    expect(tasks).toHaveLength(100);
    for (const task of tasks) {
      expect(task.dividend / task.divisor).toBe(task.quotient);
      expect(task.remainder).toBe(0);
    }
  });
  it("avvisar ogiltiga inställningar utan att generera felaktiga uppgifter", () => {
    for (const [lo, hi, dmin, dmax] of [
      [0, 99, 2, 9],
      [99, 10, 2, 9],
      [2.5, 99, 2, 9],
      [2, 100000, 2, 9],
      [10, 99, 1, 9],
      [10, 99, 2, 10],
      [10, 99, 9, 2],
    ]) {
      expect(() => genDivision(lo!, hi!, dmin!, dmax!)).toThrow();
    }
  });
  it("avvisar omöjliga talområden vid rest", () => {
    expect(() => genDivision(2, 2, 2, 9, 8, true)).toThrow();
    expect(() => genDivision(8, 8, 8, 8, 8, true)).toThrow();
  });
  it("tillåter femsiffriga täljare men inte fler siffror", () => {
    const tasks = genDivision(10000, 99999, 2, 9, 40);
    for (const task of tasks) {
      expect(task.dividend).toBeGreaterThanOrEqual(10000);
      expect(task.dividend).toBeLessThanOrEqual(99999);
      expect(task.divisor * task.quotient).toBe(task.dividend);
    }
  });
});

describe("Division med decimaltal", () => {
  const value = (n: number, d = 0) => n / 10 ** d;
  it("begränsar täljarens alla siffror till fem även med decimaler", () => {
    for (const [decimals, maximum] of [
      [1, 9999],
      [2, 999],
      [3, 99],
      [-1, 9999],
    ] as const) {
      const tasks = genDivision(2, maximum, 2, 9, 40, false, decimals);
      for (const task of tasks) {
        expect(String(task.dividend).length).toBeLessThanOrEqual(5);
        expect(task.divisor * task.quotient).toBe(task.dividend);
        expect(value(task.dividend, task.dividendDecimals)).toBeGreaterThanOrEqual(2);
        expect(value(task.dividend, task.dividendDecimals)).toBeLessThanOrEqual(maximum);
      }
    }
  });
  it("förklarar när valt talområde inte ryms inom fem siffror", () => {
    expect(() => genDivision(2, 9999, 2, 9, 8, false, 2)).toThrow(/fem siffror/);
  });
  it("slumpar bara decimalantal som ryms i hela talområdet", () => {
    for (const [maximum, maxDecimals] of [
      [99, 3],
      [999, 2],
      [9999, 1],
      [99999, 0],
    ] as const) {
      const tasks = genDivision(2, maximum, 2, 9, 40, false, -1);
      for (const task of tasks) {
        expect(task.dividendDecimals ?? 0).toBeLessThanOrEqual(maxDecimals);
        expect(String(task.dividend).length).toBeLessThanOrEqual(5);
        expect(value(task.dividend, task.dividendDecimals)).toBeLessThanOrEqual(maximum);
      }
    }
  });
  it("går jämnt ut med valt antal decimaler i täljaren", () => {
    for (const dd of [1, 2, 3])
      for (const t of genDivision(2, 99, 2, 9, 40, false, dd, 0)) {
        expect(t.dividend % 10).not.toBe(0);
        expect(t.dividend).toBeGreaterThanOrEqual(2 * 10 ** dd);
        expect(t.dividend).toBeLessThanOrEqual(99 * 10 ** dd);
        expect(t.quotientDecimals).toBe(dd);
        expect(t.quotient * t.divisor).toBe(t.dividend);
        expect(divisionSteps(t).at(-1)?.remainder).toBe(0);
      }
  });
  it("ger exakt 1–3 extra decimaler i svaret", () => {
    for (const dd of [0, 1, 2])
      for (const extra of [1, 2, 3])
        for (const t of genDivision(2, 99, 2, 9, 40, false, dd, extra)) {
          expect(t.quotientDecimals).toBe(dd + extra);
          expect(t.quotient % 10).not.toBe(0);
          expect(t.quotient * t.divisor).toBe(t.dividend * 10 ** extra);
          expect(value(t.dividend, dd) / t.divisor).toBeCloseTo(value(t.quotient, dd + extra), 9);
          expect(value(t.dividend, dd)).toBeGreaterThanOrEqual(2);
          expect(value(t.dividend, dd)).toBeLessThanOrEqual(99);
          const steps = divisionSteps(t);
          expect(steps.filter((s) => s.added)).toHaveLength(extra);
          expect(steps.at(-1)?.remainder).toBe(0);
          if (extra === 3) expect(t.divisor).toBe(8);
        }
  });
  it("4/8 = 0,5 och 0,8/5 = 0,16 räknas rätt steg för steg", () => {
    const a = divisionSteps({
      dividend: 4,
      divisor: 8,
      quotient: 5,
      remainder: 0,
      quotientDecimals: 1,
    });
    expect(a.map((s) => s.quotientDigit)).toEqual([0, 5]);
    expect(a[0]!.comma).toBe(true);
    const b = divisionSteps({
      dividend: 8,
      divisor: 5,
      quotient: 16,
      remainder: 0,
      dividendDecimals: 1,
      quotientDecimals: 2,
    });
    expect(b.map((s) => s.digit).join("")).toBe("080");
    expect(b.map((s) => s.quotientDigit)).toEqual([0, 1, 6]);
  });
  it("avvisar omöjliga val", () => {
    expect(() => genDivision(2, 99, 3, 3, 8, false, 0, 1)).toThrow();
    expect(() => genDivision(2, 99, 2, 9, 8, true, 1, 0)).toThrow();
    expect(() => genDivision(2, 99, 2, 9, 8, true, -1, 0)).toThrow();
  });
  it("Slumpa ger 0–3 decimaler per uppgift och alla går jämnt ut", () => {
    for (const extra of [0, 1, 2]) {
      const tasks = genDivision(2, 99, 2, 9, 40, false, -1, extra);
      const decs = new Set(tasks.map((t) => t.dividendDecimals ?? 0));
      expect(decs.size).toBeGreaterThan(1);
      for (const t of tasks) {
        expect(t.dividendDecimals ?? 0).toBeGreaterThanOrEqual(0);
        expect(t.dividendDecimals ?? 0).toBeLessThanOrEqual(3);
        expect(t.quotientDecimals ?? 0).toBe((t.dividendDecimals ?? 0) + extra);
        expect(t.quotient * t.divisor).toBe(t.dividend * 10 ** extra);
        expect(value(t.dividend, t.dividendDecimals ?? 0)).toBeGreaterThanOrEqual(2);
        expect(value(t.dividend, t.dividendDecimals ?? 0)).toBeLessThanOrEqual(99);
        const steps = divisionSteps(t);
        expect(steps.at(-1)?.remainder).toBe(0);
      }
    }
  });
  it("Slumpa extra decimaler ger 1–3 extra decimaler per uppgift", () => {
    for (const dd of [0, 1, -1]) {
      const tasks = genDivision(2, 99, 2, 9, 40, false, dd, -1);
      const extras = new Set(
        tasks.map((t) => (t.quotientDecimals ?? 0) - (t.dividendDecimals ?? 0)),
      );
      expect(extras.size).toBeGreaterThan(1);
      for (const t of tasks) {
        const extra = (t.quotientDecimals ?? 0) - (t.dividendDecimals ?? 0);
        expect(extra).toBeGreaterThanOrEqual(1);
        expect(extra).toBeLessThanOrEqual(3);
        expect(t.quotient % 10).not.toBe(0);
        expect(t.quotient * t.divisor).toBe(t.dividend * 10 ** extra);
        if (extra === 3) expect(t.divisor).toBe(8);
        if (extra === 2) expect([4, 8]).toContain(t.divisor);
        const steps = divisionSteps(t);
        expect(steps.filter((s) => s.added)).toHaveLength(extra);
        expect(steps.at(-1)?.remainder).toBe(0);
      }
    }
  });
  it("slumpade extra decimaler avvisar nämnare utan kapacitet", () => {
    expect(() => genDivision(2, 99, 7, 7, 8, false, 0, -1)).toThrow();
    expect(() => genDivision(2, 99, 2, 9, 8, true, 0, -1)).toThrow();
  });
});
