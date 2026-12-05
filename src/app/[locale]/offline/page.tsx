import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Card, CardBody, CardTitle } from '@/components/ui/card';

/**
 * Offline fallback served by the service worker when a navigation fails.
 * Task 4 will extend this to show any help request still queued for sending.
 */
export default async function OfflinePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('app');

  return (
    <Card>
      <CardTitle as="h1">{t('name')}</CardTitle>
      <CardBody>
        <p className="text-base">{t('tagline')}</p>
      </CardBody>
    </Card>
  );
}
