import { esc, icon, btn } from "./ui";
import {
  modes,
  isNumericAge,
  styles,
  type Profile,
  type Volume,
  type Lesson,
  type Mode,
  type Evidence,
} from "./shelf";
export { esc, icon, btn };
export const choice = (value: string, current: string) =>
  "<option" +
  (value === current ? " selected" : "") +
  ">" +
  esc(value) +
  "</option>";
export const brand =
  '<span class="brand"><img src="brand/termleaf-mark.svg" alt="">Termleaf</span>';
export const header = (p?: Profile) =>
  '<header class="top"><div class="bar">' +
  (p
    ? '<button data-a="home" class="brand-btn" aria-label="Termleaf study desk">' +
      brand +
      "</button>"
    : brand) +
  '<div class="tools"><span class="network"></span>' +
  (p
    ? '<button class="avatar" data-a="profile" aria-label="Your profile">' +
      esc(Array.from(p.name)[0]) +
      "</button>"
    : "") +
  "</div></div></header>";

export function authView(signup: boolean, emailOpen: boolean) {
  return (
    '<div class="studio-welcome"><div class="welcome-print" aria-hidden="true"><img src="studio-book.webp" alt=""></div>' +
    '<section class="welcome-options"><h1>Open your study desk</h1><button type="button" data-a="google" class="google-signin"><img src="google-g.png" width="20" height="20" alt="">Continue with Google</button>' +
    '<details class="email-panel" ' +
    (emailOpen ? "open" : "") +
    "><summary>" +
    icon("mail") +
    'Continue with email</summary><form id="account" class="stack"><h2>' +
    (signup ? "Create an account" : "Sign in") +
    '</h2><label>Email<input type="email" id="email" autocomplete="email" required></label><label>Password<input id="password" type="password" minlength="6" autocomplete="' +
    (signup ? "new-password" : "current-password") +
    '" required></label><button class="primary">' +
    (signup ? "Create account" : "Sign in") +
    "</button>" +
    btn(
      "auth-toggle",
      signup
        ? "Already have an account? Sign in"
        : "New here? Create an account",
      "link",
    ) +
    (signup ? "" : btn("reset", "Forgot password?", "link")) +
    "</form></details>" +
    btn("device", "Use a device profile", "device-entry", "offline") +
    "<small>Works offline. Anyone using this device profile can open its books.</small></section></div>"
  );
}
export function profileView(p?: Profile, earlier = false, judge = false, configured = false) {
  return (
    '<section class="onboard paper"><p class="eyebrow">' +
    (p ? "Your profile" : "Make this desk yours") +
    "</p><h1>" +
    (p ? "Your study style" : "How do you like to learn?") +
    '</h1><p>These choices shape your questions, explanations and practice.</p><form id="profileForm" class="stack"><label>What should we call you?<input id="name" autocomplete="given-name" maxlength="48" required value="' +
    esc(p?.name) +
    '" placeholder="Your first name or nickname"></label><label>Age in years<input id="age" type="number" inputmode="numeric" min="1" step="1" required value="' +
    (p && isNumericAge(p.age) ? esc(p.age) : "") +
    '"></label><fieldset><legend>Explain things to me…</legend><div class="pills">' +
    styles
      .map(
        (v) =>
          '<label><input type="radio" required name="style" value="' +
          v +
          '" ' +
          (p?.style === v ? "checked" : "") +
          "><span>" +
          v +
          "</span></label>",
      )
      .join("") +
    "</div></fieldset>" +
    (judge ? '<label>Judge setup URL<input id="judgeAddress" type="text" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="judgeHint"><small id="judgeHint">' +
      (configured ? "Saved on this device. Paste a replacement only if your instructions change." : "Paste the URL from your private testing instructions to enable online Gemini on this device.") +
      '</small></label>' : "") +
    '<label class="check"><input type="checkbox" id="cloud" ' +
    (p?.cloud ? "checked" : "") +
    '><span>Use online AI when needed<small>The private judging account can send selected material to Gemini. In Chill zone, sending a story turn also saves a caption of your drawing for offline use.</small></span></label><button class="primary">' +
    (p ? "Save profile" : "Open my study desk") +
    '</button></form><details class="offline-setup" id="deviceModel"><summary>Offline AI setup</summary><div class="offline-body" aria-live="polite">Checking this device…</div></details>' +
    (earlier
      ? btn(
          "bring-earlier",
          "Bring earlier notebooks to this profile",
          "soft",
          "book",
        )
      : "") +
    (p ? btn("tour-start", "Replay guided tour", "soft") : "") +
    btn("logout", p ? "Sign out" : "Back to sign-in", "link") +
    "</section>"
  );
}
export const destinations = [
  { id: "home", label: "Desk", icon: "desk" },
  { id: "library", label: "Library", icon: "library" },
  { id: "sessions", label: "Sessions", icon: "clock" },
];
export function navigationView(current: string) {
  return (
    '<nav class="desk-navigation" aria-label="Study navigation">' +
    destinations
      .map(
        (d) =>
          '<button type="button" data-a="tab-' +
          d.id +
          '" ' +
          (current === d.id ? 'aria-current="page"' : "") +
          ">" +
          icon(d.icon) +
          "<span>" +
          d.label +
          "</span></button>",
      )
      .join("") +
    "</nav>"
  );
}
const activityNames: Record<Mode, string> = {
  read: "Reading",
  debate: "Debate",
  oral: "Oral rehearsal",
  exam: "Exam practice",
  chill: "Chill zone",
};
const activityHints: Record<Mode, string> = {
  read: "",
  debate: "Build an argument",
  oral: "Practice out loud",
  exam: "Quizzes & flashcards",
  chill: "Draw & tell a story",
};
function sessionRows(lessons: Lesson[]) {
  return lessons
    .map(
      (s) =>
        '<button class="saved-row" data-a="session-' +
        esc(s.id) +
        '"><span class="saved-icon m-' +
        s.mode +
        '">' +
        icon(modes[s.mode].icon) +
        "</span><span><strong>" +
        esc(s.title) +
        "</strong><small>" +
        activityNames[s.mode] +
        (s.mode === "read"
          ? " · Page " + (s.page + 1)
          : s.finished
            ? " · Finished"
            : "") +
        "</small></span>" +
        icon("chevron") +
        "</button>",
    )
    .join("");
}
export function homeView(p: Profile, lessons: Lesson[], books: Volume[]) {
  const reading = lessons.find(
    (s) => s.mode === "read" && books.some((b) => b.id === s.books[0]),
  );
  const recent = lessons.filter(s => s.id !== reading?.id);
  const book =
    books.find((b) => b.id === reading?.books[0]) ||
    books.find((b) => b.id === "starter-tram") ||
    books.find((b) => b.sample) ||
    books[0];
  return (
    '<div class="desk-heading"><p>Hi, ' +
    esc(p.name) +
    '</p><h1>Study desk</h1></div><div class="studio-columns"><section class="reading-section"><div class="section-line"><h2>Reading</h2>' +
    btn("setup-read", "Choose a book", "text-action", "library") +
    "</div>" +
    (book
      ? '<button class="reading-feature" data-a="' +
        (reading ? "session-" + esc(reading.id) : "read-book-" + esc(book.id)) +
        '"><img class="feature-art" src="studio-book.webp" alt=""><span class="feature-content"><small>' +
        (reading
          ? "Continue reading"
          : book.sample
            ? "Sample book"
            : "On your shelf") +
        "</small><strong>" +
        esc(book.title) +
        '</strong><span class="page-meta">' +
        (reading
          ? "Page " + (reading.page + 1) + " of " + book.count
          : book.count + (book.count === 1 ? " page" : " pages")) +
        '</span><span class="feature-cta">' +
        (reading ? "Resume" : "Start reading") +
        icon("forward") +
        "</span></span></button>"
      : "") +
    '</section><section class="studio-activities"><div class="section-line"><h2>Study activities</h2></div><div class="activity-grid">' +
    (["debate", "oral", "exam", "chill"] as Mode[])
      .map(
        (id) =>
          '<button class="activity-tile m-' +
          id +
          '" data-a="setup-' +
          id +
          '"><span class="activity-mark" aria-hidden="true"><i></i><b></b></span><strong>' +
          activityNames[id] +
          "</strong><small>" +
          activityHints[id] +
          "</small></button>",
      )
      .join("") +
    "</div></section></div>" +
    (recent.length
      ? '<section class="recent"><div class="section-line"><h2>Recent sessions</h2>' +
        btn("tab-sessions", "View all", "text-action") +
        "</div>" +
        sessionRows(recent.slice(0, 2)) +
        "</section>"
      : "")
  );
}
export function libraryView(books: Volume[], lessons: Lesson[]) {
  return (
    '<div class="desk-heading"><h1>Library</h1><p>' +
    books.length +
    (books.length === 1 ? " book" : " books") +
    " on this device</p></div>" +
    '<div class="library-actions">' +
    btn("library-import", "Import a book", "primary", "plus") +
    btn("library-notebook", "Make a notebook", "soft", "write") +
    '</div><div class="library-list">' +
    books
      .map((b, i) => {
        const reading = lessons.find(
          (s) => s.mode === "read" && s.books[0] === b.id,
        );
        return (
          '<button class="volume-row" data-a="read-book-' +
          esc(b.id) +
          '"><span class="volume-cover cover-' +
          (i % 3) +
          '" aria-hidden="true"><i></i></span><span><strong>' +
          esc(b.title) +
          "</strong><small>" +
          (b.sample ? "Sample book · " : "") +
          (reading
            ? "Page " + (reading.page + 1) + " of " + b.count
            : b.count + (b.count === 1 ? " page" : " pages")) +
          "</small></span>" +
          icon("chevron") +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}
export function sessionsView(lessons: Lesson[]) {
  return (
    '<div class="desk-heading"><h1>Sessions</h1><p>' +
    (lessons.length ? "Most recent first" : "Your saved study sessions") +
    "</p></div>" +
    (lessons.length
      ? '<div class="session-list">' + sessionRows(lessons) + "</div>"
      : '<section class="empty-view">' +
        icon("clock") +
        "<h2>No sessions yet</h2><p>Open a book or start an activity. You can pick it up here later.</p>" +
        btn("tab-home", "Open study desk", "primary") +
        "</section>")
  );
}
export type Setup = {
  mode: Mode;
  selected: string[];
  topic: string;
  note: string;
  images: Evidence[];
  format: string;
  lookup: boolean;
  ranges: Record<string, string>;
  clip?: number;
  clipBook?: string;
};
export function setupView(d: Setup, books: Volume[]) {
  const read = d.mode === "read",
    chill = d.mode === "chill";
  return (
    btn("back-desk", "Desk", "back", "back") +
    '<section class="setup paper"><p class="eyebrow">' +
    (read
      ? "Reader"
      : d.mode === "oral"
        ? "Rehearsal"
        : d.mode === "exam"
          ? "Practice"
          : d.mode === "debate"
            ? "Conversation"
            : "Sketchbook") +
    "</p><h1>" +
    modes[d.mode].name +
    '</h1><form id="setupForm" class="stack">' +
    (chill
      ? '<label>Story idea <span class="optional">(optional)</span><input id="topic" value="' +
        esc(d.topic) +
        '" placeholder="A mouse walks into a lion’s cage"></label>'
      : (!read
          ? '<label>Topic or focus <span class="optional">(optional with books)</span><input id="topic" maxlength="240" value="' +
            esc(d.topic) +
            '" placeholder="' +
            (d.mode === "debate"
              ? "Should schools start later?"
              : "What would you like to practice?") +
            '"></label>'
          : "") +
        "<fieldset><legend>" +
        (read ? "Choose a book" : "Books to use") +
        '</legend><div class="shelf">' +
        books
          .map(
            (b) =>
              '<label class="book-option"><input name="book" type="' +
              (read ? "radio" : "checkbox") +
              '" value="' +
              esc(b.id) +
              '" ' +
              (d.selected.includes(b.id) ? "checked" : "") +
              '><span class="mini-book">' +
              icon("book") +
              "</span><span>" +
              esc(b.title) +
              "<small>" +
              b.count +
              (b.count === 1 ? " page" : " pages") +
              (b.sample ? " · Sample" : "") +
              "</small></span></label>",
          )
          .join("") +
        '</div><div class="actions">' +
        btn("import", "Import a book", "soft", "plus") +
        btn("rough", "Make a notebook", "soft", "write") +
        "</div></fieldset>" +
        (read
          ? ""
          : '<details class="context"><summary>Choose specific pages</summary><small>By default, use the first, middle, and last page from each selected book. Enter page numbers to focus your session.</small>' +
            books
              .map(
                (b) =>
                  "<label>" +
                  esc(b.title) +
                  " · " +
                  b.count +
                  ' pages<input data-range="' +
                  esc(b.id) +
                  '" value="' +
                  esc(d.ranges[b.id]) +
                  '" placeholder="For example, 2, 4–6"></label>',
              )
              .join("") +
            "</details>")) +
    '<details class="context" ' +
    (d.note || d.images.length ? "open" : "") +
    '><summary>Add context · text or images</summary><label>Notes<textarea id="note" placeholder="A question, a tricky detail, or notes from class">' +
    esc(d.note) +
    '</textarea></label><label class="file-button">' +
    icon("plus") +
    'Add images<input id="contextImages" type="file" accept="image/*" multiple></label>' +
    d.images
      .map(
        (v, i) =>
          '<div class="asset-row"><img alt="" src="' +
          esc(v.image) +
          '"><span>' +
          esc(v.label) +
          "</span>" +
          btn("remove-context-" + i, "Remove", "link") +
          "</div>",
      )
      .join("") +
    "</details>" +
    (d.mode === "exam"
      ? '<label>Practice format<select id="format">' +
        ["Mixed practice", "Multiple choice", "Written answers", "Flashcards"]
          .map((v) => choice(v, d.format))
          .join("") +
        "</select></label>"
      : "") +
    (d.mode === "debate"
      ? '<label class="check"><input type="checkbox" id="lookup" ' +
        (d.lookup ? "checked" : "") +
        "><span>Research this topic online<small>Look up the topic on Wikipedia and keep the sources for offline rounds.</small></span></label>"
      : "") +
    '<button class="primary">' +
    {
      read: "Open book",
      debate: "Begin debate",
      oral: "Start rehearsal",
      exam: "Start practice",
      chill: "Open sketchbook",
    }[d.mode] +
    "</button></form></section>"
  );
}
export function notebookView(
  pages: { title: string; text: string; image?: string }[],
  title: string,
) {
  return (
    btn("back-setup", "Back", "back", "back") +
    '<section class="paper setup"><p class="eyebrow">New notebook</p><h1>Gather your pages</h1><div class="stack"><label>Notebook title<input id="notebookTitle" maxlength="120" value="' +
    esc(title) +
    '"></label>' +
    pages
      .map(
        (p, i) =>
          '<div class="asset-row">' +
          (p.image ? '<img src="' + esc(p.image) + '" alt="">' : icon("file")) +
          "<span>" +
          esc(p.title) +
          "</span>" +
          btn("remove-page-" + i, "Remove", "link") +
          "</div>",
      )
      .join("") +
    '<label>Paste a page<textarea id="pageText" placeholder="Paste a passage or write a note"></textarea></label><div class="actions">' +
    btn("add-text", "Add text page", "soft", "plus") +
    '<label class="file-button">' +
    icon("plus") +
    'Add photos<input id="roughImages" type="file" accept="image/*" multiple></label></div>' +
    btn("save-notebook", "Use this notebook", "primary") +
    "</div></section>"
  );
}
export function turnsView(s: Lesson) {
  return (
    '<div class="turns">' +
    s.turns
      .map(
        (t) =>
          '<article class="turn ' +
          (t.who === "you" ? "mine" : "") +
          '"><small>' +
          esc(t.who === "you" ? "You" : t.via || "Termleaf") +
          "</small>" +
          (t.image
            ? '<img class="turn-img" src="' +
              esc(t.image) +
              '" alt="Selected visual">'
            : "") +
          (t.audio
            ? '<audio controls src="' + esc(t.audio) + '"></audio>'
            : "") +
          "<p>" +
          esc(t.text).replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>") +
          "</p></article>",
      )
      .join("") +
    "</div>"
  );
}
export function composer(s: Lesson, visual = "") {
  return (
    '<form class="composer stack" id="replyForm">' +
    (s.mode === "read"
      ? '<div class="actions">' +
        btn("explain", "Explain simply", "soft") +
        btn("wonder", "Explore a why question", "soft") +
        "</div>"
      : "") +
    (visual
      ? '<div class="asset-row"><img src="' +
        esc(visual) +
        '" alt="Selected region"><span>Selected region</span>' +
        btn("uncrop", "Remove", "link") +
        "</div>"
      : "") +
    "<label>" +
    {
      read: "Ask about this page",
      debate: "Your argument",
      oral: "Your answer",
      chill: "What happens next?",
      exam: "Your answer",
    }[s.mode] +
    '<textarea id="reply" required rows="2" placeholder="' +
    {
      read: "What would you like explained?",
      debate: "I think… because…",
      oral: "Answer in your own words",
      chill: "Describe your character or add the next line",
      exam: "",
    }[s.mode] +
    '"></textarea></label><div class="actions"><button class="primary">' +
    (s.mode === "chill"
      ? "Continue story"
      : s.mode === "read"
        ? "Ask Termleaf"
        : "Send reply") +
    "</button>" +
    (s.mode === "oral"
      ? btn("record", "Record answer", "soft", "mic") +
        btn("listen", "Hear question", "link", "volume")
      : "") +
    '</div><div id="take"></div></form>'
  );
}
export function quizView(s: Lesson) {
  if (s.finished)
    return (
      '<div class="paper quiz"><p class="eyebrow">Practice complete</p><h2>' +
      s.cards.filter((c) => c.correct).length +
      " of " +
      s.cards.length +
      " recalled</h2>" +
      s.cards
        .map(
          (c) =>
            "<details><summary>" +
            esc(c.q) +
            "</summary><p>Your answer · " +
            esc(c.response || "Self-check") +
            "</p><p>" +
            esc(c.answer) +
            "</p><small>" +
            esc(c.source) +
            "</small></details>",
        )
        .join("") +
      btn("redo", "Try these again", "primary") +
      "</div>"
    );
  const c = s.cards[s.index];
  if (!c) return "";
  return (
    '<section class="paper quiz"><p class="eyebrow">' +
    (c.kind === "flash" ? "Flashcard" : "Question") +
    " " +
    (s.index + 1) +
    " of " +
    s.cards.length +
    (s.practiceVia ? " · " + esc(s.practiceVia) : "") +
    '</p><progress max="' +
    s.cards.length +
    '" value="' +
    (s.index + 1) +
    '"></progress><h2>' +
    esc(c.q) +
    "</h2>" +
    (c.image
      ? '<img class="quiz-image" src="' + esc(c.image) + '" alt="Source page">'
      : "") +
    (c.revealed
      ? '<div class="answer"><strong>' +
        esc(c.answer) +
        "</strong><p>" +
        esc(c.note || "") +
        "</p><small>" +
        esc(c.source) +
        "</small></div>" +
        (c.kind === "choice"
          ? "<p>" +
            esc(c.correct ? "Correct" : "Your answer · " + c.response) +
            "</p>" +
            btn(
              "next-card",
              s.index + 1 === s.cards.length ? "See results" : "Next question",
              "primary",
            )
          : '<p>How did you do?</p><div class="actions">' +
            btn("rate-yes", "Got it", "primary") +
            btn("rate-no", "Still learning", "soft") +
            "</div>")
      : c.kind === "choice"
        ? '<div class="answers">' +
          (c.options || [])
            .map((v, i) => btn("answer-" + i, v, "option"))
            .join("") +
          "</div>"
        : c.kind === "flash"
          ? btn("reveal", "Flip card", "primary")
          : '<form id="writtenForm" class="stack"><label>Your answer<textarea id="written" required></textarea></label><button class="primary">Compare answer</button></form>') +
    "</section>"
  );
}
