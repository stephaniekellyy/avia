import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { AutoRefresh } from '@/components/auto-refresh';
import { Icon } from '@/components/icons';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { advanceRequest } from '@/lib/request-actions';
import { findRequest, isOpen, minutesBetween, type RequestStatus } from '@/lib/requests';
import { findUser } from '@/lib/users';
import { findZone, zoneFullName } from '@/lib/zones';
import { cn } from '@/lib/cn';

const tone: Record<RequestStatus, StatusTone> = {
  sent: 'info',
  accepted: 'progress',
  on_the_way: 'progress',
  arrived: 'progress',
  completed: 'success',
  cancelled: 'warning',
};

const timeline: RequestStatus[] = ['sent', 'accepted', 'on_the_way', 'arrived', 'completed'];

export default async function RequestStatusPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const request = await findRequest(id);
  if (!request) notFound();

  const t = await getTranslations('requestStatus');
  const tStatus = await getTranslations('requestStatuses');
  const tHelp = await getTranslations('help');

  const zone = findZone(request.zoneId ?? undefined);
  const guard = findUser(request.assignedGuardId ?? undefined);
  const reached = timeline.indexOf(request.status);
  const open = isOpen(request);
  const elapsed = minutesBetween(request.createdAt, new Date().toISOString());

  const stamps: Partial<Record<RequestStatus, string | null>> = {
    sent: request.createdAt,
    accepted: request.acceptedAt,
    arrived: request.arrivedAt,
    completed: request.completedAt,
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {open && <AutoRefresh seconds={5} />}

      <section className="theme-dark rounded-3xl bg-gradient-to-br from-blue-700 to-blue-800 p-5 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-white/80">
          {t('reference')} {request.id}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">{tStatus(request.status)}</h1>
        <p className="text-sm text-white/90">{tHelp(`types.${request.type}`)}</p>

        {open && elapsed !== null && (
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black leading-none">{Math.max(0, Math.round(elapsed))}</span>
            <span className="text-sm text-white/90">{t('minutesElapsed')}</span>
          </p>
        )}
      </section>

      {/* Assigned guard, raised over the hero as in the preview. */}
      <div className="-mt-9 mx-3 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-lg shadow-blue-950/10">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-extrabold text-blue-800"
        >
          {guard ? guard.initials : '?'}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-blue-950">{guard ? guard.name : t('awaitingGuard')}</p>
          <p className="text-xs text-muted">
            {guard ? [guard.titleId, guard.post].filter(Boolean).join(' - ') : t('awaitingGuardHint')}
          </p>
        </div>
        <div aria-live="polite" aria-atomic="true" className="ml-auto">
          <StatusBadge tone={tone[request.status]} label={tStatus(request.status)} />
        </div>
      </div>

      <section aria-labelledby="progress-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="progress-heading" className="text-base font-bold text-blue-950">
          {t('progressHeading')}
        </h2>

        <ol className="mt-3">
          {timeline.map((step, index) => {
            const done = reached >= index && request.status !== 'cancelled';
            const now = reached === index && open;
            const stamp = stamps[step];
            const last = index === timeline.length - 1;

            return (
              <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
                {!last && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5',
                      done ? 'bg-blue-600' : 'bg-line',
                    )}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 grid size-7 shrink-0 place-items-center rounded-full',
                    now
                      ? 'border-[3px] border-blue-600 bg-white ring-[6px] ring-blue-600/15'
                      : done
                        ? 'bg-blue-600 text-white'
                        : 'bg-line text-muted',
                  )}
                >
                  {done && !now ? <Icon name="check" className="size-4" strokeWidth={3} /> : null}
                </span>
                <span className="min-w-0 pt-0.5">
                  <span className={cn('block text-sm font-bold', done ? 'text-blue-950' : 'text-muted')}>
                    {tStatus(step)}
                  </span>
                  <span className="block text-xs text-muted">
                    {/* Text, not just a tick, so progress is never colour-only. */}
                    {stamp
                      ? new Date(stamp).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
                      : done
                        ? t('stepDone')
                        : t('stepPending')}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="detail-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="detail-heading" className="text-base font-bold text-blue-950">
          {t('detailHeading')}
        </h2>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
          <dt className="font-semibold">{tHelp('locationLabel')}</dt>
          <dd>{zone ? zoneFullName(zone, locale) : t('unknownLocation')}</dd>
          {request.note && (
            <>
              <dt className="font-semibold">{tHelp('noteLabel')}</dt>
              <dd>{request.note}</dd>
            </>
          )}
        </dl>

        <div className="mt-4 flex flex-wrap gap-2">
          {request.status === 'arrived' && (
            <form action={advanceRequest}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={request.id} />
              <input type="hidden" name="to" value="completed" />
              <input type="hidden" name="back" value={`/${locale}/requests/${request.id}`} />
              <button
                type="submit"
                className="target inline-flex items-center gap-2 rounded-xl bg-success px-4 text-sm font-bold text-white"
              >
                <Icon name="check" className="size-4" />
                {t('confirmDone')}
              </button>
            </form>
          )}
          {open && (
            <form action={advanceRequest}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={request.id} />
              <input type="hidden" name="to" value="cancelled" />
              <input type="hidden" name="back" value={`/${locale}/requests/${request.id}`} />
              <button
                type="submit"
                className="target inline-flex items-center rounded-xl border border-border bg-white px-4 text-sm font-semibold"
              >
                {t('cancel')}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
