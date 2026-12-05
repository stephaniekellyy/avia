import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { recordScan } from '@/lib/location-actions';
import { findPoint, findZone, pointLabel, zoneFullName } from '@/lib/zones';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

/**
 * QR / NFC plate landing page. No login required: a visitor who has never
 * installed the app can scan a plate and ask for help from exactly where
 * they are standing.
 *
 * The token identifies a physical plate bolted to one spot, which is why this
 * is the highest-confidence location source in the resolver.
 */
export default async function ScanPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  setRequestLocale(locale);

  const point = findPoint(token);
  const zone = findZone(point?.zoneId);
  if (!point || !zone) notFound();

  const t = await getTranslations('scan');
  const tHelp = await getTranslations('help');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <Card>
        <CardTitle as="h2">{t('youAreHere')}</CardTitle>
        <CardBody>
          <p className="text-xl font-semibold">{zoneFullName(zone, locale)}</p>
          <p className="mt-1 text-sm">{pointLabel(point, locale)}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge tone="success" label={t('confidenceHigh')} />
            <StatusBadge
              tone="info"
              label={point.kind === 'both' ? t('viaQrNfc') : t('viaQr')}
            />
          </div>

          <form action={recordScan} className="mt-5">
            <input type="hidden" name="token" value={point.token} />
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="target-lg inline-flex w-full items-center justify-center rounded-card bg-blue-700 px-6 text-lg font-semibold text-white hover:bg-blue-900 sm:w-auto"
            >
              {tHelp('title')}
            </button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardTitle as="h2">{t('noAppHeading')}</CardTitle>
        <CardBody>
          <p className="text-sm">{t('noAppBody')}</p>
        </CardBody>
      </Card>
    </div>
  );
}
