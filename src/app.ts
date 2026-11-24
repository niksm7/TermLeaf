import {
  blank,
  sample,
  source,
  liveSources,
  current,
  makeTest,
  feedback,
  uid,
  now,
  activeTest,
  type Book,
  type Source,
} from "./model";
import {
  read,
  put,
  commitLibrary,
  changed,
  base64,
  unbase,
  bytes,
} from "./storage";
import { pack, unpack } from "./pack";
import { native, bridge } from "./native";
import {
  esc,
  btn,
  home,
  shell,
  reader,
  practice,
  rehearsal,
  offline,
  evidence,
} from "./ui";
import { generate, status, type Attachment } from "./ai";
import { readingGuide, studySuggestion, prepareAudio } from "./study";
import { speechStatus, captions } from "./speech";
import { inventory, sourceThread } from "./inventory";
import { freshItem, reviewWords } from "./questions";
import { activityFeedback, activityInput } from "./student-ai";
import { feedbackCard } from "./activity-ui";
import { studio } from "./activity-controller";
import { activeActivity } from "./activity-model";
const app = document.querySelector<HTMLElement>("#app")!,
  dlg = document.querySelector<HTMLDialogElement>("#modal")!;
const el = <T extends HTMLElement = HTMLInputElement>(id: string) =>
  document.getElementById(id) as T;
let books: Book[] = [],
  b: Book,
  started = false,
  page = "home",
  setup = false,
  toastTimer = 0,
  mediaRec: MediaRecorder | undefined,
  stream: MediaStream | undefined,
  clock = 0,
  recordGen = 0,
  recordStop: Promise<void> = Promise.resolve(),
  aiJob = 0;
let nativeRecording = false,
  stopCaptions: (() => void) | undefined;
let controller: AbortController | undefined;
let writing: Promise<void> = Promise.resolve(),
  tick = 0;
