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
  await expect(button).toHaveAccessibleName("Slumpa");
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

    if (!grid) {
      throw new Error(`Rutnät saknas: ${selector}`);
    }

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
  await generateWithSeed(
    page.getByRole("group", { name: "Utformning av elevblad" }).getByRole("button", {
      name: "Slumpa",
      exact: true,
    }),
    sheets.first(),
  );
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
  await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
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
  await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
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
  await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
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
    await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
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

async function addSubOperands(sheet: Locator, termCount: number) {
  return sheet.locator(".addsub-setup").evaluateAll(
    (setups, count) =>
      setups.map((setup) =>
        Array.from({ length: count }, (_, index) =>
          Array.from(setup.children)
            .filter(
              (element) =>
                element instanceof HTMLElement &&
                element.classList.contains("addsub-cell") &&
                element.style.gridRow === String(index + 3) &&
                /^\d$/.test(element.textContent?.trim() ?? ""),
            )
            .map((element) => element.textContent?.trim() ?? "")
            .join(""),
        ),
      ),
    termCount,
  );
}

async function displayedAddSubOperands(sheet: Locator) {
  return (await sheet.locator(".own-setup-expression").allTextContents()).map(
    (expression) => expression.replace(/^\d+\)\s*/, "").match(/\d+/g) ?? [],
  );
}

test("Addition: växlingsvalet gäller alla uppgifter och facit", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets).toHaveCount(2);
  for (const terms of [2, 3]) {
    await page.getByRole("button", { name: `${terms} tal`, exact: true }).click();
    for (const regroup of [false, true]) {
      await page.getByRole("button", { name: regroup ? "Med växling" : "Utan växling" }).click();
      await expect(
        page.getByText(
          regroup
            ? "Uppgift 1–3: en minnessiffra. Uppgift 4–9: en eller två. Uppgift 10–12: tre."
            : "Ingen talsort ger någon minnessiffra.",
        ),
      ).toBeVisible();
      await expect
        .poll(async () => {
          const operands = await addSubOperands(sheets.first(), terms);
          return operands.filter((values, index) => {
            let carry = 0;
            let carries = 0;
            for (
              let column = 0;
              column < Math.max(...values.map((value) => value.length));
              column++
            ) {
              const sum = values.reduce(
                (total, value) => total + Number(value[value.length - 1 - column] ?? 0),
                carry,
              );
              carry = Math.floor(sum / 10);
              if (sum >= 10) carries++;
            }
            return carries === (regroup ? [1, 1, 1, 1, 2, 1, 2, 1, 2, 3, 3, 3][index] : 0);
          }).length;
        })
        .toBe(12);
      expect(await addSubOperands(sheets.first(), terms)).toEqual(
        await addSubOperands(sheets.last(), terms),
      );
    }
  }
  for (const sheet of await sheets.all()) {
    const positions = await sheet.locator(".own-setup-task").evaluateAll((tasks) =>
      tasks.map((task) => {
        const box = task.getBoundingClientRect();
        return { x: Math.round(box.x), y: Math.round(box.y) };
      }),
    );
    expect(positions).toHaveLength(12);
    for (let row = 0; row < 4; row++) {
      const current = positions.slice(row * 3, row * 3 + 3);
      expect(new Set(current.map((position) => position.y)).size).toBe(1);
      expect(current[0]!.x).toBeLessThan(current[1]!.x);
      expect(current[1]!.x).toBeLessThan(current[2]!.x);
      if (row > 0) expect(current[0]!.y).toBeGreaterThan(positions[(row - 1) * 3]!.y);
    }
  }
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });
  await page.getByLabel("Siffror till").selectOption("2");
  await expect(page.getByRole("alert")).toContainText("Tre minnessiffror kräver minst tre siffror");
  await expect(page.getByRole("button", { name: "Skriv ut" })).toBeDisabled();
  await page.getByRole("button", { name: "Utan växling" }).click();
  await expect(sheets).toHaveCount(2);
  await page.getByRole("button", { name: "Med växling" }).click();
  await page.getByLabel("Siffror till").selectOption("3");
  await page.getByLabel("Siffror från").selectOption("3");
  await expect(sheets).toHaveCount(2);
  await page
    .getByRole("group", { name: "Utformning av elevblad" })
    .getByRole("button", { name: "Slumpa", exact: true })
    .evaluate((element) => {
      const original = Math.random;
      Math.random = () => 0;
      try {
        (element as HTMLButtonElement).click();
      } finally {
        Math.random = original;
      }
    });
  await expect(page.getByRole("alert")).toContainText("matchar valet av växling");
  await expect(page.getByRole("button", { name: "Skriv ut" })).toBeDisabled();
  await page.getByRole("button", { name: "Slumpa", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(sheets).toHaveCount(2);
});

