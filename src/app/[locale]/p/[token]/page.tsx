import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { recordScan } from '@/lib/location-actions';
import { findPoint, findZone, pointLabel, zoneFullName } from '@/lib/zones';

/**
 * QR / NFC plate landing page. No login: a visitor who never installed the
 * app can scan a plate and ask for help from exactly where they stand. The
 * token identifies a plate fixed to one spot, which is why this is the
 * highest-confidence source in the resolver.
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
    <div className="mx-auto max-w-xl space-y-4">
      <div className="theme-dark rounded-3xl bg-gradient-to-br from-blue-700 to-blue-800 p-5 text-white">
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-2xl bg-white/15"
        >
          <Icon name="qr" className="size-7" />
        </span>
        <h1 className="mt-3 text-2xl font-extrabold">{t('title')}</h1>
        <p className="mt-1 text-sm text-white/90">{t('intro')}</p>

        <div className="mt-4 rounded-2xl bg-white p-4 text-ink">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t('youAreHere')}</p>
          <p className="mt-1 text-lg font-extrabold text-blue-950">{zoneFullName(zone, locale)}</p>
          <p className="text-sm text-muted">{pointLabel(point, locale)}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge tone="success" label={t('confidenceHigh')} />
            <StatusBadge tone="info" label={point.kind === 'both' ? t('viaQrNfc') : t('viaQr')} />
          </div>

          <form action={recordScan} className="mt-4">
            <input type="hidden" name="token" value={point.token} />
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="target-lg flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 px-6 text-base font-bold text-white hover:bg-blue-800"
            >
              <Icon name="hand" />
              {tHelp('title')}
            </button>
          </form>
        </div>
      </div>

      <p className="flex gap-2 rounded-2xl border border-line bg-white p-3.5 text-sm text-muted">
        <Icon name="bulb" className="mt-0.5 size-5 text-blue-700" />
        <span>
          <span className="block font-bold text-blue-950">{t('noAppHeading')}</span>
          {t('noAppBody')}
        </span>
      </p>
    </div>
  );
}
