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
export function bridge(action: string, value = "") {
  return new Promise<string>((resolve, reject) => {
    const id = crypto.randomUUID();
    calls.set(id, { resolve, reject });
    const s = JSON.stringify({ id, action, value });
    if (window.TermleafAndroid) window.TermleafAndroid.invoke(s);
    else window.webkit?.messageHandlers?.termleaf?.postMessage(s);
  });
}