test("Addition: tre femsiffriga tal med egen uppställning ryms på åtta rutor", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "3 tal", exact: true }).click();
  await page.getByLabel("Siffror från").selectOption("5");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets).toHaveCount(2);
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);

  await page.getByRole("button", { name: "Ej uppställning", exact: true }).click();
  for (const sheet of await sheets.all()) {
    await expect(sheet.locator(".own-setup-task")).toHaveCount(8);
    await expect(sheet).toContainText("av 8");
    await expectTasksInsideSheet(sheet, ".own-setup-task");
    const layout = await sheet.locator(".addsub-grid").evaluate((grid) => {
      const style = getComputedStyle(grid);
      return {
        columns: style.gridTemplateColumns.split(" ").length,
        rows: style.gridTemplateRows.split(" ").length,
        overflow: [...grid.querySelectorAll(".own-setup-expression")].some(
          (expression) => expression.scrollWidth > expression.clientWidth + 1,
        ),
      };
    });
    expect(layout).toEqual({ columns: 2, rows: 4, overflow: false });
  }
  await expect(page.getByText("8 uppgifter · 4 rader × 2 kolumner.")).toBeVisible();
  expect(await displayedAddSubOperands(sheets.first())).toEqual(
    await addSubOperands(sheets.last(), 3),
  );
  const operands = await addSubOperands(sheets.last(), 3);
  const answers = await sheets
    .last()
    .locator(".addsub-setup")
    .evaluateAll((setups) =>
      setups.map((setup) =>
        Number(
          [...setup.querySelectorAll(".is-answer")]
            .map((cell) => cell.textContent?.trim() ?? "")
            .join(""),
        ),
      ),
    );
  expect(answers).toEqual(
    operands.map((values) => values.reduce((sum, value) => sum + Number(value), 0)),
  );
  expect(
    operands.map((values) => {
      let carry = 0;
      let count = 0;
      for (let column = 0; column < 5; column++) {
        const sum = values.reduce(
          (total, value) => total + Number(value[value.length - 1 - column] ?? 0),
          carry,
        );
        carry = Math.floor(sum / 10);
        if (carry > 0) count++;
      }
      return count;
    }),
  ).toEqual([1, 1, 1, 2, 1, 2, 3, 3]);
  const original = await displayedAddSubOperands(sheets.first());
  await page.getByRole("button", { name: "Utan rutnät" }).click();
  await expect(sheets.first().locator(".addsub-box--grid")).toHaveCount(0);
  expect(await displayedAddSubOperands(sheets.first())).toEqual(original);
  await page.getByRole("button", { name: "Med rutnät" }).click();
  await page.getByLabel("Siffror från").selectOption("4");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
  await page.getByLabel("Siffror till").selectOption("4");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await page.getByLabel("Siffror till").selectOption("5");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);

  await page.getByRole("button", { name: "Utan växling" }).click();
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
  await page.getByRole("button", { name: "Med växling" }).click();
  await page.getByRole("button", { name: "Decimaltal", exact: true }).click();
  await page.getByLabel("Antal decimaler").selectOption("3");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
  expect(
    await sheets
      .first()
      .locator(".own-setup-expression")
      .evaluateAll((items) => items.some((item) => item.scrollWidth > item.clientWidth + 1)),
  ).toBe(false);
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });

  await page.getByRole("button", { name: "Clean", exact: true }).click();
  await expect(sheets).toHaveCount(3);
  await expect(sheets.nth(0).locator(".own-setup-task")).toHaveCount(6);
  await expect(sheets.nth(1).locator(".own-setup-task")).toHaveCount(2);
  await expect(sheets.nth(2).locator(".own-setup-task")).toHaveCount(8);
  await page.getByRole("button", { name: "Rutnät", exact: true }).click();
  await page.getByRole("button", { name: "2 tal", exact: true }).click();
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await page.getByRole("button", { name: "3 tal", exact: true }).click();
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
  await page.getByRole("button", { name: "Uppställning", exact: true }).click();
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
});

test("SheetAddSub: subtraktion med uppställning och facit", async ({ page }) => {
  await page.goto("/subtraktion");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await generateWithSeed(
    page.getByRole("group", { name: "Utformning av elevblad" }).getByRole("button", {
      name: "Slumpa",
      exact: true,
    }),
    sheets.first(),
  );
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(key.locator(".own-setup-task")).toHaveCount(12);
  await expect(sheet.locator(".addsub-setup")).toHaveCount(12);
  await expect(key.locator(".addsub-setup")).toHaveCount(12);
  expect(await addSubOperands(sheet, 2)).toEqual(await addSubOperands(key, 2));
  await prepareScreenshot(page);
  await checkSheet(sheet, ".addsub-grid", 3, 4);
  await checkSheet(key, ".addsub-grid", 3, 4);
  await expect(sheet).toHaveScreenshot("subtraktion-elevblad-3x4.png");
  await expect(key).toHaveScreenshot("subtraktion-facit-3x4.png");
});

test("Sifferantalet börjar på två i addition och subtraktion", async ({ page }) => {
  for (const path of ["/addition", "/subtraktion"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    const from = page.getByLabel("Siffror från");
    await expect(from).toHaveValue("2");
    await expect(page.getByLabel("Siffror till")).toHaveValue("3");
    await expect(page.getByRole("alert")).toHaveCount(0);
    const sheet = page.locator(".print-area > .a4-page.addsub-page").first();
    await expect(sheet.locator(".own-setup-task")).toHaveCount(12);
    const operands = await addSubOperands(sheet, 2);
    expect(operands.flat().every((value) => Number(value) >= 10 && Number(value) <= 999)).toBe(
      true,
    );
    await from.selectOption("3");
    await page.getByRole("button", { name: "Decimaltal", exact: true }).click();
    await expect(from).toHaveValue("3");
  }
});

test("Decimalinställningen ligger högerställd bredvid sifferantalet", async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/addition", "/subtraktion"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
      await page.getByRole("button", { name: "Decimaltal", exact: true }).click();

      const digits = page.getByRole("group", { name: "Antal siffror per tal" });
      const rowBox = await digits.locator("..").boundingBox();
      const heading = digits.locator("legend");
      const decimalCount = page.getByLabel("Antal decimaler");
      const decimalHeading = page.getByText("Antal decimaler", { exact: true });
      const headingBox = await heading.boundingBox();
      const digitsBox = await digits.boundingBox();
      const decimalHeadingBox = await decimalHeading.boundingBox();
      const decimalBox = await decimalCount.boundingBox();
      if (!rowBox || !headingBox || !digitsBox || !decimalHeadingBox || !decimalBox) {
        throw new Error("Decimalinställningarnas position kunde inte mätas.");
      }

      expect(Math.abs(headingBox.x - rowBox.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(headingBox.y - decimalHeadingBox.y)).toBeLessThanOrEqual(1);
      expect(digitsBox.x + digitsBox.width).toBeLessThanOrEqual(decimalHeadingBox.x);
      expect(decimalBox.y).toBeGreaterThanOrEqual(decimalHeadingBox.y + decimalHeadingBox.height);
      expect(decimalBox.y - decimalHeadingBox.y - decimalHeadingBox.height).toBeLessThanOrEqual(8);
      expect(
        Math.abs(decimalBox.x + decimalBox.width - decimalHeadingBox.x - decimalHeadingBox.width),
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(decimalBox.x + decimalBox.width - rowBox.x - rowBox.width),
      ).toBeLessThanOrEqual(1);
      expect(decimalBox.x + decimalBox.width).toBeLessThanOrEqual(width);

      await decimalCount.selectOption("slumpa-decimaler");
      await expect(
        page.getByText("Varje term får ett slumpat antal decimaler (1–3)."),
      ).toBeVisible();
      await page.getByRole("button", { name: "Elevblad + facit" }).click();
      const sheets = page.locator(".print-area > .a4-page.addsub-page");
      await expect(sheets).toHaveCount(2);
      expect(await addSubOperands(sheets.first(), 2)).toEqual(
        await addSubOperands(sheets.last(), 2),
      );
    }
  }
});

