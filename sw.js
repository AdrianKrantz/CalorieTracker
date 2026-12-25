'use strict';

const CACHE = 'calorietracker-v56';
const MIRROR_CACHE = 'calorietracker-mirror';
const ASSETS = [
'./',
'./index.html',
'./styles.css?v=56',
'./js/utils.js?v=56',
'./js/calendar.js?v=56',
'./js/content.js?v=56',
'./js/seasons/registry.js?v=56',
'./js/seasons/christmas.js?v=56',
'./js/seasons/new-year.js?v=56',
'./js/seasons/kings-day.js?v=56',
'./js/seasons/easter.js?v=56',
'./js/seasons/lente.js?v=56',
'./js/seasons/zomer.js?v=56',
'./js/seasons/chaharshanbe-suri.js?v=56',
'./js/seasons/nowruz.js?v=56',
'./js/seasons/sizdah-bedar.js?v=56',
'./js/seasons/yalda.js?v=56',
'./js/seasons/sadeh.js?v=56',
'./js/seasons/sepandarmazgan.js?v=56',
'./js/seasons/mehregan.js?v=56',
'./js/seasons/index.js?v=56',
'./js/icons.js?v=56',
'./js/exercise-library.js?v=56',
'./js/workout-catalog.js?v=56',
'./js/cardio.js?v=56',
'./js/backup.js?v=56',
'./js/theme.js?v=56',
'./js/state.js?v=56',
'./js/habits.js?v=56',
'./js/decor.js?v=56',
'./js/ui.js?v=56',
'./js/voice.js?v=56',
'./js/celebrate.js?v=56',
'./js/ai.js?v=56',
'./js/editor.js?v=56',
'./js/settings.js?v=56',
'./js/fitness.js?v=56',
'./js/app.js?v=56',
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