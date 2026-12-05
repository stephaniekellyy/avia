import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ZoneBrowser } from '@/components/zone-browser';
import { SimulatedWifi } from '@/components/simulated-wifi';
import { floors, listPoints, listZones, listApEntries } from '@/lib/zones';
import { resolveLocation } from '@/lib/location';

export default async function MapPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('map');

  const resolved = await resolveLocation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <SimulatedWifi
        entries={listApEntries().map((entry) => ({
          identifier: entry.identifier,
          identifierType: entry.identifierType,
        }))}
        current={resolved.source === 'wifi' ? resolved.zone?.id ?? null : null}
        locale={locale}
      />

      <ZoneBrowser floors={floors} zones={listZones()} points={listPoints()} />
    </div>
  );
}