test("Slumpknappen ligger på samma rad som rubriken i addition och subtraktion", async ({
  page,
}) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/addition", "/subtraktion"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
      const designGroup = page.getByRole("group", { name: "Utformning av elevblad" });
      const heading = designGroup.getByText("Utformning av elevblad", { exact: true });
      const randomizeButton = designGroup.getByRole("button", { name: "Slumpa", exact: true });
      const cleanButton = designGroup.getByRole("button", { name: "Clean", exact: true });
      const headingBox = await heading.boundingBox();
      const randomizeBox = await randomizeButton.boundingBox();
      const cleanBox = await cleanButton.boundingBox();
      if (!headingBox || !randomizeBox || !cleanBox) {
        throw new Error("Rubrik eller knappar saknas.");
      }
      expect(randomizeBox.x).toBeGreaterThanOrEqual(headingBox.x + headingBox.width);
      expect(randomizeBox.y).toBeLessThan(headingBox.y + headingBox.height);
      expect(randomizeBox.y + randomizeBox.height).toBeGreaterThan(headingBox.y);
      expect(randomizeBox.y + randomizeBox.height).toBeLessThanOrEqual(cleanBox.y);
      expect(randomizeBox.x + randomizeBox.width).toBeLessThanOrEqual(width);
      await expect(randomizeButton).toHaveCSS("background-color", "rgb(0, 204, 153)");

      const sheets = page.locator(".print-area > .a4-page.addsub-page");
      await generateWithSeed(randomizeButton, sheets.first());
      await page.getByRole("button", { name: "Elevblad + facit" }).click();
      await expect(sheets).toHaveCount(2);
      expect(await addSubOperands(sheets.first(), 2)).toEqual(
        await addSubOperands(sheets.last(), 2),
      );
    }
  }
});

test("Tre decimaler använder fyrsiffriga termer utan att ändra två decimaler", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Decimaltal", exact: true }).click();

  const decimalCount = page.getByLabel("Antal decimaler");
  await expect(decimalCount.locator('option[value="slumpa-decimaler"]')).toHaveText("Slumpa");
  await decimalCount.selectOption("3");
  await expect(page.getByLabel("Siffror från")).toHaveValue("4");
  await expect(page.getByLabel("Siffror till")).toHaveValue("4");

  await page.getByRole("button", { name: "Ej uppställning", exact: true }).click();
  const expressions = await page.locator(".print-area .own-setup-expression").allTextContents();
  expect(expressions).toHaveLength(12);
  for (const expression of expressions) {
    const terms = expression.match(/\d+,\d+/g) ?? [];
    expect(terms).toHaveLength(2);
    for (const term of terms) expect(term.split(",")[1]).toHaveLength(3);
  }

  await decimalCount.selectOption("2");
  await expect(page.getByLabel("Siffror från")).toHaveValue("2");
  await expect(page.getByLabel("Siffror till")).toHaveValue("3");
  await decimalCount.selectOption({ label: "Slumpa" });
  await expect(decimalCount).toHaveValue("slumpa-decimaler");
});

test("Slumpknappar använder appens gemensamma färg", async ({ page }) => {
  await page.goto("/sannolikhet");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button", { name: "Nya slumpade frågor" }).first()).toHaveCSS(
    "background-color",
    "rgb(0, 204, 153)",
  );

  await page.goto("/bingobrickor");
  await expect(page.getByRole("button", { name: "Skapa bingobrickor" })).toHaveCSS(
    "background-color",
    "rgb(0, 204, 153)",
  );
});

test("Slumpa-knappar visar bara en symbol och behåller sitt tillgängliga namn", async ({
  page,
}) => {
  for (const path of [
    "/division",
    "/multiplikation",
    "/blandade-mallar?worksheet=pyramids",
    "/brakforstaelse",
    "/brakaddition-nivaer",
    "/funktionsmaskinen",
  ]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    if (path === "/funktionsmaskinen") {
      await page.getByRole("button", { name: "2. Elevblad" }).click();
    }
    const button = page.getByRole("button", { name: "Slumpa", exact: true });
    await expect(button).toBeVisible();
    await expect(button).toHaveText("");
    await expect(button).toHaveAttribute("title", "Slumpa");
    await expect(button.locator('svg[aria-hidden="true"]')).toHaveCount(1);
    await button.click();
  }
});

test("SheetAddSub: egen uppställning med och utan rutnät samt facit", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await generateWithSeed(
    page.getByRole("group", { name: "Utformning av elevblad" }).getByRole("button", {
      name: "Slumpa",
      exact: true,
    }),
    sheets.first(),
  );
  await page.getByRole("button", { name: "Ej uppställning", exact: true }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(sheet.locator(".addsub-box--own.addsub-box--grid")).toHaveCount(12);
  await expect(sheet.locator(".addsub-setup")).toHaveCount(0);
  await expect(key.locator(".addsub-setup")).toHaveCount(12);
  expect(await displayedAddSubOperands(sheet)).toEqual(await addSubOperands(key, 2));
  await prepareScreenshot(page);
  await checkSheet(sheet, ".addsub-grid", 3, 4);
  await checkSheet(key, ".addsub-grid", 3, 4);
  await expect(sheet).toHaveScreenshot("addition-egen-uppstallning-med-rutnat.png");
  await expect(key).toHaveScreenshot("addition-egen-uppstallning-facit.png");
  await page.getByRole("button", { name: "Utan rutnät" }).click();
  await expect(sheet.locator(".addsub-box--own")).toHaveCount(12);
  await expect(sheet.locator(".addsub-box--grid")).toHaveCount(0);
  await expect(sheet).toHaveScreenshot("addition-egen-uppstallning-utan-rutnat.png");
});

