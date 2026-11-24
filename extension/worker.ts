chrome.action.onClicked.addListener((tab) => {
  if (tab.windowId !== undefined)
    chrome.sidePanel
      .open({ windowId: tab.windowId })
      .catch((err) => console.warn("Termleaf capture panel:", err.message));
});
