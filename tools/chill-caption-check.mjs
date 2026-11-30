import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { once } from "node:events";

// Exercise the real UI and persistent library with a controlled native model bridge.
export async function checkDrawingCaptions(browser, url) {
  // Serve this test's own relay fingerprint, including in the service worker's offline cache.
  const address = "https://caption-fixture.run.app";
  const realPin = (await readFile("config/judge-relay.sha256","utf8")).trim();
  const fixturePin = createHash("sha256").update(address + "/reply").digest("hex");
  const origin = new URL(url).origin;
  const fixture = createServer(async (req,res) => {
    try {
      const resource = new URL(req.url, origin);
      if (resource.origin !== origin) { res.writeHead(400).end(); return; }
      const source = await fetch(resource);
      res.writeHead(source.status, {"Content-Type":source.headers.get("content-type") || "application/octet-stream"});
      res.end(resource.pathname === "/app.js" ? (await source.text()).replaceAll(realPin, fixturePin)
        : Buffer.from(await source.arrayBuffer()));
    } catch { res.writeHead(500).end(); }
  }).listen(0,"127.0.0.1");
  await once(fixture, "listening");
  const ctx = await browser.newContext({ viewport: { width: 430, height: 880 } });
  try {
    const now = Math.floor(Date.now() / 1000);
    const encode = data => Buffer.from(JSON.stringify(data)).toString("base64url");
    const uid = "caption-test", email = "caption@example.test";
    const token = [encode({alg:"none"}), encode({sub:uid, iat:now, exp:now + 3600, auth_time:now, termleafCloud:true}), "test"].join(".");
    await ctx.route("https://identitytoolkit.googleapis.com/**", route => route.fulfill({json:
      route.request().url().includes("accounts:lookup") ? {users:[{localId:uid,email}]} :
      {localId:uid, email, idToken:token, refreshToken:"fixture", expiresIn:"3600"}
    }));
    await ctx.addInitScript(() => {
      window.captionProbe = { images:0, text:0, fail:false, hold:false };
      const fetchResource = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        if (!String(input).endsWith(".run.app/reply")) return fetchResource(input, init);
        const {text,media} = JSON.parse(init.body);
        const probe = window.captionProbe;
        if (media?.mimeType !== "image/jpeg" || !media.data || !text.includes("storyteller"))
          return Response.json({error:"Unexpected caption request"},{status:400});
        const n = ++probe.images;
        if (probe.hold) await new Promise(resolve => { probe.release = resolve; });
        if (probe.fail) return Response.json({error:"Temporary service error"},{status:503});
        return Response.json({text:"A blue shape in drawing version " + n});
      };
      window.webkit = {messageHandlers:{termleaf:{postMessage: async raw => {
        const {id,action,value} = JSON.parse(raw);
        const probe = window.captionProbe;
        let answer = "";
        if (action === "load") answer = "null";
        else if (action === "modelStatus") answer = "available";
        else if (action === "appCheck") answer = "test-attestation";
        else if (action === "local") {
          probe.text++;
          const version = value.match(/blue shape in drawing version (\d+)/)?.[1];
          answer = JSON.stringify({text:version ? "The blue shape adventures on, version " + version : "The story continues.", route:"On this device"});
        }
        window.termleafReply(id,true,answer);
      }}}};
    });
    const p = await ctx.newPage();
    const click = action => p.locator('[data-a="' + action + '"]').first().click();
    const idle = () => p.waitForFunction(() => !document.querySelector("#app[aria-busy]"));
    const send = async (once = false) => {
      await p.locator("#reply").fill("What will my character do next?");
      if (once) await click("online-once");
      else await p.getByRole("button",{name:"Continue story",exact:true}).click();
      await idle();
    };
    const draw = async (x = 38) => {
      await p.locator("#drawing").click({position:{x,y:50}});
    };
    const startStory = async () => {
      await click("home");
      await click("setup-chill");
      await p.getByRole("button",{name:"Open sketchbook"}).click();
      await idle();
    };
    const count = () => p.evaluate(() => window.captionProbe.images);
    await p.goto("http://127.0.0.1:" + fixture.address().port);
    await p.locator(".email-panel summary").click();
    await p.locator("#email").fill(email); await p.locator("#password").fill("test-password");
    await p.locator("#account button.primary").click();
    await p.locator("#name").fill("Mira"); await p.locator("#age").fill("20");
    await p.getByText("Step by step",{exact:true}).click();
    await p.locator("#judgeAddress").fill("https://different-fixture.run.app");
    await p.getByRole("button",{name:"Open my study desk"}).click();
    await p.getByText(/address does not match this build/).waitFor();
    assert.equal(await count(), 0);
    await p.locator("#judgeAddress").fill(address);
    await p.getByRole("button",{name:"Open my study desk"}).click();
    await click("tour-skip");
    await startStory();
    await draw(); await send();
    assert.equal(await count(),0,"A local-only profile must not upload a drawing");
    await send(true);
    assert.equal(await count(),1);
    assert.match(await p.locator(".saved-caption p").textContent(),/version 1/);

    await click("profile"); await p.locator("#cloud").check();
    await p.getByRole("button",{name:"Save profile"}).click();
    await startStory(); await send();
    assert.equal(await count(),1,"A blank sketch should not be captioned");
    await draw(); await send();
    assert.equal(await count(),2);
    assert.match(await p.locator(".turn:not(.mine)").last().innerText(),/version 2/);
    await send(); assert.equal(await count(),2,"Reuse the caption on later turns");
    await draw(62); assert.equal(await p.locator(".saved-caption").count(),0);
    await send(); assert.equal(await count(),3);
    // The mock native shell uses HTTP in this test. Cache its assets to stand in for the installed bundle.
    await p.evaluate(async () => { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; });
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await ctx.setOffline(true); await p.reload();
    await p.locator(".saved-caption").waitFor();
    await send();
    assert.equal(await count(),0,"No upload after reopening offline");
    assert.match(await p.locator(".turn:not(.mine)").last().innerText(),/On-device AI · saved caption[\s\S]*version 3/);
    await draw(74); await send();
    assert.equal(await count(),0);
    await ctx.setOffline(false);
    await p.evaluate(() => { window.captionProbe.fail = true; });
    await send();
    assert.equal(await count(),1);
    assert.match(await p.locator(".turn:not(.mine)").last().innerText(),/offline caption unavailable/);
    assert.equal(await p.locator(".saved-caption").count(),0);
    await p.evaluate(() => { window.captionProbe.fail = false; window.captionProbe.hold = true; });
    await p.locator("#reply").fill("My next chapter"); await p.getByRole("button",{name:"Continue story",exact:true}).click();
    await p.waitForFunction(() => !!window.captionProbe.release);
    await draw(105);
    await p.evaluate(() => { window.captionProbe.hold = false; window.captionProbe.release(); });
    await idle(); assert.equal(await p.locator(".saved-caption").count(),0,"An in-flight caption belongs to the submitted drawing");
    await send(); assert.match(await p.locator(".saved-caption p").textContent(),/version 3/);
    await p.locator("#clearDrawing").click(); await p.locator("#confirmClear").click(); await idle();
    assert.equal(await p.locator(".saved-caption").count(),0);
    console.log("Drawing captions: automatic, one-time permission, cache, offline reopen, edits, failure, retry and clear");
  } finally { await ctx.close(); fixture.close(); fixture.closeAllConnections(); }
}
