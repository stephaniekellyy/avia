import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HelpRequestDemo } from '@/components/help-request-demo';
import { resolveLocation } from '@/lib/location';
import { listZones, zoneFullName } from '@/lib/zones';

export default async function HelpPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('help');
  const tLoc = await getTranslations('location');

  const types = ['wheelchair', 'stairs', 'escort', 'medical', 'other'] as const;

  // Pre-fill the location from the tiered resolver. The person can always
  // override it, and an unresolved location must never block the request.
  const resolved = await resolveLocation();

  const zones = listZones().map((zone) => ({
    id: zone.id,
    label: zoneFullName(zone, locale),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <HelpRequestDemo
        zones={zones}
        defaultZoneId={resolved.zone?.id ?? null}
        resolved={{
          sourceLabel: tLoc(`source.${resolved.source}`),
          confidence: resolved.confidence,
          simulated: resolved.simulated,
          detected: resolved.zone ? zoneFullName(resolved.zone, locale) : null,
        }}
        labels={{
          chooseType: t('chooseType'),
          types: Object.fromEntries(types.map((type) => [type, t(`types.${type}`)])),
          noteLabel: t('noteLabel'),
          notePlaceholder: t('notePlaceholder'),
          locationLabel: t('locationLabel'),
          submit: t('submit'),
          sent: t('sent'),
          accepted: t('accepted'),
          onTheWay: t('onTheWay'),
          reset: t('reset'),
          statusHeading: t('statusHeading'),
          detectedLabel: tLoc('detected'),
          unknownLocation: tLoc('unknown'),
          unknownHint: tLoc('unknownHint'),
          confidenceLabel: tLoc('confidence'),
          simulated: tLoc('simulated'),
          overrideHint: tLoc('overrideHint'),
        }}
      />
    </div>
  );
}
