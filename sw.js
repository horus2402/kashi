const V = 'kashi-v9';
const SHELL = ['./', './index.html', './manifest.webmanifest', './furi-worker.js', './style.css', './icon-192.png', './icon-512.png', './icon-180.png', './js/00-core.js', './js/10-i18n.js', './js/20-theme.js', './js/30-furigana.js', './js/40-lyrics-api.js', './js/50-navigation.js', './js/51-search.js', './js/52-favorites.js', './js/60-song-view.js', './js/70-karaoke.js', './js/75-word-menu.js', './js/80-history.js', './js/82-backup.js', './js/85-spotify.js', './js/90-settings.js', './js/92-paste-and-clear.js', './js/95-device.js', './js/99-start.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'lrclib.net') return; // las búsquedas siempre van a la red

  const cdn = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  if (cdn) {
    // diccionario y fuentes: primero caché, se descargan solo una vez
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return res;
    })));
  } else if (url.origin === location.origin) {
    // la app: primero red (para recibir actualizaciones), con caché como respaldo sin conexión
    // 'no-cache' = preguntar al servidor si hay versión nueva (sin esto, el navegador puede reutilizar hasta 10 min la copia vieja)
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
  }
});
