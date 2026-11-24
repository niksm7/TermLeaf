import { now, uid, type Book } from "./model";

export type Medium = "audio" | "video" | "image";
export type ActivityMedia = { mime: string; data?: string };
export type Activity = {
  id: string;
  kind: string;
  sourceId: string;
  step: number;
  at: string;
  values: Record<string, string>;
  media: Record<string, ActivityMedia>;
  resultId?: string;
  feedback?: { quote: string; next: string; question: string; route: string };
};
type Field = { key: string; label: string; hint?: string; number?: boolean };
type Slot = { key: string; label: string; kind: Medium };
type Step = {
  title: string;
  direction: string;
  fields: Field[];
  slots?: Slot[];
  tool?: "tally" | "sketch" | "challenge" | "cue" | "map";
};
type Template = {
  id: string;
  name: string;
  purpose: string;
  example: string;
  material: string;
  steps: Step[];
};
const field = (key: string, label: string, hint?: string): Field => ({
  key,
  label,
  hint,
});
const number = (key: string, label: string): Field => ({
  key,
  label,
  number: true,
});
const clip = (key: string, label: string, kind: Medium = "audio"): Slot => ({
  key,
  label,
  kind,
});
export const templates: Template[] = [
  {
    id: "investigate",
    name: "Investigation",
    purpose: "Test a prediction with two observations.",
    example: "How much can a paper bridge hold?",
    material:
      "Rest one sheet of paper across two books. Count the coins it holds. Fold the same sheet into an accordion and repeat with the same gap and coins.",
    steps: [
      {
        title: "Make a prediction",
        direction:
          "Choose one change to test. You can use the paper bridge or plan your own comparison.",
        fields: [
          field(
            "prediction",
            "My prediction",
            "I think the folded sheet will…",
          ),
        ],
      },
      {
        title: "Record two readings",
        direction: "Use the same unit and measuring method for both attempts.",
        fields: [
          field(
            "unit",
            "What did you count or measure?",
            "Coins, seconds, centimetres…",
          ),
          number("first", "First reading"),
          number("second", "Second reading"),
        ],
        slots: [clip("setup", "Photo of my setup", "image")],
      },
      {
        title: "Explain the difference",
        direction:
          "Compare your readings with the prediction. Name one thing you kept the same.",
        fields: [field("finding", "What did you find?")],
      },
    ],
  },
  {
    id: "debate",
    name: "Debate",
    purpose: "Answer an objection with evidence.",
    example: "Should the campus library extend its hours?",
    material:
      "Practice motion: the university library should extend evening hours during exams. Consider staffing, commuter access and what evidence would establish demand.",
    steps: [
      {
        title: "Make your opening",
        direction: "Choose a side. Give one reason someone could question.",
        fields: [field("claim", "My opening claim")],
        slots: [clip("opening", "Record my opening")],
      },
      {
        title: "Hear the other side",
        direction:
          "Try a challenge or write an objection someone actually raised.",
        tool: "challenge",
        fields: [field("objection", "The objection I need to answer")],
      },
      {
        title: "Give a rebuttal",
        direction:
          "Answer the objection directly. Refer to a detail in your source, or say which evidence you still need.",
        fields: [field("reply", "My revised argument")],
        slots: [clip("response", "Record my rebuttal")],
      },
    ],
  },
  {
    id: "drawing",
    name: "Drawing",
    purpose: "Compare two versions of a visual idea.",
    example: "How can the same street feel quieter?",
    material:
      "Sketch a street twice. Try altering one thing: the empty space, the lines, or the size of a figure. Decide which version better fits your intention.",
    steps: [
      {
        title: "Make a first sketch",
        direction:
          "Draw here or add a photo of paper work. A written visual description works too.",
        tool: "sketch",
        fields: [field("intent", "What do you want the viewer to notice?")],
        slots: [clip("before", "First sketch", "image")],
      },
      {
        title: "Try one visual change",
        direction:
          "Make a second version. Compare it with the first as you work.",
        tool: "sketch",
        fields: [field("change", "What did you change?")],
        slots: [clip("after", "Second sketch", "image")],
      },
      {
        title: "Choose your version",
        direction:
          "Look at both versions. Point out the line, colour or space that makes your choice work.",
        fields: [field("choice", "Which version do you prefer, and why?")],
      },
    ],
  },
  {
    id: "drama",
    name: "Drama rehearsal",
    purpose: "Play a cue and compare two performances.",
    example: "I saved you a seat.",
    material:
      "Original scene\nAlex: Is anybody sitting here?\nJo: I saved you a seat.\nAlex: After yesterday?\nJo: Especially after yesterday.",
    steps: [
      {
        title: "Set your cue",
        direction:
          "Pick a role and enter the line just before yours. Record the cue if you want a scene partner on playback.",
        fields: [field("cue", "My cue line", "Is anybody sitting here?")],
        slots: [clip("cue", "Record the cue")],
      },
      {
        title: "Perform take one",
        direction:
          "Play your cue, then try the line. Add a voice take, a short filmed take or a written stage direction.",
        tool: "cue",
        fields: [
          field(
            "firstTake",
            "What are you trying in this take?",
            "I want the welcome to sound sincere.",
          ),
        ],
        slots: [clip("take1", "First performance", "video")],
      },
      {
        title: "Perform take two",
        direction:
          "Try a different pause, movement or intention. Keep both takes so you can decide which you prefer.",
        tool: "cue",
        fields: [field("secondTake", "What changed in your performance?")],
        slots: [clip("take2", "Second performance", "video")],
      },
    ],
  },
  {
    id: "build",
    name: "Build and redesign",
    purpose: "Improve a prototype against a test.",
    example: "Will my name-card stand stay upright?",
    material:
      "Use a sheet of card to make a stand that holds a name card upright. Tap the desk once to test it. Change one fold and repeat the same test.",
    steps: [
      {
        title: "Set a design constraint",
        direction: "Choose what to build and a test it should pass.",
        fields: [field("constraint", "What must your design do?")],
      },
      {
        title: "Test the prototype",
        direction:
          "Try the same test you planned. Record where the model bends, slips or stays put.",
        fields: [field("test", "First test result")],
        slots: [clip("prototype", "First prototype", "image")],
      },
      {
        title: "Redesign and retest",
        direction:
          "Change one part and repeat the test. Describe what improved or still needs work.",
        fields: [field("redesign", "Change and second test result")],
        slots: [clip("redesign", "Revised prototype", "image")],
      },
    ],
  },
  {
    id: "maths",
    name: "Maths experiment",
    purpose: "Compare a prediction with a tally.",
    example: "Is heads as likely as tails in my trial?",
    material:
      "Toss a coin or choose your own two-outcome experiment. Predict a result, tally each trial and compare the observed proportion with your guess.",
    steps: [
      {
        title: "Predict the outcome",
        direction:
          "Name two outcomes, then predict which will occur more often.",
        fields: [
          field("outcomeA", "First outcome", "Heads"),
          field("outcomeB", "Other outcome", "Tails"),
          field("guess", "My prediction"),
        ],
      },
      {
        title: "Tally your trials",
        direction:
          "Tap an outcome after every trial. You can undo the most recent tap.",
        tool: "tally",
        fields: [],
      },
      {
        title: "Interpret your sample",
        direction:
          "Compare the observed share with your prediction. What could a longer trial tell you?",
        fields: [field("interpret", "What do your trials suggest?")],
      },
    ],
  },
  {
    id: "museum",
    name: "Curate an exhibit",
    purpose: "Turn an object into a sourced exhibit label.",
    example: "What can a ticket tell us about a journey?",
    material:
      "Find an everyday object such as a ticket, key or postcard. Separate what you can see on the object from what you have inferred about its owner.",
    steps: [
      {
        title: "Choose an object",
        direction: "Name the object and record a detail a visitor might miss.",
        fields: [field("object", "Object and observed detail")],
        slots: [clip("object", "Object photograph", "image")],
      },
      {
        title: "Write the exhibit label",
        direction:
          "Write a short caption for someone seeing the object for the first time.",
        fields: [field("label", "My exhibit label")],
        slots: [clip("guide", "Record an audio guide")],
      },
      {
        title: "Check your attribution",
        direction:
          "Identify which part came from a source or direct observation and which is your interpretation.",
        fields: [field("credit", "What supports your label?")],
      },
    ],
  },
  {
    id: "language",
    name: "Language practice",
    purpose: "Give directions and trace what a listener hears.",
    example: "Can I give directions to the station?",
    material:
      "Practice map\nLibrary | Café | Station\nSchool | Park | Museum\nStart at School. The top row is north. Give directions to the Station in the language you are practising.",
    steps: [
      {
        title: "Choose the destination",
        direction:
          "Use the practice map or a map from your notebook. Pick the starting place and the destination.",
        fields: [field("route", "Start and destination", "School to Station")],
      },
      {
        title: "Give directions",
        direction: "Write or record the route as if someone had never seen it.",
        fields: [field("directions", "My first directions")],
        slots: [clip("directions", "Record my directions")],
      },
      {
        title: "Check the route",
        direction:
          "Replay your directions and trace where they lead. Add a landmark or turn that makes the route clearer.",
        tool: "map",
        fields: [
          field("arrival", "Where did you arrive?"),
          field("improved", "My clearer directions"),
        ],
        slots: [clip("improved", "Record the revised route")],
      },
    ],
  },
];
export function template(kind: string) {
  const spec = templates.find((v) => v.id === kind);
  if (!spec) throw Error("Unknown activity.");
  return spec;
}
export const newActivity = (kind: string, sourceId: string): Activity => ({
  id: uid(),
  kind,
  sourceId,
  step: 0,
  at: now(),
  values: {},
  media: {},
});
export const activeActivity = (b: Book) =>
  b.activities?.find((a) => a.id === b.activeActivity);
