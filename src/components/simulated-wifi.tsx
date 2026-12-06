import { getTranslations } from 'next-intl/server';
import { clearLocation, setSimulatedAp } from '@/lib/location-actions';
import { Icon } from './icons';
import { StatusBadge } from './ui/status-badge';

/**
 * Simulated Wi-Fi positioning, modelled on the campus attendance check: you
 * can only check in on the Wi-Fi of that room, so the AP you join names the
 * room. Browsers cannot read the AP, so the presenter picks it here.
 * Labelled SIMULASI / SIMULATED wherever it surfaces.
 */
export async function SimulatedWifi({
  groups,
  current,
  locale,
}: {
  groups: Array<{ floorLabel: string; entries: Array<{ identifier: string; code: string }> }>;
  current: { identifier: string; zoneLabel: string } | null;
  locale: string;
}) {
  const t = await getTranslations('map');

  return (
    <section aria-labelledby="sim-heading" className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-white text-blue-700">
          <Icon name="wifi" />
        </span>
        <h2 id="sim-heading" className="text-base font-bold text-blue-950">
          {t('simHeading')}
        </h2>
        <StatusBadge tone="warning" label={t('simulated')} />
      </div>
      <p className="mt-2 text-sm text-blue-800">{t('simBody')}</p>

      {current && (
        <p className="mt-3 rounded-xl bg-white p-3 text-sm">
          <span className="block font-bold">{t('simCurrent', { ap: current.identifier })}</span>
          <span className="text-muted">{current.zoneLabel}</span>
        </p>
      )}

      <form action={setSimulatedAp} className="mt-3 space-y-2">
        <input type="hidden" name="locale" value={locale} />
        <label htmlFor="sim-ap" className="block text-sm font-semibold">
          {t('simApLabel')}
        </label>
        <select
          id="sim-ap"
          name="identifier"
          defaultValue=""
          className="target w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
        >
          <option value="">{t('simNone')}</option>
          {groups.map((group) => (
            <optgroup key={group.floorLabel} label={group.floorLabel}>
              {group.entries.map((entry) => (
                <option key={entry.identifier} value={entry.identifier}>
                  {entry.code} &middot; {entry.identifier}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button
          type="submit"
          className="target w-full rounded-xl bg-blue-700 px-4 text-sm font-bold text-white hover:bg-blue-800"
        >
          {t('simApply')}
        </button>
      </form>

      {current && (
        <form action={clearLocation} className="mt-2">
          <input type="hidden" name="locale" value={locale} />
          <button
            type="submit"
            className="target w-full rounded-xl border border-border bg-white px-4 text-sm font-semibold"
          >
            {t('simClear')}
          </button>
        </form>
      )}
    </section>
  );
}
