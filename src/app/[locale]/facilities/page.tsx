import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Icon, type IconName } from '@/components/icons';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { facilities, type FacilityStatus } from '@/lib/facilities';

const statusTone: Record<FacilityStatus, StatusTone> = {
  operational: 'success',
  degraded: 'warning',
  outOfService: 'danger',
};

const kindIcon: Record<string, IconName> = {
  lift: 'lift',
  ramp: 'walk',
  toilet: 'wheel',
  door: 'home',
};

/** Facility status, grouped so the broken items come first. */
export default async function FacilitiesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('facilities');

  const order: FacilityStatus[] = ['outOfService', 'degraded', 'operational'];
  const sorted = [...facilities].sort(
    (a, b) => order.indexOf(a.status) - order.indexOf(b.status),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('title')}</h1>
        <p className="mt-1 max-w-prose text-sm text-muted sm:text-base">{t('intro')}</p>
      </div>

      <ul className="space-y-2">
        {sorted.map((facility) => (
          <li
            key={facility.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3.5"
          >
            <span
              className={
                facility.status === 'outOfService'
                  ? 'grid size-11 shrink-0 place-items-center rounded-xl bg-danger-50 text-danger-700'
                  : 'grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700'
              }
            >
              <Icon name={kindIcon[facility.kind]} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-blue-950">
                {locale === 'en' ? facility.nameEn : facility.nameId}
              </span>
              <span className="block text-xs text-muted">
                {locale === 'en' ? facility.whereEn : facility.whereId}
              </span>
            </span>
            <StatusBadge tone={statusTone[facility.status]} label={t(`status.${facility.status}`)} />
          </li>
        ))}
      </ul>

      <p className="flex gap-2 rounded-2xl border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-800">
        <Icon name="bulb" className="mt-0.5 size-5" />
        {t('routingNote')}
      </p>
    </div>
  );
}
