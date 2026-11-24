import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { unzipSync, strFromU8 } from "fflate";
const origin = process.env.TERMLEAF_URL || "http://127.0.0.1:4176";
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "termleaf-studio-test-"));
const browser = await chromium.launch({
  channel: "chrome",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
const context = await browser.newContext({
  permissions: ["microphone", "camera"],
  viewport: { width: 390, height: 844 },
  acceptDownloads: true,
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const act = (a) => page.locator('[data-a="' + a + '"]:visible').first();
const click = (a) => act(a).click();
const fill = (k, v) => page.locator('[data-studio-field="' + k + '"]').fill(v);
const next = () => click("studioNext");
const report = {
  at: new Date().toISOString(),
  browser: browser.version(),
  completed: [],
  errors,
};
const cases = {
  investigate: [
    { prediction: "The folds should hold twice as many coins." },
    { unit: "Coins", first: "3", second: "11" },
    { finding: "The folds held eight more coins with the same gap." },
  ],
  debate: [
    { claim: "Consider starting school later." },
    {},
    { reply: "Travel schedules need to work for students who ride the bus." },
  ],
  drawing: [
    { intent: "Make the shape feel calm." },
    { change: "I gave the line more space." },
    { choice: "The second version feels quieter." },
  ],
  drama: [
    { cue: "Is anybody sitting here?" },
    { firstTake: "Welcome the visitor." },
    { secondTake: "I held a pause before the last word." },
  ],
  build: [
    { constraint: "A one-sheet stand must stay upright." },
    { test: "The narrow base tipped over." },
    { redesign: "A wider fold stayed upright on two taps." },
  ],
  maths: [
    { outcomeA: "Heads", outcomeB: "Tails", guess: "About half heads." },
    {},
    { interpret: "Two of three landed heads; repeat with more trials." },
  ],
  museum: [
    { object: "Printed ticket dated 1998" },
    { label: "A ride on the local bus." },
    { credit: "The date is printed; the original owner is unknown." },
  ],
  language: [
    { route: "School to Station" },
    { directions: "Walk north then east twice." },
    { arrival: "Station", improved: "Pass the café, then stop." },
  ],
};
let exportPath;
async function exportNotebook(media) {
  await click("nav:offline");
  await page.locator("#includeMedia").setChecked(media);
  const downloading = page.waitForEvent("download");
  await click("export");
  const download = await downloading;
  const p = path.join(tmp, media ? "full.termleaf" : "text.termleaf");
  await download.saveAs(p);
  const pack = unzipSync(await fs.readFile(p));
  return {
    p,
    book: JSON.parse(strFromU8(pack["records.json"])),
    assets: Object.keys(pack).filter((k) => k.startsWith("assets/")),
  };
}
try {
  await page.goto(origin);
  await act("studioGallery").waitFor();
  await page.screenshot({
    path: "evidence/studio-desk-phone.png",
    fullPage: true,
  });
  const start = performance.now();
  await click("studioGallery");
  await page.screenshot({
    path: "evidence/studio-picker-phone.png",
    fullPage: true,
  });
  for (const [kind, steps] of Object.entries(cases)) {
    if (["build", "maths", "museum", "language"].includes(kind))
      await page
        .getByText("Explore four more activities", { exact: true })
        .click();
    await click("studioStart:" + kind);
    if (kind === "investigate") {
      await next();
      assert.match(
        await page.locator("#studioError").innerText(),
        /prediction/i,
      );
    }
    for (const [i, fields] of steps.entries()) {
      for (const [key, v] of Object.entries(fields)) await fill(key, v);
      if (kind === "investigate" && i === 1) {
        await page.evaluate(async () => {
          await navigator.serviceWorker.ready;
        });
        await context.setOffline(true);
        await page.reload();
        await click("start");
        assert.equal(
          await page.locator('[data-studio-field="first"]').inputValue(),
          "3",
        );
        report.offlineResume = true;
      }
      if (kind === "debate" && i === 1) {
        await click("studioChallenge");
        assert.ok(
          (await page.locator('[data-studio-field="objection"]').inputValue())
            .length > 12,
        );
      }
      if (kind === "drawing" && i < 2) {
        const canvas = page.locator("canvas");
        await canvas.scrollIntoViewIfNeeded();
        const bb = await canvas.boundingBox();
        await page.mouse.move(bb.x + 25, bb.y + 25);
        await page.mouse.down();
        await page.mouse.move(bb.x + 130, bb.y + 50 + i * 12, { steps: 8 });
        await page.mouse.up();
      }
      if (kind === "drama") {
        const key = ["cue", "take1", "take2"][i];
        const id = (i === 2 ? "studioFilm:" : "studioRecord:") + key;
        await click(id);
        await page
          .getByRole("button", { name: "Stop recording", exact: true })
          .waitFor();
        await page.waitForTimeout(900);
        await click(id);
        await page
          .locator(i === 2 ? "video" : "audio")
          .last()
          .waitFor();
        if (i === 0)
          await page
            .locator("audio")
            .last()
            .evaluate(async (a) => {
              await a.play();
            });
      }
      if (kind === "maths" && i === 1) {
        for (const k of ["a", "b", "b"]) await click("studioTally:" + k);
        await click("studioUndo");
        await click("studioTally:a");
      }
      if (kind === "language" && i === 2) {
        for (const city of ["School", "Library", "Café", "Station"])
          await click("studioMap:" + city);
      }
      await next();
    }
    await page.getByRole("heading", { name: "Your finished work" }).waitFor();
    report.completed.push(kind);
    if (kind === "investigate") {
      assert.match(await page.locator(".studio-notes").innerText(), /\+8/);
      report.firstActivitySeconds = +(
        (performance.now() - start) /
        1000
      ).toFixed(2);
      await page.getByText("Leave myself a note for next time").click();
      await fill("nextTime", "Try the same bridge with a shorter gap.");
      await click("nav:home");
      await page.getByText("Try the same bridge with a shorter gap.", {exact:false}).first().waitFor();
      await click("start");
      await click("studioAgain");
      assert.equal(await page.locator('[data-studio-field="prediction"]').inputValue(), "");
      await click("studioGallery");
      await page.getByRole("button", {name:/Investigation.*Attempt 1.*Finished/}).first().click();
      report.nextVisitAndSeparateAttempts = true;
      await click("studioPractice");
      await page
        .locator("#answer")
        .fill("The folded bridge held eight more coins.");
      await click("next");
      await page.getByRole("heading", { name: "Practice review" }).waitFor();
      report.ownResultPractice = true;
      await context.setOffline(false);
      await click("nav:home");
      await click("studioGallery");
      continue;
    }
    if (kind === "drawing")
      assert.equal(await page.locator(".studio-pair img").count(), 2);
    if (kind === "maths")
      assert.match(await page.locator(".studio-notes").innerText(), /67%/);
    if (kind === "drama") {
      assert.equal(await page.locator("audio").count(), 2);
      assert.equal(await page.locator("video").count(), 1);
      const full = await exportNotebook(true);
      exportPath = full.p;
      assert.equal(full.assets.length, 3);
      const plain = await exportNotebook(false);
      assert.ok(plain.book.activities[0].resultId);
      assert.equal(plain.assets.length, 0);
      report.recordingsAndExport = true;
      await click("nav:home");
      await click("studioGallery");
      continue;
    }
    await click("studioGallery");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  report.narrow320 = true;
  const fresh = await browser.newContext(),
    other = await fresh.newPage();
  await other.goto(origin);
  const upload = other.waitForEvent("filechooser");
  await other.locator('[data-a="import"]:visible').first().click();
  await (await upload).setFiles(exportPath);
  await other.getByRole("heading", { name: "Your finished work" }).waitFor();
  assert.equal(await other.locator("audio").count(), 2);
  assert.equal(await other.locator("video").count(), 1);
  report.importRestoresActivity = true;
  await fresh.close();
  await click("nav:home");
  const chooser = page.waitForEvent("filechooser");
  await click("import");
  await (await chooser).setFiles("fixtures/chrome-capture.termleaf");
  await click("studioSource");
  await click("studioStart:debate");
  assert.match(
    await page.locator(".studio-source").innerText(),
    /marking note/i,
  );
  report.importedChromePin = true;
  assert.deepEqual(errors, []);
  report.passed = true;
} finally {
  await fs.writeFile(
    "evidence/student-activities.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  await browser.close();
  console.log(report);
}
