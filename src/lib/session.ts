import { cookies } from 'next/headers';
import { findUser, type User } from './users';

export const SESSION_COOKIE = 'avia_session';

/**
 * Demo session: the signed-in user id in a plain cookie.
 *
 * Deliberately not a real auth system. There are no passwords and the cookie
 * is not signed, because this build stores nothing sensitive and the login
 * screen openly lists every persona. A real deployment would need signed
 * sessions, credentials and the consent/audit records from the plan.
 */
export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  return findUser(store.get(SESSION_COOKIE)?.value);
}
