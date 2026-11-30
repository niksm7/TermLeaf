import {
  read,
  put,
  updateRecord,
  readPrefix,
  putRecords,
  base64,
  unbase,
} from "./storage";
import { native, bridge } from "./native";
import { liveSources, sample, uid, type Book } from "./model";

export type Mode = "read" | "debate" | "oral" | "exam" | "chill";
export const modes: Record<Mode, { name: string; hint: string; icon: string }> =
  {
    read: {
      name: "Engage with your book",
      hint: "Turn a page. Ask about a detail.",
      icon: "book",
    },
    debate: {
      name: "Debate a topic",
      hint: "Take a side and put it to the test.",
      icon: "debate",
    },
    oral: {
      name: "Rehearse for a verbal exam",
      hint: "Talk through one question at a time.",
      icon: "mic",
    },
    exam: {
      name: "Prepare for an exam",
      hint: "Try a quiz or flip through flashcards.",
      icon: "practice",
    },
    chill: {
      name: "Chill zone",
      hint: "Draw a scene and make a story together.",
      icon: "write",
    },
  };
export type Profile = {
  name: string;
  age: string;
  style: string;
  cloud: boolean;
};
const previousAgeGroups = ["Under 10", "10–13", "14–17", "18+"];
export function isNumericAge(value: string) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
}
export function ageGroupIndex(age: string) {
  if (!isNumericAge(age)) return previousAgeGroups.indexOf(age);
  const years = Number(age);
  if (years < 10) return 0;
  if (years < 14) return 1;
  if (years < 18) return 2;
  return 3;
}
export const styles = ["Step by step", "With examples", "Challenge me"];
export type Page = {
  title: string;
  text: string;
  image?: string;
  origin?: string;
  extraPages?: number[];
};
export type Volume = {
  id: string;
  title: string;
  pages: Page[];
  pdf?: string;
  count: number;
  sample?: boolean;
  legacyId?: string;
};
export type Evidence = {
  label: string;
  text: string;
  image?: string;
  url?: string;
};
export type Article = { title: string; url: string; text: string };
export type Turn = {
  who: "you" | "coach";
  text: string;
  via?: string;
  image?: string;
  audio?: string;
};
export type Card = {
  kind: "choice" | "short" | "flash";
  q: string;
  answer: string;
  options?: string[];
  source: string;
  note?: string;
  image?: string;
  response?: string;
  correct?: boolean;
  revealed?: boolean;
};
export type Lesson = {
  id: string;
  mode: Mode;
  title: string;
  books: string[];
  page: number;
  originalView?: boolean;
  context: Evidence[];
  materials: Evidence[];
  turns: Turn[];
  articles: Article[];
  brief?: { claim: string; challenge: string; source: string }[];
  researchAt?: string;
  researchNote?: string;
  drawing?: string;
  captions?: Record<string, { text: string; target: "page" | "region" | "drawing"; fingerprint: string }>;
  cards: Card[];
  practiceVia?: string;
  index: number;
  format: string;
  finished?: boolean;
  updated: number;
  rev: number;
};
export const profileKey = (owner: string) => "desk/profile/" + owner;
export const bookKey = (owner: string, id: string) =>
  "desk/" + owner + "/book/" + id;
export const sessionKey = (owner: string, id: string) =>
  "desk/" + owner + "/lesson/" + id;
export const booksFor = (owner: string) =>
  readPrefix<Volume>(bookKey(owner, ""));
export const lessonsFor = (owner: string) =>
  readPrefix<Lesson>(sessionKey(owner, ""));
export async function saveLesson(owner: string, s: Lesson) {
  const next = { ...s, rev: s.rev + 1, updated: Date.now() };
  await updateRecord<Lesson>(sessionKey(owner, s.id), (old) => {
    if (old && old.rev !== s.rev)
      throw Error(
        "This session changed in another window. Reopen it from your desk to continue.",
      );
    return next;
  });
  Object.assign(s, { rev: next.rev, updated: next.updated });
}
export function legacyBook(b: Book): Volume {
  const pages = liveSources(b).map((s) => ({
    title: s.title,
    text: s.text,
    origin: s.origin,
    ...(s.preview
      ? { image: "data:image/png;base64," + s.preview }
      : s.asset && s.mime?.startsWith("image/")
        ? { image: "data:" + s.mime + ";base64," + s.asset }
        : {}),
  }));
  if (b.draft)
    pages.push({ title: "Notebook draft", text: b.draft, origin: "" });
  return {
    id: uid(),
    title: b.title,
    pages,
    count: pages.length,
    legacyId: b.id,
  };
}
export async function seedShelf(owner: string) {
  const key = bookKey(owner, "starter");
  if (await read(key)) return;
  const b = legacyBook(sample());
  b.id = "starter";
  b.sample = true;
  delete b.legacyId;
  b.title = "The heat experiment";
  b.pages[0] = {
    title: "Two cups, one question",
    text: "Two cups started at 80 °C. After ten minutes the covered cup was at 68 °C and the open cup at 60 °C. After twenty minutes the covered cup was at 58 °C and the open cup at 46 °C.",
    image: "brand/heat-loss-cups.webp",
  };
  await put(key, b);
}
async function earlierState(): Promise<{ books: Book[] } | undefined> {
  return native
    ? JSON.parse((await bridge("load")) || "null")
    : await read("state");
}
export async function earlierAvailable(owner: string) {
  const claim = await read<string>("desk/earlier-owner");
  return (
    (!claim || claim === owner) &&
    !(await read("desk/earlier-done")) &&
    !!(await earlierState())?.books?.length
  );
}
export async function importEarlier(owner: string) {
  const claim = await read<string>("desk/earlier-owner");
  if (claim && claim !== owner) return;
  const old = await earlierState();
  if (!old?.books?.length) return;
  await updateRecord<string>(
    "desk/earlier-owner",
    (previous) => previous || owner,
  );
  if ((await read("desk/earlier-owner")) !== owner) return;
  const records: (readonly [string, unknown])[] = [];
  for (const b of old.books as Book[]) {
    const key = bookKey(owner, "old-" + b.id);
    if (await read(key)) continue;
    const v = legacyBook(b);
    v.id = "old-" + b.id;
    if (v.count)
      records.push([key, v], ["desk/" + owner + "/original/" + v.id, b]);
  }
  await putRecords([...records, ["desk/earlier-done", true]]);
}
export async function imageJPEG(url: string) {
  const im = new Image();
  im.src = url;
  await im.decode();
  const scale = Math.min(1, 1800 / Math.max(im.width, im.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(im.width * scale));
  canvas.height = Math.max(1, Math.round(im.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}
export async function imageURL(file: File) {
  const url = URL.createObjectURL(file);
  try {
    return await imageJPEG(url);
  } catch {
    throw Error(
      "This image could not be opened. Try a PNG, JPEG or WebP copy.",
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function imageData(url: string) {
  if (url.startsWith("data:")) return url;
  const r = await fetch(url);
  if (!r.ok) throw Error("The illustration could not be opened.");
  const blob = await r.blob();
  return (
    "data:" +
    blob.type +
    ";base64," +
    base64(new Uint8Array(await blob.arrayBuffer()))
  );
}
export function imageBlob(data: string) {
  return new Blob([new Uint8Array(unbase(data.split(",")[1]))], {
    type: data.slice(5, data.indexOf(";")),
  });
}

export function clippingContext(b: Volume, index: number): Evidence[] {
  return (b.pages[index]?.extraPages || []).flatMap((i) => {
    const p = b.pages[i];
    return p ? [{ label: p.title, text: p.text, image: p.image }] : [];
  });
}
