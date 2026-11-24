import {
  activeActivity,
  activityNotes,
  measurement,
  template,
  templates,
  trialCounts,
  type Activity,
  type ActivityMedia,
} from "./activity-model";
import { liveSources, type Book, type Source } from "./model";
import { native } from "./native";
import { btn, esc, ref, icon } from "./ui";

function sectionLink(key: string, label: string, detail: string, mark: string) {
  return (
    '<button class="studio-link" data-a="' +
    esc(key) +
    '"><span class="studio-icon">' +
    icon(mark) +
    "</span><span><strong>" +
    esc(label) +
    "</strong><small>" +
    esc(detail) +
    '</small></span><span aria-hidden="true">›</span></button>'
  );
}
const marks: Record<string, string> = {
  investigate: "measure",
  debate: "debate",
  drawing: "write",
  drama: "drama",
  build: "build",
  maths: "maths",
  museum: "museum",
  language: "map",
};
export function activityList(books: Book[], pinned?: Source) {
  const row = (t: (typeof templates)[number]) =>
    sectionLink("studioStart:" + t.id, t.name, t.purpose, marks[t.id]);
  function attemptLabel(b: Book, a: Activity) {
    const attempts = (b.activities || []).filter(
      (other) => other.kind === a.kind && other.sourceId === a.sourceId,
    );
    return attempts.length > 1
      ? " · Attempt " + (attempts.findIndex((other) => other.id === a.id) + 1)
      : "";
  }
  const saved = books
    .flatMap((b) => (b.activities || []).map((a) => ({ a, b })))
    .sort((x, y) => y.a.at.localeCompare(x.a.at));
  return (
    '<section class="studio-page activity-index"><div class="studio-top">' +
    btn("nav:home", "Study desk", "plain compact", "back") +
    '</div><h1>Activities</h1><p class="studio-lede">' +
    (pinned
      ? "Use the source you selected in your notebook."
      : "Choose something to try. Your first attempt saves as you go.") +
    "</p>" +
    (pinned
      ? '<p class="source-line">' + ref(pinned) + "</p>"
      : '<details class="studio-picker"><summary>Use a source from my notebook</summary><label>Notebook source<select id="studioSourcePicker">' +
        books
          .flatMap((book) =>
            liveSources(book).map(
              (s) =>
                '<option value="' +
                esc(book.id) +
                "/" +
                esc(s.id) +
                '">' +
                esc(book.title) +
                " · " +
                esc(s.title) +
                "</option>",
            ),
          )
          .join("") +
        "</select></label>" +
        btn("studioPick", "Use selected source", "compact") +
        " " +
        btn("material", "Add my own material", "compact") +
        "</details>") +
    '<div class="studio-menu">' +
    templates.slice(0, 4).map(row).join("") +
    '</div><details class="studio-more"><summary>Explore four more activities</summary><div class="studio-menu">' +
    templates.slice(4).map(row).join("") +
    "</div></details>" +
    (saved.length
      ? '<h2>Your activities</h2><div class="studio-menu">' +
        saved
          .map(({ a, b }) =>
            sectionLink(
              "studioOpen:" + a.id,
              template(a.kind).name,
              b.title +
                attemptLabel(b, a) +
                " · " +
                (a.resultId
                  ? "Finished"
                  : template(a.kind).steps[a.step].title),
              marks[a.kind],
            ),
          )
          .join("") +
        "</div>"
      : "") +
    "</section>"
  );
}
export function player(m: ActivityMedia | undefined, label: string) {
  if (!m?.data) return "";
  const src = "data:" + esc(m.mime) + ";base64," + esc(m.data),
    name = esc(label);
  if (m.mime.startsWith("image/"))
    return '<img class="studio-image" alt="' + name + '" src="' + src + '">';
  const tag = m.mime.startsWith("video/") ? "video" : "audio";
  return (
    "<" +
    tag +
    ' class="studio-player" controls playsinline preload="metadata" aria-label="' +
    name +
    '" src="' +
    src +
    '"></' +
    tag +
    ">"
  );
}
function slots(a: Activity) {
  const step = template(a.kind).steps[a.step];
  return (step.slots || [])
    .map((slot) => {
      const k = slot.key;
      const acceptable =
        slot.kind === "image"
          ? "image/png,image/jpeg,image/webp"
          : slot.kind === "audio"
            ? "audio/*"
            : "video/*,audio/*";
      const upload =
        '<label class="studio-upload">' +
        (slot.kind === "image"
          ? "Add a picture"
          : slot.kind === "video"
            ? "Film or attach a take"
            : "Attach audio") +
        '<input data-studio-file="' +
        k +
        '" type="file" accept="' +
        acceptable +
        '"></label>';
      return (
        '<section class="studio-medium"><h3>' +
        esc(slot.label) +
        "</h3>" +
        player(a.media[k], slot.label) +
        (step.tool === "sketch"
          ? '<canvas class="studio-canvas" data-sketch="' +
            k +
            '" width="820" height="360" aria-label="Drawing area. Alternatively, attach an image or use the written description."></canvas><div class="chips">' +
            btn("ink:green", "Forest ink", "compact ink selected") +
            btn("ink:rust", "Clay ink", "compact ink") +
            btn("ink:blue", "Blue ink", "compact ink") +
            "</div>"
          : "") +
        '<div class="actions">' +
        (slot.kind !== "image"
          ? btn("studioRecord:" + k, "Record voice", "compact", "mic")
          : "") +
        (slot.kind === "video" && !native
          ? btn("studioFilm:" + k, "Record video", "compact")
          : "") +
        upload +
        (a.media[k]?.data
          ? btn("studioRemove:" + k, "Remove media", "plain compact")
          : "") +
        '</div><small role="status" id="studio-status-' +
        k +
        '"></small></section>'
      );
    })
    .join("");
}
function previousMedia(a: Activity, keys: string[]) {
  return keys
    .filter((k) => a.media[k]?.data)
    .map((k) => {
      const slot = template(a.kind)
        .steps.flatMap((s) => s.slots || [])
        .find((s) => s.key === k)!;
      return (
        '<figure class="studio-figure"><figcaption>' +
        esc(slot.label) +
        "</figcaption>" +
        player(a.media[k], slot.label) +
        "</figure>"
      );
    })
    .join("");
}
function tool(a: Activity) {
  const v = a.values,
    step = template(a.kind).steps[a.step];
  if (step.tool === "challenge")
    return (
      '<div class="studio-tool">' +
      btn("studioChallenge", "Draw an objection", "compact", "debate") +
      "</div>"
    );
  if (step.tool === "cue")
    return (
      '<aside class="studio-tool"><strong>Scene partner</strong><p>' +
      esc(v.cue) +
      "</p>" +
      previousMedia(a, a.step === 2 ? ["cue", "take1"] : ["cue"]) +
      "</aside>"
    );
  if (step.tool === "sketch" && a.step === 1)
    return previousMedia(a, ["before"]);
  if (step.tool === "map")
    return (
      (v.route &&
        '<div class="studio-tool"><strong>Trace the practice map</strong><div class="studio-map">' +
          ["Library", "Café", "Station", "School", "Park", "Museum"]
            .map((place) =>
              btn(
                "studioMap:" + place,
                place,
                v.path?.split(" → ").at(-1) === place ? "sel" : "",
              ),
            )
            .join("") +
          "</div><small>" +
          esc(v.path || "Tap each place you pass.") +
          "</small>" +
          btn("studioMapReset", "Clear route", "plain compact") +
          "</div>") +
      '<aside class="studio-tool"><strong>My first directions</strong><p>' +
      esc(v.directions) +
      "</p>" +
      previousMedia(a, ["directions"]) +
      "</aside>"
    );
  if (step.tool === "tally") {
    const { first, second, total } = trialCounts(a);
    return (
      '<div class="studio-tool"><div class="studio-tallies">' +
      btn("studioTally:a", v.outcomeA + " · " + first) +
      btn("studioTally:b", v.outcomeB + " · " + second) +
      '</div><small aria-live="polite">' +
      total +
      " trials recorded</small> " +
      btn("studioUndo", "Undo last trial", "plain compact") +
      "</div>"
    );
  }
  if (a.step === 2 && a.kind === "drawing")
    return (
      '<div class="studio-pair">' +
      previousMedia(a, ["before", "after"]) +
      "</div>"
    );
  if (a.step === 2 && (a.kind === "investigate" || a.kind === "maths"))
    return '<p class="studio-tool">' + esc(measurement(a)) + "</p>";
  if (a.step === 2 && a.kind === "debate")
    return (
      '<blockquote class="studio-tool">' + esc(v.objection) + "</blockquote>"
    );
  if (a.step === 2 && a.kind === "build")
    return (
      '<aside class="studio-tool"><strong>First test</strong><p>' +
      esc(v.test) +
      "</p>" +
      previousMedia(a, ["prototype"]) +
      "</aside>"
    );
  return "";
}
export function feedbackCard(
  f: NonNullable<Activity["feedback"]>,
  source: Source,
  link = true,
) {
  return (
    '<div class="studio-source"><strong>A change to try</strong><p>' +
    esc(f.next) +
    "</p><strong>Still to check</strong><p>" +
    esc(f.question) +
    "</p><blockquote>" +
    esc(f.quote) +
    "</blockquote>" +
    (link ? ref(source) : esc(source.locator)) +
    "<small>" +
    esc(f.route) +
    "</small></div>"
  );
}
export function activityPage(b: Book) {
  const a = activeActivity(b);
  if (!a) return activityList([b]);
  const spec = template(a.kind),
    s = b.sources.find((s) => s.id === a.sourceId)!;
  const coaching =
    (a.feedback ? feedbackCard(a.feedback, s) : "") +
    (a.step > 0
      ? btn(
          "activityCoach",
          a.feedback ? "Review my revision" : "Get feedback on my work",
          "compact",
          "write",
        )
      : "");
  const header =
    '<section class="studio-page"><div class="studio-top">' +
    btn("studioGallery", "All activities", "plain compact", "back") +
    '<span class="studio-save" id="saveState">Saved on this device</span></div>';
  if (a.resultId) {
    const v = a.values;
    const exhibit =
      a.kind === "museum"
        ? '<article class="studio-exhibit">' +
          player(a.media.object, "Exhibit object") +
          "<h2>" +
          esc(v.object) +
          "</h2><p>" +
          esc(v.label) +
          "</p><small>" +
          esc(v.credit) +
          "</small>" +
          player(a.media.guide, "Audio guide") +
          "</article>"
        : "";
    return (
      header +
      '<span class="studio-kicker">' +
      esc(spec.name) +
      ' · Finished</span><h1>Your finished work</h1><p class="studio-lede">' +
      esc(s.title) +
      "</p>" +
      exhibit +
      coaching +
      '<section class="studio-paper"><p class="studio-notes">' +
      esc(activityNotes(a)) +
      '</p><div class="studio-pair">' +
      (exhibit ? "" : previousMedia(a, Object.keys(a.media))) +
      '</div></section><div class="actions">' +
      btn("studioRead", "Open in notebook", "primary", "book") +
      btn("studioPractice", "Practise from this", "compact", "practice") +
      btn("studioAgain", "Try it again", "compact") +
      btn("studioGallery", "Choose another activity", "plain compact") +
      '</div><details class="studio-source"><summary>Leave myself a note for next time</summary><label>My next step<textarea maxlength="240" data-studio-field="nextTime">' +
      esc(v.nextTime) +
      "</textarea></label></details></section>"
    );
  }
  const step = spec.steps[a.step];
  return (
    header +
    '<span class="studio-kicker">' +
    esc(spec.name) +
    " · Step " +
    (a.step + 1) +
    ' of 3</span><div class="studio-progress" aria-hidden="true">' +
    spec.steps
      .map((_, i) => '<i class="' + (i <= a.step ? "filled" : "") + '"></i>')
      .join("") +
    "</div><h1>" +
    esc(step.title) +
    '</h1><p class="studio-lede">' +
    esc(step.direction) +
    '</p><details class="studio-source" ' +
    (a.step === 0 ? "open" : "") +
    "><summary>" +
    esc(s.title) +
    "</summary><p>" +
    esc(s.text) +
    "</p>" +
    ref(s) +
    '</details><div class="studio-paper">' +
    tool(a) +
    step.fields
      .map(
        (f) =>
          "<label>" +
          esc(f.label) +
          (f.number
            ? '<input type="number" step="any" inputmode="decimal" data-studio-field="' +
              f.key +
              '" value="' +
              esc(a.values[f.key]) +
              '">'
            : '<textarea data-studio-field="' +
              f.key +
              '" maxlength="2500" rows="2" placeholder="' +
              esc(f.hint || "") +
              '">' +
              esc(a.values[f.key]) +
              "</textarea>") +
          "</label>",
      )
      .join("") +
    slots(a) +
    '<p id="studioError" class="studio-err" role="alert"></p><div class="actions">' +
    btn(
      "studioNext",
      a.step === 2 ? "Finish activity" : "Save and continue",
      "primary",
    ) +
    (a.step ? btn("studioPrevious", "Previous step", "plain compact") : "") +
    "</div>" +
    coaching +
    "</div></section>"
  );
}
