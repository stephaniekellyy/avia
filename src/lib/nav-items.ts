import type { Role } from './users';

export type NavKey =
  | 'home'
  | 'help'
  | 'sos'
  | 'requests'
  | 'map'
  | 'navigation'
  | 'facilities'
  | 'report'
  | 'profile'
  | 'guard'
  | 'admin'
  | 'adminZones'
  | 'designSystem';

export const navHref: Record<NavKey, string> = {
  home: '/',
  help: '/help',
  sos: '/sos',
  requests: '/requests',
  map: '/map',
  navigation: '/navigation',
  facilities: '/facilities',
  report: '/report',
  profile: '/profile',
  guard: '/guard',
  admin: '/admin',
  adminZones: '/admin/zones',
  designSystem: '/design-system',
};

/**
 * Which navigation entries each role sees. This is presentation-level
 * scoping for the demo, not access control: the routes themselves are not
 * gated, which the plan defers to a real auth implementation.
 */
const byRole: Record<Role, NavKey[]> = {
  user: ['home', 'help', 'sos', 'requests', 'map', 'navigation', 'facilities', 'report', 'profile'],
  guard: ['home', 'guard', 'map', 'facilities', 'report'],
  control_room: ['home', 'guard', 'admin', 'map', 'facilities'],
  admin: ['home', 'admin', 'adminZones', 'map', 'facilities', 'report', 'designSystem'],
  maintenance: ['home', 'report', 'map', 'facilities'],
  disability_services: ['home', 'admin', 'profile', 'map', 'facilities'],
};

export function navKeysFor(role: Role | null): NavKey[] {
  if (!role) return ['home', 'map', 'designSystem'];
  return byRole[role];
}
