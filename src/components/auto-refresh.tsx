'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Polls the server by re-fetching the current route.
 *
 * Stands in for the WebSocket/SSE channel in the plan. Vercel's serverless
 * functions cannot hold a socket open, and the plan already specifies polling
 * as the fallback that must work when the stream dies, so the demo ships the
 * fallback and treats the stream as a later optimisation.
 *
 * Deliberately not announced to screen readers: the pages that use this have
 * their own live regions for the parts that actually change.
 */
export function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);

  return null;
}
