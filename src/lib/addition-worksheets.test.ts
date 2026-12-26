import { describe, expect, it } from "vitest";
import {
  ADDITION_WORKSHEET_GROUPS,
  additionWorksheetLayout,
  additionWorksheetPageSize,
  additionWorksheetSeries,
  createAdditionWorksheets,
  distributeAdditionMoments,
  additionWorksheetLayoutsAreCompatible,
} from "./addition-worksheets";

describe("additionsblad med flera moment", () => {
  it("tillåter valda moment med olika bladlayouter i ett gemensamt 12-uppgiftspaket", () => {
    const pages = createAdditionWorksheets([
      { moment: 1, count: 6 },
      { moment: 34, count: 6 },
    ]);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.tasks).toHaveLength(12);
  });

  it("behandlar uppställningsmoment 1, 2, 25, 26 och 27 som kompatibla", () => {
    expect(additionWorksheetLayoutsAreCompatible("setup", "three-terms")).toBe(true);
    expect(
      createAdditionWorksheets([
        { moment: 1, count: 6 },
        { moment: 25, count: 6 },
      ]),
    ).toHaveLength(1);
  });

  it("skapar grupper av närliggande moment inom samma nivå och layout", () => {
    expect(
      ADDITION_WORKSHEET_GROUPS.filter((group) => group.level === 1).map((g) => g.moments),
    ).toEqual([
      [1, 2],
      [3],
      [4, 5, 6],
    ]);
    for (const group of ADDITION_WORKSHEET_GROUPS) {
      expect(group.moments.length).toBeGreaterThanOrEqual(group.level === 1 ? 1 : 3);
      expect(group.moments.length).toBeLessThanOrEqual(4);
      expect(new Set(group.moments).size).toBe(group.moments.length);
      expect(
        group.moments.every((moment) => additionWorksheetLayout(moment) === group.layout),
      ).toBe(true);
    }
  });

  it("håller markerade moment 7–10 på ett enda tolvuppgiftsblad", () => {
    const selections = distributeAdditionMoments([7, 8, 9, 10], 12).map(({ moment, count }) => ({
      moment,
      count,
    }));
    const pages = createAdditionWorksheets(selections);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.tasks).toHaveLength(12);
  });

  it("fördelar uppgifter jämnt och ger alla valda moment plats", () => {
    expect(distributeAdditionMoments([1, 2, 3, 4, 5], 12).map((item) => item.count)).toEqual([
      3, 3, 2, 2, 2,
    ]);
    expect(
      distributeAdditionMoments(
        Array.from({ length: 13 }, (_, i) => i + 1),
        12,
      ),
    ).toHaveLength(13);
    expect(
      distributeAdditionMoments(
        Array.from({ length: 13 }, (_, i) => i + 1),
        12,
      ).reduce((sum, item) => sum + item.count, 0),
    ).toBe(24);
  });

  it("bygger en serie från det valda bladet till slutet av samma nivå", () => {
    expect(additionWorksheetSeries(0).map((group) => group.moments)).toEqual([
      [1, 2],
      [4, 5, 6],
    ]);
    expect(additionWorksheetSeries(1).map((group) => group.moments)).toEqual([[3]]);
    const threeTerms = ADDITION_WORKSHEET_GROUPS.findIndex(
      (group) => group.layout === "three-terms",
    );
    expect(additionWorksheetSeries(threeTerms).map((group) => group.moments)).toEqual([
      [25, 26],
      [26, 27],
    ]);
    expect(() => additionWorksheetSeries(-1)).toThrow("Okänd momentgrupp");
  });

  it("behåller ordning och lägger överflödiga uppgifter på nästa blad", () => {
    const pages = createAdditionWorksheets([
      { moment: 1, count: 7 },
      { moment: 2, count: 8 },
    ]);
    expect(pages.map((page) => page.tasks.length)).toEqual([12, 3]);
    expect(pages.map((page) => page.moments)).toEqual([[1, 2], [2]]);
    expect(pages.every((page) => page.tasks.every((task) => task.kind === "setup"))).toBe(true);
  });

  it("stöder fler uppgifter än en enskild generatoromgång", () => {
    const pages = createAdditionWorksheets([{ moment: 1, count: 25 }]);
    expect(pages.map((page) => page.tasks.length)).toEqual([12, 12, 1]);
  });

  it("ger moment 27 ett 12-uppgiftspaket utan att dela upp kategorierna", () => {
    expect(additionWorksheetPageSize("three-terms", [27])).toBe(12);
    const pages = createAdditionWorksheets([{ moment: 27, count: 12 }]);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.tasks).toHaveLength(12);
  });

  it("ger tiokamrater ett eget blad med 36 uppgifter", () => {
    expect(additionWorksheetLayout(3)).toBe("ten-friends");
    expect(additionWorksheetPageSize("ten-friends")).toBe(36);
    const pages = createAdditionWorksheets([{ moment: 3, count: 36 }]);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.tasks).toHaveLength(36);
    expect(pages[0]!.tasks.every((task) => task.kind === "setup")).toBe(true);
  });

  it("använder åtta uppgifter på blad med tre eller fler termer", () => {
    const pages = createAdditionWorksheets([
      { moment: 25, count: 4 },
      { moment: 32, count: 5 },
    ]);
    expect(pages.map((page) => page.tasks.length)).toEqual([8, 1]);
    expect(
      pages
        .flatMap((page) => page.tasks)
        .every((task) => task.kind === "setup" && task.task.terms.length >= 3),
    ).toBe(true);
  });

  it("avvisar oförenliga layouter och ogiltiga antal", () => {
    expect(() => createAdditionWorksheets([{ moment: 1, count: 0 }])).toThrow("positivt heltal");
    expect(() => createAdditionWorksheets([{ moment: 1, count: 1.5 }])).toThrow("positivt heltal");
  });

  it("genererar uppgifter för varje bladlayout", () => {
    for (const [moments, kind] of [
      [[1, 24, 28, 32], "setup"],
      [[25, 26, 27, 32], "setup"],
      [[33, 34, 35, 36, 37, 38], "fraction"],
      [[39, 40, 41, 42, 43], "signed"],
    ] as const) {
      const pages = createAdditionWorksheets(moments.map((moment) => ({ moment, count: 1 })));
      expect(pages.flatMap((page) => page.tasks).map((task) => task.kind)).toEqual(
        moments.map(() => kind),
      );
    }
  });

  it("kan skapa alla förprogrammerade momentgrupper", () => {
    for (const group of ADDITION_WORKSHEET_GROUPS) {
      const count = additionWorksheetPageSize(group.layout);
      const distribution = distributeAdditionMoments(group.moments, count);
      if (count === 12)
        expect(distribution.map((item) => item.count)).toEqual(
          group.moments.map(() => count / group.moments.length),
        );
      const pages = createAdditionWorksheets(distribution);
      expect(pages).toHaveLength(1);
      expect(pages[0]!.moments).toEqual(group.moments);
      expect(pages[0]!.tasks).toHaveLength(count);
    }
  });

  it("ger varje blad med tolv uppgifter i en serie tre eller fyra olika moment", () => {
    for (const [index, group] of ADDITION_WORKSHEET_GROUPS.entries()) {
      if (group.level === 1 || group.layout === "three-terms") continue;
      for (const page of additionWorksheetSeries(index)) {
        expect(page.moments.length).toBeGreaterThanOrEqual(3);
        expect(page.moments.length).toBeLessThanOrEqual(4);
        expect(new Set(page.moments).size).toBe(page.moments.length);
      }
    }
  });
});
