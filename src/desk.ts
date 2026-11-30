import { mountTour, tourStops } from "./desk-tour";
import { generate } from "./ai";
import { mountSketchTools, sketchToolsView } from "./sketch-tools";
import { mountOfflineSetup } from "./offline-setup";
import { type Book } from "./model";
import { onAuthStateChanged } from "firebase/auth";
import {
  auth,
  ownerId,
  useDevice,
  account,
  leave,
  resetPassword,
  authMessage,
  googleAccount,
} from "./desk-auth";
import { read, put, putRecords, base64, unbase, hash, bytes } from "./storage";
import { native, bridge } from "./native";
import { pack, unpack } from "./pack";
import {
  modes,
  styles,
  ageGroupIndex,
  isNumericAge,
  clippingContext,
  profileKey,
  bookKey,
  sessionKey,
  booksFor,
  lessonsFor,
  saveLesson,
  seedShelf,
  importEarlier,
  earlierAvailable,
  legacyBook,
  imageURL,
  type Profile,
  type Volume,
  type Lesson,
  type Evidence,
  type Mode,
  type Page,
} from "./shelf";
import {
  btn,
  esc,
  icon,
  header,
  authView,
  profileView,
  homeView,
  libraryView,
  sessionsView,
  navigationView,
  destinations,
  setupView,
  notebookView,
  composer,
  turnsView,
  quizView,
  type Setup,
} from "./desk-view";
import { countPages, studyPages, evidenceAt } from "./book-pages";
import { readerHTML, paintPage, enableCrop } from "./reader";
import {
  research,
  coach,
  practice,
  hasVision,
  prepareBrief,
  describeImage,
} from "./study-coach";
import {
  mountSketch,
  startCapture,
  finishCapture,
  recording,
} from "./activity-media";
import { speechStatus, captions } from "./speech";

import { savedAddress, saveJudgeAddress, setupHint } from "./judge-setup";

const root = document.getElementById("app")!;

async function finishLaunch() {
  const splash = document.querySelector<HTMLElement>(".launch-screen");
  const shell = document.getElementById("desk-shell");
  if (!splash || !shell) return;
  // The motion preference can change while the splash is playing.
  while (true) {
    const running = splash
      .getAnimations()
      .filter((a) => a.playState !== "finished");
    if (!running.length) break;
    await Promise.allSettled(running.map((a) => a.finished));
  }
  splash.remove();
  shell.inert = false;
  syncNavigation();
}
const el = <T extends HTMLElement = HTMLInputElement>(id: string) =>
  document.getElementById(id) as T | null;
let owner = "",
  profile: Profile | undefined,
  books: Volume[] = [],
  sessions: Lesson[] = [];
let hasEarlier = false;
let judge = false;
let tourStep = -1;
const tourKey = (id: string) => "desk/tour/" + id;
let screen = "auth",
  signup = true,
  emailOpen = false,
  busy = false,
  session: Lesson | undefined,
  setup: Setup;
let roughPages: Page[] = [],
  roughTitle = "",
  region = "",
  highlight = "",
  pageEvidence: Evidence | undefined,
  epoch = 0;
let latestAudio = "",
  endCaptions: (() => void) | undefined,
  version = 0;
let pendingSave = Promise.resolve();
let unmountOfflineSetup: (() => void) | undefined;
let identityDirty = false,
  navigationPending = false;
