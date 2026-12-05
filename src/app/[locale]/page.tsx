import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { BannerCarousel } from '@/components/banner-carousel';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { getCurrentUser } from '@/lib/session';
import { activeNeeds, isProfileExpired, localisedTitle } from '@/lib/users';

/**
 * Landing page: banner carousel, the signed-in person's profile, and a grid
 * of features that link into each part of the app.
 *
 * The profile comes from the JSON user store via the demo session.
 */
const features = [
  { href: '/help', key: 'help', icon: 'M12 5v14M5 12h14' },
  { href: '/sos', key: 'sos', icon: 'M12 3v9m0 4h.01' },
  { href: '/map', key: 'map', icon: 'M4 6l6-2 4 2 6-2v14l-6 2-4-2-6 2z' },
  { href: '/navigation', key: 'navigation', icon: 'M3 11l18-8-8 18-2-8z' },
  { href: '/facilities', key: 'facilities', icon: 'M4 20V8l8-5 8 5v12' },
  { href: '/report', key: 'report', icon: 'M6 3h9l3 3v15H6z' },
  { href: '/guard', key: 'guard', icon: 'M12 3l8 4v6c0 5-8 8-8 8s-8-3-8-8V7z' },
  { href: '/admin', key: 'admin', icon: 'M4 19V5m5 14V9m5 10V7m5 12v-8' },
  { href: '/design-system', key: 'designSystem', icon: 'M12 3a9 9 0 100 18 4 4 0 000-8' },
] as const;

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('landing');
  const tf = await getTranslations('features');
  const tn = await getTranslations('needs');
  const tAuth = await getTranslations('auth');

  const slides = t.raw('slides') as Array<{ title: string; body: string }>;
  const user = await getCurrentUser();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <BannerCarousel slides={slides} />

      <section aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="text-2xl font-semibold">
          {t('profileHeading')}
        </h2>

        <Card className="mt-3">
          {user ? (
            <div className="flex flex-wrap items-start gap-4">
              <span
                aria-hidden="true"
                className="grid size-14 shrink-0 place-items-center rounded-full bg-blue-700 text-lg font-bold text-white"
              >
                {user.initials}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold">{user.name}</p>
                <p className="text-sm">{localisedTitle(user, locale)}</p>

                <ul className="mt-3 flex flex-wrap gap-2">
                  {activeNeeds(user).map((key) => (
                    <li key={key}>
                      <StatusBadge tone="info" label={tn(key)} />
                    </li>
                  ))}
                  {isProfileExpired(user) && (
                    <li>
                      <StatusBadge tone="warning" label={t('profileExpired')} />
                    </li>
                  )}
                </ul>
              </div>

              <Link
                href="/profile"
                className="target inline-flex items-center rounded-card bg-blue-700 px-4 font-medium text-white hover:bg-blue-900"
              >
                {t('profileEdit')}
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-base">{t('notSignedIn')}</p>
              <Link
                href="/login"
                className="target inline-flex items-center rounded-card bg-blue-700 px-4 font-medium text-white hover:bg-blue-900"
              >
                {tAuth('signIn')}
              </Link>
            </div>
          )}
        </Card>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="text-2xl font-semibold">
          {t('featuresHeading')}
        </h2>

        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.key}>
              {/*
                The whole card is one link, so there is a single tab stop per
                feature rather than a nested link inside a clickable div.
              */}
              <Link
                href={feature.href}
                className="flex h-full flex-col rounded-card border border-border bg-blue-50 p-4 hover:bg-white"
              >
                <span className="flex items-center gap-3">
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 24 24"
                    className="size-6 shrink-0 text-blue-700"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={feature.icon} />
                  </svg>
                  <span className="text-lg font-semibold">{tf(`${feature.key}.title`)}</span>
                </span>
                <span className="mt-2 text-sm">{tf(`${feature.key}.body`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Card>
        <CardTitle>{t('demoNoteHeading')}</CardTitle>
        <CardBody>
          <p className="text-sm">{t('demoNoteBody')}</p>
        </CardBody>
      </Card>
    </div>
  );
}
