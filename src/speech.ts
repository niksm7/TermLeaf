import { native, bridge } from "./native";
type Recognition = {
  processLocally: boolean;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  start(): void;
  stop(): void;
};
function api() {
  return (
    (globalThis as any).SpeechRecognition ||
    (globalThis as any).webkitSpeechRecognition
  );
}
export async function speechStatus() {
  if (native) return bridge("speechStatus");
  const r = api(),
    lang = navigator.language || "en-US";
  if (!r?.available || !("processLocally" in r.prototype))
    return "unavailable for " + lang;
  try {
    return (
      String(await r.available({ langs: [lang], processLocally: true })) +
      " for " +
      lang
    );
  } catch {
    return "unavailable for " + lang;
  }
}
export async function captions(
  write: (t: string) => void,
  onError: () => void,
) {
  const r = new (api())() as Recognition;
  if (!("processLocally" in r))
    throw Error("Local speech recognition is unavailable.");
  r.processLocally = true;
  r.lang = navigator.language || "en-US";
  r.continuous = true;
  r.interimResults = false;
  r.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++)
      if (e.results[i].isFinal) write(String(e.results[i][0].transcript));
  };
  r.onerror = onError;
  r.start();
  return () => r.stop();
}

export function canInstallSpeech() {
  return !native && typeof api()?.install === "function";
}
export async function installSpeech() {
  if (!canInstallSpeech() || !(await api().install({
    langs: [navigator.language || "en-US"], processLocally: true,
  }))) throw Error("Speech language download is unavailable.");
}
