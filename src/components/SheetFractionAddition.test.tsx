import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { parseFractionAddition, type FractionAdditionDraft } from "@/lib/fraction-addition";
import { SheetFractionAddition } from "./SheetFractionAddition";

const draft: FractionAdditionDraft = {
  terms: [
    { kind: "mixed", whole: "2", n: "1", d: "3" },
    { kind: "fraction", whole: "0", n: "1", d: "4" },
    { kind: "fraction", whole: "0", n: "1", d: "6" },
  ],
  graphic: "rectangle",
  level: null,
  kind: "addition",
};

describe("bråkadditionsblad", () => {
  it("visar instruktionen om blandad form endast på additionsbladet", () => {
    const task = parseFractionAddition(draft)!;
    const render = (op: "add" | "sub", answers: boolean) =>
      renderToStaticMarkup(
        <SheetFractionAddition
          tasks={[{ ...task, kind: op === "add" ? "addition" : "subtraction" }]}
          op={op}
          answers={answers}
          colors={false}
          showPictures={false}
        />,
      );
    expect(render("add", false)).toContain("Addera bråken och svara i blandad form.");
    expect(render("sub", false)).toContain("Subtrahera bråken och skriv svaret.");
    expect(render("add", true)).toContain("Facit med förkortade svar.");
  });

  it("visar gemensam nämnare och förkortning endast i nivåfacit", () => {
    const task = parseFractionAddition({
      terms: [
        { kind: "fraction", whole: "0", n: "1", d: "2" },
        { kind: "fraction", whole: "0", n: "1", d: "6" },
      ],
      graphic: "none",
      level: null,
      kind: "addition",
    })!;
    const key = renderToStaticMarkup(
      <SheetFractionAddition
        tasks={[task]}
        answers
        colors={false}
        showPictures={false}
        showWorking
      />,
    );
    const sheet = renderToStaticMarkup(
      <SheetFractionAddition
        tasks={[task]}
        answers={false}
        colors={false}
        showPictures={false}
        showWorking
      />,
    );
    expect(key).toContain('aria-label="3/6"');
    expect(key).toContain('aria-label="4/6"');
    expect(key).toContain("Gemensam nämnare: 6.");
    expect(key).toContain("Förkorta 4 och 6 med 2.");
    expect(sheet).not.toContain("fraction-working-expression");
  });

  it("visar rätt mellanled vid subtraktion av blandade tal", () => {
    const task = parseFractionAddition({
      terms: [
        { kind: "mixed", whole: "2", n: "1", d: "3" },
        { kind: "mixed", whole: "4", n: "3", d: "5" },
      ],
      graphic: "none",
      level: null,
      kind: "subtraction",
    })!;
    const key = renderToStaticMarkup(
      <SheetFractionAddition
        tasks={[task]}
        op="sub"
        answers
        colors={false}
        showPictures={false}
        showWorking
      />,
    );
    expect(key).toContain('aria-label="35/15"');
    expect(key).toContain('aria-label="69/15"');
    expect(key).toContain('aria-label="34/15"');
    expect(key).toContain("Gemensam nämnare: 15.");
  });

  it("visar tre termer, förkortat svar och blandad form i facit", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionAddition
        tasks={[parseFractionAddition(draft)!]}
        answers
        colors
        showPictures
        offset={12}
      />,
    );
    expect(markup).toContain('aria-label="Uppgift 13"');
    expect(markup).toContain('aria-label="11/4"');
    expect(markup).toContain('aria-label="3/4"');
    expect(markup.match(/class="fraction-rectangle-svg"/g)).toHaveLength(8);
  });

  it("visar summan i förkortad form som bild i facit", () => {
    const task = parseFractionAddition({
      terms: [
        { kind: "fraction", whole: "0", n: "1", d: "2" },
        { kind: "fraction", whole: "0", n: "1", d: "6" },
      ],
      graphic: "rectangle",
      level: 3,
      kind: "addition",
    })!;
    const markup = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} answers colors showPictures />,
    );

    expect(markup).toContain('aria-label="Rektangel, 3 lika stora delar, 2 markerade"');
  });

  it.each([false, true])(
    "döljer valda bilder utan att ändra uppgifterna (facit: %s)",
    (answers) => {
      const task = parseFractionAddition(draft)!;
      const hidden = renderToStaticMarkup(
        <SheetFractionAddition tasks={[task]} answers={answers} colors showPictures={false} />,
      );

      const shown = renderToStaticMarkup(
        <SheetFractionAddition tasks={[task]} answers={answers} colors showPictures />,
      );
      expect(hidden).not.toContain("fraction-add-graphics");
      expect(hidden).toContain('aria-label="1/3"');
      expect(shown.match(/class="fraction-rectangle-svg"/g)).toHaveLength(answers ? 8 : 5);
      if (answers) expect(hidden).toContain('aria-label="11/4"');
    },
  );

  it.each([false, true])("visar aldrig bildstöd för nivå 5 (facit: %s)", (answers) => {
    const task = parseFractionAddition({ ...draft, level: 5 })!;
    const markup = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} answers={answers} colors showPictures />,
    );
    expect(markup).not.toContain("fraction-add-graphics");
    expect(markup).toContain('aria-label="1/3"');
  });

  it.each([false, true])(
    "visar standardrektanglar och behåller valda cirklar (facit: %s)",
    (answers) => {
      const tasks = [
        parseFractionAddition({ ...draft, graphic: "none" })!,
        parseFractionAddition({ ...draft, graphic: "rectangle" })!,
        parseFractionAddition({ ...draft, graphic: "circle" })!,
        parseFractionAddition({ ...draft, level: 5 })!,
      ];
      const shown = renderToStaticMarkup(
        <SheetFractionAddition tasks={tasks} answers={answers} colors showPictures />,
      );
      const hidden = renderToStaticMarkup(
        <SheetFractionAddition tasks={tasks} answers={answers} colors showPictures={false} />,
      );
      expect(shown.match(/class="fraction-rectangle-svg"/g)).toHaveLength(answers ? 16 : 10);
      expect(shown.match(/class="fraction-circle-svg"/g)).toHaveLength(answers ? 8 : 5);
      expect(hidden).not.toContain("fraction-add-graphics");
    },
  );

  it.each([
    ["1", "3", "2", "3", "&lt;"],
    ["2", "3", "1", "3", "&gt;"],
    ["1", "2", "2", "4", "="],
  ])("ritar jämförelse och facit för %s/%s och %s/%s", (an, ad, bn, bd, symbol) => {
    const term = (n: string, d: string) => ({ kind: "fraction" as const, whole: "0", n, d });
    const comparison = parseFractionAddition({
      terms: [term(an, ad), term(bn, bd)],
      graphic: "circle",
      level: 1,
      kind: "comparison",
    })!;
    const sheet = renderToStaticMarkup(
      <SheetFractionAddition tasks={[comparison]} answers={false} colors showPictures />,
    );
    const key = renderToStaticMarkup(
      <SheetFractionAddition tasks={[comparison]} answers colors showPictures />,
    );
    expect(sheet).toContain("Skriv jämförelsetecken");
    expect(sheet).not.toContain("Skriv svar");
    expect(key).toContain(`aria-label="Jämförelsens svar">${symbol}</span>`);
    expect(sheet).not.toContain(">+</span>");
    expect(key).not.toContain("fraction-add-expression--answer");
  });

  it("visar sorteringsrutor och ett sorterat facit, även vid lika värden", () => {
    const term = (n: string, d: string) => ({ kind: "fraction" as const, whole: "0", n, d });
    const task = parseFractionAddition({
      terms: [term("2", "4"), term("1", "3"), term("1", "2")],
      graphic: "rectangle",
      level: 5,
      kind: "ordering",
    })!;
    const sheet = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} answers={false} colors showPictures />,
    );
    const key = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} answers colors showPictures />,
    );
    expect(sheet).toContain("Sortera från minst till störst");
    expect(sheet.match(/aria-label="Skriv bråk \d"/g)).toHaveLength(3);
    expect(sheet).not.toContain("fraction-add-graphics");
    const answer = key.split("fraction-add-expression--answer")[1]!;
    expect(answer.indexOf('aria-label="1/3"')).toBeLessThan(answer.indexOf('aria-label="2/4"'));
    expect(answer.indexOf('aria-label="2/4"')).toBeLessThan(answer.indexOf('aria-label="1/2"'));
    expect(answer).toContain("&lt;");
    expect(answer).toContain("=");
  });

  it("visar minus och korrekt negativ differens i facit", () => {
    const task = parseFractionAddition({
      terms: [
        { kind: "mixed", whole: "2", n: "1", d: "3" },
        { kind: "mixed", whole: "4", n: "3", d: "5" },
      ],
      graphic: "rectangle",
      level: 5,
      kind: "subtraction",
    })!;
    const sheet = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} op="sub" answers={false} colors showPictures />,
    );
    const key = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} op="sub" answers colors showPictures />,
    );
    expect(sheet).toContain("Subtrahera bråk");
    expect(sheet).toContain("<span>−</span>");
    expect(sheet).toContain('aria-label="Skriv svar"');
    expect(sheet).not.toContain("fraction-add-graphics");
    expect(key).toContain('aria-label="34/15"');
    expect(key).toContain('aria-label="4/15"');
    expect(key.match(/<span>−<\/span>/g)).toHaveLength(3);
  });

  it("visar en negativ heltalsdifferens utan bråk", () => {
    const task = parseFractionAddition({
      terms: [
        { kind: "fraction", whole: "0", n: "1", d: "2" },
        { kind: "fraction", whole: "0", n: "3", d: "2" },
      ],
      graphic: "rectangle",
      level: 5,
      kind: "subtraction",
    })!;
    const key = renderToStaticMarkup(
      <SheetFractionAddition tasks={[task]} op="sub" answers colors showPictures />,
    );
    expect(key).toContain("<span>−1</span>");
  });

  it("behåller 12 positioner i bråkgrid för elevblad och facit", () => {
    const tasks = Array.from({ length: 12 }, (_, index) =>
      parseFractionAddition({
        terms: [
          { kind: "fraction", whole: "0", n: String(index + 1), d: "12" },
          { kind: "fraction", whole: "0", n: "1", d: "12" },
        ],
        graphic: "none",
        level: null,
        kind: "addition",
      })!,
    );
    const sheet = renderToStaticMarkup(
      <SheetFractionAddition tasks={tasks} answers={false} colors={false} showPictures={false} />,
    );
    const key = renderToStaticMarkup(
      <SheetFractionAddition tasks={tasks} answers colors={false} showPictures={false} />,
    );
    expect(sheet.match(/fraction-add-task/g)).toHaveLength(12);
    expect(key.match(/fraction-add-task/g)).toHaveLength(12);
    expect(sheet).toContain("fraction-add-grid");
    expect(sheet).toContain('aria-label="Uppgift 12"');
  });
});
