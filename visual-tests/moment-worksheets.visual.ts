import { expect, test } from "@playwright/test";

test("divisionsmoment 3–12 har normalstil på elevblad och facit", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Nivåbaserat", exact: true }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const moment = page.getByRole("combobox", { name: "Moment", exact: true });
  const sheets = page.locator(".print-area > .a4-page");
  const expressions = sheets.locator(".fraction-add-expression");
  await expect(sheets).toHaveCount(2);

  for (let number = 1; number <= 12; number++) {
    await page.emulateMedia({ media: "screen" });
    await moment.selectOption(String(number));
    for (const media of ["screen", "print"] as const) {
      await page.emulateMedia({ media });
      await expect(expressions.first()).toHaveCSS("font-weight", number < 3 ? "600" : "400");
      await expect(sheets.last().locator(".fraction-add-expression").first()).toHaveCSS(
        "font-weight",
        number < 3 ? "600" : "400",
      );
      if (number >= 3) {
        await expect(expressions.first()).toHaveCSS("font-family", "Arial, sans-serif");
        await expect(sheets.last().locator(".fraction-add-expression").first()).toHaveCSS(
          "font-family",
          "Arial, sans-serif",
        );
      }
    }
  }
  const pdf = await page.pdf({ preferCSSPageSize: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByText("Förhandsgranskning av PDF · 2 sidor")).toBeVisible({
    timeout: 30_000,
  });
  await preview.getByRole("button", { name: "Stäng" }).click();

  await page.getByLabel("Huvudnivå").selectOption("4");
  await moment.selectOption("43");
  await expect(expressions.first()).toHaveCSS("font-weight", "600");

  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  await page.getByLabel("3. Division med 1", { exact: true }).check();
  await page.getByLabel("12. Blandade tabeller", { exact: true }).check();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(sheets).toHaveCount(2);
  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    for (const expression of await expressions.all()) {
      await expect(expression).toHaveCSS("font-weight", "400");
    }
  }
});

