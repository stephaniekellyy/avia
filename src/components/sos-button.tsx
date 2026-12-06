'use client';

import * as React from 'react';

/**
 * Press-and-hold SOS.
 *
 * Holding for 1.5 seconds prevents pocket triggers without adding a
 * confirmation screen, which would cost a second interaction in an
 * emergency. Operable by pointer and by Enter/Space, with progress announced,
 * so it works without sight.
 *
 * On completion it submits a real request of type `sos`, which the store
 * persists and the guard queue shows above everything else.
 */
const HOLD_MS = 1500;

export function SosButton({
  action,
  locale,
  zoneId,
  labels,
}: {
  action: (formData: FormData) => void;
  locale: string;
  zoneId: string | null;
  labels: { hold: string; holding: string; sending: string };
}) {
  const [progress, setProgress] = React.useState(0);
  const [sending, setSending] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const timer = React.useRef<number | null>(null);

  const stop = React.useCallback(() => {
    if (timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    setProgress(0);
  }, []);

  const start = React.useCallback(() => {
    if (sending || timer.current !== null) return;

    const startedAt = Date.now();
    timer.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= HOLD_MS) {
        stop();
        setSending(true);
        // Vibrate where supported: an eyes-free confirmation that the hold
        // registered, alongside the announced status text.
        navigator.vibrate?.([200, 80, 200]);
        formRef.current?.requestSubmit();
      } else {
        setProgress(Math.round((elapsed / HOLD_MS) * 100));
      }
    }, 50);
  }, [sending, stop]);

  React.useEffect(() => stop, [stop]);

  return (
    <form ref={formRef} action={action}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="type" value="sos" />
      <input type="hidden" name="zoneId" value={zoneId ?? ''} />
      <input type="hidden" name="note" value="" />

      {/*
        data-testid, not a fixed aria-label: the visible text deliberately
        changes while holding, and pinning an accessible name that no longer
        matches it would break WCAG 2.5.3 (Label in Name).
      */}
      <button
        data-testid="sos-button"
        type="button"
        disabled={sending}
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
        className="relative mx-auto flex size-44 items-center justify-center overflow-hidden rounded-full bg-white text-danger-700 ring-[16px] ring-white/20 disabled:opacity-80"
      >
        {/* The fill rises as the hold progresses: a visual countdown that
            does not rely on reading text. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 bg-danger/20"
          style={{ height: `${progress}%` }}
        />
        <span className="relative flex flex-col items-center px-4 text-center">
          <span className="text-4xl font-black tracking-wide">SOS</span>
          <span className="mt-1 text-xs font-bold leading-tight">
            {sending ? labels.sending : progress > 0 ? labels.holding : labels.hold}
          </span>
        </span>
      </button>

      {/* Progress is announced rather than only drawn, so a blind user knows
          the hold is registering. */}
      <div role="status" aria-live="assertive" className="sr-only">
        {sending ? labels.sending : progress > 0 ? labels.holding : ''}
      </div>
    </form>
  );
}
