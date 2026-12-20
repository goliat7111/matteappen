import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SheetSignedAddition } from "./SheetSignedAddition";

describe("SheetSignedAddition", () => {
  it("visar gemensam nämnare vid subtraktion av negativa bråk", () => {
    const markup = renderToStaticMarkup(
      <SheetSignedAddition
        op="sub"
        answers
        showFractionWorking
        tasks={[
          [
            { kind: "fraction", numerator: -3, denominator: 4 },
            { kind: "fraction", numerator: -2, denominator: 5 },
          ],
        ]}
      />,
    );
    expect(markup).toContain('aria-label="15/20"');
    expect(markup).toContain('aria-label="8/20"');
    expect(markup).toContain('aria-label="7/20"');
    expect(markup).toContain("Gemensam nämnare: 20.");
    expect(markup).toContain("<span>(</span><span>−</span>");
  });

  it("writes negative decimal terms and their exact answer", () => {
    const markup = renderToStaticMarkup(
      <SheetSignedAddition
        tasks={[
          [
            { kind: "decimal", value: -375, decimals: 2 },
            { kind: "decimal", value: 186, decimals: 2 },
          ],
        ]}
        answers
      />,
    );
    expect(markup).toContain("3,75");
    expect(markup).toContain("1,86");
    expect(markup).toContain("−1,89");
  });

  it("renders a minus outside centered stacked fractions in the task and answer", () => {
    const markup = renderToStaticMarkup(
      <SheetSignedAddition
        tasks={[
          [
            { kind: "fraction", numerator: -3, denominator: 4 },
            { kind: "fraction", numerator: 2, denominator: 5 },
          ],
        ]}
        answers
      />,
    );
    expect(markup).toContain('aria-label="3/4"');
    expect(markup).toContain('aria-label="2/5"');
    expect(markup).toContain('aria-label="7/20"');
    expect(markup).toMatch(/<span>−<\/span><span class="fraction-wall-value"/);
    expect(markup.match(/class="fraction-wall-bar"/g)).toHaveLength(3);
  });

  it("subtracts negative decimals and fractions with exact answers", () => {
    const markup = renderToStaticMarkup(
      <SheetSignedAddition
        op="sub"
        tasks={[
          [
            { kind: "decimal", value: -345, decimals: 2 },
            { kind: "decimal", value: -78, decimals: 1 },
          ],
          [
            { kind: "fraction", numerator: -3, denominator: 4 },
            { kind: "fraction", numerator: -2, denominator: 5 },
          ],
          [
            { kind: "decimal", value: 846, decimals: 0 },
            { kind: "decimal", value: 278, decimals: 0 },
            { kind: "decimal", value: 159, decimals: 0 },
          ],
        ]}
        answers
      />,
    );
    expect(markup).toContain("4,35");
    expect(markup).toContain('aria-label="7/20"');
    expect(markup).toContain(">409</span>");
    expect(markup).toContain("<span>(</span><span>−</span>");
  });
});
