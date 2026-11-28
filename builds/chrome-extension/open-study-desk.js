// A unique launcher URL lets an already-installed 1.x service worker update
// before it serves the saved home page and bundle from its previous cache.
(async () => {
  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    const reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    await reg.update();
    const worker = reg.installing || reg.waiting;
    if (worker && !["activated", "redundant"].includes(worker.state)) {
      await new Promise(resolve => {
        worker.addEventListener("statechange", () => {
          if (["activated", "redundant"].includes(worker.state)) resolve();
        });
      });
    }
  }
})().catch(() => {}).finally(() => location.replace("./"));
