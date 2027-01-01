import { describe, expect, it } from "vitest";
import { divisionSteps } from "./division";
import {
  divisionMomentResult,
  DIVISION_MOMENT_34A,
  DIVISION_MOMENT_48A,
  DIVISION_MOMENT_50A,
  DIVISION_MOMENT_50B,
  DIVISION_MOMENT_50C,
  DIVISION_MOMENTS,
  generateDivisionMoment,
  rationalValue,
} from "./division-moments";

describe("nivåbaserad division", () => {
  it("skiljer fyra svårighetsgrader för bråkdivision i moment 50", () => {
    for (const random of [() => 0, () => 0.5, () => 0.999999, Math.random]) {
      for (const moment of [
        DIVISION_MOMENT_50A,
        DIVISION_MOMENT_50B,
        DIVISION_MOMENT_50C,
        50,
      ] as const) {
        for (const task of generateDivisionMoment(moment, 100, random)) {
          expect(task.dividend.kind).toBe("fraction");
          expect(task.divisor.kind).toBe("fraction");
          const a = rationalValue(task.dividend);
          const b = rationalValue(task.divisor);
          expect(a.n).toBeGreaterThan(0);
          expect(a.n).toBeLessThan(a.d);
          expect(b.n).toBeGreaterThan(0);
          expect(b.n).toBeLessThan(b.d);
          expect(a.d === b.d).toBe(
            moment === DIVISION_MOMENT_50A || moment === DIVISION_MOMENT_50B,
          );
          const result = divisionMomentResult(task);
          expect(result.n * a.d * b.n).toBe(a.n * b.d * result.d);
          if (moment === DIVISION_MOMENT_50A) expect(result.d).toBe(1);
          if (moment === DIVISION_MOMENT_50B) expect(result.d).toBeGreaterThan(1);
          const simple =
            a.n <= 4 &&
            b.n <= 4 &&
            (a.n % b.n === 0 || b.n % a.n === 0) &&
            (a.d % b.d === 0 || b.d % a.d === 0) &&
            result.d === 1 &&
            result.n <= 5;
          if (moment === DIVISION_MOMENT_50C) {
            expect(result.n).toBeGreaterThanOrEqual(1);
            expect(simple).toBe(true);
          }
          if (moment === 50) expect(simple).toBe(false);
        }
      }
    }
    const quotients = new Set(
      Array.from(
        { length: 1000 },
        (_, i) =>
          divisionMomentResult(
            generateDivisionMoment(DIVISION_MOMENT_50C, 1, () => (i + 0.5) / 1000)[0]!,
          ).n,
      ),
    );
    expect([...quotients].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  it("delar moment 48 efter om täljaren kan divideras direkt med heltalet", () => {
    for (const random of [() => 0, () => 0.5, () => 0.999999, Math.random]) {
      for (const moment of [DIVISION_MOMENT_48A, 48] as const) {
        for (const task of generateDivisionMoment(moment, 100, random)) {
          expect(task.dividend.kind).toBe("fraction");
          const a = rationalValue(task.dividend);
          const b = rationalValue(task.divisor);
          expect(a.n).toBeGreaterThan(0);
          expect(a.n).toBeLessThan(a.d);
          expect(b.d).toBe(1);
          expect(b.n).toBeGreaterThan(1);
          expect(a.n % b.n === 0).toBe(moment === DIVISION_MOMENT_48A);
          const result = divisionMomentResult(task);
          expect(result.n * a.d * b.n).toBe(a.n * result.d);
        }
      }
    }

    const from = (values: number[]) => {
      let index = 0;
      return () => values[index++ % values.length]!;
    };
    const a = generateDivisionMoment(DIVISION_MOMENT_48A, 1, from([0.6, 0.25, 0]))[0]!;
    const b = generateDivisionMoment(48, 1, from([0.375, 0.4, 0.67]))[0]!;
    expect([rationalValue(a.dividend), rationalValue(a.divisor)]).toEqual([
      { n: 5, d: 7 },
      { n: 5, d: 1 },
    ]);
    expect(divisionMomentResult(a)).toEqual({ n: 1, d: 7 });
    expect([rationalValue(b.dividend), rationalValue(b.divisor)]).toEqual([
      { n: 3, d: 5 },
      { n: 4, d: 1 },
    ]);
    expect(divisionMomentResult(b)).toEqual({ n: 3, d: 20 });
  });

  it("skiljer moment 34 a med ensiffrig nämnare från 34 b med tvåsiffrig nämnare", () => {
    for (const random of [() => 0, () => 0.5, () => 0.999999]) {
      for (const [moment, minDivisor, maxDivisor] of [
        [DIVISION_MOMENT_34A, 2, 9],
        [34, 10, 99],
      ] as const) {
        const tasks = generateDivisionMoment(moment, 12, random);
        for (const { setup } of tasks) {
          expect(setup).toBeDefined();
          if (!setup) throw new Error("Uppställningen saknas.");
          expect(setup.dividend).toBeGreaterThanOrEqual(100);
          expect(setup.dividend).toBeLessThan(1000);
          expect(setup.divisor).toBeGreaterThanOrEqual(minDivisor);
          expect(setup.divisor).toBeLessThanOrEqual(maxDivisor);
          expect(setup.remainder).toBe(0);
          expect(setup.dividend).toBe(setup.divisor * setup.quotient);
        }
      }
    }
  });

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

  it("fördelar 2 till 5 siffror jämnt i moment 38", () => {
    const tasks = generateDivisionMoment(38, 12);
    const digitCounts = tasks.map((task) => {
      if (task.dividend.kind !== "decimal") throw new Error("Moment 38 ska använda heltal.");
      return String(Math.abs(task.dividend.value)).length;
    });

    expect(digitCounts).toEqual([2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5]);
    for (let start = 0; start < tasks.length; start += 3) {
      const row = tasks
        .slice(start, start + 3)
        .map((task) => (task.divisor.kind === "decimal" ? task.divisor.value : 0))
        .sort((a, b) => a - b);
      expect(row).toEqual([10, 100, 1000]);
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
        if (moment === 38) {
          expect([10, 100, 1000]).toContain(b.n);
          expect(task.setup?.decimalShiftPlaces).toBe(Math.log10(b.n));
        }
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
