'use client';

import * as React from 'react';

/**
 * ARIA live region used to announce request status changes to screen-reader
 * users ("Accepted by Budi", "Guard has arrived"). Later tasks drive this from
 * the SSE stream; Task 1 only establishes the primitive.
 *
 * `polite` for routine updates, `assertive` reserved for SOS and emergencies
 * so it is not overused.
 */
export interface LiveRegionProps {
  message: string;
  urgency?: 'polite' | 'assertive';
  /** Visually hidden by default; status is shown visually elsewhere. */
  visible?: boolean;
}

export function LiveRegion({ message, urgency = 'polite', visible = false }: LiveRegionProps) {
  return (
    <div
      role="status"
      aria-live={urgency}
      aria-atomic="true"
      className={visible ? 'text-blue-900' : 'sr-only'}
    >
      {message}
    </div>
  );
}

/**
 * Hook for queueing announcements. Re-announces identical consecutive messages
 * by appending a zero-width space, which screen readers treat as a change.
 */
export function useAnnouncer() {
  const [message, setMessage] = React.useState('');

  const announce = React.useCallback((next: string) => {
    setMessage((current) => (current === next ? `${next}\u200B` : next));
  }, []);

  return { message, announce };
}
