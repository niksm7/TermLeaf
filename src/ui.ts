import {
  current,
  liveSources,
  rows,
  marked,
  activeTest,
  type Book,
  type Source,
  type Item,
} from "./model";
export const esc = (v: unknown) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const path: Record<string, string> = {
  desk: "M3 10 12 3l9 7v10H3z M9 20v-7h6v7",
  book: "M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2z M12 6v15",
  practice: "M5 4h14v16H5z M8 9l2 2 4-5 M9 16h6",
  mic: "M9 5a3 3 0 016 0v6a3 3 0 01-6 0z M5 10a7 7 0 0014 0 M12 17v4 M8 21h8",
  offline: "M12 2v12m-5-5 5 5 5-5 M4 15v5h16v-5",
  plus: "M12 4v16 M4 12h16",
  pin: "M7 3h10l-2 5 3 5H6l3-5z M12 13v8",
  write: "m4 16 12-12 4 4L8 20l-5 1z",
  leaf: "M3 19Q2 4 20 3q1 16-14 15 M4 20 15 9",
  clock: "M12 3a9 9 0 100 18 9 9 0 000-18 M12 7v6l4 2",
  file: "M5 2h9l5 5v15H5z M14 2v6h5",
  back: "m14 5-7 7 7 7",
  volume: "M4 9h4l5-5v16l-5-5H4z M16 8q4 4 0 8",
  check: "m4 12 5 5L20 6",
};
export const icon = (n: string) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  (path[n] || path.book) +
  '"/></svg>';
export const btn = (a: string, label: string, cls = "", i = "") =>
  '<button type="button" data-a="' +
  esc(a) +
  '" class="' +
  cls +
  '">' +
  (i ? icon(i) : "") +
  esc(label) +
  "</button>";
export const ref = (s: Source) =>
  btn(
    "cite:" + s.id,
    s.locator + " · v" + s.version,
    "source-ref compact",
    "pin",
  );
