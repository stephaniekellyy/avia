/**
 * Avia service worker.
 *
 * Network-first for everything, with the cache used only when the network
 * fails. The first version cached scripts cache-first and never expired them;
 * in development Next.js serves scripts at unchanging URLs, so the browser
 * kept running old code against new server HTML and React reported a
 * hydration mismatch. Bumping CACHE_VERSION clears every older cache.
 */
const CACHE_VERSION = 'avia-v2';

/**
 * Localised path, not '/offline': routing redirects the unprefixed path, and
 * cache.add() rejects on redirects.
 */
const OFFLINE_URL = '/id/offline';

const PRECACHE = [OFFLINE_URL, '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      await Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: 'reload' }))));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        // Keep a copy of static assets for offline use, but never serve it
        // while the network works.
        if (response.ok && url.pathname.startsWith('/_next/static/')) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE_VERSION);
        const cached = await cache.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          return (await cache.match(OFFLINE_URL)) ?? Response.error();
        }
        return Response.error();
      }
    })(),
  );
});
