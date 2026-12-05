/**
 * Minimal class-name joiner. Deliberately dependency-free: the richer
 * clsx/tailwind-merge combination arrives with the shadcn/ui component set.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
