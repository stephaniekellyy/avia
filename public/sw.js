/**
 * Avia service worker.
 *
 * Hand-written on purpose: the Next.js PWA plugin ecosystem is volatile, and
 * this file only needs two behaviours for Task 1.
 *
 *  1. Precache an offline fallback so the app shell opens without a network.
 *  2. Network-first for navigations, falling back to the cached offline page.
 *
 * The offline request queue (Background Sync for help requests) is Task 4;
 * push notification handling for guards is Task 7. Both will extend this file.
 */

const CACHE_VERSION = 'avia-v1';

/**
 * Localised path, not '/offline'. Routing redirects the unprefixed path to the
 * default locale, and cache.add() rejects on redirects, so precaching
 * '/offline' would silently fail.
 */
const OFFLINE_URL = '/id/offline';

const PRECACHE = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      // Tolerate individual failures so one missing asset cannot block install.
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

  // Navigations: network first, offline page as the fallback. A safety app must
  // never serve a stale page when the network is actually available.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE_VERSION);
          return (await cache.match(OFFLINE_URL)) ?? Response.error();
        }
      })(),
    );
    return;
  }

  // Static assets: cache first, then network, then give up quietly.
  if (request.destination === 'image' || request.destination === 'style' || request.destination === 'script') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_VERSION);
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          const response = await fetch(request);
          if (response.ok) cache.put(request, response.clone());
          return response;
        } catch {
          return Response.error();
        }
      })(),
    );
  }
});
