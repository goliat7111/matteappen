import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { AdditionMomentTask } from "@/lib/addition-moments";
import { SheetMentalMath } from "./SheetMentalMath";

const numericTasks: AdditionMomentTask[] = Array.from({ length: 30 }, () => ({
  kind: "setup",
  task: { op: "add", terms: [12, 3], decs: [0, 0] },
}));

const fractionTasks: AdditionMomentTask[] = Array.from({ length: 30 }, () => ({
  kind: "fraction",
  task: {
    terms: [
      { kind: "fraction", whole: 0, n: 1, d: 3 },
      { kind: "fraction", whole: 0, n: 1, d: 6 },
    ],
    graphic: "none",
    level: null,
    kind: "addition",
  },
}));

describe("SheetMentalMath", () => {
  it("uses 24 sums followed by three missing addends in each order", () => {
    const markup = renderToStaticMarkup(
      <SheetMentalMath tasks={numericTasks} answers={false} subtitle="Nivå 1 · Moment 1" />,
    );

    expect(markup.match(/data-equation-type="sum"/g)).toHaveLength(24);
    expect(markup.match(/data-equation-type="missing-end"/g)).toHaveLength(3);
    expect(markup.match(/data-equation-type="missing-start"/g)).toHaveLength(3);
    expect(markup).toContain('aria-label="Uppgift 25: 12 + saknat tal = 15"');
    expect(markup).toContain('aria-label="Uppgift 26: saknat tal + 12 = 15"');
    expect(markup.match(/class="mental-math-task"/g)).toHaveLength(30);
  });

  it("displays fraction sums and missing-addend answers correctly", () => {
    const student = renderToStaticMarkup(
      <SheetMentalMath tasks={fractionTasks} answers={false} subtitle="Moment 34" />,
    );
    const answerKey = renderToStaticMarkup(
      <SheetMentalMath tasks={fractionTasks} answers subtitle="Moment 34" />,
    );

    expect(student).toContain('aria-label="Uppgift 25: 1/3 + saknat tal = 1/2"');
    expect(student).toContain('aria-label="Uppgift 26: saknat tal + 1/3 = 1/2"');
    expect(answerKey).toContain('aria-label="Uppgift 25: 1/3 + 1/6 = 1/2"');
    expect(answerKey).toContain('aria-label="Uppgift 26: 1/6 + 1/3 = 1/2"');
    expect(answerKey).toContain('data-sheet="key"');
  });

  it("requires exactly 30 tasks for the 3-by-10 worksheet", () => {
    expect(() =>
      renderToStaticMarkup(
        <SheetMentalMath tasks={numericTasks.slice(0, 12)} answers={false} subtitle="Moment 1" />,
      ),
    ).toThrow("Huvudräkningsbladet kräver 30 additionsuppgifter.");
  });
});
