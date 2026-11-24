import { chromium } from "playwright-core";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { strict as assert } from "node:assert";
import fs from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
const browser = await chromium.launch({
  channel: "chrome",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
const ctx = await browser.newContext({
  permissions: ["microphone"],
  acceptDownloads: true,
});
const page = await ctx.newPage();
const btn = (name) =>
  page
    .getByRole("button", { name, exact: true })
    .filter({ visible: true })
    .first();
page.on("pageerror", (e) => console.log("page error", e.message));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    console.log(m.type(), m.text().slice(0, 260));
});
const QA = { at: new Date().toISOString(), checks: {} };
try {
  await page.goto(process.env.TERMLEAF_URL || "http://127.0.0.1:4176");
  await btn("Use my material").click();
  const pdf = await PDFDocument.create(),
    font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const phrase of [
    "First page only",
    "The calibration line is 42 mm long.",
  ])
    pdf.addPage().drawText(phrase, { x: 50, y: 500, size: 15, font });
  await page.locator("#bookTitle").fill("Geometry");
  await page.locator("#question").fill("How long was the line?");
  await page.locator("#sourceTitle").fill("Calibration sheet");
  await page.locator("#asset").setInputFiles({
    name: "lab.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await page.locator("#pdfPage").fill("2");
  await btn("Save source").click();
  await page.locator(".paper .art").waitFor({ timeout: 20000 });
  assert.match(await page.locator(".paper").first().innerText(), /42 mm long/);
  QA.checks.pdfPage2RenderedAndExtracted = true;
  await btn("Say it aloud").click();
  await btn("Record").click();
  await btn("Stop recording").waitFor();
  await page.waitForTimeout(1150);
  await btn("Stop recording").click();
  await page.locator("audio").waitFor();
  await page.locator("#transcript").fill("The scale line was 42 mm.");
  await btn("Confirm words and get feedback").click();
  await page.locator(".work audio").waitFor();
  QA.checks.syntheticAudioRecorded = true;
  await btn("Offline copy").click();
  async function exportPack() {
    const dl = page.waitForEvent("download");
    await btn("Verify and save copy").click();
    const bytes = await fs.readFile(await (await dl).path());
    return unzipSync(bytes);
  }
  const media = await exportPack();
  const records = JSON.parse(strFromU8(media["records.json"]));
  const savedPdf = await PDFDocument.load(
    media["assets/" + records.sources[0].asset],
  );
  assert.equal(savedPdf.getPageCount(), 1);
  assert.ok(records.takes[0].audio);
  QA.checks.singlePageOnly = true;
  await page.locator("#includeMedia").uncheck();
  const plain = await exportPack();
  assert.deepEqual(Object.keys(plain).sort(), [
    "manifest.json",
    "records.json",
  ]);
  QA.checks.textOnlyNoAudioOrImage = true;
  await btn("Notebook").click();
  const second = await ctx.newPage();
  await second.goto(process.env.TERMLEAF_URL || "http://127.0.0.1:4176");
  await second
    .getByRole("button", { name: "Continue where I stopped" })
    .click();
  await second.locator("#draft").waitFor();
  await page.locator("#draft").fill("First independently written draft.");
  await page.getByText("Saved on this device", { exact: true }).waitFor();
  await second.locator("#draft").fill("Second independently written draft.");
  await second.getByText("Saved on this device", { exact: true }).waitFor();
  await page.reload();
  await page.getByRole("button", { name: /Geometry \(other edit\)/ }).waitFor();
  QA.checks.concurrentEditsKept = true;
  for (const file of ["corrupt-checksum", "future-version"]) {
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: /Open an offline copy/ }).click();
    await (await chooser).setFiles("fixtures/" + file + ".termleaf");
    await page
      .locator("#toast")
      .filter({
        hasText: file.startsWith("corrupt") ? "Checksum" : "different version",
      })
      .waitFor();
  }
  await btn("Continue where I stopped").click();
  assert.equal(
    await page.locator("#draft").inputValue(),
    "Second independently written draft.",
  );
  QA.checks.rejectedPacksPreserveWork = true;
  await btn("Say it aloud").click();
  await btn("Delete take").click();
  await btn("Delete this take").click();
  await page.getByText(/After your first take/).waitFor();
  QA.checks.takeDeleted = true;
  QA.passed = true;
} catch (err) {
  console.log((await page.locator("body").innerText()).slice(-1400));
  throw err;
} finally {
  await fs.writeFile(
    "evidence/media-and-recovery.json",
    JSON.stringify(QA, null, 2),
  );
  await browser.close();
}
