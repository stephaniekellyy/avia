import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  findZone,
  floorName,
  floors,
  listApEntries,
  listPoints,
  listZones,
  pointLabel,
  zoneFullName,
  zoneName,
} from '@/lib/zones';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { TableScroll } from '@/components/ui/table-scroll';

/**
 * Registry view for the building manager: zones per floor, the physical
 * QR/NFC plates, and the access-point map.
 *
 * Read-only. Editing needs a writable store, which the demo does not have;
 * the plan keeps CRUD for when a real datastore replaces the JSON files.
 */
export default async function AdminZonesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('adminZones');
  const tz = await getTranslations('zoneTypes');
  const tm = await getTranslations('map');

  const zones = listZones();
  const points = listPoints();
  const apEntries = listApEntries();

  const headerCell = 'border-b border-border px-3 py-2 text-left font-semibold';
  const cell = 'border-b border-border px-3 py-2';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <StatusBadge tone="info" label={t('zoneCount', { count: zones.length })} />
        <StatusBadge tone="info" label={t('pointCount', { count: points.length })} />
        <StatusBadge tone="warning" label={t('apCount', { count: apEntries.length })} />
      </div>

      <section aria-labelledby="zones-heading">
        <h2 id="zones-heading" className="text-2xl font-semibold">
          {t('zonesHeading')}
        </h2>

        {floors.map((floor) => {
          const floorZones = zones.filter((zone) => zone.floor === floor.id);
          return (
            <div key={floor.id} className="mt-4">
              <h3 className="text-lg font-semibold">
                {floorName(floor, locale)} ({floorZones.length})
              </h3>
              <div className="mt-2">
                <TableScroll label={t('zonesTable', { floor: floorName(floor, locale) })}>
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-blue-50">
                    <tr>
                      <th scope="col" className={headerCell}>
                        {t('colCode')}
                      </th>
                      <th scope="col" className={headerCell}>
                        {t('colZone')}
                      </th>
                      <th scope="col" className={headerCell}>
                        {t('colType')}
                      </th>
                      <th scope="col" className={headerCell}>
                        {t('colPoints')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {floorZones.map((zone) => (
                      <tr key={zone.id}>
                        <th scope="row" className={`${cell} font-mono font-normal`}>
                          {zone.code}
                        </th>
                        <td className={cell}>{zoneName(zone, locale)}</td>
                        <td className={cell}>{tz(zone.type)}</td>
                        <td className={cell}>
                          {points.filter((point) => point.zoneId === zone.id).length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </TableScroll>
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="points-heading">
        <h2 id="points-heading" className="text-2xl font-semibold">
          {t('pointsHeading')}
        </h2>
        <p className="mt-1 max-w-prose text-sm">{t('pointsBody')}</p>

        <div className="mt-3">
          <TableScroll label={t('pointsTable')}>
          <table className="w-full border-collapse text-sm">
            <thead className="bg-blue-50">
              <tr>
                <th scope="col" className={headerCell}>
                  {t('colToken')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colLabel')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colLocation')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colKind')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colUrl')}
                </th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => {
                const zone = findZone(point.zoneId);
                return (
                  <tr key={point.token}>
                    <th scope="row" className={`${cell} font-mono font-normal`}>
                      {point.token}
                    </th>
                    <td className={cell}>{pointLabel(point, locale)}</td>
                    <td className={cell}>{zone ? zoneFullName(zone, locale) : '-'}</td>
                    <td className={cell}>
                      {point.kind === 'both' ? tm('qrAndNfc') : tm('qrOnly')}
                    </td>
                    <td className={`${cell} font-mono text-xs`}>
                      /{locale}/p/{point.token}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </TableScroll>
        </div>
      </section>

      <section aria-labelledby="ap-heading">
        <h2 id="ap-heading" className="text-2xl font-semibold">
          {t('apHeading')}
        </h2>

        <Card className="mt-3">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle as="h3">{t('apNoticeHeading')}</CardTitle>
            <StatusBadge tone="warning" label={tm('simulated')} />
          </div>
          <CardBody>
            <p className="text-sm">{t('apNoticeBody')}</p>
          </CardBody>
        </Card>

        <div className="mt-3">
          <TableScroll label={t('apTable')}>
          <table className="w-full border-collapse text-sm">
            <thead className="bg-blue-50">
              <tr>
                <th scope="col" className={headerCell}>
                  {t('colIdentifier')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colIdentifierType')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colLocation')}
                </th>
                <th scope="col" className={headerCell}>
                  {t('colConfidence')}
                </th>
              </tr>
            </thead>
            <tbody>
              {apEntries.map((entry) => {
                const zone = findZone(entry.zoneId);
                return (
                  <tr key={entry.identifier}>
                    <th scope="row" className={`${cell} font-mono font-normal`}>
                      {entry.identifier}
                    </th>
                    <td className={`${cell} font-mono text-xs`}>{entry.identifierType}</td>
                    <td className={cell}>{zone ? zoneFullName(zone, locale) : '-'}</td>
                    <td className={cell}>{entry.confidence.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </TableScroll>
        </div>
      </section>
    </div>
  );
}
