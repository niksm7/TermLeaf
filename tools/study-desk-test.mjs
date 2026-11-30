import assert from "node:assert/strict";
import { checkOralFollowup } from "./oral-followup-check.mjs";
import { checkDrawingCaptions } from "./chill-caption-check.mjs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright-core";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const port = process.env.TERMLEAF_TEST_PORT || "0";
const server = spawn(process.execPath, ["tools/serve.mjs"], {
  env: { ...process.env, PORT: port },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser, page;
try {
  const [address] = await once(server.stdout, "data");
  browser = await chromium.launch({ channel: "chrome" });
  const ctx = await browser.newContext({
    viewport: { width: 1180, height: 840 },
  });
  const p = (page = await ctx.newPage()),
    errors = [];
  p.setDefaultTimeout(12000);
  p.on("pageerror", (err) => errors.push(err.message));
  const settle = () =>
    p.waitForFunction(() => !document.querySelector("#app[aria-busy]"));
  const click = async (action) => {
    await p
      .locator('[data-a="' + action + '"]')
      .first()
      .click();
    await settle();
  };
  const submit = async (id) => {
    await p
      .locator("#" + id + " button[type=submit],#" + id + " button:not([type])")
      .last()
      .click();
    await settle();
  };
  const url = String(address).trim().split(" ")[1].replace(/\/$/, "");
  async function checkLaunch(reducedMotion) {
    await p.emulateMedia({ reducedMotion });
    await p.reload({ waitUntil: "domcontentloaded" });
    const timing = await p.evaluate(async () => {
      const splash = document.querySelector(".launch-screen");
      const shell = document.getElementById("desk-shell");
      const [animation] = splash.getAnimations();
      const heldAtStart = shell.inert && getComputedStyle(splash).visibility === "visible";
      const staticMark = getComputedStyle(splash.querySelector(".launch-pieces")).display === "none";
      await animation.ready;
      const start = animation.startTime;
      const end = animation.effect.getComputedTiming().endTime;
      await new Promise((resolve) => {
        const observer = new MutationObserver(() => {
          if (!splash.isConnected) {
            observer.disconnect();
            resolve();
          }
        });
        observer.observe(splash.parentNode, { childList: true });
      });
      return { heldAtStart, staticMark, end,
        elapsed: document.timeline.currentTime - start, interactive: !shell.inert };
    });
    assert.equal(timing.heldAtStart, true);
    assert.equal(timing.staticMark, reducedMotion === "reduce");
    assert.equal(timing.end, 3000);
    assert.ok(timing.elapsed >= 2980, "Splash was dismissed early");
    assert.equal(timing.interactive, true);
    console.log("Three-second startup verified (" + reducedMotion + ")");
  }
  await p.goto(url + "/#setup/exam");
  await checkLaunch("reduce");
  await checkLaunch("no-preference");
  const google = p.getByRole("button", { name: "Continue with Google" });
  await ctx.setOffline(true);
  await google.click();
  await p.getByText("Connect to sign in with Google, or choose Use a device profile.").waitFor();
  await ctx.setOffline(false);
  await p.locator(".email-panel:not([open]) > summary").click();
  await click("auth-toggle");
  assert.equal(await google.count(), 1);
  await click("auth-toggle");
  await click("device");
  await p.locator("#profileForm").waitFor();
  assert.equal(await p.locator(".launch-screen").count(), 0);
  // Exercise the download UI without installing a model in the test browser.
  const priorModel = await p.evaluateHandle(() => Object.getOwnPropertyDescriptor(window, "LanguageModel"));
  await p.evaluate(() => {
    let state = "downloadable";
    Object.defineProperty(window, "LanguageModel", {configurable:true, value:{
      availability: async () => state,
      create: async () => { state = "available"; return {destroy() {}}; },
    }});
  });
  await p.locator("#deviceModel summary").click();
  await p.getByRole("button", {name:"Download offline AI"}).click();
  await p.waitForFunction(() => [...document.querySelectorAll(".offline-status dd")].slice(0,2).every(x => x.textContent === "Ready") &&
    document.querySelector(".offline-status") && !document.querySelector('[data-offline="model"]'));
  await p.getByRole("button", {name:"Check again"}).click();
  await p.locator("#deviceModel summary").click();
  await p.evaluate(previous => {
    if (previous) Object.defineProperty(window, "LanguageModel", previous);
    else delete window.LanguageModel;
  }, priorModel);
  await priorModel.dispose();
  await p.locator("#name").fill("Ari");
  const age = p.getByRole("spinbutton", { name: "Age in years" });
  await age.fill("20.5");
  assert.equal(await age.evaluate((field) => field.validity.stepMismatch), true);
  await age.fill("21");
  await p.getByText("With examples", { exact: true }).click();
  await submit("profileForm");
  await p.locator("#setupForm").waitFor();
  await click("home");
  await p.getByRole("heading", { name: "Study desk", exact: true }).waitFor();
  const tour = p.getByRole("region",{name:"Open your first book"});
  await tour.waitFor();
  await click("tour-next");
  await p.getByRole("heading",{name:"Bring your own pages"}).waitFor();
  await p.reload();
  await p.getByRole("heading",{name:"Bring your own pages"}).waitFor();
  await click("tour-back");
  await tour.waitFor();
  await click("tour-next"); await click("tour-next");
  await p.getByRole("heading",{name:"Choose how to practise"}).waitFor();
  await click("tour-next"); await click("tour-next");
  assert.equal(await p.locator("#deskTour").count(),0);
  await p.reload(); await p.getByRole("heading",{name:"Study desk",exact:true}).waitFor();
  assert.equal(await p.locator("#deskTour").count(),0);
  await click("profile"); await click("tour-start"); await tour.waitFor();
  await click("tour-skip"); await p.reload(); await p.getByRole("heading",{name:"Study desk",exact:true}).waitFor();
  assert.equal(await p.locator("#deskTour").count(),0);
  console.log("Guided tour: deferred deep link, real destinations, back, resume, finish, replay and skip");
  await p.getByRole("navigation", { name: "Study navigation" }).getByRole("button", { name: "Library" }).click();
  await p.getByRole("heading", { name: "Library", exact: true }).waitFor();
  await click("read-book-starter");
  await click("next");
  await click("back-desk");
  await p.getByRole("heading", { name: "Library", exact: true }).waitFor();
  await click("tab-sessions");
  await p.locator(".saved-row").first().click();
  assert.equal(await p.locator("#pageNumber").inputValue(), "2");
  await click("home");
  await p.locator(".reading-feature").click();
  assert.equal(await p.locator("#pageNumber").inputValue(), "2");
  await click("home");
  if (process.env.TERMLEAF_SHOTS)
    await p.screenshot({ path: process.env.TERMLEAF_SHOTS + "/desk.png" });
  await click("profile");
  assert.equal(await age.inputValue(), "21");
  await p.evaluate(async () => {
    const opened = indexedDB.open("termleaf-notebooks", 1);
    await new Promise((resolve, reject) => {
      opened.onerror = () => reject(opened.error);
      opened.onsuccess = () => {
        const db = opened.result;
        const write = db.transaction("library", "readwrite");
        const store = write.objectStore("library");
        const key = "desk/profile/device";
        const get = store.get(key);
        get.onsuccess = () => store.put({ ...get.result, age: "14–17" }, key);
        write.oncomplete = () => { db.close(); resolve(); };
        write.onerror = () => { db.close(); reject(write.error); };
      };
    });
  });
  await p.goto(url + "/#home");
  await p.reload();
  await p.getByRole("heading", { name: "Study desk", exact: true }).waitFor();
  await click("profile");
  assert.equal(await age.inputValue(), "");
  assert.equal(await p.locator("#name").inputValue(), "Ari");
  assert.equal(await p.getByRole("radio", { name: "With examples" }).isChecked(), true);
  await age.fill("16");
  await submit("profileForm");
  await p.getByRole("heading", { name: "Study desk", exact: true }).waitFor();
  console.log("Numeric profile entry, existing profiles and five activities");
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await p.reload();
  const pdf = await PDFDocument.create(),
    font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const name of ["Root systems", "Leaf cells", "Leaf veins"]) {
    const page = pdf.addPage([350, 450]);
    page.drawText(name, { x: 35, y: 390, font, size: 23 });
    page.drawRectangle({
      x: 70,
      y: 175,
      width: 190,
      height: 90,
      color: rgb(0.2, 0.5, 0.3),
    });
    page.drawText("Veins carry water through the leaf.", {
      x: 24,
      y: 130,
      font,
      size: 13,
    });
  }
  const bytes = await pdf.save();
  await click("setup-read");
  const picker = p.waitForEvent("filechooser");
  await p.locator('[data-a="import"]').click();
  await (
    await picker
  ).setFiles({
    name: "Botany.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(bytes),
  });
  await p.getByText("Book added and selected.").waitFor();
  await p.locator("summary").filter({ hasText: "Add context" }).click();
  await p.locator("#note").fill("I want to understand leaf veins.");
  await p.locator("#contextImages").setInputFiles("brand/icon-48.png");
  await p.locator(".asset-row img").waitFor();
  await submit("setupForm");
  await p.locator("#pageCanvas").waitFor();
  await click("next");
  await p.waitForFunction(
    () => document.querySelector("#pageNumber")?.value === "2",
  );
  const cleanWidth = await p.locator("#pageCanvas").evaluate((c) => c.width);
  await click("clean");
  assert.ok(
    (await p.locator("#pageCanvas").evaluate((c) => c.width)) > cleanWidth,
  );
  await click("clean");
  await click("crop");
  const r = await p.locator("#pageCanvas").boundingBox();
  await p.mouse.move(r.x + r.width * 0.28, r.y + r.height * 0.2);
  await p.mouse.down();
  await p.mouse.move(r.x + r.width * 0.6, r.y + r.height * 0.45, { steps: 5 });
  await p.mouse.up();
  await p.getByAltText("Selected region", { exact: true }).waitFor();
  await ctx.setOffline(true);
  await p.locator("#reply").fill("What role do leaf veins play?");
  await submit("replyForm");
  await p.locator(".turn:not(.mine)").waitFor();
  await p.reload();
  await p.locator(".turn-img").waitFor();
  assert.equal(await p.locator("#pageNumber").inputValue(), "2");
  console.log("Whole PDF, crop, mixed context and offline reload");
  await click("home");
  await click("setup-exam");
  await click("rough");
  await p.locator("#notebookTitle").fill("Leaf notes");
  await p
    .locator("#pageText")
    .fill("Chlorophyll absorbs sunlight in leaf cells.");
  await click("add-text");
  await p.locator("#roughImages").setInputFiles("brand/icon-48.png");
  await p.locator(".asset-row img").waitFor();
  await click("save-notebook");
  await p.locator(".book-option").filter({ hasText: "Botany" }).click();
  await submit("setupForm");
  await p.locator(".quiz").waitFor();
  for (
    let i = 0;
    i < 20 &&
    !(await p.getByText("Practice complete", { exact: true }).count());
    i++
  ) {
    if (await p.locator('[data-a="answer-0"]').count()) {
      await click("answer-0");
      await click("next-card");
    } else if (await p.locator("#written").count()) {
      await p.locator("#written").fill("Water");
      await submit("writtenForm");
      await click("rate-yes");
    } else {
      await click("reveal");
      await click("rate-yes");
    }
  }
  await p.getByText("Practice complete", { exact: true }).waitFor();
  console.log("Mixed notebook and multi-book practice to completion");
  for (const [format, selector] of [
    ["Multiple choice", '[data-a="answer-0"]'],
    ["Written answers", "#written"],
    ["Flashcards", '[data-a="reveal"]'],
  ]) {
    await click("home");
    await click("setup-exam");
    await p.locator(".book-option").filter({ hasText: "Botany" }).click();
    await p.getByText("Choose specific pages", { exact: true }).click();
    await p.getByLabel("Botany · 3 pages").fill("2");
    await p.locator("#format").selectOption(format);
    await submit("setupForm");
    await p.locator(selector).waitFor();
    await p.getByText("Pages in this session · 1", { exact: true }).click();
    assert.match(await p.locator(".sources").innerText(), /Botany · p. 2/);
  }
  console.log("All practice formats and exact page selection");
  await click("home");
  await click("setup-oral");
  await p.locator(".book-option").filter({ hasText: "Leaf notes" }).click();
  await p.locator(".book-option").filter({ hasText: "Botany" }).click();
  await submit("setupForm");
  await p.locator("#reply").fill("The veins carry water.");
  await submit("replyForm");
  await p.waitForFunction(() => document.querySelectorAll(".turn").length >= 3);
  console.log("Two-way oral rehearsal offline");
  await click("home");
  await click("setup-chill");
  await submit("setupForm");
  const drawing = await p.locator("#drawing").boundingBox();
  const relative = { x: 0.3, y: 0.4 };
  const mark = () => p.mouse.click(drawing.x + drawing.width * relative.x, drawing.y + drawing.height * relative.y);
  const waitForInk = async rgb => p.waitForFunction(({relative, rgb}) => {
    const c = document.querySelector("#drawing");
    if (!c) return false;
    const pixel = c.getContext("2d").getImageData(Math.floor(c.width*relative.x), Math.floor(c.height*relative.y),1,1).data;
    return rgb.every((value,i) => Math.abs(pixel[i]-value)<6);
  }, {relative, rgb});
  await p.getByLabel("Choose pen colour").click();
  await p.locator(".hue-wheel").click({position:{x:40,y:35}});
  await p.locator("#inkColour").fill("#237ad8");
  await p.getByLabel("Choose pen colour").click();
  await mark();
  await waitForInk([35,122,216]);
  await p.getByRole("button",{name:"Eraser"}).click();
  await mark();
  await waitForInk([255,253,246]);
  await p.getByRole("button",{name:"Eraser"}).click();
  await mark();
  await waitForInk([35,122,216]);
  await p.locator("#reply").fill("The mouse helped the lion.");
  await submit("replyForm");
  await p.locator(".turn:not(.mine)").waitFor();
  await p.reload();
  await p.locator("#drawing").waitFor();
  await waitForInk([35,122,216]);
  await p.getByRole("button",{name:"Clear drawing"}).click();
  await p.getByRole("button",{name:"Cancel",exact:true}).click();
  await waitForInk([35,122,216]);
  await p.getByRole("button",{name:"Clear drawing"}).click();
  await p.getByRole("button",{name:"Clear",exact:true}).click();
  await settle();
  await p.reload();
  await waitForInk([255,253,246]);
  await p.getByText("The mouse helped the lion.",{exact:true}).first().waitFor();
  console.log("Colour wheel, exact pen colour, erasing, confirmed clear and saved story");
  await ctx.setOffline(false);
  await p.route("https://en.wikipedia.org/w/api.php?*", (r) =>
    r.fulfill({
      json: {
        query: {
          pages: [
            {
              title: "School start time",
              index: 1,
              fullurl: "https://en.wikipedia.org/wiki/School_start_time",
              extract:
                "School start time determines when students arrive for their first class. Some research compares sleep duration before and after a schedule change.",
            },
          ],
        },
      },
    }),
  );
  await click("home");
  await click("setup-debate");
  await p.locator("#topic").fill("School start time");
  await submit("setupForm");
  await p.getByText("Wikipedia excerpts saved for offline debate").waitFor();
  await ctx.setOffline(true);
  await p.reload();
  await p
    .locator("#reply")
    .fill("Schools should start later to allow more sleep.");
  await submit("replyForm");
  await p.waitForFunction(() => document.querySelectorAll(".turn").length >= 3);
  assert.match(await p.locator(".turn").last().innerText(), /sleep|school/i);
  console.log("Cached research, offline debate reply and reopen");
  await p.setViewportSize({ width: 375, height: 812 });
  await click("home");
  await p.locator(".reading-feature").click();
  await p.locator(".ask-page").click();
  assert.equal(await p.locator("#readerChat").evaluate(d => d.matches(":modal")), true);
  await p.locator("#reply").fill("What happens on this page?");
  await click("close-reader-chat");
  assert.equal(await p.locator("#readerChat").isVisible(), false);
  await click("reader-chat");
  assert.equal(await p.locator("#reply").inputValue(), "What happens on this page?");
  await p.keyboard.press("Escape");
  await click("home");
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  if (process.env.TERMLEAF_SHOTS)
    await p.screenshot({
      path: process.env.TERMLEAF_SHOTS + "/mobile.png",
      fullPage: true,
    });
  await click("profile");
  await click("logout");
  await p.getByRole("button", { name: "Continue with Google" }).waitFor();
  await p.goto(url + "/#session/unknown");
  await p.getByRole("button", { name: "Continue with Google" }).waitFor();
  await checkDrawingCaptions(browser, url);
  await checkOralFollowup(browser, url);
  assert.deepEqual(errors, []);
  console.log("Mobile layout, logout and deep-link gate");
} catch (e) {
  console.error(await page?.locator("body").innerText());
  throw e;
} finally {
  await browser?.close();
  server.kill();
}
