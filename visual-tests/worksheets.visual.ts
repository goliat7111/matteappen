import { expect, test, type Locator, type Page } from "@playwright/test";

async function prepareScreenshot(page: Page) {
  const loaded = await page.evaluate(async () => {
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
  expect(loaded).toBe(true);
  // The fixed navigation link is outside the sheet but can overlap its screenshot.
  await page
    .getByRole("link", { name: "Gå till startsidan" })
    .evaluate((element) => element.remove());
}

async function generateWithSeed(button: Locator, sheet: Locator) {
  const initialContent = await sheet.textContent();
  await button.evaluate((element) => {
    const originalRandom = Math.random;
    let seed = 123456789;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    try {
      (element as HTMLButtonElement).click();
    } finally {
      Math.random = originalRandom;
    }
  });
  await expect.poll(() => sheet.textContent()).not.toBe(initialContent);
}

async function checkSheet(sheet: Locator, gridSelector: string, columns: number, rows: number) {
  await expect
    .poll(() => sheet.evaluate((element) => Number(getComputedStyle(element).zoom)))
    .toBe(1);
  const layout = await sheet.evaluate((element, selector) => {
    const grid = element.querySelector(selector);
    if (!grid) throw new Error(`Rutnät saknas: ${selector}`);
    const style = getComputedStyle(grid);
    const rect = element.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      columns: style.gridTemplateColumns.split(" ").length,
      rows: style.gridTemplateRows.split(" ").length,
    };
  }, gridSelector);
  expect(layout.width).toBeCloseTo((210 * 96) / 25.4, 0);
  expect(layout.height).toBeCloseTo((297 * 96) / 25.4, 0);
  expect(layout.columns).toBe(columns);
  expect(layout.rows).toBe(rows);
}

async function multiplicationFactors(sheet: Locator) {
  return sheet.locator(".multiplication-answer-grid").evaluateAll((grids) =>
    grids.map((grid) =>
      [2, 3].map((row) =>
        Array.from(grid.children)
          .filter(
            (element) =>
              element instanceof HTMLElement &&
              element.classList.contains("text-sheet-ink") &&
              element.style.gridRow === String(row),
          )
          .map((element) => element.textContent?.trim() ?? "")
          .join("")
          .replace("×", ""),
      ),
    ),
  );
}

test("additionsbladets motsvarande facit", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await generateWithSeed(page.getByRole("button", { name: "Ny slumpad variant" }), sheets.first());
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  const operands = (sheet: Locator) =>
    sheet.locator(".addsub-setup").evaluateAll((setups) =>
      setups.map((setup) =>
        Array.from(setup.children)
          .filter(
            (element) =>
              element instanceof HTMLElement &&
              element.classList.contains("addsub-cell") &&
              ["3", "4"].includes(element.style.gridRow),
          )
          .map((element) => element.textContent?.trim() ?? "")
          .join(""),
      ),
    );
  expect(await operands(sheets.first())).toEqual(await operands(sheets.last()));
  await prepareScreenshot(page);
  await checkSheet(sheets.last(), ".addsub-grid", 3, 4);
  await expect(sheets.last()).toHaveScreenshot("addition-facit-3x4.png");
});

test("bråkblad och facit med 3 kolumner och 4 rader", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Addera bråk Egna/ }).click();
  const sheets = page.locator(".print-area > .a4-page.fraction-add-page");
  await expect(sheets.first().locator(".fraction-add-task")).toHaveCount(12);
  await generateWithSeed(page.getByRole("button", { name: "Slumpa uppgifter" }), sheets.first());
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(key.locator(".fraction-add-task")).toHaveCount(12);
  await expect(sheet.locator(".fraction-add-answer-line")).toHaveCount(12);
  await expect(key.locator(".fraction-add-expression--answer")).toHaveCount(12);
  const terms = (element: Locator) =>
    element
      .locator(".fraction-add-expression:not(.fraction-add-expression--answer) .fraction-add-term")
      .allTextContents();
  expect(await terms(sheet)).toEqual(await terms(key));
  await prepareScreenshot(page);
  await checkSheet(sheet, ".fraction-add-grid", 3, 4);
  await checkSheet(key, ".fraction-add-grid", 3, 4);
  await expect(sheet).toHaveScreenshot("brak-elevblad-3x4.png");
  await expect(key).toHaveScreenshot("brak-facit-3x4.png");
});

