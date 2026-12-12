import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getRouter } from "@/router";
import { Route as additionRoute } from "@/routes/addition";
import { Route as subtractionRoute } from "@/routes/subtraktion";
import { Route as templatesRoute } from "@/routes/mallar";

async function renderRoute(path: string) {
  const router = getRouter();
  router.update({
    history: createMemoryHistory({ initialEntries: [path] }),
    context: router.options.context,
  });
  await router.load();
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

describe("bråkens direktlänkar", () => {
  it.each(["/addition?exercise=fractions", "/subtraktion?exercise=fractions"])(
    "öppnar bråkövningen på %s utan att slumpa på servern",
    async (path) => {
      const markup = await renderRoute(path);
      expect(markup).toContain("Skapar bråkuppgifter");
      expect(markup).not.toContain("Välj en additionsövning");
      expect(markup).not.toContain("Välj en subtraktionsövning");
    },
  );

  it.each([
    ["fraction-wall", "Bråk-planket"],
    ["fraction-circles", "Bråkcirklar"],
    ["fraction-rectangles", "Bråkrektanglar"],
    ["fraction-symbols", "Bråk med symboler"],
    ["fraction-decimals", "Talformer"],
  ])("öppnar mallen %s direkt", async (template, heading) => {
    const markup = await renderRoute(`/mallar?template=${template}`);
    expect(markup).toContain(heading);
    expect(markup).toContain("print-area");
  });

  it("rensar okända parametrar så att vanliga menyer visas", () => {
    for (const route of [additionRoute, subtractionRoute]) {
      const validate = route.options.validateSearch;
      if (typeof validate !== "function") throw new Error("Sökvalidering saknas.");
      expect(validate({ exercise: "unknown" })).toEqual({ exercise: undefined });
    }
    const validate = templatesRoute.options.validateSearch;
    if (typeof validate !== "function") throw new Error("Sökvalidering saknas.");
    expect(validate({ template: "unknown" })).toEqual({ template: undefined });
  });
});
