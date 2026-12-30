import { describe, expect, it } from "vitest";
import {
  applyRule,
  blanks,
  formatNumber,
  generateFunctionSuggestions,
  hasAtMostOneDecimal,
  isCorrectLiveGuess,
  makeSheet,
  makeWorksheet,
  parseCustomRules,
  recordLiveTry,
  ruleFormula,
  ruleLabel,
  ROWS_PER_MACHINE,
  STAGES,
  TASK_TYPES,
} from "./funktionsmaskinen";

describe("Funktionsmaskinen", () => {
  it("har ingen egen maskin i sista rutan som förval", () => {
    const sheet = makeWorksheet("4-6", "forward", 1);
    expect(sheet.ownCount).toBe(0);
    expect(sheet.machines).toHaveLength(6);
    const withOwn = makeWorksheet("4-6", "forward", 1, true);
    expect(withOwn.ownCount).toBe(1);
    expect(withOwn.machines).toHaveLength(5);
  });

  it("låter eleverna skapa alla sex egna maskiner utan förutbestämda facitsvar", () => {
    for (const stage of STAGES)
      for (const own of [false, true]) {
        const sheet = makeWorksheet(stage, "own", 42, own, [{ kind: "add", a: 2, b: 0 }], true);
        expect(sheet).toEqual({ machines: [], ownCount: 6 });
      }
  });
  it("godkänner korrekta gissningar och nekar felaktiga svar", () => {
    expect(isCorrectLiveGuess(11, 11)).toBe(true);
    expect(isCorrectLiveGuess(12, 11)).toBe(false);
    expect(isCorrectLiveGuess(-3, -3)).toBe(true);
  });

  it("godkänner exakta svar och avrundning till det värde som visas", () => {
    expect(isCorrectLiveGuess(1 / 3, 1 / 3)).toBe(true);
    expect(isCorrectLiveGuess(0.33, 1 / 3)).toBe(true);
    expect(isCorrectLiveGuess(-0.67, -2 / 3)).toBe(true);
    expect(isCorrectLiveGuess(0.34, 1 / 3)).toBe(false);
    expect(isCorrectLiveGuess(0.3, 0.1 + 0.2)).toBe(true);
  });

  it("visar första resultatet i gissningsläget och döljer följande tills de avslöjas", () => {
    const rule = { kind: "mulAdd", a: 2, b: 3 } as const;
    const first = recordLiveTry([], rule, 4, true);
    expect(first).toEqual([{ input: 4, output: 11, shown: true }]);

    const second = recordLiveTry(first, rule, 5, true);
    expect(second).toEqual([
      { input: 4, output: 11, shown: true },
      { input: 5, output: 13, shown: false },
    ]);

    const next = recordLiveTry(second, rule, 6, false);
    expect(next.map((attempt) => attempt.shown)).toEqual([true, true, true]);
    expect(recordLiveTry([], rule, 1, true)[0]).toEqual({
      input: 1,
      output: 5,
      shown: true,
    });
  });

  it("räknar enligt regeln", () => {
    expect(applyRule({ kind: "mulAdd", a: 2, b: 1 }, 3)).toBe(7);
    expect(applyRule({ kind: "sub", a: 4, b: 0 }, 10)).toBe(6);
    expect(applyRule({ kind: "paren", a: 3, b: -2 }, 5)).toBe(9);
    expect(applyRule({ kind: "square", a: 1, b: -1 }, -4)).toBe(15);
  });

  it("skriver regeln efter stadium", () => {
    expect(ruleLabel({ kind: "mul", a: 2, b: 0 }, "1-3")).toBe("dubbelt");
    expect(ruleLabel({ kind: "div", a: 2, b: 0 }, "1-3")).toBe("hälften");
    expect(ruleLabel({ kind: "mulAdd", a: 5, b: 4 }, "4-6")).toBe("5x+4");
    expect(ruleLabel({ kind: "mulSub", a: 3, b: 2 }, "4-6")).toBe("3x−2");
    expect(ruleFormula({ kind: "mulAdd", a: -1, b: 5 })).toBe("y = −x + 5");
    expect(ruleFormula({ kind: "mulSub", a: 3, b: 2 })).toBe("y = 3x − 2");
    expect(ruleLabel({ kind: "div", a: 4, b: 0 }, "7-9")).toBe("y = x/4");
    expect(ruleLabel({ kind: "divAdd", a: 4, b: 3 }, "4-6")).toBe("x/4+3");
    expect(ruleFormula({ kind: "paren", a: 2, b: -3 })).toBe("y = 2(x − 3)");
  });

  it("ger tillåtna resultat, olika intal och facit som stämmer med regeln på alla stadier", () => {
    for (const stage of STAGES)
      for (let seed = 1; seed <= 300; seed++) {
        const sheet = makeSheet(stage, "mixed", 6, seed);
        expect(sheet.map((m) => m.type).sort()).toEqual([...TASK_TYPES, ...TASK_TYPES].sort());
        for (const m of sheet) {
          expect(m.inputs).toHaveLength(ROWS_PER_MACHINE);
          expect(new Set(m.inputs).size).toBe(ROWS_PER_MACHINE);
          m.inputs.forEach((x, i) => {
            expect(hasAtMostOneDecimal(m.outputs[i]!)).toBe(true);
            expect(m.outputs[i]).toBe(applyRule(m.rule, x));
            if (stage !== "7-9") {
              expect(x).toBeGreaterThanOrEqual(0);
              expect(m.outputs[i]).toBeGreaterThanOrEqual(0);
            }
          });
          if (stage === "1-3") expect(Math.max(...m.inputs, ...m.outputs)).toBeLessThanOrEqual(100);
          if (m.type === "backward") expect(m.rule.kind).not.toBe("square");
        }
      }
  });

  it("håller decimalresultat sällsynta och högst ett per blad på alla stadier", () => {
    for (const stage of STAGES) {
      for (const type of [...TASK_TYPES, "mixed"] as const) {
        let sheetsWithDecimal = 0;
        for (let seed = 1; seed <= 400; seed++) {
          const sheet = makeSheet(stage, type, 6, seed);
          const results = sheet.flatMap((machine) => machine.outputs);
          expect(results.every(hasAtMostOneDecimal)).toBe(true);
          const decimals = results.filter(
            (result) => !Number.isInteger(Math.round(result * 10) / 10),
          );
          expect(decimals.length).toBeLessThanOrEqual(1);
          if (decimals.length > 0) sheetsWithDecimal++;
        }
        expect(sheetsWithDecimal).toBeGreaterThan(40);
        expect(sheetsWithDecimal).toBeLessThan(140);
      }
    }
  });

  it("validerar en decimal utan att förväxla flyttalsavrundning med fler decimaler", () => {
    expect(hasAtMostOneDecimal(0.1 * 3)).toBe(true);
    expect(hasAtMostOneDecimal(-1.2)).toBe(true);
    expect(hasAtMostOneDecimal(1.23)).toBe(false);
    expect(hasAtMostOneDecimal(1 / 3)).toBe(false);
    expect(hasAtMostOneDecimal(1000000000000.125)).toBe(false);
    expect(hasAtMostOneDecimal(Infinity)).toBe(false);
    expect(formatNumber(-0.125)).toBe("−0,125");
  });

  it("genererar enbart sammansatta linjära regler för årskurs 4–6", () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) {
      for (const type of [...TASK_TYPES, "mixed"] as const) {
        const machines = makeSheet("4-6", type, 6, seed);
        for (const machine of machines) {
          expect(["mulAdd", "mulSub"]).toContain(machine.rule.kind);
          expect(machine.rule.a).toBeGreaterThan(1);
          expect(machine.rule.b).toBeGreaterThan(0);
          kinds.add(machine.rule.kind);
        }
      }
    }
    expect(kinds).toEqual(new Set(["mulAdd", "mulSub"]));
    const [custom] = makeSheet("4-6", "rule", 1, 1, [{ kind: "add", a: 2, b: 0 }]);
    expect(custom?.rule).toEqual({ kind: "add", a: 2, b: 0 });
  });

  it("lägger till baklänges-subtraktion i utmaningen för årskurs 4–6", () => {
    const example = { kind: "reverseSub", a: 20, b: 0 } as const;
    expect(applyRule(example, 6)).toBe(14);
    expect(applyRule(example, 25)).toBe(-5);
    expect(ruleLabel(example, "4-6")).toBe("20 − intalet");
    expect(ruleFormula(example)).toBe("y = 20 − x");

    for (const type of [...TASK_TYPES, "mixed"] as const) {
      for (let seed = 1; seed <= 100; seed++) {
        const sheet = makeSheet("4-6", type, 6, seed, [], true);
        const reverse = sheet.filter((machine) => machine.rule.kind === "reverseSub");
        expect(reverse.length).toBeGreaterThan(0);
        for (const machine of reverse) {
          expect(machine.inputs.some((input) => input < machine.rule.a)).toBe(true);
          expect(machine.inputs.some((input) => input > machine.rule.a)).toBe(true);
          machine.inputs.forEach((input, index) => {
            expect(machine.outputs[index]).toBe(applyRule(machine.rule, input));
            expect(hasAtMostOneDecimal(machine.outputs[index]!)).toBe(true);
          });
        }
      }
    }
  });

  it("låter utmaningen vara avgränsad till årskurs 4–6 och bevarar egna regler", () => {
    for (const stage of ["1-3", "7-9"] as const) {
      expect(makeSheet(stage, "mixed", 6, 123, [], true)).toEqual(
        makeSheet(stage, "mixed", 6, 123),
      );
    }
    const custom = [{ kind: "add" as const, a: 2, b: 0 }];
    expect(makeSheet("4-6", "rule", 3, 42, custom, true)).toEqual(
      makeSheet("4-6", "rule", 3, 42, custom),
    );
  });

  it("lämnar rätt rutor tomma för varje uppgiftstyp", () => {
    const [f] = makeSheet("4-6", "forward", 1, 7);
    const [b] = makeSheet("4-6", "backward", 1, 7);
    const [r] = makeSheet("4-6", "rule", 1, 7);
    expect(blanks(f!).every((c) => !c.input && c.output)).toBe(true);
    expect(blanks(b!).every((c) => c.input && !c.output)).toBe(true);
    expect(blanks(r!).map((c) => c.output)).toEqual([false, false, false, true, true]);
  });

  it("samma frö ger samma blad", () => {
    expect(makeSheet("7-9", "mixed", 6, 42)).toEqual(makeSheet("7-9", "mixed", 6, 42));
  });

  it("tolkar egna funktioner och använder dem oavsett stadium", () => {
    const parsed = parseCustomRules("y = 2x + 3\nf(x) = -2x + 1\ny = 3x - 2", true);
    expect(parsed.errors).toEqual([]);
    expect(parsed.rules).toEqual([
      { kind: "mulAdd", a: 2, b: 3 },
      { kind: "mulAdd", a: -2, b: 1 },
      { kind: "mulSub", a: 3, b: 2 },
    ]);

    const machines = makeSheet("1-3", "forward", 3, 5, parsed.rules);
    expect(machines.map((machine) => machine.rule)).toEqual(parsed.rules);
    for (const machine of machines) {
      expect(new Set(machine.inputs).size).toBe(ROWS_PER_MACHINE);
      machine.inputs.forEach((input, index) => {
        expect(machine.outputs[index]).toBe(applyRule(machine.rule, input));
      });
    }
  });

  it("rapporterar egna funktioner som inte stöds", () => {
    const parsed = parseCustomRules("y = 2x + 3\nx/0\nx/2\n2(x + 1)\nz + 4\nx²");
    expect(parsed.rules).toEqual([{ kind: "mulAdd", a: 2, b: 3 }]);
    expect(parsed.errors).toHaveLength(5);
  });

  it("kräver att negativa k-värden aktiveras", () => {
    const formula = "y = -2x + 3";
    expect(parseCustomRules(formula).rules).toEqual([]);
    expect(parseCustomRules(formula).errors).toHaveLength(1);
    expect(parseCustomRules(formula, true)).toEqual({
      rules: [{ kind: "mulAdd", a: -2, b: 3 }],
      errors: [],
    });
    expect(parseCustomRules("y = 3x - 4").errors).toEqual([]);
  });

  it("skapar fem giltiga linjära förslag kopplade till varje stadium", () => {
    for (const stage of STAGES) {
      const suggestions = generateFunctionSuggestions(stage, 123);
      const parsed = parseCustomRules(suggestions.join("\n"));

      expect(suggestions).toHaveLength(5);
      expect(new Set(suggestions).size).toBe(5);
      expect(parsed.errors).toEqual([]);
      expect(parsed.rules).toHaveLength(5);
      if (stage === "1-3") {
        expect(new Set(parsed.rules.map((rule) => rule.kind))).toEqual(
          new Set(["add", "mul", "sub"]),
        );
      }
      if (stage === "4-6") {
        expect(parsed.rules[0]).toEqual({ kind: "mulAdd", a: 3, b: 4 });
      }
      if (stage === "7-9") {
        expect(parsed.rules.slice(0, 3)).toEqual([
          { kind: "mulAdd", a: 8, b: 5 },
          { kind: "mulSub", a: 6, b: 13 },
          { kind: "mulSub", a: 9, b: 7 },
        ]);
      }

      const withNegativeK = generateFunctionSuggestions(stage, 123, true);
      const parsedWithNegativeK = parseCustomRules(withNegativeK.join("\n"), true);
      expect(parsedWithNegativeK.errors).toEqual([]);
      expect(parsedWithNegativeK.rules.some((rule) => rule.a < 0)).toBe(true);
    }
  });
});