test("SheetAddSub: två Clean-elevblad med motsvarande facit", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await generateWithSeed(
    page.getByRole("group", { name: "Utformning av elevblad" }).getByRole("button", {
      name: "Slumpa",
      exact: true,
    }),
    sheets.first(),
  );
  const originalOperands = await addSubOperands(sheets.first(), 2);
  await page.getByRole("button", { name: "Clean", exact: true }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(3);
  const first = sheets.nth(0);
  const second = sheets.nth(1);
  const key = sheets.last();
  const expectedNumbers = Array.from({ length: 12 }, (_, index) => `${index + 1})`);
  for (const sheet of [first, second]) {
    await expect(sheet).toHaveClass(/clean-worksheet/);
    await expect(sheet.locator(".own-setup-task")).toHaveCount(6);
    await expect(sheet.locator(".addsub-box")).toHaveCount(0);
    expect(
      await sheet.evaluate((pageElement) => {
        const pageRect = pageElement.getBoundingClientRect();
        return Array.from(pageElement.querySelectorAll(".own-setup-task")).every((task) => {
          const rect = task.getBoundingClientRect();
          return (
            rect.left >= pageRect.left &&
            rect.right <= pageRect.right &&
            rect.top >= pageRect.top &&
            rect.bottom <= pageRect.bottom
          );
        });
      }),
    ).toBe(true);
  }
  await expect(key.locator(".own-setup-task")).toHaveCount(12);
  await expect(key.locator(".addsub-setup")).toHaveCount(12);
  expect(await first.locator(".own-setup-number").allTextContents()).toEqual(
    expectedNumbers.slice(0, 6),
  );
  expect(await second.locator(".own-setup-number").allTextContents()).toEqual(
    expectedNumbers.slice(6),
  );
  expect(await key.locator(".own-setup-number").allTextContents()).toEqual(expectedNumbers);
  expect([
    ...(await displayedAddSubOperands(first)),
    ...(await displayedAddSubOperands(second)),
  ]).toEqual(originalOperands);
  expect(await addSubOperands(key, 2)).toEqual(originalOperands);
  await prepareScreenshot(page);
  await checkSheet(first, ".addsub-grid", 2, 3);
  await checkSheet(second, ".addsub-grid", 2, 3);
  await checkSheet(key, ".addsub-grid", 3, 4);
  await expect(first).toHaveScreenshot("addition-clean-nuvarande-layout.png");
  await expect(second).toHaveScreenshot("addition-clean-sida-2.png");
});

for (const { moment, terms, ownSetup, name } of [
  { moment: "26", terms: 3, ownSetup: true, name: "tre-termer-egen" },
  { moment: "27", terms: 4, ownSetup: false, name: "fyra-termer" },
]) {
  test(`SheetAddSub: progression ${name} med elevblad och facit`, async ({ page }) => {
    await page.goto("/addition");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    await page.getByRole("button", { name: "Nivåbaserat" }).click();
    await page.getByLabel("Huvudnivå").selectOption("5");
    await page.getByRole("combobox", { name: "Moment", exact: true }).selectOption(moment);
    const sheets = page.locator(".print-area > .a4-page.addsub-page");
    await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
    await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
    if (ownSetup) await page.getByRole("button", { name: "Ej uppställning", exact: true }).click();
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    await expect(sheets).toHaveCount(2);
    const sheet = sheets.first();
    const key = sheets.last();
    await expect(sheet).toHaveClass(/addsub-page--three-terms/);
    await expect(key).toHaveClass(/addsub-page--three-terms/);
    await expect(key.locator(".own-setup-task")).toHaveCount(8);
    await expect(key.locator(".addsub-setup")).toHaveCount(8);
    if (ownSetup) {
      await expect(sheet.locator(".addsub-expression--long")).toHaveCount(8);
      expect(await displayedAddSubOperands(sheet)).toEqual(await addSubOperands(key, terms));
    } else {
      await expect(sheet.locator(".addsub-setup")).toHaveCount(8);
      expect(await addSubOperands(sheet, terms)).toEqual(await addSubOperands(key, terms));
    }
    await prepareScreenshot(page);
    await checkSheet(sheet, ".addsub-grid", 2, 4);
    await checkSheet(key, ".addsub-grid", 2, 4);
    await expect(sheet).toHaveScreenshot(`addition-progression-${name}-elevblad.png`);
    await expect(key).toHaveScreenshot(`addition-progression-${name}-facit.png`);
  });
}

async function expectTasksInsideSheet(sheet: Locator, taskSelector: string) {
  const inside = await sheet.evaluate((pageElement, selector) => {
    const pageRect = pageElement.getBoundingClientRect();
    return Array.from(pageElement.querySelectorAll(selector)).every((task) => {
      const rect = task.getBoundingClientRect();
      return (
        rect.left >= pageRect.left &&
        rect.right <= pageRect.right &&
        rect.top >= pageRect.top &&
        rect.bottom <= pageRect.bottom
      );
    });
  }, taskSelector);
  expect(inside).toBe(true);
}

async function expectEqualGridRows(sheet: Locator) {
  const rows = await sheet.locator(".addsub-grid").evaluate((grid) =>
    getComputedStyle(grid)
      .gridTemplateRows.split(" ")
      .map((size) => Number.parseFloat(size)),
  );
  expect(rows).toHaveLength(3);
  expect(rows[0]).toBeCloseTo(rows[1]!, 1);
  expect(rows[1]).toBeCloseTo(rows[2]!, 1);
}

test("Divisionens kvotstreck ligger i höjd med bråkstrecket", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(sheet.locator(".short-division")).toHaveCount(12);
  await expect(key.locator(".division-answer.is-answer")).toHaveCount(12);

  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    const offsets = await sheet.locator(".short-division").evaluateAll((problems) =>
      problems.map((problem) => {
        const fraction = problem.querySelector(".division-numerator")!;
        const answer = problem.querySelector(".division-answer")!;
        return answer.getBoundingClientRect().bottom - fraction.getBoundingClientRect().bottom;
      }),
    );
    for (const offset of offsets) expect(Math.abs(offset)).toBeLessThan(1);
  }
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();
  await page.getByRole("radio", { name: "Med rest (bara heltal)" }).check();
  await expect(sheet.locator(".division-remainder").first()).toBeVisible();
  const remainderOffsets = await sheet.locator(".short-division").evaluateAll((problems) =>
    problems.map((problem) => {
      const fraction = problem.querySelector(".division-numerator")!;
      const answer = problem.querySelector(".division-answer")!;
      return answer.getBoundingClientRect().bottom - fraction.getBoundingClientRect().bottom;
    }),
  );
  for (const offset of remainderOffsets) expect(Math.abs(offset)).toBeLessThan(1);
});

