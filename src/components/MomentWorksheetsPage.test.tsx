import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  createMomentWorksheets,
  type WorksheetMoment,
  type WorksheetOperation,
} from "@/lib/moment-worksheets";
import { SUBTRACTION_MOMENTS } from "@/lib/subtraction-moments";
import { MULTIPLICATION_MOMENTS } from "@/lib/multiplication-moments";
import { DIVISION_MOMENTS, DIVISION_SPLIT_MOMENTS } from "@/lib/division-moments";
import { MomentWorksheetSheet } from "./MomentWorksheetsPage";

describe("arbetsbladens momentlayouter", () => {
  it("kan visa elevblad och facit för varje befintligt moment och delmoment", () => {
    const operations: [WorksheetOperation, WorksheetMoment[]][] = [
      ["sub", SUBTRACTION_MOMENTS.map((_, index) => index + 1)],
      ["mul", MULTIPLICATION_MOMENTS.map((_, index) => index + 1)],
      [
        "div",
        [
          ...DIVISION_MOMENTS.map((_, index) => index + 1),
          ...DIVISION_SPLIT_MOMENTS.map((item) => item.id),
        ],
      ],
    ];
    for (const [operation, moments] of operations) {
      for (const moment of moments) {
        const [page] = createMomentWorksheets(operation, [{ moment, count: 1 }], 1);
        for (const answers of [false, true]) {
          const markup = renderToStaticMarkup(
            <MomentWorksheetSheet page={page!} answers={answers} ownSetup={false} ownGrid />,
          );
          expect(markup, `${operation} ${moment} ${answers ? "facit" : "elevblad"}`).toContain(
            'aria-label="Uppgift 1"',
          );
        }
      }
    }
  });
});
