import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SheetMultiplicationMoments } from "./SheetMultiplicationMoments";

describe("multiplikationens uttrycksblad", () => {
  it("visar lika stora grupper som motsvarar faktorerna", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers={false}
        tasks={[{ kind: "expression", groups: true, factors: [
          { kind: "decimal", value: 3, decimals: 0 },
          { kind: "decimal", value: 2, decimals: 0 },
        ] }]}
      />,
    );
    expect(markup).toContain('aria-label="3 grupper med 2 i varje"');
    expect(markup.match(/background:black/g)).toHaveLength(6);
  });

  it("visar centrerade bråk och exakt facit för negativa faktorer", () => {
    const markup = renderToStaticMarkup(
      <SheetMultiplicationMoments
        answers
        tasks={[{ kind: "expression", groups: false, factors: [
          { kind: "decimal", value: -75, decimals: 2 },
          { kind: "fraction", numerator: -2, denominator: 3 },
        ] }]}
      />,
    );
    expect(markup).toContain("0,75");
    expect(markup).toContain('aria-label="2/3"');
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain("<span>(</span><span>−</span>");
  });
});
