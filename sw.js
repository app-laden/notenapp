/* Notenapp Service Worker – v2 (GitHub Pages)
   Strategie: Netzwerk zuerst, bei Offline → Cache-Fallback.
   Cache-Name hochzählen → erzwingt Update bei nächstem Aufruf mit Netz.
*/
const CACHE = 'notenapp-v2';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (!e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// Update-Signal der Seite: sofort aktivieren
self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});
