import { describe, expect, it } from "vitest";
import { seededRandom } from "./produktjakten";
import { EXTRA_FRACTION_MOMENTS, makeExtraFractionTask } from "./fraction-understanding-extra";
import {
  fractionUnderstandingPages,
  makeFractionUnderstandingTasks,
} from "./fraction-understanding";

function readFraction(text: string): number {
  const [numerator, denominator] = text.split("/").map(Number);
  return numerator! / denominator!;
}

describe("bråkförståelse B07–B35", () => {
  it("genererar samtliga moment med instruktion och facit för varierande frön", () => {
    for (const { id } of EXTRA_FRACTION_MOMENTS) {
      for (let seed = 0; seed < 100; seed++) {
        const task = makeExtraFractionTask(id, seededRandom(seed));
        expect(task.moment).toBe(id);
        expect(task.question).not.toBe("");
        expect(task.answer).not.toBe("");
        if (task.kind === "bar") {
          expect(task.numerator).toBeGreaterThan(0);
          expect(task.numerator).toBeLessThan(task.denominator);
        }
        if (task.kind === "numberline") {
          expect(task.numerator / task.denominator).toBeGreaterThan(task.start);
          expect(task.numerator / task.denominator).toBeLessThan(task.end);
        }
      }
    }
  });

  it("anger ett respektive fem olika rationella tal mellan de givna gränserna", () => {
    for (const moment of ["B31", "B32"] as const) {
      for (let seed = 0; seed < 100; seed++) {
        const task = makeExtraFractionTask(moment, seededRandom(seed));
        const bounds = task.question.match(/\d+\/\d+/g)!.map(readFraction);
        const answers = task.answer.match(/\d+\/\d+/g)!.map(readFraction);
        expect(answers).toHaveLength(moment === "B31" ? 1 : 5);
        expect(new Set(answers).size).toBe(answers.length);
        for (const answer of answers) {
          expect(answer).toBeGreaterThan(bounds[0]!);
          expect(answer).toBeLessThan(bounds[1]!);
        }
      }
    }
  });

  it("reserverar större uppgiftsrutor och behåller den jämna fördelningen", () => {
    const tasks = makeFractionUnderstandingTasks(["B03", "B13", "B35"], 13, 42);
    expect(fractionUnderstandingPages(tasks).map((page) => page.length)).toEqual([6, 6, 1]);
    expect(
      ["B03", "B13", "B35"]
        .map((moment) => tasks.filter((task) => task.moment === moment).length)
        .sort(),
    ).toEqual([4, 4, 5]);
  });

  it("jämför bråk och referenstal med korrekta tecken", () => {
    for (const moment of ["B10", "B11", "B12", "B23", "B24"] as const) {
      const results = new Set<string>();
      for (let seed = 0; seed < 100; seed++) {
        const task = makeExtraFractionTask(moment, seededRandom(seed));
        const match = task.question.match(/(\d+)\/(\d+) ___ (\d+)(?:\/(\d+))?/)!;
        const left = Number(match[1]) / Number(match[2]);
        const right = Number(match[3]) / Number(match[4] ?? 1);
        expect(task.answer).toBe(left < right ? "<" : left > right ? ">" : "=");
        results.add(task.answer);
      }
      expect(results.has("<")).toBe(true);
      expect(results.has(">")).toBe(true);
    }
  });

  it("konverterar mellan blandad form och bråkform utan att ändra värdet", () => {
    for (const moment of ["B20", "B21"] as const) {
      for (let seed = 0; seed < 100; seed++) {
        const task = makeExtraFractionTask(moment, seededRandom(seed));
        const source = task.question.match(/(\d+)(?: (\d+)\/(\d+)|\/(\d+))/)!;
        const value = source[4]
          ? Number(source[1]) / Number(source[4])
          : Number(source[1]) + Number(source[2]) / Number(source[3]);
        const answer = task.answer.match(/^(\d+)(?: (\d+)\/(\d+)|\/(\d+))$/)!;
        const answerValue = answer[4]
          ? Number(answer[1]) / Number(answer[4])
          : Number(answer[1]) + Number(answer[2]) / Number(answer[3]);
        expect(answerValue).toBeCloseTo(value, 12);
      }
    }
  });
});
