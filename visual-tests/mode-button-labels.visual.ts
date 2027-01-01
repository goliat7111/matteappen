import { expect, test } from "@playwright/test";

test("uppställningsknappen anger nästa val och behåller elevblad och facit", async ({ page }) => {
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.addsub-page");
  await expect(sheets).toHaveCount(2);
  const toggle = page
    .getByRole("group", { name: "Utformning av elevblad" })
    .locator("button.mode-toggle-button")
    .first();

  await expect(toggle).toHaveText("Ej uppställning");
  await expect(toggle).toHaveAccessibleName("Ej uppställning");
  await expect(toggle).not.toHaveAttribute("aria-pressed");
  await expect(sheets.first().locator(".addsub-box--own")).toHaveCount(0);
  const answer = await sheets.last().locator(".addsub-box").allTextContents();
  await toggle.click();
  await expect(toggle).toHaveText("Uppställning");
  await expect(toggle).toHaveAccessibleName("Uppställning");
  await expect(sheets.first().locator(".addsub-box--own")).toHaveCount(12);
  expect(await sheets.last().locator(".addsub-box").allTextContents()).toEqual(answer);
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Ej uppställning");
  await expect(sheets.first().locator(".addsub-box--own")).toHaveCount(0);
});

test("divisionsmomentets knapp beskriver alternativet i båda lägen", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Nivåbaserat", exact: true }).click();
  await page.getByLabel("Huvudnivå").selectOption("1");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page");
  await expect(sheets).toHaveCount(2);
  const toggle = page.getByRole("group", { name: "Uppställning" }).getByRole("button");

  await expect(toggle).toHaveText("Uppställning");
  await expect(toggle).toHaveAccessibleName("Uppställning");
  await expect(toggle).not.toHaveAttribute("aria-pressed");
  await expect(sheets.first().locator(".division-box--grid")).toHaveCount(12);
  const answer = await sheets.last().locator(".short-division").allTextContents();
  await toggle.click();
  await expect(toggle).toHaveText("Ej uppställning");
  await expect(toggle).toHaveAccessibleName("Ej uppställning");
  await expect(sheets.first().locator(".division-box--grid")).toHaveCount(0);
  expect(await sheets.last().locator(".short-division").allTextContents()).toEqual(answer);
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Uppställning");
  await expect(sheets.first().locator(".division-box--grid")).toHaveCount(12);
});