export const allowedMime =
  /^(image\/(png|jpeg|webp)|audio\/(mp4|webm|ogg|wav|x-wav|mpeg|aac|x-m4a)|video\/(mp4|webm|quicktime))(;[a-z0-9=., "'-]+)?$/i;
export function validActivities(b: Book, ids: Set<string>) {
  if (b.activities === undefined) return !b.activeActivity;
  if (!Array.isArray(b.activities) || b.activities.length > 200) return false;
  const unique = new Set<string>();
  for (const a of b.activities) {
    const spec = templates.find((t) => t.id === a?.kind);
    if (
      !spec ||
      typeof a.id !== "string" ||
      unique.has(a.id) ||
      !ids.has(a.sourceId) ||
      (a.resultId && !ids.has(a.resultId)) ||
      !Number.isInteger(a.step) ||
      a.step < 0 ||
      a.step > 3 ||
      (a.step === 3) !== Boolean(a.resultId) ||
      typeof a.at !== "string" ||
      !a.values ||
      !a.media
    )
      return false;
    if (a.feedback !== undefined) {
      const f = a.feedback;
      if (
        !f ||
        ![f.next, f.question, f.quote].every(
          (v) =>
            typeof v === "string" && v.trim().length >= 3 && v.length <= 900,
        ) ||
        !["On this device", "Cloud with permission"].includes(f.route) ||
        !b.sources.find((s) => s.id === a.sourceId)?.text.includes(f.quote)
      )
        return false;
    }
    unique.add(a.id);
    const keys = spec.steps
      .flatMap((s) => s.fields.map((f) => f.key))
      .concat("trials", "path", "nextTime");
    if (
      !Object.entries(a.values).every(
        ([k, v]) =>
          keys.includes(k) && typeof v === "string" && v.length <= 12000,
      )
    )
      return false;
    if (a.values.trials && !/^[ab]+$/.test(a.values.trials)) return false;
    if (
      !Object.entries(a.media).every(
        ([k, v]) =>
          spec.steps.some((s) => s.slots?.some((m) => m.key === k)) &&
          v &&
          typeof v.mime === "string" &&
          allowedMime.test(v.mime) &&
          (!v.data || typeof v.data === "string"),
      )
    )
      return false;
  }
  return !b.activeActivity || unique.has(b.activeActivity);
}
export function trialCounts(a: Activity) {
  const list = a.values.trials || "";
  const first = list.split("a").length - 1;
  return { first, second: list.length - first, total: list.length };
}
export function measurement(a: Activity) {
  const v = a.values;
  if (a.kind === "investigate" && v.first?.trim() && v.second?.trim()) {
    const diff = Number((Number(v.second) - Number(v.first)).toPrecision(10));
    return (
      "Change from first to second: " +
      (diff > 0 ? "+" : "") +
      diff +
      " (" +
      v.unit +
      ")."
    );
  }
  if (a.kind === "maths" && v.trials) {
    const { first, second, total } = trialCounts(a);
    return (
      total +
      " trials · " +
      v.outcomeA +
      ": " +
      first +
      " (" +
      Math.round((first / total) * 100) +
      "%) · " +
      v.outcomeB +
      ": " +
      second +
      "."
    );
  }
  return "";
}
export function activityNotes(a: Activity) {
  return [
    ...template(a.kind).steps.flatMap((s) =>
      s.fields.map((f) => f.label + " — " + (a.values[f.key] || "")),
    ),
    measurement(a),
    a.values.path ? "Route traced: " + a.values.path : "",
  ]
    .filter(Boolean)
    .join("\n");
}