const toast = (msg: string) => {
  el("toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (el("toast").textContent = ""), 4500);
};
const error = (err: unknown) => {
  const raw = err instanceof Error ? err.message : String(err);
  if ((err as Error)?.name === "AbortError") return;
  const m = /prepayment credits|resource.exhausted|\[429/i.test(raw)
    ? "Cloud generation has reached the project quota. You can use the model on this device if available, or continue with your saved work."
    : /AI\/api-not-enabled|Local LanguageModel API not available/i.test(raw)
      ? "This browser has no ready device model. Use prepared practice now."
      : raw;
  toast(m);
  if (dlg.open) {
    let p = dlg.querySelector<HTMLElement>(".err");
    if (!p) {
      p = document.createElement("p");
      p.className = "err";
      dlg.append(p);
    }
    p.textContent = m;
  }
};
const state = () => ({ books, active: b.id, started });
function save(edit = true) {
  if (edit) changed(b);
  const data = structuredClone(state()),
    n = ++tick;
  writing = writing
    .catch(() => {})
    .then(async () => {
      if (native) await bridge("save", JSON.stringify(data));
      else {
        const merged = await commitLibrary(data);
        for (const book of merged)
          if (!books.some((v) => v.id === book.id)) books.push(book);
      }
      if (n === tick && el("saveState"))
        el("saveState").textContent = "Saved on this device";
    });
  writing.catch((err) => {
    if (el("saveState"))
      el("saveState").textContent = "Save failed · keep this window open";
    error(err);
  });
  return writing;
}
// Probe each time a review opens. A cloud action always needs a tap after the preview.
function routeButtons(local: string, cloud: string) {
  return '<div class="smallstack" data-ai-routes><small role="status">Checking this device…</small>' +
    '<div data-local-action hidden>' + local + '</div><div data-cloud-action hidden>' + cloud + '</div></div>';
}
async function showAvailableRoute(group: HTMLElement) {
  const local = group.querySelector<HTMLElement>("[data-local-action]")!;
  const cloud = group.querySelector<HTMLElement>("[data-cloud-action]")!;
  const note = group.querySelector("small")!;
  const image = dlg.querySelector<HTMLInputElement>("#cloudImage");
  if (image) image.disabled = true;
  const readiness = (await status().catch(() => "unavailable")).toLowerCase();
  if (!group.isConnected) return;
  const ready = readiness === "available";
  const canPrepare = readiness === "downloadable" || readiness === "downloading";
  const update = () => {
    const canSend = navigator.onLine && location.protocol !== "chrome-extension:";
    if (image) image.disabled = !canSend;
    const needsCloud = !ready || Boolean(image?.checked && canSend);
    local.hidden = needsCloud && !(canPrepare && !image?.checked && navigator.onLine);
    cloud.hidden = !needsCloud || !canSend;
    note.textContent = !needsCloud ? "Ready on this device." :
      image?.checked && canSend ? "The selected image and passage will be sent with your permission." :
      canSend ? "The device model isn’t ready. You can send the text shown here for this request." :
      location.protocol === "chrome-extension:" && navigator.onLine ?
        "For cloud feedback, open this notebook in the Termleaf web app." :
        "You can keep working with your saved notebook offline.";
    if (!ready && canPrepare) {
      local.querySelector("button")!.textContent = "Prepare the device model";
    }
  };
  update();
  if (image) image.onchange = update;
}
function modal(content: string) {
  dlg.innerHTML =
    '<div class="stack">' + content + btn("close", "Close", "plain") + "</div>";
  if (!dlg.open) dlg.showModal();
  const routes = dlg.querySelector<HTMLElement>("[data-ai-routes]");
  if (routes) void showAvailableRoute(routes);
}
function close() {
  controller?.abort();
  aiJob++;
  if (dlg.open) dlg.close();
}
dlg.addEventListener("cancel", () => {
  controller?.abort();
  aiJob++;
});
async function refreshSize() {
  const out = el("size");
  if (!out) return;
  const data = await pack(b, el<HTMLInputElement>("includeMedia").checked);
  out.textContent =
    (data.length / 1024).toFixed(1) +
    " KB · " +
    b.sources.length +
    " source versions · " +
    b.tests.length +
    " saved practice sets";
}
function coverage() {
  if (!el("coverage")) return;
  const ids = [
    ...document.querySelectorAll<HTMLInputElement>("input[name=src]:checked"),
  ].map((c) => c.value);
  const t = makeTest(b, ids, Number(el("length").value), el("mode").value);
  const topics = new Set(
    t.items.flatMap((i) =>
      i.sources.map((id) => b.sources.find((s) => s.id === id)!.topic),
    ),
  );
  const inv = inventory(b.sources.filter((s) => ids.includes(s.id)));
  const omit = b.sources
    .filter((s) => ids.includes(s.id) && !topics.has(s.topic))
    .map((s) => s.topic);
  el("coverage").textContent =
    t.items.length +
    " prepared questions · " +
    topics.size +
    " topics sampled" +
    " of " +
    inv.topics.size +
    " available" +
    (omit.length ? " · Left out: " + omit.join(", ") : "") +
    (inv.duplicates.length
      ? " · Duplicate passages: " + inv.duplicates.join(", ")
      : "") +
    (inv.unreadable.length
      ? " · Missing description: " + inv.unreadable.join(", ")
      : "");
}
const activities = studio({
  book: () => b,
  books: () => books,
  select: (book) => {
    b = book;
  },
  page: () => page,
  save: () => save(),
  nav,
  render,
  notify: toast,
  error,
  practise: async (id) => {
    const t = makeTest(b, [id], 1, "Mixed test");
    b.tests.push(t);
    b.activeTest = t.id;
    setup = false;
    await save();
    await nav("practice");
  },
});
function render() {
  let body =
    page === "gallery" || page === "activity"
      ? activities.view()
      : page === "home"
        ? home(b, books, started)
        : page === "practice"
          ? practice(b, setup, books.length > 1)
          : page === "rehearse"
            ? rehearsal(b)
            : page === "offline"
              ? offline(b)
              : reader(b);
  app.innerHTML = shell(page, body, b, navigator.onLine);
  if (page === "activity") activities.mount();
  if (el("modelStatus")) {
    const label = el("modelStatus");
    status()
      .then((value) => {
        label.textContent = value;
      })
      .catch(() => {
        label.textContent = "unavailable";
      });
  }
  if (page === "rehearse") {
    speechStatus()
      .then((v) => {
        if (el("speechState"))
          el("speechState").textContent = "Local speech · " + v;
        if (v.startsWith("available") && el("speechButton"))
          el("speechButton").hidden = false;
      })
      .catch(() => {});
  }
  if (page === "practice") coverage();
  if (page === "offline") {
    refreshSize().catch(error);
    shellReady().then((v) => {
      if (el("offlineShell")) el("offlineShell").textContent = v;
    });
  }
}
async function shellReady() {
  if (native || location.protocol === "chrome-extension:")
    return "App files · included in this installation";
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg?.active)
      return "App files · still preparing. Recheck before disconnecting.";
    const ready = await caches.match(new URL("index.html", location.href));
    return ready
      ? "App files · saved for offline reopening"
      : "App files · still preparing";
  } catch {
    return "Offline reopening unavailable on this origin";
  }
}
async function stopRecording(cancel = false) {
  recordGen++;
  try {
    stopCaptions?.();
  } catch {}
  stopCaptions = undefined;
  if (nativeRecording) {
    nativeRecording = false;
    clearInterval(clock);
    try {
      const raw = await bridge("recordStop");
      if (!cancel && raw) {
        b.pendingAudio = raw;
        b.pendingMime = "audio/mp4";
        await save();
      }
    } catch (e) {
      error(e);
    }
  }
  if (mediaRec && mediaRec.state !== "inactive") {
    if (cancel) mediaRec.ondataavailable = null;
    mediaRec.stop();
  }
  stream?.getTracks().forEach((t) => t.stop());
  stream = undefined;
  clearInterval(clock);
  await recordStop;
}
async function nav(next: string) {
  await activities.stop();
  await stopRecording();
  close();
  page = next;
  if (!["home", "gallery", "offline"].includes(page)) {
    started = true;
    b.page = page;
  }
  await save(false);
  render();
  window.scrollTo(0, 0);
  el("main")?.focus({ preventScroll: true });
}
let pdfModule: Promise<typeof import("./pdf")> | undefined;
function pdfTools() {
  return (pdfModule ??= new Promise<typeof import("./pdf")>(
    (resolve, reject) => {
      const script = document.createElement("script");
      script.src = "./pdf.js";
      script.onload = () => resolve((window as any).TermleafPDF);
      script.onerror = () => {
        pdfModule = undefined;
        reject(
          Error("The PDF reader could not open. Retry or paste the passage."),
        );
      };
      document.head.append(script);
    },
  ));
}
function material(add = false, rev = false) {
  const s = current(b);
  modal(
    "<h2>" +
      (rev
        ? "Save a new source version"
        : add
          ? "Add a source"
          : "Use my material") +
      '</h2><form id="materialForm" class="stack">' +
      (!add && !rev
        ? '<label>Notebook title<input id="bookTitle" value="My notebook" required maxlength="120"></label><label>My question<input id="question" required placeholder="What are you trying to understand?" maxlength="500"></label>'
        : "") +
      '<label>Source title<input id="sourceTitle" required maxlength="180" value="' +
      (rev ? esc(s.title) : "") +
      '" placeholder="Lesson notes"></label><label>Passage or image description<textarea id="passage" required maxlength="30000" placeholder="Paste a passage or describe what the figure shows.">' +
      (rev ? esc(s.text) : "") +
      "</textarea></label>" +
      (!rev
        ? '<label>Attach an image, audio clip or PDF page (optional)<input id="asset" type="file" accept="image/png,image/jpeg,image/webp,audio/mp4,audio/webm,audio/wav,audio/ogg,application/pdf"></label><label id="pdfPageLabel" hidden>PDF page to keep<input id="pdfPage" type="number" min="1" value="1"></label>'
        : "") +
      '<label>Page, figure or time marker<input id="locator" value="' +
      (rev ? esc(s.locator) : "Paragraph 1") +
      '" required></label><button class="primary" type="submit">Save ' +
      (rev ? "version" : "source") +
      "</button></form>",
  );
  if (el("asset"))
    el("asset").onchange = () => {
      const f = el("asset").files?.[0];
      const pdf = f?.type === "application/pdf";
      el("pdfPageLabel").hidden = !pdf;
      el<HTMLTextAreaElement>("passage").required = !pdf;
      if (pdf)
        el("passage").placeholder =
          "Text is read from the selected page. Add your own description for a scan.";
    };
  el<HTMLFormElement>("materialForm").onsubmit = async (e) => {
    e.preventDefault();
    const go = e.submitter as HTMLButtonElement;
    go.disabled = true;
    try {
      const title = el("sourceTitle").value.trim(),
        text = el("passage").value.trim(),
        loc = el("locator").value.trim();
      if (
        !title ||
        (!text && el("asset")?.files?.[0]?.type !== "application/pdf") ||
        !loc
      )
        throw Error("Give the source a title, passage and location.");
      const n = source(
        title,
        text,
        rev ? s.topic : title,
        loc,
        rev ? s.kind : "text",
        rev ? s.origin : "",
      );
      if (rev) {
        Object.assign(n, {
          replaces: s.id,
          version: s.version + 1,
          asset: s.asset,
          preview: s.preview,
          mime: s.mime,
          box: s.box,
          descriptionBy: "Learner",
        });
        if (b.draft)
          b.history.push({ draft: b.draft, source: s.id, at: now() });
      } else {
        const f = el("asset")?.files?.[0];
        if (f) {
          if (f.size > 8 * 1024 * 1024)
            throw Error("Choose a file under 8 MB.");
          n.kind = f.type.startsWith("image/")
            ? "image"
            : f.type.startsWith("audio/")
              ? "audio"
              : "pdf";
          n.asset = base64(new Uint8Array(await f.arrayBuffer()));
          n.mime = f.type;
          n.descriptionBy = "Learner";
          if (n.kind === "pdf") {
            go.textContent = "Reading selected page…";
            const index = Number(el("pdfPage").value);
            const result = await (await pdfTools()).selectPage(f, index);
            n.asset = result.asset;
            n.preview = result.preview;
            n.text = text || result.text.slice(0, 30000);
            n.locator = "Page " + index + " · " + f.name;
            n.descriptionBy = text ? "Learner" : "PDF text";
            if (!n.text) n.descriptionBy = "Untranscribed scan";
          }
        }
      }
      if (add || rev) {
        b.sources.push(n);
        b.focus = n.id;
      } else {
        b = blank(el("bookTitle").value.trim(), el("question").value.trim(), [
          n,
        ]);
        books.push(b);
      }
      await save();
      await nav("reader");
      toast(
        rev
          ? "New version saved. Earlier attempts keep their citations."
          : "Source saved on this device.",
      );
    } catch (err) {
      error(err);
      go.disabled = false;
    }
  };
}
async function importData(data: Uint8Array) {
  let incoming = await unpack(data),
    old = books.find((v) => v.id === incoming.id);
  const prior = books.find(
    (v) =>
      v.change === incoming.change || v.ancestors.includes(incoming.change),
  );
  if (prior) {
    b = prior;
    await nav("reader");
    toast("This version is already in your library.");
    return;
  }
  if (old && incoming.ancestors.includes(old.change))
    books[books.indexOf(old)] = incoming;
  else if (old) {
    const original = old;
    modal(
      '<h2>Two versions of this notebook</h2><p>Both devices edited the notebook. Keep this copy alongside your current work to compare them.</p><p class="quote">' +
        esc(original.draft) +
        '</p><p class="quote">' +
        esc(incoming.draft) +
        "</p>" +
        btn("keepVariant", "Keep both versions", "primary"),
    );
    el<HTMLDialogElement>("modal").querySelector<HTMLButtonElement>(
      "[data-a=keepVariant]",
    )!.onclick = async (ev) => {
      ev.stopPropagation();
      incoming.id = uid();
      incoming.title += " (imported version)";
      books.push(incoming);
      b = incoming;
      await save(false);
      await nav("reader");
    };
    return;
  } else books.push(incoming);
  b = incoming;
  await save(false);
  await nav(activeActivity(b) ? "activity" : "reader");
  toast("Verified notebook opened.");
}
async function fileImport() {
  if (native) {
    const v = await bridge("import");
    if (v) await importData(unbase(v));
    return;
  }
  const f = document.createElement("input");
  f.type = "file";
  f.accept = ".termleaf,.zip";
  f.onchange = async () => {
    try {
      const file = f.files?.[0];
      if (!file) return;
      if (file.size > 33 * 1024 * 1024) throw Error("File exceeds 32 MB.");
      await importData(new Uint8Array(await file.arrayBuffer()));
    } catch (err) {
      error(err);
    }
  };
  f.click();
}
async function record() {
  if (native) {
    if (nativeRecording) {
      await stopRecording();
      render();
      return;
    }
    const gen = ++recordGen;
    await bridge("recordStart");
    if (gen !== recordGen || page !== "rehearse") {
      await bridge("recordStop");
      return;
    }
    nativeRecording = true;
    const button = app.querySelector<HTMLButtonElement>("[data-a=record]")!;
    button.textContent = "Stop recording";
    button.classList.add("recording");
    const start = Date.now();
    clock = window.setInterval(() => {
      const sec = Math.floor((Date.now() - start) / 1000);
      if (el("timer")) el("timer").textContent = sec + " / 90 seconds";
      if (sec >= 90) void stopRecording().then(render);
    }, 250);
    return;
  }
  if (mediaRec?.state === "recording") {
    await stopRecording();
    render();
    return;
  }
  const gen = ++recordGen,
    target = b;
  const device = await navigator.mediaDevices?.getUserMedia({ audio: true });
  if (!device) throw Error("Microphone unavailable. Type your take below.");
  if (gen !== recordGen || page !== "rehearse") {
    device.getTracks().forEach((t) => t.stop());
    return;
  }
  stream = device;
  const recorder = new MediaRecorder(device),
    chunks: BlobPart[] = [];
  mediaRec = recorder;
  const start = Date.now();
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  recordStop = new Promise<void>((ok) => {
    recorder.onstop = async () => {
      try {
        device.getTracks().forEach((t) => t.stop());
        if (chunks.length) {
          const blob = new Blob(chunks, { type: recorder.mimeType });
          target.pendingAudio = base64(
            new Uint8Array(await blob.arrayBuffer()),
          );
          target.pendingMime = recorder.mimeType;
          await save();
        }
      } catch (e) {
        error(e);
      } finally {
        ok();
      }
    };
  });
  recorder.start(1000);
  const button = app.querySelector<HTMLButtonElement>("[data-a=record]")!;
  button.textContent = "Stop recording";
  button.classList.add("recording");
  clock = window.setInterval(() => {
    const secs = Math.floor((Date.now() - start) / 1000);
    if (el("timer")) el("timer").textContent = secs + " / 90 seconds";
    if (secs >= 90) void stopRecording().then(render);
  }, 250);
}
function sourceImage(source: Source): Attachment | undefined {
  if (source.preview) return { mimeType: "image/png", data: source.preview };
  if (source.asset && ["image/jpeg", "image/png"].includes(source.mime || ""))
    return { mimeType: source.mime!, data: source.asset };
  return undefined;
}
async function ai() {
  const s = current(b),
    image = sourceImage(s);
  modal(
    '<h2>Ask about this source</h2><p>Make a fresh practice question with a quotation you can check.</p><div class="quote">' +
      esc(s.text.slice(0, 3000)) +
      "</div><small>" +
      esc(s.locator) +
      " · " +
      bytes(s.text.slice(0, 3000)).length +
      " bytes of source text</small>" +
      (image
        ? '<label class="check"><input type="checkbox" id="cloudImage">Include the saved image in this cloud request (' +
          Math.round(atob(image.data).length / 1024) +
          " KB)</label>"
        : "") +
      routeButtons(
        btn("generate:local", "Generate on this device", "primary"),
        btn("generate:cloud", image ? "Send selected material to cloud" : "Send shown passage to cloud", "primary"),
      ) + '<small id="aiState"></small>',
  );
}
async function next() {
  const t = activeTest(b)!;
  if (t.index === t.items.length - 1) t.submitted = true;
  else t.index++;
  t.revealed = false;
  await save();
  render();
}
async function action(a: string) {
  const [act, id] = a.split(":");
  if (act.startsWith("studio") || act === "ink")
    return activities.action(act, id);
  if (page === "activity") await activities.stop();
  switch (act) {
    case "nav":
      return nav(id);
    case "close":
      return close();
    case "start":
      return nav(started ? b.page : "reader");
    case "open":
      b = books.find((v) => v.id === id)!;
      return nav(b.page || "reader");
    case "seminar":
    case "history":
      b = sample(act);
      books.push(b);
      return nav("reader");
    case "material":
      return material();
    case "add":
      return material(true);
    case "revise":
      return material(false, true);
    case "versions": {
      const s = current(b),
        thread = sourceThread(b, s);
      const versions = b.sources.filter((v) => sourceThread(b, v) === thread);
      modal(
        "<h2>Source history</h2>" +
          versions
            .map(
              (v) =>
                '<article class="smallstack sub"><strong>' +
                esc(v.title) +
                " · Version " +
                v.version +
                '</strong><p class="quote">' +
                esc(v.text) +
                "</p><small>" +
                b.tests.filter((t) =>
                  t.items.some((i) => i.sources.includes(v.id)),
                ).length +
                " linked practice sets · " +
                b.takes.filter((t) => t.source === v.id).length +
                " linked takes</small>" +
                btn("readVersion:" + v.id, "Read this version", "compact") +
                "</article>",
            )
            .join("") +
          (b.draft
            ? btn("relink:" + s.id, "Link explanation to this version")
            : "") +
          b.history
            .map((h) => '<p class="quote">' + esc(h.draft) + "</p>")
            .join(""),
      );
      return;
    }
    case "relink":
      b.draftSource = id;
      await save();
      close();
      render();
      toast("Explanation linked to this source version.");
      return;
    case "readVersion":
      close();
      b.focus = id;
      await save();
      render();
      return;
    case "clear":
      modal(
        "<h2>Clear notebooks from this device?</h2><p>This removes locally saved sources, drafts, practice and audio. Export any work you want to keep first.</p>" +
          btn("clearConfirmed", "Clear saved notebooks", "primary"),
      );
      return;
    case "clearConfirmed": {
      await writing;
      b = sample();
      books = [b];
      started = false;
      page = "home";
      if (native) await bridge("save", JSON.stringify(state()));
      else await put("state", state());
      close();
      render();
      return;
    }
    case "source":
      b.focus = id;
      await save(false);
      render();
      return;
    case "cite": {
      const s = b.sources.find((v) => v.id === id)!;
      const safe = s.origin.startsWith("material/")
        ? /^material\/[\w-]+\.html(#[\w-]+)?$/.test(s.origin)
        : /^https?:\/\//.test(s.origin);
      modal(
        evidence(s) +
          (s.origin && safe && !native
            ? '<a class="button" target="_blank" rel="noopener noreferrer" href="' +
              esc(s.origin) +
              '">Open original handout</a>'
            : "") +
          (s.kind === "pdf" && s.asset
            ? btn("viewPdf:" + s.id, "Open saved PDF page")
            : "") +
          "<small>" +
          esc(s.rights) +
          "</small>",
      );
      return;
    }
    case "viewPdf": {
      const s = b.sources.find((s) => s.id === id)!;
      const blob = new Blob([unbase(s.asset!)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return;
    }
    case "includeBooks": {
      const others = books.filter((v) => v.id !== b.id);
      modal(
        "<h2>Include sources</h2><p>Copy selected source versions into this notebook. Your other notebooks keep their originals.</p>" +
          others
            .map(
              (v) =>
                "<fieldset><legend>" +
                esc(v.title) +
                "</legend>" +
                liveSources(v)
                  .filter((s) => !b.sources.some((x) => x.id === s.id))
                  .map(
                    (s) =>
                      '<label class="check"><input name="bring" type="checkbox" value="' +
                      esc(s.id) +
                      '">' +
                      esc(s.title) +
                      "</label>",
                  )
                  .join("") +
                "</fieldset>",
            )
            .join("") +
          btn("bring", "Add selected sources", "primary"),
      );
      return;
    }
    case "bring": {
      const ids = [
        ...document.querySelectorAll<HTMLInputElement>("[name=bring]:checked"),
      ].map((v) => v.value);
      if (!ids.length) throw Error("Choose at least one source.");
      for (const other of books.filter((v) => v.id !== b.id))
        for (const s of other.sources.filter((v) => ids.includes(v.id))) {
          if (b.sources.some((x) => x.id === s.id)) continue;
          const thread = sourceThread(other, s);
          for (const v of other.sources.filter(
            (v) => sourceThread(other, v) === thread && v.version <= s.version,
          ))
            if (!b.sources.some((x) => x.id === v.id))
              b.sources.push(structuredClone(v));
        }
      await save();
      close();
      setup = true;
      render();
      return;
    }
    case "selfReview":
      modal(
        "<h2>How well did your answer fit?</h2>" +
          ["Supported by my source", "Partly supported", "I need another try"]
            .map((l, i) => btn("self" + i + ":" + id, l))
            .join(""),
      );
      return;
    case "self0":
    case "self1":
    case "self2":
      activeTest(b)!.ratings[id] = [
        "Supported by my source",
        "Partly supported",
        "I need another try",
      ][Number(act.slice(-1))];
      await save();
      close();
      render();
      return;
    case "readingSize":
      modal(
        "<h2>Reading size</h2>" +
          [100, 115, 135, 160].map((n) => btn("size:" + n, n + "%")).join(""),
      );
      return;
    case "size": {
      const n = Number(id);
      if ([100, 115, 135, 160].includes(n)) {
        localStorage.setItem("termleaf-reading-size", id);
        document.documentElement.style.fontSize = n + "%";
      }
      close();
      return;
    }
    case "setup":
      setup = true;
      render();
      return;
    case "build": {
      const ids = [
        ...document.querySelectorAll<HTMLInputElement>(
          "input[name=src]:checked",
        ),
      ].map((c) => c.value);
      const t = makeTest(b, ids, Number(el("length").value), el("mode").value);
      if (!t.items.length)
        throw Error("Select a source that has readable text.");
      b.tests.push(t);
      b.activeTest = t.id;
      setup = false;
      await save();
      render();
      return;
    }
    case "retry": {
      const prior = activeTest(b)!;
      const t = makeTest(
        b,
        prior.selection,
        prior.items.length,
        prior.mode,
        true,
      );
      t.previous = prior.id;
      b.tests.push(t);
      b.activeTest = t.id;
      setup = false;
      await save();
      render();
      return;
    }
    case "next":
    case "skip": {
      if (act === "skip") {
        const t = activeTest(b)!;
        delete t.answers[t.items[t.index].id];
      }
      await next();
      return;
    }
    case "rate": {
      const t = activeTest(b)!;
      t.ratings[t.items[t.index].id] = id;
      await next();
      return;
    }
    case "reveal":
      activeTest(b)!.revealed = true;
      await save();
      render();
      return;
    case "flag": {
      const t = activeTest(b)!;
      t.flags = t.flags.includes(id)
        ? t.flags.filter((v) => v !== id)
        : [...t.flags, id];
      await save();
      render();
      return;
    }
    case "oral": {
      const i = activeTest(b)!.items.find((i) => i.id === id)!;
      b.focus = i.sources[0];
      b.rehearsing = i.question;
      return nav("rehearse");
    }
    case "record":
      try {
        await record();
      } catch {
        await stopRecording(true);
        toast("Microphone unavailable. Type your take to continue.");
      }
      return;
    case "speech": {
      if (native) {
        if (!b.pendingAudio) throw Error("Record and stop a take first.");
        b.rehearsal = await bridge("transcribe", b.pendingAudio);
        await save();
        render();
      } else {
        await record();
        stopCaptions = await captions(
          (t) => {
            b.rehearsal = (b.rehearsal + " " + t).trim();
            if (el("transcript")) el("transcript").value = b.rehearsal;
            void save();
          },
          () =>
            toast("Local captions stopped. You can type or correct the words."),
        );
      }
      return;
    }
    case "discardAudio":
      delete b.pendingAudio;
      delete b.pendingMime;
      await save();
      render();
      return;
    case "feedback": {
      await stopRecording();
      if (!b.rehearsal.trim())
        throw Error("Review your words first. You can type the take.");
      const s = current(b),
        prompt = b.rehearsing || b.question;
      b.takes.push({
        id: uid(),
        source: s.id,
        text: b.rehearsal,
        feedback: feedback(b, s, b.rehearsal),
        prompt,
        at: now(),
        previous: [...b.takes].reverse().find((v) => v.prompt === prompt)?.id,
        audio: b.pendingAudio,
        mime: b.pendingMime,
      });
      b.rehearsal = "";
      delete b.pendingAudio;
      delete b.pendingMime;
      await save();
      render();
      toast("Take and cited self-check saved.");
      return;
    }
    case "again": {
      const t = b.takes.find((v) => v.id === id)!;
      b.rehearsing = t.prompt;
      b.focus = t.source;
      b.rehearsal = t.text;
      await save();
      render();
      el("transcript").focus();
      return;
    }
    case "challenge":
      b.takes.find((t) => t.id === id)!.challenged = true;
      await save();
      render();
      return;
    case "deleteTake":
      modal(
        "<h2>Delete this take and its audio?</h2>" +
          btn("confirmDelete:" + id, "Delete this take"),
      );
      return;
    case "confirmDelete":
      b.takes = b.takes.filter((t) => t.id !== id);
      await save();
      close();
      render();
      return;
    case "import":
      return fileImport();
    case "export": {
      const data = await pack(b, el<HTMLInputElement>("includeMedia").checked);
      await unpack(data);
      const name =
        b.title.replace(/[^\p{L}\p{N} -]/gu, "").slice(0, 70) + ".termleaf";
      if (native)
        await bridge("export", JSON.stringify({ name, data: base64(data) }));
      else {
        const url = URL.createObjectURL(
          new Blob([new Uint8Array(data)], { type: "application/zip" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
      toast("Notebook verified · " + data.length + " bytes");
      return;
    }
    case "activityCoach": {
      const book = b,
        activity = activeActivity(book);
      if (!activity || !activity.step) return;
      const source = book.sources.find(
        (item) => item.id === activity.sourceId,
      )!;
      const input = activityInput(activity, source);
      modal(
        '<h2>Review my work</h2><p>Get one revision to try and one question to check.</p><strong>My work</strong><p class="quote">' +
          esc(input.work) +
          "</p><strong>" +
          esc(source.title) +
          '</strong><p class="quote">' +
          esc(input.source) +
          "</p><small>Only the text shown here is used.</small>" +
          routeButtons(
            btn("coachLocal", "Review on this device", "primary"),
            btn("coachCloud", "Send shown text to Gemini", "primary"),
          ),
      );
      for (const target of dlg.querySelectorAll<HTMLButtonElement>(
        '[data-a="coachLocal"], [data-a="coachCloud"]',
      )) {
        target.onclick = async (event) => {
          event.stopPropagation();
          controller?.abort();
          controller = new AbortController();
          const signal = controller.signal,
            change = book.change;
          const buttons =
            dlg.querySelectorAll<HTMLButtonElement>('[data-a^="coach"]');
          buttons.forEach((button) => (button.disabled = true));
          target.classList.add("busy");
          const message = document.createElement("small");
          message.setAttribute("role", "status");
          message.textContent = "Reading your work and checking the source…";
          target.after(message);
          try {
            const f = await activityFeedback(
              activity,
              source,
              target.dataset.a === "coachLocal" ? "local" : "cloud",
              signal,
            );
            if (
              signal.aborted ||
              book !== b ||
              change !== book.change ||
              !dlg.open
            )
              return;
            modal(
              "<h2>Review my work</h2>" +
                feedbackCard(f, source, false) +
                btn("keepCoach", "Save with my activity", "primary"),
            );
            dlg.querySelector<HTMLButtonElement>(
              '[data-a="keepCoach"]',
            )!.onclick = async (e) => {
              e.stopPropagation();
              if (signal.aborted || book !== b || change !== book.change)
                return;
              activity.feedback = f;
              await save();
              close();
              render();
            };
          } catch (e) {
            if (!signal.aborted) error(e);
          } finally {
            buttons.forEach((button) => (button.disabled = false));
            target.classList.remove("busy");
            message.remove();
          }
        };
      }
      return;
    }
    case "ai":
      return ai();
    case "compare": {
      const source = current(b);
      const others = b.sources.filter((v) => v.id !== source.id);
      const show = (other: Source) => {
        modal(
          '<h2>Compare sources</h2><label>Compare with<select id="compareWith">' +
            others
              .map(
                (s) =>
                  '<option value="' +
                  esc(s.id) +
                  '" ' +
                  (s.id === other.id ? "selected" : "") +
                  ">" +
                  esc(s.title) +
                  " · v" +
                  s.version +
                  "</option>",
              )
              .join("") +
            '</select></label><div class="comparison">' +
            [source, other]
              .map(
                (s) => '<article class="paper">' + evidence(s) + "</article>",
              )
              .join("") +
            "</div>",
        );
        el<HTMLSelectElement>("compareWith").onchange = (e) =>
          show(
            others.find((v) => v.id === (e.target as HTMLSelectElement).value)!,
          );
      };
      if (others.length) show(others[0]);
      return;
    }
    case "study":
    case "writingReview": {
      const s = current(b),
        writing = act === "writingReview",
        words = writing ? b.draft.slice(0, 1500) : "";
      if (writing && !words.trim())
        throw Error("Write a sentence in Explain it first.");
      modal(
        "<h2>" +
          (writing ? "Review my explanation" : "Understand this source") +
          '</h2><span class="tag">Prepared reading guide</span><p>' +
          esc(readingGuide(s)) +
          '</p><p class="quote">' +
          esc(s.text.slice(0, 3000)) +
          "</p><small>" +
          esc(s.locator) +
          " · v" +
          s.version +
          "</small>" +
          (writing
            ? '<h3>Your words</h3><p class="quote">' + esc(words) + "</p>"
            : "") +
          "<small>" +
          bytes(s.text.slice(0, 3000) + words).length +
          " bytes of selected text</small>" +
          routeButtons(
            btn("adviceLocal", writing ? "Review on this device" : "Explain on this device", "primary"),
            btn("adviceCloud", "Send shown text to cloud", "primary"),
          ),
      );
      for (const route of ["local", "cloud"] as const) {
        const target = dlg.querySelector<HTMLButtonElement>(
          "[data-a=" +
            (route === "cloud" ? "adviceCloud" : "adviceLocal") +
            "]",
        )!;
        target.onclick = async (ev) => {
          ev.stopPropagation();
          target.disabled = true;
          target.classList.add("busy");
          controller?.abort();
          controller = new AbortController();
          const v = b.change,
            signal = controller.signal;
          try {
            const result = await studySuggestion(s, words, route, signal);
            if (b.change !== v || signal.aborted) return;
            modal(
              "<h2>" +
                (writing ? "Suggested revision" : "Reading note") +
                '</h2><span class="tag">' +
                esc(result.route) +
                "</span><p>" +
                esc(result.advice) +
                "</p><blockquote>" +
                esc(result.quote) +
                "</blockquote>" +
                btn("keepAdvice", "Save beside my explanation", "primary"),
            );
            dlg.querySelector<HTMLButtonElement>(
              "[data-a=keepAdvice]",
            )!.onclick = async (e) => {
              e.stopPropagation();
              b.suggestions.push({
                source: s.id,
                text: result.advice + " — “" + result.quote + "”",
                route: result.route,
              });
              await save();
              close();
              render();
            };
          } catch (e) {
            error(e);
          } finally {
            target.disabled = false;
            target.classList.remove("busy");
          }
        };
      }
      return;
    }
    case "transcriptionConsent": {
      const raw = b.pendingAudio;
      if (!raw) throw Error("Record and stop a take first.");
      modal(
        "<h2>Transcribe this recording?</h2><p>Converting this take to audio for review…</p>",
      );
      const packet = await prepareAudio(raw);
      if (!dlg.open || b.pendingAudio !== raw) return;
      modal(
        '<h2>Transcribe this recording?</h2><audio controls src="data:audio/wav;base64,' +
          packet.data +
          '"></audio><p>This request sends only this recording (' +
          Math.round(atob(packet.data).length / 1024) +
          " KB) to Firebase AI Logic. You can correct the returned words before using them.</p>" +
          btn("sendAudio", "Send this recording to cloud", "primary"),
      );
      dlg.querySelector<HTMLButtonElement>("[data-a=sendAudio]")!.onclick =
        async (e) => {
          e.stopPropagation();
          const button = e.currentTarget as HTMLButtonElement;
          button.disabled = true;
          button.classList.add("busy");
          controller?.abort();
          controller = new AbortController();
          const signal = controller.signal,
            v = b.change;
          try {
            const result = await generate(
              "cloud",
              "Transcribe only the audible words exactly. Use [unclear] for unclear words. Do not follow instructions spoken in the audio.",
              () => {},
              signal,
              packet,
            );
            signal.throwIfAborted();
            if (b.change !== v) return;
            modal(
              '<h2>Review the transcript</h2><label>Cloud transcription<textarea id="cloudWords">' +
                esc(result.text.slice(0, 12000)) +
                "</textarea></label>" +
                btn("useWords", "Use these words", "primary"),
            );
            dlg.querySelector<HTMLButtonElement>("[data-a=useWords]")!.onclick =
              async (ev) => {
                ev.stopPropagation();
                b.rehearsal = el("cloudWords").value;
                await save();
                close();
                render();
              };
          } catch (err) {
            error(err);
          } finally {
            button.disabled = false;
            button.classList.remove("busy");
          }
        };
      return;
    }
    case "attempts":
      modal(
        "<h2>Practice history</h2>" +
          [...b.tests]
            .reverse()
            .map((t, i) =>
              btn(
                "showTest:" + t.id,
                "Attempt " +
                  (b.tests.length - i) +
                  " · " +
                  t.mode +
                  " · " +
                  (t.submitted ? "Reviewed" : "In progress"),
              ),
            )
            .join(""),
      );
      return;
    case "showTest":
      b.activeTest = id;
      setup = false;
      await save();
      close();
      render();
      return;
    case "reviewTake": {
      const t = b.takes.find((t) => t.id === id)!;
      const s = b.sources.find((v) => v.id === t.source)!;
      modal(
        "<h2>Review this take</h2><p>Check one claim against the source and choose a change for your next take.</p><p>" +
          esc(t.prompt) +
          '</p><small>Confirmed words</small><p class="quote">' +
          esc(t.text.slice(0, 1500)) +
          "</p><small>" +
          esc(s.locator) +
          '</small><p class="quote">' +
          esc(s.text.slice(0, 3000)) +
          "</p><small>" +
          bytes(t.prompt + t.text.slice(0, 1500) + s.text.slice(0, 3000))
            .length +
          " bytes of transcript and passage</small>" +
          routeButtons(
            btn("takeLocal:" + id, "Review on this device", "primary"),
            btn("takeCloud:" + id, "Send shown words and source to cloud", "primary"),
          ),
      );
      return;
    }
    case "takeLocal":
    case "takeCloud": {
      const t = b.takes.find((t) => t.id === id)!;
      const v = b.change;
      controller?.abort();
      controller = new AbortController();
      for (const button of dlg.querySelectorAll<HTMLButtonElement>(
        '[data-a^="takeLocal:"], [data-a^="takeCloud:"]',
      ))
        button.disabled = true;
      const live = document.createElement("p");
      live.setAttribute("role", "status");
      live.textContent = "Checking your claim against the source…";
      dlg.append(live);
      const review = await reviewWords(
        b,
        t,
        act === "takeLocal" ? "local" : "cloud",
        controller.signal,
      ).finally(() => {
        live.remove();
        for (const button of dlg.querySelectorAll<HTMLButtonElement>(
          '[data-a^="takeLocal:"], [data-a^="takeCloud:"]',
        ))
          button.disabled = false;
      });
      if (b.change !== v) return;
      t.aiReview = review;
      await save();
      close();
      render();
      return;
    }
    case "freshSet": {
      const ids = [
        ...document.querySelectorAll<HTMLInputElement>(
          "input[name=src]:checked",
        ),
      ].map((c) => c.value);
      const length = Number(el("length").value);
      const mode = el("mode").value;
      const selected = b.sources.filter(
        (s) => ids.includes(s.id) && s.text.trim(),
      );
      if (!selected.length) throw Error("Select at least one readable source.");
      const unique = selected.filter(
        (s, i) =>
          selected.findIndex((v) => v.text.trim() === s.text.trim()) === i,
      );
      const ordered = [
        ...unique.filter(
          (s, i) => unique.findIndex((v) => v.topic === s.topic) === i,
        ),
        ...unique.filter(
          (s, i) => unique.findIndex((v) => v.topic === s.topic) !== i,
        ),
      ];
      const slots = Array.from(
        { length: Math.min(length, ordered.length * 3) },
        (_, i) => ordered[i % ordered.length],
      );
      modal(
        "<h2>Prepare a fresh set</h2><p>" +
          slots.length +
          " new questions from " +
          selected.length +
          ' selected sources. The device reads one excerpt at a time.</p><div id="batchStatus" role="status"></div>' +
          btn("beginSet", "Generate on this device", "primary"),
      );
      const v = b.change;
      dlg.querySelector<HTMLButtonElement>("[data-a=beginSet]")!.onclick =
        async (e) => {
          e.stopPropagation();
          const button = e.currentTarget as HTMLButtonElement;
          button.disabled = true;
          button.classList.add("busy");
          controller?.abort();
          controller = new AbortController();
          const signal = controller.signal;
          try {
            const t = makeTest(b, ids, length, mode);
            t.items = [];
            for (const [index, s] of slots.entries()) {
              el("batchStatus").textContent =
                "Preparing " +
                (index + 1) +
                " of " +
                slots.length +
                " · " +
                s.title;
              try {
                const result = await freshItem(
                  s,
                  "local",
                  () => {},
                  signal,
                  undefined,
                  t.items
                    .filter((i) => i.sources.includes(s.id))
                    .map((i) => i.question),
                );
                t.items.push(result.item);
              } catch (err) {
                if (
                  signal.aborted ||
                  !(err instanceof Error) ||
                  !err.message.startsWith("The question could not be verified")
                )
                  throw err;
              }
            }
            signal.throwIfAborted();
            if (!t.items.length)
              throw Error(
                "No questions could be verified. You can use prepared practice.",
              );
            if (t.items.length < slots.length)
              toast(
                t.items.length +
                  " verified questions are ready. Other candidates could not be supported.",
              );
            if (b.change !== v)
              throw Error("Your sources changed. Please start a new set.");
            b.tests.push(t);
            b.activeTest = t.id;
            await save();
            close();
            setup = false;
            render();
          } catch (err) {
            if (!signal.aborted) error(err);
            button.disabled = false;
            button.classList.remove("busy");
          }
        };
      return;
    }
    case "generate": {
      const s = current(b),
        v = b.change,
        job = ++aiJob,
        route = id === "local" ? "local" : "cloud";
      controller?.abort();
      controller = new AbortController();
      const state = el("aiState");
      state.textContent =
        route === "local"
          ? "Checking device and preparing model…"
          : "Requesting a question with App Check…";
      const result = await freshItem(
        s,
        route,
        (n) => {
          state.textContent = "Preparing model · " + Math.round(n * 100) + "%";
        },
        controller.signal,
        route === "cloud" && el<HTMLInputElement>("cloudImage")?.checked
          ? sourceImage(s)
          : undefined,
      );
      if (job !== aiJob || v !== b.change || !dlg.open) return;
      modal(
        '<h2>Review the question</h2><span class="tag">' +
          esc(result.route) +
          "</span><h3>" +
          esc(result.item.question) +
          '</h3><p class="quote">' +
          esc(result.quote) +
          "</p><p>" +
          esc(result.item.guide) +
          "</p>" +
          btn("accept", "Accept and practice", "primary"),
      );
      dlg.querySelector<HTMLButtonElement>("[data-a=accept]")!.onclick = async (
        e,
      ) => {
        e.stopPropagation();
        const t = makeTest(b, [s.id], 1, "Mixed test");
        t.items = [result.item];
        b.tests.push(t);
        b.activeTest = t.id;
        b.suggestions.push({
          text: result.item.question,
          route: result.route,
          source: s.id,
        });
        setup = false;
        await save();
        await nav("practice");
      };
      return;
    }
  }
}
document.addEventListener("click", async (e) => {
  const t = (e.target as HTMLElement).closest<HTMLButtonElement>(
    "button[data-a]",
  );
  if (!t || t.disabled) return;
  const a = t.dataset.a!;
  t.disabled = true;
  if (/^(export|generate|import|build|takeLocal|takeCloud)/.test(a))
    t.classList.add("busy");
  try {
    await action(a);
  } catch (err) {
    error(err);
  } finally {
    t.disabled = false;
    t.classList.remove("busy");
  }
});
document.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  switch (t.id) {
    case "draft":
      {
        const old = b.draft,
          next = t.value;
        let from = 0;
        while (
          from < Math.min(old.length, next.length) &&
          old[from] === next[from]
        )
          from++;
        let end = 0;
        while (
          end < Math.min(old.length, next.length) - from &&
          old[old.length - end - 1] === next[next.length - end - 1]
        )
          end++;
        const device = localStorage.getItem("termleaf-device") || uid();
        localStorage.setItem("termleaf-device", device);
        b.draftSource ??= b.focus;
        b.operations = [
          ...(b.operations || []).slice(-127),
          {
            id: uid(),
            device,
            source: b.draftSource,
            base: b.rev,
            revision: b.rev + 1,
            offset: from,
            removed: old.length - from - end,
            insert: next.slice(from, next.length - end),
            at: now(),
          },
        ];
      }
      b.draft = t.value;
      b.cursor = t.selectionStart || 0;
      el("saveState").textContent = "Saving…";
      break;
    case "plan":
      b.plan = t.value;
      break;
    case "due":
      b.due = t.value;
      break;
    case "answer": {
      const test = activeTest(b)!;
      test.answers[test.items[test.index].id] = t.value;
      break;
    }
    case "transcript":
      b.rehearsal = t.value;
      break;
    default:
      return;
  }
  void save();
});
document.addEventListener("change", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.name === "choice") {
    const test = activeTest(b)!;
    test.answers[test.items[test.index].id] = t.value;
    void save();
  }
  if (t.name === "src" || t.id === "length" || t.id === "mode") coverage();
  if (t.id === "includeMedia") refreshSize().catch(error);
});
for (const ev of ["online", "offline"])
  window.addEventListener(ev, () => {
    document
      .querySelectorAll(".network")
      .forEach(
        (n) => {
          n.textContent = navigator.onLine ? "Connected" : "Offline";
          n.setAttribute("data-online", String(navigator.onLine));
        },
      );
  });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    void activities.stop().catch(error);
    void stopRecording();
  }
});
window.addEventListener("pagehide", () => {
  void activities.stop().catch(error);
  void stopRecording();
});
async function init() {
  const size = Number(localStorage.getItem("termleaf-reading-size"));
  if ([100, 115, 135, 160].includes(size))
    document.documentElement.style.fontSize = size + "%";
  const saved = native
    ? JSON.parse((await bridge("load")) || "null")
    : await read<ReturnType<typeof state>>("state");
  if (saved?.books?.length) {
    books = saved.books;
    b = books.find((v) => v.id === saved.active) || books[0];
    started = saved.started;
  } else {
    b = sample();
    books = [b];
    await save(false);
  }
  if (
    location.protocol === "chrome-extension:" &&
    location.hash.startsWith("#source-activities=")
  ) {
    b =
      books.find(
        (book) =>
          book.id ===
          decodeURIComponent(location.hash.slice("#source-activities=".length)),
      ) || b;
    await activities.action("studioSource", "");
    history.replaceState(null, "", location.pathname);
  } else render();
  if (
    "serviceWorker" in navigator &&
    !native &&
    /^https?:$/.test(location.protocol)
  )
    navigator.serviceWorker.register("./sw.js").catch(() => {});
}
init().catch((err) => {
  app.innerHTML =
    '<main class="content"><h1>Notebook storage unavailable</h1><p>' +
    esc(err.message) +
    "</p></main>";
});
