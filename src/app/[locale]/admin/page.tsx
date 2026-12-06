import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { AutoRefresh } from '@/components/auto-refresh';
import { Icon, type IconName } from '@/components/icons';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { TableScroll } from '@/components/ui/table-scroll';
import { facilities } from '@/lib/facilities';
import { clearRequests, seedDemoRequests } from '@/lib/request-actions';
import { isOpen, listRequests, minutesBetween, type RequestStatus } from '@/lib/requests';
import { storageMode } from '@/lib/store';
import { findUser, listUsers } from '@/lib/users';
import { findZone, floors, listZones, zoneFullName } from '@/lib/zones';
import { cn } from '@/lib/cn';

const tone: Record<RequestStatus, StatusTone> = {
  sent: 'info',
  accepted: 'progress',
  on_the_way: 'progress',
  arrived: 'progress',
  completed: 'success',
  cancelled: 'warning',
};

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function formatMinutes(value: number | null): string {
  if (value === null) return '-';
  if (value < 1) return `${Math.round(value * 60)}s`;
  return `${Math.floor(value)}m ${String(Math.round((value % 1) * 60)).padStart(2, '0')}s`;
}

/** Building manager dashboard: KPI strip, heatmap, response times, tables. */
export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('admin');
  const tStatus = await getTranslations('requestStatuses');
  const tHelp = await getTranslations('help');
  const tFac = await getTranslations('facilities');

  const requests = await listRequests();
  const open = requests.filter(isOpen);
  const completed = requests.filter((request) => request.status === 'completed');
  const sos = open.filter((request) => request.type === 'sos');

  const acceptTimes = completed
    .map((request) => minutesBetween(request.createdAt, request.acceptedAt))
    .filter((value): value is number => value !== null);
  const completeTimes = completed
    .map((request) => minutesBetween(request.createdAt, request.completedAt))
    .filter((value): value is number => value !== null);

  const guards = listUsers().filter((user) => user.role === 'guard');
  const perGuard = guards
    .map((guard) => {
      const times = completed
        .filter((request) => request.assignedGuardId === guard.id)
        .map((request) => minutesBetween(request.createdAt, request.acceptedAt))
        .filter((value): value is number => value !== null);
      return { guard, median: median(times), count: times.length };
    })
    .filter((row) => row.median !== null)
    .sort((a, b) => (a.median ?? 0) - (b.median ?? 0));

  const slowest = Math.max(...perGuard.map((row) => row.median ?? 0), 1);
  const brokenFacilities = facilities.filter((facility) => facility.status !== 'operational');

  // Requests per zone, the signal that tells the manager what to renovate.
  const counts = new Map<string, number>();
  for (const request of requests) {
    if (request.zoneId) counts.set(request.zoneId, (counts.get(request.zoneId) ?? 0) + 1);
  }
  const maxCount = Math.max(...counts.values(), 1);
  const hotspots = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);

  const kpis: Array<{ label: string; value: string; note: string; icon: IconName }> = [
    { label: t('kpiOpen'), value: String(open.length), note: t('kpiOpenNote', { sos: sos.length }), icon: 'bell' },
    { label: t('kpiTotal'), value: String(requests.length), note: t('kpiTotalNote', { done: completed.length }), icon: 'list' },
    { label: t('kpiMedianAccept'), value: formatMinutes(median(acceptTimes)), note: t('kpiTarget'), icon: 'clock' },
    { label: t('kpiMedianComplete'), value: formatMinutes(median(completeTimes)), note: t('kpiCompleteNote'), icon: 'walk' },
    { label: t('kpiFacilities'), value: String(brokenFacilities.length), note: t('kpiFacilitiesNote'), icon: 'wrench' },
    { label: t('kpiZones'), value: String(listZones().length), note: t('kpiZonesNote', { floors: floors.length }), icon: 'map' },
  ];

  const headerCell = 'border-b border-line px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-muted';
  const cell = 'border-t border-line px-3 py-2.5 align-middle';

  return (
    <div className="space-y-5">
      <AutoRefresh seconds={10} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('intro')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={seedDemoRequests}>
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="target inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white hover:bg-blue-800"
            >
              <Icon name="play" className="size-4" />
              {t('seed')}
            </button>
          </form>
          <form action={clearRequests}>
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="target inline-flex items-center gap-2 rounded-xl border border-danger bg-white px-4 text-sm font-bold text-danger-700"
            >
              <Icon name="x" className="size-4" />
              {t('clear')}
            </button>
          </form>
        </div>
      </div>

      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">
          {t('kpiHeading')}
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border border-line bg-white p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Icon name={kpi.icon} className="size-4" />
                {kpi.label}
              </dt>
              <dd>
                <span className="mt-1.5 block text-2xl font-extrabold text-blue-950">{kpi.value}</span>
                <span className="block text-xs text-muted">{kpi.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section aria-labelledby="heat-heading" className="rounded-2xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="heat-heading" className="text-base font-bold text-blue-950">
              {t('hotspotHeading')}
            </h2>
            <p className="text-xs text-muted">{t('hotspotBody')}</p>
          </div>

          {hotspots.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t('tableEmpty')}</p>
          ) : (
            <>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {hotspots.map(([zoneId, count]) => {
                  const zone = findZone(zoneId);
                  const share = count / maxCount;
                  // Five steps of blue, with the count printed in every cell so
                  // the shade is never the only cue.
                  const level =
                    share > 0.8 ? 5 : share > 0.6 ? 4 : share > 0.4 ? 3 : share > 0.2 ? 2 : 1;
                  const classes = [
                    '',
                    'bg-blue-50 text-blue-950',
                    'bg-blue-100 text-blue-950',
                    'bg-blue-200 text-blue-950',
                    'bg-blue-700 text-white',
                    'bg-blue-800 text-white',
                  ][level];
                  return (
                    <li
                      key={zoneId}
                      className={cn('flex min-h-20 flex-col justify-between rounded-xl p-2.5', classes)}
                    >
                      <span className="text-xs font-semibold leading-tight">
                        {zone ? zone.code : zoneId}
                      </span>
                      <span className="text-lg font-extrabold">{count}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                {t('legendFewer')}
                <span aria-hidden="true" className="inline-block h-3 w-6 rounded bg-blue-50" />
                <span aria-hidden="true" className="inline-block h-3 w-6 rounded bg-blue-100" />
                <span aria-hidden="true" className="inline-block h-3 w-6 rounded bg-blue-200" />
                <span aria-hidden="true" className="inline-block h-3 w-6 rounded bg-blue-700" />
                <span aria-hidden="true" className="inline-block h-3 w-6 rounded bg-blue-800" />
                {t('legendMore')}
              </p>
              <p className="mt-3 flex gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
                <Icon name="bulb" className="mt-0.5 size-5" />
                <span>
                  <span className="font-bold">{t('insight')}: </span>
                  {t('insightBody', {
                    zone: findZone(hotspots[0][0])
                      ? zoneFullName(findZone(hotspots[0][0])!, locale)
                      : hotspots[0][0],
                  })}
                </span>
              </p>
            </>
          )}
        </section>

        <section aria-labelledby="guards-heading" className="rounded-2xl border border-line bg-white p-4">
          <h2 id="guards-heading" className="text-base font-bold text-blue-950">
            {t('guardsHeading')}
          </h2>
          <p className="text-xs text-muted">{t('guardsBody')}</p>

          {perGuard.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t('tableEmpty')}</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {perGuard.map((row) => (
                <li key={row.guard.id} className="grid grid-cols-[6rem_1fr_4.5rem] items-center gap-2 text-sm">
                  <span className="truncate font-semibold">{row.guard.name}</span>
                  <span aria-hidden="true" className="h-3 rounded-full bg-[#EEF2F7]">
                    <span
                      className={cn(
                        'block h-3 rounded-full',
                        (row.median ?? 0) > 1 ? 'bg-danger' : 'bg-blue-600',
                      )}
                      style={{ width: `${Math.max(8, ((row.median ?? 0) / slowest) * 100)}%` }}
                    />
                  </span>
                  <span className="text-right font-bold tabular-nums">
                    {formatMinutes(row.median)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-3 text-xs text-muted">{t('slaNote')}</p>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="recent-heading">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="recent-heading" className="text-base font-bold text-blue-950">
              {t('tableCaption')}
            </h2>
            <Link href="/admin/zones" className="text-sm font-bold text-blue-700 underline">
              {t('viewZones')}
            </Link>
          </div>

          <TableScroll label={t('recentTable')}>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th scope="col" className={headerCell}>{t('colType')}</th>
                  <th scope="col" className={headerCell}>{t('colLocation')}</th>
                  <th scope="col" className={headerCell}>{t('colStatus')}</th>
                  <th scope="col" className={headerCell}>{t('colGuard')}</th>
                  <th scope="col" className={headerCell}>{t('colTime')}</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-muted">
                      {t('tableEmpty')}
                    </td>
                  </tr>
                ) : (
                  requests.slice(0, 15).map((request) => {
                    const zone = findZone(request.zoneId ?? undefined);
                    const guard = findUser(request.assignedGuardId ?? undefined);
                    return (
                      <tr key={request.id}>
                        <th scope="row" className={`${cell} font-normal`}>
                          <span className="block font-bold text-blue-950">
                            {tHelp(`types.${request.type}`)}
                          </span>
                          <span className="block text-xs text-muted">{request.requesterName}</span>
                        </th>
                        <td className={cell}>{zone ? zoneFullName(zone, locale) : '-'}</td>
                        <td className={cell}>
                          <StatusBadge tone={tone[request.status]} label={tStatus(request.status)} />
                        </td>
                        <td className={cell}>{guard?.name ?? '-'}</td>
                        <td className={`${cell} whitespace-nowrap text-xs text-muted`}>
                          {new Date(request.createdAt).toLocaleString(locale, {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </TableScroll>
        </section>

        <section aria-labelledby="fac-heading">
          <h2 id="fac-heading" className="mb-2 text-base font-bold text-blue-950">
            {tFac('title')}
          </h2>
          <ul className="space-y-2">
            {facilities.map((facility) => (
              <li
                key={facility.id}
                className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon name={facility.kind === 'lift' ? 'lift' : facility.kind === 'toilet' ? 'wheel' : 'walk'} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-blue-950">
                    {locale === 'en' ? facility.nameEn : facility.nameId}
                  </span>
                  <span className="block text-xs text-muted">
                    {locale === 'en' ? facility.whereEn : facility.whereId}
                  </span>
                </span>
                <StatusBadge
                  className="ml-auto"
                  tone={
                    facility.status === 'operational'
                      ? 'success'
                      : facility.status === 'degraded'
                        ? 'warning'
                        : 'danger'
                  }
                  label={tFac(`status.${facility.status}`)}
                />
              </li>
            ))}
          </ul>

          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <Icon name="alert" className="size-4" />
            {storageMode() === 'in-memory' ? t('storageMemory') : t('storageFile')}
          </p>
        </section>
      </div>
    </div>
  );
}
