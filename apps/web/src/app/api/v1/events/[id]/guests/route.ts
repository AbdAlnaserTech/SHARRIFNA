import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, getGuestsByEvent, createGuest } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  const url = new URL(request.url);
  const groupId = url.searchParams.get("groupId") || undefined;
  const rsvpStatus = (url.searchParams.get("rsvpStatus") as any) || undefined;
  const search = url.searchParams.get("search") || undefined;

  const guests = await getGuestsByEvent(id, { groupId, rsvpStatus, search });
  return NextResponse.json(createSuccessResponse(guests));
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId,
      "ORGANIZER"
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  try {
    const body = await request.json();
    const guestName = (body.name || body.fullName || "").trim();
    if (!guestName) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Guest name is required", [{ field: "name", issue: "Required" }]),
        { status: 400 }
      );
    }

    const guest = await createGuest({
      eventId: id,
      name: guestName,
      mobile: body.mobile?.trim(),
      email: body.email?.trim()?.toLowerCase(),
      guestGroupId: body.guestGroupId || body.groupId || undefined,
      companionsAllowed: Number(body.companionsAllowed) >= 0 ? Number(body.companionsAllowed) : 0,
      accessType: body.accessType || "GENERAL",
      notes: body.notes || body.seatInfo,
    });

    return NextResponse.json(createSuccessResponse(guest), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create guest"),
      { status: 500 }
    );
  }
}
