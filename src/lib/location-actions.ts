'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LOCATION_COOKIE, SIM_AP_COOKIE } from './location';
import { findApEntry, findPoint } from './zones';

/** Records a scanned QR / NFC plate as the current location. */
export async function recordScan(formData: FormData) {
  const token = String(formData.get('token') ?? '');
  const locale = String(formData.get('locale') ?? 'id');

  if (!findPoint(token)) redirect(`/${locale}`);

  const store = await cookies();
  // A scan is a point-in-time fact, so it is deliberately short-lived: ten
  // minutes, after which the person has probably moved on.
  store.set(LOCATION_COOKIE, token, { path: '/', maxAge: 600, sameSite: 'lax' });
  // A fresh scan supersedes any simulated Wi-Fi fix.
  store.delete(SIM_AP_COOKIE);

  redirect(`/${locale}/help`);
}

/** Sets or clears the simulated access-point association. */
export async function setSimulatedAp(formData: FormData) {
  const identifier = String(formData.get('identifier') ?? '');
  const locale = String(formData.get('locale') ?? 'id');
  const store = await cookies();

  if (!identifier) {
    store.delete(SIM_AP_COOKIE);
  } else if (findApEntry(identifier)) {
    store.set(SIM_AP_COOKIE, identifier, { path: '/', maxAge: 3600, sameSite: 'lax' });
    // The simulator is for demonstrating Wi-Fi positioning, so drop any
    // stronger QR fix that would otherwise win the tiered resolver.
    store.delete(LOCATION_COOKIE);
  }

  redirect(`/${locale}/map`);
}

export async function clearLocation(formData: FormData) {
  const locale = String(formData.get('locale') ?? 'id');
  const store = await cookies();
  store.delete(LOCATION_COOKIE);
  store.delete(SIM_AP_COOKIE);
  redirect(`/${locale}/map`);
}
