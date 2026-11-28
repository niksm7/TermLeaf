// An isolated content script on the project's dedicated HTTPS callback page.
window.addEventListener("message", (event) => {
  if (
    event.source !== window ||
    event.origin !== location.origin ||
    window !== top
  )
    return;
  const result = event.data;
  if (
    result?.type !== "termleaf-google" ||
    result.state !== location.hash.slice(1)
  )
    return;
  void chrome.runtime.sendMessage(result).catch(() => {});
});
