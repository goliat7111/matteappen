import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SheetHundredGrid } from "./SheetHundredGrid";
import { SheetSumGrid } from "./SheetSumGrid";
import { SheetTalkamrater } from "./SheetTalkamrater";
import { SheetFractionWall } from "./SheetFractionWall";
import { SheetFractionDecimals } from "./SheetFractionDecimals";

describe("klippbara mallar", () => {
  it.each([
    ["100-rutan", <SheetHundredGrid count={4} showProducts />, 4],
    ["Lilla plus", <SheetSumGrid range={10} count={4} showSums />, 4],
    ["Stora plus", <SheetSumGrid range={20} count={4} showSums />, 4],
    ["Talkamrater", <SheetTalkamrater range="10" count={4} colors showPairs />, 4],
  ])("%s visar tabeller utan sidhuvud för en elev", (_name, sheet, count) => {
    const markup = renderToStaticMarkup(sheet);

    expect(markup.match(/<table\b/g)).toHaveLength(count);
    expect(markup).not.toContain("Namn:");
    expect(markup).not.toContain("Datum:");
    expect(markup).not.toContain("Poäng:");
  });

  it("utelämnar sidhuvudet även för liggande talkamrater", () => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="both" landscape colors showPairs />,
    );

    expect(markup.match(/<table\b/g)).toHaveLength(4);
    expect(markup).not.toContain("Namn:");
    expect(markup).not.toContain("Datum:");
    expect(markup).not.toContain("Poäng:");
  });

  it.each([true, false])("visar bråkplankets elva rader (%s)", (colors) => {
    const markup = renderToStaticMarkup(<SheetFractionWall colors={colors} />);

    expect(markup.match(/class="fraction-wall-board"/g)).toHaveLength(1);
    expect(markup.match(/class="fraction-wall-row"/g)).toHaveLength(11);
    expect(markup.match(/class="fraction-wall-cell"/g)).toHaveLength(66);
    expect(markup.match(/class="fraction-wall-value"/g)).toHaveLength(66);
    expect(markup.match(/class="fraction-wall-bar"/g)).toHaveLength(66);
    expect(markup).toContain("”Bråk-planket”");
    for (let parts = 1; parts <= 11; parts++) {
      expect(markup).toContain(`style="--fraction-parts:${parts}"`);
      expect(markup.match(new RegExp(`aria-label="1/${parts}"`, "g"))).toHaveLength(parts);
    }
    if (colors) {
      expect(markup).toContain("fraction-wall-page--color");
    } else {
      expect(markup).not.toContain("fraction-wall-page--color");
    }
  });

  it("visar två bråkplank sida vid sida i liggande format", () => {
    const markup = renderToStaticMarkup(<SheetFractionWall colors landscape count={2} />);

    expect(markup).toContain("fraction-wall-page--color landscape");
    expect(markup).toContain("fraction-wall-panels--2");
    expect(markup.match(/class="fraction-wall-board"/g)).toHaveLength(2);
    expect(markup.match(/class="fraction-wall-row"/g)).toHaveLength(22);
    expect(markup.match(/class="fraction-wall-cell"/g)).toHaveLength(132);
    expect(markup.match(/class="fraction-wall-value"/g)).toHaveLength(132);
  });

  it("döljer alla bråktal i rutorna samtidigt", () => {
    const markup = renderToStaticMarkup(<SheetFractionWall colors showValues={false} />);

    expect(markup.match(/class="fraction-wall-cell"/g)).toHaveLength(66);
    expect(markup).not.toContain("fraction-wall-value");
    expect(markup).not.toContain('aria-label="1/2"');
  });

  it("visar bråk, namn och exakta eller avrundade decimalvärden", () => {
    const markup = renderToStaticMarkup(<SheetFractionDecimals />);

    expect(markup).toContain("Talformer");
    expect(markup).toContain("En hel");
    expect(markup).toContain("= 1");
    expect(markup).toContain("En halv eller hälften");
    expect(markup).toContain("En sjundedel");
    expect(markup).toContain("≈ 0,167");
    expect(markup).toContain("En elftedel");
    expect(markup).toContain("≈ 0,09");
    expect(markup).toContain("= 0,125");
    expect(markup).toContain('aria-label="1/11"');
    expect(markup).toContain('aria-label="1/1"');
    expect(markup.match(/role="row"/g)).toHaveLength(12);
    expect(markup.match(/class="fraction-wall-bar"/g)).toHaveLength(11);
  });

  it("visar exakt ett slumpat värde per rad i provläge", () => {
    const visibleColumns = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1];
    const markup = renderToStaticMarkup(<SheetFractionDecimals visibleColumns={visibleColumns} />);

    expect(markup.match(/aria-label="Tom svarsruta"/g)).toHaveLength(22);
    expect(markup.match(/class="fraction-wall-bar"/g)).toHaveLength(4);
    expect(markup).toContain("En halv eller hälften");
    expect(markup).not.toContain("En hel");
    expect(markup).toContain("≈ 0,33");
  });
});
