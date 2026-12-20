import { describe, expect, it } from "vitest";
import { divisionSteps } from "./division";
import {
  divisionMomentResult,
  DIVISION_MOMENTS,
  generateDivisionMoment,
  rationalValue,
} from "./division-moments";

describe("nivåbaserad division", () => {
  it("genererar korrekta divisionsresultat för samtliga moment", () => {
    for (let moment = 1; moment <= DIVISION_MOMENTS.length; moment++) {
      for (const task of generateDivisionMoment(moment, 30)) {
        const a = rationalValue(task.dividend);
        const b = rationalValue(task.divisor);
        const result = divisionMomentResult(task);
        expect(b.n, `moment ${moment}`).not.toBe(0);
        expect(result.n * a.d * b.n, `moment ${moment}`).toBe(a.n * b.d * result.d);
        if (task.setup) {
          const setup = task.setup;
          const dividendScale = 10 ** (setup.dividendDecimals ?? 0);
          const quotientScale = 10 ** (setup.quotientDecimals ?? 0);
          expect(setup.dividend * quotientScale, `uppställning ${moment}`).toBe(
            setup.quotient * setup.divisor * dividendScale +
              setup.remainder * quotientScale * dividendScale,
          );
        }
        if (task.remainder !== undefined) {
          expect(task.remainder).toBeGreaterThan(0);
          expect(task.remainder).toBeLessThan(b.n);
          expect(a.n).toBe(Math.floor(a.n / b.n) * b.n + task.remainder);
        }
      }
    }
  });

  it("skiljer på mellanresternas positioner och nollor i kvoten", () => {
    for (let moment = 17; moment <= 33; moment++) {
      for (const task of generateDivisionMoment(moment, 30)) {
        if (!task.setup) throw new Error("Uppställningen saknas.");
        const { dividend, divisor, quotient, remainder } = task.setup;
        const steps = divisionSteps(task.setup);
        const firstGrouped = Number(String(dividend)[0]) < divisor;
        const carries = steps
          .slice(0, -1)
          .map((s, i) => (i > 0 || !firstGrouped) && s.remainder > 0);
        if ([17, 21, 29].includes(moment)) expect(carries.some(Boolean)).toBe(false);
        if (moment === 18 || moment === 25) expect(firstGrouped).toBe(true);
        if (moment === 19 || moment === 20 || moment === 22) expect(carries[0]).toBe(true);
        if (moment === 23) expect(carries.slice(0, 2)).toEqual([false, true]);
        if (moment === 24) expect(carries.slice(0, 2)).toEqual([true, true]);
        if (moment === 26) expect([steps[1]?.digit, steps[1]?.incoming]).toEqual(["0", 0]);
        if (moment === 27) {
          expect(String(dividend)).not.toContain("0");
          expect(String(quotient)[1]).toBe("0");
        }
        if (moment === 28) expect(quotient % 10).toBe(0);
        if (moment === 30) expect(carries.filter(Boolean).length).toBeGreaterThanOrEqual(2);
        if (moment === 31) {
          expect(String(quotient)).toContain("0");
          expect(carries.some(Boolean)).toBe(true);
        }
        if (moment === 32) expect(String(quotient).match(/0/g)!.length).toBeGreaterThanOrEqual(2);
        expect(remainder > 0).toBe(moment === 20 || moment === 33);
      }
    }
  });

  it("ger periodiska svar och varierad angiven avrundning", () => {
    const periodic = generateDivisionMoment(43, 100);
    for (const task of periodic) {
      let d = divisionMomentResult(task).d;
      while (d % 2 === 0) d /= 2;
      while (d % 5 === 0) d /= 5;
      expect(d).toBeGreaterThan(1);
      expect(task.precision).toBe(2);
    }
    expect(generateDivisionMoment(44, 6).map((task) => task.precision)).toEqual([1, 2, 3, 1, 2, 3]);
  });

  it("håller talområden och taltyper för övriga moment", () => {
    for (let moment = 1; moment <= 54; moment++) {
      for (const task of generateDivisionMoment(moment, 12)) {
        const a = rationalValue(task.dividend);
        const b = rationalValue(task.divisor);
        const result = divisionMomentResult(task);
        if (moment === 3) expect(b.n / b.d).toBe(1);
        if (moment === 4) expect(a.n / a.d).toBe(b.n / b.d);
        if (moment === 5) expect(a.n).toBe(0);
        if (moment === 6) expect(b.n).toBe(2);
        if (moment === 7) expect(b.n).toBe(10);
        if (moment === 8) expect(b.n).toBe(5);
        if (moment === 9) expect([3, 4]).toContain(b.n);
        if (moment === 10) expect([6, 9]).toContain(b.n);
        if (moment === 11) expect([7, 8]).toContain(b.n);
        if (moment === 13) expect(task.remainder).toBeGreaterThan(0);
        if (moment === 14) expect(a.n % 10).toBe(0);
        if (moment === 15) expect(a.n % 100).toBe(0);
        if (moment === 16) {
          expect(a.n % 10).toBe(0);
          expect(b.n).toBeGreaterThanOrEqual(10);
          expect(b.n % 10).toBe(0);
        }
        if (moment >= 34 && moment <= 37) {
          expect(b.n).toBeGreaterThanOrEqual(10);
          expect(b.n).toBeLessThan(100);
          expect(a.n).toBeGreaterThanOrEqual(moment >= 36 ? 1000 : 100);
          expect(task.remainder !== undefined).toBe(moment === 37);
        }
        if (moment === 38) expect([10, 100, 1000]).toContain(b.n);
        if (moment === 39 || moment === 40) expect(a.d).toBe(10);
        if (moment === 40) expect(Math.floor(a.n / a.d) % b.n).not.toBe(0);
        if (moment === 41) expect(result.d).toBe(2);
        if (moment === 42) expect(result.d).toBe(8);
        if (moment === 45) expect(b.n / b.d).toBeLessThan(1);
        if (moment === 46) {
          expect(a.d).toBe(10);
          expect(b.d).toBe(10);
        }
        if (moment === 47) {
          expect(a.d).toBe(100);
          expect(b.d).toBe(1000);
        }
        if (moment === 48) {
          expect(task.dividend.kind).toBe("fraction");
          expect(b.d).toBe(1);
        }
        if (moment === 49) {
          expect(a.d).toBe(1);
          expect(task.divisor.kind).toBe("fraction");
        }
        if (moment === 50 || moment === 51) {
          expect(task.dividend.kind).toBe("fraction");
          expect(task.divisor.kind).toBe("fraction");
        }
        if (
          moment === 51 &&
          task.dividend.kind === "fraction" &&
          task.divisor.kind === "fraction"
        ) {
          expect(task.dividend.whole).toBeGreaterThan(0);
          expect(task.divisor.whole).toBeGreaterThan(0);
        }
        if (moment === 52) {
          expect(a.n).toBeLessThan(0);
          expect(b.n).toBeGreaterThan(0);
        }
        if (moment >= 53) {
          expect(a.n).toBeLessThan(0);
          expect(b.n).toBeLessThan(0);
        }
      }
    }
  });
});
