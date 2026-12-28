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
  it("visar den fristående bråkförståelsen utan att ersätta äldre övningar", async () => {
    const overview = await renderRoute("/brak");
    expect(overview).toContain('href="/brakforstaelse"');
    expect(overview).toContain("Addera bråk");
    expect(overview).toContain("Subtrahera bråk");
    const sheet = await renderRoute("/brakforstaelse");
    expect(sheet).toContain("Bråkförståelse");
    expect(sheet).toContain('data-moment="B01"');
    expect(sheet).toContain('aria-label="Slumpa"');
    expect(sheet).not.toContain("Slumpa</button>");
  });

  it("visar den nivåbaserade bråkadditionen som en separat övning", async () => {
    const overview = await renderRoute("/brak");
    expect(overview).toContain('href="/brakaddition-nivaer"');
    expect(overview).toContain("Addera bråk");
    const sheet = await renderRoute("/brakaddition-nivaer");
    expect(sheet).toContain("Nivåbaserad bråkaddition");
    expect(sheet).toContain('data-moment="A01"');
    expect(sheet).toContain('aria-label="Slumpa"');
    expect(sheet).not.toContain("Slumpa</button>");
  });

  it("visar nivåbaserad bråksubtraktion utan att ersätta tidigare övningar", async () => {
    const overview = await renderRoute("/brak");
    expect(overview).toContain('href="/braksubtraktion-nivaer"');
    expect(overview).toContain("Subtrahera bråk");
    const sheet = await renderRoute("/braksubtraktion-nivaer");
    expect(sheet).toContain("Nivåbaserad bråksubtraktion");
    expect(sheet).toContain('data-moment="S01"');
    expect(sheet).toContain('aria-label="Slumpa"');
    expect(sheet).not.toContain("Slumpa</button>");
  });

  it("visar nivåbaserad bråkmultiplikation som en separat övning", async () => {
    const overview = await renderRoute("/brak");
    expect(overview).toContain('href="/brakmultiplikation-nivaer"');
    expect(overview).toContain('href="/brakaddition-nivaer"');
    expect(overview).toContain('href="/braksubtraktion-nivaer"');
    const sheet = await renderRoute("/brakmultiplikation-nivaer");
    expect(sheet).toContain("Nivåbaserad bråkmultiplikation");
    expect(sheet).toContain('data-moment="M01"');
    expect(sheet).toContain('aria-label="Slumpa"');
    expect(sheet).not.toContain("Slumpa</button>");
  });

  it("visar nivåbaserad bråkdivision som en separat övning", async () => {
    const overview = await renderRoute("/brak");
    expect(overview).toContain('href="/brakdivision-nivaer"');
    expect(overview).toContain('href="/brakmultiplikation-nivaer"');
    const sheet = await renderRoute("/brakdivision-nivaer");
    expect(sheet).toContain("Nivåbaserad bråkdivision");
    expect(sheet).toContain('data-moment="D01"');
    expect(sheet).toContain('aria-label="Slumpa"');
    expect(sheet).not.toContain("Slumpa</button>");
  });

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
