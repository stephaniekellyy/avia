import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * The blue-50 surface measures only ~1.1:1 against white, so it can never be
 * the sole indicator of a boundary. Every card therefore also carries a
 * border that meets the 3:1 non-text contrast requirement.
 */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-card border border-border bg-blue-50 p-4 sm:p-6', className)}
      {...props}
    />
  );
}

export function CardTitle({
  as: Tag = 'h2',
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { as?: 'h1' | 'h2' | 'h3' }) {
  return <Tag className={cn('text-xl font-semibold', className)} {...props} />;
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-2 space-y-2', className)} {...props} />;
}
