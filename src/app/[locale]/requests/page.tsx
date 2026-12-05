import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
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
  // Signed out, there is no identity to filter by, so show everything: this
  // is a demo, and the alternative is an empty page that looks broken.
  const requests = user ? await requestsForRequester(user.id) : await listRequests();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">
          {user ? t('introSignedIn') : t('introAll')}
        </p>
      </div>

      {requests.length === 0 ? (
        <p className="text-base">{t('empty')}</p>
      ) : (
        <ul className="space-y-3">
          {requests.map((request) => {
            const zone = findZone(request.zoneId ?? undefined);
            return (
              <li key={request.id}>
                <Link
                  href={`/requests/${request.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-blue-50 p-4 hover:bg-white"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      {tHelp(`types.${request.type}`)}
                    </span>
                    <span className="block text-sm">
                      {zone ? zoneFullName(zone, locale) : '-'}
                    </span>
                    <span className="block font-mono text-xs">{request.id}</span>
                  </span>
                  <StatusBadge tone={tone[request.status]} label={tStatus(request.status)} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
