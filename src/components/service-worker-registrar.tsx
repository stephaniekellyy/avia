'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker after hydration. Kept in its own client
 * component so the locale layout can stay a server component.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Registration failure must never break the app: the help and SOS flows
      // work without the service worker, only offline support is lost.
    });
  }, []);

  return null;
}
