const CACHE_NAME = 'atm-tts-v15-overhaul';
const ASSETS = [
  './', './index.html', './style.css', './engine.js', './ui.js',
  './ch1.js', './ch2.js', './ch3.js', './ch4.js', './ch5.js', './ch6.js',
  './ch7.js', './ch8.js', './ch9.js', './ch10.js', './ch11.js', './ch12.js', './ch13.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Use reload to bypass HTTP cache during install so fresh files are precached
      Promise.all(ASSETS.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => cache.add(url))
      ))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first with 2.5s timeout (prevents lie-fi hangs) + navigation fallback to ./index.html
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(e.request, { signal: controller.signal });
      clearTimeout(timer);
      if (res && res.ok && res.type === 'basic') {
        cache.put(e.request, res.clone());
      }
      return res;
    } catch (_) {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      if (cached) return cached;
      if (e.request.mode === 'navigate') {
        const fallback = await cache.match('./index.html', { ignoreSearch: true });
        if (fallback) return fallback;
      }
      return new Response('Offline — open once while online to cache.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain' }
      });
    }
  })());
});