export const navItems = [
  ["home", "Study desk", "desk"],
  ["reader", "Notebook", "book"],
  ["practice", "Practice", "practice"],
  ["rehearse", "Rehearse", "mic"],
  ["offline", "Offline copy", "offline"],
];
export function shell(page: string, body: string, b: Book, online: boolean) {
  const nav = (mobile = false) =>
    navItems
      .map(([a, l, i]) =>
        btn(
          "nav:" + a,
          mobile
            ? {
                home: "Desk",
                reader: "Read",
                rehearse: "Speak",
                offline: "Offline",
              }[a] || l
            : l,
          "navbtn " + (page === a ? "active" : ""),
          i,
        ),
      )
      .join("");
  const brand = '<img src="brand/termleaf-mark.svg" alt="">Termleaf';
  return (
    '<div class="layout"><aside class="side"><div class="brand">' +
    brand +
    '</div><nav aria-label="Notebook navigation" class="navgroup">' +
    nav() +
    '</nav><div class="sidefoot"><span class="status network">' +
    (online ? "Connected" : "Offline") +
    '</span><br>Personal study space</div></aside><div class="workspace"><header class="bar"><span class="desktopcrumb">My workspace &nbsp; / &nbsp; ' +
    esc(page === "home" ? "Study desk" : b.title) +
    '</span><span class="brand mobile-brand">' +
    brand +
    '</span><small class="mobile-state network">' +
    (online ? "Connected" : "Offline") +
    "</small>" +
    btn("nav:offline", "Offline copy", "plain compact", "offline") +
    '</header><main id="main" tabindex="-1" class="content">' +
    body +
    '</main></div><nav class="mobile-nav" aria-label="Study navigation">' +
    nav(true) +
    "</nav></div>"
  );
}
export function home(b: Book, books: Book[], started: boolean) {
  const card = (a: string, i: string, t: string, desc: string) =>
    '<button class="card" data-a="' +
    esc(a) +
    '"><span class="iconBox">' +
    icon(i) +
    "</span><strong>" +
    esc(t) +
    '</strong><span class="muted">' +
    esc(desc) +
    "</span></button>";
  return (
    '<div class="headrow"><div><div class="eyebrow">Personal workspace</div><h1>Your study desk</h1></div>' +
    btn("material", "Use my material", "", "plus") +
    '</div><section class="hero"><div class="heroBody"><div class="eyebrow">' +
    esc(started ? "Last open notebook" : "Science notebook · sample lesson") +
    "</div><h2>" +
    esc(b.question) +
    "</h2><p>" +
    esc(
      started
        ? (b.plan || b.draft || "Return to your sources and saved work.").slice(
            0,
            150,
          )
        : "Read a figure, put an idea into your own words, and check it against the evidence.",
    ) +
    '</p><div class="actions">' +
    btn(
      "start",
      started ? "Continue where I stopped" : "Try a sample lesson",
      "primary",
      "book",
    ) +
    '</div></div><img src="brand/heat-loss-cups.webp" alt="A covered cup beside an open cup" ' +
    (b.theme === "cooling" ? "" : "hidden") +
    '></section><div class="sectionhead"><h2>Your notebooks</h2></div><div class="cards">' +
    books
      .map((v) =>
        card(
          "open:" + v.id,
          "book",
          v.title,
          liveSources(v).length +
            " sources · " +
            (v.draft ? "Explanation saved" : "Ready to study"),
        ),
      )
      .join("") +
    (books.some((v) => v.theme === "history")
      ? ""
      : card(
          "history",
          "file",
          "Merewick market",
          "Try a history oral defence",
        )) +
    card(
      "import",
      "offline",
      "Open an offline copy",
      "Bring a notebook from another device",
    ) +
    "</div>"
  );
}
export function figure(s: Source) {
  const r = rows(s);
  if (!r.length) return "";
  const w = 440,
    h = 162;
  const max = Math.max(1, ...r.flatMap((v) => v.slice(1))),
    min = Math.min(0, ...r.flatMap((v) => v.slice(1)));
  const tmin = Math.min(...r.map((v) => v[0])),
    tmax = Math.max(...r.map((v) => v[0]));
  const x = (t: number) => 34 + ((t - tmin) / Math.max(1, tmax - tmin)) * 335,
    y = (v: number) => h - 28 - ((v - min) / (max - min)) * 108;
  return (
    '<svg class="figure" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" role="img" aria-label="Cooling curves. Exact readings follow in the table.">' +
    [0, 0.5, 1]
      .map(
        (k) =>
          '<path d="M34 ' +
          y(min + k * (max - min)) +
          'H397" stroke="#dbe0d3"/>',
      )
      .join("") +
    [1, 2]
      .map(
        (k) =>
          '<polyline fill="none" stroke="' +
          (k === 1 ? "#3c7453" : "#ae6442") +
          '" stroke-width="3.5" points="' +
          r.map((v) => x(v[0]) + "," + y(v[k])).join(" ") +
          '"/>' +
          r
            .map(
              (v) =>
                '<circle cx="' +
                x(v[0]) +
                '" cy="' +
                y(v[k]) +
                '" r="4" fill="' +
                (k === 1 ? "#3c7453" : "#ae6442") +
                '"/>',
            )
            .join("") +
          '<text x="378" y="' +
          (y(r.at(-1)![k]) + (k === 1 ? -4 : 12)) +
          '" font-size="13" fill="#3f5345">' +
          (k === 1 ? "Covered" : "Open") +
          "</text>",
      )
      .join("") +
    r
      .map(
        (v) =>
          '<text x="' +
          x(v[0]) +
          '" y="156" text-anchor="middle" font-size="13" fill="#516153">' +
          v[0] +
          " min</text>",
      )
      .join("") +
    '</svg><table class="table"><thead><tr><th>Time</th><th>Covered</th><th>Open</th></tr></thead><tbody>' +
    r
      .map(
        ([t, c, o]) =>
          "<tr><td>" +
          t +
          " min</td><td>" +
          c +
          " °C</td><td>" +
          o +
          " °C</td></tr>",
      )
      .join("") +
    "</tbody></table>"
  );
}
const safeMime = (v?: string) =>
  [
    "image/jpeg",
    "image/png",
    "image/webp",
    "audio/mp4",
    "audio/webm",
    "audio/ogg",
    "audio/webm;codecs=opus",
    "audio/wav",
    "application/pdf",
  ].includes(v || "")
    ? v
    : "application/octet-stream";
export const media = (s: Source) =>
  s.kind === "pdf" && s.preview
    ? '<img class="art" alt="' +
      esc(s.text.slice(0, 250)) +
      '" src="data:image/png;base64,' +
      esc(s.preview) +
      '">'
    : s.asset && s.kind === "image"
      ? '<img class="art" alt="' +
        esc(s.text) +
        '" src="data:' +
        safeMime(s.mime) +
        ";base64," +
        esc(s.asset) +
        '">'
      : s.asset && s.kind === "audio"
        ? audio(s.asset, s.mime)
        : "";