const isTab = (s: string) => destinations.some((d) => d.id === s);
function parentTab() {
  const tab = history.state?.deskTab;
  return isTab(tab) ? (tab as string) : "home";
}
const compactReader = matchMedia("(max-width: 700px)");
let readerChatOpen = false;
function layoutReaderChat() {
  const sheet = document.querySelector<HTMLDialogElement>("#readerChat");
  if (!sheet) return;
  if (sheet.open) sheet.close();
  if (!compactReader.matches) sheet.show();
  else if (readerChatOpen) sheet.showModal();
}
compactReader.addEventListener("change", layoutReaderChat);
function setReaderChat(open: boolean) {
  readerChatOpen = open;
  layoutReaderChat();
  if (!open) root.querySelector<HTMLElement>('[data-a="reader-chat"]')?.focus();
}
let lastNativeLocation: string | undefined;
function syncNavigation() {
  if (!native || document.querySelector(".launch-screen")) return;
  const location = !profile ? "welcome" : isTab(screen) ? screen : "detail";
  if (lastNativeLocation === location) return;
  lastNativeLocation = location;
  void bridge("navigation", location)
    .then(() => {
      document.documentElement.classList.add("native-navigation");
    })
    .catch(() => {
      lastNativeLocation = undefined;
    });
}
window.addEventListener("termleaf-navigation", (event) => {
  const path = (event as CustomEvent<string>).detail;
  if (!profile || busy) return;
  if (path === "back" && readerChatOpen && compactReader.matches) {
    setReaderChat(false);
    return;
  }
  if (isTab(path)) void run(() => go(path));
  else if (path === "back")
    void run(() =>
      go(
        screen === "rough" && parentTab() !== "library"
          ? "setup/" + setup.mode
          : parentTab(),
      ),
    );
});
const value = (id: string) => el<HTMLInputElement>(id)?.value.trim() || "";
const msg = (s: string) => {
  const n =
    readerChatOpen && compactReader.matches
      ? el("chatNotice") || el("notice")
      : el("notice");
  if (n) n.textContent = s;
};
function holdControls() {
  if (!busy) return;
  root
    .querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
    .forEach((b) => {
      b.disabled = true;
      b.dataset.held = "";
    });
}
function network() {
  if (session && screen === "session") {
    showCaption(session);
    root.querySelector<HTMLElement>('[data-a="online-once"]')?.toggleAttribute("hidden", !navigator.onLine);
    const note = el("modelNote");
    if (note && session.mode === "chill") note.textContent = netMessage();
  }
  document.querySelectorAll(".network").forEach((n) => {
    n.textContent = navigator.onLine ? "" : "Offline";
  });
}
for (const e of ["online", "offline"]) window.addEventListener(e, network);
function remember() {
  if (screen === "setup" && setup) {
    setup.topic = value("topic");
    setup.note = value("note");
    if (setup.mode !== "chill")
      setup.selected = [
        ...document.querySelectorAll<HTMLInputElement>(
          'input[name="book"]:checked',
        ),
      ].map((n) => n.value);
    setup.format = value("format") || setup.format;
    root
      .querySelectorAll<HTMLInputElement>("[data-range]")
      .forEach((f) => (setup.ranges[f.dataset.range!] = f.value));
    setup.lookup = el("lookup")?.checked ?? setup.lookup;
  }
  if (screen === "rough") roughTitle = value("notebookTitle");
}
function stateFor(mode: Mode, selected: string[] = []): Setup {
  return {
    mode,
    selected,
    topic: "",
    note: "",
    images: [],
    format: "Mixed practice",
    lookup: true,
    ranges: {},
  };
}
function currentBook() {
  return books.find((b) => b.id === session!.books[0])!;
}
function save() {
  const s = session!,
    id = owner;
  const task = pendingSave.then(async () => {
    if ((await ownerId()) !== id)
      throw Error("Your account changed. Reopen your desk.");
    return saveLesson(id, s);
  });
  pendingSave = task.catch(() => {});
  return task;
}
function announceError(e: unknown) {
  msg(authMessage(e));
}
function netMessage() {
  return !navigator.onLine
      ? "Offline · using available device AI or guided activities."
      : profile?.cloud
        ? "Device AI first, online AI when needed."
        : "Device AI or guided activities. Enable online AI in your profile.";
}
function researchView(s: Lesson) {
  return (
    '<details class="research" ' +
    (!s.turns.some((t) => t.who === "you") ? "open" : "") +
    "><summary>Research notebook · " +
    s.articles.length +
    " sources</summary><p>" +
    esc(
      s.researchNote || "Use your own material or look up this topic online.",
    ) +
    "</p>" +
    s.articles
      .map(
        (a) =>
          "<article><strong>" +
          esc(a.title) +
          "</strong><p>" +
          esc(a.text) +
          '</p><a href="' +
          esc(a.url) +
          '" target="_blank" rel="noopener noreferrer">Wikipedia source</a></article>',
      )
      .join("") +
    (s.researchAt
      ? "<small>Saved " +
        esc(new Date(s.researchAt).toLocaleDateString()) +
        "</small>"
      : "") +
    btn("research", "Look up topic online", "soft") +
    "</details>"
  );
}
function captionSlot(s: Lesson) {
  return s.mode === "chill" ? "drawing" : "page-" + s.page;
}
function captionImage(s: Lesson) {
  return s.mode === "chill" ? s.drawing : region || pageEvidence?.image;
}
function showCaption(s: Lesson) {
  const box = el("imageCaption");
  if (!box) return;
  const caption = s.captions?.[captionSlot(s)];
  const image = captionImage(s);
  const canSend = image && navigator.onLine;
  if (box.dataset.image === (image ? "yes" : "no") && box.dataset.online === String(!!canSend)
    && box.dataset.caption === (caption?.text ?? "") && box.dataset.region === String(!!region)) return;
  box.dataset.image = image ? "yes" : "no";
  box.dataset.online = String(!!canSend);
  box.dataset.caption = caption?.text ?? "";
  box.dataset.region = String(!!region);
  const target = s.mode === "chill" ? "drawing" : region ? "region" : "page";
  box.innerHTML = (caption ? '<details class="saved-caption"><summary>Saved Gemini caption · ' +
    esc(caption.target) + '</summary><p>' + esc(caption.text) + '</p></details>' : "") +
    (caption?.target === "region" && !region ? '<label><input type="checkbox" id="useRegionCaption">Use the saved region for my next question</label>' : "") +
    (canSend && s.mode === "read" ? btn("caption-image", "Send " + target + " to Gemini for an offline caption", "link") : "") +
    (canSend && s.mode === "chill" && !caption ? '<small>' +
      (profile?.cloud ? "Gemini saves an offline caption when you send your next story turn."
        : "With online AI, your next story turn also saves an offline caption.") + '</small>' : "");
}
function sessionView(s: Lesson) {
  const head =
    btn(
      "back-desk",
      destinations.find((d) => d.id === parentTab())?.label || "Desk",
      "back",
      "back",
    ) +
    '<div class="session-title"><p class="eyebrow">' +
    modes[s.mode].name +
    "</p><h1>" +
    esc(s.title) +
    "</h1></div>";

  const references = s.materials.length
    ? '<details class="sources"><summary>Pages in this session · ' +
      s.materials.length +
      "</summary>" +
      s.materials.map((e) => "<p>" + esc(e.label) + "</p>").join("") +
      "</details>"
    : "";
  if (s.mode === "exam") return head + quizView(s) + references;
  const content =
    s.mode === "read"
      ? '<div class="reading">' +
        readerHTML(currentBook(), s.page, s.originalView) +
        (currentBook().legacyId && !currentBook().sample
          ? btn("original", "Export original notebook", "link")
          : "") +
        "</div>"
      : s.mode === "chill"
        ? '<div class="sketch paper">' + sketchToolsView() +
          '<canvas id="drawing" width="900" height="460" aria-label="Draw with a finger, pen or mouse"></canvas></div>'
        : s.mode === "debate"
          ? researchView(s)
          : "";
  const conversation =
    '<div class="conversation">' +
    turnsView(s) +
    composer(s, region) +
    (s.mode === "read" || s.mode === "chill" ? '<div id="imageCaption"></div>' : "") +
    (!profile!.cloud
      ? btn("online-once", s.mode === "chill" ? "Continue once with Gemini" : "Allow online AI for this reply", "link")
      : "") +
    '<small class="model-note" id="modelNote">' +
    esc(netMessage()) +
    "</small></div>";
  if (s.mode !== "read") return head + content + references + conversation;
  return (
    head +
    content +
    references +
    '<button type="button" class="ask-page primary" data-a="reader-chat" aria-haspopup="dialog">' +
    icon("debate") +
    "Ask about this page</button>" +
    '<dialog id="readerChat" aria-label="Discuss this page"><div class="chat-sheet-heading"><h2>Page ' +
    (s.page + 1) +
    "</h2>" +
    btn("close-reader-chat", "Done", "text-action") +
    "</div>" +
    conversation +
    '<p id="chatNotice" role="status"></p></dialog>'
  );
}
async function render() {
  const ticket = ++epoch;
  const content =
    screen === "auth"
      ? authView(signup, emailOpen)
      : screen === "profile"
        ? profileView(profile, hasEarlier && !!profile, judge, !!savedAddress(owner))
        : screen === "home"
          ? homeView(profile!, sessions, books)
          : screen === "library"
            ? libraryView(books, sessions)
            : screen === "sessions"
              ? sessionsView(sessions)
              : screen === "setup"
                ? setupView(setup, books)
                : screen === "rough"
                  ? notebookView(roughPages, roughTitle)
                  : sessionView(session!);
  root.dataset.screen = screen;
  root.innerHTML =
    header(profile) +
    '<main id="main">' +
    (screen === "home" && judge && !savedAddress(owner)
      ? btn("profile", "Set up online Gemini", "soft") : "") +
    content +
    '<p id="notice" role="status" aria-live="polite"></p></main>' +
    (profile && isTab(screen) ? navigationView(screen) : "");
  if (profile) mountTour(root, screen, tourStep);
  syncNavigation();
  network();
  holdControls();
  unmountOfflineSetup?.();
  const offlineSetup = el<HTMLDetailsElement>("deviceModel");
  unmountOfflineSetup = offlineSetup ? mountOfflineSetup(offlineSetup) : undefined;
  if (screen !== "session") return;
  const s = session!;
  if (s.mode === "read") {
    layoutReaderChat();
    const dialog = document.querySelector<HTMLDialogElement>("#readerChat")!;
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      setReaderChat(false);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog && compactReader.matches) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientY < bounds.top || event.clientY > bounds.bottom)
          setReaderChat(false);
      }
    });
    enablePageSwipes();
    const b = currentBook(),
      index = s.page;
    const canvas = el<HTMLCanvasElement>("pageCanvas");
    const ev = await paintPage(b, index, canvas, s.originalView);
    if (ticket !== epoch) return;
    pageEvidence = ev;
    showCaption(s);
    if (index === 0) {
      const b = root.querySelector<HTMLButtonElement>('[data-a="prev"]')!;
      delete b.dataset.held;
      b.disabled = true;
    }
    if (index + 1 === b.count) {
      const next = root.querySelector<HTMLButtonElement>('[data-a="next"]')!;
      delete next.dataset.held;
      next.disabled = true;
    }
    if (canvas)
      void hasVision().then((ok) => {
        if (ticket === epoch)
          el("modelNote")!.textContent =
            (ok
              ? "Offline image AI is ready. "
              : "Offline image AI is unavailable here. Use your own description or a saved caption offline. ") +
            netMessage();
      });
  }
  if (s.mode === "chill") {
    const canvas = el<HTMLCanvasElement>("drawing")!;
    showCaption(s);
    mountSketch(
      canvas,
      s.drawing
        ? { mime: "image/png", data: s.drawing.split(",")[1] }
        : undefined,
      (m) => {
        if (s.captions) delete s.captions.drawing;
        s.drawing = "data:" + m.mime + ";base64," + m.data;
        showCaption(s);
        void save().catch(announceError);
      },
    );
    mountSketchTools(canvas, () => run(async () => {
      if (s !== session) return;
      delete s.drawing;
      if (s.captions) delete s.captions.drawing;
      await save();
      await render();
    }));
  }
}
async function restore(): Promise<void> {
  const turn = ++version;
  const who = await ownerId(),
    [p, step] = who ? await Promise.all([
      read<Profile>(profileKey(who)), read<number>(tourKey(who)),
    ]) : [];
  const user = auth.currentUser;
  const claims = user && user.uid === who ? await user.getIdTokenResult().catch(() => undefined) : undefined;
  if (turn !== version) return;
  judge = claims?.claims.termleafCloud === true;
  if (who !== owner) {
    setup = stateFor("read");
    roughPages = [];
    roughTitle = "";
    session = undefined;
    region = "";
    highlight = "";
    pageEvidence = undefined;
    latestAudio = "";
  }
  owner = who;
  tourStep = step ?? -1;
  profile =
    p && p.name && ageGroupIndex(p.age) >= 0 && styles.includes(p.style)
      ? p
      : undefined;
  if (!owner || !profile) {
    session = undefined;
    books = [];
    sessions = [];
    screen = owner ? "profile" : "auth";
    return render();
  }
  await seedShelf(owner);
  hasEarlier = await earlierAvailable(owner);
  return route();
}
async function route(): Promise<void> {
  if (!owner || !profile) return restore();
  await pendingSave;
  if (recording()) await finishCapture();
  endCaptions?.();
  endCaptions = undefined;
  window.speechSynthesis?.cancel();
  books = await booksFor(owner);
  sessions = (await lessonsFor(owner)).sort((a, b) => b.updated - a.updated);
  readerChatOpen = false;
  const hash = decodeURIComponent(location.hash.slice(1));
  const [where, id, bookId, leaf] = hash.split("/");
  region = "";
  highlight = "";
  pageEvidence = undefined;
  latestAudio = "";
  if (where === "session" && (session = sessions.find((s) => s.id === id))) {
    screen = "session";
  } else if (where === "setup" && Object.hasOwn(modes, id)) {
    screen = "setup";
    if (!setup || setup.mode !== id || bookId)
      setup = stateFor(
        id as Mode,
        books.some((b) => b.id === bookId) ? [bookId] : [],
      );
    const b = books.find((b) => b.id === bookId);
    if (
      b &&
      leaf !== undefined &&
      Number.isInteger(+leaf) &&
      +leaf >= 0 &&
      +leaf < b.count
    ) {
      setup.clip = +leaf;
      setup.clipBook = b.id;
      setup.topic = id === "read" ? "" : b.pages[+leaf]?.title || b.title;
    }
  } else if (isTab(where)) screen = where;
  else if (where === "profile") screen = "profile";
  else if (where === "rough" && setup) screen = "rough";
  else screen = "home";
  await render();
  const tour = el("deskTour");
  if (tour) tour.scrollIntoView({ block: "nearest" });
  else window.scrollTo(0, 0);
}
async function go(path: string) {
  const h = "#" + path;
  if (location.hash !== h) {
    const tab = isTab(screen) ? screen : parentTab();
    const state = { deskTab: isTab(path) ? path : tab };
    if (isTab(path) && isTab(screen)) history.replaceState(state, "", h);
    else history.pushState(state, "", h);
  }
  await route();
}
window.addEventListener("popstate", () => {
  if (busy) {
    navigationPending = true;
    return;
  }
  void route().catch(announceError);
});
window.addEventListener("storage", (e) => {
  if (e.key === "termleaf-device-shelf") {
    if (busy) identityDirty = true;
    else void restore().catch(announceError);
  }
});
onAuthStateChanged(auth, () => {
  if (busy) identityDirty = true;
  else void restore().catch(announceError);
});
async function chooseFile(accept: string): Promise<File | undefined> {
  if (window.webkit?.messageHandlers?.termleaf) {
    const result = await bridge("pickStudyFile");
    if (!result) return;
    const { name, data } = JSON.parse(result) as { name: string; data: string };
    return new File([unbase(data)], name, {
      type: name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/octet-stream",
    });
  }
  return new Promise<File | undefined>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = () => resolve(input.files?.[0]);
    input.oncancel = () => resolve(undefined);
    input.click();
  });
}
async function addBook(b: Volume, extra: (readonly [string, unknown])[] = []) {
  await putRecords([...extra, [bookKey(owner, b.id), b]]);
  setup.selected = setup.mode === "read" ? [b.id] : [...setup.selected, b.id];
  books = await booksFor(owner);
}
async function importBook() {
  remember();
  const file = await chooseFile(".pdf,application/pdf,.termleaf");
  if (!file) return;
  msg("Opening " + file.name + "…");
  if (file.name.toLowerCase().endsWith(".termleaf")) {
    const original = await unpack(new Uint8Array(await file.arrayBuffer()));
    const b = legacyBook(original);
    if (!b.count) throw Error("This notebook has no pages to read.");
    await addBook(b, [["desk/" + owner + "/original/" + b.id, original]]);
  } else {
    const id = crypto.randomUUID(),
      key = "desk/" + owner + "/pdf/" + id,
      count = await countPages(file, key);
    const b: Volume = {
      id,
      title: file.name.replace(/\.pdf$/i, ""),
      pages: [],
      count,
      pdf: key,
    };
    await addBook(b, [[key, file]]);
  }
  await render();
  msg(
    screen === "library"
      ? "Book added to your library."
      : "Book added and selected.",
  );
}
function researchTo(s: Lesson, r: Awaited<ReturnType<typeof research>>) {
  s.articles = r.articles;
  s.researchAt = r.at;
  s.researchNote = r.note;
}
async function begin() {
  remember();
  const d = setup,
    selected = d.selected
      .map((id) => books.find((b) => b.id === id))
      .filter((b): b is Volume => !!b);
  if (d.mode === "read" && !selected.length)
    throw Error("Choose a book, import a PDF, or make a notebook to read.");
  if (
    d.mode !== "read" &&
    d.mode !== "chill" &&
    !selected.length &&
    !d.topic &&
    !d.note &&
    !d.images.length
  )
    throw Error("Add a topic, book, or some context to begin.");
  const context = [
    ...(d.note ? [{ label: "Your notes", text: d.note }] : []),
    ...d.images,
  ];
  const s: Lesson = {
    id: crypto.randomUUID(),
    mode: d.mode,
    title:
      d.topic ||
      selected.map((b) => b.title).join(" + ") ||
      (d.mode === "chill" ? "My illustrated story" : "My study notes"),
    books: d.selected,
    page: 0,
    context,
    materials: [],
    turns: [],
    articles: [],
    cards: [],
    index: 0,
    format: d.format,
    rev: 0,
    updated: Date.now(),
  };
  if (d.clip !== undefined && selected[0]?.id === d.clipBook) {
    s.page = d.clip;
    if (d.mode !== "read")
      s.context.push(
        await evidenceAt(selected[0], d.clip),
        ...clippingContext(selected[0], d.clip),
      );
  }
  if (["debate", "oral", "exam"].includes(d.mode)) {
    msg("Opening the selected material…");
    s.materials = await studyPages(selected, d.topic, d.ranges);
  }
  if (d.mode === "debate") {
    if (d.lookup) {
      msg("Looking up sources for offline rounds…");
      researchTo(s, await research(owner, s.title));
      if (s.articles.length) {
        msg("Preparing the offline debate brief…");
        s.brief = await prepareBrief(s, profile!);
      }
    }
    s.turns.push({
      who: "coach",
      text:
        "What position will you defend on “" +
        s.title +
        "”? Give me your strongest reason.",
      via: "Debate partner",
    });
  }
  if (d.mode === "oral") {
    msg("Preparing your first question…");
    s.turns.push(await coach(s, profile!, ""));
  }
  if (d.mode === "exam") {
    if (!context.length && !s.materials.length)
      s.context.push({ label: "Your topic", text: s.title });
    msg("Preparing your practice…");
    const r = await practice(s, profile!);
    s.cards = r.cards;
    s.practiceVia = r.via;
    if (!s.cards.length)
      throw Error(
        "This format needs readable facts. Add a caption or a few notes, choose visual flashcards for images, or enable online AI in your profile.",
      );
  }
  session = s;
  await save();
  await go("session/" + s.id);
}
function enablePageSwipes() {
  const paper = el("paper");
  if (!paper) return;
  let start: { x: number; y: number } | undefined;
  paper.addEventListener(
    "touchstart",
    (event) => {
      const t = event.touches[0];
      start =
        event.touches.length === 1 &&
        !paper.querySelector(".cropping") &&
        !paper.matches(".zoomed") &&
        !readerChatOpen &&
        t.clientX > 28 &&
        t.clientX < innerWidth - 28
          ? { x: t.clientX, y: t.clientY }
          : undefined;
    },
    { passive: true },
  );
  paper.addEventListener("touchcancel", () => {
    start = undefined;
  });
  paper.addEventListener(
    "touchend",
    (event) => {
      if (!start) return;
      const { x, y } = start;
      start = undefined;
      if (
        !session ||
        busy ||
        paper.matches(".zoomed") ||
        paper.querySelector(".cropping") ||
        (window.visualViewport?.scale || 1) > 1.01 ||
        getSelection()?.toString()
      )
        return;
      const dx = event.changedTouches[0].clientX - x;
      const dy = Math.abs(event.changedTouches[0].clientY - y);
      if (Math.abs(dx) < 65 || Math.abs(dx) < 2.5 * dy) return;
      const page = session.page + (dx < 0 ? 1 : -1);
      if (page >= 0 && page < currentBook().count) void run(() => pageTo(page));
    },
    { passive: true },
  );
}
async function pageTo(i: number) {
  const s = session!;
  if (!Number.isInteger(i) || i < 0 || i >= currentBook().count)
    throw Error("Choose a page from 1 to " + currentBook().count + ".");
  readerChatOpen = false;
  s.page = i;
  region = "";
  highlight = "";
  pageEvidence = undefined;
  await save();
  await render();
}
async function record() {
  if (recording()) {
    await finishCapture();
    return;
  }
  const target = el<HTMLTextAreaElement>("reply")!,
    out = el("take")!;
  let transcript = "";
  if (!native && (await speechStatus()).startsWith("available "))
    try {
      endCaptions = await captions(
        (t) => {
          transcript += " " + t;
          target.value = (target.value + " " + t).trim();
        },
        () => {},
      );
    } catch {}
  try {
    await startCapture(
      false,
      async (media) => {
        endCaptions?.();
        endCaptions = undefined;
        latestAudio = "data:" + media.mime + ";base64," + media.data;
        if (native && !window.TermleafAndroid) {
          try {
            const t = await bridge("transcribe", media.data);
            if (t.trim()) {
              target.value = t;
              transcript = t;
            }
          } catch {}
        }
        if (
          !transcript &&
          profile?.cloud &&
          navigator.onLine
        ) {
          out.textContent = "Transcribing your recording with online AI…";
          try {
            const t = await generate(
              "cloud",
              "Transcribe the learner’s words verbatim. Return only the transcript. Return an empty string for silence.",
              () => {},
              AbortSignal.timeout(30000),
              { mimeType: media.mime.split(";")[0], data: media.data! },
            );
            transcript = t.text.trim();
            if (transcript) target.value = transcript;
          } catch {}
        }
        out.innerHTML =
          '<audio controls src="' +
          esc(latestAudio) +
          '"></audio><small>' +
          esc(
            transcript
              ? "Review the words and send your reply."
              : "Listen back and type the words you want feedback on.",
          ) +
          "</small>";
        const b = root.querySelector<HTMLElement>('[data-a="record"]');
        if (b) b.textContent = "Record again";
      },
      (sec) => {
        const b = root.querySelector<HTMLElement>('[data-a="record"]');
        if (b) b.textContent = "Stop recording · " + sec + "s";
      },
      announceError,
    );
  } catch (e) {
    endCaptions?.();
    endCaptions = undefined;
    throw e;
  }
}
async function send(onlineOnce = false) {
  const s = session!,
    question = value("reply"),
    drawing = s.drawing;
  let drawingCaption = drawing ? s.captions?.drawing : undefined;
  if (!question) throw Error("Add a few words first.");
  if (recording()) await finishCapture();
  const focus =
    s.mode === "read"
      ? region
        ? {
            label: pageEvidence!.label + " · selected region",
            text: "",
            image: region,
          }
        : highlight
          ? {
              label: pageEvidence!.label + " · selected words",
              text: highlight,
            }
          : pageEvidence
      : undefined;
  const turn = {
    who: "you" as const,
    text: question,
    ...(region ? { image: region } : {}),
    ...(latestAudio ? { audio: latestAudio } : {}),
  };
  s.turns.push(turn);
  await save();
  msg("Preparing a reply…");
  try {
    const pref = onlineOnce ? { ...profile!, cloud: true } : profile!;
    let captionFailed = false;
    if (s.mode === "chill" && drawing && !drawingCaption && pref.cloud &&
        navigator.onLine) {
      msg("Gemini is saving an offline caption for your drawing…");
      const result = await Promise.all([describeImage(drawing, true), hash(bytes(drawing))]).catch(() => undefined);
      if (result) {
        const [text, fingerprint] = result;
        drawingCaption = { text, fingerprint, target: "drawing" };
        if (s === session && s.drawing === drawing) {
          (s.captions ??= {}).drawing = drawingCaption;
          await save();
          showCaption(s);
        }
      } else {
        captionFailed = true;
      }
      msg("Writing your next story turn…");
    }
    const caption = s.mode === "chill" ? drawingCaption
      : s.mode === "read" && !highlight ? s.captions?.[captionSlot(s)] : undefined;
    const useCaption = caption && (s.mode === "chill" ||
      ((!navigator.onLine || !pref.cloud) && !(await hasVision()))) &&
      (region ? caption.target === "region" && caption.fingerprint === await hash(bytes(region))
        : caption.target !== "region" || el<HTMLInputElement>("useRegionCaption")?.checked);
    const context = s.mode === "read" ? [...s.context, ...clippingContext(currentBook(), s.page)] : s.context;
    let reply;
    if (useCaption) {
      const source = { label: "Saved Gemini caption · " + caption.target, text: caption.text };
      const words = s.mode === "chill" && navigator.onLine && pref.cloud
        ? context : context.map(({image, ...text}) => text);
      reply = await coach({ ...s, drawing: undefined, context: words }, pref, question, source);
      reply.via += " · saved caption";
      if (s.mode === "chill" && reply.via.startsWith("Guided"))
        reply.text = caption.text + "\n\n" + reply.text;
    } else {
      // After a caption failure, continue locally without uploading the drawing a second time.
      reply = await coach({ ...s, drawing, context }, captionFailed ? { ...pref, cloud: false } : pref, question, focus);
      if (captionFailed) reply.via += " · offline caption unavailable";
    }
    s.turns.push(reply);
  } catch {
    s.turns.push({
      who: "coach",
      text: "Your turn is saved. Try again with a short description or a note from the page.",
      via: "Guided activity",
    });
  }
  await save();
  region = "";
  highlight = "";
  latestAudio = "";
  await render();
  el("reply")?.scrollIntoView({ block: "nearest" });
}
async function action(a: string) {
  if (a.startsWith("tour-") && profile) {
    const next = a === "tour-start" ? 0 : a === "tour-back" ? Math.max(0, tourStep - 1)
      : a === "tour-next" ? tourStep + 1 : -1;
    const step = tourStops[next] ? next : -1;
    await put(tourKey(owner), step);
    tourStep = step;
    if (a === "tour-skip") await render();
    else await go(tourStops[step]?.screen ?? "home");
    el("tourTitle")?.focus({ preventScroll: true });
    return;
  }
  if (a === "google") {
    await googleAccount();
    await restore();
    return;
  }
  if (a === "auth-toggle") {
    emailOpen = true;
    signup = !signup;
    await render();
    return;
  }
  if (a === "device") {
    useDevice();
    await restore();
    return;
  }
  if (a === "logout") {
    await pendingSave;
    await leave();
    emailOpen = false;
    history.replaceState(null, "", "#");
    await restore();
    return;
  }
  if (a === "reset") {
    const email = el("email")!;
    if (!email.reportValidity()) return;
    if (!navigator.onLine) throw Error("Connect to request a reset email.");
    await resetPassword(email.value.trim());
    msg("If this email has an account, check your inbox.");
    return;
  }
  if (!profile || !owner) return;
  if (a === "bring-earlier") {
    await importEarlier(owner);
    hasEarlier = false;
    await go("home");
    msg("Earlier notebooks are now on your shelf.");
    return;
  }
  if (a.startsWith("tab-") && isTab(a.slice(4))) return go(a.slice(4));
  if (a === "back-desk") return go(parentTab());
  if (a === "library-import" || a === "library-notebook") {
    setup = stateFor("read");
    if (a === "library-import") return importBook();
    roughPages = [];
    roughTitle = "";
    return go("rough");
  }
  if (a.startsWith("read-book-")) {
    const book = books.find((b) => b.id === a.slice(10));
    if (!book) return;
    const reading = sessions.find(
      (s) => s.mode === "read" && s.books[0] === book.id,
    );
    if (reading) return go("session/" + reading.id);
    setup = stateFor("read", [book.id]);
    return begin();
  }
  if (a === "home" || a === "profile") {
    await go(a);
    return;
  }
  if (a.startsWith("session-")) {
    await go("session/" + a.slice(8));
    return;
  }
  if (a.startsWith("setup-")) {
    const mode = a.slice(6) as Mode;
    setup = stateFor(mode);
    await go("setup/" + mode);
    return;
  }
  if (a === "import") return importBook();
  if (a === "rough") {
    remember();
    roughPages = [];
    roughTitle = "";
    return go("rough");
  }
  if (a === "back-setup")
    return go(parentTab() === "library" ? "library" : "setup/" + setup.mode);
  if (a.startsWith("remove-context-")) {
    remember();
    setup.images.splice(Number(a.slice(15)), 1);
    return render();
  }
  if (a.startsWith("remove-page-")) {
    remember();
    roughPages.splice(Number(a.slice(12)), 1);
    return render();
  }
  if (a === "add-text" || a === "save-notebook") {
    remember();
    const text = value("pageText");
    if (text)
      roughPages.push({ title: text.split(/\n/)[0].slice(0, 68), text });
    if (a === "add-text") {
      if (!text) throw Error("Paste or write something first.");
      return render();
    }
    if (!roughPages.length) throw Error("Add at least one text page or photo.");
    await addBook({
      id: crypto.randomUUID(),
      title: roughTitle || "My rough notebook",
      pages: roughPages,
      count: roughPages.length,
    });
    return go(parentTab() === "library" ? "library" : "setup/" + setup.mode);
  }
  const s = session;
  if (!s) return;
  if (a === "caption-image" && s.mode === "read") {
    const image = captionImage(s);
    if (!image || !navigator.onLine) return;
    const slot = captionSlot(s);
    const target = region ? "region" : "page";
    msg("Preparing your offline caption…");
    const [text, fingerprint] = await Promise.all([describeImage(image), hash(bytes(image))]);
    if (session !== s || captionSlot(s) !== slot || captionImage(s) !== image) {
      throw Error("The image changed. Request a caption for the current image.");
    }
    (s.captions ??= {})[slot] = { text, target, fingerprint };
    await save();
    showCaption(s);
    msg("Caption saved in this session for offline questions.");
    return;
  }
  if (a === "reader-chat" || a === "close-reader-chat")
    return setReaderChat(a === "reader-chat");
  if (a === "original") {
    const b = await read<Book>(
      "desk/" + owner + "/original/" + currentBook().id,
    );
    if (!b) throw Error("The original notebook is unavailable.");
    const bytes = await pack(b, true),
      name = b.title + ".termleaf";
    if (native)
      await bridge("export", JSON.stringify({ name, data: base64(bytes) }));
    else {
      const href = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
      );
      const link = document.createElement("a");
      link.href = href;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 30000);
    }
    return;
  }
  if (a === "prev" || a === "next")
    return pageTo(s.page + (a === "next" ? 1 : -1));
  if (a === "zoom") {
    const large = el("paper")!.classList.toggle("zoomed");
    root.querySelector('[data-a="zoom"]')!.textContent = large
      ? "Fit page"
      : "Zoom in";
    return;
  }
  if (a === "clean") {
    if (currentBook().pdf) {
      s.originalView = !s.originalView;
      pageEvidence = await paintPage(
        currentBook(),
        s.page,
        el<HTMLCanvasElement>("pageCanvas"),
        s.originalView,
      );
      root.querySelector('[data-a="clean"]')!.textContent = s.originalView
        ? "Clean page"
        : "Original page";
      await save();
      return;
    }
    const clean = el("pageCanvas")!.classList.toggle("clean");
    root.querySelector('[data-a="clean"]')!.textContent = clean
      ? "Original contrast"
      : "Enhance contrast";
    return;
  }
  if (a === "crop") {
    msg("Drag across the detail on the page, then ask your question.");
    el("paper")!.scrollTop = 0;
    el("paper")!.scrollIntoView({ block: "start" });
    enableCrop(el<HTMLCanvasElement>("pageCanvas")!, (url) => {
      region = url;
      showCaption(s);
      highlight = "";
      const draft = value("reply");
      el("replyForm")!.outerHTML = composer(s, region);
      el("reply")!.value = draft;
      if (compactReader.matches) setReaderChat(true);
      el("reply")!.focus();
      msg("Selected region attached.");
    });
    return;
  }
  if (a === "uncrop") {
    region = "";
    showCaption(s);
    const draft = value("reply");
    el("replyForm")!.outerHTML = composer(s);
    el("reply")!.value = draft;
    return;
  }
  if (a === "highlight") {
    const sel = window.getSelection();
    if (
      !sel ||
      !el("paper")!.contains(sel.anchorNode) ||
      !sel.toString().trim()
    )
      throw Error(
        "Highlight words on a notebook page first. For a PDF, use Select a region.",
      );
    highlight = sel.toString().slice(0, 5000);
    if (compactReader.matches) setReaderChat(true);
    region = "";
    el("reply")!.value =
      "Explain “" + highlight.slice(0, 100) + "” more simply.";
    el("reply")!.focus();
    return;
  }
  if (a === "research") {
    msg("Looking up sources…");
    researchTo(s, await research(owner, s.title, true));
    s.brief = await prepareBrief(s, profile!);
    await save();
    return render();
  }
  if (a === "online-once") {
    if (!value("reply")) {
      el("reply")?.focus();
      throw Error("Type your question first.");
    }
    return send(true);
  }
  if (a === "explain" || a === "wonder") {
    el("reply")!.value =
      a === "explain"
        ? "Explain this in simple words with an example."
        : "What is one interesting why question about this, and how would you answer it?";
    return send();
  }
  if (a === "record") return record();
  if (a === "listen") {
    if (window.TermleafAndroid) {
      await bridge(
        "speak",
        s.turns.filter((t) => t.who === "coach").at(-1)!.text,
      );
      return;
    }
    if (!window.speechSynthesis)
      throw Error(
        "Spoken playback is unavailable here. The full question is above.",
      );
    const u = new SpeechSynthesisUtterance(
      s.turns.filter((t) => t.who === "coach").at(-1)!.text,
    );
    u.rate = ageGroupIndex(profile.age) === 0 ? 0.88 : 0.98;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    return;
  }
  const c = s.cards[s.index];
  if (a === "redo") {
    s.finished = false;
    s.index = 0;
    for (const card of s.cards) {
      delete card.response;
      delete card.correct;
      delete card.revealed;
    }
  } else if (a.startsWith("answer-")) {
    c.response = c.options![Number(a.slice(7))];
    c.correct = c.response === c.answer;
    c.revealed = true;
  } else if (a === "reveal") c.revealed = true;
  else if (["rate-yes", "rate-no", "next-card"].includes(a)) {
    if (a !== "next-card") c.correct = a === "rate-yes";
    if (s.index + 1 >= s.cards.length) s.finished = true;
    else s.index++;
  } else return;
  await save();
  await render();
}
async function run(job: () => Promise<unknown>) {
  if (busy) return;
  busy = true;
  root.setAttribute("aria-busy", "true");
  holdControls();
  try {
    await job();
  } catch (e) {
    announceError(e);
  } finally {
    busy = false;
    root.removeAttribute("aria-busy");
    root.querySelectorAll<HTMLButtonElement>("[data-held]").forEach((b) => {
      delete b.dataset.held;
      b.disabled = false;
    });
    if (identityDirty) {
      identityDirty = false;
      if ((await ownerId()) !== owner) await restore();
    }
    if (navigationPending) {
      navigationPending = false;
      await route();
    }
  }
}
root.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-a]");
  if (b) {
    e.preventDefault();
    void run(() => action(b.dataset.a!));
  }
});
root.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = (e.target as HTMLElement).id;
  void run(async () => {
    if (id === "account") {
      msg(signup ? "Creating account…" : "Signing in…");
      await account(value("email"), el("password")!.value, signup);
      return restore();
    }
    if (id === "profileForm") {
      const p = {
        name: value("name"),
        age: value("age"),
        style:
          root.querySelector<HTMLInputElement>('[name="style"]:checked')
            ?.value || "",
        cloud: el("cloud")!.checked,
      };
      if (!isNumericAge(p.age)) throw Error("Enter your age in whole years.");
      if (!p.name || !styles.includes(p.style))
        throw Error("Enter your name and choose a study style.");
      if (judge) {
        const address = value("judgeAddress");
        if (address) await saveJudgeAddress(owner, address);
        else if (p.cloud && !savedAddress(owner)) throw Error(setupHint);
      }
      await putRecords(profile ? [[profileKey(owner), p]] : [[profileKey(owner), p], [tourKey(owner), 0]]);
      profile = p;
      if (location.hash === "#profile") history.replaceState(null, "", "#home");
      return restore();
    }
    if (id === "setupForm") return begin();
    if (id === "replyForm") return send();
    if (id === "writtenForm") {
      const c = session!.cards[session!.index];
      c.response = value("written");
      c.revealed = true;
      await save();
      await render();
    }
  });
});
root.addEventListener("change", (e) => {
  const input = e.target as HTMLInputElement;
  if (input.id === "pageNumber") {
    void run(() => pageTo(Number(input.value) - 1));
    return;
  }
  if (!["contextImages", "roughImages"].includes(input.id)) return;
  const files = Array.from(input.files || []);
  void run(async () => {
    remember();
    if (input.id === "roughImages" && value("pageText")) {
      const text = value("pageText");
      roughPages.push({ title: text.slice(0, 68), text });
    }
    const pages = await Promise.all(
      files.map(async (f) => ({
        title: f.name,
        text: "",
        image: await imageURL(f),
      })),
    );
    if (input.id === "contextImages")
      setup.images.push(
        ...pages.map((p) => ({ label: p.title, text: "", image: p.image })),
      );
    else roughPages.push(...pages);
    await render();
  });
});
if (
  !native &&
  location.protocol !== "chrome-extension:" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("sw.js").catch(() => {});

void finishLaunch();
