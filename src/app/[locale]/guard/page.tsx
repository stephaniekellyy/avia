import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AutoRefresh } from '@/components/auto-refresh';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { advanceRequest } from '@/lib/request-actions';
import { isOpen, listRequests, type HelpRequest, type RequestStatus } from '@/lib/requests';
import { getCurrentUser } from '@/lib/session';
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

/** The next step a guard can take from each state. */
const nextStep: Partial<Record<RequestStatus, RequestStatus>> = {
  sent: 'accepted',
  accepted: 'on_the_way',
  on_the_way: 'arrived',
  arrived: 'completed',
};

export default async function GuardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('guard');
  const tStatus = await getTranslations('requestStatuses');
  const tHelp = await getTranslations('help');
  const tLoc = await getTranslations('location');

  const user = await getCurrentUser();
  const all = await listRequests();
  const open = all.filter(isOpen);
  const done = all.filter((request) => !isOpen(request)).slice(0, 10);

  const actionLabel: Partial<Record<RequestStatus, string>> = {
    sent: t('accept'),
    accepted: t('onTheWay'),
    on_the_way: t('arrived'),
    arrived: t('complete'),
  };

  function card(request: HelpRequest) {
    const zone = findZone(request.zoneId ?? undefined);
    const guard = findUser(request.assignedGuardId ?? undefined);
    const to = nextStep[request.status];
    const mine = !request.assignedGuardId || request.assignedGuardId === user?.id;

    return (
      <li key={request.id}>
        <Card className={request.type === 'sos' ? 'border-danger' : undefined}>
          <div className="flex flex-wrap items-center gap-2">
            {request.type === 'sos' && <StatusBadge tone="danger" label="SOS" />}
            <StatusBadge tone={tone[request.status]} label={tStatus(request.status)} />
            <span className="font-mono text-xs">{request.id}</span>
          </div>

          <CardTitle as="h3" className="mt-2">
            {tHelp(`types.${request.type}`)}
          </CardTitle>

          <CardBody>
            <dl className="space-y-1 text-sm">
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold">{t('requester')}:</dt>
                <dd>{request.requesterName}</dd>
              </div>
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold">{tHelp('locationLabel')}:</dt>
                <dd>
                  {zone ? zoneFullName(zone, locale) : t('locationUnconfirmed')}{' '}
                  <span className="whitespace-nowrap">
                    ({tLoc(`source.${request.locationSource}`)},{' '}
                    {Math.round(request.locationConfidence * 100)}%)
                  </span>
                </dd>
              </div>
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold">{t('assignedTo')}:</dt>
                <dd>{guard ? guard.name : t('unassigned')}</dd>
              </div>
              {request.note && (
                <div className="flex flex-wrap gap-2">
                  <dt className="font-semibold">{tHelp('noteLabel')}:</dt>
                  <dd>{request.note}</dd>
                </div>
              )}
            </dl>

            {/*
              Outside the <dl>: a definition list may only contain dt/dd
              pairs (or a div wrapping them), so a loose badge inside it is
              an HTML structure violation (WCAG 1.3.1).

              Low confidence has to be impossible to miss - it is the
              difference between finding someone and searching a whole floor.
            */}
            {request.locationConfidence < 0.9 && (
              <p className="mt-2">
                <StatusBadge tone="warning" label={t('verifyLocation')} />
              </p>
            )}

            {to && (
              <form action={advanceRequest} className="mt-4 flex flex-wrap gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={request.id} />
                <input type="hidden" name="to" value={to} />
                <input type="hidden" name="back" value={`/${locale}/guard`} />
                <button
                  type="submit"
                  className="target-lg rounded-card bg-blue-700 px-6 font-semibold text-white hover:bg-blue-900"
                >
                  {actionLabel[request.status]}
                </button>
                {!mine && <StatusBadge tone="warning" label={t('otherGuard')} />}
              </form>
            )}
          </CardBody>
        </Card>
      </li>
    );
  }

  return (
    <div className="space-y-6">
      <AutoRefresh seconds={5} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        {user?.role === 'guard' && <StatusBadge tone="success" label={t('onShift')} />}
      </div>

      <section aria-labelledby="open-heading">
        <h2 id="open-heading" className="text-2xl font-semibold">
          {t('openHeading')} ({open.length})
        </h2>

        <div aria-live="polite" aria-atomic="false" className="mt-3">
          {open.length > 0 ? (
            <ul className="grid gap-4 lg:grid-cols-2">{open.map(card)}</ul>
          ) : (
            <p className="text-base">{t('queueEmpty')}</p>
          )}
        </div>
      </section>

      {done.length > 0 && (
        <section aria-labelledby="done-heading">
          <h2 id="done-heading" className="text-2xl font-semibold">
            {t('doneHeading')}
          </h2>
          <ul className="mt-3 grid gap-4 lg:grid-cols-2">{done.map(card)}</ul>
        </section>
      )}
    </div>
  );
}
