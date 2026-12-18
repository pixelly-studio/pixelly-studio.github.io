// Çay Ocağı — site ve oyun için çevrimdışı önbellek
const V = 'cay-ocagi-site-v16';
const CORE = ['./', 'index.html', 'site.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'oyna/', 'oyna/index.html', 'oyna/style.css', 'oyna/game.js', 'oyna/audio.js', 'gizlilik/'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Önce ağ: güncelleme hemen gelir; internet yoksa önbellekten açılır.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('oyna/index.html')))
  );
});
