import { blank, source, uid } from "../src/model";
import { read, updateRecord } from "../src/storage";
import { pack } from "../src/pack";
import { esc } from "../src/ui";
import {
  clippingContext,
  imageURL,
  bookKey,
  booksFor,
  profileKey,
  type Volume,
  type Page,
  type Profile,
  saveLesson,
  type Lesson,
} from "../src/shelf";
import { coach } from "../src/study-coach";
import { turnsView } from "../src/desk-view";
import { ownerId } from "../src/desk-auth";
const $ = <T extends HTMLElement = HTMLInputElement>(n: string) =>
  document.getElementById(n) as T;
let owner = "",
  url = "",
  timeMs: number | undefined,
  pic: HTMLImageElement | undefined;
let last: { id: string; page: number } | undefined;
let margin: Lesson | undefined;
let profile: Profile | undefined;
async function openMargin() {
  await checkOwner();
  if (!last || !profile) return;
  const book = await read<Volume>(bookKey(owner, last.id));
  const page = book?.pages[last.page];
  if (!page || !book) return;
  if (!margin || margin.books[0] !== book.id || margin.page !== last.page) {
    margin = {
      id: uid(),
      mode: "read",
      title: page.title,
      books: [book.id],
      page: last.page,
      context: clippingContext(book, last.page),
      materials: [],
      turns: [],
      articles: [],
      cards: [],
      index: 0,
      format: "",
      rev: 0,
      updated: Date.now(),
    };
  }
  $("clipLabel").textContent = page.title + " · " + book.title;
  $("marginTurns").innerHTML = turnsView(margin);
  $("marginChat").hidden = false;
  $("marginQuestion").focus();
}

const tell = (s: string) => ($("message").textContent = s);
async function load() {
  const who = await ownerId();
  if (owner && who !== owner) {
    last = undefined;
    margin = undefined;
    $("savedActions").hidden = true;
    $("marginChat").hidden = true;
    $("marginTurns").textContent = "";
    $("marginQuestion").value = "";
    pic = undefined;
    $("quote").value = "";
    $("title").value = "";
    url = "";
    timeMs = undefined;
    $("crop").hidden = true;
  }
  owner = who;
  const p = (profile = owner
    ? await read<Profile>(profileKey(owner))
    : undefined);
  $("gate").hidden = !!p;
  $("captureDesk").hidden = !p;
  if (!p) return;
  const books = (await booksFor(owner)).filter((b) => !b.pdf && !b.sample);
  const current = $("target").value;
  $("target").innerHTML =
    '<option value="">New clipping notebook</option>' +
    books
      .map(
        (b) =>
          '<option value="' + esc(b.id) + '">' + esc(b.title) + "</option>",
      )
      .join("");
  $("target").value = books.some((b) => b.id === current)
    ? current
    : books.find((b) => b.title === "Web clippings")?.id || "";
  $("newLabel").hidden = !!$("target").value;
}
$("target").onchange = () => {
  $("newLabel").hidden = !!$("target").value;
};
function selected() {
  const [x, y, w, h] = ["x", "y", "w", "h"].map(
    (id) => Number($(id).value) / 100,
  );
  if (
    [x, y, w, h].some((v) => !Number.isFinite(v)) ||
    x < 0 ||
    y < 0 ||
    w <= 0 ||
    h <= 0 ||
    x + w > 1.00001 ||
    y + h > 1.00001
  )
    throw Error("The crop must fit inside the preview.");
  return [x, y, w, h];
}
const canvas = $<HTMLCanvasElement>("preview");
function draw() {
  if (!pic) return;
  canvas.width = Math.min(pic.width, 900);
  canvas.height = Math.round((canvas.width * pic.height) / pic.width);
  const c = canvas.getContext("2d")!;
  c.drawImage(pic, 0, 0, canvas.width, canvas.height);
  const [x, y, w, h] = selected();
  c.strokeStyle = "#cc592e";
  c.lineWidth = 4;
  c.strokeRect(
    x * canvas.width,
    y * canvas.height,
    w * canvas.width,
    h * canvas.height,
  );
}
const point = (e: PointerEvent) => {
  const r = canvas.getBoundingClientRect();
  return [
    Math.min(100, Math.max(0, (100 * (e.clientX - r.left)) / r.width)),
    Math.min(100, Math.max(0, (100 * (e.clientY - r.top)) / r.height)),
  ];
};
let start: number[] = [];
canvas.onpointerdown = (e) => {
  start = point(e);
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (!start.length) return;
  const end = point(e);
  const values = [
    Math.floor(Math.min(start[0], end[0])),
    Math.floor(Math.min(start[1], end[1])),
    Math.max(1, Math.floor(Math.abs(start[0] - end[0]))),
    Math.max(1, Math.floor(Math.abs(start[1] - end[1]))),
  ];
  ["x", "y", "w", "h"].forEach((id, i) => ($(id).value = String(values[i])));
  try {
    draw();
  } catch {}
};
canvas.onpointerup = canvas.onpointercancel = () => {
  start = [];
};
for (const id of ["x", "y", "w", "h"])
  $(id).oninput = () => {
    try {
      draw();
    } catch (e) {
      tell(String(e));
    }
  };
