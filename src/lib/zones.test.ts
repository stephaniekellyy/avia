import { describe, expect, it } from 'vitest';
import {
  PLAN_HEIGHT,
  PLAN_WIDTH,
  apForZone,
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
import { demoRequestSamples } from './demo-seed';
import { helpTypes } from './requests';

/**
 * Referential integrity of the JSON registry. Without a database there are no
 * foreign keys, so these assertions take their place.
 */
describe('zone registry', () => {
  it('covers all four floors of the building', () => {
    expect(floors.map((floor) => floor.id)).toEqual(['ld', 'l1', 'l2', 'l3']);
    for (const floor of floors) expect(zonesOnFloor(floor.id).length).toBeGreaterThan(20);
  });

  it('gives every zone a unique id, and a unique code within its floor', () => {
    const ids = listZones().map((zone) => zone.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const floor of floors) {
      const codes = zonesOnFloor(floor.id).map((zone) => zone.code);
      expect(new Set(codes).size, floor.id).toBe(codes.length);
    }
  });

  it('keeps every zone inside the blueprint coordinate space', () => {
    for (const zone of listZones()) {
      expect(zone.x, zone.id).toBeGreaterThanOrEqual(0);
      expect(zone.y, zone.id).toBeGreaterThanOrEqual(0);
      expect(zone.x + zone.w, zone.id).toBeLessThanOrEqual(PLAN_WIDTH);
      expect(zone.y + zone.h, zone.id).toBeLessThanOrEqual(PLAN_HEIGHT);
    }
  });

  it('names both languages for every zone', () => {
    for (const zone of listZones()) {
      expect(zone.nameId.length, zone.id).toBeGreaterThan(0);
      expect(zone.nameEn.length, zone.id).toBeGreaterThan(0);
    }
  });

  it('uses the blueprint classroom names: L?A-L?F and K?A-K?F on floors 1 to 3', () => {
    for (const level of [1, 2, 3]) {
      const codes = new Set(zonesOnFloor(`l${level}`).map((zone) => zone.code));
      for (const letter of 'ABCDEF') {
        expect(codes.has(`L${level}${letter}`), `L${level}${letter}`).toBe(true);
        expect(codes.has(`K${level}${letter}`), `K${level}${letter}`).toBe(true);
      }
    }
    expect(findZone('m1b')?.code).toBe('M1B');
    expect(findZone('ld-gal')?.code).toBe('GAL');
  });

  it('has the lifts, assembly points, clinic and toilets the safety flows need', () => {
    const types = new Set(listZones().map((zone) => zone.type));
    for (const type of ['lift_lobby', 'assembly_point', 'clinic', 'toilet']) {
      expect(types.has(type as never), type).toBe(true);
    }
  });
});

describe('QR / NFC points', () => {
  it('has a unique token per plate and resolves each to a zone', () => {
    const tokens = listPoints().map((point) => point.token);
    expect(new Set(tokens).size).toBe(tokens.length);
    for (const point of listPoints()) expect(findZone(point.zoneId), point.token).not.toBeNull();
  });

  it('looks up a plate by token and rejects an unknown one', () => {
    expect(findPoint('qr-l3-lift-barat')?.zoneId).toBe('l3-lift-barat');
    expect(findPoint('qr-does-not-exist')).toBeNull();
    expect(findPoint(undefined)).toBeNull();
  });

  it('places a plate at both assembly points', () => {
    const zoneIds = listPoints().map((point) => point.zoneId);
    expect(zoneIds).toContain('ld-titik-kumpul-barat');
    expect(zoneIds).toContain('ld-titik-kumpul-timur');
  });
});

describe('simulated access point map', () => {
  it('resolves every entry to an existing zone, with unique identifiers', () => {
    const identifiers = listApEntries().map((entry) => entry.identifier);
    expect(new Set(identifiers).size).toBe(identifiers.length);
    for (const entry of listApEntries()) {
      expect(findZone(entry.zoneId), entry.identifier).not.toBeNull();
      expect(entry.confidence).toBeGreaterThan(0);
      expect(entry.confidence).toBeLessThanOrEqual(1);
    }
  });

  it('names each room AP after the room, like the attendance Wi-Fi', () => {
    expect(findApEntry('BINUS-L1C')?.zoneId).toBe('l1c');
    expect(apForZone('m1b')?.identifier).toBe('BINUS-M1B');
  });

  it('rates a room AP above a shared-area AP', () => {
    expect(findApEntry('BINUS-L1C')!.confidence).toBeGreaterThan(
      findApEntry('BINUS-KANTIN')!.confidence,
    );
  });
});

describe('demo seed data', () => {
  it('references zones that exist, and help types that exist', () => {
    for (const sample of demoRequestSamples) {
      expect(findZone(sample.zoneId), sample.zoneId).not.toBeNull();
      expect(helpTypes).toContain(sample.type);
    }
  });
});

describe('location naming', () => {
  it('prefixes the floor so a guard knows where to go', () => {
    const zone = findZone('l3-lift-barat')!;
    expect(zoneFullName(zone, 'id')).toBe('Lantai 3 - Lift Barat');
    expect(zoneFullName(zone, 'en')).toBe('Floor 3 - West Lift');
    expect(zoneFullName(findZone('l1c')!, 'id')).toBe('Lantai 1 - Ruang L1C');
  });
});
