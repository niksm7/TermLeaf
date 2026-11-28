chrome.action.onClicked.addListener((tab) => {
  if (tab.windowId === undefined) return;
  chrome.sidePanel
    .open({ windowId: tab.windowId })
    .catch((err) => console.warn("Termleaf capture panel:", err.message));
  // An already-open panel may be waiting for activeTab on this particular tab.
  // On first open there is no listener yet and no pending capture to resume.
  chrome.runtime
    .sendMessage({
      type: "toolbar-invoked",
      tabId: tab.id,
      windowId: tab.windowId,
    })
    .catch(() => {});
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "termleaf-selection",
    title: "Study this passage in Termleaf",
    contexts: ["selection"],
  });
});
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "termleaf-selection" || !tab || !info.selectionText)
    return;
  void chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
  const ref = new URL(info.frameUrl || info.pageUrl || "about:blank");
  const url = /^https?:$/.test(ref.protocol) ? ref.origin + ref.pathname : "";
  void chrome.storage.session
    .set({
      ["clip-" + tab.windowId]: {
        text: info.selectionText.slice(0, 30000),
        title: tab.title || "Web note",
        url,
      },
    })
    .then(() => chrome.runtime.sendMessage({ type: "context-selection" }))
    .catch(() => {});
});
