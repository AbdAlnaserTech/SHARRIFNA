import { NextResponse } from "next/server";
import {
  prisma,
  findGuestByInvitationToken,
  listPublicInvitationActivities,
  createInvitationActivity,
  getOrbitCollectiveSummary,
  ActivitySlotConflictError,
  ActivityMigrationPendingError,
} from "@sharrifna/database";
import {
  createErrorResponse,
  createSuccessResponse,
  createInvitationActivitySchema,
  invitationActivityQuerySchema,
} from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ token: string }>;
}

async function resolveInvitationForGuest(guest: { eventId: string }) {
  return prisma.invitation.findUnique({
    where: { eventId: guest.eventId },
    select: { id: true, status: true },
  });
}

export async function GET(request: Request, { params }: RouteParams) {
  const { token } = await params;
  if (!token || !token.trim()) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Invitation token is required"),
      { status: 400 }
    );
  }

  const guest = await findGuestByInvitationToken(token);
  if (!guest) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation link is invalid or revoked"),
      { status: 404 }
    );
  }

  const invitation = await resolveInvitationForGuest(guest);
  if (!invitation) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation record not found"),
      { status: 404 }
    );
  }

  const { searchParams } = new URL(request.url);
  const parsedQuery = invitationActivityQuerySchema.safeParse({
    moduleKey: searchParams.get("moduleKey") || undefined,
  });
  if (!parsedQuery.success) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Invalid moduleKey filter"),
      { status: 400 }
    );
  }

  try {
    const items = await listPublicInvitationActivities(
      guest.eventId,
      invitation.id,
      parsedQuery.data.moduleKey,
      guest.id
    );

    const orbitSummary =
      parsedQuery.data.moduleKey === "ORBIT_LAUNCH_CHECKIN"
        ? await getOrbitCollectiveSummary(guest.eventId, invitation.id)
        : undefined;

    return NextResponse.json(
      createSuccessResponse({
        items,
        ...(orbitSummary ? { orbitSummary } : {}),
      })
    );
  } catch (err) {
    if (err instanceof ActivityMigrationPendingError) {
      return NextResponse.json(
        createErrorResponse("SERVICE_UNAVAILABLE", err.message),
        { status: 503 }
      );
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_ERROR", "Failed to load invitation activities"),
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const { token } = await params;
  if (!token || !token.trim()) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Invitation token is required"),
      { status: 400 }
    );
  }

  const guest = await findGuestByInvitationToken(token);
  if (!guest) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation link is invalid or revoked"),
      { status: 404 }
    );
  }

  const invitation = await resolveInvitationForGuest(guest);
  if (!invitation) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation record not found"),
      { status: 404 }
    );
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = createInvitationActivitySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      createErrorResponse(
        "VALIDATION_ERROR",
        "Invalid activity submission payload",
        parsed.error.issues.map((i) => ({
          field: i.path.join("."),
          issue: i.message,
        }))
      ),
      { status: 400 }
    );
  }

  const resolvedSlotKey =
    parsed.data.moduleKey === "ORBIT_LAUNCH_CHECKIN" ||
    parsed.data.moduleKey === "SECRET_FILE_COMPLETION"
      ? parsed.data.uniqueSlotKey || `guest:${guest.id}`
      : parsed.data.uniqueSlotKey ?? null;

  try {
    const created = await createInvitationActivity({
      eventId: guest.eventId,
      invitationId: invitation.id,
      guestId: guest.id,
      moduleKey: parsed.data.moduleKey,
      uniqueSlotKey: resolvedSlotKey,
      authorName: parsed.data.authorName || guest.fullName || null,
      payload: parsed.data.payload,
    });

    const orbitSummary =
      parsed.data.moduleKey === "ORBIT_LAUNCH_CHECKIN"
        ? await getOrbitCollectiveSummary(guest.eventId, invitation.id)
        : undefined;

    return NextResponse.json(
      createSuccessResponse({
        item: created,
        ...(orbitSummary ? { orbitSummary } : {}),
      }),
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ActivitySlotConflictError) {
      return NextResponse.json(
        createErrorResponse("CONFLICT", err.message),
        { status: 409 }
      );
    }
    if (err instanceof ActivityMigrationPendingError) {
      return NextResponse.json(
        createErrorResponse("SERVICE_UNAVAILABLE", err.message),
        { status: 503 }
      );
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_ERROR", "Failed to save invitation activity"),
      { status: 500 }
    );
  }
}
