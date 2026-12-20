import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SheetFractionAdditionProgress } from "./SheetFractionAdditionProgress";
import type { FractionAdditionProgressTask } from "@/lib/fraction-addition-progress";

const tasks: FractionAdditionProgressTask[] = [
  {
    moment: 1,
    pictures: true,
    terms: [
      { kind: "fraction", n: 1, d: 2 },
      { kind: "fraction", n: 1, d: 2 },
    ],
  },
  {
    moment: 40,
    pictures: false,
    terms: [
      { kind: "fraction", n: 1, d: 4 },
      { kind: "fraction", n: -3, d: 4 },
    ],
  },
];

function render(answers: boolean) {
  return renderToStaticMarkup(
    <SheetFractionAdditionProgress
      tasks={tasks}
      page={1}
      pageCount={2}
      pageSize={6}
      answers={answers}
    />,
  );
}

describe("nivåbaserad bråkaddition på blad och facit", () => {
  it("visar samma uppgifter och bildstöd utan att visa facit på elevbladet", () => {
    const sheet = render(false);
    const key = render(true);
    for (const moment of ["A01", "A40"]) {
      expect(sheet).toContain(`data-moment="${moment}"`);
      expect(key).toContain(`data-moment="${moment}"`);
    }
    expect(sheet).toContain("1 av 2 lika delar är markerade");
    expect(key).toContain("1 av 2 lika delar är markerade");
    expect(sheet).not.toContain('class="fraction-progress-answer"');
    expect(key).toContain('class="fraction-progress-answer"');
    expect(key).toContain("Gemensam nämnare: 4.");
    expect(key).toContain('class="fraction-progress-final"><span>=</span>−');
    expect(sheet).toContain("<strong>7.</strong>");
  });

  describe("nivåbaserad bråksubtraktion på blad och facit", () => {
    it("visar borttagna delar och korrekt facit utan att avslöja svaret på elevbladet", () => {
      const subTasks: FractionAdditionProgressTask[] = [
        {
          moment: 13,
          pictures: true,
          terms: [
            { kind: "fraction", n: 1, d: 2 },
            { kind: "fraction", n: 1, d: 4 },
          ],
        },
        {
          moment: 44,
          pictures: false,
          terms: [
            { kind: "fraction", n: 3, d: 5 },
            { kind: "fraction", n: -1, d: 5 },
          ],
        },
        {
          moment: 49,
          pictures: false,
          terms: [
            { kind: "decimal", n: -5, d: 4, text: "1,25" },
            { kind: "fraction", n: -2, d: 3 },
          ],
        },
      ];
      const renderSub = (answers: boolean) =>
        renderToStaticMarkup(
          <SheetFractionAdditionProgress
            tasks={subTasks}
            page={0}
            pageCount={1}
            pageSize={6}
            answers={answers}
            operation="sub"
          />,
        );
      const sheet = renderSub(false);
      const key = renderSub(true);
      expect(sheet).toContain('data-moment="S13"');
      expect(key).toContain('data-moment="S13"');
      expect(sheet).toContain("2 av 4 delar markerade, 1 delar strukna");
      expect(sheet).toContain('x1="27.5" y1="20" x2="50" y2="2"');
      expect(sheet).not.toContain('class="fraction-progress-answer"');
      expect(key).toContain("Gemensam nämnare: 5.");
      expect(key).toContain("Gemensam nämnare: 12.");
      expect(sheet).toContain("−1,25");
      expect(sheet).toContain('<span>−</span><span class="fraction-progress-term">(−');
      expect(key).toContain('class="fraction-progress-final"><span>=</span>−');
    });
  });
});
