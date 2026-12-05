import { getTranslations, setRequestLocale } from 'next-intl/server';
import { signIn } from '@/lib/session-actions';
import { localisedTitle, usersByRole } from '@/lib/users';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

/**
 * One-click persona login for the demo. Each persona is a real form submit to
 * a server action, so it works without JavaScript and needs no password.
 */
export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  const tr = await getTranslations('roles');
  const tn = await getTranslations('needs');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('loginTitle')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('loginIntro')}</p>
      </div>

      {usersByRole().map(({ role, users }) => (
        <section key={role} aria-labelledby={`role-${role}`}>
          <h2 id={`role-${role}`} className="text-xl font-semibold">
            {tr(role)}
          </h2>

          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <li key={user.id}>
                <form action={signIn} className="h-full">
                  <input type="hidden" name="userId" value={user.id} />
                  <input type="hidden" name="locale" value={locale} />
                  <button
                    type="submit"
                    className="flex h-full w-full items-start gap-3 rounded-card border border-border bg-blue-50 p-4 text-left hover:bg-white"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-700 text-sm font-bold text-white"
                    >
                      {user.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{user.name}</span>
                      <span className="block text-sm">{localisedTitle(user, locale)}</span>
                      {user.needs.length > 0 && (
                        <span className="mt-2 block text-sm">
                          {user.needs.map((need) => tn(need)).join(', ')}
                        </span>
                      )}
                    </span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Card>
        <CardTitle>{t('demoHeading')}</CardTitle>
        <CardBody>
          <StatusBadge tone="warning" label={t('simulated')} />
          <p className="mt-2 text-sm">{t('demoBody')}</p>
        </CardBody>
      </Card>
    </div>
  );
}
