import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { fractionCirclePages } from "@/lib/fraction-circles";
import { SheetFractionCircles } from "./SheetFractionCircles";

describe("bråkcirklar", () => {
  it("ger samma SVG-koordinater vid små skillnader mellan serverns och webbläsarens trigonometriska beräkningar", () => {
    const render = () =>
      renderToStaticMarkup(
        <SheetFractionCircles
          fractions={[
            { n: 1, d: 11 },
            { n: 1, d: 12 },
          ]}
          colors
          shaded
          showValues
        />,
      );
    const expected = render();
    const sin = Math.sin;
    const cos = Math.cos;
    const sinSpy = vi.spyOn(Math, "sin").mockImplementation((angle) => sin(angle) + 1e-14);
    const cosSpy = vi.spyOn(Math, "cos").mockImplementation((angle) => cos(angle) - 1e-14);
    try {
      expect(render()).toBe(expected);
    } finally {
      sinSpy.mockRestore();
      cosSpy.mockRestore();
    }
  });

  it.each([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])(
    "ritar %i lika stora delar runt samma radie",
    (denominator) => {
      const markup = renderToStaticMarkup(
        <SheetFractionCircles fractions={[{ n: 1, d: denominator }]} colors shaded showValues />,
      );
      const ends = [...markup.matchAll(/<line[^>]*x2="([^"]+)" y2="([^"]+)"/g)].map((match) => [
        Number(match[1]),
        Number(match[2]),
      ]);
      expect(ends).toHaveLength(denominator);
      for (let i = 0; i < ends.length; i++) {
        const current = ends[i]!;
        const next = ends[(i + 1) % ends.length]!;
        expect(Math.hypot(current[0]! - 50, current[1]! - 50)).toBeCloseTo(48);
        expect(Math.hypot(current[0]! - next[0]!, current[1]! - next[1]!)).toBeCloseTo(
          2 * 48 * Math.sin(Math.PI / denominator),
        );
      }
    },
  );

  it("visar en markerad tolftedel i färg", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={[{ n: 1, d: 12 }]} colors shaded showValues />,
    );
    expect(markup).toContain('aria-label="1/12"');
    expect(markup).toContain('fill="#e3a9ba"');
    expect(markup.match(/<path /g)).toHaveLength(1);
  });

  it("delar cirkeln i lika stora sektorer och markerar täljaren", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={[{ n: 2, d: 3 }]} colors shaded showValues />,
    );
    expect(markup.match(/<path /g)).toHaveLength(2);
    expect(markup).toContain('aria-label="2/3"');
  });

  it("hanterar hela och tomma cirklar och kan dölja värde och markering", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[
          { n: 1, d: 1 },
          { n: 0, d: 2 },
        ]}
        colors={false}
        shaded
        showValues
      />,
    );
    expect(markup.match(/fill="#aaa"/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="1/1"');
    expect(markup).toContain('aria-label="0/2"');

    const hidden = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 2, d: 3 }]}
        colors
        shaded={false}
        showValues={false}
      />,
    );
    expect(hidden).not.toContain('aria-label="2/3"');
    expect(hidden).not.toContain("<path ");
    expect(hidden.match(/<line /g)).toHaveLength(3);
  });

  it("fortsätter på ett nytt blad efter tolv cirklar", () => {
    const fractions = Array.from({ length: 13 }, () => ({ n: 1, d: 2 }));
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={fractions} colors shaded showValues />,
    );
    expect(markup.match(/class="a4-page fraction-circles-page/g)).toHaveLength(2);
    expect(markup.match(/class="fraction-circle-svg"/g)).toHaveLength(13);
  });

  it("behåller ett utskrivbart blad även utan valda cirklar", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={[]} colors shaded showValues />,
    );
    expect(markup.match(/class="a4-page fraction-circles-page/g)).toHaveLength(1);
    expect(markup).not.toContain('class="fraction-circle-svg"');
  });

  it("visar tolv tomma cirklar utan indelning, markering eller bråktal", () => {
    const fractions = Array.from({ length: 12 }, () => ({ n: 1, d: 1 }));
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={fractions} colors shaded={false} showValues={false} />,
    );
    expect(markup.match(/class="fraction-circle-svg"/g)).toHaveLength(12);
    expect(markup).not.toContain('class="fraction-wall-value"');
    expect(markup).not.toContain("<line ");
    expect(markup).not.toContain("<path ");
    expect(markup.match(/<circle /g)).toHaveLength(24);
  });

  it("visar ett bråk större än ett med hela cirklar, rest och blandad form", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={[{ n: 5, d: 2 }]} colors shaded showValues />,
    );
    expect(markup.match(/class="fraction-circle-svg"/g)).toHaveLength(3);
    expect(markup.match(/fill="#f2bd79"/g)).toHaveLength(3);
    expect(markup.match(/<path /g)).toHaveLength(1);
    expect(markup).toContain('aria-label="5/2"');
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain("<span>2</span>");
  });

  it("visar ett helt resultat utan en extra tom cirkel eller rest", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles fractions={[{ n: 4, d: 2 }]} colors shaded showValues />,
    );
    expect(markup.match(/class="fraction-circle-svg"/g)).toHaveLength(2);
    expect(markup).not.toContain("<path ");
    expect(markup).toContain('aria-label="4/2"');
    expect(markup).not.toContain('aria-label="0/2"');
  });

  it("kan dölja blandad form och hela resultat utan att dölja bråken eller cirklarna", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[
          { n: 5, d: 2 },
          { n: 4, d: 2 },
        ]}
        colors
        shaded
        showValues
        showMixedForm={false}
      />,
    );
    expect(markup).toContain('aria-label="5/2"');
    expect(markup).toContain('aria-label="4/2"');
    expect(markup).not.toContain('aria-label="1/2"');
    expect(markup).not.toContain('<span aria-hidden="true">=</span>');
    expect(markup.match(/class="fraction-circle-svg"/g)).toHaveLength(5);
  });

  it("döljer även blandad form när bråktalen är dolda", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 5, d: 2 }]}
        colors
        shaded
        showValues={false}
        showMixedForm
      />,
    );
    expect(markup).not.toContain('class="fraction-circle-label"');
    expect(markup.match(/class="fraction-circle-svg"/g)).toHaveLength(3);
  });

  it("visar procent exakt eller avrundat tillsammans med bråk och blandad form", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[
          { n: 1, d: 8 },
          { n: 1, d: 3 },
          { n: 3, d: 2 },
        ]}
        colors
        shaded
        showValues
        showPercent
      />,
    );
    expect(markup).toContain("= 12,5 %");
    expect(markup).toContain("≈ 33,33 %");
    expect(markup).toContain("= 150 %");
    expect(markup).toContain('aria-label="3/2"');
    expect(markup).toContain('aria-label="1/2"');
  });

  it("kan visa bara procent, även för noll och avrundade värden", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[
          { n: 0, d: 2 },
          { n: 2, d: 3 },
        ]}
        colors
        shaded
        showValues={false}
        showPercent
      />,
    );
    expect(markup).toContain(">0 %</span>");
    expect(markup).toContain(">≈ 66,67 %</span>");
    expect(markup).not.toContain('class="fraction-wall-value"');
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])(
    "delar rektangeln i %i lika breda delar och markerar en del",
    (denominator) => {
      const markup = renderToStaticMarkup(
        <SheetFractionCircles
          fractions={[{ n: 1, d: denominator }]}
          shape="rectangle"
          colors
          shaded
          showValues
        />,
      );
      const lines = [...markup.matchAll(/<line x1="([^"]+)" y1="2" x2="([^"]+)"/g)];
      expect(lines).toHaveLength(denominator - 1);
      lines.forEach((line, index) => {
        expect(Number(line[1])).toBeCloseTo(2 + (96 * (index + 1)) / denominator);
        expect(Number(line[2])).toBeCloseTo(Number(line[1]));
      });
      const fillWidth = markup.match(/<rect x="2" y="2" width="([^"]+)" height="56" fill="#/);
      expect(Number(fillWidth?.[1])).toBeCloseTo(96 / denominator);
      expect(markup).toContain("Bråkrektanglar");
      expect(markup).toContain('viewBox="0 0 100 60"');
    },
  );

  it("visar större bråk, blandad form och procent med samma rektanglar", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 5, d: 2 }]}
        shape="rectangle"
        colors
        shaded
        showValues
        showPercent
      />,
    );
    expect(markup.match(/class="fraction-rectangle-svg"/g)).toHaveLength(3);
    expect(markup.match(/width="96" height="56" fill="#f2bd79"/g)).toHaveLength(2);
    expect(markup).toContain('width="48" height="56" fill="#f2bd79"');
    expect(markup).toContain('aria-label="5/2"');
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain("= 250 %");
  });

  it("kan visa tomma och svartvita rektanglar utan etiketter", () => {
    const blank = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 1, d: 1 }]}
        shape="rectangle"
        colors={false}
        shaded={false}
        showValues={false}
      />,
    );
    expect(blank).not.toContain('fill="#aaa"');
    expect(blank).not.toContain("<line ");
    expect(blank).not.toContain('class="fraction-circle-label"');
    const monochrome = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 1, d: 3 }]}
        shape="rectangle"
        colors={false}
        shaded
        showValues={false}
      />,
    );
    expect(monochrome).toContain('fill="#aaa"');
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])(
    "visar %i symboler med mellanrum i rader och kolumner",
    (denominator) => {
      const markup = renderToStaticMarkup(
        <SheetFractionCircles
          fractions={[{ n: 1, d: denominator }]}
          shape="symbols"
          colors
          shaded
          showValues
        />,
      );
      const symbols = [
        ...markup.matchAll(/<image x="([^"]+)" y="([^"]+)" width="16" height="16" href="([^"]+)"/g),
      ];
      expect(symbols).toHaveLength(denominator);
      expect(symbols.filter((symbol) => symbol[3]?.endsWith("-color.png"))).toHaveLength(1);
      expect(symbols.filter((symbol) => symbol[3]?.endsWith("-outline.png"))).toHaveLength(
        denominator - 1,
      );
      for (let i = 0; i < symbols.length; i++) {
        for (let j = i + 1; j < symbols.length; j++) {
          const dx = Math.abs(Number(symbols[i]![1]) - Number(symbols[j]![1]));
          const dy = Math.abs(Number(symbols[i]![2]) - Number(symbols[j]![2]));
          expect(dx >= 20 || dy >= 20).toBe(true);
        }
      }
    },
  );

  it.each([
    [4, [2, 2]],
    [5, [3, 2]],
    [6, [3, 3]],
    [7, [4, 3]],
    [8, [4, 4]],
    [9, [3, 3, 3]],
    [10, [5, 5]],
    [11, [4, 4, 3]],
    [12, [4, 4, 4]],
  ])("ordnar %i symboler så rektangulärt som möjligt", (denominator, expectedRows) => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 1, d: denominator }]}
        shape="symbols"
        colors
        shaded
        showValues
      />,
    );
    const squares = [...markup.matchAll(/<image x="[^"]+" y="([^"]+)" width="16"/g)];
    const rows = new Map<string, number>();
    for (const square of squares) {
      const y = square[1]!;
      rows.set(y, (rows.get(y) ?? 0) + 1);
    }
    expect([...rows.values()]).toEqual(expectedRows);
  });

  it("visar hela grupper och rest för bråk större än ett", () => {
    const markup = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 5, d: 2 }]}
        shape="symbols"
        colors
        shaded
        showValues
        showPercent
      />,
    );
    expect(markup.match(/class="fraction-symbols-svg"/g)).toHaveLength(3);
    expect(markup.match(/horse-color.png/g)).toHaveLength(5);
    expect(markup.match(/horse-outline.png/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="5/2"');
    expect(markup).toContain('aria-label="1/2"');
    expect(markup).toContain("= 250 %");
  });

  it("kan visa symboler utan markering och värden eller med svartvit markering", () => {
    const blank = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 0, d: 3 }]}
        shape="symbols"
        colors={false}
        shaded={false}
        showValues={false}
      />,
    );
    expect(blank.match(/star-outline.png/g)).toHaveLength(3);
    expect(blank).not.toContain('class="fraction-circle-label"');
    const monochrome = renderToStaticMarkup(
      <SheetFractionCircles
        fractions={[{ n: 2, d: 3 }]}
        shape="symbols"
        colors={false}
        shaded
        showValues={false}
      />,
    );
    expect(monochrome.match(/star-gray.png/g)).toHaveLength(2);
    expect(monochrome.match(/star-outline.png/g)).toHaveLength(1);
  });

  it("håller ihop cirklar för samma bråk på ett blad", () => {
    const pages = fractionCirclePages([
      { n: 1, d: 2 },
      { n: 12, d: 1 },
      { n: 3, d: 2 },
    ]);
    expect(pages).toHaveLength(3);
    expect(pages.map((page) => page.map(({ count }) => count))).toEqual([[1], [12], [2]]);
    expect(pages[1]![0]).toMatchObject({ rows: 4, columns: 3, row: 0, column: 0 });
  });
});
