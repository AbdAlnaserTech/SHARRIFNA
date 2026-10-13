import { NextResponse } from "next/server";
import { findGuestByInvitationToken, getInvitationByEvent } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ token: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { token } = await params;

  if (!token || token.trim().length === 0) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Token is required"), { status: 400 });
  }

  const guest = await findGuestByInvitationToken(token);
  if (!guest) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation link is invalid or has been revoked"),
      { status: 404 }
    );
  }

  const invitation = await getInvitationByEvent(guest.event.id);

  // Return public invitation payload (strip sensitive hash/internal secrets)
  const publicPayload = {
    guest: {
      id: guest.id,
      name: guest.name,
      companionsAllowed: guest.companionsAllowed,
      companionsConfirmed: guest.companionsConfirmed,
      rsvpStatus: guest.rsvpStatus,
      accessType: guest.accessType,
      neverResponded: guest.neverResponded,
      respondedAt: guest.respondedAt,
      group: guest.group ? { name: guest.group.name } : null,
      lastRsvp: guest.rsvpRecords && guest.rsvpRecords.length > 0 ? guest.rsvpRecords[0] : null,
    },
    event: {
      id: guest.event.id,
      name: guest.event.name,
      slug: guest.event.slug,
      eventType: guest.event.eventType,
      shortDescription: guest.event.shortDescription,
      description: guest.event.description,
      startDateTime: guest.event.startDateTime,
      endDateTime: guest.event.endDateTime,
      timezone: guest.event.timezone,
      venueName: guest.event.venueName,
      address: guest.event.address,
      coverImage: guest.event.coverImage,
      brand: guest.event.brand,
      schedules: guest.event.schedules,
      invitation: invitation && invitation.status === "PUBLISHED" ? invitation : null,
    },
  };

  return NextResponse.json(createSuccessResponse(publicPayload));
}
