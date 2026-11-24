import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [320, 393, 820, 1024, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 852 },
    });
    const page = await context.newPage();
    await page.goto(process.env.TERMLEAF_URL || "http://127.0.0.1:4176");
    const deskSource = page.locator(".source-print");
    const close = () =>
      page.getByRole("button", { name: "Close", exact: true }).click();
    await deskSource.click();
    assert.match(await page.locator("dialog").innerText(), /58/);
    await close();
    if (width === 393) {
      await page.locator('[data-a="material"]').click();
      await page.locator("#bookTitle").fill("Astronomy journal");
      await page.locator("#question").fill("What did I see at dusk?");
      await page.locator("#sourceTitle").fill("Courtyard observation");
      await page
        .locator("#passage")
        .fill("The Moon appeared over the courtyard at dusk.");
      await page
        .getByRole("button", { name: "Save source", exact: true })
        .click();
      await page.locator("#draft").fill("I saw the Moon over the courtyard.");
      await page.getByText("Saved on this device", { exact: true }).waitFor();
      await page.locator('[data-a="nav:home"]:visible').last().click();
      assert.match(
        await page.locator(".folio-note").innerText(),
        /I saw the Moon/,
      );
      assert.match(await deskSource.innerText(), /Moon appeared/);
      await deskSource.click();
      assert.match(
        await page.locator("dialog").innerText(),
        /Courtyard observation/,
      );
      await close();
    }
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      String(width),
    );
    await context.close();
  }
  console.log(
    "Source previews, saved draft, personal notebook and five viewport widths passed.",
  );
} finally {
  await browser.close();
}
