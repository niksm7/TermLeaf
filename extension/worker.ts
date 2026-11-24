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