test("Layoutskydd: division med uppställning och facit", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await page.getByRole("button", { name: "Uppställning", exact: true }).click();
  await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(sheet.locator(".short-division")).toHaveCount(12);
  await expect(key.locator(".short-division")).toHaveCount(12);
  expect(await sheet.locator(".own-setup-expression").allTextContents()).toEqual(
    await key.locator(".own-setup-expression").allTextContents(),
  );
  await prepareScreenshot(page);
  for (const current of [sheet, key]) {
    await checkSheet(current, ".exercise-twelve-grid", 3, 4);
    await expectTasksInsideSheet(current, ".own-setup-task");
  }
  await expect(sheet).toHaveScreenshot("division-standard-elevblad-3x4.png");
  await expect(key).toHaveScreenshot("division-standard-facit-3x4.png");
});

test("Layoutskydd: division Clean med två elevblad och facit", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets.first().locator(".own-setup-task")).toHaveCount(12);
  await page.getByRole("button", { name: "Uppställning", exact: true }).click();
  await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
  await page.getByRole("button", { name: "Clean", exact: true }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(3);
  const first = sheets.nth(0);
  const second = sheets.nth(1);
  const key = sheets.nth(2);
  const expectedNumbers = Array.from({ length: 12 }, (_, index) => `${index + 1})`);
  for (const sheet of [first, second]) {
    await expect(sheet).toHaveClass(/clean-worksheet/);
    await expect(sheet.locator(".own-setup-task")).toHaveCount(6);
    await expect(sheet.locator(".exercise-twelve-box")).toHaveCount(0);
  }
  await expect(key.locator(".own-setup-task")).toHaveCount(12);
  await expect(key.locator(".short-division")).toHaveCount(12);
  expect(await first.locator(".own-setup-number").allTextContents()).toEqual(
    expectedNumbers.slice(0, 6),
  );
  expect(await second.locator(".own-setup-number").allTextContents()).toEqual(
    expectedNumbers.slice(6),
  );
  expect(await key.locator(".own-setup-number").allTextContents()).toEqual(expectedNumbers);
  expect([
    ...(await first.locator(".own-setup-expression").allTextContents()),
    ...(await second.locator(".own-setup-expression").allTextContents()),
  ]).toEqual(await key.locator(".own-setup-expression").allTextContents());
  await prepareScreenshot(page);
  for (const sheet of [first, second]) {
    await checkSheet(sheet, ".exercise-twelve-grid", 2, 3);
    await expectTasksInsideSheet(sheet, ".own-setup-task");
  }
  await checkSheet(key, ".exercise-twelve-grid", 3, 4);
  await expectTasksInsideSheet(key, ".own-setup-task");
  await expect(first).toHaveScreenshot("division-clean-sida-1.png");
  await expect(second).toHaveScreenshot("division-clean-sida-2.png");
  await expect(key).toHaveScreenshot("division-clean-facit.png");
});

for (const { route, name } of [
  { route: "/multiplikation", name: "multiplikation" },
  { route: "/division", name: "division" },
]) {
  test(`Layoutskydd: ${name} med 45 kompakta uppgifter`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Nivåbaserat" }).click();
    await page.getByRole("button", { name: "Utan bildstöd" }).click();
    const sheets = page.locator(".print-area > .a4-page.fraction-add-page");
    await expect(sheets.first().locator(".fraction-add-task")).toHaveCount(45);
    await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    await expect(sheets).toHaveCount(2);
    const sheet = sheets.first();
    const key = sheets.last();
    const expressions = async (current: Locator) =>
      (await current.locator(".fraction-add-expression").allTextContents()).map((text) =>
        text.split("=")[0]!.replace(/\s/g, ""),
      );
    await expect(sheet.locator(".fraction-add-answer-line")).toHaveCount(45);
    await expect(key.locator(".fraction-add-answer-line")).toHaveCount(0);
    expect(await expressions(sheet)).toEqual(await expressions(key));
    await prepareScreenshot(page);
    for (const current of [sheet, key]) {
      const tasks = current.locator(".fraction-add-task");
      await expect(tasks).toHaveCount(45);
      await checkSheet(current, ".fraction-add-grid", 3, 17);
      await expectTasksInsideSheet(current, ".fraction-add-task");
      expect(
        await tasks.evaluateAll((elements) =>
          [0, 14, 15, 29, 30, 44].map((index) => {
            const element = elements[index];
            if (!element) throw new Error(`Uppgift ${index + 1} saknas`);
            return getComputedStyle(element).gridRowStart;
          }),
        ),
      ).toEqual(["1", "5", "7", "11", "13", "17"]);
    }
    await expect(sheet).toHaveScreenshot(`${name}-kompakt-45-elevblad.png`);
    await expect(key).toHaveScreenshot(`${name}-kompakt-45-facit.png`);
  });
}

for (const { moment, terms, name } of [
  { moment: "26", terms: 3, name: "tre-termer" },
  { moment: "27", terms: 4, name: "fyra-termer" },
]) {
  test(`Layoutskydd: Clean-progression med ${name}`, async ({ page }) => {
    await page.goto("/addition");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    await page.getByRole("button", { name: "Nivåbaserat" }).click();
    await page.getByLabel("Huvudnivå").selectOption("5");
    await page.getByRole("combobox", { name: "Moment", exact: true }).selectOption(moment);
    const sheets = page.locator(".print-area > .a4-page.addsub-page");
    await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
    const originalOperands = await addSubOperands(sheets.first(), terms);
    await page.getByRole("button", { name: "Clean", exact: true }).click();
    await expect(sheets.first().locator(".own-setup-task")).toHaveCount(6);
    expect(await displayedAddSubOperands(sheets.first())).toEqual(originalOperands.slice(0, 6));
    await generateWithSeed(page.locator("button.randomize-button"), sheets.first());
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    await expect(sheets).toHaveCount(2);
    const sheet = sheets.first();
    const key = sheets.last();
    await expect(sheet).toHaveClass(/clean-worksheet/);
    await expect(sheet).toHaveClass(/addsub-page--three-terms/);
    await expect(sheet.locator(".own-setup-task")).toHaveCount(6);
    await expect(sheet.locator(".addsub-box")).toHaveCount(0);
    await expect(key.locator(".addsub-setup")).toHaveCount(6);
    await expect(
      page.getByText("6 uppgifter · PDF: 2 sidor (blad + facit) · A4 stående."),
    ).toBeVisible();
    const expectedNumbers = Array.from({ length: 6 }, (_, index) => `${index + 1})`);
    expect(await sheet.locator(".own-setup-number").allTextContents()).toEqual(expectedNumbers);
    expect(await key.locator(".own-setup-number").allTextContents()).toEqual(expectedNumbers);
    expect(await displayedAddSubOperands(sheet)).toEqual(await addSubOperands(key, terms));
    await prepareScreenshot(page);
    for (const current of [sheet, key]) {
      await checkSheet(current, ".addsub-grid", 2, 3);
      await expectTasksInsideSheet(current, ".own-setup-task");
      await expectEqualGridRows(current);
    }
    await expect(sheet).toHaveScreenshot(`addition-clean-progression-${name}-sex-elevblad.png`);
    await expect(key).toHaveScreenshot(`addition-clean-progression-${name}-sex-facit.png`);
    await page.emulateMedia({ media: "print" });
    for (const current of [sheet, key]) {
      await checkSheet(current, ".addsub-grid", 2, 3);
      await expectTasksInsideSheet(current, ".own-setup-task");
    }
    await page.emulateMedia({ media: "screen" });
    if (moment === "26") {
      await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
      const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
      await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
        timeout: 30_000,
      });
      await preview.getByRole("button", { name: "Stäng" }).click();
    }
    const cleanOperands = await displayedAddSubOperands(sheet);
    await page.getByRole("button", { name: "Rutnät", exact: true }).click();
    await expect(sheet.locator(".own-setup-task")).toHaveCount(8);
    expect((await addSubOperands(sheet, terms)).slice(0, 6)).toEqual(cleanOperands);
    await expect(key.locator(".addsub-setup")).toHaveCount(8);
  });
}

