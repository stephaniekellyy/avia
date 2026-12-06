/**
 * Facility status, shared by the facility page, the home alert, the map and
 * the dashboard. Static demo data; admin updates and damage reports would
 * write here in a real deployment.
 */
export type FacilityStatus = 'operational' | 'degraded' | 'outOfService';

export interface Facility {
  id: string;
  kind: 'lift' | 'ramp' | 'toilet' | 'door';
  nameId: string;
  nameEn: string;
  whereId: string;
  whereEn: string;
  status: FacilityStatus;
  /** Map zones that are unusable while this facility is out of service. */
  zoneIds: string[];
}

export const facilities: Facility[] = [
  { id: 'lift-barat', kind: 'lift', nameId: 'Lift Barat', nameEn: 'West Lift', whereId: 'Lantai 1 - 3', whereEn: 'Floors 1 - 3', status: 'operational', zoneIds: ['l1-lift-barat', 'l2-lift-barat', 'l3-lift-barat'] },
  { id: 'lift-timur', kind: 'lift', nameId: 'Lift Timur (Blok J)', nameEn: 'East Lift (J Block)', whereId: 'Lantai 1 - 3', whereEn: 'Floors 1 - 3', status: 'outOfService', zoneIds: ['l1-lift-timur', 'l2-lift-timur', 'l3-lift-timur'] },
  { id: 'lift-r', kind: 'lift', nameId: 'Lift Gedung R', nameEn: 'Building R Lift', whereId: 'Lantai 1 - 2', whereEn: 'Floors 1 - 2', status: 'operational', zoneIds: ['l1-lift-r', 'l2-lift-r'] },
  { id: 'ramp-l1', kind: 'ramp', nameId: 'Ramp Parkir Motor', nameEn: 'Motorcycle Park Ramp', whereId: 'Lantai Dasar - 1', whereEn: 'Ground - Floor 1', status: 'operational', zoneIds: [] },
  { id: 'ramp-l2', kind: 'ramp', nameId: 'Ramp Parkir Motor', nameEn: 'Motorcycle Park Ramp', whereId: 'Lantai 1 - 2', whereEn: 'Floors 1 - 2', status: 'degraded', zoneIds: [] },
  { id: 'toilet-ld', kind: 'toilet', nameId: 'Toilet Aksesibel', nameEn: 'Accessible Toilet', whereId: 'Lantai Dasar, dekat Poliklinik', whereEn: 'Ground Floor, by the Clinic', status: 'operational', zoneIds: [] },
  { id: 'toilet-l3', kind: 'toilet', nameId: 'Toilet Aksesibel', nameEn: 'Accessible Toilet', whereId: 'Lantai 3, dekat Hall Kecil', whereEn: 'Floor 3, by the Small Hall', status: 'outOfService', zoneIds: ['l3-toilet'] },
  { id: 'door-gate', kind: 'door', nameId: 'Pintu Otomatis Gerbang Barat', nameEn: 'West Gate Automatic Door', whereId: 'Lantai Dasar', whereEn: 'Ground Floor', status: 'operational', zoneIds: [] },
];

export function blockedZoneIds(): string[] {
  return facilities.filter((facility) => facility.status === 'outOfService').flatMap((facility) => facility.zoneIds);
}
