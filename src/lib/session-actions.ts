'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE } from './session';
import { findUser } from './users';

export async function signIn(formData: FormData) {
  const userId = String(formData.get('userId') ?? '');
  const locale = String(formData.get('locale') ?? 'id');

  if (!findUser(userId)) {
    redirect(`/${locale}/login`);
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(`/${locale}`);
}

export async function signOut(formData: FormData) {
  const locale = String(formData.get('locale') ?? 'id');
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect(`/${locale}/login`);
}