export const audio = (a: string, m?: string) =>
  '<audio controls preload="none" src="data:' +
  safeMime(m) +
  ";base64," +
  esc(a) +
  '"></audio>';
export function evidence(s: Source) {
  return (
    '<div class="eyebrow">' +
    esc(s.kind === "figure" ? "Experiment results" : s.topic) +
    "</div><h2>" +
    esc(s.title) +
    '</h2><div class="sourcemeta">' +
    esc(s.locator) +
    " · Version " +
    s.version +
    "</div>" +
    media(s) +
    (s.kind === "figure" && rows(s).length
      ? figure(s)
      : "<blockquote>" +
        esc(s.text || "Add a description to study this source.") +
        "</blockquote>")
  );
}
export function reader(b: Book) {
  const s = current(b);
  return (
    '<div class="page-title"><div class="eyebrow">' +
    esc(b.title) +
    "</div><h1>" +
    esc(b.question) +
    '</h1></div><div class="between"><div class="tabs" aria-label="Saved sources">' +
    liveSources(b)
      .map((v) => btn("source:" + v.id, v.title, v.id === s.id ? "sel" : ""))
      .join("") +
    "</div>" +
    btn("add", "Add source", "compact", "plus") +
    '</div><div class="reader"><section class="paper">' +
    evidence(s) +
    '<div class="actions">' +
    ref(s) +
    (liveSources(b).length > 1
      ? btn("compare", "Compare sources", "compact plain")
      : "") +
    btn("revise", "New version", "compact plain") +
    btn("versions", "Version history", "compact plain") +
    '</div></section><section class="work"><div class="eyebrow">Your work</div><h2>Explain it</h2>' +
    (b.draftSource && b.draft
      ? '<div class="pillrow"><small>Explanation linked to</small>' +
        ref(b.sources.find((s) => s.id === b.draftSource) || s) +
        "</div>"
      : "") +
    '<label for="draft">How would you answer the question?</label><textarea id="draft" placeholder="Write your explanation here…">' +
    esc(b.draft) +
    '</textarea><small id="saveState">' +
    (b.draft ? "Saved on this device" : "Your words save as you type.") +
    '</small><div class="actions">' +
    btn("nav:practice", "Practice this", "primary", "practice") +
    btn("nav:rehearse", "Say it aloud", "", "mic") +
    '</div><div class="sub">' +
    btn("study", "Understand this source", "plain compact", "book") +
    btn("writingReview", "Review my explanation", "plain compact", "write") +
    btn("ai", "Ask about this source", "plain compact", "leaf") +
    "</div>" +
    b.suggestions
      .map(
        (v) =>
          '<p class="quote">' +
          esc(v.text) +
          "</p><small>" +
          esc(v.route) +
          "</small>" +
          ref(b.sources.find((s) => s.id === v.source)!),
      )
      .join("") +
    '</section></div><details class="sectionhead paper"><summary>My next session</summary><label>What will you do next?<input id="plan" value="' +
    esc(b.plan) +
    '" placeholder="A question to take back to class"></label><label>Review on<input id="due" type="date" value="' +
    esc(b.due) +
    '"></label></details>'
  );
}
export const title = (k: string, t: string, p = "") =>
  '<div class="page-title"><div class="eyebrow">' +
  esc(k) +
  "</div><h1>" +
  esc(t) +
  "</h1>" +
  (p ? "<p>" + esc(p) + "</p>" : "") +
  "</div>";
