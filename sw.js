// Offline support: network first, so updates show up at once; the cache answers when there is no network.
// Every file the game needs is listed here (tests/shared.test.js checks the list).
const CACHE = 'cloud-control-v1';
const FILES = [
  './',
  'index.html',
  'spectator.html',
  'src/board/initials.js',
  'src/board/rankings.js',
  'src/board/sky.js',
  'src/board/spectator.css',
  'src/board/spectator.js',
  'src/board/widget.js',
  'src/booth/attract.js',
  'src/booth/audio.js',
  'src/booth/staff.js',
  'src/game/art.js',
  'src/game/countdown.js',
  'src/game/effects.js',
  'src/game/play.js',
  'src/game/result.js',
  'src/game/round.js',
  'src/game/rules.js',
  'src/game/spawner.js',
  'src/game/tuning.js',
  'src/main.js',
  'src/shared/bus.js',
  'src/shared/config.js',
  'src/shared/storage.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          e.waitUntil(caches.open(CACHE).then((cache) => cache.put(e.request, copy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()),
  );
});
