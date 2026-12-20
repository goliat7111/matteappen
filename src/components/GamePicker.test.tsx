import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { GamePicker, GameQuickNavigation, type GameFilter } from "./GamePicker";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
}));

function renderFilter(filter: GameFilter) {
  return renderToStaticMarkup(
    <>
      <GameQuickNavigation filter={filter} onFilterChange={() => {}} />
      <GamePicker filter={filter} />
    </>,
  );
}

describe("filtrering av spelkatalogen", () => {
  it("visar bara tavelspel i både översikt och snabblista", () => {
    const markup = renderFilter("board");
    expect(markup).toContain("PLING-PLONG matematik");
    expect(markup).toContain("Först till 21");
    expect(markup).not.toContain("Mattebingo");
    expect(markup).not.toContain("Bråk, decimaler och procent");
  });

  it("visar utskrivbara spel, inklusive spel som också fungerar på tavlan", () => {
    const markup = renderFilter("print");
    expect(markup).toContain("Mattebingo");
    expect(markup).toContain("Bingobrickor");
    expect(markup).toContain("Först till 21");
    expect(markup).not.toContain("PLING-PLONG matematik");
  });

  it("återställer alla spel och ämnesrubriker", () => {
    const markup = renderFilter("all");
    expect(markup).toContain("Mattebingo");
    expect(markup).toContain("PLING-PLONG matematik");
    expect(markup).toContain("Bråk, decimaler och procent");
  });
});

describe("sökning i spelkatalogen", () => {
  it("visar en märkt sökruta", () => {
    const markup = renderFilter("all");
    expect(markup).toContain('for="game-search"');
    expect(markup).toContain('type="search"');
  });
});
