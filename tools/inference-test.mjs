import { chromium } from "playwright-core";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
const route = process.argv[2] || "cloud";
const ctx = await chromium.launchPersistentContext(
  await fs.mkdtemp(path.join(os.tmpdir(), "termleaf-model-")),
  {
    channel: "chrome",
    headless: false,
    ignoreDefaultArgs: [
      "--disable-component-update",
      "--disable-background-networking",
    ],
    args: ["--enable-features=PromptAPIForGeminiNanoMultimodalInput"],
    viewport: { width: 1200, height: 900 },
  },
);
try {
  const p = await ctx.newPage();
  let requests = [];
  p.on("response", (r) => {
    const u = new URL(r.url());
    if (u.host.endsWith("googleapis.com"))
      requests.push({ host: u.host, status: r.status() });
  });
  await p.goto("http://127.0.0.1:4176/");
  await p.getByRole("button", { name: "Try a sample lesson" }).click();
  const availability = await p.evaluate(async () =>
    globalThis.LanguageModel
      ? await LanguageModel.availability({
          expectedInputs: [{ type: "text", languages: ["en"] }],
          expectedOutputs: [{ type: "text", languages: ["en"] }],
        })
      : "unavailable",
  );
  const result = {
    browser: await ctx.browser().version(),
    requested: route,
    availability,
    at: new Date().toISOString(),
  };
  let start = Date.now();
  await p.getByRole("button", { name: "Ask about this source" }).click();
  await p
    .getByRole("button", {
      name:
        route === "cloud"
          ? "Send shown passage to cloud"
          : "Generate on this device",
    })
    .click();
  try {
    await p.waitForFunction(
      () =>
        document.querySelector("[data-a=accept]") ||
        document.querySelector("dialog .err"),
      {},
      { timeout: route === "local" ? 600000 : 90000 },
    );
    result.accepted = !!(await p.locator("[data-a=accept]").count());
    result.elapsedMs = Date.now() - start;
    result.error = await p.locator("dialog .err").allTextContents();
    if (result.accepted) {
      await p.screenshot({ path: "evidence/" + route + "-question.png" });
      await p.locator("[data-a=accept]").click();
      await p
        .locator("#answer")
        .fill("I compared the readings at the same time.");
      await p.getByRole("button", { name: "Finish practice" }).click();
      await p.getByText("Practice review", { exact: true }).waitFor();
      result.practiceCompleted = true;
    }
  } catch (err) {
    result.error = [String(err).slice(0, 200)];
  }
  result.requests = requests;
  await fs.writeFile(
    "evidence/" + route + "-inference.json",
    JSON.stringify(result, null, 2),
  );
  console.log(
    JSON.stringify({
      accepted: result.accepted,
      elapsedMs: result.elapsedMs,
      availability,
      hosts: requests.map((r) => r.host + " " + r.status),
    }),
  );
} finally {
  await ctx.close();
}
