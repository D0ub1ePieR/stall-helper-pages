const assets = ["index.html","manifest.webmanifest","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png"];
const scope = self.registration.scope;
const prefix = 'stall-helper:' + scope + ':';
const cacheName = prefix + '4080676e34d73da0';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(file => new Request(new URL(file, scope), { cache: 'reload' })));
    // Let the browser wait for open sales windows to close before switching versions.
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const file = url.href === scope ? 'index.html' : assets.find(path => new URL(path, scope).href === url.href);
  if (!file) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(new URL(file, scope).href) || fetch(request);
  })());
});
