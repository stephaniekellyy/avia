import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SosDemo } from '@/components/sos-demo';

export default async function SosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('sos');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <SosDemo
        labels={{
          hold: t('hold'),
          holding: t('holding'),
          triggered: t('triggered'),
          triggeredBody: t('triggeredBody'),
          cancel: t('cancel'),
          cancelled: t('cancelled'),
          notified: t('notified'),
          recipients: t.raw('recipients') as string[],
        }}
      />
    </div>
  );
}
