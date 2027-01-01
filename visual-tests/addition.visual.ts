import { expect, test } from "@playwright/test";

test("plustecknet är centrerat i alla talområden på elevblad och facit", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /100 tal \(6 min\)/ }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .hundred-tasks-page");
  await expect(sheets).toHaveCount(2);

  for (const [range, minimum, maximum] of [
    ["1-10", 2, 10],
    ["1-20", 2, 20],
    ["10-20", 11, 20],
    ["10-100", 11, 100],
  ] as const) {
    await page.getByRole("button", { name: range, exact: true }).click();
    const sums = () =>
      sheets
        .first()
        .locator(".hundred-task")
        .evaluateAll((tasks) =>
          tasks.map(
            (task) =>
              Number(task.querySelector(".hundred-task-left")!.textContent) +
              Number(task.querySelector(".hundred-task-right")!.textContent),
          ),
        );
    if (maximum === 100) {
      await expect.poll(async () => Math.max(...(await sums()))).toBeGreaterThan(20);
    } else {
      await expect.poll(async () => Math.min(...(await sums()))).toBe(minimum);
      await expect.poll(async () => Math.max(...(await sums()))).toBe(maximum);
    }
    if (range === "10-100") {
      await sheets.evaluateAll((pages) => {
        const examples = [
          [4, 8],
          [1, 12],
          [12, 1],
          [12, 12],
          [0, 99],
          [99, 0],
        ];
        for (const sheet of pages) {
          const tasks = sheet.querySelectorAll(".hundred-task");
          examples.forEach(([left, right], index) => {
            tasks[index].querySelector(".hundred-task-left")!.textContent = String(left);
            tasks[index].querySelector(".hundred-task-right")!.textContent = String(right);
            const answer = tasks[index].querySelector(".hundred-task-answer strong");
            if (answer) answer.textContent = String(left + right);
          });
        }
      });
    }

    for (const media of ["screen", "print"] as const) {
      await page.emulateMedia({ media });
      const positions = await sheets.evaluateAll((pages) =>
        pages.flatMap((sheet) => {
          const scale = sheet.getBoundingClientRect().width / ((210 * 96) / 25.4);
          return [...sheet.querySelectorAll(".hundred-task")].map((task) => {
            const textBounds = (selector: string) => {
              const element = task.querySelector(selector);
              if (!element) throw new Error(`Saknar ${selector}`);
              const range = document.createRange();
              range.selectNodeContents(element);
              return range.getBoundingClientRect();
            };
            const left = textBounds(".hundred-task-left");
            const plus = textBounds(".hundred-task-operator");
            const right = textBounds(".hundred-task-right");
            const equals = textBounds(".hundred-task-equals");
            const answer = task.querySelector(".hundred-task-answer")!.getBoundingClientRect();
            const column = task.closest(".hundred-tasks-column")!.getBoundingClientRect();
            return {
              difference:
                Math.abs(
                  (left.left + left.right + right.left + right.right) / 4 -
                    (plus.left + plus.right) / 2,
                ) / scale,
              overlaps:
                left.right >= plus.left ||
                plus.right >= right.left ||
                right.right >= equals.left ||
                equals.right > answer.left ||
                answer.right > column.right,
            };
          });
        }),
      );
      expect(positions).toHaveLength(200);
      for (const position of positions) {
        expect(position.difference).toBeLessThan(0.5);
        expect(position.overlaps).toBe(false);
      }
    }
    await page.emulateMedia({ media: "screen" });
  }

  await page.getByRole("button", { name: "10-kamrater (add.)" }).click();
  await expect(sheets.first()).toHaveClass(/hundred-tasks-page--ten-friends-layout/);
  await expect(sheets.first()).not.toHaveClass(/hundred-tasks-page--center-addition/);
  await page.goto("/subtraktion");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /100 tal \(6 min\)/ }).click();
  await expect(page.locator(".print-area > .hundred-tasks-page")).not.toHaveClass(
    /hundred-tasks-page--center-addition/,
  );
  await expect(page.locator(".print-area .hundred-task-right").first()).toHaveCSS(
    "text-align",
    "right",
  );
});

