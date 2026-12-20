import { describe, expect, it } from "vitest";
import { addCarries } from "./addsub";
import { digitValue, rowCarries, setupValue } from "./worksheets";
import {
  generateMultiplicationMoment,
  multiplicationResult,
  MULTIPLICATION_GRADES,
  MULTIPLICATION_GROUPS,
  MULTIPLICATION_MOMENTS,
} from "./multiplication-moments";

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

describe("multiplikationens moment", () => {
  it("täcker alla 49 moment och deras årskurser", () => {
    expect(MULTIPLICATION_GRADES).toHaveLength(49);
    expect(
      MULTIPLICATION_GROUPS.flatMap((group) =>
        Array.from({ length: group.last - group.first + 1 }, (_, index) => group.first + index),
      ),
    ).toEqual(MULTIPLICATION_MOMENTS.map((_, index) => index + 1));
  });

  it("tar med alla valda tabeller i momentet lika stora grupper", () => {
    for (const limit of [10, 12] as const) {
      const tasks = generateMultiplicationMoment(1, 12, randomSource(), limit);
      const tables = new Set<number>();
      for (const entry of tasks) {
        if (entry.kind !== "expression") throw new Error("Gruppuppgift saknas");
        const [groups, size] = entry.factors;
        if (groups?.kind !== "decimal" || size?.kind !== "decimal")
          throw new Error("Faktorer saknas");
        expect(entry.groups).toBe(true);
        expect(groups.value).toBeGreaterThanOrEqual(1);
        expect(groups.value).toBeLessThanOrEqual(limit);
        expect(size.value).toBeGreaterThanOrEqual(1);
        expect(size.value).toBeLessThanOrEqual(limit);
        tables.add(groups.value);
      }
      expect([...tables].sort((a, b) => a - b)).toEqual(
        Array.from({ length: limit }, (_, index) => index + 1),
      );
    }
    const defaultTasks = generateMultiplicationMoment(1, 24, randomSource());
    for (const entry of defaultTasks) {
      if (entry.kind !== "expression") throw new Error("Gruppuppgift saknas");
      for (const factor of entry.factors) {
        if (factor.kind !== "decimal") throw new Error("Heltal saknas");
        expect(factor.value).toBeLessThanOrEqual(10);
      }
    }
  });

  it("tillåter 45 uppgifter för tabellmomenten men inte för senare moment", () => {
    for (let moment = 1; moment <= 15; moment++) {
      const tasks = generateMultiplicationMoment(moment, 45, randomSource());
      expect(tasks).toHaveLength(45);
      expect(tasks.every((task) => task.kind === "expression")).toBe(true);
      expect(() => generateMultiplicationMoment(moment, 46, randomSource())).toThrow(RangeError);
    }
    expect(() => generateMultiplicationMoment(16, 45, randomSource())).toThrow(RangeError);
  });

  it("begränsar täljare och nämnare i mellanled och svar för blandad form", () => {
    const random = randomSource();
    for (let round = 0; round < 100; round++) {
      for (const task of generateMultiplicationMoment(45, 12, random)) {
        if (task.kind !== "expression") throw new Error("Uttryck saknas");
        const [first, second] = task.factors;
        if (first?.kind !== "fraction" || second?.kind !== "fraction")
          throw new Error("Bråk saknas");
        if (first.whole === undefined || second.whole === undefined)
          throw new Error("Blandad form saknas");
        const a = first.whole * first.denominator + first.numerator;
        const b = second.whole * second.denominator + second.numerator;
        expect(a * b).toBeLessThanOrEqual(999);
        expect(first.denominator * second.denominator).toBeLessThanOrEqual(100);
        const result = multiplicationResult(task.factors);
        expect(result.n).toBeLessThanOrEqual(999);
        expect(result.d).toBeLessThanOrEqual(100);
      }
    }
    let calls = 0;
    const task = generateMultiplicationMoment(45, 1, () => (calls++ < 6 ? 0.999999 : 0))[0];
    expect(calls).toBe(12);
    if (!task || task.kind !== "expression") throw new Error("Uttryck saknas");
    expect(multiplicationResult(task.factors)).toEqual({ n: 9, d: 4 });
  });

  it.each([1, 3, 11, 12, 24])(
    "blandar förkortningsriktningarna jämnt för %i uppgifter",
    (count) => {
      const random = randomSource();
      for (let round = 0; round < 20; round++) {
        const tasks = generateMultiplicationMoment(44, count, random);
        let firstAcross = 0;
        let secondAcross = 0;
        let bothAcross = 0;
        for (const task of tasks) {
          if (task.kind !== "expression") throw new Error("Uttryck saknas");
          const [first, second] = task.factors;
          if (first?.kind !== "fraction" || second?.kind !== "fraction")
            throw new Error("Bråk saknas");
          expect(gcd(first.numerator, first.denominator)).toBe(1);
          expect(gcd(second.numerator, second.denominator)).toBe(1);
          const firstCanCancel = gcd(first.numerator, second.denominator) > 1;
          const secondCanCancel = gcd(second.numerator, first.denominator) > 1;
          expect(firstCanCancel || secondCanCancel).toBe(true);
          bothAcross += Number(firstCanCancel && secondCanCancel);
          firstAcross += Number(firstCanCancel && !secondCanCancel);
          secondAcross += Number(secondCanCancel && !firstCanCancel);
          const result = multiplicationResult(task.factors);
          expect(result.n * first.denominator * second.denominator).toBe(
            result.d * first.numerator * second.numerator,
          );
        }
        expect(bothAcross).toBe(Math.round(count / 6));
        expect(Math.abs(firstAcross - secondAcross)).toBe((count - bothAcross) % 2);
      }
    },
  );

  it("genererar faktorer och växlingar för alla uppställningsmoment", () => {
    const random = randomSource();
    for (const moment of [
      ...Array.from({ length: 16 }, (_, i) => i + 19),
      ...Array.from({ length: 6 }, (_, i) => i + 36),
    ]) {
      for (const entry of generateMultiplicationMoment(moment, 24, random)) {
        if (entry.kind !== "setup") throw new Error(`Uppställning saknas för ${moment}`);
        const t = entry.task,
          a = digitValue(t.digits),
          b = digitValue(t.m);
        const carries = t.m.flatMap((digit) => rowCarries(t.digits, digit));
        const add = addCarries(t.m.map((digit, i) => a * digit * 10 ** (t.m.length - i - 1)));
        const check = (v: boolean) => expect(v, `${moment}: ${JSON.stringify(t)}`).toBe(true);
        check(setupValue(t) === a * b);
        if (moment === 19 || moment === 23 || moment === 29) check(carries.every((n) => n === 0));
        if (moment === 20) check(carries[0]! > 0 && a * b < 100);
        if (moment === 21) check(a * b >= 100);
        if ([22, 25, 27, 31].includes(moment)) check(carries.filter(Boolean).length >= 2);
        if (moment === 24) check(carries.filter(Boolean).length === 1);
        if (moment === 26 || moment === 34) check(Math.floor(a / 10) % 10 === 0);
        if (moment === 28) check(b % 10 === 0);
        if (moment === 29) check(add.every((n) => n === 0));
        if (moment === 30) check(carries.some(Boolean));
        if (moment === 31) check(add.some(Boolean));
        if (moment === 32) check(t.digits.length === 3 && t.m.length === 2);
        if (moment === 33 || moment === 34) check(t.digits.length === 3 && t.m.length === 3);
        if (moment === 34) check(Math.floor(b / 10) % 10 === 0);
        if (moment === 36) check(t.dt === 1 && t.db === 0);
        if (moment === 37) check(t.dt === 2 && t.db === 0);
        if (moment === 38) check(t.dt === 1 && t.db === 1 && a > 10 && b > 10);
        if (moment === 39) check(a > 10 && b < 10 && t.dt === 1 && t.db === 1);
        if (moment === 40) check(a < 10 && b < 10 && t.dt === 1 && t.db === 1);
        if (moment === 41) check(a < 10 && b < 10 && t.dt === 2 && t.db === 3);
      }
    }
  });

  it("ger exakta produkter för samtliga uttryckstyper och rätt tecken", () => {
    const random = randomSource();
    for (const moment of [
      ...Array.from({ length: 18 }, (_, i) => i + 1),
      35,
      ...Array.from({ length: 8 }, (_, i) => i + 42),
    ]) {
      for (const entry of generateMultiplicationMoment(moment, 24, random)) {
        if (entry.kind !== "expression") throw new Error(`Uttryck saknas för ${moment}`);
        const result = multiplicationResult(entry.factors);
        let numerator = 1,
          denominator = 1;
        for (const factor of entry.factors) {
          if (factor.kind === "decimal") {
            numerator *= factor.value;
            denominator *= 10 ** factor.decimals;
          } else {
            numerator *= factor.numerator + (factor.whole ?? 0) * factor.denominator;
            denominator *= factor.denominator;
          }
        }
        expect(result.n * denominator).toBe(numerator * result.d);
        if (moment === 1) expect(entry.groups).toBe(true);
        const [first, second] = entry.factors;
        const tables: Record<number, number> = {
          2: 1,
          3: 0,
          4: 2,
          5: 10,
          6: 5,
          7: 4,
          8: 3,
          10: 9,
          11: 6,
          12: 8,
          13: 7,
        };
        if (tables[moment] !== undefined) {
          expect(first?.kind === "decimal" && first.value === tables[moment]).toBe(true);
        }
        if (moment === 9) expect(first).toEqual(second);
        if (moment === 15)
          expect(first?.kind === "decimal" && (first.value === 11 || first.value === 12)).toBe(
            true,
          );
        if (moment === 16 || moment === 17 || moment === 18) {
          if (first?.kind !== "decimal" || second?.kind !== "decimal")
            throw new Error("Heltal saknas");
          expect(second.value % (moment === 17 ? 100 : 10)).toBe(0);
          if (moment === 18) expect(first.value % 10).toBe(0);
        }
        if (moment === 35) {
          if (first?.kind !== "decimal" || second?.kind !== "decimal")
            throw new Error("Decimaltal saknas");
          expect(first.decimals).toBe(2);
          expect([10, 100, 1000]).toContain(second.value);
        }
        if (moment === 42)
          expect(first?.kind === "decimal" && second?.kind === "fraction").toBe(true);
        if (moment >= 43 && moment <= 45) {
          if (first?.kind !== "fraction" || second?.kind !== "fraction")
            throw new Error("Bråk saknas");
          if (moment === 44)
            expect(
              gcd(first.numerator, second.denominator) > 1 ||
                gcd(second.numerator, first.denominator) > 1,
            ).toBe(true);
          if (moment === 45) expect(first.whole && second.whole).toBeTruthy();
        }
        if (moment === 46) expect(result.n).toBeLessThan(0);
        if (moment >= 47) expect(result.n).toBeGreaterThan(0);
        if (moment === 48) expect(entry.factors).toHaveLength(3);
      }
    }
    expect(
      multiplicationResult([
        { kind: "decimal", value: -75, decimals: 2 },
        { kind: "fraction", numerator: -2, denominator: 3 },
      ]),
    ).toEqual({ n: 1, d: 2 });
  });
});
