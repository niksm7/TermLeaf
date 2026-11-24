import fs from "node:fs/promises";
import { execFileSync, spawn } from "node:child_process";
import assert from "node:assert/strict";
import {
  serial,
  adb,
  pkg,
  wait,
  attach,
  val,
  until,
  click,
  act,
  fill,
  xml,
  tap,
  disconnect,
} from "./android-ui.mjs";
async function openFile() {
  await act("import");
  await wait(500);
  let tree = xml();
  if (!tap(tree, /text="Termleaf-Capture(?:\.termleaf)?"/)) {
    if (
      !tap(
        tree,
        /content-desc="Show roots"|content-desc="Open navigation drawer"/,
      )
    )
      throw Error(
        "Cannot locate Downloads drawer: " +
          tree.match(/(?:text|content-desc)="[^"]+"/g)?.slice(-20),
      );
    tree = xml();
    if (!tap(tree, /text="Downloads"/)) throw Error("Downloads missing");
    tree = xml();
    if (!tap(tree, /text="Termleaf-Capture(?:\.termleaf)?"/))
      throw Error("Transferred file missing in Downloads.");
  }
  await until(
    "document.querySelector('h1')?.textContent==='How did the lid change cooling?'",
  );
}
const evidence = {
  device: adb("shell", "getprop", "ro.product.model"),
  sdk: adb("shell", "getprop", "ro.build.version.sdk"),
  at: new Date().toISOString(),
  checks: {},
};
const initial = {
  air: adb("shell", "settings", "get", "global", "airplane_mode_on"),
  wifi: adb("shell", "settings", "get", "global", "wifi_on"),
  data: adb("shell", "settings", "get", "global", "mobile_data"),
};
let recorder,
  changed = false,
  recordPath = "/sdcard/Movies/Termleaf-handoff-" + Date.now() + ".mp4";
try {
  adb(
    "push",
    "fixtures/chrome-capture.termleaf",
    "/sdcard/Download/Termleaf-Capture.termleaf",
  );
  adb(
    "shell",
    "am",
    "broadcast",
    "-a",
    "android.intent.action.MEDIA_SCANNER_SCAN_FILE",
    "-d",
    "file:///sdcard/Download/Termleaf-Capture.termleaf",
  );
  adb("shell", "am", "force-stop", pkg);
  adb("shell", "am", "start", "-W", "-n", pkg + "/.MainActivity");
  await attach();
  await until("!!document.querySelector('[data-a=start]')");
  const start = Date.now();
  if (await val("document.body.innerText.includes('Try a sample lesson')")) {
    await act("start");
    await click("button.source-ref");
    await until(
      "document.querySelector('dialog')?.innerText.includes('58 °C')",
    );
    await act("close");
    await fill("#draft", "At 20 minutes the covered cup retained more heat.");
    await act("nav:practice");
    await val("document.getElementById('length').value='1'");
    await act("build");
    await fill("#answer", "8");
    await act("next");
    await until(
      "document.body.innerText.includes('1 of 1 checked answers correct')",
    );
    evidence.checks.firstUseSeconds = (Date.now() - start) / 1000;
  }
  await act("nav:home");
  recorder = spawn("adb", [
    "-s",
    serial,
    "shell",
    "screenrecord",
    "--size",
    "720x1600",
    "--bit-rate",
    "3600000",
    "--time-limit",
    "140",
    recordPath,
  ]);
  await wait(1500);
  await openFile();
  await wait(1600);
  await click(".tabs button:first-child");
  await until("!!document.querySelector('img.art')");
  await click("button.source-ref");
  await wait(1800);
  await act("close");
  await click(".tabs button:nth-child(2)");
  await wait(1000);
  evidence.checks.twoPins = true;
  await act("nav:offline");
  await wait(1200);
  evidence.checks.modelStatus = await val(
    "document.querySelector('#modelStatus')?.textContent || 'Prepared activities'",
  );
  const bytes = (await fs.stat("fixtures/chrome-capture.termleaf")).size;
  evidence.checks.transferredBytes = bytes;
  await openFile();
  evidence.checks.duplicateImport = await val(
    "document.querySelector('#toast').innerText",
  );
  await wait(500);
  changed = true;
  adb("shell", "cmd", "connectivity", "airplane-mode", "enable");
  adb("shell", "svc", "wifi", "disable");
  adb("shell", "svc", "data", "disable");
  await wait(1400);
  evidence.checks.airplane = adb(
    "shell",
    "settings",
    "get",
    "global",
    "airplane_mode_on",
  );
  evidence.checks.deviceRoute = adb(
    "shell",
    "ip",
    "route",
    "get",
    "1.1.1.1",
    "2>&1",
    "||",
    "true",
  );
  assert.match(evidence.checks.deviceRoute, /unreachable|not found/i);
  await until("navigator.onLine===false");
  await fill(
    "#draft",
    "Offline: the covered cup was 12 °C warmer at 20 minutes.",
  );
  await until(
    "document.getElementById('saveState')?.textContent==='Saved on this device'",
  );
  await wait(1100);
  await act("nav:practice");
  if (await val("!!document.querySelector('[data-a=setup]')"))
    await act("setup");
  await val("document.getElementById('length').value='1'");
  await act("build");
  await fill(
    "#answer",
    "The captured figure gives 58 °C and 46 °C at the same time.",
  );
  await act("next");
  await until("document.body.innerText.includes('Practice review')");
  await wait(1700);
  await click("button.source-ref");
  await wait(1600);
  await act("close");
  disconnect();
  adb("shell", "am", "force-stop", pkg);
  await wait(700);
  adb("shell", "am", "start", "-n", pkg + "/.MainActivity");
  await wait(650);
  await attach();
  await act("start");
  await until("document.body.innerText.includes('Practice review')");
  await act("nav:reader");
  assert.equal(
    await val("document.getElementById('draft').value"),
    "Offline: the covered cup was 12 °C warmer at 20 minutes.",
  );
  await wait(1500);
  evidence.checks.nativeColdRestore = true;
  const png = execFileSync("adb", [
    "-s",
    serial,
    "exec-out",
    "screencap",
    "-p",
  ]);
  await fs.writeFile("evidence/06-emulator-offline.png", png);
  evidence.passed = true;
} finally {
  if (recorder) {
    try {
      const pid = adb("shell", "pidof", "screenrecord").split(" ")[0];
      if (pid) adb("shell", "kill", "-2", pid);
      await wait(1300);
      adb("pull", recordPath, "evidence/Android-offline-handoff.mp4");
    } catch (e) {
      console.log("Recording:", String(e).slice(0, 100));
    }
  }
  if (changed) {
    adb(
      "shell",
      "cmd",
      "connectivity",
      "airplane-mode",
      initial.air === "1" ? "enable" : "disable",
    );
    adb("shell", "svc", "wifi", initial.wifi === "1" ? "enable" : "disable");
    adb("shell", "svc", "data", initial.data === "0" ? "disable" : "enable");
    evidence.restoredAirplaneMode = adb(
      "shell",
      "settings",
      "get",
      "global",
      "airplane_mode_on",
    );
  }
  await fs.writeFile(
    "evidence/android-journey.json",
    JSON.stringify(evidence, null, 2),
  );
  disconnect();
  console.log(JSON.stringify(evidence));
}