test("noll kan väljas för additionens fyra talområden", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/addition");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /100 tal \(6 min\)/ }).click();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();

  const sheets = page.locator(".print-area > .hundred-tasks-page");
  const rows = () =>
    sheets.evaluateAll((pages) =>
      pages.map((sheet) =>
        [...sheet.querySelectorAll(".hundred-task")].map((task) => ({
          left: Number(task.querySelector(".hundred-task-left")!.textContent),
          right: Number(task.querySelector(".hundred-task-right")!.textContent),
          answer: task.querySelector(".hundred-task-answer strong")?.textContent,
        })),
      ),
    );
  const zeroCount = async () =>
    (await rows())[0]!.filter((task) => task.left === 0 || task.right === 0).length;

  for (const [min, max] of [
    [1, 10],
    [1, 20],
    [10, 20],
    [10, 100],
  ]) {
    await page.getByRole("button", { name: `${min}-${max}`, exact: true }).click();
    const toggle = page.getByRole("button", { name: "Med 0", exact: true });
    const randomize = page.getByRole("button", { name: "Slumpa talområde" });
    await expect(toggle).toHaveCSS("background-color", "rgb(38, 182, 62)");
    await expect(toggle).not.toHaveAttribute("aria-pressed", /.+/);
    const toggleBox = await toggle.boundingBox();
    const randomizeBox = await randomize.boundingBox();
    expect(toggleBox!.x + toggleBox!.width).toBeLessThanOrEqual(randomizeBox!.x);
    expect(Math.abs(toggleBox!.y - randomizeBox!.y)).toBeLessThan(2);
    await toggle.click();
    await expect(page.getByRole("button", { name: "Utan 0", exact: true })).toBeVisible();
    await expect.poll(zeroCount).toBeGreaterThan(0);

    const [sheet, key] = await rows();
    expect(sheet).toHaveLength(100);
    expect(key).toHaveLength(100);
    for (let index = 0; index < sheet!.length; index++) {
      const { left, right } = sheet![index]!;
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeGreaterThanOrEqual(0);
      expect(left + right).toBeGreaterThanOrEqual(min!);
      expect(left + right).toBeLessThanOrEqual(max!);
      if (min === 10) expect(Math.max(left, right)).toBeGreaterThanOrEqual(10);
      if (min === 10 && max === 100) {
        expect([left, right]).not.toEqual([0, 100]);
        expect([left, right]).not.toEqual([100, 0]);
      }
      expect(key![index]).toEqual({ left, right, answer: String(left + right) });
    }

    const previous = await sheets.first().textContent();
    await randomize.click();
    await expect.poll(() => sheets.first().textContent()).not.toBe(previous);
    await expect.poll(zeroCount).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Utan 0", exact: true }).click();
    await expect.poll(zeroCount).toBe(0);
  }

  await page.getByRole("button", { name: "10-kamrater (add.)" }).click();
  await expect(page.getByRole("button", { name: "Med 0", exact: true })).toHaveCount(0);
  await page.goto("/subtraktion");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /100 tal \(6 min\)/ }).click();
  await expect(page.getByRole("button", { name: "Med 0", exact: true })).toHaveCount(0);
});

test("additionens talområden är oberoende av uppställningens växling och har rätt facit", async ({
  page,
}) => {
  test.setTimeout(90_000);
  for (const setting of ["Med växling", "Utan växling"]) {
    await page.goto("/addition");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    await page.getByRole("button", { name: setting, exact: true }).click();
    await page.getByRole("button", { name: "Tillbaka", exact: true }).click();
    await page.getByRole("button", { name: /100 tal \(6 min\)/ }).click();
    await page.getByRole("button", { name: "Elevblad + facit" }).click();

    const sheets = page.locator(".print-area > .hundred-tasks-page");
    await expect(sheets).toHaveCount(2);
    for (const [min, max] of [
      [1, 10],
      [1, 20],
      [10, 20],
      [10, 100],
    ]) {
      await page.getByRole("button", { name: `${min}-${max}`, exact: true }).click();
      const readRows = () =>
        sheets
          .first()
          .locator(".hundred-task")
          .evaluateAll((tasks) =>
            tasks.map((task) => [
              Number(task.querySelector(".hundred-task-left")!.textContent),
              Number(task.querySelector(".hundred-task-right")!.textContent),
            ]),
          );
      if (max === 100) {
        await expect
          .poll(async () => Math.max(...(await readRows()).map(([left, right]) => left! + right!)))
          .toBeGreaterThan(20);
      } else {
        const firstSum = min === 1 ? 2 : 11;
        const expected = Array.from({ length: max - firstSum + 1 }, (_, index) => firstSum + index);
        await expect
          .poll(async () =>
            [...new Set((await readRows()).map(([left, right]) => left! + right!))].sort(
              (a, b) => a - b,
            ),
          )
          .toEqual(expected);
      }

      const rows = await readRows();
      expect(rows).toHaveLength(100);
      const answers = await sheets.last().locator(".hundred-task-answer strong").allTextContents();
      expect(answers).toHaveLength(100);
      for (const [index, [left, right]] of rows.entries()) {
        expect(left).toBeGreaterThanOrEqual(1);
        expect(right).toBeGreaterThanOrEqual(1);
        const sum = left! + right!;
        expect(sum).toBeGreaterThanOrEqual(min);
        expect(sum).toBeLessThanOrEqual(max);
        if (min === 10) expect(Math.max(left!, right!)).toBeGreaterThanOrEqual(10);
        expect(Number(answers[index])).toBe(sum);
      }
    }
  }
});

