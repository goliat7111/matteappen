import { describe, expect, it } from "vitest";
import {
  additionProgressionProfiles,
  generateAdditionProgression,
  type AdditionLevel,
} from "./addition-progression";
import { addSubResult, hasRegroup } from "./addsub";
import { maxDec } from "./addsub";

describe("additionsprogression med fem nivåer", () => {
  it("definierar nivåerna 1–5 i stigande komplexitet", () => {
    expect(additionProgressionProfiles.map((profile) => profile.level)).toEqual([1, 2, 3, 4, 5]);
  });

  it("genererar giltiga additionsuppgifter för samtliga nivåer", () => {
    for (const level of [1, 2, 3, 4, 5] as AdditionLevel[]) {
      let tasks: ReturnType<typeof generateAdditionProgression>;
      try {
        tasks = generateAdditionProgression(level, 24);
      } catch (error) {
        throw new Error(`Nivå ${level}: ${error instanceof Error ? error.message : String(error)}`);
      }
      expect(tasks).toHaveLength(24);
      for (const task of tasks) {
        expect(task.op).toBe("add");
        expect(task.terms.length).toBe(level >= 4 ? 3 : 2);
        expect(Number.isFinite(addSubResult(task))).toBe(true);
        expect(task.terms.every((term) => Number.isFinite(term))).toBe(true);
      }
    }
  });

  it("nivå 1 innehåller ingen växling", () => {
    const tasks = generateAdditionProgression(1, 40);
    expect(tasks.every((task) => !hasRegroup(task))).toBe(true);
  });

  it("nivå 5 håller termerna inom ett begränsat tresiffrigt heltalsområde", () => {
    const tasks = generateAdditionProgression(5, 40);
    for (const task of tasks) {
      const sum = addSubResult(task) / 10 ** maxDec(task);
      expect(sum).toBeLessThanOrEqual(10000);
      for (let i = 0; i < task.terms.length; i++) {
        const value = task.terms[i]! / 10 ** task.decs[i]!;
        expect(value).toBeGreaterThanOrEqual(100);
        expect(value).toBeLessThan(1000);
      }
    }
  });

  it("nivå 3 kan inkludera decimaler och nivå 4–5 kan generera två eller tre termer", () => {
    const levelThree = generateAdditionProgression(3, 24);
    expect(levelThree.some((task) => task.decs.some((decimals) => decimals === 1))).toBe(true);

    for (const level of [4, 5] as AdditionLevel[]) {
      for (const termCount of [2, 3] as const) {
        const tasks = generateAdditionProgression(level, 24, termCount);
        expect(tasks.every((task) => task.terms.length === termCount)).toBe(true);
      }
    }
  });

  it("nivå 3 kan väljas utan decimaler och nivå 4–5 kan få valt decimalantal", () => {
    const whole = generateAdditionProgression(3, 24, 2, "whole");
    expect(whole.every((task) => task.decs.every((decimals) => decimals === 0))).toBe(true);

    for (const decimals of [1, 2, 3] as const) {
      const tasks = generateAdditionProgression(4, 24, 2, "decimal", decimals);
      for (const task of tasks) {
        expect(task.decs, `decimaler ${decimals}: ${JSON.stringify(task)}`).toEqual([decimals, decimals]);
      }
    }
  });

  it("nivå 5 begränsar uppgiftens tal till max tre heltalsiffror", () => {
    for (const decimals of [1, 2, 3] as const) {
      const tasks = generateAdditionProgression(5, 24, 3, "decimal", decimals);
      for (const task of tasks) {
        for (let i = 0; i < task.terms.length; i++) {
          const whole = Math.floor(task.terms[i]! / 10 ** task.decs[i]!);
          expect(whole).toBeGreaterThanOrEqual(100);
          expect(whole).toBeLessThanOrEqual(999);
        }
      }
    }
  });
});
