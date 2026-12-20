import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SheetFractionUnderstanding } from "./SheetFractionUnderstanding";
import type { FractionUnderstandingTask } from "@/lib/fraction-understanding";

const tasks: FractionUnderstandingTask[] = [
  { moment: "B01", variant: 0 },
  { moment: "B02", variant: 1 },
  { moment: "B03", variant: 2 },
  {
    moment: "B04",
    figures: [
      { shape: "circle", split: 0.5 },
      { shape: "rectangle", split: 0.3 },
      { shape: "rectangle", split: 0.5 },
    ],
  },
  { moment: "B05", total: 8, denominator: 2 },
  { moment: "B06", total: 12, denominator: 4 },
];

function render(answers: boolean) {
  return renderToStaticMarkup(
    <SheetFractionUnderstanding tasks={tasks} page={0} pageCount={1} answers={answers} />,
  );
}

describe("bråkförståelsens elevblad och facit", () => {
  it("visar samma uppgifter utan att avslöja svaren på elevbladet", () => {
    const sheet = render(false);
    const key = render(true);
    for (const task of tasks) {
      expect(sheet).toContain(`data-moment="${task.moment}"`);
      expect(key).toContain(`data-moment="${task.moment}"`);
    }
    expect(sheet).not.toContain("Svar: A, C");
    expect(key).toContain("Svar: A, C");
    expect(sheet).toContain("8 prickar");
    expect(key).toContain("8 prickar, 4 markerade");
    expect(key).toContain("12 prickar, 3 markerade");
    expect(key).toContain("Flera lösningar kan vara rätt");
  });

  it("ritar facit för tredjedelar med tre lika breda delar", () => {
    const key = render(true);
    const third = key.split('data-moment="B03"')[1]!.split('data-moment="B04"')[0]!;
    expect(third).toContain('width="18"');
    expect(third).toContain('x1="41"');
    expect(third).toContain('x1="59"');
    expect(third).toContain('fill="#bbb"');
  });

  it("ritar mittlinjer genom centrum och olika delar utanför mitten", () => {
    const sheet = render(false);
    const options = sheet.split('data-moment="B04"')[1]!.split('data-moment="B05"')[0]!;
    expect(options).toContain('<circle cx="30" cy="30" r="25"');
    expect(options).toContain('<line x1="30" y1="5" x2="30" y2="55"');
    expect(options).toContain('<line x1="19.2" y1="8" x2="19.2" y2="52"');
    expect(options).toContain('<line x1="30" y1="8" x2="30" y2="52"');
  });

  it("ritar en andel och ett negativt tal på rätt position i facit", () => {
    const extended: FractionUnderstandingTask[] = [
      {
        kind: "bar",
        moment: "B08",
        question: "Färglägg 3/5.",
        answer: "3/5",
        numerator: 3,
        denominator: 5,
      },
      {
        kind: "numberline",
        moment: "B30",
        question: "Markera −3/4.",
        answer: "−3/4",
        numerator: -3,
        denominator: 4,
        start: -1,
        end: 1,
      },
    ];
    const markup = renderToStaticMarkup(
      <SheetFractionUnderstanding tasks={extended} page={0} pageCount={1} answers pageSize={6} />,
    );
    expect(markup).toContain('width="108"');
    expect(markup).toContain('<circle cx="32.5" cy="26" r="4"');
  });
});
