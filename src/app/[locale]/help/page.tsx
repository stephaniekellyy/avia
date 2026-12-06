import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HelpRequestForm } from '@/components/help-request-form';
import { submitRequest } from '@/lib/request-actions';
import { resolveLocation } from '@/lib/location';
import { getCurrentUser } from '@/lib/session';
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

  const resolved = await resolveLocation();
  const user = await getCurrentUser();

  const zones = listZones().map((zone) => ({
    id: zone.id,
    label: zoneFullName(zone, locale),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('title')}</h1>
        <p className="mt-1 max-w-prose text-sm text-muted sm:text-base">{t('intro')}</p>
      </div>

      <HelpRequestForm
        action={submitRequest}
        locale={locale}
        signedIn={!!user}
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
          hints: Object.fromEntries(types.map((type) => [type, t(`hints.${type}`)])),
          noteLabel: t('noteLabel'),
          notePlaceholder: t('notePlaceholder'),
          nameLabel: t('nameLabel'),
          namePlaceholder: t('namePlaceholder'),
          locationLabel: t('locationLabel'),
          submit: t('submit'),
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
