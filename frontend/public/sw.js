const CACHE_NAME = 'monetizeai-v2';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('/api/')) {
    e.respondWith(fetch(e.request).catch(() => 
      new Response(JSON.stringify({offline: true}), {headers: {'Content-Type': 'application/json'}})
    ));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

self.addEventListener('push', (e) => {
  const data = e.data?.json() || {};
  e.waitUntil(self.registration.showNotification(
    data.title || 'MonetizeAI',
    { body: data.body || 'Agent update!', icon: '/icon-192x192.png' }
  ));
});
