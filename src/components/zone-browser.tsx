'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { FloorPlan } from './floor-plan';
import { Icon } from './icons';
import { StatusBadge } from './ui/status-badge';
import type { Decor, Floor, LocationPoint, Zone, ZoneType } from '@/lib/zones';
import { cn } from '@/lib/cn';
import type { IconName } from './icons';

const typeIcon: Record<ZoneType, IconName> = {
  classroom: 'book',
  lab: 'grid',
  office: 'users',
  corridor: 'walk',
  lift_lobby: 'lift',
  stairs: 'stairs',
  toilet: 'wheel',
  parking: 'park',
  clinic: 'med',
  support: 'home',
  guard_post: 'shield',
  assembly_point: 'flame',
  outdoor: 'map',
};

/**
 * Floor tabs, the blueprint plan, a searchable room list and a detail panel.
 * The list is a peer of the plan, not a fallback: picking a shape on a
 * diagram is hard with a screen reader or a tremor, so every room is also a
 * plain text button.
 */
export function ZoneBrowser({
  floors,
  zones,
  decor,
  points,
  apByZone,
  blockedIds,
  aside,
}: {
  floors: Floor[];
  zones: Zone[];
  decor: Decor[];
  points: LocationPoint[];
  apByZone: Record<string, string>;
  blockedIds: string[];
  aside?: React.ReactNode;
}) {
  const locale = useLocale();
  const t = useTranslations('map');
  const tz = useTranslations('zoneTypes');

  const [floorId, setFloorId] = React.useState(floors[1]?.id ?? floors[0]?.id ?? '');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState('');

  const typeLabels = React.useMemo(() => {
    const types = [...new Set(zones.map((zone) => zone.type))];
    return Object.fromEntries(types.map((type) => [type, tz(type)])) as Record<ZoneType, string>;
  }, [zones, tz]);

  const floorName = (floor: Floor) => (locale === 'en' ? floor.nameEn : floor.nameId);
  const zoneName = (zone: Zone) => (locale === 'en' ? zone.nameEn : zone.nameId);
  const currentFloor = floors.find((floor) => floor.id === floorId) ?? floors[0];

  const floorZones = zones.filter((zone) => zone.floor === floorId);
  const needle = query.trim().toLowerCase();
  const listed = floorZones
    .filter((zone) => zone.variant !== 'area' || needle)
    .filter(
      (zone) =>
        !needle ||
        zone.code.toLowerCase().includes(needle) ||
        zoneName(zone).toLowerCase().includes(needle),
    )
    .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));

  const selected = zones.find((zone) => zone.id === selectedId) ?? null;
  const selectedPoints = selected ? points.filter((point) => point.zoneId === selected.id) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={t('chooseFloor')} className="flex flex-wrap gap-1 rounded-xl bg-blue-50 p-1">
          {floors.map((floor) => (
            <button
              key={floor.id}
              type="button"
              aria-pressed={floor.id === floorId}
              onClick={() => {
                setFloorId(floor.id);
                setSelectedId(null);
              }}
              className={cn(
                'target rounded-lg px-4 text-sm font-bold',
                floor.id === floorId ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-800 hover:bg-white/60',
              )}
            >
              {floorName(floor)}
            </button>
          ))}
        </div>

        <ul aria-label={t('legendTitle')} className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm border-2 border-[#9CA3AF] bg-white" />
            {t('legendRoom')}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-blue-950" />
            {t('legendLift')}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm border-2 border-[#22D3EE] bg-[#ECFEFF]" />
            {t('legendParking')}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-success" />
            {t('legendAssembly')}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm border-2 border-danger bg-danger-50" />
            {t('legendBlocked')}
          </li>
        </ul>
      </div>

      <FloorPlan
        zones={floorZones}
        decor={decor.filter((item) => item.floor === floorId)}
        label={t('planLabel', { floor: floorName(currentFloor) })}
        scrollLabel={t('planScroll', { floor: floorName(currentFloor) })}
        typeLabels={typeLabels}
        selectedId={selectedId}
        onSelect={setSelectedId}
        blockedIds={blockedIds}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <section aria-labelledby="zone-list-heading" className="rounded-2xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="zone-list-heading" className="text-base font-bold text-blue-950">
              {t('zoneListHeading')} &middot; {floorName(currentFloor)}
            </h2>
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-border px-3">
              <Icon name="search" className="size-4 text-muted" />
              <span className="sr-only">{t('search')}</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('searchPlaceholder')}
                className="target w-44 bg-transparent text-sm outline-none placeholder:text-muted"
              />
            </label>
          </div>

          {listed.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t('noResults')}</p>
          ) : (
            <ul className="mt-3 grid max-h-[26rem] gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {listed.map((zone) => {
                const active = zone.id === selectedId;
                return (
                  <li key={zone.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(zone.id)}
                      className={cn(
                        'target flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left',
                        active ? 'border-blue-600 bg-blue-50' : 'border-line bg-white hover:bg-blue-50',
                      )}
                    >
                      {/* Short blueprint codes (L1C, M1B, GAL) are shown as a
                          chip; long names get a type icon instead of being
                          cut off mid-word. */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid h-8 min-w-12 place-items-center rounded-lg px-1.5 text-xs font-extrabold',
                          active ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-800',
                        )}
                      >
                        {zone.code.length <= 6 ? zone.code : <Icon name={typeIcon[zone.type]} className="size-4" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{zoneName(zone)}</span>
                        <span className="block text-xs text-muted">{typeLabels[zone.type]}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section aria-labelledby="zone-detail-heading" className="rounded-2xl border border-line bg-white p-4">
            <h2 id="zone-detail-heading" className="text-base font-bold text-blue-950">
              {t('detailHeading')}
            </h2>
            <div aria-live="polite" aria-atomic="true" className="mt-2">
              {selected ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-blue-950">{zoneName(selected)}</h3>
                    <p className="text-sm text-muted">
                      {floorName(floors.find((floor) => floor.id === selected.floor) ?? currentFloor)}
                    </p>
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="font-semibold">{t('code')}</dt>
                    <dd>{selected.code}</dd>
                    <dt className="font-semibold">{t('type')}</dt>
                    <dd>{typeLabels[selected.type]}</dd>
                    <dt className="font-semibold">{t('apLabel')}</dt>
                    <dd className="font-mono text-xs">{apByZone[selected.id] ?? '-'}</dd>
                  </dl>
                  {blockedIds.includes(selected.id) && (
                    <StatusBadge tone="danger" label={t('legendBlocked')} />
                  )}

                  <div>
                    <h4 className="text-sm font-bold">{t('pointsHeading')}</h4>
                    {selectedPoints.length > 0 ? (
                      <ul className="mt-1.5 space-y-1.5">
                        {selectedPoints.map((point) => (
                          <li key={point.token} className="flex flex-wrap items-center gap-2 text-sm">
                            <StatusBadge tone="info" label={point.kind === 'both' ? t('qrAndNfc') : t('qrOnly')} />
                            <Link href={`/p/${point.token}`} className="font-mono text-xs font-semibold text-blue-700 underline">
                              {point.token}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-sm text-muted">{t('noPoints')}</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">{t('nothingSelected')}</p>
              )}
            </div>
          </section>

          {aside}
        </div>
      </div>
    </div>
  );
}
