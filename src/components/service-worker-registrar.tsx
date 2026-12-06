'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker in production builds only.
 *
 * In development it actively unregisters any worker left over from an
 * earlier production run on the same origin (usually localhost:3000).
 * Otherwise that worker keeps answering requests in dev and can serve stale
 * scripts, which shows up as a hydration mismatch.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => Promise.all(registrations.map((r) => r.unregister())))
        .then(() => caches?.keys?.())
        .then((keys) => Promise.all((keys ?? []).map((key) => caches.delete(key))))
        .catch(() => undefined);
      return;
    }

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Registration failure must never break the app: help and SOS work
      // without the service worker, only offline support is lost.
    });
  }, []);

  return null;
}
