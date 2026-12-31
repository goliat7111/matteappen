import { describe, expect, it } from "vitest";
import {
  createMomentWorksheets,
  distributeMomentSelections,
  momentWorksheetLayout,
  type WorksheetOperation,
} from "./moment-worksheets";

describe("arbetsblad med flera moment", () => {
  it("fördelar valda moment och behåller den justerade fördelningen över sidor", () => {
    expect(distributeMomentSelections([1, 2, 4], 12)).toEqual([
      { moment: 1, count: 4 },
      { moment: 2, count: 4 },
      { moment: 4, count: 4 },
    ]);
    const pages = createMomentWorksheets(
      "sub",
      [
        { moment: 1, count: 5 },
        { moment: 2, count: 3 },
      ],
      2,
    );
    expect(pages.map((page) => page.tasks.length)).toEqual([4, 4]);
    expect(pages.flatMap((page) => page.tasks).filter((task) => task.moment === 1)).toHaveLength(5);
    expect(pages.flatMap((page) => page.tasks).filter((task) => task.moment === 2)).toHaveLength(3);
  });

  it.each([
    ["sub", 1, 2],
    ["mul", 2, 3],
    ["mul", 19, 20],
    ["div", 3, 4],
    ["div", 13, 20],
    ["div", 34, "34a"],
    ["div", 41, 42],
    ["div", "50a", "50b"],
    ["div", 1, 2],
    ["div", 13, 34],
    ["div", 34, 41],
    ["div", "48a", 48],
    ["div", 44, 53],
  ] as const)("skapar rätt uppgifter för %s-moment %s och %s", (operation, first, second) => {
    const pages = createMomentWorksheets(
      operation,
      [
        { moment: first, count: 2 },
        { moment: second, count: 3 },
      ],
      1,
    );
    const tasks = pages[0]!.tasks;
    expect(tasks.map((task) => task.moment)).toEqual([first, first, second, second, second]);
    expect(tasks.every((task) => task.operation === operation)).toBe(true);
  });

  it.each([
    ["sub", 1, 36],
    ["mul", 2, 19],
    ["div", 3, 13],
    ["div", 2, 3],
    ["div", 42, 43],
  ] as const)("avvisar oförenliga bladlayouter i %s", (operation, first, second) => {
    expect(() =>
      createMomentWorksheets(
        operation,
        [
          { moment: first, count: 1 },
          { moment: second, count: 1 },
        ],
        1,
      ),
    ).toThrow("olika bladlayouter");
  });

  it("delar bara divisionsmomenten efter bladets fyra former", () => {
    const layouts = Array.from({ length: 54 }, (_, i) => momentWorksheetLayout("div", i + 1));
    expect([1, 3, 13, 43].map((first) => layouts.indexOf(layouts[first - 1]!) + 1)).toEqual([
      1, 3, 13, 43,
    ]);
    expect(new Set(layouts).size).toBe(4);
  });

  it("avvisar ogiltiga antal, sidantal och moment", () => {
    expect(() => createMomentWorksheets("sub", [{ moment: 1, count: 0 }], 1)).toThrow();
    expect(() => createMomentWorksheets("sub", [{ moment: 1, count: 13 }], 1)).toThrow();
    expect(() => createMomentWorksheets("sub", [{ moment: 1, count: 1 }], 2)).toThrow();
    for (const operation of ["sub", "mul", "div"] satisfies WorksheetOperation[]) {
      expect(() => momentWorksheetLayout(operation, -1)).toThrow();
    }
  });
});
