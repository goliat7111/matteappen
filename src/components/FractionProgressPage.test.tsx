import { describe, expect, it } from "vitest";
import { distributeFractionMomentCounts } from "@/lib/fraction-progress";

describe("fördelning av bråkmoment", () => {
  it("fördelar uppgifterna jämnt och behåller exakt totalsumma", () => {
    expect(distributeFractionMomentCounts([1, 2, 3, 4], 12)).toEqual({
      1: 3,
      2: 3,
      3: 3,
      4: 3,
    });
    expect(distributeFractionMomentCounts([1, 2, 3], 24)).toEqual({
      1: 8,
      2: 8,
      3: 8,
    });
  });

  it("kräver minst en uppgift per moment", () => {
    expect(distributeFractionMomentCounts([1, 2], 1)).toEqual({});
  });
});
