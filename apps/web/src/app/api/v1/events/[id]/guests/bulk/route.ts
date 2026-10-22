import { NextResponse } from "next/server";
import {
  bulkAssignGuestsGroup,
  bulkUpdateGuestsRsvpStatus,
  bulkDeleteGuests,
} from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { action, guestIds, groupId, rsvpStatus } = body;

    if (!Array.isArray(guestIds) || guestIds.length === 0) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "guestIds array is required and must not be empty"), { status: 400 });
    }

    if (action === "ASSIGN_GROUP") {
      const res = await bulkAssignGuestsGroup(id, guestIds, groupId || null);
      return NextResponse.json(createSuccessResponse({ action, updatedCount: res.count }));
    }

    if (action === "UPDATE_RSVP") {
      if (!rsvpStatus || !["PENDING", "CONFIRMED", "DECLINED"].includes(rsvpStatus)) {
        return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Invalid or missing rsvpStatus"), { status: 400 });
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
    return NextResponse.json(createErrorResponse("INTERNAL_ERROR", "Failed to execute bulk guest operation"), { status: 500 });
  }
}
