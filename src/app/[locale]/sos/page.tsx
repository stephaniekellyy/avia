import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SosButton } from '@/components/sos-button';
import { Icon } from '@/components/icons';
import { submitRequest } from '@/lib/request-actions';
import { resolveLocation } from '@/lib/location';
import { listUsers } from '@/lib/users';
import { zoneFullName } from '@/lib/zones';

/**
 * SOS screen. Red is used here and nowhere else except evacuation, so the
 * colour itself signals an emergency.
 */
export default async function SosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('sos');
  const tLoc = await getTranslations('location');
  const tRoles = await getTranslations('roles');

  const resolved = await resolveLocation();
  const recipients = listUsers().filter((user) =>
    ['guard', 'control_room', 'admin'].includes(user.role),
  );

  return (
    <div className="theme-dark mx-auto max-w-2xl space-y-4">
      <div className="rounded-3xl bg-danger-700 p-5 text-white">
        <h1 className="text-center text-2xl font-extrabold">{t('title')}</h1>
        <p className="mx-auto mt-1 max-w-sm text-center text-sm text-white">{t('intro')}</p>

        <div className="mt-4">
          <SosButton
            action={submitRequest}
            locale={locale}
            zoneId={resolved.zone?.id ?? null}
            labels={{ hold: t('hold'), holding: t('holding'), sending: t('sending') }}
          />
        </div>

        <ul className="mt-4 space-y-2">
          <li className="flex items-center gap-3 rounded-2xl bg-black/20 p-3 text-sm font-semibold">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-danger-700">
              <Icon name="pin" className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block">
                {resolved.zone ? zoneFullName(resolved.zone, locale) : tLoc('unknown')}
              </span>
              <span className="block text-xs font-medium text-white">
                {resolved.zone
                  ? `${tLoc('detected')}: ${tLoc(`source.${resolved.source}`)}${resolved.simulated ? ` - ${tLoc('simulated')}` : ''}`
                  : t('noLocationStillSends')}
              </span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-2xl bg-black/20 p-3 text-sm font-semibold">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-danger-700">
              <Icon name="users" className="size-4" />
            </span>
            <span>
              {t('fanoutCount', { count: recipients.length })}
              <span className="block text-xs font-medium text-white">{t('fanoutNote')}</span>
            </span>
          </li>
        </ul>
      </div>

      <section aria-labelledby="recipients-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="recipients-heading" className="text-base font-bold text-blue-950">
          {t('notified')}
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {recipients.map((user) => (
            <li key={user.id} className="flex items-center gap-3 py-2">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-extrabold text-blue-800"
              >
                {user.initials}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{user.name}</span>
                <span className="block text-xs text-muted">
                  {tRoles(user.role)}
                  {user.post ? ` - ${user.post}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
