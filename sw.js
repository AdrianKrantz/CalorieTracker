'use strict';

const CACHE = 'calorietracker-v59';
const MIRROR_CACHE = 'calorietracker-mirror';
const ASSETS = [
'./',
'./index.html',
'./styles.css?v=59',
'./js/utils.js?v=59',
'./js/calendar.js?v=59',
'./js/content.js?v=59',
'./js/seasons/registry.js?v=59',
'./js/seasons/christmas.js?v=59',
'./js/seasons/new-year.js?v=59',
'./js/seasons/kings-day.js?v=59',
'./js/seasons/easter.js?v=59',
'./js/seasons/lente.js?v=59',
'./js/seasons/zomer.js?v=59',
'./js/seasons/chaharshanbe-suri.js?v=59',
'./js/seasons/nowruz.js?v=59',
'./js/seasons/sizdah-bedar.js?v=59',
'./js/seasons/yalda.js?v=59',
'./js/seasons/sadeh.js?v=59',
'./js/seasons/sepandarmazgan.js?v=59',
'./js/seasons/mehregan.js?v=59',
'./js/seasons/index.js?v=59',
'./js/icons.js?v=59',
'./js/exercise-library.js?v=59',
'./js/workout-catalog.js?v=59',
'./js/cardio.js?v=59',
'./js/backup.js?v=59',
'./js/theme.js?v=59',
'./js/state.js?v=59',
'./js/habits.js?v=59',
'./js/decor.js?v=59',
'./js/ui.js?v=59',
'./js/voice.js?v=59',
'./js/celebrate.js?v=59',
'./js/ai.js?v=59',
'./js/editor.js?v=59',
'./js/settings.js?v=59',
'./js/fitness.js?v=59',
'./js/app.js?v=59',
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

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'CACHE_EXERCISE_IMAGES' || !Array.isArray(data.urls)) return;
  const work = (async () => {
    const cache = await caches.open(CACHE);
    const missing = [];
    for (const rawUrl of data.urls) {
      if (typeof rawUrl !== 'string' || !rawUrl.startsWith(self.location.origin)) continue;
      let cached;
      try {
        cached = await cache.match(rawUrl);
      } catch {
        /* ignore cache lookup errors */
      }
      if (!cached) missing.push(rawUrl);
    }
    for (let i = 0; i < missing.length; i += 12) {
      await Promise.allSettled(
        missing.slice(i, i + 12).map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' });
            if (response && response.ok) await cache.put(url, response.clone());
          } catch {
            /* try again on the next launch */
          }
        })
      );
    }
  })();
  if (typeof event.waitUntil === 'function') event.waitUntil(work);
});