for (const route of ["/addition", "/subtraktion"]) {
  test(`momenten numreras löpande mellan nivåerna i ${route}`, async ({ page }) => {
    await page.goto(`${route}?exercise=fractions`);
    const list = page.getByRole("region", { name: "Moment" });
    const levels = page.getByRole("group", { name: "Utmaningar" }).locator("fieldset");
    await expect(levels).toHaveCount(5, { timeout: 20_000 });
    const labels = levels.locator("label");
    const texts = await labels.allTextContents();
    expect(texts.length).toBeGreaterThan(5);
    texts.forEach((text, index) => expect(text.trim()).toMatch(new RegExp(`^${index + 1}\\. `)));
    for (const width of [1366, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() =>
          list.evaluate((element) => {
            const bounds = element.getBoundingClientRect();
            return [...element.querySelectorAll("label")].filter(
              (label) => label.getBoundingClientRect().bottom <= bounds.bottom + 1,
            ).length;
          }),
        )
        .toBe(6);
    }

    const lastLabel = labels.last();
    const lastText = (await lastLabel.innerText()).trim();
    await lastLabel.locator("input").check();
    expect(await list.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect(
      page.getByRole("group", { name: "Antal uppgifter per moment" }).locator("div").first(),
    ).toContainText(lastText);
    await expect(
      page
        .getByRole("group", { name: "Antal uppgifter per moment" })
        .locator("xpath=following-sibling::*[1]"),
    ).toHaveAttribute("aria-label", "Bildstöd och slumpning");
    await page.getByRole("button", { name: "Fäll ut" }).click();
    await expect(lastLabel).toBeVisible();
    await expect(lastLabel.locator("input")).toBeChecked();
    await page.getByRole("button", { name: "Fäll ihop" }).click();
    await expect(lastLabel.locator("input")).toBeChecked();
    await expect(
      page.getByRole("group", { name: "Antal uppgifter per moment" }).locator("div").first(),
    ).toContainText(lastText);
  });
}

test("svarsraden rymmer blandad form på elevblad och i utskrift", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/addition?exercise=fractions");
  await page.getByLabel("Hitta gemensam nämnare och skriv summan i blandad form").check({
    timeout: 20_000,
  });
  await page.getByLabel("Addera tre tal i blandad form").check();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();

  const sheets = page.locator(".print-area > .fraction-add-page");
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const key = sheets.last();
  await expect(sheet.locator(".fraction-add-mixed-answer")).toHaveCount(12);
  await expect(key.locator(".fraction-add-expression--answer")).toHaveCount(12);
  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    const measurements = await sheet.locator(".fraction-add-task").evaluateAll((tasks) =>
      tasks.map((task) => {
        const bounds = task.getBoundingClientRect();
        const expression = task.querySelector(".fraction-add-expression")!;
        const answer = expression.querySelector(".fraction-add-mixed-answer")!;
        const fractionLine = answer.querySelector(".fraction-add-answer-line")!;
        const answerBounds = answer.getBoundingClientRect();
        const lineBounds = fractionLine.getBoundingClientRect();
        const scale = answerBounds.width / parseFloat(getComputedStyle(answer).width);
        const children = [...expression.children].map((child) => child.getBoundingClientRect());
        return {
          width: parseFloat(getComputedStyle(answer).width),
          wholeSpace: (lineBounds.left - answerBounds.left) / scale,
          fractionWidth: lineBounds.width / scale,
          overflowing: children.some(
            (child) => child.left < bounds.left || child.right > bounds.right,
          ),
        };
      }),
    );
    for (const measurement of measurements) {
      expect(measurement.width).toBeGreaterThanOrEqual((17.9 * 96) / 25.4);
      expect(measurement.wholeSpace).toBeGreaterThanOrEqual((6.9 * 96) / 25.4);
      expect(measurement.fractionWidth).toBeGreaterThanOrEqual((10.9 * 96) / 25.4);
      expect(measurement.overflowing).toBe(false);
    }
  }
  const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByRole("img")).toHaveCount(2, { timeout: 40_000 });
});

