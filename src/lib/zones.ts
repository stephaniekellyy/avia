import zoneData from '../../data/zones.json';
import pointData from '../../data/points.json';
import apData from '../../data/ap-map.json';

/**
 * JSON-backed zone, QR-point and AP registry.
 *
 * As with the user store, every read goes through this module so the JSON can
 * be swapped for a database without touching callers.
 */
export type ZoneType =
  | 'classroom'
  | 'lab'
  | 'office'
  | 'corridor'
  | 'lift_lobby'
  | 'stairs'
  | 'toilet'
  | 'parking'
  | 'clinic'
  | 'support'
  | 'guard_post'
  | 'assembly_point'
  | 'outdoor';

export interface Floor {
  id: string;
  level: number;
  nameId: string;
  nameEn: string;
}

export interface Zone {
  id: string;
  floor: string;
  code: string;
  nameId: string;
  nameEn: string;
  type: ZoneType;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LocationPoint {
  token: string;
  zoneId: string;
  kind: 'qr' | 'nfc' | 'both';
  labelId: string;
  labelEn: string;
}

export interface ApEntry {
  identifier: string;
  identifierType: 'ap_name' | 'bssid' | 'subnet_cidr' | 'radius_nas_id';
  zoneId: string;
  confidence: number;
}

export const building = zoneData.building;
export const floors = zoneData.floors as Floor[];
const zones = zoneData.zones as Zone[];
const points = pointData.points as LocationPoint[];
const apEntries = apData.entries as ApEntry[];

export function listZones(): Zone[] {
  return zones;
}

export function zonesOnFloor(floorId: string): Zone[] {
  return zones.filter((zone) => zone.floor === floorId);
}

export function findZone(id: string | undefined): Zone | null {
  if (!id) return null;
  return zones.find((zone) => zone.id === id) ?? null;
}

export function findFloor(id: string): Floor | null {
  return floors.find((floor) => floor.id === id) ?? null;
}

export function zoneName(zone: Zone, locale: string): string {
  return locale === 'en' ? zone.nameEn : zone.nameId;
}

export function floorName(floor: Floor, locale: string): string {
  return locale === 'en' ? floor.nameEn : floor.nameId;
}

/** Full human-readable location, e.g. "Lantai 3 - Lobi Lift Barat". */
export function zoneFullName(zone: Zone, locale: string): string {
  const floor = findFloor(zone.floor);
  const prefix = floor ? floorName(floor, locale) : zone.floor;
  return `${prefix} - ${zoneName(zone, locale)}`;
}

export function listPoints(): LocationPoint[] {
  return points;
}

export function findPoint(token: string | undefined): LocationPoint | null {
  if (!token) return null;
  return points.find((point) => point.token === token) ?? null;
}

export function pointsInZone(zoneId: string): LocationPoint[] {
  return points.filter((point) => point.zoneId === zoneId);
}

export function pointLabel(point: LocationPoint, locale: string): string {
  return locale === 'en' ? point.labelEn : point.labelId;
}

export function listApEntries(): ApEntry[] {
  return apEntries;
}

export function findApEntry(identifier: string | undefined): ApEntry | null {
  if (!identifier) return null;
  return apEntries.find((entry) => entry.identifier === identifier) ?? null;
}
