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

describe("multiplikationens moment", () => {
  it("täcker alla 49 moment och deras årskurser", () => {
    expect(MULTIPLICATION_GRADES).toHaveLength(49);
    expect(
      MULTIPLICATION_GROUPS.flatMap((group) =>
        Array.from({ length: group.last - group.first + 1 }, (_, index) => group.first + index),
      ),
    ).toEqual(MULTIPLICATION_MOMENTS.map((_, index) => index + 1));
  });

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
