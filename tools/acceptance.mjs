import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import fs from "node:fs/promises";
const origin = process.env.TERMLEAF_URL || "http://127.0.0.1:4176";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-background-networking"],
});
const context = await browser.newContext({
  viewport: { width: 1360, height: 900 },
  acceptDownloads: true,
});
const page = await context.newPage(),
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const btn = (x) =>
  page
    .getByRole("button", { name: x, exact: true })
    .filter({ visible: true })
    .first();
const data = {
  device: "Desktop Chrome, fresh isolated profile",
  browser: browser.version(),
  route: "Prepared earlier",
  start: new Date().toISOString(),
  checks: {},
};
const start = performance.now();
try {
  await page.goto(origin);
  await btn("Try a sample lesson").waitFor();
  await page.screenshot({ path: "evidence/01-desk.png" });
  await btn("Try a sample lesson").click();
  await btn("Figure 2 · temperature readings · v1").click();
  assert.match(await page.locator("dialog").innerText(), /58 °C/);
  await btn("Close").click();
  const sentence =
    "At 20 minutes the covered cup was 58 °C and the open cup was 46 °C.";
  await page.locator("#draft").fill(sentence);
  await page.getByText("Saved on this device", { exact: true }).waitFor();
  await page.screenshot({ path: "evidence/02-reader.png" });
  await page.reload();
  await btn("Continue where I stopped").click();
  assert.equal(await page.locator("#draft").inputValue(), sentence);
  await btn("Practice this").click();
  await page.locator("#length").selectOption("1");
  await btn("Start practice").click();
  await page.locator("#answer").fill("8");
  await btn("Finish practice").click();
  await page.getByText("1 of 1 checked answers correct.").waitFor();
  data.checks.fiveMinuteAutomationSeconds = +(
    (performance.now() - start) /
    1000
  ).toFixed(2);
  await btn("Retry a concept").click();
  await page
    .getByRole("heading", { name: /difference between the cups at 20/ })
    .waitFor();
  await page.locator("#answer").fill("12");
  await btn("Finish practice").click();
  await btn("Dispute answer").click();
  await page.getByText(/excluded from score/).waitFor();
  await btn("Rehearse this").click();
  await page.locator("#transcript").fill("The lid stopped evaporation.");
  await btn("Confirm words and get feedback").click();
  await btn("Try again").click();
  await page
    .locator("#transcript")
    .fill(sentence + " Temperature alone cannot isolate evaporation.");
  await btn("Confirm words and get feedback").click();
  await page.getByText(/Both measured temperatures/).waitFor();
  await page.screenshot({ path: "evidence/03-rehearsal.png" });
  data.checks.twoTakes = true;
  await btn("Notebook").click();
  await btn("New version").click();
  await page
    .locator("#passage")
    .fill(
      (await page.locator("#passage").inputValue()).replace(
        "20 | 58 | 46",
        "20 | 58 | 48",
      ),
    );
  await btn("Save version").click();
  await btn("Practice this").click();
  await btn("New set").click();
  await btn("Start practice").click();
  await page.locator("#answer").fill("8");
  await btn("Save and continue").click();
  await page.getByText("Question 2 of 3").waitFor();
  await page.reload();
  await btn("Continue where I stopped").click();
  await page.getByText("Question 2 of 3").waitFor();
  await btn("Skip").click();
  await page.locator("#answer").fill("10");
  await btn("Finish practice").click();
  await page.getByText(/48 °C differ by 10 °C/).waitFor();
  data.checks.versionedNumericsAndRestart = true;
  await btn("Study desk").click();
  await btn("Merewick market Try a history oral defence").click();
  await btn("Say it aloud").click();
  await page.locator("#transcript").fill("The bridge caused growth.");
  await btn("Confirm words and get feedback").click();
  await btn("Try again").click();
  await page
    .locator("#transcript")
    .fill(
      "The ledger changed from 18 to 27 stalls. The timing alone does not prove causation.",
    );
  await btn("Confirm words and get feedback").click();
  data.checks.historyTwoTakes = true;
  await btn("Study desk").click();
  await btn("Use my material").click();
  await page.locator("#bookTitle").fill("Window garden");
  await page.locator("#question").fill("What changed after moving the pot?");
  await page.locator("#sourceTitle").fill("My observations");
  await page
    .locator("#passage")
    .fill(
      "On Monday the stem was 7 cm tall. On Friday it was 9 cm tall. The pot was moved on Wednesday.",
    );
  await btn("Save source").click();
  await page.locator("#draft").fill("The stem grew 2 cm.");
  await page.getByText("Saved on this device", { exact: true }).waitFor();
  await btn("Offline copy").click();
  await page.waitForFunction(() =>
    document.querySelector("#size")?.textContent?.includes("KB"),
  );
  const download = page.waitForEvent("download");
  await btn("Verify and save copy").click();
  await (await download).saveAs("fixtures/window-garden.termleaf");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await btn("Continue where I stopped").click();
  await btn("Notebook").click();
  assert.equal(
    await page.locator("#draft").inputValue(),
    "The stem grew 2 cm.",
  );
  data.checks.webOfflineReload = "Browser network emulation";
  await btn("Practice this").click();
  await btn("Start practice").click();
  await page.locator("#answer").fill("There was an increase of 2 cm.");
  await btn("Save and continue").click();
  await btn("Finish practice").click();
  await context.setOffline(false);
  await btn("Study desk").click();
  await page.setViewportSize({ width: 320, height: 700 });
  await page.screenshot({ path: "evidence/04-narrow.png" });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  data.checks.narrow320 = true;
  const fresh = await browser.newContext();
  const p = await fresh.newPage();
  await p.goto(origin);
  const chooser = p.waitForEvent("filechooser");
  await p.getByRole("button", { name: /Open an offline copy/ }).click();
  await (await chooser).setFiles("fixtures/window-garden.termleaf");
  await p.locator("#draft").waitFor();
  assert.equal(await p.locator("#draft").inputValue(), "The stem grew 2 cm.");
  data.checks.importRestoresSourceAndDraft = true;
  await fresh.close();
  const latency = [];
  for (let i = 0; i < 12; i++) {
    const t = performance.now();
    await page.reload();
    await page
      .getByRole("button", { name: "Continue where I stopped" })
      .waitFor();
    latency.push(performance.now() - t);
  }
  latency.sort((a, b) => a - b);
  data.checks.warmOpenMs = {
    samples: 12,
    p50: Math.round(latency[5]),
    p95: Math.round(latency[11]),
  };
  data.checks.modelAvailability = await page.evaluate(async () =>
    globalThis.LanguageModel
      ? await LanguageModel.availability({
          expectedInputs: [{ type: "text", languages: ["en"] }],
          expectedOutputs: [{ type: "text", languages: ["en"] }],
        })
      : "unavailable",
  );
  assert.deepEqual(errors, []);
  data.passed = true;
} catch (err) {
  console.error((await page.locator("main").innerText()).slice(0, 1800));
  throw err;
} finally {
  await fs.writeFile(
    "evidence/chrome-acceptance.json",
    JSON.stringify({ ...data, errors }, null, 2),
  );
  await browser.close();
}
