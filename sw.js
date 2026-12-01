const CACHE_NAME = 'atm-tts-v9-complete';
const ASSETS = [
  './', './index.html', './style.css', './engine.js', './ui.js',
  './ch1.js', './ch2.js', './ch3.js', './ch4.js', './ch5.js', './ch6.js',
  './ch7.js', './ch8.js', './ch9.js', './ch10.js', './ch11.js', './ch12.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});