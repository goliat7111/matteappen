import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { genDivisionProgression } from "../lib/division-complexity";
import { SheetDivision } from "./SheetDivision";

describe("Progressionsserie på arbetsblad", () => {
  it("renders clean continuation pages without repeating the header", () => {
    const markup = renderToStaticMarkup(
      <SheetDivision
        tasks={Array.from({ length: 6 }, (_, index) => ({
          dividend: index + 26,
          divisor: 2,
          quotient: (index + 26) / 2,
          remainder: 0,
        }))}
        answers={false}
        ownSetup
        clean
        showHeader={false}
        startIndex={6}
        scoreTotal={12}
      />,
    );

    expect(markup.match(/class="own-setup-task"/g)).toHaveLength(6);
    expect(markup).not.toContain("Division</h2>");
    expect(markup).toContain("Uppgift 7");
    expect(markup).toContain("26 / 2");
    expect(markup).not.toContain("exercise-twelve-box");
  });

  it("uses the shared low comma position in division cells", () => {
    const markup = renderToStaticMarkup(
      <SheetDivision
        tasks={[
          {
            dividend: 125,
            divisor: 5,
            quotient: 25,
            remainder: 0,
            dividendDecimals: 1,
            quotientDecimals: 1,
          },
        ]}
        answers
        ownSetup={false}
      />,
    );

    expect(markup.match(/class="worksheet-comma"/g)).toHaveLength(1);
  });

  it("visar positionsflytt med pilar i stället för kort division", () => {
    const tasks = [10, 100, 1000].map((divisor) => ({
      dividend: 456,
      divisor,
      quotient: 456,
      remainder: 0,
      quotientDecimals: Math.log10(divisor),
      decimalShiftPlaces: Math.log10(divisor) as 1 | 2 | 3,
    }));
    const key = renderToStaticMarkup(<SheetDivision tasks={tasks} answers ownSetup={false} />);
    expect(key).not.toContain("short-division");
    expect(key.match(/Decimalkommat flyttas/g)).toHaveLength(3);
    expect(key).toContain("↓");
    expect(key).toContain("←");
    expect(key).toContain("45,6");
    expect(key).toContain("4,56");
    expect(key).toContain("0,456");

    const sheet = renderToStaticMarkup(
      <SheetDivision tasks={tasks} answers={false} ownSetup={false} />,
    );
    expect(sheet).not.toContain("short-division");
    expect(sheet).not.toContain("Räkna med kort division");
    expect(sheet).not.toContain("Dividera med 10, 100 eller 1 000");
    expect(sheet).not.toContain("Decimalkommat flyttas");
    expect(sheet).not.toContain("decimal-shift-left");
    expect(sheet).not.toContain("decimal-shift-down");
    expect(sheet).not.toContain('aria-label="Skriv svar"');

    const setupSheet = renderToStaticMarkup(
      <SheetDivision tasks={tasks} answers={false} ownSetup />,
    );
    expect(setupSheet.match(/class="short-division short-division--student"/g)).toHaveLength(3);
    expect(setupSheet).not.toContain("decimal-shift-working");
    expect(setupSheet).not.toContain("Decimalkommat flyttas");
    expect(setupSheet).toContain("division-box--setup-top");
  });

  it("behåller ordning och numrering över två sidor i båda uppställningarna", () => {
    const tasks = genDivisionProgression(() => 0);
    for (const ownSetup of [true, false])
      for (const answers of [true, false]) {
        const pages = [0, 6].map((startIndex) =>
          renderToStaticMarkup(
            <SheetDivision
              tasks={tasks.slice(startIndex, startIndex + 6)}
              answers={answers}
              ownSetup={ownSetup}
              progression
              startIndex={startIndex}
            />,
          ),
        );
        expect(pages[0]!.match(/class="own-setup-task"/g)).toHaveLength(6);
        expect(pages[1]!.match(/class="own-setup-task"/g)).toHaveLength(6);
        expect(pages[1]).toContain('aria-label="Uppgift 9"');
        expect(pages[1]).toContain('aria-label="Uppgift 10"');
        expect(pages[1]).toContain('aria-label="Uppgift 11"');
        expect(pages[1]).toContain('aria-label="Uppgift 12"');
        expect(pages[1]).toContain("Progressionsserie");
        expect(pages[1]!.includes(tasks[9]!.note!)).toBe(answers);
        expect(pages[1]!.includes(tasks[10]!.note!)).toBe(answers);
        expect(pages[1]!.includes(tasks[11]!.note!)).toBe(answers);
        expect(tasks.slice(9, 12).every((task) => task.remainder === 0)).toBe(true);
        if (answers) expect(pages[1]).not.toContain("rest 0");
      }
  });
});
