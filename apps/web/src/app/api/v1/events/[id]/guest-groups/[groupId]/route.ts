import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, getEventById, updateGuestGroup, deleteGuestGroup } from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; groupId: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id, groupId } = await params;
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
    const updated = await updateGuestGroup(groupId, body);
    return NextResponse.json(createSuccessResponse(updated));
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to update group"),
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { id, groupId } = await params;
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
    await deleteGuestGroup(groupId);
    return NextResponse.json(createSuccessResponse({ deleted: true, groupId }));
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to delete group"),
      { status: 500 }
    );
  }
}
