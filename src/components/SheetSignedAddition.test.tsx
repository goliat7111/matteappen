import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SheetSignedAddition } from "./SheetSignedAddition";

describe("SheetSignedAddition", () => {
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
});