const activeTab = async () =>
  (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
const status = (text: string) => {
  $("captureStatus").textContent = text;
};
let pending: { tabId: number; windowId: number; image: boolean } | undefined;

function forgetRequest() {
  pending = undefined;
  status("");
}
chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  if (pending?.windowId === windowId && pending.tabId !== tabId)
    forgetRequest();
});
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (pending?.tabId === tabId && change.status === "loading") forgetRequest();
});

function protectedPage(url = "") {
  return (
    /^(chrome(?:-untrusted|-extension|-search)?:|about:|view-source:|devtools:)/i.test(
      url,
    ) ||
    /^https?:\/\/(chromewebstore\.google\.com(?:\/|$)|chrome\.google\.com\/webstore(?:\/|$))/i.test(
      url,
    )
  );
}
async function capture(image: boolean, expectedTabId?: number) {
  const tab = await activeTab();
  if (expectedTabId !== undefined && tab?.id !== expectedTabId) return;
  forgetRequest();
  if (tab?.id === undefined) throw Error("Open the handout in a Chrome tab.");
  const tabId = tab.id;
  if (protectedPage(tab.url)) {
    status(
      "Chrome protects this page. Open a handout in a regular tab, or paste the passage below.",
    );
    return;
  }

  const readPage = () =>
    chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const sel = getSelection();
        const v = document.querySelector("video");
        return {
          title: document.title,
          url: location.origin + location.pathname,
          text: sel?.toString().trim().slice(0, 30000) || "",
          time: v?.paused ? Math.round(v.currentTime * 1000) : undefined,
        };
      },
    });
  type PageResult = Awaited<ReturnType<typeof readPage>>[number]["result"];
  let result: PageResult, preview: HTMLImageElement | undefined;
  try {
    const [injection] = await readPage();
    result = injection?.result;
    if (!result)
      throw Error("This document has no readable text. Paste a passage below.");
    if (image) {
      if ((await activeTab())?.id !== tabId)
        throw Error("The tab changed. Capture the figure again.");
      const data = await chrome.tabs.captureVisibleTab(tab.windowId, {
        format: "png",
      });
      preview = new Image();
      preview.src = data;
      await preview.decode();
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    if (
      /chrome(?:-extension|-untrusted|-search)?:\/\/|extensions gallery|web store cannot be scripted/i.test(
        reason,
      )
    ) {
      status(
        "Chrome protects this page. Open a handout in a regular tab, or paste the passage below.",
      );
      return;
    }
    if (!/cannot access|permission|access.*denied/i.test(reason)) throw error;
    const filesAllowed = await chrome.extension.isAllowedFileSchemeAccess();
    if ((await activeTab())?.id !== tabId) return;
    if (!filesAllowed && tab.url?.startsWith("file:")) {
      status(
        "For a file on your Mac, open Extensions → Manage extensions → Termleaf → Details and turn on Allow access to file URLs. Return to the file and click the Termleaf leaf.",
      );
      return;
    }
    if (expectedTabId !== undefined) {
      status(
        "Chrome is still blocking this page. Open the original handout in a regular tab, or paste a passage. For a local file, check Allow access to file URLs in Termleaf’s extension details.",
      );
      return;
    }
    pending = { tabId, windowId: tab.windowId, image };
    status(
      "Click the Termleaf leaf beside Chrome’s address bar on this tab to finish capturing." +
        (!filesAllowed && !tab.url
          ? " For a local file, also check Allow access to file URLs in Termleaf’s extension details."
          : ""),
    );
    return;
  }
  const current = await activeTab();
  if (current?.id !== tabId || (tab.url && current.url !== tab.url)) {
    throw Error("The page changed. Capture the source again.");
  }
  if (!image && !result.text) {
    status(
      "Highlight the words on the handout, then click Capture selection. You can also paste a passage below.",
    );
    return;
  }
  // Replace the form and its provenance together, after the new capture succeeds.
  url = result.url;

  timeMs = result.time;
  pic = preview;
  $("title").value = result.title;
  $("quote").value = result.text;
  $("location").value =
    result.time != null
      ? "Paused video · " + Math.floor(result.time / 1000) + " s"
      : image
        ? "Figure region"
        : "Selected passage";
  $("crop").hidden = !pic;
  if (pic) draw();
  status(
    image
      ? "Drag around the detail you want to keep. A description is optional."
      : "Your selection is ready to save.",
  );
  tell("");
}

