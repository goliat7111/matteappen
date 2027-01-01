import { expect, test, type Locator } from "@playwright/test";

async function expectEmptyLeadingColumn(sheet: Locator) {
  const offsets = await sheet.locator(".division-box--grid").evaluateAll((boxes) =>
    boxes.map((box) => {
      const numerator = box.querySelector(".division-numerator");
      if (!numerator) throw new Error("Täljare saknas");
      const left =
        box.getBoundingClientRect().left + parseFloat(getComputedStyle(box).borderLeftWidth);
      const columns =
        Number(getComputedStyle(box).getPropertyValue("--division-grid-columns")) || 9;
      return numerator.getBoundingClientRect().left - left - box.clientWidth / columns;
    }),
  );
  expect(offsets).toHaveLength(12);
  for (const offset of offsets) expect(Math.abs(offset)).toBeLessThan(1);
}

async function expectTwoEmptyRows(sheet: Locator) {
  const positions = await sheet.locator(".division-box--grid").evaluateAll((boxes) =>
    boxes.map((box) => {
      const numerator = box.querySelector(".division-numerator");
      const denominator = box.querySelector(".division-denominator");
      const answer = box.querySelector(".division-answer");
      const equals = box.querySelector(".short-division--student > span");
      if (!numerator || !denominator || !answer || !equals) {
        throw new Error("Divisionsuppställning saknas");
      }
      const top =
        box.getBoundingClientRect().top + parseFloat(getComputedStyle(box).borderTopWidth);
      const cellHeight = (6.5 * 96) / 25.4;
      const denominatorBounds = denominator.getBoundingClientRect();
      const equalsBounds = equals.getBoundingClientRect();
      return {
        numerator: numerator.getBoundingClientRect().top - top - 2 * cellHeight,
        denominator:
          (denominatorBounds.top + denominatorBounds.bottom) / 2 - top - 3.5 * cellHeight,
        equals: (equalsBounds.top + equalsBounds.bottom) / 2 - top - 3 * cellHeight,
        line: answer.getBoundingClientRect().bottom - numerator.getBoundingClientRect().bottom,
        overflow: denominatorBounds.bottom - box.getBoundingClientRect().bottom,
      };
    }),
  );
  expect(positions).toHaveLength(12);
  for (const position of positions) {
    expect(Math.abs(position.numerator)).toBeLessThan(1);
    expect(Math.abs(position.denominator)).toBeLessThan(1);
    expect(Math.abs(position.equals)).toBeLessThan(1);
    expect(Math.abs(position.line)).toBeLessThan(1);
    expect(position.overflow).toBeLessThanOrEqual(0);
  }
}

async function expectDigitsCentered(sheet: Locator) {
  const offsets = await sheet.locator(".division-box--grid").evaluateAll((boxes) =>
    boxes.flatMap((box) => {
      const bounds = box.getBoundingClientRect();
      const style = getComputedStyle(box);
      const left = bounds.left + parseFloat(style.borderLeftWidth);
      const top = bounds.top + parseFloat(style.borderTopWidth);
      const columns = Number(style.getPropertyValue("--division-grid-columns")) || 9;
      const cellWidth = box.clientWidth / columns;
      const cellHeight = (6.5 * 96) / 25.4;
      return [...box.querySelectorAll(".division-digit, .division-denominator-digit")].map(
        (digit) => {
          const text = digit.firstChild;
          if (!text || text.nodeType !== Node.TEXT_NODE) throw new Error("Siffra saknas");
          const range = document.createRange();
          range.selectNodeContents(text);
          const rect = range.getBoundingClientRect();
          const x = (rect.left + rect.right) / 2 - left;
          const y = (rect.top + rect.bottom) / 2 - top;
          return {
            x: Math.abs(x - (Math.floor(x / cellWidth) + 0.5) * cellWidth),
            y: Math.abs(y - (Math.floor(y / cellHeight) + 0.5) * cellHeight),
          };
        },
      );
    }),
  );
  expect(offsets.length).toBeGreaterThan(0);
  for (const offset of offsets) {
    expect(offset.x).toBeLessThan(1);
    expect(offset.y).toBeLessThan(1.5);
  }
}

