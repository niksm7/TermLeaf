// This module runs on the registered HTTPS App Check origin, outside the extension.
import { verifiedEndpoint } from "./judge-setup";
import { requestCloud, webAttestation } from "./cloud-transport";
window.addEventListener("message", async (event) => {
  if (
    window.parent === window ||
    event.source !== window.parent ||
    !/^chrome-extension:\/\/[a-p]{32}$/.test(event.origin) ||
    event.data?.type !== "termleaf-clip-reply" ||
    event.ports.length !== 1
  )
    return;
  const port = event.ports[0];
  try {
    const { address, token, payload } = event.data;
    if (
      typeof address !== "string" ||
      typeof token !== "string" ||
      token.length > 16384 ||
      typeof payload?.text !== "string"
    )
      throw Error("Invalid clipping request.");
    port.postMessage(
      await requestCloud(
        await verifiedEndpoint(address),
        token,
        await webAttestation(),
        payload,
        AbortSignal.timeout(75000),
      ),
    );
  } catch (e) {
    port.postMessage({
      error:
        e instanceof Error ? e.message : "Online Gemini could not connect.",
    });
  } finally {
    port.close();
  }
});
