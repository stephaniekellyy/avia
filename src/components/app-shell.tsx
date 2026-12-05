'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { LocaleSwitcher } from './locale-switcher';
import { navHref, type NavKey } from '@/lib/nav-items';
import { cn } from '@/lib/cn';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), select, input:not([type="hidden"]), textarea, [tabindex]:not([tabindex="-1"])';

export interface ShellUser {
  name: string;
  initials: string;
  roleLabel: string;
}

/**
 * Responsive shell: a persistent sidebar from `lg` upwards, and a disclosure
 * drawer below it. The drawer moves focus to the panel on open, traps Tab
 * inside it, closes on Escape, and restores focus to the trigger on close.
 */
export function AppShell({
  children,
  navKeys,
  user,
  signOutAction,
  locale,
}: {
  children: React.ReactNode;
  navKeys: NavKey[];
  user: ShellUser | null;
  signOutAction: (formData: FormData) => void;
  locale: string;
}) {
  const t = useTranslations('app');
  const tNav = useTranslations('nav');
  const tAuth = useTranslations('auth');
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  // Close the drawer on navigation so focus never strands inside a hidden panel.
  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!menuOpen) return;

    const panel = panelRef.current;
    if (!panel) return;

    const getFocusable = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => element.offsetParent !== null,
      );

    getFocusable()[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navLinks = (
    <ul className="space-y-1">
      {navKeys.map((key) => {
        const href = navHref[key];
        const isCurrent = pathname === href;
        return (
          <li key={key}>
            <Link
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={cn(
                'target flex items-center rounded-card px-3 py-2 text-base',
                isCurrent
                  ? 'bg-blue-700 font-semibold text-white'
                  : 'text-blue-900 hover:bg-blue-50',
              )}
            >
              {tNav(key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const account = user ? (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-700 text-xs font-bold text-white"
      >
        {user.initials}
      </span>
      <span className="hidden min-w-0 sm:block">
        <span className="block truncate text-sm font-semibold">{user.name}</span>
        <span className="block truncate text-xs">{user.roleLabel}</span>
      </span>
      <form action={signOutAction}>
        <input type="hidden" name="locale" value={locale} />
        <button
          type="submit"
          className="target rounded-card border border-border px-3 text-sm font-medium text-blue-900 hover:bg-blue-50"
        >
          {tAuth('signOut')}
        </button>
      </form>
    </div>
  ) : (
    <Link
      href="/login"
      className="target inline-flex items-center rounded-card bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-900"
    >
      {tAuth('signIn')}
    </Link>
  );

  return (
    <div className="min-h-dvh bg-white">
      <a
        href="#main"
        className="sr-only-focusable absolute left-2 top-2 z-50 rounded-card bg-blue-700 px-4 py-2 text-white"
      >
        {t('skipToContent')}
      </a>

      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
              className="target rounded-card border border-border px-3 text-blue-900 lg:hidden"
            >
              <span className="sr-only">{menuOpen ? t('closeMenu') : t('openMenu')}</span>
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>

            <Link href="/" className="target flex min-w-0 flex-col justify-center px-1">
              <span className="text-xl font-bold text-blue-700">{t('name')}</span>
              <span className="hidden truncate text-xs text-blue-900 md:block">
                {t('tagline')}
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            {account}
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-nav"
            ref={panelRef}
            className="border-t border-border px-4 py-3 lg:hidden"
          >
            <nav aria-label={t('mainNavigation')}>{navLinks}</nav>
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-6">
        <nav aria-label={t('mainNavigation')} className="hidden w-56 shrink-0 lg:block">
          {navLinks}
        </nav>

        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <footer className="border-t border-border px-4 py-6">
        <p className="mx-auto max-w-6xl text-sm text-blue-900">
          {t('name')} &middot; {t('taskOnePlaceholder')}
        </p>
      </footer>
    </div>
  );
}