for (const { level, moment } of [
  { level: "5", moment: "25" },
  { level: "6", moment: "33" },
]) {
  test(`Clean-progression skapar sex uppgifter för moment ${moment}`, async ({ page }) => {
    await page.goto("/addition");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    await page.getByRole("button", { name: "Nivåbaserat" }).click();
    const regularLayoutButton = page.getByRole("button", { name: "Clean", exact: true });
    const regularLayoutBounds = await regularLayoutButton.boundingBox();
    await regularLayoutButton.click();
    const cleanLayoutButton = page.getByRole("button", { name: "Rutnät", exact: true });
    const cleanLayoutBounds = await cleanLayoutButton.boundingBox();
    expect(cleanLayoutBounds?.width).toBe(regularLayoutBounds?.width);
    expect(cleanLayoutBounds?.height).toBe(regularLayoutBounds?.height);
    await page.getByLabel("Huvudnivå").selectOption(level);
    await page.getByRole("combobox", { name: "Moment", exact: true }).selectOption(moment);
    const sheets = page.locator(".print-area > .a4-page.addsub-page");
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    await expect(sheets).toHaveCount(2);
    await expect(sheets.first().locator(".own-setup-task")).toHaveCount(6);
    await expect(sheets.last().locator(".addsub-setup")).toHaveCount(6);
    for (const current of [sheets.first(), sheets.last()]) {
      await expect(current).toHaveClass(/addsub-page--six-tasks/);
      await checkSheet(current, ".addsub-grid", 2, 3);
      await expectEqualGridRows(current);
    }
    await page.getByRole("button", { name: "Rutnät", exact: true }).click();
    await expect(sheets.first().locator(".own-setup-task")).toHaveCount(8);
    await expect(sheets.last().locator(".addsub-setup")).toHaveCount(8);
    await expect(sheets.last()).not.toHaveClass(/addsub-page--six-tasks/);
    await page.getByRole("button", { name: "Clean", exact: true }).click();
    const randomizeButton = page.locator("button.randomize-button");
    await expect(randomizeButton).toHaveAccessibleName("Slumpa");
    await randomizeButton.click();
    await expect(sheets.first().locator(".own-setup-task")).toHaveCount(6);
    await expect(sheets.last().locator(".addsub-setup")).toHaveCount(6);
    const displayed = (await sheets.first().locator(".own-setup-expression").allTextContents()).map(
      (expression) =>
        (expression.replace(/^\d+\)\s*/, "").match(/\d+(?:,\d+)?/g) ?? []).map((term) =>
          Number(term.replace(",", ".")),
        ),
    );
    const answers = await sheets
      .last()
      .locator(".addsub-setup")
      .evaluateAll((setups) =>
        setups.map((setup) =>
          [3, 4, 5].map((row) =>
            Number(
              Array.from(setup.children)
                .filter(
                  (element) =>
                    element instanceof HTMLElement &&
                    element.classList.contains("addsub-cell") &&
                    element.style.gridRow === String(row) &&
                    /^\d,?$/.test(element.textContent?.trim() ?? ""),
                )
                .map((element) => element.textContent?.trim() ?? "")
                .join("")
                .replace(",", "."),
            ),
          ),
        ),
      );
    expect(displayed).toEqual(answers);
  });
}

