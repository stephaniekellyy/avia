import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/session';

/**
 * Profile and accessibility needs, demo version. Selections are not persisted;
 * the JSON storage layer, consent record and profile-driven routing arrive in
 * Task 2 and Phase 3.
 */
export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('profile');
  const tn = await getTranslations('needs');
  const user = await getCurrentUser();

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <Card>
        <CardTitle>{t('identityHeading')}</CardTitle>
        <CardBody>
          <div className="grid gap-4 sm:max-w-lg">
            <div>
              <label htmlFor="profile-name" className="block font-semibold">
                {t('nameLabel')}
              </label>
              <input
                id="profile-name"
                defaultValue={user?.name ?? ''}
                className="target mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base"
              />
            </div>
            <div>
              <label htmlFor="profile-phone" className="block font-semibold">
                {t('phoneLabel')}
              </label>
              <input
                id="profile-phone"
                type="tel"
                defaultValue={user?.phone ?? ''}
                className="target mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base"
              />
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardTitle>{t('needsHeading')}</CardTitle>
        <CardBody>
          <p className="text-sm">{t('needsHint')}</p>

          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {needKeys.map((key) => (
              <li key={key}>
                <label className="target flex cursor-pointer items-center gap-3 rounded-card border border-border bg-white px-3 py-2">
                  <input
                    type="checkbox"
                    name="needs"
                    value={key}
                    defaultChecked={user?.needs.includes(key) ?? false}
                    className="size-5"
                  />
                  {tn(key)}
                </label>
              </li>
            ))}
          </ul>

          <Button className="mt-4">{t('save')}</Button>
        </CardBody>
      </Card>

      <Card>
        <CardTitle>{t('privacyHeading')}</CardTitle>
        <CardBody>
          <p className="text-sm">{t('privacyBody')}</p>
        </CardBody>
      </Card>
    </div>
  );
}
