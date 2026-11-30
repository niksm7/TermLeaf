import assert from "node:assert/strict";

export async function checkOralFollowup(browser, url) {
  const transcript = "I think the let's stop evaporation because the covered cup stayed warmer";
  const opening = "What happened to the lid after 20 minutes?";
  const revised = "Temperature alone cannot prove evaporation. What would weighing each cup tell you?";
  const ctx = await browser.newContext();
  try {
    await ctx.addInitScript(({transcript, opening, revised}) => {
      window.examPrompts = [];
      window.webkit = {messageHandlers: {termleaf: {postMessage(raw) {
        const {id, action, value} = JSON.parse(raw);
        let result = "";
        if (action === "load") result = "null";
        if (action === "modelStatus") result = "available";
        if (action === "recordStop") result = "YXVkaW8=";
        if (action === "transcribe") result = transcript;
        if (action === "local") {
          const n = window.examPrompts.push(value);
          const text = [opening, opening, "Good effort! What happened to the lid after twenty minutes?", revised][n - 1];
          result = JSON.stringify({text, route: "On this device"});
        }
        window.termleafReply(id, true, result);
      }}}};
    }, {transcript, opening, revised});
    const p = await ctx.newPage();
    const click = a => p.locator('[data-a="' + a + '"]').first().click();
    const idle = () => p.waitForFunction(() => !document.querySelector("#app[aria-busy]"));
    const feedback = p.locator(".turn:not(.mine)").last();
    await p.goto(url);
    await click("device");
    await p.locator("#name").fill("Mira");
    await p.locator("#age").fill("20");
    await p.getByText("Step by step", {exact:true}).click();
    await p.getByRole("button", {name:"Open my study desk"}).click();
    await click("tour-skip");
    await click("setup-oral");
    await p.locator("#topic").fill("Ask what the lid changed after 20 minutes and how I could test evaporation");
    await p.getByText("Add context · text or images", {exact:true}).click();
    await p.locator("#note").fill("Temperature readings alone cannot isolate evaporation from other ways heat leaves the cups.");
    await ctx.setOffline(true);
    await p.getByRole("button", {name:"Start rehearsal"}).click();
    await idle();
    assert.match(await feedback.innerText(), /What happened to the lid/);
    await click("record");
    await idle();
    await click("record");
    await idle();
    assert.equal(await p.locator("#reply").inputValue(), transcript);
    const send = async () => { await p.getByRole("button", {name:"Send reply"}).click(); await idle(); };
    await send();
    assert.equal(await p.locator(".mine audio").count(), 1);
    const first = await feedback.innerText();
    assert.ok(first.includes(transcript) && first.includes("Temperature readings alone") && first.includes("Guided activity"));
    assert.ok(!first.includes(opening));
    await p.locator("#reply").fill("We measured temperature, but not mass loss.");
    await send();
    const second = await feedback.innerText();
    assert.ok(second.includes("Guided activity") && !second.includes("happened to the lid") && second !== first);
    await p.locator("#reply").fill("I would weigh both cups before and after.");
    await send();
    assert.ok((await feedback.innerText()).includes(revised));
    const prompts = await p.evaluate(() => window.examPrompts);
    assert.equal(prompts.length, 4);
    assert.ok(prompts[3].includes(transcript), "Earlier spoken answers stay in the conversation");
    assert.ok(prompts[1].includes(transcript) && prompts[1].includes(opening) && !prompts[1].includes("Ask the opening question"));
    console.log("Offline oral rehearsal accepts voice transcripts, replaces repeated questions, and preserves valid model feedback");
  } finally {
    await ctx.close();
  }
}
