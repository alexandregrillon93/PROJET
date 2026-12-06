const CACHE='muscu-coach-pro-v20';
const APP_SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./react.production.min.js','./react-dom.production.min.js','./tailwindcss.js','./data-validation.js'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_SHELL.map(path => new Request(path, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('muscu-coach-pro-') && k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const response = fetch(new Request(event.request, { cache: 'no-store' }));
  event.waitUntil(response.then(result => {
    if (!result.ok) return;
    const copy = result.clone();
    return caches.open(CACHE).then(cache => cache.put(event.request, copy));
  }).catch(() => {}));

  event.respondWith(response.catch(async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    if (event.request.mode === 'navigate') {
      const shell = await cache.match('./index.html');
      if (shell) return shell;
    }
    return Response.error();
  }));
});
