import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SheetOwnSetup } from "./SheetOwnSetup";
import { genSetup } from "@/lib/worksheets";
import { Problem, SheetSetup } from "./SheetSetup";

describe("Problem", () => {
  it("keeps one short row while all other rows share the same grid height", () => {
    const markup = renderToStaticMarkup(
      <Problem
        n={1}
        t={{ digits: [9, 9, 9], m: [9, 9] }}
        answers
        digitMm={5.5}
        showNumber={false}
      />,
    );

    expect(markup.match(/multiplication-carry-digit/g)).toHaveLength(6);
    expect(markup).toMatch(/grid-column:9;grid-row:1/);
    expect(markup).toMatch(/grid-column:10;grid-row:1/);
    expect(markup).toMatch(/grid-column:9;grid-row:3/);
    expect(markup).toMatch(/grid-column:10;grid-row:3/);
    expect(markup).toMatch(
      /grid-column:3 \/ 9;grid-row:3;border-bottom:2px solid var\(--sheet-ink\)/,
    );
    expect(markup).toMatch(
      /grid-column:9 \/ 11;grid-row:3;border-bottom:2px solid var\(--sheet-ink\)/,
    );
    expect(markup).toMatch(
      /class="flex items-center justify-center font-sans tabular-nums text-\[9px\] font-bold text-sheet-answer" style="grid-column:\d+;grid-row:4;height:100%">1<\/div>/,
    );
    expect(markup).not.toMatch(
      /class="flex items-center justify-center font-sans tabular-nums text-\[9px\] font-bold text-sheet-answer" style="grid-column:\d+;grid-row:7/,
    );
    expect(markup).toMatch(/grid-row:7;border-top:2px solid var\(--sheet-ink\)/);
    expect(markup).toMatch(/grid-column:\d+;grid-row:7;height:100%;font-size:5mm/);
    expect(markup).toContain(
      'class="flex items-center justify-center font-sans tabular-nums text-[9px] font-bold text-sheet-answer"',
    );
    expect(markup).toContain(
      "grid-template-rows:minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr) 3mm minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr)",
    );
    expect(markup.match(/border border-sheet-grid/g)).toHaveLength(90);
  });

  it("right-aligns each setup and renders a single 10 by 9 grid", () => {
    const markup = renderToStaticMarkup(
      <SheetSetup
        tasks={[{ digits: [7, 0, 9], m: [2] }]}
        answers={false}
        topDigits={[3, 3]}
        bottomDigits={[1, 1]}
      />,
    );

    expect(markup).toMatch(/grid-column:8;grid-row:2[^>]*>9<\/div>/);
    expect(markup).toContain('class="exercise-twelve-box"');
    expect(markup).not.toContain("multiplication-setup-grid");
    expect(markup.match(/border border-sheet-grid/g)).toHaveLength(90);
  });

  it("renders clean multiplication tasks without work grids on a headerless continuation page", () => {
    const markup = renderToStaticMarkup(
      <SheetSetup
        tasks={Array.from({ length: 6 }, (_, index) => ({
          digits: [index + 1, 2],
          m: [3],
        }))}
        answers={false}
        topDigits={[2, 2]}
        bottomDigits={[1, 1]}
        clean
        showHeader={false}
        startIndex={6}
        scoreTotal={12}
      />,
    );

    expect(markup.match(/class="own-setup-task"/g)).toHaveLength(6);
    expect(markup).not.toContain("Multiplikation</h2>");
    expect(markup).toContain("Uppgift 7");
    expect(markup).toContain("12 × 3");
    expect(markup).toContain("Räkna ut uppgifterna i ditt räknehäfte.");
    expect(markup).not.toContain("exercise-twelve-box");
  });

  it("uses the shared low comma position in multiplication cells", () => {
    const markup = renderToStaticMarkup(
      <Problem
        n={1}
        t={{ digits: [1, 2, 5], m: [2], dt: 1 }}
        answers
        digitMm={5.5}
        showNumber={false}
      />,
    );

    expect(markup.match(/class="worksheet-comma"/g)).toHaveLength(2);
  });

  it("places the ones partial product directly below the short row", () => {
    const markup = renderToStaticMarkup(
      <Problem
        n={1}
        t={{ digits: [3, 4, 5, 6], m: [2, 3] }}
        answers
        digitMm={5.5}
        showNumber={false}
      />,
    );

    expect(markup).toMatch(/grid-column:8;grid-row:5;height:100%;font-size:5mm">8<\/div>/);
    expect(markup).toMatch(/grid-column:7;grid-row:6;height:100%;font-size:5mm">2<\/div>/);
    expect(markup).toMatch(/grid-column:3;grid-row:6;height:100%;font-size:5mm">\+<\/div>/);
    expect(markup).toMatch(/grid-row:7;border-top:2px solid var\(--sheet-ink\)/);
  });

  it("places three partial products above the final product without overlap", () => {
    const markup = renderToStaticMarkup(
      <Problem
        n={1}
        t={{ digits: [3, 4, 7], m: [2, 6, 8] }}
        answers
        digitMm={5.5}
        showNumber={false}
      />,
    );
    expect(markup).toMatch(/grid-column:8;grid-row:5;height:100%;font-size:5mm">6<\/div>/);
    expect(markup).toMatch(/grid-row:8;border-top:2px solid var\(--sheet-ink\)/);
    expect(markup).toMatch(/grid-column:8;grid-row:8;height:100%;font-size:5mm">6<\/div>/);
    expect(markup).not.toMatch(/grid-row:7;border-top:2px solid var\(--sheet-ink\)/);
  });

  it("behåller 12 uppgiftpositioner i standardgrid och 6 i Clean", () => {
    const standardTasks = Array.from({ length: 12 }, (_, index) => ({
      digits: [index + 1, 2],
      m: [3],
    }));
    const standard = renderToStaticMarkup(
      <SheetSetup tasks={standardTasks} answers={false} topDigits={[1, 2]} bottomDigits={[1, 1]} />,
    );
    const clean = renderToStaticMarkup(
      <SheetSetup
        tasks={standardTasks.slice(0, 6)}
        answers={false}
        topDigits={[1, 2]}
        bottomDigits={[1, 1]}
        clean
      />,
    );
    expect(standard.match(/class="own-setup-task"/g)).toHaveLength(12);
    expect(clean).toContain("clean-worksheet");
    expect(clean.match(/class="own-setup-task"/g)).toHaveLength(6);
  });

  it("uses the same full setup grid in the own-setup answer key with either student grid option", () => {
    const tasks = [{ digits: [4, 8, 3], m: [2] }];
    const withStudentGrid = renderToStaticMarkup(<SheetOwnSetup tasks={tasks} answers ownGrid />);
    const withoutStudentGrid = renderToStaticMarkup(
      <SheetOwnSetup tasks={tasks} answers ownGrid={false} />,
    );

    for (const markup of [withStudentGrid, withoutStudentGrid]) {
      expect(markup).not.toContain("own-setup-key");
      expect(markup).toContain("grid-template-columns:repeat(10, minmax(5mm, 1fr))");
      expect(markup).toContain(
        "grid-template-rows:minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr) 3mm minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr) minmax(5mm, 1fr)",
      );
      expect(markup.match(/border border-sheet-grid/g)).toHaveLength(90);
    }
  });
});

describe("Räknestöd", () => {
  const task = genSetup([3, 3], [2, 2], 1)[0]!;
  const render = (answers: boolean, additionLine: boolean) =>
    renderToStaticMarkup(
      <Problem n={1} t={task} answers={answers} digitMm={5.5} additionLine={additionLine} />,
    );

  it("draws the addition line when calculation support is on", () => {
    const markup = render(false, true);
    expect(markup).toContain("data-addition-line");
    expect(markup).toContain(">+</div>");
  });

  it("leaves out the addition line when calculation support is off", () => {
    const markup = render(false, false);
    expect(markup).not.toContain("data-addition-line");
    expect(markup).not.toContain(">+</div>");
  });

  it("keeps the addition line and the plus sign in the answer key", () => {
    const sheet = (answers: boolean) =>
      renderToStaticMarkup(
        <SheetSetup
          tasks={[task]}
          answers={answers}
          topDigits={[3, 3]}
          bottomDigits={[2, 2]}
          support={false}
        />,
      );
    expect(sheet(true)).toContain("data-addition-line");
    expect(sheet(true)).toContain(">+</div>");
    expect(sheet(false)).not.toContain("data-addition-line");
    expect(sheet(false)).not.toContain(">+</div>");
  });
});
