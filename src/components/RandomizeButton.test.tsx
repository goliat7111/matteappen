import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RandomizeButton } from "./RandomizeButton";

describe("RandomizeButton", () => {
  it("är kvadratisk och visar bara symbolen, men har ett namn för skärmläsare", () => {
    const markup = renderToStaticMarkup(<RandomizeButton label="Slumpa spel" />);

    expect(markup).toContain("size-9");
    expect(markup).toContain('aria-label="Slumpa spel"');
    expect(markup).toContain("<svg");
    expect(markup.replace(/<[^>]*>/g, "")).toBe("");
  });
});
