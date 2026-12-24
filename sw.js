/* Meridian, a 3D weather globe. This keeps a copy of the page on the device, so that it also opens without internet.
   Online, the newest version always comes first; the copy steps in only when the network fails or takes over five seconds. */
const COPY = 'meridian';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(COPY).then(c => c.addAll(['./', 'icon.png']))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(COPY)).put('./', r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const quick = await Promise.race([net.catch(() => null), new Promise(done => setTimeout(done, 5000))]); if (quick) return quick;
    return (await caches.match('./')) || net;
  })());
});
