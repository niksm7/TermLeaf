import fs from "node:fs/promises";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {serial, adb, pkg, wait, attach, val, until, click, act, fill, disconnect} from "./android-ui.mjs";

const setting = key => adb("shell","settings","get","global",key);
const initial = {air:setting("airplane_mode_on"),wifi:setting("wifi_on"),data:setting("mobile_data")};
const report = {at:new Date().toISOString(), device:adb("shell","getprop","ro.product.model"), initial, passed:false};
const field = (key,value) => fill('[data-studio-field="'+key+'"]',value);
const remote = "/sdcard/Movies/Termleaf-activity-"+Date.now()+".mp4";
const plane = flag => adb("shell","cmd","connectivity","airplane-mode",flag);
async function launch() {
  adb("shell","am","force-stop",pkg);
  adb("shell","am","start","-n",pkg+"/.MainActivity");
  await attach();
}
let recorder, changed = false;
try {
  await launch();
  await act("nav:home");
  recorder=spawn("adb",["-s",serial,"shell","screenrecord","--size","720x1600","--time-limit","90",remote]);
  await wait(800);
  await act("material");
  await fill("#bookTitle","My bridge trial");
  await fill("#question","How much did the extra fold help?");
  await fill("#sourceTitle","My paper bridge readings");
  await fill("#passage","My flat bridge held 4 coins. The same sheet folded held 11 with the same gap.");
  await click("#materialForm button[type=submit]");
  await act("studioSource"); await act("studioStart:investigate");
  await field("prediction","An extra fold will carry more coins."); await act("studioNext");
  changed=true;
  plane("enable"); adb("shell","svc","wifi","disable"); adb("shell","svc","data","disable");
  await until("navigator.onLine===false");
  report.airplane=setting("airplane_mode_on");
  report.route=adb("shell","ip","route","get","1.1.1.1","2>&1","||","true");
  assert.match(report.route,/unreachable|not found/i);
  await field("unit","Coins"); await field("first","4"); await field("second","11"); await act("studioNext");
  await field("finding","My fold carried seven more coins."); await act("studioNext");
  await until("document.querySelector('.studio-notes')?.textContent.includes('+7')");
  await wait(850);
  disconnect(); await launch(); await act("start");
  await until("document.querySelector('.studio-notes')?.textContent.includes('seven more coins')");
  await act("studioPractice"); await fill("#answer","Seven more coins at the same gap."); await act("next");
  await until("document.body.innerText.includes('Practice review')");
  await wait(1200); report.coldRestoreAndPractice=true;report.passed=true;
} finally {
  try {
    if(recorder){
      const pid=adb("shell","pidof","screenrecord").split(" ")[0];
      if(pid) adb("shell","kill","-2",pid);
      await wait(1250);
      adb("pull",remote,"evidence/Student-studio-offline.mp4");
    }
  } finally {
    if(changed){
      plane(initial.air==="1"?"enable":"disable");
      adb("shell","svc","wifi",initial.wifi==="1"?"enable":"disable");
      adb("shell","svc","data",initial.data==="0"?"disable":"enable");
      report.restored={air:setting("airplane_mode_on"),wifi:setting("wifi_on"),data:setting("mobile_data")};
    }
    disconnect(); await fs.writeFile("evidence/student-android-offline.json",JSON.stringify(report,null,2)+"\n");
  }
}
console.log(report);
