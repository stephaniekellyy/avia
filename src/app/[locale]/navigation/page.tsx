import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

/**
 * Accessible routing, demo version: a fixed step-free route with the
 * attributes that matter to a wheelchair user. The indoor graph and the real
 * A* routing engine arrive in Phase 2.
 */
export default async function NavigationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('navigation');

  const steps = t.raw('steps') as string[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <Card>
        <CardTitle>{t('routeHeading')}</CardTitle>
        <CardBody>
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone="success" label={t('stepFree')} />
            <StatusBadge tone="info" label={t('duration')} />
            <StatusBadge tone="warning" label={t('warning')} />
          </div>

          <ol className="mt-4 space-y-3">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-700 text-sm font-bold text-white"
                >
                  {index + 1}
                </span>
                <span className="text-base">{step}</span>
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
    </div>
  );
}
