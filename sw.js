// Dartix – service worker (hors-ligne). Change CACHE à chaque mise à jour du site.
const CACHE = 'dartix-v26';
const FILES = ['humour.js?v=26','coin.js?r=3','gg.svg?r=2','profiles.js','guide.js?v=26','studio/','studio/index.html','player.js?v=26','virtual.js?v=26','son.html','son.html?v=26','receive.js?v=26','sound.js?v=26','arcade.css?v=26','network.js?v=26','journal.html','tablette.html','tablette.html?v=26','tablet.js?v=26','vendor/peer.js','vendor/qr.js','host.js?v=26','./','index.html','manifest.webmanifest','splash.jpg','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png',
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
