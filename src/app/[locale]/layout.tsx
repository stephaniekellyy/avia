import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { AppShell } from '@/components/app-shell';
import { HtmlLangSync } from '@/components/html-lang-sync';
import { ServiceWorkerRegistrar } from '@/components/service-worker-registrar';
import { getCurrentUser } from '@/lib/session';
import { signOut } from '@/lib/session-actions';
import { bottomKeysFor, navKeysFor } from '@/lib/nav-items';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'app' });

  return {
    title: {
      default: `${t('name')} - ${t('tagline')}`,
      template: `%s - ${t('name')}`,
    },
    description: t('tagline'),
    applicationName: t('name'),
    manifest: '/manifest.webmanifest',
    appleWebApp: {
      capable: true,
      title: t('name'),
      statusBarStyle: 'default',
    },
  };
}

/**
 * Locale layout. <html> and <body> live in the root layout; this layer adds
 * the translation provider, the app shell and the demo session.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  const user = await getCurrentUser();
  const t = await getTranslations({ locale, namespace: 'roles' });

  return (
    <NextIntlClientProvider messages={messages}>
      <AppShell
        locale={locale}
        navKeys={navKeysFor(user?.role ?? null)}
        bottomKeys={bottomKeysFor(user?.role ?? null)}
        signOutAction={signOut}
        user={
          user ? { name: user.name, initials: user.initials, roleLabel: t(user.role) } : null
        }
      >
        {children}
      </AppShell>
      <HtmlLangSync />
      <ServiceWorkerRegistrar />
    </NextIntlClientProvider>
  );
}
