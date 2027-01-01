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

  const divisionSheet = (moments: WorksheetMoment[], answers: boolean) => {
    const [page] = createMomentWorksheets(
      "div",
      moments.map((moment) => ({ moment, count: 1 })),
      1,
    );
    return renderToStaticMarkup(
      <MomentWorksheetSheet page={page!} answers={answers} ownSetup ownGrid />,
    );
  };

  it("anger svarsformen när rest och decimalsvar blandas", () => {
    const mixed = divisionSheet([13, 17, 41], false);
    expect(mixed.match(/Med rest/g)).toHaveLength(1);
    expect(mixed.match(/Med decimaler/g)).toHaveLength(1);
    expect(divisionSheet([13, 17], false)).toContain(
      "Ange resten när divisionen inte går jämnt ut.",
    );
    expect(divisionSheet([13], false)).not.toContain("Med rest");
  });

  it("visar varje moments egen metod och avrundning när uttryck blandas", () => {
    const key = divisionSheet([43, 45, "48a", 48, "50a", 52, 53], true);
    for (const text of [
      "Avrunda till 2 decimaler.",
      "Förläng båda talen",
      "Dela täljaren:",
      "Vänd andra talet",
      "Samma nämnare: dividera täljarna.",
      "Olika tecken ger",
      "Samma tecken ger",
    ])
      expect(key.split(text), text).toHaveLength(2);
  });

  it("använder positionsflytt för moment 38 även när moment blandas", () => {
    const key = divisionSheet([38, 13], true);
    expect(key).toContain("decimal-shift-working");
    expect(key).toContain("Decimalkommat flyttas");
    expect(key).toContain("short-division");

    const sheet = divisionSheet([38, 13], false);
    expect(sheet).not.toContain("decimal-shift-working");
    expect(sheet).toContain("division-box--setup-top");
    expect(sheet).toContain("short-division");
    expect(sheet).not.toContain("Skriv svar");
    expect(sheet).not.toContain("Vid division med 10, 100 och 1 000");
  });

  it("skiljer delnings- och innehållsdivision åt vid varje uppgift", () => {
    const sheet = divisionSheet([1, 2], false);
    expect(sheet.match(/Fördela \d+ föremål i \d+ grupper\./g)).toHaveLength(1);
    expect(sheet.match(/Dela \d+ föremål i grupper om \d+\./g)).toHaveLength(1);
  });
});
