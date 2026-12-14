// Dartix – service worker (hors-ligne). Change CACHE à chaque mise à jour du site.
const CACHE = 'dartix-v1';
const FILES = ['./','index.html','manifest.webmanifest','assets/splash.jpg','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/apple-touch-icon.png','assets/favicon-32.png',
 'fonts/orbitron-latin-500-normal.woff2','fonts/orbitron-latin-700-normal.woff2','fonts/orbitron-latin-900-normal.woff2','fonts/press-start-2p-latin-400-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
