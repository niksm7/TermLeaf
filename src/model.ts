import { inventory } from "./inventory";
export type Source = {
  id: string;
  sourceId?: string;
  contentHash?: string;
  version: number;
  title: string;
  text: string;
  topic: string;
  locator: string;
  origin: string;
  kind: "text" | "figure" | "image" | "audio" | "pdf";
  asset?: string;
  preview?: string;
  mime?: string;
  box?: number[];
  context?: string;
  timeMs?: number;
  replaces?: string;
  rights: string;
  descriptionBy: string;
};
export type Item = {
  id: string;
  question: string;
  sources: string[];
  kind: "number" | "choice" | "short";
  key: string;
  choices?: string[];
  guide: string;
  provenance: string;
};
export type Session = {
  id: string;
  mode: string;
  selection: string[];
  items: Item[];
  answers: Record<string, string>;
  ratings: Record<string, string>;
  flags: string[];
  index: number;
  submitted: boolean;
  revealed: boolean;
  previous?: string;
};
export type Take = {
  id: string;
  text: string;
  feedback: string;
  source: string;
  at: string;
  audio?: string;
  mime?: string;
  previous?: string;
  prompt: string;
  challenged?: boolean;
  aiReview?: {
    status: string;
    words: string;
    quote: string;
    next: string;
    followup: string;
    route: string;
  };
};
export type Book = {
  activities?: import("./activity-model").Activity[];
  activeActivity?: string;
  id: string;
  title: string;
  theme: string;
  question: string;
  sources: Source[];
  focus: string;
  page: string;
  draft: string;
  cursor: number;
  rev: number;
  change: string;
  ancestors: string[];
  edited: string;
  tests: Session[];
  takes: Take[];
  rehearsal: string;
  rehearsing: string;
  plan: string;
  due: string;
  suggestions: { text: string; source: string; route: string }[];
  history: { draft: string; source: string; at: string }[];
  draftSource?: string;
  operations?: {
    id: string;
    device: string;
    source: string;
    base: number;
    revision: number;
    offset: number;
    removed: number;
    insert: string;
    at: string;
  }[];
  activeTest?: string;
  pendingAudio?: string;
  pendingMime?: string;
};
export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
export function source(
  title: string,
  text: string,
  topic: string,
  locator: string,
  kind: Source["kind"] = "text",
  origin = "",
): Source {
  return {
    id: uid(),
    version: 1,
    title,
    text,
    topic,
    locator,
    kind,
    origin,
    rights: "Learner-selected or original course material",
    descriptionBy: "Author",
  };
}
export function blank(
  title: string,
  question: string,
  sources: Source[],
  theme = "personal",
): Book {
  return {
    id: uid(),
    title,
    question,
    sources,
    theme,
    focus: sources[0]?.id || "",
    page: "reader",
    draft: "",
    cursor: 0,
    rev: 0,
    change: uid(),
    ancestors: [],
    edited: now(),
    tests: [],
    takes: [],
    rehearsal: "",
    rehearsing: "",
    plan: "",
    due: "",
    suggestions: [],
    history: [],
  };
}
export function sample(theme = "cooling"): Book {
  if (theme === "seminar") {
    return blank(
      "Campus field methods",
      "Does the courtyard survey show that shade caused the temperature difference?",
      [
        source(
          "Courtyard observations",
          "At noon, the shaded bench measured 26 °C and the sunlit bench measured 32 °C. Each surface was measured once.",
          "Field measurements",
          "Field notebook · observation 1",
          "text",
        ),
        source(
          "Study design",
          "The shaded bench was wood and the sunlit bench was metal. The survey did not control for surface material or repeat its measurements.",
          "Causal inference",
          "Methods note · sampling",
          "text",
        ),
      ],
      "seminar",
    );
  }
  if (theme === "history")
    return blank(
      "Merewick market",
      "Did the new bridge cause the market to grow?",
      [
        source(
          "The market ledger",
          "The ledger lists 18 toll-paying stalls in 1842 and 27 in 1846. Both entries count one market day.",
          "Market records",
          "Ledger · entries 1842 and 1846",
          "text",
          "material/market-town.html#ledger",
        ),
        source(
          "The bridge timeline",
          "The bridge opened in 1844. The sequence fits the claim, but the ledger does not record shoppers, untaxed stalls or sales.",
          "Historical inference",
          "Timeline · 1844",
          "text",
          "material/market-town.html#timeline",
        ),
      ],
      "history",
    );
  return blank(
    "Cooling curves",
    "Why did the covered cup stay warmer?",
    [
      source(
        "Cooling curves",
        "Time (min) | Covered (°C) | Open (°C)\n0 | 80 | 80\n10 | 68 | 60\n20 | 58 | 46",
        "Reading a figure",
        "Figure 2 · temperature readings",
        "figure",
        "material/cooling.html#figure-2",
      ),
      source(
        "What the readings can tell us",
        "Compare the temperatures at the same time. The covered cup stayed warmer. Temperature alone cannot isolate evaporation from other heat-loss mechanisms.",
        "Explaining evidence",
        "Marking note · paragraph 1",
        "text",
        "material/marking-note.html#evidence-limit",
      ),
    ],
    "cooling",
  );
}
export const current = (b: Book) =>
  b.sources.find((s) => s.id === b.focus) || b.sources.at(-1)!;
