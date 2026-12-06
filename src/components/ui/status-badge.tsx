import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Status pill in the preview's style. Status is never conveyed by colour
 * alone (WCAG 1.4.1): every pill carries an icon and a text label.
 */
export type StatusTone = 'info' | 'progress' | 'success' | 'warning' | 'danger';

const toneClasses: Record<StatusTone, string> = {
  info: 'bg-blue-100 text-blue-800',
  progress: 'bg-blue-700 text-white',
  success: 'bg-[#DCFCE7] text-[#166534]',
  warning: 'bg-[#FEF3C7] text-[#92400E]',
  danger: 'bg-[#FEE2E2] text-[#991B1B]',
};

const toneIcon: Record<StatusTone, React.ReactNode> = {
  info: <circle cx="8" cy="8" r="5" />,
  progress: <path d="M8 3v5l3 2" />,
  success: <path d="M3 8.5l3.5 3.5L13 5" />,
  warning: <path d="M8 3v6m0 3h.01" />,
  danger: <path d="M8 3v6m0 3h.01" />,
};

export function StatusBadge({
  tone,
  label,
  className,
}: {
  tone: StatusTone;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold',
        toneClasses[tone],
        className,
      )}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        className="size-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {toneIcon[tone]}
      </svg>
      {label}
    </span>
  );
}
