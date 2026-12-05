import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HelpRequestDemo } from '@/components/help-request-demo';

export default async function HelpPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('help');

  const types = ['wheelchair', 'stairs', 'escort', 'medical', 'other'] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <HelpRequestDemo
        labels={{
          chooseType: t('chooseType'),
          types: Object.fromEntries(types.map((type) => [type, t(`types.${type}`)])),
          noteLabel: t('noteLabel'),
          notePlaceholder: t('notePlaceholder'),
          locationLabel: t('locationLabel'),
          submit: t('submit'),
          sending: t('sending'),
          sent: t('sent'),
          accepted: t('accepted'),
          onTheWay: t('onTheWay'),
          reset: t('reset'),
          statusHeading: t('statusHeading'),
        }}
        zones={t.raw('zones') as string[]}
      />
    </div>
  );
}
