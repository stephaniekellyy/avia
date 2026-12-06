import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Icon } from '@/components/icons';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { listRequests, requestsForRequester, type RequestStatus } from '@/lib/requests';
import { getCurrentUser } from '@/lib/session';
import { findZone, zoneFullName } from '@/lib/zones';

const tone: Record<RequestStatus, StatusTone> = {
  sent: 'info',
  accepted: 'progress',
  on_the_way: 'progress',
  arrived: 'progress',
  completed: 'success',
  cancelled: 'warning',
};

export default async function RequestsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('requestsList');
  const tStatus = await getTranslations('requestStatuses');
  const tHelp = await getTranslations('help');

  const user = await getCurrentUser();
  // Signed out there is no identity to filter by, so show everything rather
  // than an empty page that looks broken.
  const requests = user ? await requestsForRequester(user.id) : await listRequests();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted sm:text-base">
          {user ? t('introSignedIn') : t('introAll')}
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <span
            aria-hidden="true"
            className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"
          >
            <Icon name="list" className="size-6" />
          </span>
          <p className="mt-3 text-sm text-muted">{t('empty')}</p>
          <Link
            href="/help"
            className="target mt-4 inline-flex items-center rounded-xl bg-blue-700 px-4 text-sm font-bold text-white"
          >
            {tHelp('title')}
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {requests.map((request) => {
            const zone = findZone(request.zoneId ?? undefined);
            return (
              <li key={request.id}>
                <Link
                  href={`/requests/${request.id}`}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3.5 hover:bg-blue-50"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                    <Icon name={request.type === 'sos' ? 'shield' : 'hand'} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-blue-950">
                      {tHelp(`types.${request.type}`)}
                    </span>
                    <span className="block text-xs text-muted">
                      {zone ? zoneFullName(zone, locale) : '-'}
                    </span>
                    <span className="block font-mono text-[11px] text-muted">{request.id}</span>
                  </span>
                  <StatusBadge tone={tone[request.status]} label={tStatus(request.status)} />
                  <Icon name="chev" className="size-4 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