for (const { path, first, second, firstNumber, secondNumber } of [
  {
    path: "/addition",
    first: "1. 0–5 utan övergång",
    second: "2. 0–10 utan övergång",
    firstNumber: 1,
    secondNumber: 2,
  },
  {
    path: "/subtraktion",
    first: "1. 0–5 utan övergång",
    second: "2. 0–10 utan övergång",
    firstNumber: 1,
    secondNumber: 2,
  },
  {
    path: "/multiplikation",
    first: "2. 1:ans tabell",
    second: "3. 0:ans tabell",
    firstNumber: 2,
    secondNumber: 3,
  },
  {
    path: "/division",
    first: "3. Division med 1",
    second: "4. Lika tal",
    firstNumber: 3,
    secondNumber: 4,
  },
]) {
  test(`flera moment med valbara antal och facit i ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    if (path === "/addition" || path === "/subtraktion") {
      await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    }

    await page.getByRole("button", { name: "Nivåbaserat", exact: true }).click();
    await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
    await page.getByLabel(first, { exact: true }).check();
    await page.getByLabel(second, { exact: true }).check();
    await page.getByLabel("Antal sidor").fill("2");
    await page.getByLabel(`Antal uppgifter för moment ${firstNumber}`).fill("5");
    await page.getByLabel(`Antal uppgifter för moment ${secondNumber}`).fill("3");
    const sheets = page.locator(".print-area > .a4-page");
    await expect(sheets).toHaveCount(2);
    await page.getByLabel("Antal sidor").fill("1");
    await expect(sheets).toHaveCount(1);
    await expect(page.getByLabel(`Antal uppgifter för moment ${firstNumber}`)).toHaveValue("5");
    await expect(page.getByLabel(`Antal uppgifter för moment ${secondNumber}`)).toHaveValue("3");
    await page.getByLabel("Antal sidor").fill("2");
    await expect(sheets).toHaveCount(2);
    await page.getByLabel(`Antal uppgifter för moment ${firstNumber}`).fill("0");
    await expect(page.getByRole("alert")).toContainText("positivt heltal");
    await expect(sheets).toHaveCount(0);
    await page.getByLabel(`Antal uppgifter för moment ${firstNumber}`).fill("5");
    await expect(sheets).toHaveCount(2);
    await expect(sheets.first().getByRole("region", { name: /^Uppgift / })).toHaveCount(4);
    await expect(sheets.last().getByRole("region", { name: /^Uppgift / })).toHaveCount(4);
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    await expect(sheets).toHaveCount(4);
    await expect(sheets.nth(2).getByRole("region", { name: /^Uppgift / })).toHaveCount(4);
    await expect(sheets.nth(3).getByRole("region", { name: /^Uppgift / })).toHaveCount(4);
    await expect(page.getByText("5 uppgifter", { exact: true })).toBeVisible();
    await expect(page.getByText("3 uppgifter", { exact: true })).toBeVisible();
    if (path === "/division") {
      await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
      const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
      await expect(preview.getByText("Förhandsgranskning av PDF · 4 sidor")).toBeVisible({
        timeout: 30_000,
      });
      await preview.getByRole("button", { name: "Stäng" }).click();
    }
    await page.emulateMedia({ media: "print" });
    for (const sheet of await sheets.all()) {
      expect(
        await sheet.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return Array.from(element.querySelectorAll('[aria-label^="Uppgift "]')).every((task) => {
            const rect = task.getBoundingClientRect();
            return rect.top >= bounds.top && rect.bottom <= bounds.bottom;
          });
        }),
      ).toBe(true);
    }
    const pdf = await page.pdf({ preferCSSPageSize: true });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(4);
  });
}

for (const { path, first, second } of [
  {
    path: "/subtraktion",
    first: "36. Bråk med samma nämnare",
    second: "37. Subtraktion från ett helt",
  },
  {
    path: "/multiplikation",
    first: "42. Heltal × bråk",
    second: "43. Bråk × bråk",
  },
  {
    path: "/division",
    first: "50 a. Samma nämnare – heltalskvot",
    second: "50 b. Samma nämnare – bråkkvot",
  },
]) {
  test(`flera bråkmoment ryms med facit i ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    if (path === "/subtraktion") {
      await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    }
    await page.getByRole("button", { name: "Nivåbaserat", exact: true }).click();
    await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
    await page.getByLabel(first, { exact: true }).check();
    await page.getByLabel(second, { exact: true }).check();
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    const sheets = page.locator(".print-area > .a4-page");
    await expect(sheets).toHaveCount(2);
    const expressions = (sheet: typeof sheets) =>
      sheet
        .locator(".fraction-add-task")
        .evaluateAll((tasks) =>
          tasks.map((task) => task.querySelector(".fraction-add-expression")?.textContent ?? ""),
        );
    const prompts = await expressions(sheets.first());
    const answers = await expressions(sheets.last());
    expect(prompts).toHaveLength(12);
    expect(answers).toHaveLength(12);
    for (let index = 0; index < prompts.length; index++) {
      expect(answers[index]).toContain(prompts[index]!.split("=")[0]!.trim());
    }
    await page.emulateMedia({ media: "print" });
    for (const sheet of await sheets.all()) {
      const overflowing = await sheet.locator(".fraction-add-task").evaluateAll((tasks) =>
        tasks.some((task) => {
          const bounds = task.getBoundingClientRect();
          return Array.from(task.children).some((child) => {
            const rect = child.getBoundingClientRect();
            return rect.bottom > bounds.bottom + 1 || rect.right > bounds.right + 1;
          });
        }),
      );
      expect(overflowing).toBe(false);
    }
    const pdf = await page.pdf({ preferCSSPageSize: true });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  });
}

test("divisionsmoment med rest behåller sina instruktioner", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Nivåbaserat", exact: true }).click();
  await page.getByRole("button", { name: "Arbetsblad med flera moment" }).click();
  await page.getByLabel("13. Division med slutrest", { exact: true }).check();
  await page.getByLabel("20. Mellanrest och slutrest", { exact: true }).check();
  await expect(page.getByLabel("14. Hela tiotal", { exact: true })).toBeDisabled();
  await expect(
    page.getByLabel("41. Heltalsdivision ger decimalsvar", { exact: true }),
  ).toBeDisabled();
  await expect(page.locator(".print-area")).toContainText("Ange svaret och resten.");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  await expect(page.locator(".print-area > .a4-page")).toHaveCount(2);
});
