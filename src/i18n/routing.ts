import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const locales = ['id', 'en'] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  // Indonesian is the primary audience language for the BINUS Syahdan building.
  defaultLocale: 'id',
});

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
