import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  getLimitedUseToken,
} from "firebase/app-check";
import type { Attachment } from "./ai";

declare const __CONFIG__: FirebaseOptions & { siteKey: string };
import { verifiedEndpoint } from "./judge-setup";
let webCheck: ReturnType<typeof initializeAppCheck> | undefined;
export async function webAttestation() {
  if (!webCheck) {
    const name = "Termleaf-web-attestation";
    const app =
      getApps().find((a) => a.name === name) ?? initializeApp(__CONFIG__, name);
    webCheck = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(__CONFIG__.siteKey),
    });
  }
  return (await getLimitedUseToken(webCheck)).token;
}
export type CloudPayload = { text: string; media?: Attachment };
export type CloudReply = { text: string; route: string };
export async function requestCloud(
  address: string,
  token: string,
  check: string,
  payload: CloudPayload,
  signal?: AbortSignal,
): Promise<CloudReply> {
  const endpoint = await verifiedEndpoint(address);
  const response = await fetch(endpoint, {
    redirect: "error",
    referrerPolicy: "no-referrer",
    method: "POST",
    signal,
    cache: "no-store",
    credentials: "omit",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
      "X-Firebase-AppCheck": check,
    },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || typeof body.text !== "string" || !body.text.trim())
    throw Error(
      body.error || "Online Gemini could not reply. Please try again.",
    );
  return { text: body.text, route: "Cloud with permission" };
}
