import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

/**
 * TASK 1 PLACEHOLDER - guard (satpam) queue.
 * Mobile-first with large targets. The live queue, accept/arrive/complete
 * transitions and the alarm arrive in Task 6.
 */
export default async function GuardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('guard');
  const tStatus = await getTranslations('status');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <StatusBadge tone="success" label={t('onShift')} />
      </div>

      <p className="max-w-prose text-base">{t('intro')}</p>

      <Card>
        <CardTitle>{tStatus('sent')}</CardTitle>
        <CardBody>
          <p className="text-base">{t('queueEmpty')}</p>
        </CardBody>
      </Card>
    </div>
  );
}
