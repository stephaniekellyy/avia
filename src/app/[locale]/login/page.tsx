import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Icon, type IconName } from '@/components/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { signIn } from '@/lib/session-actions';
import { localisedTitle, usersByRole, type Role } from '@/lib/users';

/** One-click persona login. Each card is a real form submit to a server action. */
const roleIcon: Record<Role, IconName> = {
  user: 'user',
  guard: 'shield',
  control_room: 'bell',
  admin: 'grid',
  maintenance: 'wrench',
  disability_services: 'users',
};

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  const tr = await getTranslations('roles');
  const tn = await getTranslations('needs');

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950 sm:text-3xl">{t('loginTitle')}</h1>
        <p className="mt-1 max-w-prose text-sm text-muted sm:text-base">{t('loginIntro')}</p>
      </div>

      <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-[#FDE68A] bg-warning-50 p-3.5 text-sm text-[#92400E]">
        <Icon name="alert" className="mt-0.5 size-5" />
        <div>
          <p className="font-bold">
            {t('demoHeading')} <StatusBadge tone="warning" label={t('simulated')} className="ml-1 align-middle" />
          </p>
          <p>{t('demoBody')}</p>
        </div>
      </div>

      {usersByRole().map(({ role, users }) => (
        <section key={role} aria-labelledby={`role-${role}`}>
          <h2 id={`role-${role}`} className="flex items-center gap-2 text-base font-bold text-blue-950">
            <span className="grid size-8 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <Icon name={roleIcon[role]} className="size-4" />
            </span>
            {tr(role)}
          </h2>

          <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <li key={user.id}>
                <form action={signIn} className="h-full">
                  <input type="hidden" name="userId" value={user.id} />
                  <input type="hidden" name="locale" value={locale} />
                  <button
                    type="submit"
                    className="flex h-full w-full items-start gap-3 rounded-2xl border border-line bg-white p-3.5 text-left hover:border-blue-600 hover:bg-blue-50"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-extrabold text-blue-800"
                    >
                      {user.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-blue-950">{user.name}</span>
                      <span className="block text-xs text-muted">{localisedTitle(user, locale)}</span>
                      {user.needs.length > 0 && (
                        <span className="mt-1.5 flex flex-wrap gap-1">
                          {user.needs.map((need) => (
                            <span
                              key={need}
                              className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-800"
                            >
                              {tn(need)}
                            </span>
                          ))}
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
    </div>
  );
}
