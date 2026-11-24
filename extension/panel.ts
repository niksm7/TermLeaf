import { blank, source, liveSources, type Book } from "../src/model";
import { read, put, changed, base64 } from "../src/storage";
import { pack, unpack } from "../src/pack";
import { esc } from "../src/ui";
const $ = <T extends HTMLElement = HTMLInputElement>(n: string) =>
  document.getElementById(n) as T;
type State = { books: Book[]; active: string; started: boolean };
let stash: State = { books: [], active: "", started: true },
  url = "",
  context = "",
  timeMs: number | undefined,
  pic: HTMLImageElement | undefined;
const tell = (s: string) => ($("message").textContent = s);
function reflect() {
  const book = stash.books.find((b) => b.id === $("target").value);
  $("newLabel").hidden = !!book;
  $("name").required = !book;
  $("prompt").value = book?.question || $("prompt").value;
  $("pinned").innerHTML = book
    ? "<h3>" +
      esc(book.title) +
      "</h3>" +
      liveSources(book)
        .map((s) => "<p>" + esc(s.title) + " · " + esc(s.locator) + "</p>")
        .join("")
    : "<p>Select your first source to start a notebook.</p>";
}
async function load() {
  stash = (await read<State>("state")) || stash;
  $("target").innerHTML =
    '<option value="">New notebook</option>' +
    stash.books
      .map(
        (b) =>
          '<option value="' + esc(b.id) + '">' + esc(b.title) + "</option>",
      )
      .join("");
  $("target").value = stash.active;
  reflect();
}
$("target").onchange = reflect;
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
async function capture(image: boolean) {
  pic = undefined;
  $("crop").hidden = true;
  url = "";
  context = "";
  timeMs = undefined;
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });
  if (!tab?.id)
    throw Error("Open the course page and click the Termleaf toolbar icon.");
  const [r] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const sel = getSelection();
      const v = document.querySelector("video");
      return {
        title: document.title,
        url: location.origin + location.pathname,
        text: sel?.toString().trim().slice(0, 30000) || "",
        context:
          sel?.anchorNode?.parentElement?.textContent?.slice(0, 600) || "",
        time: v?.paused ? Math.round(v.currentTime * 1000) : undefined,
      };
    },
  });
  if (!r.result) throw Error("Paste this source manually.");
  const val = r.result;
  url = val.url;
  context = val.context;
  timeMs = val.time;
  $("title").value = val.title;
  $("quote").value = val.text;
  $("location").value =
    val.time != null
      ? "Paused video · " + Math.floor(val.time / 1000) + " s"
      : image
        ? "Figure region"
        : "Selected passage";
  if (image) {
    const data = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: "png",
    });
    pic = new Image();
    pic.src = data;
    await pic.decode();
    $("crop").hidden = false;
    draw();
    tell("Adjust the crop and add a description.");
  } else
    tell(
      val.text
        ? "Review the selected words, then save your pin."
        : "Select text in the page, or paste a passage below.",
    );
}
function act(id: string, fn: () => Promise<void>) {
  $(id).onclick = async () => {
    const button = $<HTMLButtonElement>(id);
    button.disabled = true;
    try {
      await fn();
    } catch (e) {
      tell(
        "Could not finish. " +
          (e instanceof Error ? e.message : String(e)) +
          " Paste a passage if this page restricts capture.",
      );
    } finally {
      button.disabled = false;
    }
  };
}
act("selection", () => capture(false));
act("figure", () => capture(true));
act("open", async () => {
  await chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});
$<HTMLFormElement>("pinForm").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.submitter as HTMLButtonElement;
  button.disabled = true;
  try {
    const s = source(
      $("title").value.trim(),
      $("quote").value.trim(),
      $("title").value.trim(),
      $("location").value.trim(),
      pic ? "image" : "text",
      url,
    );
    if (!s.text) throw Error("Add the text or a figure description.");
    s.context = context;
    s.timeMs = timeMs;
    s.descriptionBy = "Learner";
    if (pic) {
      const [x, y, w, h] = selected();
      s.box = [x, y, w, h];
      const crop = document.createElement("canvas");
      crop.width = Math.min(1500, Math.max(1, Math.round(pic.width * w)));
      crop.height = Math.max(
        1,
        Math.round((crop.width * pic.height * h) / (pic.width * w)),
      );
      crop
        .getContext("2d")!
        .drawImage(
          pic,
          pic.width * x,
          pic.height * y,
          pic.width * w,
          pic.height * h,
          0,
          0,
          crop.width,
          crop.height,
        );
      s.asset = crop.toDataURL("image/png").split(",")[1];
      s.mime = "image/png";
    }
    const target = $("target").value;
    stash = (await read<State>("state")) || stash;
    let book = stash.books.find((b) => b.id === target);
    if (!book) {
      book = blank($("name").value.trim(), $("prompt").value.trim(), [s]);
      stash.books.push(book);
    } else {
      book.sources.push(s);
      book.focus = s.id;
      book.question = $("prompt").value.trim();
    }
    changed(book);
    stash.active = book.id;
    await put("state", stash);
    pic = undefined;
    canvas.width = 1;
    canvas.height = 1;
    $("crop").hidden = true;
    $("quote").value = "";
    $("title").value = "";
    url = "";
    context = "";
    timeMs = undefined;
    await load();
    tell("Pin saved. Open another course tab to link more evidence.");
  } catch (err) {
    tell(String(err));
  } finally {
    button.disabled = false;
  }
};
act("export", async () => {
  const book = stash.books.find((v) => v.id === $("target").value);
  if (!book) throw Error("Save a pin first.");
  const data = await pack(book, true);
  await unpack(data);
  const a = document.createElement("a");
  const link = URL.createObjectURL(
    new Blob([new Uint8Array(data)], { type: "application/zip" }),
  );
  a.href = link;
  a.download = "Termleaf-notebook.termleaf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(link), 30000);
  tell("Verified " + data.length + " bytes. Open the copy on your phone.");
});
load().catch((e) => tell(String(e)));
