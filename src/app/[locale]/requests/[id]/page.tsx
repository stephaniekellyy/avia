import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { AutoRefresh } from '@/components/auto-refresh';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { advanceRequest } from '@/lib/request-actions';
import { findRequest, isOpen, type RequestStatus } from '@/lib/requests';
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

/** The order a requester sees their request move through. */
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

  return (
    <div className="space-y-6">
      {/* Keeps the status current while the guard works through it. */}
      {isOpen(request) && <AutoRefresh seconds={5} />}

      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 text-base">
          {t('reference')}: <span className="font-mono">{request.id}</span>
        </p>
      </div>

      {/* The single most important thing on the page, so it is announced. */}
      <div role="status" aria-live="polite" aria-atomic="true">
        <StatusBadge tone={tone[request.status]} label={tStatus(request.status)} />
      </div>

      <Card>
        <CardTitle as="h2">{t('progressHeading')}</CardTitle>
        <CardBody>
          <ol className="space-y-3">
            {timeline.map((step, index) => {
              const done = reached >= index && request.status !== 'cancelled';
              return (
                <li key={step} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={
                      done
                        ? 'grid size-7 shrink-0 place-items-center rounded-full bg-success text-sm font-bold text-white'
                        : 'grid size-7 shrink-0 place-items-center rounded-full border border-border bg-white text-sm'
                    }
                  >
                    {index + 1}
                  </span>
                  <span className={done ? 'font-semibold' : ''}>{tStatus(step)}</span>
                  {/* Text, not just a tick, so the state is not colour-only. */}
                  <span className="text-sm">
                    {done ? t('stepDone') : t('stepPending')}
                  </span>
                </li>
              );
            })}
          </ol>
        </CardBody>
      </Card>

      <Card>
        <CardTitle as="h2">{t('detailHeading')}</CardTitle>
        <CardBody>
          <dl className="space-y-1 text-sm">
            <div className="flex flex-wrap gap-2">
              <dt className="font-semibold">{tHelp('chooseType')}:</dt>
              <dd>{tHelp(`types.${request.type}`)}</dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-semibold">{tHelp('locationLabel')}:</dt>
              <dd>{zone ? zoneFullName(zone, locale) : t('unknownLocation')}</dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-semibold">{t('guard')}:</dt>
              <dd>{guard ? guard.name : t('awaitingGuard')}</dd>
            </div>
            {request.note && (
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold">{tHelp('noteLabel')}:</dt>
                <dd>{request.note}</dd>
              </div>
            )}
          </dl>

          {/* Both sides can confirm completion, per the plan. */}
          {request.status === 'arrived' && (
            <form action={advanceRequest} className="mt-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={request.id} />
              <input type="hidden" name="to" value="completed" />
              <input type="hidden" name="back" value={`/${locale}/requests/${request.id}`} />
              <button
                type="submit"
                className="target rounded-card bg-success px-4 font-semibold text-white"
              >
                {t('confirmDone')}
              </button>
            </form>
          )}

          {isOpen(request) && (
            <form action={advanceRequest} className="mt-3">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={request.id} />
              <input type="hidden" name="to" value="cancelled" />
              <input type="hidden" name="back" value={`/${locale}/requests/${request.id}`} />
              <button
                type="submit"
                className="target rounded-card border border-border bg-white px-4 text-sm font-medium"
              >
                {t('cancel')}
              </button>
            </form>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