let capturing = false;
async function runCapture(image: boolean, expectedTabId?: number) {
  if (capturing) return;
  capturing = true;
  for (const id of ["selection", "figure"])
    $<HTMLButtonElement>(id).disabled = true;
  try {
    await capture(image, expectedTabId);
  } catch (error) {
    status(error instanceof Error ? error.message : String(error));
  } finally {
    capturing = false;
    for (const id of ["selection", "figure"])
      $<HTMLButtonElement>(id).disabled = false;
  }
}
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (
    sender.id === chrome.runtime.id &&
    msg?.type === "toolbar-invoked" &&
    pending &&
    pending.tabId === msg.tabId &&
    pending.windowId === msg.windowId
  )
    void runCapture(pending.image, pending.tabId);
});
$("selection").onclick = () => runCapture(false);
$("figure").onclick = () => runCapture(true);
function act(id: string, fn: () => Promise<void>) {
  $(id).onclick = async () => {
    const button = $<HTMLButtonElement>(id);
    button.disabled = true;
    try {
      await fn();
    } catch (e) {
      tell(e instanceof Error ? e.message : String(e));
    } finally {
      button.disabled = false;
    }
  };
}
const openDesk = async (path = "") => {
  await chrome.tabs.create({
    url: chrome.runtime.getURL("index.html" + (path ? "#" + path : "")),
  });
};
act("open", () => openDesk());
act("setupProfile", () => openDesk());
const rangeKey = (windowId: number) => "clip-" + windowId;
async function collectSelection() {
  const win = await chrome.windows.getCurrent();
  if (win.id === undefined) return;
  const key = rangeKey(win.id);
  const clip = (await chrome.storage.session.get(key))[key] as
    { text: string; title: string; url: string } | undefined;
  if (!clip) return;
  $("quote").value = clip.text;
  $("title").value = clip.title;
  url = clip.url;
  timeMs = undefined;
  pic = undefined;
  $("crop").hidden = true;
  $("location").value = "Selected passage";
  await chrome.storage.session.remove(key);
  status("Selected passage ready.");
}
chrome.runtime.onMessage.addListener((m) => {
  if (m?.type === "context-selection")
    void collectSelection().catch((e) => tell(String(e)));
});
async function reload() {
  await load();
  if (owner) await collectSelection();
}
window.addEventListener("focus", () => {
  void reload().catch((e) => tell(String(e)));
});
window.addEventListener("storage", () => {
  void reload().catch((e) => tell(String(e)));
});
async function checkOwner() {
  if (
    !owner ||
    (await ownerId()) !== owner ||
    !(await read(profileKey(owner)))
  ) {
    await load();
    throw Error("Open your study desk and finish your profile first.");
  }
}
$<HTMLFormElement>("pinForm").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.submitter as HTMLButtonElement;
  button.disabled = true;
  try {
    await checkOwner();
    const text = $("quote").value.trim();
    if (!pic && !text)
      throw Error("Highlight a passage, crop a figure, or paste a few words.");
    const page: Page = {
      title: $("title").value.trim() || "Web note",
      text,
      origin: url,
    };
    if (pic) {
      const [x, y, w, h] = selected(),
        c = document.createElement("canvas");
      const scale = Math.min(1, 1500 / Math.max(pic.width * w, pic.height * h));
      c.width = Math.max(1, Math.round(pic.width * w * scale));
      c.height = Math.max(1, Math.round(pic.height * h * scale));
      c.getContext("2d")!.drawImage(
        pic,
        pic.width * x,
        pic.height * y,
        pic.width * w,
        pic.height * h,
        0,
        0,
        c.width,
        c.height,
      );
      page.image = c.toDataURL("image/png");
    }
    if (timeMs !== undefined)
      page.title += " · " + Math.floor(timeMs / 1000) + " s";
    const note = $("clipNote").value.trim(),
      extras: Page[] = note ? [{ title: "Clipping note", text: note }] : [];
    for (const f of Array.from($("clipImages").files || []))
      extras.push({ title: f.name, text: "", image: await imageURL(f) });
    const id = $("target").value || uid();
    const title = $("name").value.trim() || "Web clippings";
    let index = 0;
    await updateRecord<Volume>(bookKey(owner, id), (old) => {
      const b = old || { id, title, pages: [], count: 0 };
      index = b.pages.length;
      page.extraPages = extras.map((_, i) => index + i + 1);
      return {
        ...b,
        pages: [...b.pages, page, ...extras],
        count: index + 1 + extras.length,
      };
    });
    last = { id, page: index };
    margin = undefined;
    $("marginChat").hidden = true;
    forgetRequest();
    pic = undefined;
    url = "";
    timeMs = undefined;
    $("title").value = "";
    $("quote").value = "";
    $("clipImages").value = "";
    $("clipNote").value = "";
    $("crop").hidden = true;
    await load();
    $("target").value = id;
    $("newLabel").hidden = true;
    $("savedActions").hidden = false;
    tell(
      "Saved to " +
        $<HTMLSelectElement>("target").selectedOptions?.[0]?.textContent +
        ".",
    );
    const next = $("after").value;
    if (next === "beside") await openMargin();
    else if (next) await openDesk("setup/" + next + "/" + id + "/" + index);
  } catch (err) {
    tell(err instanceof Error ? err.message : String(err));
  } finally {
    button.disabled = false;
  }
};
act("readLast", async () => {
  await checkOwner();
  if (last) await openDesk("setup/read/" + last.id + "/" + last.page);
});
act("export", async () => {
  await checkOwner();
  const b = await read<Volume>(bookKey(owner, $("target").value));
  if (!b) throw Error("Choose a clipping notebook to export.");
  const sources = b.pages.map((p, i) => {
    const s = source(
      p.title,
      p.text,
      p.title,
      "Page " + (i + 1),
      p.image ? "image" : "text",
      p.origin || "",
    );
    if (p.image?.startsWith("data:")) {
      s.asset = p.image.split(",")[1];
      s.mime = p.image.slice(5, p.image.indexOf(";"));
    }
    return s;
  });
  const data = await pack(blank(b.title, "Study my clippings", sources), true);
  const a = document.createElement("a"),
    link = URL.createObjectURL(
      new Blob([new Uint8Array(data)], { type: "application/zip" }),
    );
  a.href = link;
  a.download = b.title + ".termleaf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(link), 30000);
  tell("Open this .termleaf file with Import a book in the app.");
});
void reload().catch((e) => tell(String(e)));

