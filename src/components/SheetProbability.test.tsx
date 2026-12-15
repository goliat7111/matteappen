import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BottleRecordingSheet, SheetProbability } from "./SheetProbability";

describe("SheetProbability", () => {
  it("renders eight bottle experiments with four recording rows", () => {
    const markup = renderToStaticMarkup(<SheetProbability protocol="bottles" />);
    expect(markup).toContain("Skaka flaska A");
    expect(markup).toContain("Skaka flaska H");
    expect(markup.match(/scope="row"/g)).toHaveLength(32);
    expect(markup).toContain("landscape");
  });

  it("includes the coin and dice experiments from the workbook", () => {
    const coins = renderToStaticMarkup(<SheetProbability protocol="coins" />);
    const dice = renderToStaticMarkup(<SheetProbability protocol="dice" />);
    expect(coins).toContain("Kasta ett mynt");
    expect(coins).toContain("Krona–klave");
    expect(dice).toContain("Slå en tärning");
    expect(dice).toContain("Slå två tärningar");
    expect(dice).toContain("12");
  });

  it("provides four open colour rows and four calculation spaces on an A4 sheet", () => {
    const markup = renderToStaticMarkup(<BottleRecordingSheet />);
    expect(markup).toContain('class="a4-page ');
    expect(markup).toContain("Streck för varje resultat");
    expect(markup.match(/scope="row"/g)).toHaveLength(4);
    expect(markup.match(/<h4/g)).toHaveLength(4);
    expect(markup).toContain("Totalt antal skakningar");
    expect(markup).toContain("samma totala antal skakningar");
  });
});
