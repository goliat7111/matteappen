import { describe, expect, it } from "vitest";
import { compareGameNames } from "./game-sort";

describe("Spelens bokstavsordning", () => {
  it("placerar spel som börjar med siffror före bokstäver", () => {
    expect(["Algebra", "21-spelet", "3-spelet"].sort(compareGameNames))
      .toEqual(["3-spelet", "21-spelet", "Algebra"]);
  });

  it("använder svensk bokstavsordning A–Ö", () => {
    expect(["Övning", "Ämnen", "Zebra", "Algebra", "Åtta", "Bråk"].sort(compareGameNames))
      .toEqual(["Algebra", "Bråk", "Zebra", "Åtta", "Ämnen", "Övning"]);
  });
});