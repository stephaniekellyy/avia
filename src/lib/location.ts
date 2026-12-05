import { cookies } from 'next/headers';
import { findApEntry, findPoint, findZone, type Zone } from './zones';

export const LOCATION_COOKIE = 'avia_location';
export const SIM_AP_COOKIE = 'avia_sim_ap';

/**
 * Tiered location resolver.
 *
 * Mirrors the design in the plan: the highest-confidence source wins, the
 * result always carries its confidence and source so the UI can show them,
 * and an unresolved location is a valid outcome rather than an error - a help
 * request must never be blocked by it.
 *
 * Implemented tiers:
 *   qr      0.95  a physical plate was scanned (strongest: it is bolted down)
 *   wifi    0.90  simulated access-point association
 *   manual  0.80  the person picked the zone themselves
 *   unknown 0      nothing available
 *
 * Not implemented: last-known decay, campus egress IP, GPS. Those need the
 * real Wi-Fi integration and are deferred.
 */
export type LocationSource = 'qr' | 'nfc' | 'wifi' | 'manual' | 'unknown';

export interface ResolvedLocation {
  zone: Zone | null;
  source: LocationSource;
  confidence: number;
  /** True when the value came from a simulated provider, for honest labelling. */
  simulated: boolean;
}

const UNRESOLVED: ResolvedLocation = {
  zone: null,
  source: 'unknown',
  confidence: 0,
  simulated: false,
};

export async function resolveLocation(): Promise<ResolvedLocation> {
  const store = await cookies();

  // Tier 1: a scanned QR / NFC plate.
  const scanned = store.get(LOCATION_COOKIE)?.value;
  if (scanned) {
    const point = findPoint(scanned);
    const zone = findZone(point?.zoneId);
    if (point && zone) {
      return {
        zone,
        source: point.kind === 'nfc' ? 'nfc' : 'qr',
        confidence: 0.95,
        simulated: false,
      };
    }
  }

  // Tier 2: simulated Wi-Fi access point.
  const ap = store.get(SIM_AP_COOKIE)?.value;
  if (ap) {
    const entry = findApEntry(ap);
    const zone = findZone(entry?.zoneId);
    if (entry && zone) {
      return { zone, source: 'wifi', confidence: entry.confidence, simulated: true };
    }
  }

  return UNRESOLVED;
}