async function expectCommasAtCellCorners(commas: Locator) {
  await expect(commas.first()).toBeVisible();
  const offsets = await commas.evaluateAll((elements) =>
    elements.map((comma) => {
      const rect = comma.getBoundingClientRect();
      const cell = comma.parentElement;
      if (!cell) throw new Error("Kommat saknar sifferruta");
      const cellRect = cell.getBoundingClientRect();
      const bottomBorder = cell.matches(".division-numerator .division-digit")
        ? parseFloat(getComputedStyle(cell.parentElement!).borderBottomWidth)
        : 0;
      const style = getComputedStyle(comma);
      const context = document.createElement("canvas").getContext("2d");
      if (!context) throw new Error("Typsnittet kunde inte mätas");
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const metrics = context.measureText(",");
      const lineHeight = parseFloat(style.lineHeight);
      const scale = rect.height / lineHeight;
      const baseline =
        rect.top +
        ((lineHeight - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2 +
          metrics.fontBoundingBoxAscent) *
          scale;
      const inkCenter =
        baseline +
        ((metrics.actualBoundingBoxDescent - metrics.actualBoundingBoxAscent) / 2) * scale;
      return {
        x: Math.abs((rect.left + rect.right) / 2 - cellRect.right),
        y: Math.abs(inkCenter - cellRect.bottom - bottomBorder),
        extraFontSize: parseFloat(style.fontSize) - parseFloat(getComputedStyle(cell).fontSize),
      };
    }),
  );
  for (const offset of offsets) {
    expect(offset.x).toBeLessThan(1);
    expect(offset.y).toBeLessThan(1.5);
    expect(offset.extraFontSize).toBeCloseTo((5 * 96) / 72, 1);
  }
}

test("Divisionstalet har samma storlek som uppgiftsnumret", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Täljare till").fill("9099");
  await page.getByLabel("Täljare från").fill("9099");
  await page.getByLabel("Nämnare från").fill("9");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets).toHaveCount(2);
  const expressions = sheets.locator(".own-setup-expression");
  await expect(expressions).toHaveCount(24);
  await expect(expressions.first()).toContainText("9099 / 9");

  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    const sizes = await expressions.evaluateAll((elements) =>
      elements.map((element) => {
        const number = element.querySelector(".own-setup-number");
        if (!number) throw new Error("Uppgiftsnummer saknas");
        return {
          expression: parseFloat(getComputedStyle(element).fontSize),
          number: parseFloat(getComputedStyle(number).fontSize),
          expressionWeight: getComputedStyle(element).fontWeight,
          numberWeight: getComputedStyle(number).fontWeight,
          fontFamily: getComputedStyle(element).fontFamily,
          clipped: element.scrollWidth > element.clientWidth,
        };
      }),
    );
    for (const size of sizes) {
      expect(size.expression).toBe(size.number);
      expect(size.expressionWeight).toBe("400");
      expect(size.numberWeight).toBe("400");
      expect(size.fontFamily).toBe("Arial, sans-serif");
      expect(size.clipped).toBe(false);
    }
    for (const setup of await sheets.locator(".short-division").all()) {
      await expect(setup).toHaveCSS("font-family", "Arial, sans-serif");
    }
  }
});

test("Decimalvalen anpassas till täljarens talområde", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  const decimals = page.getByLabel("Decimaler i täljaren");
  await decimals.selectOption("3");
  await page.getByLabel("Täljare till").fill("9999");
  await expect(decimals).toHaveValue("1");
  await expect(decimals.locator('option[value="1"]')).toBeEnabled();
  await expect(decimals.locator('option[value="2"]')).toBeDisabled();
  await expect(decimals.locator('option[value="3"]')).toBeDisabled();
  await expect(decimals.locator('option[value="-1"]')).toHaveText("Slumpa (0–1)");
  await expect(page.getByText("Högst 1 decimal i det valda talområdet.")).toBeVisible();
  await decimals.selectOption("-1");
  await expect(page.getByText(/slumpat antal decimaler \(0–1\)/)).toBeVisible();

  await page.getByLabel("Täljare till").fill("99999");
  await expect(decimals).toHaveValue("0");
  await expect(decimals.locator('option[value="1"]')).toBeDisabled();
  await expect(decimals.locator('option[value="-1"]')).toBeDisabled();

  await page.getByLabel("Täljare till").fill("999");
  await expect(decimals.locator('option[value="2"]')).toBeEnabled();
  await expect(decimals.locator('option[value="3"]')).toBeDisabled();
  await expect(decimals.locator('option[value="-1"]')).toHaveText("Slumpa (0–2)");
});

