declare global {
  interface Window {
    TermleafAndroid?: { invoke(s: string): void };
    webkit?: {
      messageHandlers?: { termleaf?: { postMessage(s: string): void } };
    };
    termleafReply?: (id: string, ok: boolean, data: string) => void;
  }
}
const calls = new Map<
  string,
  { resolve: (d: string) => void; reject: (e: Error) => void }
>();
window.termleafReply = (id, ok, value) => {
  const c = calls.get(id);
  calls.delete(id);
  if (c) ok ? c.resolve(value) : c.reject(Error(value));
};
export const native = !!(
  window.TermleafAndroid || window.webkit?.messageHandlers?.termleaf
);
export function bridge(action: string, value = "", signal?: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    const id = crypto.randomUUID();
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const abort = () => {
      calls.delete(id);
      reject(signal?.reason || Error("This request timed out."));
    };
    signal?.addEventListener("abort", abort, { once: true });
    calls.set(id, {
      resolve: (data) => {
        signal?.removeEventListener("abort", abort);
        resolve(data);
      },
      reject: (error) => {
        signal?.removeEventListener("abort", abort);
        reject(error);
      },
    });
    const s = JSON.stringify({ id, action, value });
    if (window.TermleafAndroid) window.TermleafAndroid.invoke(s);
    else window.webkit?.messageHandlers?.termleaf?.postMessage(s);
  });
}
