import { getTranslations, setRequestLocale } from 'next-intl/server';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { TableScroll } from '@/components/ui/table-scroll';

/**
 * Facility status, demo version. Static data; admin-driven status and the
 * routing integration arrive in Phase 2.
 */
const facilities: Array<{ name: string; floor: string; status: 'operational' | 'degraded' | 'outOfService' }> = [
  { name: 'Lift L-Block Barat', floor: 'LD - L3', status: 'operational' },
  { name: 'Lift J-Block Timur', floor: 'LD - L3', status: 'outOfService' },
  { name: 'Lift Gedung R', floor: 'LD - L3', status: 'operational' },
  { name: 'Ramp Parkir Motor L1', floor: 'L1', status: 'operational' },
  { name: 'Ramp Parkir Motor L2', floor: 'L2', status: 'degraded' },
  { name: 'Toilet Aksesibel', floor: 'LD (Barat Laut)', status: 'operational' },
  { name: 'Toilet Aksesibel', floor: 'L3 (Barat Laut)', status: 'outOfService' },
  { name: 'Pintu Otomatis Lobi Utama', floor: 'LD', status: 'operational' },
];

const tones: Record<string, StatusTone> = {
  operational: 'success',
  degraded: 'warning',
  outOfService: 'danger',
};

export default async function FacilitiesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('facilities');
  const tStatus = await getTranslations('status');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-prose text-base">{t('intro')}</p>
      </div>

      <TableScroll label={t('caption')}>
        <table className="w-full border-collapse text-left text-base">
          <caption className="px-4 py-3 text-left text-sm">{t('caption')}</caption>
          <thead className="bg-blue-50">
            <tr>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colFacility')}
              </th>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colFloor')}
              </th>
              <th scope="col" className="border-b border-border px-4 py-3 font-semibold">
                {t('colStatus')}
              </th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((facility) => (
              <tr key={`${facility.name}-${facility.floor}`}>
                <th scope="row" className="border-b border-border px-4 py-3 font-normal">
                  {facility.name}
                </th>
                <td className="border-b border-border px-4 py-3">{facility.floor}</td>
                <td className="border-b border-border px-4 py-3">
                  <StatusBadge
                    tone={tones[facility.status]}
                    label={tStatus(facility.status)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  );
}
