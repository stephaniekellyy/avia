import * as React from 'react';

/**
 * Horizontally scrollable wrapper for wide tables. Focusable and labelled so
 * keyboard users can scroll it (axe: scrollable-region-focusable, WCAG 2.1.1).
 */
export function TableScroll({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto rounded-2xl border border-line bg-white"
    >
      {children}
    </div>
  );
}
