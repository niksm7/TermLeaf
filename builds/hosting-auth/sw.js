// Retire the previously hosted desk's application cache. Device notebooks live in IndexedDB.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.startsWith('termleaf-')).map(name => caches.delete(name)));
  await self.clients.claim();
  await self.registration.unregister();
})()));
