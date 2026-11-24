import { zipSync, unzipSync, strFromU8 } from "fflate";
import { base64, unbase, hash, bytes } from "./storage";
import { validActivities } from "./activity-model";
import { sourceThread } from "./inventory";
import type { Book } from "./model";
const limit = 32 * 1024 * 1024;
export async function pack(b: Book, media: boolean) {
  const copy: Book = structuredClone(b),
    assets: Record<string, Uint8Array> = {},
    entries: Record<string, { bytes: number; sha256: string }> = {};
  async function asset(data?: string) {
    if (!data || !media) return undefined;
    const raw = unbase(data),
      id = await hash(raw);
    assets["assets/" + id] = raw;
    entries["assets/" + id] = { bytes: raw.length, sha256: id };
    return id;
  }
  for (const s of copy.sources) {
    s.asset = await asset(s.asset);
    s.preview = await asset(s.preview);
    s.sourceId = sourceThread(b, s);
    s.contentHash = await hash(
      bytes(
        JSON.stringify([s.text, s.locator, s.asset || "", s.preview || ""]),
      ),
    );
  }
  for (const a of copy.activities || [])
    for (const media of Object.values(a.media))
      media.data = await asset(media.data);
  for (const t of copy.takes) t.audio = await asset(t.audio);
  copy.pendingAudio = await asset(copy.pendingAudio);
  const records = bytes(JSON.stringify(copy));
  entries["records.json"] = {
    bytes: records.length,
    sha256: await hash(records),
  };
  if (Object.values(entries).reduce((a, v) => a + v.bytes, 0) > limit)
    throw Error("This copy exceeds 32 MB. Choose text only.");
  return zipSync(
    {
      "manifest.json": bytes(
        JSON.stringify({
          schemaVersion: copy.activities?.length ? 2 : 1,
          ...(copy.activities?.length ? { features: ["activities"] } : {}),
          id: b.id,
          title: b.title,
          revision: b.rev,
          media,
          modalities: [...new Set(copy.sources.map((s) => s.kind))],
          preparedItems: b.tests.reduce((n, t) => n + t.items.length, 0),
          entries,
        }),
      ),
      "records.json": records,
      ...assets,
    },
    { level: 0 },
  );
}
function validBook(b: Book) {
  const arr = Array.isArray;
  const str = (v: unknown) => typeof v === "string";
  if (
    !b ||
    ![
      "id",
      "title",
      "theme",
      "question",
      "focus",
      "page",
      "draft",
      "change",
      "edited",
      "plan",
      "due",
      "rehearsal",
      "rehearsing",
    ].every((k) => str((b as any)[k])) ||
    !Number.isSafeInteger(b.rev) ||
    !arr(b.ancestors) ||
    !b.ancestors.every(str) ||
    !arr(b.sources) ||
    !b.sources.length ||
    b.sources.length > 500 ||
    !arr(b.tests) ||
    !arr(b.takes) ||
    !arr(b.history) ||
    !arr(b.suggestions)
  )
    return false;
  const ids = new Set(b.sources.map((s) => s.id));
  return (
    validActivities(b, ids) &&
    ids.size === b.sources.length &&
    ids.has(b.focus) &&
    (!b.draftSource || ids.has(b.draftSource)) &&
    b.sources.every(
      (s) =>
        !s.replaces ||
        b.sources.some(
          (p) => p.id === s.replaces && p.version === s.version - 1,
        ),
    ) &&
    b.sources.every(
      (s) =>
        ["id", "title", "text", "topic", "locator", "origin", "kind"].every(
          (k) => str((s as any)[k]),
        ) &&
        ["text", "figure", "image", "audio", "pdf"].includes(s.kind) &&
        Number.isSafeInteger(s.version) &&
        s.version > 0,
    ) &&
    b.tests.every(
      (t) =>
        arr(t.items) &&
        t.items.length &&
        Number.isInteger(t.index) &&
        t.index >= 0 &&
        t.index < t.items.length &&
        arr(t.selection) &&
        arr(t.flags) &&
        t.answers &&
        t.ratings &&
        t.items.every(
          (i) =>
            str(i.question) &&
            str(i.key) &&
            str(i.guide) &&
            arr(i.sources) &&
            i.sources.length > 0 &&
            i.sources.every((id) => ids.has(id)) &&
            ["number", "choice", "short"].includes(i.kind) &&
            (i.kind !== "choice" ||
              (arr(i.choices) &&
                i.choices.every(str) &&
                i.choices.includes(i.key))),
        ),
    ) &&
    b.takes.every((t) => str(t.text) && str(t.feedback) && ids.has(t.source)) &&
    b.suggestions.every((s) => str(s.text) && ids.has(s.source))
  );
}
export async function unpack(data: Uint8Array) {
  if (data.length > limit + 256 * 1024)
    throw Error("Notebook exceeds the file limit.");
  let total = 0;
  const seen = new Set<string>();
  const files = unzipSync(data, {
    filter: (f) => {
      if (
        seen.has(f.name) ||
        seen.size > 520 ||
        !/^(manifest\.json|records\.json|assets\/[a-f0-9]{64})$/.test(f.name)
      )
        throw Error("Unexpected or repeated notebook file.");
      seen.add(f.name);
      total += f.originalSize;
      if (total > limit + 256 * 1024)
        throw Error("Expanded notebook is too large.");
      return true;
    },
  });
  if (!files["manifest.json"] || !files["records.json"])
    throw Error("The notebook manifest or records are missing.");
  const m = JSON.parse(strFromU8(files["manifest.json"]));
  const activityFormat =
    m.schemaVersion === 2 &&
    Array.isArray(m.features) &&
    m.features.length === 1 &&
    m.features[0] === "activities";
  if (m.schemaVersion !== 1 && !activityFormat)
    throw Error("This notebook needs a different version of Termleaf.");
  if (
    !m.entries ||
    Object.keys(m.entries).length !== seen.size - 1 ||
    !m.entries["records.json"]
  )
    throw Error("The file index is incomplete.");
  for (const [name, entry] of Object.entries(m.entries) as [
    string,
    { sha256: string; bytes: number },
  ][]) {
    const v = files[name];
    if (
      !v ||
      v.length !== entry.bytes ||
      (await hash(v)) !== entry.sha256 ||
      (name.startsWith("assets/") && name !== "assets/" + entry.sha256)
    )
      throw Error("Checksum failed. Your open notebook is safe.");
  }
  const b: Book = JSON.parse(strFromU8(files["records.json"]));
  if (
    !validBook(b) ||
    Boolean(b.activities?.length) !== activityFormat ||
    b.id !== m.id ||
    b.rev !== m.revision
  )
    throw Error("These notebook records are incomplete.");
  const restore = (s?: string) => {
    if (!s) return undefined;
    if (!/^[a-f0-9]{64}$/.test(s) || !files["assets/" + s])
      throw Error("A media file is missing.");
    return base64(files["assets/" + s]);
  };
  for (const s of b.sources) {
    if (
      s.contentHash &&
      (await hash(
        bytes(
          JSON.stringify([s.text, s.locator, s.asset || "", s.preview || ""]),
        ),
      )) !== s.contentHash
    )
      throw Error("A source version failed verification.");
    s.asset = restore(s.asset);
    s.preview = restore(s.preview);
  }
  for (const a of b.activities || [])
    for (const media of Object.values(a.media))
      media.data = restore(media.data);
  for (const t of b.takes) t.audio = restore(t.audio);
  b.pendingAudio = restore(b.pendingAudio);
  return b;
}