test("multiplikationsblad och facit med 3 kolumner och 4 rader", async ({ page }) => {
  await page.goto("/multiplikation");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Mult. uppställning" }).click();
  const sheets = page.locator(".print-area > .a4-page.exercise-twelve-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await generateWithSeed(page.getByRole("button", { name: "Ny slumpad variant" }), sheets.first());
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(key.locator(".own-setup-task")).toHaveCount(12);
  expect(await multiplicationFactors(sheet)).toEqual(await multiplicationFactors(key));
  await prepareScreenshot(page);
  await checkSheet(sheet, ".exercise-twelve-grid", 3, 4);
  await checkSheet(key, ".exercise-twelve-grid", 3, 4);
  await expect(sheet).toHaveScreenshot("multiplikation-elevblad-3x4.png");
  await expect(key).toHaveScreenshot("multiplikation-facit-3x4.png");
});

test("multiplikation Clean med två 2x3-blad och motsvarande facit", async ({ page }) => {
  await page.goto("/multiplikation");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Mult. uppställning" }).click();
  const sheets = page.locator(".print-area > .a4-page.exercise-twelve-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await generateWithSeed(page.getByRole("button", { name: "Ny slumpad variant" }), sheets.first());
  await page.getByRole("button", { name: "Clean", exact: true }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(3);
  const first = sheets.nth(0);
  const second = sheets.nth(1);
  const key = sheets.nth(2);
  await expect(first).toHaveClass(/clean-worksheet/);
  await expect(second).toHaveClass(/clean-worksheet/);
  await expect(first.locator(".own-setup-task")).toHaveCount(6);
  await expect(second.locator(".own-setup-task")).toHaveCount(6);
  await expect(key.locator(".own-setup-task")).toHaveCount(12);
  const expressions = [
    ...(await first.locator(".own-setup-expression").allTextContents()),
    ...(await second.locator(".own-setup-expression").allTextContents()),
  ].map((text) => text.replace(/\s/g, ""));
  const factors = await multiplicationFactors(key);
  expect(expressions).toEqual(
    factors.map(([top, bottom], index) => `${index + 1})${top}×${bottom}`),
  );
  await prepareScreenshot(page);
  await checkSheet(first, ".exercise-twelve-grid", 2, 3);
  await checkSheet(second, ".exercise-twelve-grid", 2, 3);
  await checkSheet(key, ".exercise-twelve-grid", 3, 4);
  await expect(first).toHaveScreenshot("multiplikation-clean-sida-1.png");
  await expect(second).toHaveScreenshot("multiplikation-clean-sida-2.png");
  await expect(key).toHaveScreenshot("multiplikation-clean-facit.png");
});

for (const { name, index, image } of [
  { name: "elevblad", index: 0, image: "addition-moment-42-elevblad.png" },
  { name: "facit", index: 1, image: "addition-moment-42-facit.png" },
]) {
  test(`Moment 42 – ${name}`, async ({ page }) => {
    await page.goto("/addition");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    await page.getByRole("button", { name: "Nivåbaserat" }).click();
    await page.getByLabel("Huvudnivå").selectOption("8");
    await page.getByRole("combobox", { name: "Moment", exact: true }).selectOption("42");

    const sheets = page.locator(".print-area > .a4-page.fraction-add-page");
    await expect(sheets.first().locator(".fraction-add-task")).toHaveCount(12);
    await generateWithSeed(
      page.getByRole("button", { name: "Ny slumpad variant" }),
      sheets.first(),
    );
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    await expect(sheets).toHaveCount(2);
    const sheet = sheets.first();
    const key = sheets.last();
    await expect(sheet.getByRole("heading", { name: "Addition", exact: true })).toBeVisible();
    await expect(key.getByRole("heading", { name: "Addition – Facit", exact: true })).toBeVisible();
    await expect(key.locator(".fraction-add-task")).toHaveCount(12);
    await expect(sheet.locator(".fraction-add-answer-line")).toHaveCount(12);
    await expect(key.locator(".fraction-add-answer-line")).toHaveCount(0);

    const terms = await sheet.locator(".fraction-add-term").allTextContents();
    expect(terms).toHaveLength(24);
    expect(await key.locator(".fraction-add-term").allTextContents()).toEqual(terms);
    const answers: string[] = [];
    for (let i = 0; i < terms.length; i += 2) {
      expect(terms[i]).toMatch(/^−(?:[1-9]|1\d|20)$/);
      expect(terms[i + 1]).toMatch(/^\(−(?:[1-9]|1\d|20)\)$/);
      answers.push(`−${Number(terms[i]!.slice(1)) + Number(terms[i + 1]!.slice(2, -1))}`);
    }
    expect(
      await key.locator(".fraction-add-expression > span:last-child").allTextContents(),
    ).toEqual(answers);

    await prepareScreenshot(page);
    await checkSheet(sheet, ".fraction-add-grid", 3, 4);
    await checkSheet(key, ".fraction-add-grid", 3, 4);
    await expect(sheets.nth(index)).toHaveScreenshot(image);
  });
}
