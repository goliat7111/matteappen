import { describe, expect, it } from "vitest";
import {
  bottleHints,
  drawWeightedOption,
  drawWeightedOptions,
  randomBottleContents,
} from "./probability-bottle";

describe("bottle hints", () => {
  it("offers the total and the count of each color present", () => {
    expect(
      bottleHints([
        { id: "red", count: 3 },
        { id: "yellow", count: 1 },
        { id: "green", count: 0 },
      ]),
    ).toEqual([
      { kind: "total", count: 4 },
      { kind: "color", id: "red", count: 3 },
      { kind: "color", id: "yellow", count: 1 },
    ]);
  });

  it("rejects empty or invalid contents", () => {
    expect(() => bottleHints([{ id: "red", count: 0 }])).toThrow(RangeError);
    expect(() => bottleHints([{ id: "red", count: -1 }])).toThrow(RangeError);
  });
});

describe("random bottle contents", () => {
  const colors = ["red", "yellow", "green", "purple", "orange"];

  it("supports the smallest and largest random bottles", () => {
    expect(randomBottleContents(colors, () => 0)).toEqual([
      { id: "red", count: 2 },
      { id: "yellow", count: 1 },
    ]);
    const largest = randomBottleContents(colors, () => 0.999);
    expect(largest).toHaveLength(4);
    expect(largest.reduce((sum, color) => sum + color.count, 0)).toBe(12);
  });

  it("uses at least four balls when four colors are selected", () => {
    let first = true;
    const contents = randomBottleContents(colors, () => {
      if (first) {
        first = false;
        return 0.99;
      }
      return 0;
    });
    expect(contents).toHaveLength(4);
    expect(contents.map((color) => color.count)).toEqual([1, 1, 1, 1]);
  });

  it("generates distinct colors with positive counts and 3–12 balls", () => {
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 100; i++) {
      const contents = randomBottleContents(colors, random);
      expect(contents.length).toBeGreaterThanOrEqual(2);
      expect(contents.length).toBeLessThanOrEqual(4);
      expect(new Set(contents.map((color) => color.id)).size).toBe(contents.length);
      expect(contents.every((color) => color.count > 0)).toBe(true);
      const total = contents.reduce((sum, color) => sum + color.count, 0);
      expect(total).toBeGreaterThanOrEqual(3);
      expect(total).toBeLessThanOrEqual(12);
    }
  });
});

describe("weighted probability bottle draws", () => {
  const colors = [
    { id: "red", count: 3 },
    { id: "yellow", count: 1 },
    { id: "blue", count: 0 },
  ];

  it("selects outcomes according to their cumulative ball counts", () => {
    expect(drawWeightedOption(colors, () => 0)).toBe("red");
    expect(drawWeightedOption(colors, () => 0.74)).toBe("red");
    expect(drawWeightedOption(colors, () => 0.75)).toBe("yellow");
    expect(drawWeightedOption(colors, () => 0.99)).toBe("yellow");
  });

  it("generates the requested number of weighted outcomes", () => {
    const draws = [0, 0.75, 0.99];
    let index = 0;
    expect(
      drawWeightedOptions(colors, 3, () => {
        const value = draws[index++];
        if (value === undefined) throw new Error("Unexpected extra draw.");
        return value;
      }),
    ).toEqual(["red", "yellow", "yellow"]);
  });

  it("rejects empty or invalid bottle contents", () => {
    expect(() => drawWeightedOption([{ id: "red", count: 0 }], () => 0)).toThrow(
      "Det måste finnas minst en kula.",
    );
    expect(() => drawWeightedOption([{ id: "red", count: -1 }], () => 0)).toThrow(
      "Antalet måste vara ett heltal som inte är negativt.",
    );
    expect(() => drawWeightedOptions(colors, 0, () => 0)).toThrow(
      "Antalet skakningar måste vara ett heltal större än noll.",
    );
  });
});
