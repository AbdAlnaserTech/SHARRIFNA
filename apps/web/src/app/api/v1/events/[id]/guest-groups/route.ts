import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, getGuestGroupsByEvent, createGuestGroup } from "@sharrifna/database";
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

  const groups = await getGuestGroupsByEvent(id);
  return NextResponse.json(createSuccessResponse(groups));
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
    if (!body.name || body.name.trim().length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Group name is required", [{ field: "name", issue: "Required" }]),
        { status: 400 }
      );
    }

    const group = await createGuestGroup({
      eventId: id,
      name: body.name.trim(),
      description: body.description,
      sortOrder: body.sortOrder,
    });

    return NextResponse.json(createSuccessResponse(group), { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create guest group"),
      { status: 500 }
    );
  }
}
