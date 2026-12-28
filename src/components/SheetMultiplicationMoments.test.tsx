import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { generateMultiplicationMoment } from "@/lib/multiplication-moments";
import { SheetMultiplicationMoments } from "./SheetMultiplicationMoments";

describe("multiplikationens uttrycksblad", () => {
  it("visar lika stora grupper som motsvarar faktorerna", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers={false}
        tasks={[
          {
            kind: "expression",
            groups: true,
            factors: [
              { kind: "decimal", value: 3, decimals: 0 },
              { kind: "decimal", value: 2, decimals: 0 },
            ],
          },
        ]}
      />,
    );
    expect(markup).toContain('aria-label="3 grupper med 2 i varje"');
    expect(markup.match(/background:black/g)).toHaveLength(6);
  });

  it("visar alla föremål även för tolv grupper med tolv i varje", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers={false}
        tasks={[
          {
            kind: "expression",
            groups: true,
            factors: [
              { kind: "decimal", value: 12, decimals: 0 },
              { kind: "decimal", value: 12, decimals: 0 },
            ],
          },
        ]}
      />,
    );
    expect(markup).toContain('aria-label="12 grupper med 12 i varje"');
    expect(markup.match(/background:black/g)).toHaveLength(144);
  });

  it.each([false, true])("visar 45 uppgifter utan bilder i tre block (facit: %s)", (answers) => {
    const tasks = generateMultiplicationMoment(1, 45, () => 0.5, 12).map((task) => {
      if (task.kind !== "expression") throw new Error("Uttryck saknas");
      return task;
    });
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments tasks={tasks} answers={answers} showPictures={false} compact />,
    );
    expect(markup.match(/aria-label="Uppgift \d+"/g)).toHaveLength(45);
    expect(markup).not.toContain("grupper med");
    expect(markup).not.toContain("background:black");
    const rows = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17].flatMap((row) => [
      row,
      row,
      row,
    ]);
    expect(
      markup.match(/<section class="fraction-add-task" aria-label="Uppgift \d+"[^>]*>/g),
    ).toEqual(
      rows.map(
        (row, index) =>
          `<section class="fraction-add-task" aria-label="Uppgift ${index + 1}" style="grid-row:${row}">`,
      ),
    );
    expect(markup).toContain("av 45");

    const normal = renderToStaticMarkup(
      <SheetMultiplicationMoments
        tasks={tasks.slice(0, 12)}
        answers={answers}
        showPictures={false}
      />,
    );
    expect(
      normal.match(/<section class="fraction-add-task" aria-label="Uppgift \d+"[^>]*>/g),
    ).toEqual(
      Array.from(
        { length: 12 },
        (_, index) => `<section class="fraction-add-task" aria-label="Uppgift ${index + 1}">`,
      ),
    );
  });

  it("visar bråkstreck för omvandling på elevbladet", () => {
    const tasks = generateMultiplicationMoment(45, 12, () => 0.5).map((task) => {
      if (task.kind !== "expression") throw new Error("Uttryck saknas");
      return task;
    });
    const worksheet = renderToStaticMarkup(
      <SheetMultiplicationMoments tasks={tasks} answers={false} showConversion />,
    );
    const withoutConversion = renderToStaticMarkup(
      <SheetMultiplicationMoments tasks={tasks} answers={false} />,
    );
    expect(worksheet.match(/class="multiplication-conversion-fraction"/g)).toHaveLength(36);
    expect(worksheet.match(/aria-label="Skriv produkten i bråkform"/g)).toHaveLength(12);
    expect(worksheet).toContain("Omvandla de blandade talen till bråkform");
    expect(withoutConversion).not.toContain('class="multiplication-conversion-fraction"');
  });

  it("visar omvandling och förkortning före produkten i facit", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers
        showConversion
        tasks={[
          {
            kind: "expression",
            groups: false,
            factors: [
              { kind: "fraction", numerator: 1, denominator: 2, whole: 1 },
              { kind: "fraction", numerator: 1, denominator: 3, whole: 2 },
            ],
          },
        ]}
      />,
    );
    expect(markup).toContain('aria-label="3/2"');
    expect(markup).toContain('aria-label="7/3"');
    expect(markup).toContain(
      'class="multiplication-conversion multiplication-conversion--reduced"',
    );
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain('aria-label="7/1"');
    expect(markup).toContain('aria-label="7/2"');
    expect(markup).toContain("Förkorta 3 och 3 med 3.");
    expect(markup).not.toContain('class="multiplication-conversion-fraction"');
  });

  it("visar negativt decimaltal i bråkform och förkortning i facit", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers
        showFractionWorking
        tasks={[
          {
            kind: "expression",
            groups: false,
            factors: [
              { kind: "decimal", value: -75, decimals: 2 },
              { kind: "fraction", numerator: -2, denominator: 3 },
            ],
          },
        ]}
      />,
    );
    expect(markup).toContain('aria-label="75/100"');
    expect(markup).toContain('aria-label="2/3"');
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain("Förkorta 75 och 3 med 3; 2 och 100 med 2; 25 och 50 med 25.");
    expect(markup).toContain("<span>(</span><span>−</span>");
  });

  it("visar produkten direkt när ingen förkortning är möjlig", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers
        showConversion
        tasks={[
          {
            kind: "expression",
            groups: false,
            factors: [
              { kind: "fraction", numerator: 1, denominator: 2, whole: 1 },
              { kind: "fraction", numerator: 1, denominator: 4, whole: 1 },
            ],
          },
        ]}
      />,
    );
    expect(markup).toContain('aria-label="3/2"');
    expect(markup).toContain('aria-label="5/4"');
    expect(markup).toContain('aria-label="15/8"');
    expect(markup).not.toContain("multiplication-conversion--reduced");
    expect(markup).not.toContain("multiplication-conversion-explanation");
  });

  it.each([
    {
      first: { kind: "fraction" as const, numerator: 1, denominator: 2, whole: 1 },
      second: { kind: "fraction" as const, numerator: 2, denominator: 3, whole: 2 },
      expected: ["1/1", "4/1", "4/1"],
      explanation: "Förkorta 3 och 3 med 3; 8 och 2 med 2.",
    },
    {
      first: { kind: "fraction" as const, numerator: 2, denominator: 4, whole: 1 },
      second: { kind: "fraction" as const, numerator: 4, denominator: 7, whole: 1 },
      expected: ["3/2", "11/7", "33/14"],
      explanation: "Förkorta 6 och 4 med 2.",
    },
  ])("visar förkortning mellan eller inom bråken", ({ first, second, expected, explanation }) => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers
        showConversion
        tasks={[{ kind: "expression", groups: false, factors: [first, second] }]}
      />,
    );
    const reducedRow = markup.match(
      /<div class="multiplication-conversion multiplication-conversion--reduced">.*?<\/div>/,
    )?.[0];
    expect(reducedRow).toBeDefined();
    for (const fraction of expected) expect(reducedRow).toContain(`aria-label="${fraction}"`);
    expect(markup).toContain(explanation);
  });

  it("visar centrerade bråk och exakt facit för negativa faktorer", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers
        tasks={[
          {
            kind: "expression",
            groups: false,
            factors: [
              { kind: "decimal", value: -75, decimals: 2 },
              { kind: "fraction", numerator: -2, denominator: 3 },
            ],
          },
        ]}
      />,
    );
    expect(markup).toContain("0,75");
    expect(markup).toContain('aria-label="2/3"');
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain("<span>(</span><span>−</span>");
  });
});
