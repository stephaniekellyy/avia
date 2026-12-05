import { loadCollection, mutateCollection } from './store';
import { findZone, type Zone } from './zones';
import { listUsers, type User } from './users';

/**
 * Help request domain logic.
 */
export const helpTypes = ['wheelchair', 'stairs', 'escort', 'medical', 'other', 'sos'] as const;
export type HelpType = (typeof helpTypes)[number];

export const requestStatuses = [
  'sent',
  'accepted',
  'on_the_way',
  'arrived',
  'completed',
  'cancelled',
] as const;
export type RequestStatus = (typeof requestStatuses)[number];

export interface HelpRequest {
  id: string;
  type: HelpType;
  status: RequestStatus;
  note: string;
  /** Null when the requester came in through a QR plate without signing in. */
  requesterId: string | null;
  requesterName: string;
  zoneId: string | null;
  locationSource: string;
  locationConfidence: number;
  assignedGuardId: string | null;
  createdAt: string;
  acceptedAt: string | null;
  arrivedAt: string | null;
  completedAt: string | null;
  isDrill: boolean;
}

/**
 * Legal status transitions. A state machine rather than free assignment, so
 * a stale browser tab cannot push a completed request back to "sent".
 */
const allowedNext: Record<RequestStatus, RequestStatus[]> = {
  sent: ['accepted', 'cancelled'],
  accepted: ['on_the_way', 'cancelled'],
  on_the_way: ['arrived', 'cancelled'],
  arrived: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function canTransition(from: RequestStatus, to: RequestStatus): boolean {
  return allowedNext[from].includes(to);
}

export function isOpen(request: HelpRequest): boolean {
  return request.status !== 'completed' && request.status !== 'cancelled';
}

export async function listRequests(): Promise<HelpRequest[]> {
  const requests = await loadCollection<HelpRequest>();
  // Newest first, and SOS always above ordinary requests.
  return [...requests].sort((a, b) => {
    if (a.type === 'sos' !== (b.type === 'sos')) return a.type === 'sos' ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function findRequest(id: string): Promise<HelpRequest | null> {
  const requests = await loadCollection<HelpRequest>();
  return requests.find((request) => request.id === id) ?? null;
}

export async function requestsForRequester(requesterId: string): Promise<HelpRequest[]> {
  const requests = await listRequests();
  return requests.filter((request) => request.requesterId === requesterId);
}

/**
 * Picks the guard to notify.
 *
 * Same floor first, then anyone on shift, then the least loaded. This is the
 * simple version of the ranking in the plan: zone proximity, availability and
 * open workload. Timed escalation to the next guard is Task 7.
 */
export async function pickGuard(
  zoneId: string | null,
  openRequests: HelpRequest[],
): Promise<User | null> {
  const guards = listUsers().filter((user) => user.role === 'guard');
  if (guards.length === 0) return null;

  const zone = findZone(zoneId ?? undefined);
  const load = (guard: User) =>
    openRequests.filter((request) => request.assignedGuardId === guard.id).length;

  const sameFloor = zone ? guards.filter((guard) => guardFloorMatches(guard, zone)) : [];
  const pool = sameFloor.length > 0 ? sameFloor : guards;

  return [...pool].sort((a, b) => load(a) - load(b))[0] ?? null;
}

/**
 * The guard roster records a post as a floor name ("Lantai 3"), and zones
 * carry a floor id ("l3"), so the two are matched through the floor label.
 */
function guardFloorMatches(guard: User, zone: Zone): boolean {
  if (!guard.post) return false;
  const map: Record<string, string> = {
    'Lantai Dasar': 'ld',
    'Lantai 1': 'l1',
    'Lantai 2': 'l2',
    'Lantai 3': 'l3',
  };
  return map[guard.post] === zone.floor;
}

export async function createRequest(input: {
  type: HelpType;
  note: string;
  requester: User | null;
  requesterName: string;
  zoneId: string | null;
  locationSource: string;
  locationConfidence: number;
}): Promise<HelpRequest> {
  return mutateCollection<HelpRequest, HelpRequest>(async (requests) => {
    const guard = await pickGuard(input.zoneId, requests.filter(isOpen));

    const request: HelpRequest = {
      // Timestamp plus a random suffix: two requests in the same millisecond
      // would otherwise collide on the id.
      id: `REQ-${Date.now().toString(36).toUpperCase()}${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`,
      type: input.type,
      status: 'sent',
      note: input.note,
      requesterId: input.requester?.id ?? null,
      requesterName: input.requesterName,
      zoneId: input.zoneId,
      locationSource: input.locationSource,
      locationConfidence: input.locationConfidence,
      // Pre-assigned so the queue can show who it went to. SOS deliberately
      // has no single assignee: it fans out to everyone.
      assignedGuardId: input.type === 'sos' ? null : guard?.id ?? null,
      createdAt: new Date().toISOString(),
      acceptedAt: null,
      arrivedAt: null,
      completedAt: null,
      isDrill: false,
    };

    return { items: [...requests, request], result: request };
  });
}

export async function transitionRequest(
  id: string,
  to: RequestStatus,
  guardId: string | null,
): Promise<HelpRequest | null> {
  return mutateCollection<HelpRequest, HelpRequest | null>(async (requests) => {
    const index = requests.findIndex((request) => request.id === id);
    if (index === -1) return { items: requests, result: null };

    const current = requests[index];
    // Reject illegal transitions rather than throwing: a stale tab pressing
    // "accept" twice should be a no-op, not an error page.
    if (!canTransition(current.status, to)) return { items: requests, result: current };

    const now = new Date().toISOString();
    const updated: HelpRequest = {
      ...current,
      status: to,
      // Whoever accepts owns the request from then on, which is how an SOS
      // gains an assignee.
      assignedGuardId: to === 'accepted' && guardId ? guardId : current.assignedGuardId,
      acceptedAt: to === 'accepted' ? now : current.acceptedAt,
      arrivedAt: to === 'arrived' ? now : current.arrivedAt,
      completedAt: to === 'completed' || to === 'cancelled' ? now : current.completedAt,
    };

    const next = [...requests];
    next[index] = updated;
    return { items: next, result: updated };
  });
}

/** Minutes between two timestamps, or null when either is missing. */
export function minutesBetween(from: string | null, to: string | null): number | null {
  if (!from || !to) return null;
  return (new Date(to).getTime() - new Date(from).getTime()) / 60000;
}
