import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TableScroll } from '@/components/ui/table-scroll';

/**
 * TASK 1 PLACEHOLDER - building manager dashboard.
 * Desktop-first. Real metrics, the request heatmap and the response-time
 * report arrive in Task 10.
 */
export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <TableScroll label={t('tableCaption')}>
        <table className="w-full border-collapse text-left text-base">
          <caption className="px-4 py-3 text-left text-sm">{t('tableCaption')}</caption>
          <thead className="bg-blue-50">
            <tr>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colTime')}
              </th>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colType')}
              </th>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colLocation')}
              </th>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colStatus')}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center">
                {t('tableEmpty')}
              </td>
            </tr>
          </tbody>
        </table>
      </TableScroll>
    </div>
  );
}
