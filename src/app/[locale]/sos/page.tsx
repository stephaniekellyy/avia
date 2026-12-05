import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SosButton } from '@/components/sos-button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { submitRequest } from '@/lib/request-actions';
import { resolveLocation } from '@/lib/location';
import { listUsers } from '@/lib/users';
import { zoneFullName } from '@/lib/zones';

export default async function SosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('sos');
  const tLoc = await getTranslations('location');
  const tRoles = await getTranslations('roles');

  const resolved = await resolveLocation();

  // Who an SOS reaches: every guard, the control room and the manager. The
  // list is built from the real roster rather than hardcoded, so it stays
  // truthful as the seeded cast changes.
  const recipients = listUsers().filter((user) =>
    ['guard', 'control_room', 'admin'].includes(user.role),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <SosButton
        action={submitRequest}
        locale={locale}
        zoneId={resolved.zone?.id ?? null}
        labels={{
          hold: t('hold'),
          holding: t('holding'),
          sending: t('sending'),
        }}
      />

      <Card>
        <CardTitle as="h2">{t('locationHeading')}</CardTitle>
        <CardBody>
          {resolved.zone ? (
            <>
              <p className="text-lg font-semibold">{zoneFullName(resolved.zone, locale)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge
                  tone="info"
                  label={`${tLoc('detected')}: ${tLoc(`source.${resolved.source}`)}`}
                />
                {resolved.simulated && (
                  <StatusBadge tone="warning" label={tLoc('simulated')} />
                )}
              </div>
            </>
          ) : (
            <>
              <StatusBadge tone="warning" label={tLoc('unknown')} />
              {/* An SOS is never blocked by a missing location. */}
              <p className="mt-2 text-sm">{t('noLocationStillSends')}</p>
            </>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardTitle as="h2">{t('notified')}</CardTitle>
        <CardBody>
          <ul className="space-y-1 text-sm">
            {recipients.map((user) => (
              <li key={user.id}>
                {user.name} - {tRoles(user.role)}
                {user.post ? ` (${user.post})` : ''}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">{t('fanoutNote')}</p>
        </CardBody>
      </Card>
    </div>
  );
}