test("Blandade tre-termersmoment fördelas över valda sidor utan sexuppgiftslayout", async ({
  page,
}) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  await expect(
    page.getByRole("group", { name: "Skapa arbetsblad" }).getByRole("button").first(),
  ).toHaveText("Välj moment");
  await page.getByRole("button", { name: "Välj moment" }).click();
  await page.getByLabel("25. Tre termer utan växling").check();
  await page.getByLabel("26. Tre termer med flera växlingar").check();
  await page.getByLabel("Antal sidor").fill("2");
  await expect(page.getByText("8 uppgifter", { exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets).toHaveCount(4);
  for (const [index, count] of [8, 8, 8, 8].entries()) {
    const sheet = sheets.nth(index);
    await expect(sheet.locator(".own-setup-task")).toHaveCount(count);
    await expect(sheet).not.toHaveClass(/addsub-page--six-tasks/);
    await checkSheet(sheet, ".addsub-grid", 2, 4);
    await expectTasksInsideSheet(sheet, ".own-setup-task");
  }
  for (const index of [0, 1]) {
    const operands = await addSubOperands(sheets.nth(index), 3);
    const key = sheets.nth(index + 2);
    expect(await addSubOperands(key, 3)).toEqual(operands);
    const sums = await key.locator(".addsub-setup").evaluateAll((setups) =>
      setups.map((setup) =>
        Number(
          Array.from(setup.querySelectorAll(".is-answer"), (cell) => cell.textContent?.trim() ?? "")
            .join("")
            .replace(",", "."),
        ),
      ),
    );
    expect(sums).toEqual(
      operands.map((terms) => terms.reduce((sum, term) => sum + Number(term), 0)),
    );
  }
  await page.emulateMedia({ media: "print" });
  for (let index = 0; index < 4; index++) {
    await checkSheet(sheets.nth(index), ".addsub-grid", 2, 4);
    await expectTasksInsideSheet(sheets.nth(index), ".own-setup-task");
  }
});

test("Moment 6 har tre kolumner och tio rader på elevblad och facit", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  await expect(page.getByRole("button", { name: "Välj moment" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const chooser = page.getByRole("group", { name: "Skapa arbetsblad" });
  await expect(chooser.getByRole("button", { name: "Progression - samma layout" })).toHaveCount(0);
  const modeButtonY = await Promise.all(
    ["Välj moment", "Momentgrupp"].map((name) =>
      chooser
        .getByRole("button", { name })
        .evaluate((element) => element.getBoundingClientRect().top),
    ),
  );
  expect(modeButtonY[0]).toBe(modeButtonY[1]);
  await page.getByLabel("6. Komplettera till 20").check();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();

  const sheets = page.locator(".missing-addend-page");
  await expect(sheets).toHaveCount(2);
  for (const sheet of await sheets.all()) {
    const grid = sheet.locator(".missing-addend-grid");
    await expect(grid.locator(".missing-addend-task")).toHaveCount(30);
    const dimensions = await grid.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        columns: styles.gridTemplateColumns.split(" ").length,
        rows: styles.gridTemplateRows.split(" ").length,
      };
    });
    expect(dimensions).toEqual({ columns: 3, rows: 10 });
    const equations = await grid.locator(".missing-addend-equation").allTextContents();
    expect(equations).toHaveLength(30);
    expect(equations.every((equation) => /^\d+ \+ x = 20$|^x \+ \d+ = 20$/.test(equation))).toBe(
      true,
    );
    expect(equations.some((equation) => /^\d+ \+ x/.test(equation))).toBe(true);
    expect(equations.some((equation) => /^x \+ \d+/.test(equation))).toBe(true);
  }

  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();

  await page.emulateMedia({ media: "print" });
  for (const sheet of await sheets.all()) {
    const dimensions = await sheet.locator(".missing-addend-grid").evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        columns: styles.gridTemplateColumns.split(" ").length,
        rows: styles.gridTemplateRows.split(" ").length,
      };
    });
    expect(dimensions).toEqual({ columns: 3, rows: 10 });
  }
});

test("Subtraktion: huvudräkning för valda moment med elevblad och facit", async ({ page }) => {
  await page.goto("/subtraktion");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  const level = page.getByLabel("Huvudnivå");
  const moment = page.getByRole("combobox", { name: "Moment", exact: true });
  await page.getByRole("button", { name: "Huvudräkning" }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();

  for (const [levelNumber, moments] of [
    ["1", [1, 2, 3, 4, 5, 6]],
    ["2", [7, 8, 9]],
    ["3", [14, 20]],
    ["7", [36, 37]],
  ] as const) {
    await level.selectOption(levelNumber);
    for (const number of moments) {
      await moment.selectOption(String(number));
      const sheets = page.locator(".mental-math-page");
      await expect(sheets).toHaveCount(2);
      for (const sheet of await sheets.all()) {
        await expect(sheet).toContainText(`Moment ${number}.`);
        await expect(sheet.locator(".mental-math-task")).toHaveCount(30);
        const layout = await sheet.locator(".mental-math-grid").evaluate((grid) => {
          const styles = getComputedStyle(grid);
          return {
            columns: styles.gridTemplateColumns.split(" ").length,
            rows: styles.gridTemplateRows.split(" ").length,
            overflow: [...grid.querySelectorAll(".mental-math-task")].some(
              (task) => task.scrollWidth > task.clientWidth + 1,
            ),
          };
        });
        expect(layout).toEqual({ columns: 3, rows: 10, overflow: false });
      }
    }
  }

  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });

  await moment.selectOption("38");
  await expect(page.locator(".mental-math-page")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Huvudräkning" })).toHaveCount(0);
});

test("Huvudräkning erbjuds bara för angivna moment i nivåbaserat läge", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();

  const moment = page.getByRole("combobox", { name: "Moment", exact: true });
  const headMath = page.getByRole("button", { name: "Huvudräkning" });
  await expect(headMath).toBeVisible();
  await headMath.click();
  await expect(page.locator(".mental-math-task")).toHaveCount(30);
  await expect(page.getByRole("button", { name: "Uppställning" })).toBeVisible();
  const heading = await page.getByText("Utformning av elevblad", { exact: true }).boundingBox();
  const randomize = await page.getByRole("button", { name: "Slumpa", exact: true }).boundingBox();
  if (!heading || !randomize) throw new Error("Rubrik eller slumpa-knapp saknas.");
  expect(randomize.x).toBeGreaterThan(heading.x + heading.width);
  expect(randomize.y).toBeLessThan(heading.y + heading.height);
  expect(randomize.y + randomize.height).toBeGreaterThan(heading.y);

  await moment.selectOption("3");
  await expect(page.getByRole("button", { name: "Huvudräkning" })).toHaveCount(0);
  await expect(page.locator(".mental-math-page")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Slumpa", exact: true })).toBeVisible();
});

