import data from '../../data/users.json';

/**
 * JSON-backed user store.
 *
 * Read via a static import, which works identically in local development and
 * on Vercel's read-only filesystem. Reads go through these helpers rather than
 * touching the JSON directly, so swapping in a database later means rewriting
 * this one file.
 */
export const roles = [
  'user',
  'guard',
  'control_room',
  'admin',
  'maintenance',
  'disability_services',
] as const;

export type Role = (typeof roles)[number];

export interface User {
  id: string;
  name: string;
  initials: string;
  role: Role;
  titleId: string;
  titleEn: string;
  phone: string;
  needs: string[];
  post?: string;
  /** Set for temporary assistance profiles so they can expire. */
  validUntil?: string;
}

const allUsers = data.users as User[];

export function listUsers(): User[] {
  return allUsers;
}

export function findUser(id: string | undefined): User | null {
  if (!id) return null;
  return allUsers.find((user) => user.id === id) ?? null;
}

export function usersByRole(): Array<{ role: Role; users: User[] }> {
  return roles
    .map((role) => ({ role, users: allUsers.filter((user) => user.role === role) }))
    .filter((group) => group.users.length > 0);
}

export function localisedTitle(user: User, locale: string): string {
  return locale === 'en' ? user.titleEn : user.titleId;
}

/**
 * A temporary profile stops applying once its expiry passes, so an injured
 * student is not treated as permanently disabled.
 */
export function activeNeeds(user: User, now = new Date()): string[] {
  if (user.validUntil && new Date(user.validUntil) < now) return [];
  return user.needs;
}

export function isProfileExpired(user: User, now = new Date()): boolean {
  return !!user.validUntil && new Date(user.validUntil) < now;
}
