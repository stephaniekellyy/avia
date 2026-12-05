import { getTranslations } from 'next-intl/server';
import { clearLocation, setSimulatedAp } from '@/lib/location-actions';
import { Card, CardBody, CardTitle } from './ui/card';
import { StatusBadge } from './ui/status-badge';

/**
 * Simulated Wi-Fi positioning control.
 *
 * Browsers cannot read a BSSID or scan nearby networks, iOS forbids it and
 * Android throttles it, and there is no campus Wi-Fi controller integration.
 * So the association is picked by hand here, and the resolver treats it as a
 * `wifi` source with the confidence recorded in the AP map.
 *
 * Labelled SIMULASI / SIMULATED everywhere it surfaces: the mechanism is
 * real, the association is not.
 */
export async function SimulatedWifi({
  entries,
  current,
  locale,
}: {
  entries: Array<{ identifier: string; identifierType: string }>;
  current: string | null;
  locale: string;
}) {
  const t = await getTranslations('map');

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <CardTitle as="h2">{t('simHeading')}</CardTitle>
        <StatusBadge tone="warning" label={t('simulated')} />
      </div>

      <CardBody>
        <p className="text-sm">{t('simBody')}</p>

        <form action={setSimulatedAp} className="mt-3 flex flex-wrap items-end gap-3">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label htmlFor="sim-ap" className="block font-semibold">
              {t('simApLabel')}
            </label>
            <select
              id="sim-ap"
              name="identifier"
              defaultValue=""
              className="target mt-1 rounded-card border border-border bg-white px-3 py-2 text-base"
            >
              <option value="">{t('simNone')}</option>
              {entries.map((entry) => (
                <option key={entry.identifier} value={entry.identifier}>
                  {entry.identifier} ({entry.identifierType})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="target rounded-card bg-blue-700 px-4 font-medium text-white hover:bg-blue-900"
          >
            {t('simApply')}
          </button>
        </form>

        {current && (
          <form action={clearLocation} className="mt-3">
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="target rounded-card border border-border bg-white px-4 text-sm font-medium text-blue-900"
            >
              {t('simClear')}
            </button>
          </form>
        )}
      </CardBody>
    </Card>
  );
}
