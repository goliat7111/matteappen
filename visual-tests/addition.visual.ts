import { expect, test } from "@playwright/test";

test("informationsymbolen visar förklaringen till slumpade decimaler", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();

  await page.getByRole("button", { name: "Information om slumpade decimaler" }).click();
  await expect(
    page.getByText(
      "Högst en term blir ett heltal; övriga får 1–3 decimaler utifrån sitt sifferantal.",
    ),
  ).toBeVisible();
});

test("additionsblad med 3 kolumner och 4 rader", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();

  const sheet = page.locator(".print-area > .a4-page.addsub-page");
  const tasks = sheet.locator(".own-setup-task");
  await expect(tasks).toHaveCount(12);
  const initialContent = await sheet.textContent();

  await page
    .getByRole("group", { name: "Utformning av elevblad" })
    .getByRole("button", { name: "Slumpa", exact: true })
    .evaluate((button) => {
      const originalRandom = Math.random;
      let seed = 123456789;
      Math.random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 0x100000000;
      };
      try {
        (button as HTMLButtonElement).click();
      } finally {
        Math.random = originalRandom;
      }
    });
  await expect.poll(() => sheet.textContent()).not.toBe(initialContent);

  const fontsLoaded = await page.evaluate(async () => {
    const fonts = await Promise.all([
      document.fonts.load('400 16px "Atkinson Hyperlegible"'),
      document.fonts.load('700 16px "Atkinson Hyperlegible"'),
      document.fonts.load('600 16px "Fraunces"'),
      document.fonts.load('400 16px "JetBrains Mono"'),
    ]);
    await document.fonts.ready;
    return fonts.every(
      (faces) => faces.length > 0 && faces.every((face) => face.status === "loaded"),
    );
  });
  expect(fontsLoaded).toBe(true);

  const layout = await sheet.evaluate((element) => {
    const grid = element.querySelector(".addsub-grid");
    if (!grid) throw new Error("Additionsbladets rutnät saknas");
    const sheetStyle = getComputedStyle(element);
    const gridStyle = getComputedStyle(grid);
    const rect = element.getBoundingClientRect();
    return {
      zoom: Number(sheetStyle.zoom),
      width: rect.width,
      height: rect.height,
      columns: gridStyle.gridTemplateColumns.split(" ").length,
      rows: gridStyle.gridTemplateRows.split(" ").length,
    };
  });
  expect(layout.zoom).toBe(1);
  expect(layout.width).toBeCloseTo((210 * 96) / 25.4, 0);
  expect(layout.height).toBeCloseTo((297 * 96) / 25.4, 0);
  expect(layout.columns).toBe(3);
  expect(layout.rows).toBe(4);
  await expect(sheet).toHaveScreenshot("addition-3x4.png");
});
