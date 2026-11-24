import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: 640, height: 900 },
  reducedMotion: "reduce",
});
const btn = (name) =>
  page
    .getByRole("button", { name, exact: true })
    .filter({ visible: true })
    .first();
const report = {
  at: new Date().toISOString(),
  browser: browser.version(),
  checks: {},
};
try {
  await page.goto(process.env.TERMLEAF_URL || "http://127.0.0.1:4176/");
  await btn("Try a sample lesson").waitFor();
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").innerText(), "Skip to notebook");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(":focus").getAttribute("id"), "main");
  report.checks.skipLinkKeyboard = true;
  await btn("Try a sample lesson").click();
  await btn("Compare sources").click();
  assert.equal(await page.locator("dialog .comparison article").count(), 2);
  await page.keyboard.press("Escape");
  await btn("Understand this source").click();
  assert.match(await page.locator("dialog").innerText(), /58 °C/);
  await btn("Close").click();
  await page.locator("#draft").fill("The covered cup stayed warmer.");
  await page.getByText("Saved on this device", { exact: true }).waitFor();
  await btn("Review my explanation").click();
  assert.match(
    await page.locator("dialog").innerText(),
    /The covered cup stayed warmer/,
  );
  await btn("Close").click();
  report.checks.preparedGuideCompareWritingConsent = true;
  await page.setViewportSize({ width: 320, height: 800 });
  await page.locator("html").evaluate((e) => (e.style.fontSize = "200%"));
  const dimensions = () =>
    page.evaluate(() => ({
      width: innerWidth,
      content: document.documentElement.scrollWidth,
    }));
  report.checks.largeTextReader = await dimensions();
  console.log(
    await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter(
          (e) =>
            e.getBoundingClientRect().right > 321 &&
            getComputedStyle(e).display !== "none",
        )
        .map((e) => [
          e.tagName,
          e.className,
          e.clientWidth,
          Math.round(e.getBoundingClientRect().right),
        ])
        .slice(0, 28),
    ),
  );
  assert.ok(report.checks.largeTextReader.content <= 322);
  await btn("Practice this").click();
  report.checks.largeTextSetup = await dimensions();
  assert.ok(report.checks.largeTextSetup.content <= 322);
  await btn("Speak").click();
  report.checks.largeTextRehearsal = await dimensions();
  assert.ok(report.checks.largeTextRehearsal.content <= 322);
  report.passed = true;
} finally {
  await fs.writeFile(
    "evidence/reading-accessibility.json",
    JSON.stringify(report, null, 2),
  );
  console.log(report);
  await browser.close();
}
