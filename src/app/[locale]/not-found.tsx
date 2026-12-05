import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

/** Localised 404 inside the app shell. */
export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{t('title')}</h1>
      <p className="max-w-prose text-base">{t('body')}</p>
      <Link
        href="/"
        className="target inline-flex items-center rounded-card bg-blue-700 px-4 font-medium text-white hover:bg-blue-900"
      >
        {t('backHome')}
      </Link>
    </div>
  );
}