test("Femsiffriga divisioner ryms i rutnätet och sex siffror avvisas", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Täljare till").fill("99990");
  await page.getByLabel("Täljare från").fill("99990");
  await page.getByLabel("Nämnare från").fill("9");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  await expect(sheet.locator(".own-setup-expression").first()).toContainText("99990 / 9");
  await expect(sheet.locator(".division-numerator").first().locator(".division-digit")).toHaveCount(
    5,
  );
  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    await expectEmptyLeadingColumn(sheet);
    await expectTwoEmptyRows(sheet);
    await expectDigitsCentered(sheet);
    const layout = await sheet.locator(".division-box--grid").evaluateAll((boxes) =>
      boxes.map((box) => {
        const answer = box.querySelector(".division-answer");
        const fraction = box.querySelector(".division-numerator");
        if (!answer || !fraction) throw new Error("Divisionsuppställning saknas");
        const bounds = box.getBoundingClientRect();
        const line = answer.getBoundingClientRect();
        return {
          width: line.width,
          inside: line.right <= bounds.right,
          aligned: Math.abs(line.bottom - fraction.getBoundingClientRect().bottom),
        };
      }),
    );
    for (const line of layout) {
      expect(Math.abs(line.width - (20 * 96) / 25.4)).toBeLessThan(1);
      expect(line.inside).toBe(true);
      expect(line.aligned).toBeLessThan(1);
    }
  }
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });
  await page.getByLabel("Täljare från").fill("998");
  await page.getByLabel("Täljare till").fill("999");
  await page.getByLabel("Decimaler i täljaren").selectOption("2");
  await expect(sheet.locator(".division-numerator .worksheet-comma").first()).toBeVisible();
  await expect(sheet.locator(".division-numerator").first().locator(".division-digit")).toHaveCount(
    5,
  );
  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    await expectEmptyLeadingColumn(sheet);
    await expectDigitsCentered(sheet);
    await expectCommasAtCellCorners(sheet.locator(".division-box--grid .worksheet-comma"));
  }
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByRole("img", { name: "Sida 1 av 2" })).toBeVisible({ timeout: 30_000 });
  await expect(preview.getByRole("img", { name: "Sida 2 av 2" })).toBeVisible();
  await preview.getByRole("button", { name: "Stäng" }).click();
  await page.getByLabel("Täljare till").fill("100000");
  await expect(page.getByRole("alert")).toContainText("99999");
});

test("Femsiffriga divisioner ryms på 100-talsbladet", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Täljare till").fill("99990");
  await page.getByLabel("Täljare från").fill("99990");
  await page.getByLabel("Nämnare från").fill("9");
  await page.getByRole("radio", { name: "100 tal (6 min)" }).check();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.hundred-tasks-page--division-quick");
  await expect(sheets).toHaveCount(2);
  await expect(sheets.last().locator(".hundred-task-answer strong")).toHaveCount(100);
  await expect(sheets.last().locator(".hundred-task-answer strong").first()).toHaveText("11110");
  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    const overflow = await sheets.locator(".hundred-task").evaluateAll((tasks) =>
      tasks
        .flatMap((task) => {
          const column = task.closest(".hundred-tasks-column");
          if (!column) throw new Error("Uppgiftskolumn saknas");
          const bounds = column.getBoundingClientRect();
          const texts = [...task.querySelectorAll("span")]
            .filter((span) => span.textContent?.trim())
            .map((span) => {
              const range = document.createRange();
              range.selectNodeContents(span);
              const rect = range.getBoundingClientRect();
              return { text: span.textContent, left: rect.left, right: rect.right };
            });
          return texts.flatMap((text, index) => {
            const previous = texts[index - 1];
            return text.left < bounds.left ||
              text.right > bounds.right ||
              (previous && text.left < previous.right)
              ? [{ text, previous, bounds: { left: bounds.left, right: bounds.right } }]
              : [];
          });
        })
        .slice(0, 3),
    );
    expect(overflow).toEqual([]);
  }
});

