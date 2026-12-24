'use strict';

const CACHE = 'calorietracker-v37';
const MIRROR_CACHE = 'calorietracker-mirror';
const ASSETS = [
'./',
'./index.html',
'./styles.css?v=37',
'./js/utils.js?v=37',
'./js/calendar.js?v=37',
'./js/content.js?v=37',
'./js/seasons/registry.js?v=37',
'./js/seasons/christmas.js?v=37',
'./js/seasons/new-year.js?v=37',
'./js/seasons/kings-day.js?v=37',
'./js/seasons/easter.js?v=37',
'./js/seasons/lente.js?v=37',
'./js/seasons/zomer.js?v=37',
'./js/seasons/chaharshanbe-suri.js?v=37',
'./js/seasons/nowruz.js?v=37',
'./js/seasons/sizdah-bedar.js?v=37',
'./js/seasons/yalda.js?v=37',
'./js/seasons/sadeh.js?v=37',
'./js/seasons/sepandarmazgan.js?v=37',
'./js/seasons/mehregan.js?v=37',
'./js/seasons/index.js?v=37',
'./js/backup.js?v=37',
'./js/theme.js?v=37',
'./js/state.js?v=37',
'./js/decor.js?v=37',
'./js/ui.js?v=37',
'./js/celebrate.js?v=37',
'./js/ai.js?v=37',
'./js/editor.js?v=37',
'./js/settings.js?v=37',
'./js/app.js?v=37',
'./manifest.json',
'./manifest-dark.json',
'./icons/icon-192.png?v=6',
'./icons/icon-512.png?v=6',
'./icons/icon-maskable-512.png?v=6',
'./icons/apple-touch-icon.png?v=6',
'./icons/favicon-32.png?v=6'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== MIRROR_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const fallback = await caches.match('./index.html');
          if (fallback) return fallback;
        }
        return new Response('Offline', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain' },
        });
      })
  );
});