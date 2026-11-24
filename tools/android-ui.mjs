import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const serial = process.env.TERMLEAF_EMULATOR || "emulator-5554";
assert.ok(
  serial.startsWith("emulator-"),
  "This recording test changes only emulator radios.",
);
const adb = (...args) =>
  execFileSync("adb", ["-s", serial, ...args], {
    encoding: "utf8",
    timeout: 15000,
  }).trim();
const pkg = "study.termleaf.notebook",
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
let ws,
  requests = new Map(),
  n = 0;
async function attach() {
  let last;
  for (let tries = 0; tries < 40; tries++) {
    try {
      const pid = adb("shell", "pidof", pkg);
      assert.ok(pid);
      adb(
        "forward",
        "tcp:9248",
        "localabstract:webview_devtools_remote_" + pid,
      );
      const list = await (
        await fetch("http://127.0.0.1:9248/json/list")
      ).json();
      const target = list.find((t) =>
        t.url.includes("appassets.androidplatform.net"),
      );
      assert.ok(target);
      ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((ok, no) => {
        ws.onopen = ok;
        ws.onerror = no;
      });
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        requests.get(m.id)?.(m);
        requests.delete(m.id);
      };
      return;
    } catch (e) {
      last = e;
      await wait(250);
    }
  }
  throw last;
}
async function val(expression) {
  const id = ++n;
  const m = await new Promise((ok, no) => {
    const t = setTimeout(() => no(Error("WebView timed out")), 5000);
    requests.set(id, (msg) => {
      clearTimeout(t);
      ok(msg);
    });
    ws.send(
      JSON.stringify({
        id,
        method: "Runtime.evaluate",
        params: {
          expression,
          returnByValue: true,
          userGesture: true,
          awaitPromise: true,
        },
      }),
    );
  });
  if (m.result?.exceptionDetails)
    throw Error(
      m.result.exceptionDetails.exception?.description ||
        m.result.exceptionDetails.text,
    );
  return m.result?.result?.value;
}
async function until(expression) {
  for (let i = 0; i < 90; i++) {
    if (await val(expression)) return;
    await wait(130);
  }
  throw Error(
    "Waiting for " +
      expression +
      " · " +
      (await val("document.body.innerText.slice(-600)")),
  );
}
const find = (s) => "document.querySelector(" + JSON.stringify(s) + ")";
async function click(s) {
  await until("!!" + find(s));
  await val(
    find(s) + '.scrollIntoView({block:"center"});' + find(s) + ".click()",
  );
  await wait(450);
}
const act = (a) => click('[data-a="' + a + '"]');
async function fill(s, text) {
  await until("!!" + find(s));
  await val(
    "(()=>{const t=" +
      find(s) +
      ';t.scrollIntoView({block:"center"});t.value=' +
      JSON.stringify(text) +
      ';t.dispatchEvent(new Event("input",{bubbles:true}))})()',
  );
  await wait(400);
}
function xml() {
  adb("shell", "uiautomator", "dump", "/sdcard/termleaf-test-ui.xml");
  return adb("shell", "cat", "/sdcard/termleaf-test-ui.xml");
}
function tap(tree, pattern) {
  const node = tree.match(/<node\b[^>]*>/g)?.find((s) => pattern.test(s));
  if (!node) return false;
  const bounds = node.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
  if (!bounds) return false;
  const [, x, y, r, b] = bounds.map(Number);
  adb("shell", "input", "tap", String((x + r) >> 1), String((y + b) >> 1));
  return true;
}

export const disconnect = () => ws?.close();
export {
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
};
