'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/cn';

/**
 * Help request form. Submits to a server action, which persists the request
 * and assigns a guard, so this is no longer a simulation.
 *
 * Client-side only for the selected-type highlight; the form itself is a
 * plain POST and works without JavaScript.
 */
export interface HelpRequestFormProps {
  action: (formData: FormData) => void;
  locale: string;
  signedIn: boolean;
  zones: Array<{ id: string; label: string }>;
  defaultZoneId: string | null;
  resolved: {
    sourceLabel: string;
    confidence: number;
    simulated: boolean;
    detected: string | null;
  };
  labels: {
    chooseType: string;
    types: Record<string, string>;
    noteLabel: string;
    notePlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    locationLabel: string;
    submit: string;
    detectedLabel: string;
    unknownLocation: string;
    unknownHint: string;
    confidenceLabel: string;
    simulated: string;
    overrideHint: string;
  };
}

export function HelpRequestForm({
  action,
  locale,
  signedIn,
  zones,
  defaultZoneId,
  resolved,
  labels,
}: HelpRequestFormProps) {
  const typeKeys = Object.keys(labels.types);
  const [selected, setSelected] = React.useState<string>(typeKeys[0]);

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="locale" value={locale} />

      {/* Location first, with its confidence visible. The resolver can be
          wrong, and hiding that would send a guard to the wrong floor. */}
      <Card>
        <CardTitle as="h2">{labels.locationLabel}</CardTitle>
        <CardBody>
          {resolved.detected ? (
            <>
              <p className="text-lg font-semibold">{resolved.detected}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge
                  tone={resolved.confidence >= 0.9 ? 'success' : 'info'}
                  label={`${labels.detectedLabel}: ${resolved.sourceLabel}`}
                />
                <StatusBadge
                  tone="info"
                  label={`${labels.confidenceLabel} ${Math.round(resolved.confidence * 100)}%`}
                />
                {resolved.simulated && <StatusBadge tone="warning" label={labels.simulated} />}
              </div>
            </>
          ) : (
            <>
              <StatusBadge tone="warning" label={labels.unknownLocation} />
              <p className="mt-2 text-sm">{labels.unknownHint}</p>
            </>
          )}

          <div className="mt-4">
            <label htmlFor="zoneId" className="block font-semibold">
              {labels.overrideHint}
            </label>
            <select
              id="zoneId"
              name="zoneId"
              defaultValue={defaultZoneId ?? zones[0]?.id ?? ''}
              className="target mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base"
            >
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.label}
                </option>
              ))}
            </select>
          </div>
        </CardBody>
      </Card>

      <fieldset className="rounded-card border border-border bg-blue-50 p-4">
        <legend className="px-1 text-lg font-semibold">{labels.chooseType}</legend>

        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {typeKeys.map((key) => (
            <label
              key={key}
              className={cn(
                'target flex cursor-pointer items-center gap-3 rounded-card border border-border px-3 py-2',
                selected === key ? 'bg-blue-700 font-semibold text-white' : 'bg-white',
              )}
            >
              <input
                type="radio"
                name="type"
                value={key}
                checked={selected === key}
                onChange={() => setSelected(key)}
                className="size-5"
              />
              {labels.types[key]}
            </label>
          ))}
        </div>
      </fieldset>

      {/* A QR visitor has no account, so the guard needs a name to call out. */}
      {!signedIn && (
        <div>
          <label htmlFor="name" className="block font-semibold">
            {labels.nameLabel}
          </label>
          <input
            id="name"
            name="name"
            placeholder={labels.namePlaceholder}
            className="target mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base sm:max-w-sm"
          />
        </div>
      )}

      <div>
        <label htmlFor="note" className="block font-semibold">
          {labels.noteLabel}
        </label>
        <textarea
          id="note"
          name="note"
          placeholder={labels.notePlaceholder}
          rows={3}
          maxLength={500}
          className="mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base sm:max-w-lg"
        />
      </div>

      <Button type="submit" size="large" className="w-full sm:w-auto">
        {labels.submit}
      </Button>
    </form>
  );
}
