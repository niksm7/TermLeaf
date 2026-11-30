import { savedAddress, verifiedEndpoint } from "./judge-setup";
import { auth } from "./desk-auth";
import { native, bridge } from "./native";
import {
  requestCloud,
  webAttestation,
  type CloudPayload,
  type CloudReply,
} from "./cloud-transport";

const origin = "https://termleaf-515623.firebaseapp.com";
const restricted =
  "Online Gemini is available with the private judging account. You can still study on this device.";
function askFromPanel(
  address: string,
  token: string,
  payload: CloudPayload,
  signal: AbortSignal,
): Promise<CloudReply> {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    const { port1, port2 } = new MessageChannel();
    const clean = () => {
      frame.remove();
      port1.close();
      port2.close();
      signal.removeEventListener("abort", abort);
    };
    const abort = () => {
      clean();
      reject(
        Error("Online Gemini timed out. Check your connection and try again."),
      );
    };
    frame.title = "Verify this installation";
    frame.style.cssText =
      "position:fixed;width:1px;height:1px;border:0;left:-2px;bottom:0";
    frame.referrerPolicy = "no-referrer";
    frame.src = origin + "/extension-cloud.html";
    port1.onmessage = ({ data }) => {
      clean();
      if (typeof data?.text === "string" && data.text.trim())
        resolve({ text: data.text, route: "Cloud with permission" });
      else reject(Error(data?.error || "Online Gemini could not reply."));
    };
    signal.addEventListener("abort", abort, { once: true });
    frame.onerror = () => {
      clean();
      reject(Error("The online connection could not be verified."));
    };
    frame.onload = () =>
      frame.contentWindow?.postMessage(
        { type: "termleaf-clip-reply", address, token, payload },
        origin,
        [port2],
      );
    document.body.append(frame);
  });
}
export async function judgeReply(
  payload: CloudPayload,
  signal = AbortSignal.timeout(80000),
) {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw Error(restricted);
  let id = await user.getIdTokenResult();
  // A judge may have signed in before receiving cloud access.
  if (id.claims.termleafCloud !== true) id = await user.getIdTokenResult(true);
  if (id.claims.termleafCloud !== true) throw Error(restricted);
  const address = await verifiedEndpoint(savedAddress(user.uid));
  if (location.protocol === "chrome-extension:")
    return askFromPanel(address, id.token, payload, signal);
  const check = native
    ? await bridge("appCheck", "", signal)
    : await webAttestation();
  return requestCloud(address, id.token, check, payload, signal);
}
