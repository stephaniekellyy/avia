import type { Role } from './users';

export type NavKey =
  | 'home'
  | 'help'
  | 'sos'
  | 'navigation'
  | 'facilities'
  | 'report'
  | 'profile'
  | 'guard'
  | 'admin'
  | 'designSystem';

export const navHref: Record<NavKey, string> = {
  home: '/',
  help: '/help',
  sos: '/sos',
  navigation: '/navigation',
  facilities: '/facilities',
  report: '/report',
  profile: '/profile',
  guard: '/guard',
  admin: '/admin',
  designSystem: '/design-system',
};

/**
 * Which navigation entries each role sees. This is presentation-level
 * scoping for the demo, not access control: the routes themselves are not
 * gated, which the plan defers to a real auth implementation.
 */
const byRole: Record<Role, NavKey[]> = {
  user: ['home', 'help', 'sos', 'navigation', 'facilities', 'report', 'profile'],
  guard: ['home', 'guard', 'facilities', 'report'],
  control_room: ['home', 'guard', 'admin', 'facilities'],
  admin: ['home', 'admin', 'facilities', 'report', 'designSystem'],
  maintenance: ['home', 'report', 'facilities'],
  disability_services: ['home', 'admin', 'profile', 'facilities'],
};

export function navKeysFor(role: Role | null): NavKey[] {
  if (!role) return ['home', 'designSystem'];
  return byRole[role];
}
