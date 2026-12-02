import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, updateEventDraft } from "@sharrifna/database";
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

  if ((session as any).platformRole !== "SUPER_ADMIN") {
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
  }

  return NextResponse.json(createSuccessResponse(event));
}

export async function PATCH(request: Request, { params }: RouteParams) {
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

  if ((session as any).platformRole !== "SUPER_ADMIN") {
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
  }

  try {
    const body = await request.json();
    const updated = await updateEventDraft(id, body);
    return NextResponse.json(createSuccessResponse(updated));
  } catch (err: any) {
    if (err.message?.includes("VERSION_CONFLICT")) {
      return NextResponse.json(
        createErrorResponse("CONFLICT", "Draft was updated in another session. Please reload."),
        { status: 409 }
      );
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to update draft"),
      { status: 500 }
    );
  }
}
