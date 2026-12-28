import { describe, expect, it } from "vitest";
import { hasRegroup, maxDec, scaledTerms, subBorrows } from "./addsub";
import { termValue } from "./fraction-addition";
import { subtractFractionTerms } from "./fraction-subtraction";
import {
  SUBTRACTION_GRADES,
  SUBTRACTION_GROUPS,
  SUBTRACTION_MENTAL_MATH_MOMENTS,
  SUBTRACTION_MOMENTS,
  generateSubtractionMoment,
  supportsSubtractionMentalMath,
} from "./subtraction-moments";

function randomSource() {
  let state = 314159;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

describe("subtraktionens moment", () => {
  it("täcker samtliga moment med årskurs och huvudnivå", () => {
    expect(SUBTRACTION_GRADES).toHaveLength(48);
    expect(
      SUBTRACTION_GROUPS.flatMap((g) =>
        Array.from({ length: g.last - g.first + 1 }, (_, i) => g.first + i),
      ),
    ).toEqual(SUBTRACTION_MOMENTS.map((_, i) => i + 1));
  });

  it("tillåter 30 huvudräkningsuppgifter endast för de angivna momenten", () => {
    const allowed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 20, 36, 37];
    expect(SUBTRACTION_MENTAL_MATH_MOMENTS).toEqual(allowed);
    for (let moment = 1; moment <= 48; moment++) {
      expect(supportsSubtractionMentalMath(moment)).toBe(allowed.includes(moment));
      if (allowed.includes(moment)) {
        expect(generateSubtractionMoment(moment, 30, randomSource())).toHaveLength(30);
      } else {
        expect(() => generateSubtractionMoment(moment, 30, randomSource())).toThrow(RangeError);
      }
    }
  });

  it("genererar korrekta talområden och växlingar", () => {
    const random = randomSource();
    for (let moment = 1; moment <= 35; moment++) {
      if (moment === 29) continue;
      for (const entry of generateSubtractionMoment(moment, 24, random)) {
        if (entry.kind !== "setup") throw new Error("Uppställning saknas");
        const t = entry.task;
        const [a, b] = t.terms as [number, number];
        const [x, y] = scaledTerms(t) as [number, number];
        const borrow = subBorrows(x, y).map((v) => v.received);
        const check = (v: boolean) =>
          expect(v, `moment ${moment}: ${JSON.stringify(t)}`).toBe(true);
        check(x >= y && t.op === "sub");
        if (moment === 1) check(a <= 5 && b <= 5);
        if (moment === 2) check(a <= 10 && b <= 10 && !hasRegroup(t));
        if (moment === 3) check(a === 10);
        if (moment === 4) check(a <= 20 && !hasRegroup(t));
        if (moment === 5) check(a - b === 10);
        if (moment === 6) check(a <= 20 && a - b < 10 && hasRegroup(t));
        if (moment === 7) check(a % 10 === 0 && b % 10 === 0 && a <= 100);
        if (moment === 8) check(a >= 10 && b < 10 && !hasRegroup(t));
        if (moment === 9) check(a >= 10 && b < 10 && hasRegroup(t));
        if (moment === 10) check(a >= 10 && b >= 10 && !hasRegroup(t));
        if (moment === 11) check(!!borrow[0] && !borrow[1]);
        if (moment === 12) check(a % 10 === 0 && hasRegroup(t));
        if (moment === 13) check(a > 100 && a - b < 100);
        if (moment === 14) check(a % 100 === 0 && b % 100 === 0);
        if (moment === 15 || moment === 22 || moment === 30) check(!hasRegroup(t));
        if (moment === 16) check(!!borrow[0] && !borrow[1]);
        if (moment === 17) check(!borrow[0] && !!borrow[1]);
        if (moment === 18 || moment === 20) check(!!borrow[0] && !!borrow[1]);
        if (moment === 19) check(a % 10 === 0 && hasRegroup(t));
        if (moment === 20) check(Math.floor(a / 10) % 10 === 0);
        if (moment === 21) check(a % 100 === 0);
        if (moment === 23) check(!!borrow[0] && !borrow[1] && !!borrow[2]);
        if (moment === 24 || moment === 25) check(!!borrow[0] && !!borrow[1] && !!borrow[2]);
        if (moment === 25) check(Math.floor(a / 10) % 100 === 0);
        if (moment === 26) check(a % 1000 === 0);
        if (moment === 27) check(Math.floor(a / 10) % 10 === 0 && Math.floor(a / 1000) % 10 === 0);
        if (moment === 28) check(borrow.filter(Boolean).length >= 3);
        if (moment === 31 || moment === 32) check(!!borrow[0]);
        if (moment === 33) check(t.decs.join(",") === "1,2");
        if (moment === 34) check(t.decs.join(",") === "0,2");
        if (moment === 35)
          check(
            maxDec(t) === 3 && Math.floor(a / 10) % 100 === 0 && borrow.slice(0, 3).every(Boolean),
          );
      }
    }
  });

  it("genererar exakta positiva bråkdifferenser med rätt relationer", () => {
    const random = randomSource();
    for (let moment = 36; moment <= 42; moment++) {
      for (const entry of generateSubtractionMoment(moment, 24, random)) {
        if (entry.kind !== "fraction") throw new Error("Bråk saknas");
        const [a, b] = entry.task.terms;
        if (!a || !b) throw new Error("Term saknas");
        const x = termValue(a),
          y = termValue(b),
          result = subtractFractionTerms([a, b]);
        expect(result.n * x.d * y.d).toBe((x.n * y.d - y.n * x.d) * result.d);
        expect(result.n).toBeGreaterThan(0);
        if (moment === 36) expect(a.d).toBe(b.d);
        if (moment === 37) expect(a.kind).toBe("whole");
        if (moment === 38) expect(Math.max(a.d, b.d) % Math.min(a.d, b.d)).toBe(0);
        if (moment >= 40) {
          expect(a.kind).toBe("mixed");
          expect(b.kind).toBe("mixed");
          expect(a.n * b.d < b.n * a.d).toBe(moment !== 40);
        }
      }
    }
  });

  it("behåller ordning och tecken i upprepad subtraktion och negativa tal", () => {
    const random = randomSource();
    for (const moment of [29, 43, 44, 45, 46, 47, 48]) {
      for (const entry of generateSubtractionMoment(moment, 24, random)) {
        if (entry.kind !== "signed") throw new Error("Tecknade termer saknas");
        const values = entry.terms.map((t) => (t.kind === "decimal" ? t.value : t.numerator));
        if (moment === 29) expect(values[0]! - values[1]! - values[2]!).toBeGreaterThanOrEqual(0);
        if (moment === 43) expect(values[0]!).toBeLessThan(values[1]!);
        if (moment === 44) expect(values[0]! < 0 && values[1]! > 0).toBe(true);
        if (moment >= 45) expect(values[1]!).toBeLessThan(0);
      }
    }
  });
});
