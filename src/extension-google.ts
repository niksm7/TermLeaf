const signInPage =
  "https://termleaf-515623.firebaseapp.com/extension-signin.html";

// Keep the credential in memory and accept it only from the tab opened by this attempt.
export async function extensionGoogleCredential(): Promise<{
  idToken?: string;
  accessToken?: string;
}> {
  const state = crypto.randomUUID();
  const desk = await chrome.tabs.getCurrent();
  const tab = await chrome.tabs.create({ url: signInPage + "#" + state });
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      chrome.runtime.onMessage.removeListener(receive);
      chrome.tabs.onRemoved.removeListener(closed);
      clearTimeout(timer);
    };
    const closed = (id: number) => {
      if (id !== tab.id) return;
      cleanup();
      reject(Error("Google sign-in was cancelled."));
    };
    const receive = (msg: any, sender: chrome.runtime.MessageSender) => {
      if (
        sender.id !== chrome.runtime.id ||
        sender.tab?.id !== tab.id ||
        sender.frameId !== 0 ||
        sender.url?.split("#")[0] !== signInPage ||
        msg?.type !== "termleaf-google" ||
        msg.state !== state
      )
        return;
      cleanup();
      if (tab.id !== undefined) void chrome.tabs.remove(tab.id).catch(() => {});
      if (desk?.id !== undefined)
        void chrome.tabs.update(desk.id, { active: true }).catch(() => {});
      if (typeof msg.idToken === "string" && msg.idToken)
        resolve({ idToken: msg.idToken });
      else if (typeof msg.accessToken === "string" && msg.accessToken)
        resolve({ accessToken: msg.accessToken });
      else
        reject(
          Error(
            "Google sign-in did not finish. Try again or use your device profile.",
          ),
        );
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(
        Error(
          "Google sign-in timed out. Choose Continue with Google to try again.",
        ),
      );
    }, 300000);
    chrome.tabs.onRemoved.addListener(closed);
    chrome.runtime.onMessage.addListener(receive);
  });
}
