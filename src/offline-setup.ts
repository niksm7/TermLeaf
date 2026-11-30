import { deviceOptions, status } from "./ai";
import { bridge, native } from "./native";
import { speechStatus, installSpeech, canInstallSpeech } from "./speech";
import { esc } from "./ui";

const ios = native && !window.TermleafAndroid;
let pending: Promise<void> | undefined;
let downloadNote = "";
const labels: Record<string, string> = {
  available: "Ready", downloadable: "Download available", downloading: "Downloading",
  preparing: "Preparing on device", disabled: "Turn on Apple Intelligence",
  ineligible: "Unsupported on this device", unavailable: "Unavailable here",
};
function getStatus(image = false) {
  return status(image).catch(() => "unavailable");
}

export function mountOfflineSetup(box: HTMLDetailsElement) {
  const body = box.querySelector<HTMLElement>(".offline-body")!;
  let revision = 0;
  async function refresh() {
    const request = ++revision;
    if (!box.open || !box.isConnected) return;
    const [text, image, speech] = await Promise.all([
      getStatus(), getStatus(true), speechStatus().catch(() => "unavailable"),
    ]);
    if (request !== revision || !box.isConnected || !box.open) return;
    const voice = speech.split(" ")[0];
    const row = (name: string, value: string) =>
      "<dt>" + name + "</dt><dd>" + esc(value) + "</dd>";
    const button = (id: string, label: string) =>
      '<button type="button" class="soft" data-offline="' + id + '">' + label + "</button>";
    const canDownload = image === "downloadable" || text === "downloadable";
    let guide = "";
    if (ios) {
      if (text === "ineligible") guide = "This iPhone cannot run Apple Intelligence. Saved sources and guided practice work offline.";
      else if (text !== "available") guide = "Open Settings → Apple Intelligence & Siri. Enable Apple Intelligence, keep Wi-Fi connected, and let iOS finish preparing the model. Then check again.";
      guide += " For pages, save a Gemini caption while online. In Chill zone, online AI saves a drawing caption when you send a story turn.";
    } else if (text === "unavailable" || image === "unavailable") {
      guide = window.TermleafAndroid
        ? "On a compatible phone, update Android AICore in Google Play. Leave Wi-Fi on while it initializes, return here and choose Check again. Source-based practice is available now."
        : "Use up-to-date desktop Chrome with sufficient storage. Check chrome://on-device-internals for eligibility. For Nano 4, check the Gemma 4 for built-in AI setting in chrome://flags.";
    }
    if (voice !== "available") {
      guide += " You can record, play back, and type your answer.";
      if (ios) guide += " For dictation, check Termleaf’s microphone and speech recognition permissions in Settings → Privacy & Security. Local recognition depends on the language.";
    }
    if (!navigator.onLine && canDownload) guide += " Reconnect to download.";
    body.innerHTML = '<dl class="offline-status">' + row("Text AI", labels[text] || "Unavailable here") +
      row("Image AI", ios ? "Online with permission" : labels[image] || "Unavailable here") +
      row("Speech to text", labels[voice] || "Type a transcript") + "</dl>" +
      (guide.trim() ? "<p>" + esc(guide.trim()) + "</p>" : "") +
      (window.TermleafAndroid && text === "unavailable"
        ? '<p><a href="https://play.google.com/store/apps/details?id=com.google.android.aicore">Open Android AICore in Google Play</a></p>'
        : "") +
      (downloadNote ? '<p role="status">' + esc(downloadNote) + "</p>" : "") +
      '<div class="actions">' +
      (canDownload && !pending && navigator.onLine ? button("model", "Download offline AI") : "") +
      (voice === "downloadable" && canInstallSpeech() && !pending && navigator.onLine ? button("speech", "Download speech language") : "") +
      button("refresh", "Check again") + "</div>";
    body.onclick = (event) => {
      const action = (event.target as Element).closest<HTMLElement>("[data-offline]")?.dataset.offline;
      if (!action) return;
      if (action === "refresh") { void refresh(); return; }
      if (pending) return;
      const task = async () => {
        if (action === "speech") { await installSpeech(); return; }
        if (window.TermleafAndroid) { await bridge("downloadModel"); return; }
        const model = await (globalThis as any).LanguageModel.create({
          ...deviceOptions(image === "downloadable"),
          monitor: (monitor: EventTarget) => monitor.addEventListener("downloadprogress", (e) => {
            downloadNote = "Downloading offline AI · " + Math.round((e as ProgressEvent).loaded * 100) + "%";
            const note = body.querySelector('[role="status"]');
            if (note) note.textContent = downloadNote;
          }),
        });
        model.destroy();
      };
      downloadNote = "Preparing download…";
      pending = task().then(() => { downloadNote = "Download complete."; })
        .catch(() => { downloadNote = "Download interrupted. Check your connection and free storage, then try again."; })
        .finally(() => {
          pending = undefined;
          window.dispatchEvent(new Event("termleaf-model-ready"));
        });
      void refresh();
    };
  }
  box.ontoggle = () => { if (box.open) void refresh(); };
  const controller = new AbortController();
  const update = () => {
    if (!box.isConnected) { controller.abort(); return; }
    void refresh();
  };
  for (const name of ["online", "offline", "focus", "termleaf-model-ready"])
    window.addEventListener(name, update, {signal: controller.signal});
  return () => controller.abort();
}
