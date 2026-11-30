import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventsByOrganization, createEventDraft } from "@sharrifna/database";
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

  const events = await getEventsByOrganization(session.organizationId);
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
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create event draft"),
      { status: 500 }
    );
  }
}