act("askHere", openMargin);
act("continueChat", async () => {
  await checkOwner();
  if (margin) {
    if (!margin.rev) await saveLesson(owner, margin);
    await openDesk("session/" + margin.id);
  }
});
$<HTMLFormElement>("marginForm").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.submitter as HTMLButtonElement;
  button.disabled = true;
  try {
    await checkOwner();
    if (!margin || !profile) return;
    const s = margin,
      id = owner,
      identity = profile;
    const b = await read<Volume>(bookKey(id, s.books[0])),
      p = b?.pages[s.page];
    if (!b || !p) return;
    const q = $("marginQuestion").value.trim();
    if (!q) return;
    s.turns.push({ who: "you", text: q });
    await saveLesson(id, s);
    $("marginTurns").innerHTML = turnsView(s);
    $("marginQuestion").value = "";
    tell("Preparing a reply…");
    const reply = await coach(s, identity, q, {
      label: b.title + " · " + p.title,
      text: p.text,
      image: p.image,
    });
    s.turns.push(reply);
    await saveLesson(id, s);
    if ((await ownerId()) === id && s === margin) {
      $("marginTurns").innerHTML = turnsView(s);
      tell("Saved on your study desk.");
    }
  } catch (err) {
    tell(err instanceof Error ? err.message : String(err));
  } finally {
    button.disabled = false;
  }
};
