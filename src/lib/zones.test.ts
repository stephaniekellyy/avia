import { describe, expect, it } from 'vitest';
import {
  findApEntry,
  findPoint,
  findZone,
  floors,
  listApEntries,
  listPoints,
  listZones,
  zoneFullName,
  zonesOnFloor,
} from './zones';

/**
 * Referential integrity of the JSON registry. Without a database there are no
 * foreign keys, so these assertions take their place: a QR plate or access
 * point that references a zone which does not exist would silently resolve to
 * "unknown location" at runtime.
 */
describe('zone registry', () => {
  it('covers all four floors of the building', () => {
    expect(floors.map((floor) => floor.id)).toEqual(['ld', 'l1', 'l2', 'l3']);
    for (const floor of floors) {
      expect(zonesOnFloor(floor.id).length).toBeGreaterThan(0);
    }
  });

  it('gives every zone a unique id and code', () => {
    const ids = listZones().map((zone) => zone.id);
    const codes = listZones().map((zone) => zone.code);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('places every zone on a known floor', () => {
    const floorIds = new Set(floors.map((floor) => floor.id));
    for (const zone of listZones()) {
      expect(floorIds.has(zone.floor)).toBe(true);
    }
  });

  it('keeps every zone inside the floor-plan viewport', () => {
    for (const zone of listZones()) {
      expect(zone.x).toBeGreaterThanOrEqual(0);
      expect(zone.y).toBeGreaterThanOrEqual(0);
      expect(zone.x + zone.w).toBeLessThanOrEqual(100);
      expect(zone.y + zone.h).toBeLessThanOrEqual(90);
    }
  });

  it('names both languages for every zone', () => {
    for (const zone of listZones()) {
      expect(zone.nameId.length).toBeGreaterThan(0);
      expect(zone.nameEn.length).toBeGreaterThan(0);
    }
  });

  it('includes the lifts, assembly points and clinic the evacuation and medical flows need', () => {
    const types = new Set(listZones().map((zone) => zone.type));
    expect(types.has('lift_lobby')).toBe(true);
    expect(types.has('assembly_point')).toBe(true);
    expect(types.has('clinic')).toBe(true);
    expect(types.has('toilet')).toBe(true);
  });
});

describe('QR / NFC points', () => {
  it('has a unique token per plate', () => {
    const tokens = listPoints().map((point) => point.token);
    expect(new Set(tokens).size).toBe(tokens.length);
  });

  it('resolves every plate to an existing zone', () => {
    for (const point of listPoints()) {
      expect(findZone(point.zoneId), `point ${point.token}`).not.toBeNull();
    }
  });

  it('looks up a plate by token and rejects an unknown one', () => {
    expect(findPoint('qr-l3-lift-barat')?.zoneId).toBe('l3-lift-west');
    expect(findPoint('qr-does-not-exist')).toBeNull();
    expect(findPoint(undefined)).toBeNull();
  });

  it('covers both assembly points, so an evacuation plate exists at each', () => {
    const zoneIds = listPoints().map((point) => point.zoneId);
    expect(zoneIds).toContain('ld-titik-kumpul-barat');
    expect(zoneIds).toContain('ld-titik-kumpul-timur');
  });
});

describe('access point map', () => {
  it('resolves every entry to an existing zone', () => {
    for (const entry of listApEntries()) {
      expect(findZone(entry.zoneId), `ap ${entry.identifier}`).not.toBeNull();
    }
  });

  it('keeps confidence within a sane range', () => {
    for (const entry of listApEntries()) {
      expect(entry.confidence).toBeGreaterThan(0);
      expect(entry.confidence).toBeLessThanOrEqual(1);
    }
  });

  it('rates a named access point above a whole subnet', () => {
    const ap = findApEntry('AP-L3-BARAT-01');
    const subnet = findApEntry('10.21.3.0/24');
    expect(ap?.confidence).toBeGreaterThan(subnet!.confidence);
  });
});

describe('location naming', () => {
  it('prefixes the floor so a guard knows where to go', () => {
    const zone = findZone('l3-lift-west')!;
    expect(zoneFullName(zone, 'id')).toBe('Lantai 3 - Lobi Lift Barat');
    expect(zoneFullName(zone, 'en')).toBe('Floor 3 - West Lift Lobby');
  });
});
