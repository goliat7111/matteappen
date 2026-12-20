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

  describe("nivåbaserad bråkmultiplikation på blad och facit", () => {
    it("visar antal, bildstöd och potenser utan att avslöja facit", () => {
      const multiplicationTasks: FractionAdditionProgressTask[] = [
        {
          moment: 1,
          pictures: true,
          terms: [
            { kind: "fraction", n: 1, d: 2 },
            { kind: "whole", n: 8, d: 1 },
          ],
        },
        {
          moment: 16,
          pictures: true,
          terms: [
            { kind: "fraction", n: 1, d: 2 },
            { kind: "fraction", n: 1, d: 2 },
          ],
        },
        {
          moment: 48,
          pictures: false,
          terms: [{ kind: "power", n: 4, d: 9, base: { n: -2, d: 3 }, exponent: 2 }],
        },
        {
          moment: 49,
          pictures: false,
          terms: [{ kind: "power", n: 9, d: 4, base: { n: 2, d: 3 }, exponent: -2 }],
        },
      ];
      const renderMultiplication = (answers: boolean) =>
        renderToStaticMarkup(
          <SheetFractionAdditionProgress
            tasks={multiplicationTasks}
            page={0}
            pageCount={1}
            pageSize={6}
            answers={answers}
            operation="mul"
          />,
        );
      const sheet = renderMultiplication(false);
      const key = renderMultiplication(true);
      expect(sheet).toContain('data-moment="M01"');
      expect(sheet).toContain("8 prickar");
      expect(sheet).not.toContain("8 prickar, 4 markerade");
      expect(key).toContain("8 prickar, 4 markerade");
      expect(sheet).toContain("En halv rektangel är grå; hälften av den är mörk");
      expect(sheet).toContain('width="45" height="18" fill="#777"');
      expect(sheet).toContain("<span>av</span>");
      expect(sheet).toContain('fraction-progress-power">(<span>−');
      expect(sheet).toContain("<sup>2</sup>");
      expect(sheet).toContain("<sup>−2</sup>");
      expect(sheet).not.toContain('class="fraction-progress-answer"');
      expect(key).toContain("Negativ exponent: vänd basen och beräkna potensen.");
      expect(key).toContain('aria-label="9/4"');
    });

    describe("nivåbaserad bråkdivision på blad och facit", () => {
      it("visar bildstöd, inverser och sammansatta bråk utan att dividera med noll", () => {
        const divisionTasks: FractionAdditionProgressTask[] = [
          {
            moment: 11,
            pictures: true,
            terms: [
              { kind: "fraction", n: 1, d: 2 },
              { kind: "whole", n: 2, d: 1 },
            ],
          },
          {
            moment: 59,
            pictures: false,
            terms: [
              { kind: "fraction", n: 5, d: 6 },
              { kind: "fraction", n: 11, d: 20 },
            ],
            divisionStack: {
              top: [
                { n: 1, d: 2 },
                { n: 1, d: 3 },
              ],
              bottom: [
                { n: 3, d: 4 },
                { n: 1, d: 5 },
              ],
            },
          },
          {
            moment: 60,
            pictures: false,
            terms: [
              { kind: "fraction", n: 1, d: 3 },
              { kind: "fraction", n: 0, d: 1 },
            ],
            divisionStack: {
              top: [{ n: 1, d: 3 }],
              bottom: [
                { n: 1, d: 2 },
                { n: 2, d: 4 },
              ],
            },
          },
        ];
        const renderDivision = (answers: boolean) =>
          renderToStaticMarkup(
            <SheetFractionAdditionProgress
              tasks={divisionTasks}
              page={0}
              pageCount={1}
              pageSize={6}
              answers={answers}
              operation="div"
            />,
          );
        const sheet = renderDivision(false);
        const key = renderDivision(true);
        expect(sheet).toContain('data-moment="D11"');
        expect(sheet).toContain('width="45" height="18" fill="#ddd"');
        expect(sheet).toContain('width="22.5" height="18" fill="#777"');
        expect(sheet).toContain('data-moment="D59"');
        expect(sheet).toContain("Avgör om uttrycket är definierat och förklara.");
        expect(sheet).not.toContain("Inte definierat:");
        expect(key).toContain('aria-label="20/11"');
        expect(key).toContain('aria-label="100/66"');
        expect(key).toContain('aria-label="50/33"');
        expect(key).toContain("Inte definierat: nämnaren är 0");
        expect(key).not.toContain('/0"');
      });
    });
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
