// 인터넷이 되면 늘 새 파일을 쓰고, 끊겼거나 답이 너무 늦을 때만 받아 둔 파일을 씁니다
const SHELF = 'school';
const WAIT = 4000;
// 답이 늦으면 잠시 동안은 받아 둔 것만 씁니다. 그래야 옛 파일과 새 파일이 섞이지 않습니다
let weak = 0;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const shelf = await caches.open(SHELF);
    const page = e.request.mode === 'navigate';
    const code = page || /\.(js|css)$/.test(url.pathname);
    const kept = async () => await shelf.match(e.request, { ignoreSearch: true }) ?? (page ? await shelf.match('./') : undefined);
    if (Date.now() < weak) { const old = await kept(); if (old) return old; }
    let late = false;
    const fresh = fetch(e.request).then((r) => {
      if (r.ok && !r.redirected && r.status === 200 && !(late && code)) e.waitUntil(shelf.put(e.request, r.clone()).catch(() => {}));
      return r;
    });
    let bell;
    const slow = new Promise((ok) => { bell = setTimeout(async () => {
      const old = await kept();
      if (!old) return;
      late = true;
      if (code) weak = Date.now() + 30000;
      ok(old);
    }, WAIT); });
    try {
      return await Promise.race([fresh, slow]);
    } catch (err) {
      const old = await kept();
      if (old) return old;
      throw err;
    } finally { clearTimeout(bell); }
  })());
});
