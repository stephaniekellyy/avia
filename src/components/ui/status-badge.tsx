import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Status is never conveyed by colour alone (WCAG 1.4.1): every badge renders
 * an icon AND a text label alongside its colour. The icons are inline SVG
 * marked aria-hidden, because the adjacent text already carries the meaning.
 */
export type StatusTone = 'info' | 'progress' | 'success' | 'warning' | 'danger';

const toneClasses: Record<StatusTone, string> = {
  info: 'bg-blue-50 text-blue-900 border-border',
  progress: 'bg-blue-700 text-white border-blue-700',
  success: 'bg-success text-white border-success',
  warning: 'bg-warning text-white border-warning',
  danger: 'bg-danger text-white border-danger',
};

const toneIcon: Record<StatusTone, React.ReactNode> = {
  info: <circle cx="8" cy="8" r="6" />,
  progress: <path d="M8 2v6l4 2" />,
  success: <path d="M3 8.5l3.5 3.5L13 5" />,
  warning: <path d="M8 3v6m0 3h.01" />,
  danger: <path d="M8 3v6m0 3h.01" />,
};

export interface StatusBadgeProps {
  tone: StatusTone;
  /** Human-readable label. Required: colour alone must never carry meaning. */
  label: string;
  className?: string;
}

export function StatusBadge({ tone, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium',
        toneClasses[tone],
        className,
      )}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        className="size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {toneIcon[tone]}
      </svg>
      {label}
    </span>
  );
}
