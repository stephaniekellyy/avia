'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { locales, type Locale } from '@/i18n/routing';
import { useTransition } from 'react';

/**
 * A real <select> with a visible <label>: native keyboard behaviour, native
 * screen-reader semantics, and no custom ARIA to get wrong.
 */
export function LocaleSwitcher() {
  const t = useTranslations('app');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const labels: Record<Locale, string> = {
    id: t('languageIndonesian'),
    en: t('languageEnglish'),
  };

  return (
    <div className="flex shrink-0 items-center gap-2">
      {/* The label stays in the accessibility tree at every breakpoint; only
          its visual presentation collapses on narrow screens. */}
      <label htmlFor="locale-switcher" className="text-sm font-medium max-sm:sr-only">
        {t('languageLabel')}
      </label>
      <select
        id="locale-switcher"
        name="locale"
        value={locale}
        disabled={isPending}
        onChange={(event) => {
          const next = event.target.value as Locale;
          startTransition(() => {
            router.replace(pathname, { locale: next });
          });
        }}
        className="target rounded-xl border border-border bg-white px-2.5 py-2 text-sm font-semibold text-ink"
      >
        {locales.map((value) => (
          <option key={value} value={value}>
            {labels[value]}
          </option>
        ))}
      </select>
    </div>
  );
}
