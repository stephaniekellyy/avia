import * as React from 'react';
import { cn } from '@/lib/cn';

/** White card with a light hairline border, as in the approved preview. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-2xl border border-line bg-white p-4 sm:p-5', className)}
      {...props}
    />
  );
}

export function CardTitle({
  as: Tag = 'h2',
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { as?: 'h1' | 'h2' | 'h3' }) {
  return <Tag className={cn('text-base font-bold text-blue-950', className)} {...props} />;
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-2 space-y-2', className)} {...props} />;
}
