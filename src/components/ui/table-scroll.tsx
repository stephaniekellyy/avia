import * as React from 'react';

/**
 * Horizontally scrollable wrapper for wide tables.
 *
 * A scrollable area has to be reachable by keyboard, otherwise someone who
 * cannot use a pointer can never scroll it (axe: scrollable-region-focusable,
 * WCAG 2.1.1). Hence the explicit tabIndex and the labelled region, which
 * also lets screen-reader users find and scroll it.
 */
export function TableScroll({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto rounded-card border border-border"
    >
      {children}
    </div>
  );
}
