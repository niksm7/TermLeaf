import { blank, current, now, source, type Book, type Source } from "./model";
import {
  activeActivity,
  activityNotes,
  newActivity,
  template,
  type ActivityMedia,
} from "./activity-model";
import { activityList, activityPage } from "./activity-ui";
import {
  finishCapture,
  mountSketch,
  readMedia,
  recording,
  startCapture,
} from "./activity-media";
type Context = {
  book: () => Book;
  books: () => Book[];
  select: (b: Book) => void;
  page: () => string;
  save: () => Promise<void>;
  nav: (p: string) => Promise<void>;
  render: () => void;
  notify: (s: string) => void;
  error: (e: unknown) => void;
  practise: (source: string) => Promise<void>;
};
const objections = [
  "Who might disagree, and what would their strongest reason be?",
  "Could a different explanation fit the same evidence?",
  "When might your proposal be difficult to put into practice?",
];
export function studio(c: Context) {
  let pinned: Source | undefined;
  const save = () => {
    const state = document.getElementById("saveState");
    if (state) state.textContent = "Saving…";
    return c.save();
  };
  const report = (msg: string) => {
    const p = document.getElementById("studioError");
    if (p) p.textContent = msg;
    else c.notify(msg);
  };
  const resetFocus = () =>
    document.getElementById("main")?.focus({ preventScroll: true });
  const mount = () => {
    const a = activeActivity(c.book());
    if (!a || c.page() !== "activity") return;
    const canvas = document.querySelector<HTMLCanvasElement>(
      "canvas[data-sketch]",
    );
    if (canvas) {
      const k = canvas.dataset.sketch!;
      mountSketch(canvas, a.media[k], (m) => {
        a.media[k] = m;
        void save().catch(c.error);
      });
    }
    for (const input of document.querySelectorAll<HTMLInputElement>(
      "[data-studio-file]",
    )) {
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        const k = input.dataset.studioFile!;
        const note = document.getElementById("studio-status-" + k);
        if (note) note.textContent = "Saving attachment…";
        try {
          const m = await readMedia(file),
            slot = template(a.kind).steps[a.step]?.slots?.find(
              (s) => s.key === k,
            );
          if (
            activeActivity(c.book()) !== a ||
            !slot ||
            c.page() !== "activity"
          )
            return;
          if (
            !m.mime.startsWith(slot.kind + "/") &&
            !(slot.kind === "video" && m.mime.startsWith("audio/"))
          )
            throw Error(
              "Choose a file that matches this part of the activity.",
            );
          a.media[k] = m;
          await save();
          c.render();
        } catch (e) {
          if (note) note.textContent = "";
          input.value = "";
          c.error(e);
        }
      };
    }
    for (const input of document.querySelectorAll<HTMLInputElement>(
      "[data-studio-field]",
    )) {
      input.oninput = () => {
        a.values[input.dataset.studioField!] = input.value;
        report("");
        void save().catch(c.error);
      };
    }
  };
  async function action(act: string, id: string) {
    if (act === "studioRecord" || act === "studioFilm") {
      if (recording()) {
        await finishCapture();
        return;
      }
      const a = activeActivity(c.book());
      if (!a) return;
      const media = template(a.kind).steps[a.step]?.slots?.find(
        (m) => m.key === id,
      );
      if (!media) return;
      const button = document.querySelector<HTMLButtonElement>(
        '[data-a="' + act + ":" + id + '"]',
      )!;
      const startPage = a.step;
      const onReady = async (m: ActivityMedia) => {
        a.media[id] = m;
        await save();
        if (c.page() === "activity" && a.step === startPage) c.render();
      };
      await startCapture(
        act === "studioFilm",
        onReady,
        (sec) => {
          button.textContent = "Stop recording";
          button.classList.add("recording");
          const note = document.getElementById("studio-status-" + id);
          if (note) note.textContent = sec + " / 60 seconds";
        },
        c.error,
      );
      return;
    }
    await finishCapture();
    if (act === "studioPick") {
      const [bookId, sourceId] = (
        document.querySelector<HTMLSelectElement>("#studioSourcePicker")
          ?.value || ""
      ).split("/");
      const book = c.books().find((b) => b.id === bookId);
      if (!book) return;
      const selected = book.sources.find((s) => s.id === sourceId);
      if (!selected) return;
      c.select(book);
      book.focus = sourceId;
      pinned = selected;
      await c.nav("gallery");
      return;
    }
    if (act === "studioGallery" || act === "studioSource") {
      pinned = act === "studioSource" ? current(c.book()) : undefined;
      return c.nav("gallery");
    }
    if (act === "studioOpen") {
      const book = c
        .books()
        .find((b) => b.activities?.some((a) => a.id === id));
      if (!book) return;
      c.select(book);
      book.activeActivity = id;
      return c.nav("activity");
    }
    if (act === "studioStart") {
      const spec = template(id);
      let b = c.book(),
        s = pinned;
      if (!s || !b.sources.some((v) => v.id === s?.id)) {
        s = source(spec.example, spec.material, spec.name, "Activity brief");
        b = blank(spec.example, spec.example, [s], "studio");
        c.books().push(b);
        c.select(b);
      }
      const a = newActivity(id, s.id);
      (b.activities ??= []).push(a);
      b.activeActivity = a.id;
      pinned = undefined;
      await save();
      return c.nav("activity");
    }
    const b = c.book(),
      a = activeActivity(b);
    if (!a) return;
    if (act === "studioRead" || act === "studioPractice") {
      b.focus = a.resultId || a.sourceId;
      if (act === "studioPractice") return c.practise(b.focus);
      return c.nav("reader");
    }
    if (act === "studioAgain" && a.resultId) {
      const fresh = newActivity(a.kind, a.sourceId);
      (b.activities ??= []).push(fresh);
      b.activeActivity = fresh.id;
      await save();
      return c.nav("activity");
    }
    if (a.resultId || c.page() !== "activity") return;
    const step = template(a.kind).steps[a.step];
    switch (act) {
      case "studioChallenge": {
        const idx = objections.indexOf(a.values.objection || "");
        a.values.objection = objections[(idx + 1) % objections.length];
        break;
      }
      case "studioTally":
        if (
          (id === "a" || id === "b") &&
          (a.values.trials || "").length < 10000
        )
          a.values.trials = (a.values.trials || "") + id;
        break;
      case "studioMap":
        if (
          ["Library", "Café", "Station", "School", "Park", "Museum"].includes(
            id,
          )
        )
          a.values.path = [
            ...(a.values.path || "").split(" → ").filter(Boolean).slice(-23),
            id,
          ].join(" → ");
        break;
      case "studioMapReset":
        a.values.path = "";
        break;
      case "studioUndo":
        a.values.trials = (a.values.trials || "").slice(0, -1);
        break;
      case "ink": {
        const canvas = document.querySelector<HTMLCanvasElement>(
          "canvas[data-sketch]",
        );
        if (canvas)
          canvas.dataset.ink = (
            { green: "#22513f", rust: "#a35132", blue: "#315b89" } as Record<
              string,
              string
            >
          )[id];
        document
          .querySelectorAll(".ink")
          .forEach((b) =>
            b.classList.toggle(
              "selected",
              b.getAttribute("data-a") === "ink:" + id,
            ),
          );
        return;
      }
      case "studioRemove":
        delete a.media[id];
        break;
      case "studioPrevious":
        a.step = Math.max(0, a.step - 1);
        break;
      case "studioNext": {
        const missing = step.fields.find(
          (f) =>
            !a.values[f.key]?.trim() ||
            (f.number && !Number.isFinite(Number(a.values[f.key]))),
        );
        if (missing) {
          report("Complete “" + missing.label + "” to continue.");
          document
            .querySelector<HTMLElement>(
              '[data-studio-field="' + missing.key + '"]',
            )
            ?.focus();
          return;
        }
        if (step.tool === "tally" && !a.values.trials) {
          report("Record at least one trial to continue.");
          return;
        }
        if (a.step === 2) {
          const spec = template(a.kind),
            result = source(
              spec.name + " · my work",
              activityNotes(a),
              spec.name,
              "My finished activity",
            );
          result.descriptionBy = "Learner";
          b.sources.push(result);
          a.resultId = result.id;
        }
        a.step++;
        break;
      }
      default:
        return;
    }
    a.at = now();
    c.render();
    await save();
    if (act === "studioNext" || act === "studioPrevious") {
      window.scrollTo(0, 0);
      resetFocus();
    }
  }
  return {
    action,
    mount,
    view: () =>
      c.page() === "gallery"
        ? activityList(c.books(), pinned)
        : activityPage(c.book()),
    stop: finishCapture,
  };
}
