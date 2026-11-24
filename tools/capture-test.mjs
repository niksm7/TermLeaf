import { chromium } from "playwright-core";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
const dir = await fs.mkdtemp(path.join(os.tmpdir(), "termleaf-capture-"));
const ctx = await chromium.launchPersistentContext(dir, {
  ...(process.env.TERMLEAF_CHROME
    ? { executablePath: process.env.TERMLEAF_CHROME }
    : { channel: "chrome" }),
  headless: false,
  ignoreDefaultArgs: ["--disable-extensions"],
  args: [
    "--enable-unsafe-extension-debugging",
    "--disable-background-networking",
    "--window-size=1380,960",
  ],
  viewport: null,
  acceptDownloads: true,
});
const first = await ctx.newPage(),
  tabSession = await ctx.newCDPSession(first),
  cdp = await ctx.browser().newBrowserCDPSession();
const info = { browser: await cdp.send("Browser.getVersion"), checks: {} };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const extension = await cdp.send("Extensions.loadUnpacked", {
    path: path.resolve("builds/chrome-extension"),
  });
  info.checks.installed = true;
  ctx.on("console", (m) => {
    if (m.text().includes("Termleaf capture")) console.log(m.text());
  });
  const root = (process.env.TERMLEAF_URL || "http://127.0.0.1:4176") + "/material/";
  await first.goto(root + "cooling.html#figure-2");
  await first.bringToFront();
  const tabId = (
    await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] })
  ).targetInfos.find((t) => t.url.includes("cooling.html"))?.targetId;
  if (!tabId)
    throw Error(
      "No matching tab: " +
        JSON.stringify(
          (
            await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] })
          ).targetInfos.map((t) => [t.type, t.url]),
        ),
    );
  await ctx.waitForEvent("serviceworker", { timeout: 2500 }).catch(() => {});
  const worker = ctx.serviceWorkers()[0];
  if (worker) await worker.evaluate(async () => {
    const window = await chrome.windows.getCurrent();
    await chrome.windows.update(window.id, { focused: true });
  });
  await first.bringToFront();
  await cdp.send("Extensions.triggerAction", {
    id: extension.id,
    targetId: tabId,
  });
  let target;
  for (let n = 0; n < 30 && !target; n++) {
    target = (await cdp.send("Target.getTargets")).targetInfos.find((t) =>
      t.url.endsWith("/panel.html"),
    );
    if (!target) await wait(150);
  }
  if (!target) {
    const w = ctx.serviceWorkers()[0];
    if (w)
      console.log(
        "panel diagnostics",
        await w.evaluate(async () => ({
          contexts: await chrome.runtime.getContexts({}),
          tabs: await chrome.tabs.query({
            active: true,
            lastFocusedWindow: true,
          }),
          options: await chrome.sidePanel.getOptions({}),
        })),
      );
  }
  if (!target)
    throw Error(
      "No panel: " +
        JSON.stringify(
          (
            await cdp.send("Target.getTargets", { filter: [{}] })
          ).targetInfos.map((t) => [t.type, t.url]),
        ),
    );
  const { sessionId } = await cdp.send("Target.attachToTarget", {
    targetId: target.targetId,
    flatten: false,
  });
  let index = 0;
  const pending = new Map();
  cdp.on("Target.receivedMessageFromTarget", (data) => {
    if (data.sessionId !== sessionId) return;
    const m = JSON.parse(data.message);
    const cb = pending.get(m.id);
    if (cb) {
      pending.delete(m.id);
      m.error ? cb.reject(Error(m.error.message)) : cb.resolve(m.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      let id = ++index;
      pending.set(id, { resolve, reject });
      cdp
        .send("Target.sendMessageToTarget", {
          sessionId,
          message: JSON.stringify({ id, method, params }),
        })
        .catch(reject);
    });
  const evaluate = async (expression) => {
    const x = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      userGesture: true,
      awaitPromise: true,
    });
    if (x.exceptionDetails) throw Error(x.exceptionDetails.text);
    return x.result.value;
  };
  const click = (id) =>
    evaluate("document.getElementById(" + JSON.stringify(id) + ").click()");
  const field = (id, val) =>
    evaluate(
      "document.getElementById(" +
        JSON.stringify(id) +
        ").value=" +
        JSON.stringify(val),
    );
  const until = async (expression) => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await wait(100);
    }
    throw Error(
      "Capture control timed out: " +
        (await evaluate("document.getElementById('message').textContent")),
    );
  };
  await until("document.getElementById('figure')");
  await click("figure");
  await until("!document.getElementById('crop').hidden");
  const rect =
    (await first.locator("#figure-2 svg").first().boundingBox()) ||
    (await first.locator("#figure-2").boundingBox());
  const viewport = await first.evaluate(() => ({
    w: innerWidth,
    h: innerHeight,
  }));
  const left = Math.max(0, Math.floor((rect.x / viewport.w) * 100)),
    top = Math.max(0, Math.floor((rect.y / viewport.h) * 100));
  const w = Math.min(
      100 - left,
      Math.max(1, Math.ceil((rect.width / viewport.w) * 100)),
    ),
    h = Math.min(
      100 - top,
      Math.max(1, Math.ceil((rect.height / viewport.h) * 100)),
    );
  for (const [key, val] of Object.entries({
    x: left,
    y: top,
    w,
    h,
    name: "My cooling investigation",
    prompt: "How did the lid change cooling?",
    title: "My clipped cooling figure",
    location: "Figure 2 · graph",
    quote:
      "At 20 minutes the covered cup was 58 °C and the open cup was 46 °C.",
  }))
    await field(key, String(val));
  await evaluate(
    "document.getElementById('w').dispatchEvent(new Event('input'));document.querySelector('button[type=submit]').click()",
  );
  await until(
    "document.getElementById('message').textContent.startsWith('Pin saved')",
  );
  info.checks.cropSaved = { normalized: [left, top, w, h].map((n) => n / 100) };
  const page2 = await ctx.newPage();
  await page2.goto(root + "marking-note.html#evidence-limit");
  await page2.bringToFront();
  await page2.locator("#evidence-limit").evaluate((e) => {
    const r = document.createRange();
    r.selectNodeContents(e);
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(r);
  });
  const id2 = (
    await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] })
  ).targetInfos.find((t) => t.url.includes("marking-note.html")).targetId;
  // The side panel persists when the learner changes tabs. A panel button alone
  // does not grant access to the second handout, even on the same website.
  await field("title", "Unsaved pin title");
  await field("quote", "Unsaved words");
  for (const button of ["figure", "selection"]) {
    await click(button);
    await until("!document.getElementById('selection').disabled && document.getElementById('captureStatus').textContent.includes('Click the Termleaf leaf')");
    assert.equal(await evaluate("document.getElementById('title').value"), "Unsaved pin title");
    assert.equal(await evaluate("document.getElementById('quote').value"), "Unsaved words");
  }
  // A request for one tab must never resume on another.
  await first.bringToFront();
  await until("document.getElementById('captureStatus').textContent === ''");
  await page2.bringToFront();
  await click("selection");
  await until("document.getElementById('captureStatus').textContent.includes('Click the Termleaf leaf')");
  await cdp.send("Extensions.triggerAction", {
    id: extension.id,
    targetId: id2,
  });
  await until("document.getElementById('captureStatus').textContent.includes('Review the selected words')");
  assert.notEqual(await evaluate("document.getElementById('quote').value"), "Unsaved words");
  info.checks.deniedCapturesPreserveDraft = true;
  info.checks.tabSwitchCancelsPendingCapture = true;
  info.checks.toolbarResumesSelection = true;
  await field("title", "My marking note");
  await field("location", "Marking note · evidence limit");
  await evaluate("document.querySelector('button[type=submit]').click()");
  await until(
    "document.getElementById('pinned').textContent.includes('My marking note')",
  );
  const snap = await send("Page.captureScreenshot", { format: "png" });
  await fs.writeFile(
    "evidence/05-capture-panel.png",
    Buffer.from(snap.data, "base64"),
  );
  // Chrome side-panel downloads are owned by the browser rather than either source tab.
  const downloadDir = path.join(dir, "exports");
  await fs.mkdir(downloadDir);
  await cdp.send("Browser.setDownloadBehavior", {
    behavior: "allow",
    downloadPath: downloadDir,
  });
  await click("export");
  await until(
    "document.getElementById('message').textContent.startsWith('Verified')",
  );
  let file;
  for (let i = 0; i < 80 && !file; i++) {
    file = (await fs.readdir(downloadDir)).find((x) => x.endsWith(".termleaf"));
    if (!file) await wait(100);
  }
  assert.ok(file);
  await fs.copyFile(
    path.join(downloadDir, file),
    "fixtures/chrome-capture.termleaf",
  );
  info.checks.exportedBytes = (
    await fs.stat("fixtures/chrome-capture.termleaf")
  ).size;
  info.checks.crossTab = true;
  const third = await ctx.newPage();
  await third.goto(root + "cooling.html#figure-2");
  await third.bringToFront();
  await click("figure");
  await until("document.getElementById('captureStatus').textContent.includes('Click the Termleaf leaf')");
  const thirdId = (await cdp.send("Target.getTargets", {filter: [{ type: "tab" }]}))
    .targetInfos.find(t => t.url.endsWith("cooling.html#figure-2") && t.targetId !== tabId)?.targetId;
  assert.ok(thirdId);
  await cdp.send("Extensions.triggerAction", {id: extension.id, targetId: thirdId});
  await until("!document.getElementById('crop').hidden && document.getElementById('captureStatus').textContent.includes('Adjust the crop')");
  info.checks.toolbarResumesFigure = true;
  await third.goto("chrome://version/");
  const protectedTab = (await cdp.send("Target.getTargets", {filter: [{type:"tab"}]}))
    .targetInfos.find(t => t.url.startsWith("chrome://version/"));
  await cdp.send("Extensions.triggerAction", {id:extension.id, targetId:protectedTab.targetId});
  await click("selection");
  await until("document.getElementById('captureStatus').textContent.includes('Chrome protects this page')");
  info.checks.protectedPageExplained = true;
  const opening = ctx.waitForEvent("page");
  await click("activities");
  const activity = await opening;
  await activity.getByRole("heading", { name: "Activities", exact: true }).waitFor();
  await activity.locator('[data-a="studioStart:debate"]').click();
  assert.match(await activity.locator(".studio-source").innerText(), /My marking note/i);
  info.checks.selectedPinStartsActivity = true;
  console.log(JSON.stringify(info.checks));
} finally {
  await fs.writeFile(
    "evidence/chrome-capture.json",
    JSON.stringify(info, null, 2),
  );
  await ctx.close();
}
