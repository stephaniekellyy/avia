'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';

/**
 * Keeps <html lang> in step with the active locale.
 *
 * The lang attribute is set server-side by the root layout, which is correct
 * on a fresh request. But switching language is a client-side navigation, and
 * the root layout does not re-render for it, so the attribute would otherwise
 * stay on the previous locale. WCAG 3.1.1 requires it to be accurate, and
 * screen readers switch voice based on it.
 */
export function HtmlLangSync() {
  const locale = useLocale();

  useEffect(() => {
    if (document.documentElement.lang !== locale) {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return null;
}
