import { describe, expect, it } from "vitest";
import {
  FRACTION_UNDERSTANDING_MOMENTS,
  fractionUnderstandingPages,
  makeFractionUnderstandingTasks,
} from "./fraction-understanding";

describe("bråkförståelse B01–B06", () => {
  it("fördelar valda moment jämnt och behåller exakt antal även över flera sidor", () => {
    const moments = FRACTION_UNDERSTANDING_MOMENTS.slice(0, 6).map(({ id }) => id);
    const tasks = makeFractionUnderstandingTasks(moments, 31, 42);
    const counts = moments.map((moment) => tasks.filter((task) => task.moment === moment).length);
    expect(counts.every((count) => count >= 5 && count <= 6)).toBe(true);
    expect(fractionUnderstandingPages(tasks).map((page) => page.length)).toEqual([12, 12, 7]);
    expect(makeFractionUnderstandingTasks(moments, 31, 42)).toEqual(tasks);
    expect(makeFractionUnderstandingTasks(moments, 31, 43)).not.toEqual(tasks);
  });

  it("visar bara giltiga antal och figurer med minst ett och högst två korrekta svar", () => {
    for (let seed = 0; seed < 100; seed++) {
      const tasks = makeFractionUnderstandingTasks(["B04", "B05", "B06"], 30, seed);
      for (const task of tasks) {
        if (task.moment === "B04") {
          expect(task.figures).toHaveLength(3);
          expect(
            task.figures.filter((figure) => figure.split === 0.5).length,
          ).toBeGreaterThanOrEqual(1);
          expect(task.figures.filter((figure) => figure.split === 0.5).length).toBeLessThanOrEqual(
            2,
          );
        } else if (task.moment === "B05" || task.moment === "B06") {
          expect(task.denominator).toBe(task.moment === "B05" ? 2 : 4);
          expect(task.total % task.denominator).toBe(0);
          expect(task.total / task.denominator).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it("avvisar ogiltiga val i stället för att tappa moment eller uppgifter", () => {
    expect(() => makeFractionUnderstandingTasks([], 12, 1)).toThrow();
    expect(() => makeFractionUnderstandingTasks(["B01", "B01"], 12, 1)).toThrow();
    expect(() => makeFractionUnderstandingTasks(["B01", "B02"], 1, 1)).toThrow();
    expect(() => makeFractionUnderstandingTasks(["B01"], 121, 1)).toThrow();
    expect(() => makeFractionUnderstandingTasks(["B01"], 1.5, 1)).toThrow();
  });
});
