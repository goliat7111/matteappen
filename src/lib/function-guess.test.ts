import { describe, expect, it } from "vitest";
import { checkFunctionGuess } from "./function-guess";
import { ruleFormula, type Rule } from "./funktionsmaskinen";

describe("Kontroll av funktionsgissning", () => {
  it("godkänner maskinens formel för alla regeltyper", () => {
    const kinds: Rule["kind"][] = [
      "add",
      "sub",
      "reverseSub",
      "mul",
      "div",
      "mulAdd",
      "mulSub",
      "paren",
      "divAdd",
      "square",
    ];
    for (const kind of kinds)
      for (const a of [2, 3, -2])
        for (const b of [0, 3, -4]) {
          const rule = { kind, a, b };
          expect(checkFunctionGuess(ruleFormula(rule), rule)).toBe("correct");
        }
  });
  it("godkänner likvärdiga uttryck med parenteser och valfri vänsterled", () => {
    const rule = { kind: "mulAdd", a: 2, b: 4 } as const;
    for (const text of ["2(x + 2)", "y = 4 + x*2", "f(x)=2·x+4", "(4x+8)/2"]) {
      expect(checkFunctionGuess(text, rule)).toBe("correct");
    }
  });
  it("godkänner division, decimalkomma och kvadrater", () => {
    expect(checkFunctionGuess("0,5x", { kind: "div", a: 2, b: 0 })).toBe("correct");
    expect(checkFunctionGuess("x*x+3", { kind: "square", a: 1, b: 3 })).toBe("correct");
    expect(checkFunctionGuess("(x+1)²-2x", { kind: "square", a: 1, b: 1 })).toBe("correct");
  });
  it("nekar fel funktion även när den stämmer för ett provat intal", () => {
    expect(checkFunctionGuess("3x+2", { kind: "mulAdd", a: 2, b: 4 })).toBe("incorrect");
    expect(checkFunctionGuess("-x²", { kind: "square", a: 1, b: 0 })).toBe("incorrect");
  });
  it("ger begriplig felstatus för tomma, ofullständiga och otillåtna uttryck", () => {
    for (const text of [
      "",
      "2x+",
      "(x+2",
      "x/0",
      "x/x",
      "x³",
      "x^3",
      "y=x=2",
      "alert(1)",
      "x".repeat(201),
    ]) {
      expect(checkFunctionGuess(text, { kind: "mul", a: 2, b: 0 })).toBe("invalid");
    }
  });
});
