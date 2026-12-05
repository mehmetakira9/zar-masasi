// Manhwa ve Anime Takipçisi — çevrimdışı çalışma (service worker)
// Uygulamayı güncellediğinde VERSION'ı artır ki telefonlar yeni dosyaları alsın.
const VERSION = 'manhwa-v1';
const FILES = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  // Sadece bu uygulamanın eski önbelleklerini sil (aynı sitedeki diğer uygulamalara dokunma)
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('manhwa-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Sadece bu uygulamanın klasöründeki dosyalar
  if (!url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
});
