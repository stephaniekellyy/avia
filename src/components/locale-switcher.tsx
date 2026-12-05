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
    <div className="flex items-center gap-2">
      <label htmlFor="locale-switcher" className="text-sm font-medium">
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
        className="target rounded-card border border-border bg-white px-3 py-2 text-base text-blue-900"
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