test("Kvotstrecket behåller sin tidigare längd i rutnätet", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets).toHaveCount(2);
  const sheet = sheets.first();
  const lines = sheet.locator(".division-box--grid .division-answer");
  await expect(lines).toHaveCount(12);

  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    await expectEmptyLeadingColumn(sheet);
    const widths = await lines.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().width),
    );
    for (const width of widths) expect(Math.abs(width - (20 * 96) / 25.4)).toBeLessThan(1);
  }
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });

  await page.getByLabel("Täljare till").fill("9999");
  await page.getByLabel("Täljare från").fill("1000");
  await expect(sheet.locator(".division-numerator").first().locator(".division-digit")).toHaveCount(
    4,
  );
  await expectEmptyLeadingColumn(sheet);
  const widths = await lines.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().width),
  );
  for (const width of widths) expect(Math.abs(width - (20 * 96) / 25.4)).toBeLessThan(1);
  const gaps = await lines.evaluateAll((elements) =>
    elements.map((line) => {
      const equals = line.closest(".short-division")?.querySelector(":scope > span");
      if (!equals) throw new Error("Likhetstecken saknas");
      const range = document.createRange();
      range.selectNodeContents(equals);
      return line.getBoundingClientRect().left - range.getBoundingClientRect().right;
    }),
  );
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(0);
});

test("Divisionens siffror centreras i rutnätets rutor", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  const sheet = sheets.first();
  await expect(sheets).toHaveCount(2);
  await expect(sheet.locator(".division-box--grid")).toHaveCount(12);

  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    await expectTwoEmptyRows(sheet);
    await expectDigitsCentered(sheet);
  }
  await page.emulateMedia({ media: "screen" });

  await page.getByLabel("Täljare till").fill("9999");
  await page.getByLabel("Täljare från").fill("1000");
  await expect(sheet.locator(".division-numerator .division-digit").first()).toBeVisible();
  await expect(sheet.locator(".division-numerator").first().locator(".division-digit")).toHaveCount(
    4,
  );
  await expectDigitsCentered(sheet);

  await page.getByLabel("Täljare från").fill("99");
  await page.getByLabel("Täljare till").fill("999");
  await page.getByLabel("Decimaler i täljaren").selectOption("2");
  await expect(sheet.locator(".division-numerator .worksheet-comma").first()).toBeVisible();
  await expectDigitsCentered(sheet);
  await expectCommasAtCellCorners(sheet.locator(".division-box--grid .worksheet-comma"));

  await page.getByLabel("Decimaler i täljaren").selectOption("0");
  await page.getByRole("radio", { name: "Med rest (bara heltal)" }).check();
  await expect(sheet.locator(".division-remainder").first()).toBeVisible();
  await expectTwoEmptyRows(sheet);
  await expectDigitsCentered(sheet);
  await expect(sheets.last().locator(".division-answer.is-answer")).toHaveCount(12);

  await page.getByRole("radio", { name: "Förlänga/förkorta (huvudräkning)" }).check();
  await expect(sheet.locator(".division-denominator .worksheet-comma").first()).toBeVisible();
  await expectDigitsCentered(sheet);
  await expectCommasAtCellCorners(sheet.locator(".division-box--grid .worksheet-comma"));
});

