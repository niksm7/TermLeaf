import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import {
  getAI,
  getGenerativeModel,
  AgentPlatformBackend,
  InferenceMode,
  InferenceSource,
} from "firebase/ai";
import { judgeReply } from "./judge-cloud";
import { native, bridge } from "./native";
declare const __CONFIG__: (FirebaseOptions & { siteKey?: string }) | null;
export function deviceOptions(image = false) {
  const text = { type: "text" as const, languages: ["en"] };
  return {
    expectedInputs: image ? [text, { type: "image" as const }] : [text],
    expectedOutputs: [text],
  };
}
export async function status(image = false): Promise<string> {
  if (native) {
    if (image && !window.TermleafAndroid) return "unavailable";
    return bridge("modelStatus", "", AbortSignal.timeout(4000));
  }
  const lm = (globalThis as any).LanguageModel;
  return lm ? lm.availability(deviceOptions(image)) : "unavailable";
}
export type Attachment = { mimeType: string; data: string };
export async function generate(
  route: "local" | "cloud",
  text: string,
  progress: (n: number) => void,
  signal?: AbortSignal,
  media?: Attachment,
) {
  if (media && media.data.length > 12 * 1024 * 1024)
    throw Error("This attachment is too large.");
  if (media && route === "local" &&
      (media.mimeType !== "image/jpeg" || (native && !window.TermleafAndroid)))
    throw Error("This device model accepts text only for this request.");
  if (route === "cloud" && !navigator.onLine)
    throw Error("Reconnect to send this material. You can continue offline.");
  if (route === "cloud") return judgeReply(media ? {text,media} : {text}, signal);
  if (native)
    return JSON.parse(
      await bridge(
        media ? "localImage" : "local",
        media ? JSON.stringify({ text, ...media }) : text,
        signal,
      ),
    ) as { text: string; route: string };
  if (!__CONFIG__ || __CONFIG__.projectId !== "termleaf-515623")
    throw Error(
      "The registered Termleaf Firebase configuration is needed for this action.",
    );
  const name = "Termleaf-local";
  const app = getApps().find(a => a.name === name) ?? initializeApp(__CONFIG__, name);
  const ai = getAI(app, {backend: new AgentPlatformBackend("global")});
  const model = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_ON_DEVICE,
    onDeviceParams: {createOptions:deviceOptions(Boolean(media))},
  });
  await model.initializeDeviceModel(progress);
  const {response} = await model.generateContent(media ? [text, {inlineData:media}] : text, {signal, timeout:60000});
  if (response.inferenceSource !== InferenceSource.ON_DEVICE) throw Error("The SDK did not confirm on-device inference.");
  return {text:response.text(), route:"On this device"};
}
