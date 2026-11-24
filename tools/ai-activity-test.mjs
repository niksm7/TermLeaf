import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

// Opt in explicitly because this check sends the synthetic practice text to Gemini.
if (process.argv[2] !== "--cloud")
  throw Error("Run with --cloud to test a live cloud request.");
const origin = process.env.TERMLEAF_URL || "http://localhost:4176";
const browser = await chromium.launch({ channel: "chrome", headless: false });
const p = await browser.newPage();
const trace = {
  at: new Date().toISOString(),
  route: "cloud",
  requests: [],
  accepted: false,
};
const click = (key) =>
  p
    .locator('[data-a="' + key + '"]:visible')
    .first()
    .click();
p.on("response", (response) => {
  const { hostname: host, pathname } = new URL(response.url());
  if (/appcheck|firebasevertexai/.test(host))
    trace.requests.push({ host, status: response.status(), ...(host.includes("firebasevertexai") ? { path: pathname } : {}) });
});
try {
  await p.goto(origin);
  await click("seminar");
  await click("studioSource");
  await click("studioStart:debate");
  await p
    .locator('[data-studio-field="claim"]')
    .fill(
      "The benches differed by six degrees. A single measurement does not establish the cause.",
    );
  await click("studioNext");
  await click("activityCoach");
  assert.equal(
    trace.requests.filter((r) => r.host.includes("firebasevertexai")).length,
    0,
  );
  await p.locator('[data-a="coachCloud"]:visible').waitFor();
  const canPrepare = await p.getByRole("button", {name: "Prepare the device model"}).isVisible();
  assert.ok(canPrepare || !(await p.locator('[data-a="coachLocal"]').isVisible()));
  trace.deviceModelReady = false;
  const start = Date.now();
  await click("coachCloud");
  await p.waitForFunction(
    () => document.querySelector('[data-a="keepCoach"], dialog .err'),
    {},
    { timeout: 100000 },
  );
  if (await p.locator('[data-a="keepCoach"]').count()) {
    trace.elapsedMs = Date.now() - start;
    assert.ok(trace.requests.some(r => r.status === 200 && r.path?.endsWith("/projects/termleaf-515623/locations/global/publishers/google/models/gemini-3.5-flash-lite:generateContent")));
    trace.quote = await p.locator("dialog blockquote").innerText();
    assert.ok(
      "At noon, the shaded bench measured 26 °C and the sunlit bench measured 32 °C. Each surface was measured once.".includes(
        trace.quote,
      ),
    );
    await click("keepCoach");
    await p.locator("dialog").waitFor({state: "hidden"});
    await p.locator("main blockquote").filter({hasText: trace.quote}).first().waitFor();
    await click("nav:home");
    await click("start");
    await p.locator("main blockquote").filter({hasText: trace.quote}).first().waitFor();
    trace.reopenedWithCitation = true;
    trace.accepted = true;
  } else {
    trace.error = await p.locator("dialog .err").innerText();
    await click("close");
    assert.equal(await p.locator('[data-studio-field="objection"]').count(), 1);
    trace.canContinue = true;
  }
} finally {
  await browser.close();
  await fs.writeFile(
    "evidence/integrated-cloud.json",
    JSON.stringify(trace, null, 2) + "\n",
  );
  console.log(trace);
}
if (!trace.accepted) process.exitCode = 1;