test("additionstecknet centreras mellan termer med olika många siffror", async ({ page }) => {
  await page.goto("/addition?exercise=fractions");
  await page.getByLabel("Lika nämnare, summa under ett").check({ timeout: 20_000 });
  for (const index of [1, 2]) {
    await page
      .getByLabel(`Typ för term ${index}, uppgift 1`, { exact: true })
      .selectOption("whole");
  }
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  for (const [first, second] of [
    ["2", "11"],
    ["11", "2"],
  ]) {
    await page.getByLabel("Heltal för term 1, uppgift 1", { exact: true }).fill(first);
    await page.getByLabel("Heltal för term 2, uppgift 1", { exact: true }).fill(second);
    for (const media of ["screen", "print"] as const) {
      await page.emulateMedia({ media });
      const positions = await page
        .locator(".print-area > .fraction-add-page")
        .locator('[aria-label="Uppgift 1"] .fraction-add-operands')
        .evaluateAll((expressions) =>
          expressions.map((expression) =>
            [...expression.children].map((element) => {
              const rect = element.getBoundingClientRect();
              return rect.left + rect.width / 2;
            }),
          ),
        );
      expect(positions).toHaveLength(2);
      for (const [left, plus, right] of positions) {
        expect(plus).toBeCloseTo((left! + right!) / 2, 0);
      }
      await page.emulateMedia({ media: "screen" });
    }
  }
});

test("momenträknaren följer fördelningen och valt antal sidor", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/addition?exercise=fractions");
  await expect(page.getByRole("spinbutton", { name: "Antal sidor" })).toHaveValue("1", {
    timeout: 20_000,
  });
  await page.getByLabel("Lika nämnare, summa under ett").check();
  await page.getByLabel("Summan blir exakt ett").check();

  const heading = page.locator("legend").filter({ hasText: "Antal uppgifter per moment" });
  const remaining = heading.getByRole("status");
  await expect(heading.locator("..").getByRole("spinbutton", { name: "Antal sidor" })).toHaveCount(
    1,
  );
  await expect(page.getByRole("button", { name: "Fördela lika" })).toHaveCount(0);
  const firstCount = page.getByRole("spinbutton", {
    name: "Antal uppgifter för moment Lika nämnare, summa under ett",
  });
  await expect(firstCount.locator("..").locator("span")).toHaveCount(1);
  const pictureButton = page.getByRole("button", { name: "Dölj bildstöd" });
  const randomize = page.getByRole("button", { name: "Slumpa", exact: true });
  const pictureSettings = page.getByRole("group", { name: "Bildstöd och slumpning" });
  await expect(page.locator("legend", { hasText: /^Bilder$/ })).toHaveCount(0);
  await expect(heading.locator("..").locator("xpath=following-sibling::*[1]")).toHaveAttribute(
    "aria-label",
    "Bildstöd och slumpning",
  );
  const scramble = heading.locator("..").getByRole("button", { name: "Scramble" });
  await scramble.click();
  await heading.locator("..").getByRole("button", { name: "Unscramble" }).click();
  await expect(scramble).toBeVisible();
  await expect(pictureSettings.getByRole("button", { name: "Dölj bildstöd" })).toBeVisible();
  await expect(pictureSettings.getByRole("button", { name: "Svartvitt" })).toBeVisible();
  await expect(pictureSettings.getByRole("button", { name: "Slumpa" })).toBeVisible();
  await expect(pictureSettings.getByRole("button", { name: "Svartvitt" })).toBeEnabled();
  await pictureButton.click();
  await expect(pictureSettings.getByRole("button", { name: "Svartvitt" })).toBeDisabled();
  await pictureSettings.getByRole("button", { name: "Visa bildstöd" }).click();
  await expect(pictureSettings.getByRole("button", { name: "Svartvitt" })).toBeEnabled();
  await expect(pictureButton.locator("..").getByRole("button", { name: "Slumpa" })).toHaveCount(1);
  const pictureBox = await pictureButton.boundingBox();
  const randomizeBox = await randomize.boundingBox();
  const rowBox = await pictureButton.locator("..").boundingBox();
  expect(pictureBox).not.toBeNull();
  expect(randomizeBox).not.toBeNull();
  expect(rowBox).not.toBeNull();
  expect(randomizeBox!.y).toBeGreaterThanOrEqual(pictureBox!.y - 2);
  expect(randomizeBox!.y).toBeLessThan(pictureBox!.y + pictureBox!.height);
  expect(randomizeBox!.x + randomizeBox!.width).toBeCloseTo(rowBox!.x + rowBox!.width, 0);
  await expect(remaining).toHaveText("±0");
  await firstCount.fill("5");
  await expect(remaining).toHaveText("+1");
  await expect(remaining).toHaveAccessibleName("1 uppgift kan läggas till");
  await firstCount.fill("8");
  await expect(remaining).toHaveText("−2");
  await expect(remaining).toHaveAccessibleName("2 uppgifter behöver tas bort");

  await page.getByRole("spinbutton", { name: "Antal sidor" }).fill("3");
  await expect(remaining).toHaveText("±0");
  await expect(firstCount).toHaveValue("18");
  await firstCount.fill("17");
  await expect(remaining).toHaveText("+1");
  await heading.getByRole("button", { name: "Rensa val" }).click();
  await expect(page.getByRole("spinbutton", { name: "Antal sidor" })).toHaveValue("3");
});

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
