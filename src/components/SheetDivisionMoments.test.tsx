import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { DivisionMomentTask } from "@/lib/division-moments";
import { SheetDivisionMoments } from "./SheetDivisionMoments";

const render = (
  tasks: DivisionMomentTask[],
  moment: number,
  answers = true,
  showPictures = false,
) =>
  renderToStaticMarkup(
    <SheetDivisionMoments
      tasks={tasks}
      moment={moment}
      label="Test"
      answers={answers}
      showPictures={showPictures}
    />,
  );

describe("divisionsmomentens blad", () => {
  it("placerar kvotens svarslinje i nederkant för moment 1–12", () => {
    const tasks: DivisionMomentTask[] = [
      {
        dividend: { kind: "decimal", value: 6, decimals: 0 },
        divisor: { kind: "decimal", value: 2, decimals: 0 },
      },
    ];

    const markup = render(tasks, 1, false);

    expect(markup).toContain("moment-large-task-font");
    expect(markup).toContain('class="fraction-add-answer-line division-quotient-answer-line"');
  });

  it.each([false, true])("placerar 45 uppgifter i tre block (facit: %s)", (answers) => {
    const tasks: DivisionMomentTask[] = Array.from({ length: 45 }, () => ({
      dividend: { kind: "decimal", value: 6, decimals: 0 },
      divisor: { kind: "decimal", value: 2, decimals: 0 },
    }));
    const rows = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17].flatMap((row) => [
      row,
      row,
      row,
    ]);
    const markup = render(tasks, 3, answers);
    expect(
      markup.match(/<section class="fraction-add-task" aria-label="Uppgift \d+"[^>]*>/g),
    ).toEqual(
      rows.map(
        (row, index) =>
          `<section class="fraction-add-task" aria-label="Uppgift ${index + 1}" style="grid-row:${row}">`,
      ),
    );

    const normal = render(tasks.slice(0, 12), 3, answers);
    expect(
      normal.match(/<section class="fraction-add-task" aria-label="Uppgift \d+"[^>]*>/g),
    ).toEqual(
      Array.from(
        { length: 12 },
        (_, index) => `<section class="fraction-add-task" aria-label="Uppgift ${index + 1}">`,
      ),
    );
  });

  it("avrundar periodiska svar efter minst tre decimaler", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 1, decimals: 0 },
      divisor: { kind: "decimal", value: 3, decimals: 0 },
      precision: 2,
      periodic: true,
    };
    const key = render([task], 43);
    expect(key).toContain("0,333… ≈ 0,33");
    expect(render([task], 43, false)).not.toContain("0,333");
  });

  it("visar alla decimaler när svaret är exakt", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 6, decimals: 2 },
      divisor: { kind: "decimal", value: 25, decimals: 0 },
    };
    const key = render([task], 46);
    expect(key).toContain("0,0024");
    expect(key).not.toContain("≈");
  });

  it("visar förlängning av både täljare och nämnare vid decimal division", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 375, decimals: 2 },
      divisor: { kind: "decimal", value: 25, decimals: 3 },
    };
    expect(render([task], 47)).toContain("3750 ÷ 25 = 150");
    expect(render([task], 47, false)).not.toContain("3750 ÷ 25 = 150");
  });

  it("visar invertering, förkortning och korrekt tecken i bråkfacit", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: -75, decimals: 2 },
      divisor: { kind: "fraction", numerator: -3, denominator: 8 },
    };
    const key = render([task], 54);
    expect(key).toContain("Vänd andra talet");
    expect(key).toContain("Förkorta");
    expect(key).toContain("75 och 3 med 3");
    expect(key).toContain("8 och 100 med 4");
    expect(key).toContain("−");
    expect(render([task], 54, false)).not.toContain("Vänd andra talet");
  });

  it("visar kvoten av täljarna när bråken har samma nämnare", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "fraction", numerator: 2, denominator: 5 },
      divisor: { kind: "fraction", numerator: 4, denominator: 5 },
    };
    const sheet = (answers: boolean) =>
      renderToStaticMarkup(
        <SheetDivisionMoments
          tasks={[task]}
          moment={50}
          label="Test"
          answers={answers}
          showPictures={false}
          fractionWorking="common-denominator"
        />,
      );
    expect(sheet(true)).toContain("Samma nämnare: dividera täljarna.");
    expect(sheet(true)).toContain('aria-label="2/4"');
    expect(sheet(true)).toContain('aria-label="1/2"');
    expect(sheet(true)).not.toContain("Vänd andra talet");
    expect(sheet(false)).not.toContain("Samma nämnare: dividera täljarna.");
    expect(render([task], 50)).toContain("Vänd andra talet och multiplicera.");
  });

  it("visar heltalskvoten med direkt division av täljarna", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "fraction", numerator: 4, denominator: 5 },
      divisor: { kind: "fraction", numerator: 2, denominator: 5 },
    };
    const key = renderToStaticMarkup(
      <SheetDivisionMoments
        tasks={[task]}
        moment={50}
        label="Test"
        answers
        showPictures={false}
        fractionWorking="common-denominator"
      />,
    );
    expect(key).toContain('aria-label="4/2"');
    expect(key).toContain("Samma nämnare: dividera täljarna.");
    expect(key).not.toContain("Vänd andra talet");
  });

  it("visar direkt division av täljaren för 5/7 delat med 5", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "fraction", numerator: 5, denominator: 7 },
      divisor: { kind: "decimal", value: 5, decimals: 0 },
    };
    const key = renderToStaticMarkup(
      <SheetDivisionMoments
        tasks={[task]}
        moment={48}
        label="Test"
        answers
        showPictures={false}
        fractionWorking="direct-numerator"
      />,
    );
    expect(key).toContain("Dela täljaren: 5 ÷ 5 = 1.");
    expect(key).toContain('aria-label="1/7"');
    expect(key).not.toContain("Vänd andra talet");
    const reducible: DivisionMomentTask = {
      dividend: { kind: "fraction", numerator: 6, denominator: 8 },
      divisor: { kind: "decimal", value: 3, decimals: 0 },
    };
    const reducedKey = renderToStaticMarkup(
      <SheetDivisionMoments
        tasks={[reducible]}
        moment={48}
        label="Test"
        answers
        showPictures={false}
        fractionWorking="direct-numerator"
      />,
    );
    expect(reducedKey).toContain('aria-label="2/8"');
    expect(reducedKey).toContain('aria-label="1/4"');
  });

  it("skiljer på att dela lika och att gruppera", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 6, decimals: 0 },
      divisor: { kind: "decimal", value: 2, decimals: 0 },
    };
    const partition = render([task], 1, false, true);
    const grouping = render([task], 2, false, true);
    expect(partition).toContain("2 tomma grupper");
    expect(partition).toContain("6 föremål");
    expect(partition).toContain("Fördela 6 föremål i 2 grupper");
    expect(grouping).toContain("Dela 6 föremål i grupper om 2");
    expect(render([task], 2, true, true)).toContain("3 grupper med 2 i varje");
  });
});
