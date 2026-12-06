import type { HelpType } from './requests';

/**
 * Sample requests behind the dashboard's "add sample data" button.
 *
 * Kept in a plain module, not in the server action, so a unit test can assert
 * that every zoneId still exists. A stale id here is not a crash: the guard
 * silently sees "location not confirmed" on a request that claims 95%
 * confidence, which is worse than a crash because it looks plausible.
 */
export interface DemoRequestSample {
  type: HelpType;
  zoneId: string;
  name: string;
  note: string;
}

export const demoRequestSamples: DemoRequestSample[] = [
  { type: 'wheelchair', zoneId: 'l3-lift-barat', name: 'Dina Pratiwi', note: 'Menunggu di depan lift' },
  { type: 'stairs', zoneId: 'l1-tangga-barat', name: 'Fajar Nugroho', note: '' },
  { type: 'escort', zoneId: 'ld-pos-barat', name: 'Rizky Hidayat', note: 'Menuju ruang L1A' },
  { type: 'medical', zoneId: 'ld-kantin', name: 'Intan Permata', note: 'Pusing, butuh ke poliklinik' },
  { type: 'wheelchair', zoneId: 'l2c', name: 'Yoga Saputra', note: '' },
  { type: 'escort', zoneId: 'l1c', name: 'Maya Sari', note: 'Setelah kelas di L1C' },
];
