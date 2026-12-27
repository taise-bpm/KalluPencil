const CACHE_NAME = 'ml-inscript-v4';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './editor.html',
  './tutor.html',
  './speedtest.html',
  './about.html',
  './css/ui.css',
  './css/home.css',
  './css/style.css',
  './css/tutor.css',
  './css/speedtest.css',
  './css/about.css',
  './src/home-app.js',
  './src/bundle.js',
  './src/tutor-app.js',
  './src/speedtest-app.js',
  './src/about-app.js',
  './data/other-apps.json',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(e.request).catch(() => {
        if (e.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      });
    })
  );
});

