'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/cn';

/**
 * Help request flow, demo version.
 *
 * The location arrives pre-filled from the tiered resolver and is always
 * overridable. Submitting advances the status on a timer so the requester's
 * experience can be shown end to end. Nothing leaves the browser: real
 * submission, guard assignment and escalation are later tasks.
 */
type Stage = 'form' | 'sent' | 'accepted' | 'onTheWay';

export interface HelpRequestDemoProps {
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
    locationLabel: string;
    submit: string;
    sent: string;
    accepted: string;
    onTheWay: string;
    reset: string;
    statusHeading: string;
    detectedLabel: string;
    unknownLocation: string;
    unknownHint: string;
    confidenceLabel: string;
    simulated: string;
    overrideHint: string;
  };
}

export function HelpRequestDemo({
  zones,
  defaultZoneId,
  resolved,
  labels,
}: HelpRequestDemoProps) {
  const typeKeys = Object.keys(labels.types);
  const [selected, setSelected] = React.useState<string>(typeKeys[0]);
  const [zoneId, setZoneId] = React.useState<string>(defaultZoneId ?? zones[0]?.id ?? '');
  const [note, setNote] = React.useState('');
  const [stage, setStage] = React.useState<Stage>('form');

  const zoneLabel = zones.find((zone) => zone.id === zoneId)?.label ?? '';

  // Advance the demo status so the requester's view can be demonstrated.
  React.useEffect(() => {
    if (stage === 'sent') {
      const timer = setTimeout(() => setStage('accepted'), 2500);
      return () => clearTimeout(timer);
    }
    if (stage === 'accepted') {
      const timer = setTimeout(() => setStage('onTheWay'), 2500);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  if (stage !== 'form') {
    const tone = stage === 'sent' ? 'info' : stage === 'accepted' ? 'progress' : 'success';
    const label =
      stage === 'sent' ? labels.sent : stage === 'accepted' ? labels.accepted : labels.onTheWay;

    return (
      <Card>
        <CardTitle>{labels.statusHeading}</CardTitle>
        <CardBody>
          <div role="status" aria-live="polite" aria-atomic="true">
            <StatusBadge tone={tone} label={label} />
          </div>

          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="font-semibold">{labels.chooseType}:</dt>
              <dd>{labels.types[selected]}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-semibold">{labels.locationLabel}:</dt>
              <dd>{zoneLabel}</dd>
            </div>
            {note && (
              <div className="flex gap-2">
                <dt className="font-semibold">{labels.noteLabel}:</dt>
                <dd>{note}</dd>
              </div>
            )}
          </dl>

          <Button className="mt-4" variant="secondary" onClick={() => setStage('form')}>
            {labels.reset}
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        setStage('sent');
      }}
    >
      {/* Location first: the resolver's confidence has to be visible, never
          hidden behind an assumption that it got it right. */}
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
            <label htmlFor="zone" className="block font-semibold">
              {labels.overrideHint}
            </label>
            <select
              id="zone"
              value={zoneId}
              onChange={(event) => setZoneId(event.target.value)}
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
                name="helpType"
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

      <div>
        <label htmlFor="note" className="block font-semibold">
          {labels.noteLabel}
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={labels.notePlaceholder}
          rows={3}
          className="mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base sm:max-w-lg"
        />
      </div>

      <Button type="submit" size="large" className="w-full sm:w-auto">
        {labels.submit}
      </Button>
    </form>
  );
}
