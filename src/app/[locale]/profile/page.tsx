import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Icon } from '@/components/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { getCurrentUser } from '@/lib/session';
import { activeNeeds, isProfileExpired, localisedTitle } from '@/lib/users';

/**
 * Accessibility profile, demo version: the needs chips and switches from the
 * preview. Selections are not persisted; profile-driven routing arrives with
 * the later phases.
 */
const needKeys = [
  'wheelchair',
  'blind',
  'lowVision',
  'deaf',
  'hardOfHearing',
  'mobility',
  'neurodivergent',
  'temporary',
  'avoidStairs',
  'quiet',
] as const;

const displaySwitches = [
  { key: 'highContrast', on: false },
  { key: 'largeText', on: true },
  { key: 'simplifiedUi', on: false },
  { key: 'visualAlerts', on: true },
  { key: 'voiceGuidance', on: true },
] as const;

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('profile');
  const tn = await getTranslations('needs');
  const tAuth = await getTranslations('auth');

  const user = await getCurrentUser();
  const selected = user ? activeNeeds(user) : [];

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-8 text-center">
        <h1 className="text-xl font-extrabold text-blue-950">{t('title')}</h1>
        <p className="mt-2 text-sm text-muted">{t('signInFirst')}</p>
        <Link
          href="/login"
          className="target mt-4 inline-flex items-center rounded-xl bg-blue-700 px-4 text-sm font-bold text-white"
        >
          {tAuth('signIn')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-100 text-base font-extrabold text-blue-800"
        >
          {user.initials}
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-blue-950 sm:text-2xl">{t('title')}</h1>
          <p className="text-sm text-muted">{t('intro')}</p>
        </div>
      </div>

      <section aria-labelledby="identity-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="identity-heading" className="text-base font-bold text-blue-950">
          {t('identityHeading')}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold">
              {t('nameLabel')}
            </label>
            <input
              id="profile-name"
              defaultValue={user.name}
              className="target mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="profile-phone" className="block text-sm font-semibold">
              {t('phoneLabel')}
            </label>
            <input
              id="profile-phone"
              type="tel"
              defaultValue={user.phone}
              className="target mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
        <p className="mt-2 text-sm">
          {localisedTitle(user, locale)}
          {isProfileExpired(user) && (
            <StatusBadge tone="warning" label={t('expired')} className="ml-2 align-middle" />
          )}
        </p>
      </section>

      <section aria-labelledby="needs-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="needs-heading" className="text-base font-bold text-blue-950">
          {t('needsHeading')}
        </h2>
        <p className="mt-1 text-xs text-muted">{t('needsHint')}</p>

        <ul className="mt-3 flex flex-wrap gap-2">
          {needKeys.map((key) => {
            const on = selected.includes(key);
            return (
              <li key={key}>
                {/* A checkbox styled as a chip: the control keeps its native
                    semantics and keyboard behaviour. */}
                <label
                  className={
                    on
                      ? 'target inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-blue-700 bg-blue-700 px-3.5 text-sm font-semibold text-white'
                      : 'target inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-border bg-white px-3.5 text-sm font-semibold'
                  }
                >
                  <input type="checkbox" name="needs" value={key} defaultChecked={on} className="size-4" />
                  {tn(key)}
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="display-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="display-heading" className="text-base font-bold text-blue-950">
          {t('displayHeading')}
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {displaySwitches.map((row) => (
            <li key={row.key} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{t(`switches.${row.key}`)}</span>
                <span className="block text-xs text-muted">{t(`switchHints.${row.key}`)}</span>
              </span>
              {/* A real checkbox, so it is operable and announced correctly. */}
              <label className="target grid shrink-0 place-items-center">
                <span className="sr-only">{t(`switches.${row.key}`)}</span>
                <input type="checkbox" defaultChecked={row.on} className="size-5" />
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="safety-heading" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="safety-heading" className="text-base font-bold text-blue-950">
          {t('safetyHeading')}
        </h2>
        <ul className="mt-2 divide-y divide-line">
          <li className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{t('evacOptIn')}</span>
              <span className="block text-xs text-muted">{t('evacOptInHint')}</span>
            </span>
            <label className="target grid shrink-0 place-items-center">
              <span className="sr-only">{t('evacOptIn')}</span>
              <input type="checkbox" defaultChecked className="size-5" />
            </label>
          </li>
          <li className="py-2.5">
            <span className="block text-sm font-semibold">{t('emergencyContact')}</span>
            <span className="block text-xs text-muted">{t('emergencyContactValue')}</span>
          </li>
        </ul>

        <p className="mt-3 flex gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          <Icon name="shield" className="mt-0.5 size-4" />
          {t('privacyBody')}
        </p>
      </section>

      <button
        type="button"
        className="target-lg w-full rounded-2xl bg-blue-700 px-6 text-base font-bold text-white hover:bg-blue-800 sm:w-auto"
      >
        {t('save')}
      </button>
    </div>
  );
}
