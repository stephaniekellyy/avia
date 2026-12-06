import { Icon } from './icons';
import { cn } from '@/lib/cn';

/**
 * Avia logo: the "helping hand" mark from the approved preview, in a blue-600
 * rounded square. Decorative; the adjacent wordmark carries the name.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-600 text-white',
        className,
      )}
    >
      <Icon name="hand" className="size-5" />
    </span>
  );
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className={cn('text-lg font-extrabold', dark ? 'text-white' : 'text-blue-950')}>
        Avia
      </span>
    </span>
  );
}
