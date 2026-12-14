import { describe, expect, it } from "vitest";
import {
  angleArcPath,
  angleFromPoint,
  makeAngleTargets,
  rayEndpoint,
  scoreAngleDuel,
  targetForRound,
} from "./vinkelduellen";

const vertex = { x: 100, y: 100 };

describe("Vinkelduellens geometri", () => {
  it("mäter spetsiga, räta och trubbiga vinklar i hela grader", () => {
    expect(angleFromPoint(vertex, rayEndpoint(vertex, 100, 65))).toBe(65);
    expect(angleFromPoint(vertex, rayEndpoint(vertex, 100, 90))).toBe(90);
    expect(angleFromPoint(vertex, rayEndpoint(vertex, 100, 135))).toBe(135);
  });

  it("håller ritade vinklar inom 1–179 grader", () => {
    expect(angleFromPoint(vertex, { x: 200, y: 100 })).toBe(1);
    expect(angleFromPoint(vertex, { x: 0, y: 100 })).toBe(179);
    expect(angleFromPoint(vertex, { x: 200, y: 200 })).toBe(1);
  });

  it("ritar en rät vinkelbåge med matematiskt korrekt slutpunkt", () => {
    expect(angleArcPath(vertex, 40, 90)).toBe("M 140 100 A 40 40 0 0 0 100 60");
  });
});

describe("Vinkelduellens poäng", () => {
  it("ger en poäng till spelaren som är närmast målet", () => {
    expect(scoreAngleDuel(65, 63, 72)).toEqual({
      differences: { 1: 2, 2: 7 },
      points: { 1: 1, 2: 0 },
      winners: [1],
    });
    expect(scoreAngleDuel(65, 50, 68).points).toEqual({ 1: 0, 2: 1 });
  });

  it("ger båda en poäng vid lika avstånd", () => {
    expect(scoreAngleDuel(65, 60, 70)).toEqual({
      differences: { 1: 5, 2: 5 },
      points: { 1: 1, 2: 1 },
      winners: [1, 2],
    });
  });

  it("ger en poäng för en exakt träff", () => {
    expect(scoreAngleDuel(90, 90, 80).points).toEqual({ 1: 1, 2: 0 });
  });
});

describe("Vinkelduellens målvinklar", () => {
  it("börjar med spetsiga och räta vinklar", () => {
    const targets = makeAngleTargets(123, "acuteRight", 8);
    expect(targets[1]).toBe(90);
    expect(targets.filter((target) => target === 90)).toHaveLength(4);
    expect(
      targets.filter((target) => target !== 90).every((target) => target >= 15 && target <= 80),
    ).toBe(true);
  });

  it("lägger till trubbiga vinklar på den utökade nivån", () => {
    const targets = makeAngleTargets(123, "withObtuse", 6);
    expect(targets[2]).toBeGreaterThanOrEqual(100);
    expect(targets[2]).toBeLessThanOrEqual(165);
    expect(targets.filter((target) => target > 90)).toHaveLength(2);
  });

  it("ger samma blad och tavelomgång för samma frö", () => {
    expect(makeAngleTargets(456, "withObtuse")).toEqual(makeAngleTargets(456, "withObtuse"));
    expect(targetForRound(456, "withObtuse", 3)).toBe(makeAngleTargets(456, "withObtuse")[2]);
    expect(makeAngleTargets(456, "acuteRight")).not.toEqual(makeAngleTargets(457, "acuteRight"));
  });
});
