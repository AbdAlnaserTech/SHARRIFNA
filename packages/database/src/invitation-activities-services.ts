import { prisma } from "./index";
import {
  type ActivityStatusValue,
  type SharedActivityModuleKey,
  type OrbitCollectiveSummary,
  computeOrbitCollectiveSummary,
  getDefaultStatusForModule,
} from "@sharrifna/shared";

export class ActivitySlotConflictError extends Error {
  public readonly statusCode = 409;
  public readonly code = "ACTIVITY_SLOT_CONFLICT";

  constructor(message = "This slot has already been reserved by another guest.") {
    super(message);
    this.name = "ActivitySlotConflictError";
  }
}

export class ActivityMigrationPendingError extends Error {
  public readonly statusCode = 503;
  public readonly code = "MIGRATION_PENDING";

  constructor(
    message = "Interactive activities database migration has not been applied yet."
  ) {
    super(message);
    this.name = "ActivityMigrationPendingError";
  }
}

function isMissingTableError(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null;
  if (!e) return false;
  if (e.code === "P2021" || e.code === "P2022") return true;
  const msg = String(e.message || "");
  return /invitation_activities.*does not exist|relation "invitation_activities" does not exist/i.test(
    msg
  );
}

function isUniqueConstraintError(err: unknown): boolean {
  const e = err as { code?: string } | null;
  return Boolean(e && e.code === "P2002");
}

function getDelegate() {
  return (prisma as unknown as {
    invitationActivity?: {
      findMany: (args: unknown) => Promise<any[]>;
      create: (args: unknown) => Promise<any>;
      findFirst: (args: unknown) => Promise<any | null>;
      update: (args: unknown) => Promise<any>;
      delete: (args: unknown) => Promise<any>;
      count: (args: unknown) => Promise<number>;
    };
  }).invitationActivity;
}

export interface CreateActivityRecordInput {
  eventId: string;
  invitationId: string;
  guestId?: string | null;
  moduleKey: SharedActivityModuleKey;
  uniqueSlotKey?: string | null;
  authorName?: string | null;
  payload: Record<string, unknown>;
}

export async function listPublicInvitationActivities(
  eventId: string,
  invitationId: string,
  moduleKey?: SharedActivityModuleKey,
  viewerGuestId?: string | null
) {
  const delegate = getDelegate();
  if (!delegate) {
    throw new ActivityMigrationPendingError();
  }

  try {
    const where: Record<string, unknown> = {
      eventId,
      invitationId,
      ...(moduleKey ? { moduleKey } : {}),
    };

    if (viewerGuestId) {
      where.OR = [
        { status: "APPROVED" },
        { status: "PENDING", guestId: viewerGuestId },
      ];
    } else {
      where.status = "APPROVED";
    }

    const rows = await delegate.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 250,
      select: {
        id: true,
        moduleKey: true,
        uniqueSlotKey: true,
        authorName: true,
        status: true,
        payloadJson: true,
        createdAt: true,
      },
    });

    return rows;
  } catch (err) {
    if (isMissingTableError(err)) throw new ActivityMigrationPendingError();
    throw err;
  }
}

export async function createInvitationActivity(input: CreateActivityRecordInput) {
  const delegate = getDelegate();
  if (!delegate) {
    throw new ActivityMigrationPendingError();
  }

  const status = getDefaultStatusForModule(input.moduleKey);

  try {
    return await delegate.create({
      data: {
        eventId: input.eventId,
        invitationId: input.invitationId,
        guestId: input.guestId ?? null,
        moduleKey: input.moduleKey,
        uniqueSlotKey: input.uniqueSlotKey ?? null,
        authorName: input.authorName ?? null,
        status,
        payloadJson: input.payload,
      },
      select: {
        id: true,
        moduleKey: true,
        uniqueSlotKey: true,
        authorName: true,
        status: true,
        payloadJson: true,
        createdAt: true,
      },
    });
  } catch (err) {
    if (isMissingTableError(err)) throw new ActivityMigrationPendingError();
    if (isUniqueConstraintError(err)) {
      throw new ActivitySlotConflictError(
        "This seat, gift, or mission slot has already been claimed by another guest."
      );
    }
    throw err;
  }
}

export async function listHostEventActivities(
  eventId: string,
  moduleKey?: SharedActivityModuleKey,
  status?: ActivityStatusValue
) {
  const delegate = getDelegate();
  if (!delegate) {
    throw new ActivityMigrationPendingError();
  }

  try {
    return await delegate.findMany({
      where: {
        eventId,
        ...(moduleKey ? { moduleKey } : {}),
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: {
        id: true,
        invitationId: true,
        guestId: true,
        moduleKey: true,
        uniqueSlotKey: true,
        authorName: true,
        status: true,
        payloadJson: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch (err) {
    if (isMissingTableError(err)) throw new ActivityMigrationPendingError();
    throw err;
  }
}

export async function updateEventActivityStatus(
  eventId: string,
  activityId: string,
  status: ActivityStatusValue
) {
  const delegate = getDelegate();
  if (!delegate) {
    throw new ActivityMigrationPendingError();
  }

  try {
    const existing = await delegate.findFirst({
      where: { id: activityId, eventId },
      select: { id: true },
    });
    if (!existing) return null;

    return await delegate.update({
      where: { id: activityId },
      data: { status },
      select: {
        id: true,
        moduleKey: true,
        uniqueSlotKey: true,
        authorName: true,
        status: true,
        payloadJson: true,
        updatedAt: true,
      },
    });
  } catch (err) {
    if (isMissingTableError(err)) throw new ActivityMigrationPendingError();
    throw err;
  }
}

export async function deleteEventActivity(eventId: string, activityId: string) {
  const delegate = getDelegate();
  if (!delegate) {
    throw new ActivityMigrationPendingError();
  }

  try {
    const existing = await delegate.findFirst({
      where: { id: activityId, eventId },
      select: { id: true },
    });
    if (!existing) return false;

    await delegate.delete({ where: { id: activityId } });
    return true;
  } catch (err) {
    if (isMissingTableError(err)) throw new ActivityMigrationPendingError();
    throw err;
  }
}

export async function getOrbitCollectiveSummary(
  eventId: string,
  invitationId: string,
  launchTarget = 5
): Promise<OrbitCollectiveSummary> {
  const confirmedRsvps = await prisma.guest.count({
    where: { eventId, rsvpStatus: "CONFIRMED" },
  });

  let orbitCheckins = 0;
  const delegate = getDelegate();
  if (delegate) {
    try {
      orbitCheckins = await delegate.count({
        where: {
          eventId,
          invitationId,
          moduleKey: "ORBIT_LAUNCH_CHECKIN",
          status: "APPROVED",
        },
      });
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
      orbitCheckins = 0;
    }
  }

  return computeOrbitCollectiveSummary(confirmedRsvps, orbitCheckins, launchTarget);
}
