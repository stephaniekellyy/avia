'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { FloorPlan } from './floor-plan';
import { Card, CardBody, CardTitle } from './ui/card';
import { StatusBadge } from './ui/status-badge';
import type { Floor, LocationPoint, Zone, ZoneType } from '@/lib/zones';
import { cn } from '@/lib/cn';

/**
 * Floor picker + clickable plan + an equivalent zone list.
 *
 * The list is not a fallback for the plan, it is a peer: selecting a zone on
 * a schematic diagram is awkward with a screen reader or a motor impairment,
 * so the same action is always available as plain text buttons.
 */
export function ZoneBrowser({
  floors,
  zones,
  points,
}: {
  floors: Floor[];
  zones: Zone[];
  points: LocationPoint[];
}) {
  const locale = useLocale();
  const t = useTranslations('map');
  const tz = useTranslations('zoneTypes');

  const [floorId, setFloorId] = React.useState(floors[0]?.id ?? '');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const floorZones = zones.filter((zone) => zone.floor === floorId);
  const selected = zones.find((zone) => zone.id === selectedId) ?? null;
  const selectedPoints = selected
    ? points.filter((point) => point.zoneId === selected.id)
    : [];

  const zoneLabel = (zone: Zone) => (locale === 'en' ? zone.nameEn : zone.nameId);
  const floorLabel = (floor: Floor) => (locale === 'en' ? floor.nameEn : floor.nameId);
  const typeLabel = (type: ZoneType) => tz(type);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold" id="floor-heading">
          {t('chooseFloor')}
        </h2>
        {/* A radio group rather than tabs: the choice persists and is simple
            to operate with arrow keys. */}
        <div role="group" aria-labelledby="floor-heading" className="mt-2 flex flex-wrap gap-2">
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
                'target rounded-card border border-border px-4 font-medium',
                floor.id === floorId ? 'bg-blue-700 text-white' : 'bg-white text-blue-900',
              )}
            >
              {floorLabel(floor)}
            </button>
          ))}
        </div>
      </div>

      <FloorPlan
        zones={floorZones}
        selectedId={selectedId}
        onSelect={(zone) => setSelectedId(zone.id)}
        label={t('planLabel', { floor: floorLabel(floors.find((f) => f.id === floorId)!) })}
        zoneLabel={zoneLabel}
        typeLabel={typeLabel}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="zone-list-heading">
          <h2 id="zone-list-heading" className="text-xl font-semibold">
            {t('zoneListHeading')}
          </h2>
          <ul className="mt-2 space-y-1">
            {floorZones.map((zone) => (
              <li key={zone.id}>
                <button
                  type="button"
                  aria-pressed={zone.id === selectedId}
                  onClick={() => setSelectedId(zone.id)}
                  className={cn(
                    'target flex w-full items-center justify-between gap-3 rounded-card border border-border px-3 text-left',
                    zone.id === selectedId
                      ? 'bg-blue-700 text-white'
                      : 'bg-white text-blue-900 hover:bg-blue-50',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{zoneLabel(zone)}</span>
                    <span className="block text-sm">{typeLabel(zone.type)}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 font-mono text-xs">
                    {zone.code}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="zone-detail-heading">
          <h2 id="zone-detail-heading" className="text-xl font-semibold">
            {t('detailHeading')}
          </h2>

          {/* Announced when the selection changes, so the detail is not
              silently updated for screen-reader users. */}
          <div aria-live="polite" aria-atomic="true" className="mt-2">
            {selected ? (
              <Card>
                <CardTitle as="h3">{zoneLabel(selected)}</CardTitle>
                <CardBody>
                  <dl className="space-y-1 text-sm">
                    <div className="flex gap-2">
                      <dt className="font-semibold">{t('code')}:</dt>
                      <dd className="font-mono">{selected.code}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="font-semibold">{t('type')}:</dt>
                      <dd>{typeLabel(selected.type)}</dd>
                    </div>
                  </dl>

                  <h4 className="mt-4 font-semibold">{t('pointsHeading')}</h4>
                  {selectedPoints.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                      {selectedPoints.map((point) => (
                        <li key={point.token} className="flex flex-wrap items-center gap-2">
                          <StatusBadge
                            tone="info"
                            label={point.kind === 'both' ? t('qrAndNfc') : t('qrOnly')}
                          />
                          <span className="text-sm">
                            {locale === 'en' ? point.labelEn : point.labelId}
                          </span>
                          <code className="rounded bg-white px-2 py-0.5 text-xs">
                            {point.token}
                          </code>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm">{t('noPoints')}</p>
                  )}
                </CardBody>
              </Card>
            ) : (
              <p className="text-base">{t('nothingSelected')}</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
