import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { DivisionMomentTask } from "@/lib/division-moments";
import { SheetDivisionMoments } from "./SheetDivisionMoments";

const render = (
  tasks: DivisionMomentTask[],
  moment: number,
  answers = true,
  showPictures = false,
) =>
  renderToStaticMarkup(
    <SheetDivisionMoments
      tasks={tasks}
      moment={moment}
      label="Test"
      answers={answers}
      showPictures={showPictures}
    />,
  );

describe("divisionsmomentens blad", () => {
  it("avrundar periodiska svar efter minst tre decimaler", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 1, decimals: 0 },
      divisor: { kind: "decimal", value: 3, decimals: 0 },
      precision: 2,
      periodic: true,
    };
    const key = render([task], 43);
    expect(key).toContain("0,333… ≈ 0,33");
    expect(render([task], 43, false)).not.toContain("0,333");
  });

  it("visar alla decimaler när svaret är exakt", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 6, decimals: 2 },
      divisor: { kind: "decimal", value: 25, decimals: 0 },
    };
    const key = render([task], 46);
    expect(key).toContain("0,0024");
    expect(key).not.toContain("≈");
  });

  it("visar förlängning av både täljare och nämnare vid decimal division", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 375, decimals: 2 },
      divisor: { kind: "decimal", value: 25, decimals: 3 },
    };
    expect(render([task], 47)).toContain("3750 ÷ 25 = 150");
    expect(render([task], 47, false)).not.toContain("3750 ÷ 25 = 150");
  });

  it("visar invertering, förkortning och korrekt tecken i bråkfacit", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: -75, decimals: 2 },
      divisor: { kind: "fraction", numerator: -3, denominator: 8 },
    };
    const key = render([task], 54);
    expect(key).toContain("Vänd andra talet");
    expect(key).toContain("Förkorta");
    expect(key).toContain("75 och 3 med 3");
    expect(key).toContain("8 och 100 med 4");
    expect(key).toContain("−");
    expect(render([task], 54, false)).not.toContain("Vänd andra talet");
  });

  it("skiljer på att dela lika och att gruppera", () => {
    const task: DivisionMomentTask = {
      dividend: { kind: "decimal", value: 6, decimals: 0 },
      divisor: { kind: "decimal", value: 2, decimals: 0 },
    };
    const partition = render([task], 1, false, true);
    const grouping = render([task], 2, false, true);
    expect(partition).toContain("2 tomma grupper");
    expect(partition).toContain("6 föremål");
    expect(partition).toContain("Fördela 6 föremål i 2 grupper");
    expect(grouping).toContain("Dela 6 föremål i grupper om 2");
    expect(render([task], 2, true, true)).toContain("3 grupper med 2 i varje");
  });
});
