'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createRequest, transitionRequest, type HelpType, type RequestStatus } from './requests';
import { resolveLocation } from './location';
import { getCurrentUser } from './session';
import { findZone, zoneFullName } from './zones';
import { helpTypes, requestStatuses } from './requests';

function refresh() {
  revalidatePath('/[locale]/guard', 'page');
  revalidatePath('/[locale]/admin', 'page');
  revalidatePath('/[locale]/requests', 'page');
}

export async function submitRequest(formData: FormData) {
  const locale = String(formData.get('locale') ?? 'id');
  const type = String(formData.get('type') ?? 'other') as HelpType;
  const note = String(formData.get('note') ?? '').slice(0, 500);
  const zoneId = String(formData.get('zoneId') ?? '') || null;
  const anonymousName = String(formData.get('name') ?? '').slice(0, 80);

  if (!helpTypes.includes(type)) redirect(`/${locale}/help`);

  const user = await getCurrentUser();
  const resolved = await resolveLocation();

  // The submitted zone wins over the resolver: the person on the spot knows
  // better than a derived fix, and they were shown both.
  const chosenZone = findZone(zoneId ?? undefined);
  const effectiveZone = chosenZone ?? resolved.zone;
  const overridden = !!chosenZone && chosenZone.id !== resolved.zone?.id;

  const request = await createRequest({
    type,
    note,
    requester: user,
    requesterName: user?.name || anonymousName || 'Tanpa nama / Anonymous',
    zoneId: effectiveZone?.id ?? null,
    locationSource: overridden ? 'manual' : resolved.source,
    locationConfidence: overridden ? 0.8 : resolved.confidence,
  });

  refresh();
  redirect(`/${locale}/requests/${request.id}`);
}

export async function advanceRequest(formData: FormData) {
  const locale = String(formData.get('locale') ?? 'id');
  const id = String(formData.get('id') ?? '');
  const to = String(formData.get('to') ?? '') as RequestStatus;
  const back = String(formData.get('back') ?? '');

  if (!requestStatuses.includes(to)) redirect(`/${locale}/guard`);

  const user = await getCurrentUser();
  await transitionRequest(id, to, user?.role === 'guard' ? user.id : null);

  refresh();
  redirect(back || `/${locale}/guard`);
}

/** Convenience for the admin seeding button, so a demo has data to show. */
export async function seedDemoRequests(formData: FormData) {
  const locale = String(formData.get('locale') ?? 'id');

  const samples: Array<{ type: HelpType; zoneId: string; name: string; note: string }> = [
    { type: 'wheelchair', zoneId: 'l3-lift-west', name: 'Dina Pratiwi', note: 'Menunggu di depan lift' },
    { type: 'stairs', zoneId: 'l1-tangga-barat', name: 'Fajar Nugroho', note: '' },
    { type: 'escort', zoneId: 'ld-gardu-barat', name: 'Rizky Hidayat', note: 'Menuju ruang L1A' },
    { type: 'medical', zoneId: 'ld-kantin', name: 'Intan Permata', note: 'Pusing, butuh ke poliklinik' },
    { type: 'wheelchair', zoneId: 'l2-lift-west', name: 'Yoga Saputra', note: '' },
  ];

  for (const sample of samples) {
    const zone = findZone(sample.zoneId);
    await createRequest({
      type: sample.type,
      note: sample.note,
      requester: null,
      requesterName: sample.name,
      zoneId: zone?.id ?? null,
      locationSource: 'qr',
      locationConfidence: 0.95,
    });
  }

  refresh();
  redirect(`/${locale}/admin`);
}

export async function clearRequests(formData: FormData) {
  const locale = String(formData.get('locale') ?? 'id');
  const { saveCollection } = await import('./store');
  await saveCollection([]);
  refresh();
  redirect(`/${locale}/admin`);
}

/** Exposed for the status page so it can show the location in one string. */
export async function describeZone(zoneId: string | null, locale: string): Promise<string | null> {
  const zone = findZone(zoneId ?? undefined);
  return zone ? zoneFullName(zone, locale) : null;
}