export function liveSources(b: Book) {
  const next = new Map(
    b.sources.filter((s) => s.replaces).map((s) => [s.replaces, s]),
  );
  return b.sources
    .filter((s) => !s.replaces)
    .map((s) => {
      const seen = new Set<string>();
      while (next.has(s.id) && !seen.has(s.id)) {
        seen.add(s.id);
        s = next.get(s.id)!;
      }
      return s;
    });
}
export function rows(s: Source) {
  return s.text
    .split("\n")
    .slice(1)
    .map((x) => x.split("|").map((y) => y.trim()))
    .filter(
      (x) =>
        x.length === 3 &&
        x.every((y) => y !== "" && Number.isFinite(Number(y))),
    )
    .map((x) => x.map(Number));
}
export function makeTest(
  b: Book,
  ids: string[],
  length: number,
  mode: string,
  retry = false,
): Session {
  const selected = inventory(
    ids
      .map((id) => b.sources.find((s) => s.id === id))
      .filter((s): s is Source => !!s),
  ).ordered;
  const groups: Item[][] = [];
  let figure = selected.find((s) => s.kind === "figure" && rows(s).length > 1);
  const item = (
    question: string,
    sources: string[],
    kind: Item["kind"],
    key: string,
    guide: string,
    choices?: string[],
  ): Item => ({
    id: uid(),
    question,
    sources,
    kind,
    key,
    guide,
    choices,
    provenance: "Prepared earlier",
  });
  for (const s of selected) {
    if (!s.text.trim()) continue;
    if (s === figure) {
      let points = rows(s).filter((r) => r[0] > 0);
      if (retry) points = points.reverse();
      groups.push(
        points.map(([m, c, o]) =>
          item(
            "What is the temperature difference between the cups at " +
              m +
              " minutes, in °C?",
            [s.id],
            "number",
            String(Math.abs(c - o)),
            c + " °C and " + o + " °C differ by " + Math.abs(c - o) + " °C.",
          ),
        ),
      );
      continue;
    }
    if (b.theme === "cooling" && s.origin.includes("marking-note")) {
      const key = "The lid was associated with slower cooling.";
      groups.push([
        item(
          retry
            ? "Which conclusion would you keep in a lab report?"
            : "Which claim does this experiment support?",
          figure ? [figure.id, s.id] : [s.id],
          "choice",
          key,
          s.text,
          [key, "Evaporation stopped completely.", "Only conduction changed."],
        ),
        item(
          "How would you explain the limit of this conclusion?",
          [s.id],
          "short",
          "",
          s.text,
        ),
      ]);
      continue;
    }
    if (selected.length > 1 && s !== selected[0] && !retry) {
      const related = selected[0],
        choices = [...new Set([s.title, related.title])];
      if (choices.length === 2) {
        groups.push([
          item(
            "Which source contains this evidence? “" +
              s.text.slice(0, 125) +
              "”",
            [s.id],
            "choice",
            s.title,
            s.text,
            choices,
          ),
          item(
            "What conclusion does this passage support, and what evidence is still missing?",
            [s.id],
            "short",
            "",
            s.text,
          ),
        ]);
        continue;
      }
    }
    groups.push([
      item(
        retry
          ? "Which detail from " +
              s.title +
              " would change your answer, and why?"
          : "What evidence in " +
              s.title +
              " helps answer “" +
              b.question +
              "”?",
        [s.id],
        "short",
        "",
        s.text,
      ),
      item(
        "Explain one limit of using " + s.title + " on its own.",
        [s.id],
        "short",
        "",
        s.text,
      ),
    ]);
  }
  const items: Item[] = [];
  for (let i = 0; groups.some((g) => g[i]); i++)
    for (const g of groups) if (g[i] && items.length < length) items.push(g[i]);
  return {
    id: uid(),
    mode,
    selection: ids,
    items,
    answers: {},
    ratings: {},
    flags: [],
    index: 0,
    submitted: false,
    revealed: false,
  };
}
export function feedback(b: Book, s: Source, words: string) {
  const measured =
    s.kind === "figure" ? s : liveSources(b).find((v) => v.kind === "figure");
  if (b.theme === "cooling" && measured) {
    const r = rows(measured).at(-1);
    if (r) {
      const mentions = [r[1], r[2]].every((x) =>
        new RegExp("\\b" + x + "\\b").test(words),
      );
      const limit =
        /cannot|can.t|could not|does not|doesn.t|can not|unable|cannot isolate|insufficient|alone.{0,20}(?:tell|show)/i.test(
          words,
        );
      return (
        (mentions
          ? "Both measured temperatures appear in your take."
          : "Add the measured comparison: " +
            r[1] +
            " °C versus " +
            r[2] +
            " °C at " +
            r[0] +
            " minutes.") +
        " " +
        (limit
          ? "You named a limit. Check that it applies to evaporation."
          : "Explain why temperature alone cannot isolate evaporation.")
      );
    }
  }
  if (b.theme === "history")
    return (
      (/18/.test(words) && /27/.test(words)
        ? "Both stall counts appear."
        : "Add the change from 18 to 27 occupied stalls.") +
      " Check whether the timing alone proves the bridge caused growth."
    );
  return (
    "Compare your words with “" +
    s.text.slice(0, 150) +
    "”. Name one specific detail and explain how it supports your claim. Is there another possible explanation?"
  );
}
export const activeTest = (b: Book) =>
  b.tests.find((t) => t.id === b.activeTest) || b.tests.at(-1);
export const marked = (it: Item, answer: string) =>
  it.kind === "number"
    ? answer.trim() !== "" &&
      Number.isFinite(Number(answer)) &&
      Math.abs(Number(answer) - Number(it.key)) < 0.00001
    : answer === it.key;
