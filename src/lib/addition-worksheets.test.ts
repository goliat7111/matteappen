import { describe, expect, it } from "vitest";
import {
  ADDITION_WORKSHEET_GROUPS,
  additionWorksheetLayout,
  additionWorksheetPageSize,
  additionWorksheetSeries,
  createAdditionWorksheets,
  distributeAdditionMoments,
} from "./addition-worksheets";

describe("additionsblad med flera moment", () => {
  it("skapar grupper av närliggande moment inom samma nivå och layout", () => {
    expect(
      ADDITION_WORKSHEET_GROUPS.filter((group) => group.level === 1).map((g) => g.moments),
    ).toEqual([[1, 2], [3], [4, 5], [6]]);
    for (const group of ADDITION_WORKSHEET_GROUPS) {
      expect(group.moments.length).toBeGreaterThanOrEqual(group.level === 1 ? 1 : 3);
      expect(group.moments.length).toBeLessThanOrEqual(4);
      expect(new Set(group.moments).size).toBe(group.moments.length);
      expect(
        group.moments.every((moment) => additionWorksheetLayout(moment) === group.layout),
      ).toBe(true);
    }
  });

  it("fördelar uppgifter jämnt och ger alla valda moment plats", () => {
    expect(distributeAdditionMoments([1, 2, 3, 4, 5], 12).map((item) => item.count)).toEqual([
      3, 3, 2, 2, 2,
    ]);
    expect(distributeAdditionMoments([1, 2, 4, 5], 24).map((item) => item.count)).toEqual([
      6, 6, 6, 6,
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
      [4, 5],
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

  it("skapar två sidor med jämn fördelning och behåller momentordningen", () => {
    const selections = distributeAdditionMoments([1, 2, 4, 5], 24);
    const pages = createAdditionWorksheets(selections);
    expect(pages.map((page) => page.tasks.length)).toEqual([12, 12]);
    expect(pages.map((page) => page.moments)).toEqual([
      [1, 2],
      [4, 5],
    ]);
    expect(selections.map(({ count }) => count)).toEqual([6, 6, 6, 6]);
  });

  it("behåller manuella antal och visar exakt valt antal sidor även när bladen inte är fulla", () => {
    const pages = createAdditionWorksheets(
      [
        { moment: 1, count: 5 },
        { moment: 2, count: 3 },
      ],
      Math.random,
      2,
    );
    expect(pages.map((page) => page.tasks.length)).toEqual([4, 4]);
    expect(pages.map((page) => page.moments)).toEqual([[1], [1, 2]]);
    expect(() => createAdditionWorksheets([{ moment: 1, count: 13 }], Math.random, 1)).toThrow(
      "måste rymmas",
    );
    expect(() => createAdditionWorksheets([{ moment: 1, count: 1 }], Math.random, 2)).toThrow(
      "måste rymmas",
    );
  });

  it("stöder fler uppgifter än en enskild generatoromgång", () => {
    const pages = createAdditionWorksheets([{ moment: 1, count: 25 }]);
    expect(pages.map((page) => page.tasks.length)).toEqual([12, 12, 1]);
  });

  it("ger tiokamrater ett eget blad med 30 uppgifter", () => {
    expect(additionWorksheetLayout(3)).toBe("ten-friends");
    expect(additionWorksheetPageSize("ten-friends")).toBe(30);
    const pages = createAdditionWorksheets([{ moment: 3, count: 30 }]);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.tasks).toHaveLength(30);
    expect(pages[0]!.tasks.every((task) => task.kind === "setup")).toBe(true);
  });

  it("ger moment 6 ett blad med 30 uppgifter", () => {
    expect(additionWorksheetLayout(6)).toBe("missing-addend");
    expect(additionWorksheetPageSize("missing-addend")).toBe(30);
    expect(additionWorksheetPageSize("setup")).toBe(12);
    const pages = createAdditionWorksheets([{ moment: 6, count: 30 }]);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.tasks).toHaveLength(30);
    const tasks = pages[0]!.tasks.filter((task) => task.kind === "missing-addend");
    expect(tasks).toHaveLength(30);
    expect(tasks.every((task) => task.known + task.answer === 20)).toBe(true);
    expect(tasks.every((task) => task.known >= 1 && task.known <= 19)).toBe(true);
    expect(new Set(tasks.map((task) => `${task.known}:${task.unknownFirst}`)).size).toBe(30);
    expect(new Set(tasks.slice(0, 19).map((task) => task.known)).size).toBe(19);
    expect(tasks.filter((task) => task.unknownFirst)).toHaveLength(15);
    const counts = new Map<number, number>();
    for (const task of tasks) counts.set(task.known, (counts.get(task.known) ?? 0) + 1);
    expect([...counts.values()].sort((a, b) => a - b)).toEqual([
      ...Array(8).fill(1),
      ...Array(11).fill(2),
    ]);
  });

  it("använder åtta uppgifter på blad med tre eller fler termer", () => {
    const pages = createAdditionWorksheets([
      { moment: 25, count: 4 },
      { moment: 33, count: 5 },
    ]);
    expect(pages.map((page) => page.tasks.length)).toEqual([8, 1]);
    expect(
      pages
        .flatMap((page) => page.tasks)
        .every((task) => task.kind === "setup" && task.task.terms.length >= 3),
    ).toBe(true);
  });

  it("avvisar oförenliga layouter och ogiltiga antal", () => {
    expect(() =>
      createAdditionWorksheets([
        { moment: 1, count: 1 },
        { moment: 34, count: 1 },
      ]),
    ).toThrow("olika bladlayouter");
    expect(() => createAdditionWorksheets([{ moment: 1, count: 0 }])).toThrow("positivt heltal");
    expect(() => createAdditionWorksheets([{ moment: 1, count: 1.5 }])).toThrow("positivt heltal");
  });

  it("genererar uppgifter för varje bladlayout", () => {
    for (const [moments, kind] of [
      [[1, 24, 28, 32], "setup"],
      [[25, 26, 27, 33], "setup"],
      [[34, 35, 36, 37, 38, 39], "fraction"],
      [[40, 41, 42, 43, 44], "signed"],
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
