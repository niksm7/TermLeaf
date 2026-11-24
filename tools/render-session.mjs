// Render the UI states captured from the fixture tab at their observed times.
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const rows = (
  await fs.readFile(
    process.argv[2] || path.join(os.tmpdir(), "termleaf-session-frames.ndjson"),
    "utf8",
  )
)
  .trim()
  .split("\n")
  .map(JSON.parse)
  .sort((a, b) => a.at - b.at);
const events = JSON.parse(
  await fs.readFile("evidence/mac-network-cut-recorded.json", "utf8"),
).events;
const radio = JSON.parse(
  await fs.readFile("evidence/mac-radio-recorded.json", "utf8"),
);
assert.ok(
  events.at(-1).name.startsWith("Passed") &&
    radio.during === "Off" &&
    radio.restored === "On",
);
const first = Date.parse(radio.started) - 600,
  last = Date.parse(events.at(-1).at) + 2500;
const selected = [
  { ...rows.filter((r) => r.at <= first).at(-1), at: first },
  ...rows.filter((r) => r.at > first && r.at <= last),
];
assert.ok(selected.length >= 5);
const out = await fs.mkdtemp(path.join(os.tmpdir(), "termleaf-replay-"));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto("http://127.0.0.1:4176/style.css");
  const css = await fs.readFile("dist/style.css", "utf8");
  await page.setContent(
    '<style>body{margin:0;font:16px system-ui;background:#f7f7ef;color:#193e35}header{height:54px;box-sizing:border-box;padding:0 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ccd7c5}small{color:#435f4c}iframe{display:block;width:100%;height:846px;border:0}</style><header><strong>Termleaf · Chrome session replay</strong><small id="phase"></small></header><iframe></iframe>',
  );
  const durations = [];
  for (const [i, f] of selected.entries()) {
    await page.evaluate(
      ({ f, css }) => {
        document.getElementById("phase").textContent = f.stage;
        const frame = document.querySelector("iframe"),
          d = frame.contentDocument;
        d.open();
        d.write(
          '<!DOCTYPE html><html><head><base href="http://127.0.0.1:4176/"><style>' +
            css +
            "</style></head><body></body></html>",
        );
        d.close();
        d.body.innerHTML = f.html;
        const dialog = d.querySelector("dialog[open]");
        if (dialog) {
          dialog.removeAttribute("open");
          dialog.showModal();
        }
        frame.contentWindow.scrollTo(0, f.scroll || 0);
      },
      { f, css },
    );
    await page
      .locator("iframe")
      .contentFrame()
      .locator("body")
      .evaluate(async (b) => {
        await Promise.allSettled(
          [...b.querySelectorAll("img")].map((im) => im.decode()),
        );
      });
    const filename = "frame-" + String(i).padStart(3, "0") + ".png";
    await page.screenshot({ path: path.join(out, filename) });
    durations.push(
      "file '" +
        filename +
        "'\nduration " +
        Math.max(0.05, ((selected[i + 1]?.at || last + 300) - f.at) / 1000),
    );
  }
  durations.push(
    "file 'frame-" + String(selected.length - 1).padStart(3, "0") + ".png'",
  );
  await fs.writeFile(path.join(out, "frames.txt"), durations.join("\n"));
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    path.join(out, "frames.txt"),
    "-vf",
    "fps=15,format=yuv420p",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "20",
    "-movflags",
    "+faststart",
    "evidence/Mac-offline-session-replay.mp4",
  ]);
  console.log(selected.length + " captured UI states rendered");
} finally {
  await browser.close();
}
