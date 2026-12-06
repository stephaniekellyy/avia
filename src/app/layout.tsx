import { getLocale } from 'next-intl/server';
import type { Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#1D4ED8',
  // Never block zoom: pinch-zoom is an accessibility requirement (WCAG 1.4.4).
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

/**
 * Root layout.
 *
 * It owns <html> and <body> so that root-level routes (the global not-found)
 * have a root layout, which Next.js requires. The locale comes from
 * next-intl's request context, populated by the middleware, so `lang` is
 * still correct per request.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
