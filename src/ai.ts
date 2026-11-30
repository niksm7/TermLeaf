import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import {
  getAI,
  getGenerativeModel,
  AgentPlatformBackend,
  InferenceMode,
  InferenceSource,
} from "firebase/ai";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "firebase/app-check";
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
  if (native)
    return JSON.parse(
      await bridge(
        media ? (route === "local" ? "localImage" : "cloudMedia") : route,
        media ? JSON.stringify({ text, ...media }) : text,
        signal,
      ),
    ) as { text: string; route: string };
  if (!__CONFIG__ || __CONFIG__.projectId !== "termleaf-515623")
    throw Error(
      "The registered Termleaf Firebase configuration is needed for this action.",
    );
  if (
    route === "cloud" &&
    (!__CONFIG__.siteKey ||
      !window.isSecureContext ||
      location.protocol === "chrome-extension:")
  )
    throw Error(
      "Cloud preparation requires the registered secure Termleaf web app and App Check.",
    );
  // Firebase AI reads App Check when the service is constructed. Keep local and cloud clients independent.
  const name = "Termleaf-" + route;
  const app = getApps().find((candidate) => candidate.name === name) || initializeApp(__CONFIG__, name);
  if (route === "cloud" && !(globalThis as any).__termleafAttested) {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(__CONFIG__.siteKey!),
      isTokenAutoRefreshEnabled: false,
    });
    (globalThis as any).__termleafAttested = true;
  }
  const ai = getAI(app, {
    backend: new AgentPlatformBackend("global"),
    useLimitedUseAppCheckTokens: true,
  });
  const model = getGenerativeModel(
    ai,
    route === "local"
      ? {
          mode: InferenceMode.ONLY_ON_DEVICE,
          onDeviceParams: {
            createOptions: deviceOptions(Boolean(media)),
          },
        }
      : {
          mode: InferenceMode.ONLY_IN_CLOUD,
          inCloudParams: { model: "gemini-3.5-flash-lite" },
        },
  );
  if (route === "local") await model.initializeDeviceModel(progress);
  const { response } = await model.generateContent(
    media ? [text, { inlineData: media }] : text,
    { signal, timeout: 60000 },
  );
  if (
    route === "local" &&
    response.inferenceSource !== InferenceSource.ON_DEVICE
  )
    throw Error("The SDK did not confirm on-device inference.");
  return {
    text: response.text(),
    route:
      response.inferenceSource === InferenceSource.ON_DEVICE
        ? "On this device"
        : "Cloud with permission",
  };
}
