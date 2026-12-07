const PREFIX = 'oot-hall-checklist-';
const CACHE = PREFIX + 'v1';
const ROOT = new URL('./', self.location).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const manifest = await fetch(new URL('precache.json', ROOT), { cache: 'no-store' }).then(r => { if (!r.ok) throw Error('Missing offline manifest'); return r.json(); });
    const urls = manifest.map(path => new URL(path, ROOT));
    await cache.addAll(urls.filter(url => url.origin === self.location.origin).map(url => url.href));
    await Promise.allSettled(urls.filter(url => url.origin !== self.location.origin).map(async url => {
      const response = await fetch(new Request(url.href, { mode: 'no-cors', credentials: 'omit' }));
      if (response.ok || response.type === 'opaque') await cache.put(url.href, response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => { for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key); await self.clients.claim(); })());
});
self.addEventListener('fetch', event => {
  const isOwnFile = event.request.url.startsWith(ROOT);
  const isReferenceImage = event.request.destination === 'image' && event.request.url.startsWith('https://cdn.wikimg.net/en/zeldawiki/images/');
  if (event.request.method !== 'GET' || (!isOwnFile && !isReferenceImage)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === 'navigate') {
      try { const response = await fetch(event.request); if (response.ok) await cache.put(new URL('index.html', ROOT), response.clone()); return response; }
      catch { return await cache.match(new URL('index.html', ROOT)) || Response.error(); }
    }
    const cached = await cache.match(event.request); if (cached) return cached;
    const response = await fetch(event.request);
    if (isReferenceImage && (response.ok || response.type === 'opaque')) await cache.put(event.request, response.clone());
    return response;
  })());
});
