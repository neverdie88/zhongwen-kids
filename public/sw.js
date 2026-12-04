// Service Worker for Little Lantern (Zhongwen Book 2 PWA).
// Uses relative URLs so it works both at `/` (local) and `/zhongwen-kids/` (GitHub Pages).
const CACHE_NAME = 'little-lantern-v20261127-lesson12';
const PRECACHE_URLS = [
  './',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'styles.css',
  'chinese-font.css',
  'speech-homework.css',
  'word-study.css',
  'exercise-types.css',
  'lesson-progress.css',
  'new-exercises.css',
  'workbook-homework.css?v=20261127-lesson12',
  'practice-games.css?v=20261127-lesson12',
  'focus-layout.css?v=20261127-lesson12',
  'app.js?v=20261127-lesson12',
  'word-study.mjs?v=20261127-lesson12',
  'exercise-data.mjs?v=20261127-lesson12',
  'extra-exercise-data.mjs',
  'workbook-homework.mjs?v=20261127-lesson12',
  'progress-store.mjs?v=20261127-lesson12',
  'practice-games.mjs?v=20261127-lesson12',
  'practice-games-view.mjs?v=20261127-lesson12',
  'speech-check.mjs',
  'browser-asr.mjs',
  'audio-prep.mjs',
  'voice-style.mjs',
  'transcript-pinyin.mjs',
  'vendor/hanzi-writer.min.js',
  'vendor/pinyin-pro.mjs',
  'vendor/opencc-t2cn.js',
  'data/book2.json',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function shouldSkipCache(url) {
  // Skip local API routes and large on-device ASR model binaries so mobile storage stays light.
  return /\/api\//.test(url.pathname) || /\/(models|vendor\/sherpa|vendor\/transformers)\//.test(url.pathname);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || shouldSkipCache(url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put('./', copy));
          }
          return response;
        })
        .catch(() => caches.match('./'))
    );
    return;
  }

  // Stale-while-revalidate for app assets, fonts, and stroke-order JSONs.
  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(request).then(cached => {
        const network = fetch(request).then(response => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        }).catch(() => cached);
        return cached || network;
      })
    )
  );
});
