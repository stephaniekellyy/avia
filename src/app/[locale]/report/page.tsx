import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ReportDemo } from '@/components/report-demo';
import { listZones, zoneFullName } from '@/lib/zones';

export default async function ReportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('report');

  const kinds = ['lift', 'ramp', 'door', 'toilet', 'tactile', 'parking', 'other'] as const;
  const severities = ['low', 'medium', 'high'] as const;

  const zones = listZones().map((zone) => ({ id: zone.id, label: zoneFullName(zone, locale) }));

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('title')}</h1>
        <p className="mt-1 max-w-prose text-sm text-muted sm:text-base">{t('intro')}</p>
      </div>

      <ReportDemo
        zones={zones}
        labels={{
          kindLabel: t('kindLabel'),
          kinds: Object.fromEntries(kinds.map((kind) => [kind, t(`kinds.${kind}`)])),
          whatLabel: t('whatLabel'),
          whatPlaceholder: t('whatPlaceholder'),
          locationLabel: t('locationLabel'),
          severityLabel: t('severityLabel'),
          severities: Object.fromEntries(severities.map((level) => [level, t(`severities.${level}`)])),
          notifyLabel: t('notifyLabel'),
          submit: t('submit'),
          submitted: t('submitted'),
          submittedBody: t('submittedBody'),
          another: t('another'),
          ticket: t('ticket'),
        }}
      />
    </div>
  );
}
