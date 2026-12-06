'use client';

import * as React from 'react';
import { Icon, type IconName } from '@/components/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/cn';

/**
 * Barrier report, demo version: category chips, severity, location. Submits
 * to local state only; ticketing and the automatic facility status update are
 * a later phase.
 */
const kindIcon: Record<string, IconName> = {
  lift: 'lift',
  ramp: 'walk',
  door: 'home',
  toilet: 'wheel',
  tactile: 'pin',
  parking: 'park',
  other: 'dots',
};

export function ReportDemo({
  zones,
  labels,
}: {
  zones: Array<{ id: string; label: string }>;
  labels: {
    kindLabel: string;
    kinds: Record<string, string>;
    whatLabel: string;
    whatPlaceholder: string;
    locationLabel: string;
    severityLabel: string;
    severities: Record<string, string>;
    notifyLabel: string;
    submit: string;
    submitted: string;
    submittedBody: string;
    another: string;
    ticket: string;
  };
}) {
  const kindKeys = Object.keys(labels.kinds);
  const [kind, setKind] = React.useState(kindKeys[0]);
  const [done, setDone] = React.useState(false);
  const [ticket, setTicket] = React.useState('');

  if (done) {
    return (
      <div className="rounded-2xl border border-line bg-white p-6 text-center">
        <span
          aria-hidden="true"
          className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"
        >
          <Icon name="check" className="size-7" strokeWidth={3} />
        </span>
        <div role="status" aria-live="polite" className="mt-3">
          <h2 className="text-lg font-extrabold text-blue-950">{labels.submitted}</h2>
          <p className="mt-1 text-sm text-muted">{labels.submittedBody}</p>
          <p className="mt-2">
            <StatusBadge tone="info" label={`${labels.ticket} ${ticket}`} />
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="target mt-4 inline-flex items-center rounded-xl border border-border bg-white px-4 text-sm font-bold"
        >
          {labels.another}
        </button>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        setTicket(`TKT-${Math.floor(1000 + Math.random() * 9000)}`);
        setDone(true);
      }}
    >
      <fieldset>
        <legend className="text-base font-bold text-blue-950">{labels.kindLabel}</legend>
        <ul className="mt-2 flex flex-wrap gap-2">
          {kindKeys.map((key) => {
            const on = kind === key;
            return (
              <li key={key}>
                <label
                  className={cn(
                    'target inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-3.5 text-sm font-semibold',
                    on ? 'border-blue-700 bg-blue-700 text-white' : 'border-border bg-white',
                  )}
                >
                  <input
                    type="radio"
                    name="kind"
                    value={key}
                    checked={on}
                    onChange={() => setKind(key)}
                    className="sr-only"
                  />
                  <Icon name={kindIcon[key] ?? 'dots'} className="size-4" />
                  {labels.kinds[key]}
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div>
        <label htmlFor="what" className="block text-sm font-semibold">
          {labels.whatLabel}
        </label>
        <textarea
          id="what"
          required
          rows={3}
          placeholder={labels.whatPlaceholder}
          className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="report-zone" className="block text-sm font-semibold">
            {labels.locationLabel}
          </label>
          <select
            id="report-zone"
            className="target mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
          >
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="severity" className="block text-sm font-semibold">
            {labels.severityLabel}
          </label>
          <select
            id="severity"
            className="target mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
          >
            {Object.entries(labels.severities).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5">
        <span className="text-sm font-semibold">{labels.notifyLabel}</span>
        <input type="checkbox" defaultChecked className="size-5" />
      </label>

      <button
        type="submit"
        className="target-lg w-full rounded-2xl bg-blue-700 px-6 text-base font-bold text-white hover:bg-blue-800 sm:w-auto"
      >
        {labels.submit}
      </button>
    </form>
  );
}
