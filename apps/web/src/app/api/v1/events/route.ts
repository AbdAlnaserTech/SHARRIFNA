import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventsByOrganization, getAdminAllEvents, createEventDraft } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  // SUPER_ADMIN sees unlocked view across platform events cleanly; tenant roles stay isolated per org
  const events =
    (session as any).platformRole === "SUPER_ADMIN"
      ? await getAdminAllEvents(80)
      : await getEventsByOrganization(session.organizationId);
  return NextResponse.json(createSuccessResponse(events));
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  if (session.role === "STAFF") {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", "Gate staff role (STAFF) cannot create events."),
      { status: 403 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const event = await createEventDraft({
      organizationId: session.organizationId,
      createdById: session.userId,
      name: body.name,
      eventType: body.eventType,
      accessModel: body.accessModel,
      venueName: body.venueName,
      address: body.address || body.venueAddress,
      startDateTime: body.startDateTime ? new Date(body.startDateTime) : undefined,
      endDateTime: body.endDateTime ? new Date(body.endDateTime) : undefined,
      capacity: typeof body.capacity === "number" ? body.capacity : undefined,
    });

    return NextResponse.json(createSuccessResponse(event), { status: 201 });
  } catch (err: any) {
    const msg = err?.message || "";
    if (msg.includes("ENTITLEMENT_LIMIT_REACHED") || msg.includes("SUSPENDED") || msg.includes("FORBIDDEN")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", msg), { status: 403 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", msg || "Failed to create event draft"),
      { status: 500 }
    );
  }
}
