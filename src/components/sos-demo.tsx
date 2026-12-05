'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

/**
 * SOS, demo version.
 *
 * Press and hold for 1.5 seconds, which prevents pocket triggers without
 * adding a confirmation screen. Works with a pointer, with Enter/Space, and
 * announces its state, so it is operable without sight. The real fanout to
 * guards and the emergency contact arrives in Task 9.
 */
const HOLD_MS = 1500;

export function SosDemo({
  labels,
}: {
  labels: {
    hold: string;
    holding: string;
    triggered: string;
    triggeredBody: string;
    cancel: string;
    cancelled: string;
    notified: string;
    recipients: string[];
  };
}) {
  const [progress, setProgress] = React.useState(0);
  const [state, setState] = React.useState<'idle' | 'triggered' | 'cancelled'>('idle');
  const timer = React.useRef<number | null>(null);

  const stop = React.useCallback(() => {
    if (timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    setProgress(0);
  }, []);

  const start = React.useCallback(() => {
    if (state === 'triggered' || timer.current !== null) return;

    const startedAt = Date.now();
    timer.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= HOLD_MS) {
        stop();
        setState('triggered');
      } else {
        setProgress(Math.round((elapsed / HOLD_MS) * 100));
      }
    }, 50);
  }, [state, stop]);

  React.useEffect(() => stop, [stop]);

  if (state === 'triggered') {
    return (
      <Card>
        <CardTitle>{labels.triggered}</CardTitle>
        <CardBody>
          <div role="alert">
            <StatusBadge tone="danger" label={labels.triggered} />
          </div>
          <p className="mt-3 text-base">{labels.triggeredBody}</p>

          <p className="mt-4 font-semibold">{labels.notified}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {labels.recipients.map((recipient) => (
              <li key={recipient}>{recipient}</li>
            ))}
          </ul>

          <Button className="mt-4" variant="secondary" onClick={() => setState('cancelled')}>
            {labels.cancel}
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            start();
          }
        }}
        onKeyUp={stop}
        onBlur={stop}
        aria-describedby="sos-hint"
        className="relative flex min-h-[12rem] w-full items-center justify-center overflow-hidden rounded-card bg-danger text-2xl font-bold text-white"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 bg-white/30"
          style={{ height: `${progress}%` }}
        />
        <span className="relative">{progress > 0 ? labels.holding : labels.hold}</span>
      </button>

      <p id="sos-hint" className="text-sm">
        {labels.hold}
      </p>

      <div role="status" aria-live="polite" className="sr-only">
        {progress > 0 ? labels.holding : ''}
        {state === 'cancelled' ? labels.cancelled : ''}
      </div>

      {state === 'cancelled' && <StatusBadge tone="info" label={labels.cancelled} />}
    </div>
  );
}