test("Huvudräkning stöder bråkmoment 34 med elevblad och facit", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  await page.getByLabel("Huvudnivå").selectOption("7");
  await page.getByRole("combobox", { name: "Moment", exact: true }).selectOption("34");
  await page.getByRole("button", { name: "Huvudräkning" }).click();
  await expect(page.getByRole("button", { name: "Bråkuppgifter" })).toBeVisible();

  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".mental-math-page");
  await expect(sheets).toHaveCount(2);
  for (const sheet of await sheets.all()) {
    const grid = sheet.locator(".mental-math-grid");
    await expect(grid.locator(".mental-math-task")).toHaveCount(30);
    await expect(grid.locator('[data-term-count="2"]')).toHaveCount(30);
    await expect(grid.locator('[data-equation-type="sum"]')).toHaveCount(24);
    await expect(grid.locator('[data-equation-type="missing-end"]')).toHaveCount(3);
    await expect(grid.locator('[data-equation-type="missing-start"]')).toHaveCount(3);
    const dimensions = await grid.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        columns: styles.gridTemplateColumns.split(" ").length,
        rows: styles.gridTemplateRows.split(" ").length,
      };
    });
    expect(dimensions).toEqual({ columns: 3, rows: 10 });
    const overflows = await grid
      .locator(".mental-math-task")
      .evaluateAll((tasks) => tasks.some((task) => task.scrollWidth > task.clientWidth + 1));
    expect(overflows).toBe(false);
  }

  const studentQuestions = await sheets
    .first()
    .locator(".mental-math-task")
    .evaluateAll((tasks) => tasks.map((task) => task.getAttribute("aria-label")));
  expect(
    studentQuestions.slice(24).filter((label) => label?.includes("saknat tal +")),
  ).toHaveLength(3);
  expect(
    studentQuestions.slice(24).filter((label) => label?.includes("+ saknat tal =")),
  ).toHaveLength(3);

  await page.getByRole("combobox", { name: "Moment", exact: true }).selectOption("35");
  await expect(sheets.first()).toContainText("Moment 35. Bråksumman passerar ett helt");
  for (const sheet of await sheets.all()) {
    await expect(sheet.locator(".mental-math-task")).toHaveCount(30);
  }

  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();

  await page.emulateMedia({ media: "print" });
  for (const sheet of await sheets.all()) {
    const dimensions = await sheet.locator(".mental-math-grid").evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        columns: styles.gridTemplateColumns.split(" ").length,
        rows: styles.gridTemplateRows.split(" ").length,
      };
    });
    expect(dimensions).toEqual({ columns: 3, rows: 10 });
    await expectTasksInsideSheet(sheet, ".mental-math-task");
  }
});

test("Uppställningsläget växlar med en knapp i arbetsblad med flera moment", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  await page.getByLabel("5. 0–20 utan övergång").check();

  const setupFieldset = page.getByRole("group", { name: "Uppställning" });
  const toggle = setupFieldset.getByRole("button").first();
  await expect(setupFieldset.getByRole("button")).toHaveCount(1);
  await expect(toggle).toHaveText("Ej uppställning");
  await expect(toggle).toHaveCSS("background-color", "rgb(38, 182, 62)");
  await toggle.click();
  await expect(toggle).toHaveText("Uppställning");
  await expect(toggle).toHaveCSS("background-color", "rgb(38, 182, 62)");

  await expect(setupFieldset.getByRole("button")).toHaveCount(2);
  const gridToggle = page.getByRole("button", { name: "Utan rutnät" });
  const setupBox = await toggle.boundingBox();
  const gridBox = await gridToggle.boundingBox();
  expect(setupBox).not.toBeNull();
  expect(gridBox).not.toBeNull();
  expect(gridBox!.x).toBeGreaterThan(setupBox!.x + setupBox!.width);
  expect(Math.abs(gridBox!.y - setupBox!.y)).toBeLessThan(8);
  await expect(gridToggle).toHaveCSS("background-color", "rgb(38, 182, 62)");
  await gridToggle.click();
  await expect(page.getByRole("button", { name: "Med rutnät" })).toHaveCSS(
    "background-color",
    "rgb(38, 182, 62)",
  );
});

test("Rensa val avmarkerar alla valda moment", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  const pageCountInput = page.getByLabel("Antal sidor");
  const randomizeButton = page.getByRole("button", { name: "Slumpa", exact: true });
  await expect(randomizeButton).toBeVisible();
  await expect(randomizeButton).toBeEmpty();
  await expect(randomizeButton.locator("svg")).toHaveCount(1);
  const pageCountBox = await pageCountInput.boundingBox();
  const randomizeBox = await randomizeButton.boundingBox();
  if (!pageCountBox || !randomizeBox) throw new Error("Sidantal eller slumpa-knapp saknas.");
  expect(randomizeBox.x).toBeGreaterThan(pageCountBox.x + pageCountBox.width);
  expect(
    Math.abs(randomizeBox.y + randomizeBox.height / 2 - (pageCountBox.y + pageCountBox.height / 2)),
  ).toBeLessThan(8);
  await expect(page.getByRole("button", { name: "Momentgrupp" })).toBeVisible();

  const momentGroup = page.getByRole("group", { name: "Välj moment" });
  const clearButton = momentGroup.getByRole("button", { name: "Rensa val" });
  const headingBox = await momentGroup.locator("legend span").boundingBox();
  const buttonBox = await clearButton.boundingBox();
  expect(headingBox).not.toBeNull();
  expect(buttonBox).not.toBeNull();
  expect(buttonBox!.x).toBeGreaterThan(headingBox!.x + headingBox!.width);

  const firstMoment = momentGroup.getByLabel("1. 0–5 utan övergång");
  const secondMoment = momentGroup.getByLabel("2. 0–10 utan övergång");
  await expect(clearButton).toBeDisabled();
  await firstMoment.check();
  await secondMoment.check();
  await expect(clearButton).toBeEnabled();
  await clearButton.click();
  await expect(firstMoment).not.toBeChecked();
  await expect(secondMoment).not.toBeChecked();
  await expect(clearButton).toBeDisabled();
});

test("Valt sidantal fördelar uppgifter jämnt och behåller momentordningen", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Nivåbaserat" }).click();
  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  for (const label of [
    "1. 0–5 utan övergång",
    "2. 0–10 utan övergång",
    "4. Tiotalsövergång med termer upp till 10",
    "5. 0–20 utan övergång",
  ]) {
    await page.getByLabel(label).check();
  }

  const pageCount = page.getByLabel("Antal sidor");
  await expect(pageCount).toHaveValue("1");
  await expect(page.getByText("3 uppgifter", { exact: true })).toHaveCount(4);
  const pageCountBox = await pageCount.boundingBox();
  const randomizeButton = page.locator("button.randomize-button");
  await expect(randomizeButton).toHaveAccessibleName("Slumpa");
  const shuffleBox = await randomizeButton.boundingBox();
  expect(pageCountBox).not.toBeNull();
  expect(shuffleBox).not.toBeNull();
  expect(Math.abs(pageCountBox!.y - shuffleBox!.y)).toBeLessThanOrEqual(5);

  await pageCount.fill("2");
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets).toHaveCount(2);
  await expect(page.getByText("6 uppgifter", { exact: true })).toHaveCount(4);
  for (const sheet of await sheets.all()) {
    await expect(sheet.locator(".own-setup-task")).toHaveCount(12);
  }
  await expect(sheets.nth(0)).toContainText("Moment 1, 2");
  await expect(sheets.nth(1)).toContainText("Moment 4, 5");
});
