import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FloorPlan } from '@/components/floor-plan';
import { Icon } from '@/components/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { blockedZoneIds } from '@/lib/facilities';
import { floorName, findFloor, listDecor, listZones } from '@/lib/zones';

/**
 * Accessible routing, demo version: a fixed step-free route from the west
 * lift to room L1C, drawn on the real Lantai 1 plan with the out-of-service
 * east lift marked. The indoor graph and A* engine are a later phase.
 */
export default async function NavigationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('navigation');
  const tz = await getTranslations('zoneTypes');
  const tMap = await getTranslations('map');

  const steps = t.raw('steps') as string[];
  const zones = listZones().filter((zone) => zone.floor === 'l1');
  const floor = findFloor('l1')!;

  const typeLabels = Object.fromEntries(
    [...new Set(zones.map((zone) => zone.type))].map((type) => [type, tz(type)]),
  );

  // Hand-placed waypoints: lift lobby, along the L-block corridor, into L1C.
  const route: Array<[number, number]> = [
    [181, 300],
    [181, 178],
    [378, 178],
    [378, 215],
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('title')}</h1>
        <p className="mt-1 max-w-prose text-sm text-muted sm:text-base">{t('intro')}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="success" label={t('stepFree')} />
        <StatusBadge tone="info" label={t('duration')} />
        <StatusBadge tone="danger" label={t('warning')} />
      </div>

      <FloorPlan
        zones={zones}
        decor={listDecor().filter((item) => item.floor === 'l1')}
        label={t('planLabel')}
        scrollLabel={tMap('planScroll', { floor: floorName(floor, locale) })}
        typeLabels={typeLabels}
        highlightIds={['l1c', 'l1-lift-barat']}
        blockedIds={blockedZoneIds()}
        route={route}
        youAt={[181, 300]}
        youLabel={t('you')}
      />

      {/* Current instruction, announced as it would be in live guidance. */}
      <div
        role="status"
        aria-live="polite"
        className="theme-dark flex items-center gap-3 rounded-2xl bg-blue-700 p-4 text-white"
      >
        <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/20">
          <Icon name="turnl" className="size-7" />
        </span>
        <div>
          <p className="text-lg font-extrabold">{t('instruction')}</p>
          <p className="text-sm text-white/90">{t('instructionHint')}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <section aria-labelledby="steps-heading" className="rounded-2xl border border-line bg-white p-4">
          <h2 id="steps-heading" className="text-base font-bold text-blue-950">
            {t('routeHeading')}
          </h2>
          <ol className="mt-3 space-y-2.5">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm">
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-blue-700 text-xs font-bold text-white"
                >
                  {index + 1}
                </span>
                <span className="font-medium">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="guide-heading" className="rounded-2xl border border-line bg-white p-4">
          <h2 id="guide-heading" className="text-base font-bold text-blue-950">
            {t('guidanceHeading')}
          </h2>
          <ul className="mt-3 space-y-2">
            {([
              ['vol', t('voiceOn')],
              ['vib', t('hapticOn')],
              ['repeat', t('repeat')],
            ] as const).map(([icon, label]) => (
              <li
                key={label}
                className="flex items-center gap-2.5 rounded-xl bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800"
              >
                <Icon name={icon} className="size-4" />
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-baseline justify-between text-sm">
            <span className="font-bold text-blue-950">{t('summaryTime')}</span>
            <span className="text-muted">{t('summaryDetail')}</span>
          </p>
        </section>
      </div>
    </div>
  );
}
