import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { TableScroll } from '@/components/ui/table-scroll';
import { clearRequests, seedDemoRequests } from '@/lib/request-actions';
import { isOpen, listRequests, minutesBetween, type RequestStatus } from '@/lib/requests';
import { storageMode } from '@/lib/store';
import { findUser } from '@/lib/users';
import { findZone, zoneFullName } from '@/lib/zones';

const tone: Record<RequestStatus, StatusTone> = {
  sent: 'info',
  accepted: 'progress',
  on_the_way: 'progress',
  arrived: 'progress',
  completed: 'success',
  cancelled: 'warning',
};

/** Median is more honest than a mean on a handful of requests. */
function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('admin');
  const tStatus = await getTranslations('requestStatuses');
  const tHelp = await getTranslations('help');

  const requests = await listRequests();
  const open = requests.filter(isOpen);
  const completed = requests.filter((request) => request.status === 'completed');

  const acceptMinutes = completed
    .map((request) => minutesBetween(request.createdAt, request.acceptedAt))
    .filter((value): value is number => value !== null);
  const completeMinutes = completed
    .map((request) => minutesBetween(request.createdAt, request.completedAt))
    .filter((value): value is number => value !== null);

  const medianAccept = median(acceptMinutes);
  const medianComplete = median(completeMinutes);

  // Which zones generate the most requests: the signal the manager needs to
  // decide what to renovate.
  const byZone = new Map<string, number>();
  for (const request of requests) {
    if (!request.zoneId) continue;
    byZone.set(request.zoneId, (byZone.get(request.zoneId) ?? 0) + 1);
  }
  const hotspots = [...byZone.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const headerCell = 'border-b border-border px-3 py-2 text-left font-semibold';
  const cell = 'border-b border-border px-3 py-2';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="text-2xl font-semibold">
          {t('kpiHeading')}
        </h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: t('kpiTotal'), value: String(requests.length) },
            { label: t('kpiOpen'), value: String(open.length) },
            {
              label: t('kpiMedianAccept'),
              value: medianAccept === null ? '-' : `${medianAccept.toFixed(1)} ${t('minutes')}`,
            },
            {
              label: t('kpiMedianComplete'),
              value:
                medianComplete === null ? '-' : `${medianComplete.toFixed(1)} ${t('minutes')}`,
            },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-card border border-border bg-blue-50 p-4">
              <dt className="text-sm">{kpi.label}</dt>
              <dd className="mt-1 text-2xl font-bold">{kpi.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="hotspot-heading">
        <h2 id="hotspot-heading" className="text-2xl font-semibold">
          {t('hotspotHeading')}
        </h2>
        <p className="mt-1 max-w-prose text-sm">{t('hotspotBody')}</p>

        {hotspots.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {hotspots.map(([zoneId, count]) => {
              const zone = findZone(zoneId);
              const share = Math.round((count / requests.length) * 100);
              return (
                <li key={zoneId} className="flex flex-wrap items-center gap-3">
                  <span className="min-w-56 font-medium">
                    {zone ? zoneFullName(zone, locale) : zoneId}
                  </span>
                  {/* Bar plus the number: the bar alone would be the only
                      cue for anyone who cannot judge its length. */}
                  <span
                    aria-hidden="true"
                    className="h-3 rounded-full bg-blue-700"
                    style={{ width: `${Math.max(share, 4)}%` }}
                  />
                  <span className="text-sm">
                    {count} ({share}%)
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-base">{t('tableEmpty')}</p>
        )}
      </section>

      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="text-2xl font-semibold">
          {t('tableCaption')}
        </h2>

        <div className="mt-3">
          <TableScroll label={t('recentTable')}>
            <table className="w-full border-collapse text-sm">
              <thead className="bg-blue-50">
                <tr>
                  <th scope="col" className={headerCell}>
                    {t('colTime')}
                  </th>
                  <th scope="col" className={headerCell}>
                    {t('colType')}
                  </th>
                  <th scope="col" className={headerCell}>
                    {t('colLocation')}
                  </th>
                  <th scope="col" className={headerCell}>
                    {t('colGuard')}
                  </th>
                  <th scope="col" className={headerCell}>
                    {t('colStatus')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center">
                      {t('tableEmpty')}
                    </td>
                  </tr>
                ) : (
                  requests.slice(0, 25).map((request) => {
                    const zone = findZone(request.zoneId ?? undefined);
                    const guard = findUser(request.assignedGuardId ?? undefined);
                    return (
                      <tr key={request.id}>
                        <th scope="row" className={`${cell} whitespace-nowrap font-normal`}>
                          {new Date(request.createdAt).toLocaleString(locale)}
                        </th>
                        <td className={cell}>{tHelp(`types.${request.type}`)}</td>
                        <td className={cell}>
                          {zone ? zoneFullName(zone, locale) : '-'}
                        </td>
                        <td className={cell}>{guard?.name ?? '-'}</td>
                        <td className={cell}>
                          <StatusBadge
                            tone={tone[request.status]}
                            label={tStatus(request.status)}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </TableScroll>
        </div>
      </section>

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle as="h2">{t('demoToolsHeading')}</CardTitle>
          <StatusBadge
            tone="warning"
            label={storageMode() === 'in-memory' ? t('storageMemory') : t('storageFile')}
          />
        </div>
        <CardBody>
          <p className="text-sm">{t('demoToolsBody')}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <form action={seedDemoRequests}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                className="target rounded-card bg-blue-700 px-4 font-medium text-white hover:bg-blue-900"
              >
                {t('seed')}
              </button>
            </form>
            <form action={clearRequests}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                className="target rounded-card border border-border bg-white px-4 font-medium text-blue-900"
              >
                {t('clear')}
              </button>
            </form>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
