// Dartix – service worker (hors-ligne). Change CACHE à chaque mise à jour du site.
const CACHE = 'dartix-v28-dmd2';
const FILES = ['theme.js?v=28dmd','virtual.js?v=28dmd','tablet.js?v=28dmd','cinema.js?v=28dmd','theme.js?v=28','theme.css?v=28','cinema.js','flechettes.js?v=27.1','studio/triple.jpg','studio/triple.js','studio/triple.html','studio/gifs.js','studio/library.js','humour.js?v=27','coin.js?r=3','gg.svg?r=2','profiles.js','guide.js?v=27','studio/','studio/index.html','player.js?v=27','virtual.js?v=27.1','son.html','son.html?v=27','receive.js?v=27','sound.js?v=27','arcade.css?v=27','network.js?v=27','journal.html','tablette.html','tablette.html?v=27','tablet.js?v=27','vendor/peer.js','vendor/qr.js','host.js?v=27','./','index.html','manifest.webmanifest','splash.jpg','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png',
 'orbitron-latin-500-normal.woff2','orbitron-latin-700-normal.woff2','orbitron-latin-900-normal.woff2','press-start-2p-latin-400-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^dartix-v[0-9]+$/.test(x) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    if(e.request.mode==='navigate')return (await net)||hit;return hit || net;
  }));
});
