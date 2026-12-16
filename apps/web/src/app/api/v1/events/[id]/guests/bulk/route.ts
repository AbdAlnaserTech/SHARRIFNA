import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  bulkAssignGuestsGroup,
  bulkUpdateGuestsRsvpStatus,
  bulkDeleteGuests,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    // 1. Session Authentication
    const cookieStore = await cookies();
    let token = cookieStore.get("sharrifna_session")?.value;
    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7).trim();
      }
    }

    if (!token) {
      return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
    }

    const session = getSession(token);
    if (!session) {
      return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
    }

    // 2. Validate Event Existence
    const event = await getEventById(id);
    if (!event) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
    }

    // 3. Enforce RBAC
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
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message || "Forbidden"), { status: 403 });
    }

    const body = await request.json();
    const { action, guestIds, groupId, rsvpStatus } = body;

    if (!Array.isArray(guestIds) || guestIds.length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "guestIds array is required and must not be empty"),
        { status: 400 }
      );
    }

    if (action === "ASSIGN_GROUP") {
      const res = await bulkAssignGuestsGroup(id, guestIds, groupId || null);
      return NextResponse.json(createSuccessResponse({ action, updatedCount: res.count }));
    }

    if (action === "UPDATE_RSVP") {
      if (!rsvpStatus || !["PENDING", "CONFIRMED", "DECLINED"].includes(rsvpStatus)) {
        return NextResponse.json(
          createErrorResponse("VALIDATION_ERROR", "Invalid or missing rsvpStatus"),
          { status: 400 }
        );
      }
      const res = await bulkUpdateGuestsRsvpStatus(id, guestIds, rsvpStatus);
      return NextResponse.json(createSuccessResponse({ action, updatedCount: res.count }));
    }

    if (action === "DELETE") {
      const res = await bulkDeleteGuests(id, guestIds);
      return NextResponse.json(createSuccessResponse({ action, deletedCount: res.count }));
    }

    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Unknown bulk action"), { status: 400 });
  } catch (err: any) {
    console.error("Bulk guest action failed", err);
    return NextResponse.json(
      createErrorResponse("INTERNAL_ERROR", "Failed to execute bulk guest operation"),
      { status: 500 }
    );
  }
}
