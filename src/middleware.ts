import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Run on every path except Next internals, the service worker, the manifest
  // and static assets.
  matcher: ['/((?!api|_next|sw.js|manifest.webmanifest|icons|.*\\..*).*)'],
};
