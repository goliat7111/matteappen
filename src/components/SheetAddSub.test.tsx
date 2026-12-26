import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AddSubSetup, SheetAddSub } from "./SheetAddSub";

describe("AddSubSetup", () => {
  it("m2 subtraktion använder vanlig uppställning utan signerad svarsruta", () => {
    const markup = renderToStaticMarkup(
      <SheetAddSub
        tasks={[{ op: "sub", terms: [8, 3], decs: [0, 0] }]}
        answers={false}
        ownSetup={false}
      />,
    );
    expect(markup).toContain("addsub-setup");
    expect(markup).not.toContain("signed-answer-box");
  });

  it("keeps addition carries in their original cells and aligns them low within those cells", () => {
    const markup = renderToStaticMarkup(
      <AddSubSetup t={{ op: "add", terms: [48, 57], decs: [0, 0] }} answers />,
    );

    expect(markup).not.toContain("addsub-answer-wrap");
    expect(markup).toMatch(/addsub-cell addsub-small" style="grid-column:3;grid-row:2">1<\/div>/);
    expect(markup).toMatch(/addsub-cell addsub-small" style="grid-column:4;grid-row:2">1<\/div>/);
    expect(markup).toMatch(/addsub-cell is-answer" style="grid-column:5;grid-row:5">5<\/div>/);
  });

  it("uses the shared low comma position in decimal cells", () => {
    const markup = renderToStaticMarkup(
      <AddSubSetup t={{ op: "add", terms: [125, 26], decs: [1, 1] }} answers />,
    );

    expect(markup.match(/class="worksheet-comma"/g)).toHaveLength(3);
  });

  it("uses square filled grid cells in level 5 layouts", () => {
    const markup = renderToStaticMarkup(
      <AddSubSetup
        t={{ op: "add", terms: [45141, 3515, 3890], decs: [2, 1, 1] }}
        answers
        fill={{ cols: 10, rows: 7 }}
      />,
    );

    expect(markup).toContain("grid-template-columns:repeat(10, minmax(0, 1fr))");
    expect(markup).toContain("grid-template-rows:repeat(7, minmax(0, 1fr))");
  });

  it("leaves subtraction borrow markings in their original columns", () => {
    const markup = renderToStaticMarkup(
      <AddSubSetup t={{ op: "sub", terms: [400, 7], decs: [0, 0] }} answers />,
    );

    expect(markup).not.toContain("addsub-answer-wrap");
    expect(markup).toContain("addsub-small");
  });

  it("crosses out borrowed tens that are passed on across zeroes", () => {
    const markup = renderToStaticMarkup(
      <AddSubSetup t={{ op: "sub", terms: [922, 388], decs: [0, 2] }} answers />,
    );

    expect(markup.match(/addsub-cell addsub-small is-borrow-used/g)).toHaveLength(2);
  });

  it("uses a 9 by 8 grid in addition and subtraction setup sheets", () => {
    for (const op of ["add", "sub"] as const) {
      const markup = renderToStaticMarkup(
        <SheetAddSub
          tasks={[{ op, terms: op === "add" ? [24, 37] : [83, 26], decs: [0, 0] }]}
          answers={false}
          ownSetup={false}
        />,
      );

      expect(markup).toContain("grid-template-columns:repeat(10, minmax(0, 1fr))");
      expect(markup).toContain("grid-template-rows:repeat(8, minmax(0, 1fr))");
      expect(markup.match(/class="addsub-cell"/g)).toHaveLength(81);
    }
  });

  it("keeps the 9 by 8 blank grid option limited to addition and subtraction", () => {
    for (const op of ["add", "sub"] as const) {
      const withGrid = renderToStaticMarkup(
        <SheetAddSub
          tasks={[{ op, terms: op === "add" ? [24, 37] : [83, 26], decs: [0, 0] }]}
          answers={false}
          ownSetup
          ownGrid
        />,
      );
      const withoutGrid = renderToStaticMarkup(
        <SheetAddSub
          tasks={[{ op, terms: op === "add" ? [24, 37] : [83, 26], decs: [0, 0] }]}
          answers={false}
          ownSetup
          ownGrid={false}
        />,
      );

      expect(withGrid).toContain("addsub-box--own addsub-box--grid");
      expect(withoutGrid).toContain("addsub-box--own");
      expect(withoutGrid).not.toContain("addsub-box--grid");
    }
  });

  it("uses a 3x4 grid for twelve four-term moment 27 tasks", () => {
    const tasks = Array.from({ length: 12 }, () => ({
      op: "add" as const,
      terms: [12, 34, 56, 78],
      decs: [0, 0, 0, 0],
      progressionLevel: 5,
    }));
    const markup = renderToStaticMarkup(
      <SheetAddSub tasks={tasks} answers={false} ownSetup={false} />,
    );
    expect(markup).toContain("addsub-page--four-terms");
    expect(markup.match(/class="own-setup-task/g)).toHaveLength(12);
  });

  it("splits four-digit four-term tasks 10–12 into two expression rows", () => {
    const tasks = Array.from({ length: 12 }, (_, index) => ({
      op: "add" as const,
      terms: index < 9 ? [123, 234, 345, 456] : [1234, 2345, 3456, 4567],
      decs: [0, 0, 0, 0],
      progressionLevel: 5,
    }));
    const markup = renderToStaticMarkup(
      <SheetAddSub tasks={tasks} answers={false} ownSetup />,
    );
    const fixedSetup = renderToStaticMarkup(
      <SheetAddSub tasks={tasks} answers={false} ownSetup={false} />,
    );
    expect(markup.match(/addsub-expression--four-term-wrap/g)).toHaveLength(3);
    expect(markup.match(/addsub-expression-terms/g)).toHaveLength(3);
    expect(markup.match(/<span>1234 \+ 2345<\/span>/g)).toHaveLength(3);
    expect(markup.match(/<span>3456 \+ 4567<\/span>/g)).toHaveLength(3);
    expect(markup).not.toContain("4567 =");
    expect(fixedSetup).not.toContain("addsub-expression--four-term-wrap");
  });

  it("renders Clean moment 27 from the same tasks as the first and second six-task pages", () => {
    const tasks = Array.from({ length: 12 }, (_, index) => ({
      op: "add" as const,
      terms: index < 3
        ? [1, 2, 3, 4]
        : index < 6
          ? [12, 23, 34, 45]
          : index < 9
            ? [123, 234, 345, 456]
            : [1234, 2345, 3456, 4567],
      decs: [0, 0, 0, 0],
      progressionLevel: 5,
    }));
    const normal = renderToStaticMarkup(
      <SheetAddSub tasks={tasks} answers={false} ownSetup={false} />,
    );
    const cleanFirst = renderToStaticMarkup(
      <SheetAddSub tasks={tasks.slice(0, 6)} answers={false} ownSetup={false} clean />,
    );
    const cleanSecond = renderToStaticMarkup(
      <SheetAddSub tasks={tasks.slice(6)} answers={false} ownSetup={false} clean />,
    );
    expect(normal.match(/aria-label="Uppgift \d+"/g)).toHaveLength(12);
    expect(cleanFirst.match(/aria-label="Uppgift \d+"/g)).toHaveLength(6);
    expect(cleanSecond.match(/aria-label="Uppgift \d+"/g)).toHaveLength(6);
    expect(normal.match(/aria-label="Uppgift 12"/g)).toHaveLength(1);
    expect(cleanSecond).toContain("4567");
  });

  it("uses the two-column layout for progression exercises with three or more terms", () => {
    for (const progressionLevel of [3, 4, 5]) {
      for (const terms of [[12, 34], [12, 34, 56], [12, 34, 56, 78]]) {
        const markup = renderToStaticMarkup(
          <SheetAddSub
            tasks={[{ op: "add", terms, decs: terms.map(() => 0), progressionLevel }]}
            answers={false}
            ownSetup={false}
          />,
        );

        expect(markup.includes("addsub-page--three-terms")).toBe(
          progressionLevel >= 4 && terms.length >= 3,
        );
      }
    }
  });

  it("fortsätter uppgiftsnumreringen på följande blad", () => {
    const tasks = Array.from({ length: 12 }, () => ({
      op: "add" as const,
      terms: [12, 34],
      decs: [0, 0],
      progressionLevel: 1,
    }));
    const secondPage = renderToStaticMarkup(
      <SheetAddSub
        tasks={tasks}
        answers={false}
        ownSetup={false}
        startIndex={12}
        scoreTotal={24}
      />,
    );
    expect(secondPage).toContain("aria-label=\"Uppgift 13\"");
    expect(secondPage).toContain("aria-label=\"Uppgift 24\"");
  });

  it("renders a six-task clean page with the original worksheet header only when requested", () => {
    const tasks = Array.from({ length: 6 }, (_, index) => ({
      op: "add" as const,
      terms: [index + 1, 10],
      decs: [0, 0],
    }));
    const firstPage = renderToStaticMarkup(
      <SheetAddSub tasks={tasks} answers={false} ownSetup={false} clean scoreTotal={12} />,
    );
    const secondPage = renderToStaticMarkup(
      <SheetAddSub
        tasks={tasks.map((task, index) => ({ ...task, terms: [index + 7, 10] }))}
        answers={false}
        ownSetup={false}
        clean
        showHeader={false}
        startIndex={6}
        scoreTotal={12}
      />,
    );

    expect(firstPage.match(/class="own-setup-task"/g)).toHaveLength(6);
    expect(firstPage).toContain("av 12");
    expect(firstPage).toContain("Räkna ut uppgifterna i ditt räknehäfte.");
    expect(secondPage).not.toContain("Addition</h2>");
    expect(secondPage).toContain("Uppgift 7");
    expect(secondPage).toContain("7 + 10");
  });
});