export function practice(b: Book, setup: boolean, otherBooks = false) {
  const t = activeTest(b);
  let o = title(
    b.title,
    "Practice",
    t && !setup ? "" : "Build a set from your saved sources.",
  );
  if (!t || setup)
    return (
      o +
      '<section class="paper centerpanel"><h2>Choose your material</h2><fieldset><legend>Sources</legend>' +
      liveSources(b)
        .map(
          (s) =>
            '<label class="check"><input type="checkbox" name="src" value="' +
            esc(s.id) +
            '" checked>' +
            esc(s.title) +
            "</label>",
        )
        .join("") +
      "</fieldset>" +
      (otherBooks
        ? btn(
            "includeBooks",
            "Include sources from another notebook",
            "compact plain",
          )
        : "") +
      '<div class="cards"><label>Format<select id="mode"><option>Mixed test</option><option>Flashcards</option></select></label><label>Question limit<select id="length"><option>1</option><option selected>3</option><option>5</option><option>10</option></select></label></div><small id="coverage"></small><div>' +
      btn("build", "Start practice", "primary", "practice") +
      " " +
      btn("freshSet", "Fresh questions on this device", "compact") +
      "</div></section>"
    );
  const it = t.items[t.index],
    sources = (i: Item) =>
      i.sources.map((id) => ref(b.sources.find((v) => v.id === id)!)).join(" ");
  if (t.submitted) {
    const scored = t.items.filter(
      (i) =>
        i.kind !== "short" &&
        !t.flags.includes(i.id) &&
        t.mode !== "Flashcards",
    );
    const available = new Set(
        b.sources
          .filter((s) => t.selection.includes(s.id) && s.text.trim())
          .map((s) => s.topic),
      ),
      sampled = new Set(
        t.items.flatMap((i) =>
          i.sources.map((id) => b.sources.find((s) => s.id === id)!.topic),
        ),
      );
    const omitted = [...available].filter((v) => !sampled.has(v));
    return (
      o +
      '<section class="paper centerpanel"><small>' +
      sampled.size +
      " of " +
      available.size +
      " selected topics sampled" +
      (omitted.length ? " · Left out: " + esc(omitted.join(", ")) : "") +
      '</small><div class="eyebrow">Saved attempt</div><h2>Practice review</h2><p>' +
      esc(
        scored.length
          ? scored.filter((i) => marked(i, t.answers[i.id] || "")).length +
              " of " +
              scored.length +
              " checked answers correct."
          : "Review your answer against the source.",
      ) +
      "</p>" +
      t.items
        .map(
          (i, n) =>
            '<article class="smallstack sub"><strong>' +
            String(n + 1) +
            ". " +
            esc(i.question) +
            "</strong><span>Your answer · " +
            esc(t.answers[i.id] || t.ratings[i.id] || "Skipped") +
            '</span><p class="note">' +
            esc(i.guide) +
            "</p><div>" +
            sources(i) +
            "</div><small>" +
            esc(
              t.flags.includes(i.id)
                ? "Flagged · excluded from score"
                : i.kind === "short"
                  ? "Self-review"
                  : t.mode === "Flashcards"
                    ? "Self-rated"
                    : "Checked against source key",
            ) +
            '</small><div class="chips">' +
            btn(
              "flag:" + i.id,
              t.flags.includes(i.id) ? "Remove flag" : "Dispute answer",
              "compact",
            ) +
            btn("oral:" + i.id, "Rehearse this", "compact") +
            "</div></article>",
        )
        .join("") +
      '<div class="actions">' +
      btn("retry", "Retry a concept", "primary") +
      btn("setup", "New set") +
      (b.tests.length > 1
        ? btn("attempts", "Earlier attempts", "compact")
        : "") +
      "</div></section>"
    );
  }
  return (
    o +
    '<section class="paper centerpanel"><div class="between"><span class="tag">' +
    esc(it.provenance) +
    "</span><small>Question " +
    (t.index + 1) +
    " of " +
    t.items.length +
    "</small></div><h2>" +
    esc(it.question) +
    "</h2>" +
    (t.mode === "Flashcards"
      ? t.revealed
        ? '<p class="note">' +
          esc(it.guide) +
          '</p><div class="actions">' +
          btn("rate:recalled", "I recalled it", "primary") +
          btn("rate:again", "Study again") +
          "</div>"
        : btn("reveal", "Reveal answer", "primary")
      : (it.choices
          ? "<fieldset><legend>Your choice</legend>" +
            it.choices
              .map(
                (c) =>
                  '<label class="check"><input type="radio" name="choice" value="' +
                  esc(c) +
                  '" ' +
                  (t.answers[it.id] === c ? "checked" : "") +
                  ">" +
                  esc(c) +
                  "</label>",
              )
              .join("") +
            "</fieldset>"
          : "<label>Your answer" +
            (it.kind === "number"
              ? '<input id="answer" inputmode="decimal" value="' +
                esc(t.answers[it.id] || "") +
                '">'
              : '<textarea id="answer">' +
                esc(t.answers[it.id] || "") +
                "</textarea>") +
            "</label>") +
        '<div class="actions">' +
        btn(
          "next",
          t.index === t.items.length - 1
            ? "Finish practice"
            : "Save and continue",
          "primary",
        ) +
        btn("skip", "Skip") +
        "</div>") +
    '<div class="sub pillrow">' +
    sources(it) +
    "</div><small>Topics in this set · " +
    esc(
      [
        ...new Set(
          t.items.flatMap((i) =>
            i.sources.map((id) => b.sources.find((s) => s.id === id)!.topic),
          ),
        ),
      ].join(", "),
    ) +
    "</small>" +
    btn("setup", "Choose another set", "compact plain") +
    (b.tests.length > 1 ? btn("attempts", "Earlier attempts", "compact") : "") +
    "</section>"
  );
}
export function rehearsal(b: Book) {
  const s = current(b);
  return (
    title(b.title, "Say it aloud") +
    '<div class="reader"><section class="paper"><div class="eyebrow">Your prompt</div><h2>' +
    esc(b.rehearsing || b.question) +
    "</h2>" +
    ref(s) +
    '<div class="smallstack sub"><h3>Record or type a take</h3><small>Record up to 90 seconds, or type your words below.</small><div class="chips">' +
    btn("record", "Record", "", "mic") +
    '<span id="timer" role="status"></span></div><small id="speechState">Checking local speech…</small><div id="speechButton" hidden>' +
    btn(
      "speech",
      b.pendingAudio
        ? "Transcribe on this device"
        : "Record with local captions",
      "compact",
    ) +
    "</div>" +
    (b.pendingAudio
      ? audio(b.pendingAudio, b.pendingMime) +
        btn(
          "transcriptionConsent",
          "Transcribe with cloud permission",
          "compact",
        ) +
        btn("discardAudio", "Delete recording", "compact")
      : "") +
    '<label>Review my words<textarea id="transcript" placeholder="Type or correct the words you want to review…">' +
    esc(b.rehearsal) +
    "</textarea></label>" +
    btn("feedback", "Confirm words and get feedback", "primary") +
    '</div></section><section class="work"><div class="eyebrow">Saved on this device</div><h2>Your takes</h2>' +
    (b.takes.length
      ? [...b.takes]
          .reverse()
          .map(
            (t, j) =>
              '<article class="smallstack sub"><strong>Take ' +
              (b.takes.length - j) +
              '</strong><blockquote class="quote">' +
              esc(t.text) +
              "</blockquote>" +
              (t.audio ? audio(t.audio, t.mime) : "") +
              "<small>Prepared rubric · self-check</small><p>" +
              esc(t.feedback) +
              "</p>" +
              (t.aiReview
                ? '<div class="note smallstack"><strong>' +
                  esc(t.aiReview.status) +
                  "</strong><small>" +
                  esc(t.aiReview.route) +
                  "</small><p>Your words · " +
                  esc(t.aiReview.words) +
                  "</p><p>Source · " +
                  esc(t.aiReview.quote) +
                  "</p><p>" +
                  esc(t.aiReview.next) +
                  "</p><p>" +
                  esc(t.aiReview.followup) +
                  "</p></div>"
                : "") +
              ref(b.sources.find((v) => v.id === t.source)!) +
              (t.challenged ? "<small>Feedback challenged</small>" : "") +
              '<div class="chips">' +
              btn("again:" + t.id, "Try again", "compact") +
              btn("reviewTake:" + t.id, "Review with AI", "compact") +
              btn("challenge:" + t.id, "Challenge", "compact") +
              btn("deleteTake:" + t.id, "Delete take", "compact") +
              "</div></article>",
          )
          .join("")
      : "<p>After your first take, compare your words with the source and try one change.</p>") +
    "</section></div>"
  );
}
export function offline(b: Book) {
  return (
    title(
      b.title,
      "Keep for offline",
      "Choose what travels with your notebook.",
    ) +
    '<section class="paper centerpanel"><h2>Offline copy</h2><div class="smallstack">' +
    b.sources
      .map((s) => "<span>" + esc(s.title) + " · v" + s.version + "</span>")
      .join("") +
    '</div><label class="check"><input type="checkbox" id="includeMedia" checked>Include images and audio</label><small id="size">Measuring notebook…</small><div class="actions">' +
    btn("export", "Verify and save copy", "primary", "offline") +
    btn("import", "Open a copy") +
    '</div><div class="sub smallstack"><strong>Available on this device</strong><span>Sources, saved writing, prepared exercises and typed rehearsal</span><small id="offlineShell">Checking offline app files…</small><small id="modelStatus">Checking model availability…</small></div><details class="sub"><summary>Shared device</summary><div class="actions">' +
    btn("readingSize", "Change reading size", "compact") +
    btn("clear", "Clear saved notebooks", "compact") +
    "</div></details></section>"
  );
}
