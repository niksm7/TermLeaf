import { bytes, hash } from "./storage";

declare const __RELAY_FINGERPRINT__: string;
const storageKey = (owner: string) => "termleaf.judge-address." + owner;
export const setupHint = "Paste the judge setup URL from the private testing instructions.";
export function savedAddress(owner: string) {
  return localStorage.getItem(storageKey(owner)) || "";
}

// Check locally before sending an ID token, an App Check token, or study material.
export async function verifiedEndpoint(input: string): Promise<string> {
  if (!input.trim()) throw Error(setupHint);
  const invalid = "This address does not match this build. Copy the judge setup URL from the private testing instructions.";
  let url: URL;
  try { url = new URL(input.trim()); } catch { throw Error(invalid); }
  if (url.protocol !== "https:" || !url.hostname.endsWith(".run.app") ||
      url.username || url.password || url.port || url.search || url.hash ||
      !["/", "/reply", "/reply/"].includes(url.pathname)) throw Error(invalid);
  const endpoint = url.origin + "/reply";
  if (await hash(bytes(endpoint)) !== __RELAY_FINGERPRINT__) throw Error(invalid);
  return endpoint;
}
export async function saveJudgeAddress(owner: string, input: string) {
  if (!owner) throw Error("Sign in to save the judge setup URL.");
  const endpoint = await verifiedEndpoint(input);
  localStorage.setItem(storageKey(owner), endpoint);
}
