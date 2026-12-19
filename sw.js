// Dartix – service worker (hors-ligne). Change CACHE à chaque mise à jour du site.
const CACHE = 'dartix-v23';
const FILES = ['virtual.js','son.html','receive.js','sound.js','arcade.css?v=23','network.js?v=23','journal.html','tablette.html','tablette.html?v=23','tablet.js?v=23','vendor/peer.js','vendor/qr.js','host.js?v=23','./','index.html','manifest.webmanifest','splash.jpg','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png',
 'orbitron-latin-500-normal.woff2','orbitron-latin-700-normal.woff2','orbitron-latin-900-normal.woff2','press-start-2p-latin-400-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^dartix-v[0-9]+$/.test(x) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
