// Offline cache for the app shell: works on the trail without signal.
const CACHE = 'trailmark-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon-maskable-512.png',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'vendor/leaflet/images/layers.png', 'vendor/leaflet/images/layers-2x.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith('trailmark-tiles')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;   // map tiles: the page caches those itself
  const cached = () => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' })
    .then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
  // network first so updates arrive; cache when offline, or after 4 s on a weak trail signal
  const net = fetch(e.request);
  e.waitUntil(net.then(r => {
    if (!r.ok || new URL(e.request.url).origin !== location.origin) return;
    const copy = r.clone();   // cloned before the page reads the body
    return caches.open(CACHE).then(c => c.put(e.request, copy));
  }).catch(() => {}));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const give = r => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => cached().then(give), 4000);
    net.then(r => { clearTimeout(timer); give(r); },
      () => { clearTimeout(timer); cached().then(r => { give(r); if (!done) { done = true; resolve(Response.error()); } }); });
  }));
});
