import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';

/**
 * TASK 1 PLACEHOLDER - user home.
 * Mobile-first. The help and SOS buttons are styled and sized to their final
 * accessible dimensions (48px minimum target) but are intentionally inert:
 * the request flow, location resolver and SOS fanout arrive in Tasks 4 and 9.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardTitle>{t('requestHelp')}</CardTitle>
          <CardBody>
            <p className="text-sm">{t('requestHelpHint')}</p>
            <Button size="large" variant="primary" className="w-full" disabled>
              {t('requestHelp')}
            </Button>
          </CardBody>
        </Card>

        <Card>
          <CardTitle>{t('sos')}</CardTitle>
          <CardBody>
            <p className="text-sm">{t('sosHint')}</p>
            <Button size="large" variant="danger" className="w-full" disabled>
              {t('sos')}
            </Button>
          </CardBody>
        </Card>
      </div>

      <section aria-labelledby="status-heading">
        <h2 id="status-heading" className="text-xl font-semibold">
          {t('statusHeading')}
        </h2>
        <p className="mt-2 text-base">{t('statusEmpty')}</p>
      </section>
    </div>
  );
}
