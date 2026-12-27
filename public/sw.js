// 인터넷이 되면 늘 새 파일을 쓰고, 끊겼을 때만 받아 둔 파일을 씁니다
const SHELF = 'school';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const shelf = await caches.open(SHELF);
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok && !fresh.redirected && fresh.status === 200) e.waitUntil(shelf.put(e.request, fresh.clone()).catch(() => {}));
      return fresh;
    } catch (err) {
      const kept = await shelf.match(e.request, { ignoreSearch: true }) ?? (e.request.mode === 'navigate' ? await shelf.match('./') : undefined);
      if (kept) return kept;
      throw err;
    }
  })());
});
