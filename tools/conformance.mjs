import { build } from "esbuild";
import { unzipSync, zipSync, strToU8, strFromU8 } from "fflate";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const api = await build({
  stdin: {
    contents: "export * from './src/model';export * from './src/pack';export {newActivity,validActivities} from './src/activity-model';",
    resolveDir: process.cwd(),
  },
  platform: "node",
  format: "esm",
  bundle: true,
  write: false,
});
const { sample, pack, unpack, makeTest, rows, newActivity, validActivities } = await import(
  "data:text/javascript;base64," +
    Buffer.from(api.outputFiles[0].contents).toString("base64")
);
const b = sample();
b.draft = "A first explanation.";
const first = b.sources[0];
const t = makeTest(
  b,
  b.sources.map((s) => s.id),
  3,
  "Mixed test",
);
assert.equal(t.items[0].key, "8");
assert.equal(t.items[2].key, "12");
b.tests.push(t);
const raw = await pack(b, true),
  good = await unpack(raw);
assert.equal(good.draft, b.draft);
assert.deepEqual(good.tests, JSON.parse(JSON.stringify([t])));
const files = unzipSync(raw);
const manifest = JSON.parse(strFromU8(files["manifest.json"]));
assert.equal(manifest.id, b.id);
assert.ok(good.sources[0].contentHash);
await fs.writeFile("fixtures/example-v1.termleaf", raw);
const corrupt = zipSync({
  ...files,
  "records.json": strToU8(
    JSON.stringify({ ...b, draft: "Changed after hashing" }),
  ),
});
await assert.rejects(() => unpack(corrupt), /Checksum/);
await fs.writeFile("fixtures/corrupt-checksum.termleaf", corrupt);
const future = zipSync({
  ...files,
  "manifest.json": strToU8(JSON.stringify({ ...manifest, schemaVersion: 2 })),
});
await assert.rejects(() => unpack(future), /different version/);
await fs.writeFile("fixtures/future-version.termleaf", future);
b.takes.push({
  id: crypto.randomUUID(),
  source: first.id,
  text: "A take",
  feedback: "Review this source",
  at: new Date().toISOString(),
  prompt: b.question,
  audio: btoa("original test bytes"),
  mime: "audio/mp4",
});
const without = unzipSync(await pack(b, false));
assert.deepEqual(Object.keys(without).sort(), [
  "manifest.json",
  "records.json",
]);
assert.equal(
  JSON.parse(strFromU8(without["records.json"])).takes[0].audio,
  undefined,
);
const withAudio = await unpack(await pack(b, true));
assert.equal(withAudio.takes[0].audio, b.takes[0].audio);
const revised = {
  ...first,
  id: crypto.randomUUID(),
  version: 2,
  replaces: first.id,
  text: first.text.replace("20 | 58 | 46", "20 | 58 | 48"),
};
b.sources.push(revised);
const retry = makeTest(b, [revised.id], 1, "Mixed test", true);
assert.equal(retry.items[0].key, "10");
assert.equal(b.tests[0].items[2].key, "12");
const old = await unpack(await fs.readFile("fixtures/chrome-capture.termleaf"));
assert.equal(old.sources.length, 2);
assert.ok(old.sources.some((s) => s.asset && s.box?.length === 4));
assert.ok(old.sources.every((s) => !s.origin.includes("?")));
const seminar = sample("seminar");
const activity = newActivity("debate", seminar.focus);
activity.step = 1;
activity.values.claim = "The benches differed by six degrees.";
activity.feedback = {
  quote: "Each surface was measured once.",
  next: "Separate the observed difference from the proposed cause.",
  question: "What would repeated readings show?",
  route: "On this device",
};
seminar.activities = [activity];
seminar.activeActivity = activity.id;
const reopened = await unpack(await pack(seminar, false));
assert.deepEqual(reopened.activities[0].feedback, activity.feedback);
activity.feedback.quote = "Neither bench was ever measured.";
assert.equal(validActivities(seminar, new Set(seminar.sources.map(s=>s.id))), false);
await fs.writeFile(
  "evidence/contract-checks.json",
  JSON.stringify(
    {
      passed: true,
      at: new Date().toISOString(),
      checks: [
        "activity review round trip and rejection of a false citation",
        "schema-v1 course-file round trip",
        "hash rejection before activation",
        "future-version rejection",
        "source version identity",
        "media excluded from ZIP",
        "audio preserved in media copy",
        "numeric keys 8, 12 and revised 10",
        "cross-tab crop and safe-origin anchors",
      ],
    },
    null,
    2,
  ),
);
console.log("Course file, media and numeric revision checks passed.");
