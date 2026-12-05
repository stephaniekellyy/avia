import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ReportDemo } from '@/components/report-demo';

export default async function ReportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('report');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <ReportDemo
        zones={t.raw('zones') as string[]}
        labels={{
          whatLabel: t('whatLabel'),
          whatPlaceholder: t('whatPlaceholder'),
          locationLabel: t('locationLabel'),
          severityLabel: t('severityLabel'),
          severities: {
            low: t('severities.low'),
            medium: t('severities.medium'),
            high: t('severities.high'),
          },
          submit: t('submit'),
          submitted: t('submitted'),
          submittedBody: t('submittedBody'),
          another: t('another'),
        }}
      />
    </div>
  );
}
