import {
  adb,
  pkg,
  wait,
  attach,
  val,
  until,
  act,
  fill,
  xml,
  tap,
  disconnect,
} from "./android-ui.mjs";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const permission = "android.permission.RECORD_AUDIO";
const state = () =>
  /android.permission.RECORD_AUDIO: granted=true/.test(
    adb("shell", "dumpsys", "package", pkg),
  );
const initial = state(),
  result = {
    at: new Date().toISOString(),
    device: "Android API 36 emulator",
    checks: {},
  };
try {
  if (process.argv.includes("--playback")) {
    adb("shell", "am", "start", "-n", pkg + "/.MainActivity");
    await attach();
    await until("!!document.querySelector('[data-a]')");
    await act("nav:rehearse");
    await until("!!document.querySelector('article audio')");
    await val("document.querySelector('article audio').play().then(()=>true)");
    await until("document.querySelector('article audio').currentTime>0.1");
    result.checks.nativeTakePlaybackAdvanced = true;
    result.passed = true;
  } else {
    if (initial) adb("shell", "pm", "revoke", pkg, permission);
    adb("shell", "am", "start", "-n", pkg + "/.MainActivity");
    await attach();
    await until("!!document.querySelector('[data-a]')");
    await act("nav:rehearse");
    await act("record");
    await wait(800);
    assert.ok(
      tap(
        xml(),
        /resource-id="com.android.permissioncontroller:id\/permission_deny_button"/,
      ),
    );
    await until(
      "document.getElementById('toast')?.innerText.includes('Microphone unavailable')",
    );
    result.checks.deniedFallsBackToTyping = true;
    await act("record");
    await wait(500);
    assert.ok(
      tap(
        xml(),
        /resource-id="com.android.permissioncontroller:id\/permission_allow_foreground_only_button"/,
      ),
    );
    await until(
      "document.querySelector('[data-a=record]').innerText.includes('Stop recording')",
    );
    await wait(2400);
    await act("record");
    await until("!!document.querySelector('audio')");
    result.checks.nativeAAC = await val(
      "document.querySelector('audio').getAttribute('src').startsWith('data:audio/mp4;base64,')",
    );
    assert.ok(result.checks.nativeAAC);
    await fill("#transcript", "I compared the readings at the same time.");
    await act("feedback");
    await until("!!document.querySelector('[data-a^=again]')");
    result.checks.takeWithAudioSaved = await val(
      "!!document.querySelector('article audio')",
    );
    assert.ok(result.checks.takeWithAudioSaved);
    await val("document.querySelector('article audio').play().then(()=>true)");
    await until("document.querySelector('article audio').currentTime>0.1");
    result.checks.nativeTakePlaybackAdvanced = true;
    result.passed = true;
  }
} finally {
  disconnect();
  if (!initial && state()) adb("shell", "pm", "revoke", pkg, permission);
  result.microphonePermissionRestored = initial === state();
  await fs.writeFile(
    process.argv.includes("--playback")
      ? "evidence/android-playback.json"
      : "evidence/android-audio.json",
    JSON.stringify(result, null, 2),
  );
  console.log(result);
}