test("Restfältet ligger på nästa radlinje i divisionens rutnät", async ({ page }) => {
  await page.goto("/division");
  await page.waitForLoadState("networkidle");
  await page.getByRole("radio", { name: "Med rest (bara heltal)" }).check();
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.division-twelve-page");
  await expect(sheets).toHaveCount(2);
  const remainders = sheets.first().locator(".division-box--grid .division-remainder");
  await expect(remainders).toHaveCount(12);
  await expect(sheets.last().locator(".division-answer.is-answer")).toHaveCount(12);

  for (const large of [false, true]) {
    if (large) {
      await page.getByLabel("Täljare till").fill("99998");
      await page.getByLabel("Täljare från").fill("99998");
      await page.getByLabel("Nämnare från").fill("9");
    }
    for (const media of ["screen", "print"] as const) {
      await page.emulateMedia({ media });
      const positions = await remainders.evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.closest(".division-box--grid");
          if (!box) throw new Error("Divisionsrutnät saknas");
          const line = element.querySelector(".division-remainder-line");
          if (!line) throw new Error("Reststreck saknas");
          const bounds = element.getBoundingClientRect();
          const boxBounds = box.getBoundingClientRect();
          const lineBounds = line.getBoundingClientRect();
          const columns =
            Number(getComputedStyle(box).getPropertyValue("--division-grid-columns")) || 9;
          const cellWidth = box.clientWidth / columns;
          const top = boxBounds.top + parseFloat(getComputedStyle(box).borderTopWidth);
          return {
            offset: lineBounds.bottom - top - (5 * 6.5 * 96) / 25.4,
            width: lineBounds.width - 2 * cellWidth,
            overflow: Math.max(
              bounds.right - boxBounds.right,
              bounds.bottom - boxBounds.bottom,
              lineBounds.right - boxBounds.right,
            ),
          };
        }),
      );
      for (const position of positions) {
        expect(Math.abs(position.offset)).toBeLessThan(1);
        expect(Math.abs(position.width)).toBeLessThan(1);
        expect(position.overflow).toBeLessThanOrEqual(0);
      }
    }
    await page.emulateMedia({ media: "screen" });
  }
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Förhandsgranska & ladda ner PDF" }).click();
  const preview = page.getByRole("dialog", { name: "Förhandsgranskning av PDF" });
  await expect(preview.getByRole("img", { name: "Sida 1 av 2" })).toBeVisible({ timeout: 30_000 });
  await expect(preview.getByRole("img", { name: "Sida 2 av 2" })).toBeVisible();
});

test("Decimalkomman ligger i rutnätets korsningar", async ({ page }) => {
  for (const path of ["/addition", "/subtraktion"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Uppställning Skapa/ }).click();
    await page.getByRole("button", { name: "Decimaltal", exact: true }).click();
    await page.getByRole("button", { name: "Elevblad + facit" }).click();
    const sheets = page.locator(".print-area > .a4-page.addsub-page");
    await expect(sheets).toHaveCount(2);
    for (const media of ["screen", "print"] as const) {
      await page.emulateMedia({ media });
      await expectCommasAtCellCorners(sheets.locator(".addsub-cell > .worksheet-comma"));
    }
    await page.emulateMedia({ media: "screen" });
  }

  await page.goto("/multiplikation");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Mult. uppställning" }).click();
  await page.getByRole("combobox", { name: "Övre talet" }).selectOption("1");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const sheets = page.locator(".print-area > .a4-page.exercise-twelve-page");
  await expect(sheets).toHaveCount(2);
  for (const media of ["screen", "print"] as const) {
    await page.emulateMedia({ media });
    await expectCommasAtCellCorners(sheets.locator(".multiplication-answer-grid .worksheet-comma"));
  }
  const pdf = await page.pdf({ printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.emulateMedia({ media: "screen" });

  await page.goto("/blandade-mallar?worksheet=daily");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Svårighetsgrad").selectOption("5");
  await page.getByRole("button", { name: "Elevblad + facit" }).click();
  const mixedCommas = page.locator(".mixed-division-setup .worksheet-comma");
  for (let seed = 1; seed <= 30 && (await mixedCommas.count()) === 0; seed++) {
    await page.locator("button.randomize-button").evaluate((element, initialSeed) => {
      const originalRandom = Math.random;
      let state = initialSeed;
      Math.random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      };
      try {
        (element as HTMLButtonElement).click();
      } finally {
        Math.random = originalRandom;
      }
    }, seed);
  }
  await expectCommasAtCellCorners(mixedCommas);
});
