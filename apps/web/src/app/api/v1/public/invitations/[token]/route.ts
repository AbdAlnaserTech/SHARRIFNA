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

  // Validate event slug binding if slug query parameter is provided
  const { searchParams } = new URL(request.url);
  const rawSlug = searchParams.get("slug");
  let decodedSlug: string | null = null;
  if (rawSlug) {
    try {
      decodedSlug = decodeURIComponent(rawSlug);
    } catch {
      decodedSlug = rawSlug;
    }
  }
  if (rawSlug && guest.event.slug !== rawSlug && guest.event.slug !== decodedSlug) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Invitation link does not belong to this event"),
      { status: 404 }
    );
  }

  const invitation = await getInvitationByEvent(guest.event.id, { publicView: true });

  // Return public invitation payload (strip sensitive hash/internal secrets)
  // Security hardening: Credential is only revealed if guest is CONFIRMED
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
      registrationCloseAt: (guest.event as any).registrationCloseAt || null,
      timezone: guest.event.timezone,
      venueName: guest.event.venueName,
      address: guest.event.address,
      coverImage: guest.event.coverImage,
      brand: guest.event.brand,
      schedules: guest.event.schedules,
      invitation: invitation,
    },
    seating: (guest as any).seatAssignment
      ? {
          type: "TABLE",
          tableId: (guest as any).seatAssignment.tableId,
          tableNumber: (guest as any).seatAssignment.table?.tableNumber ?? null,
          tableName: (guest as any).seatAssignment.table?.name ?? null,
          seatNumber: (guest as any).seatAssignment.seatNumber ?? null,
          zoneName: (guest as any).seatAssignment.table?.zoneName ?? null,
          shape: (guest as any).seatAssignment.table?.shape ?? null,
        }
      : (guest as any).venueSeat
      ? {
          type: "NUMBERED_SEAT",
          seatId: (guest as any).venueSeat.id,
          sectionNameAr: (guest as any).venueSeat.section?.nameAr ?? null,
          sectionNameEn: (guest as any).venueSeat.section?.nameEn ?? null,
          rowLabel: (guest as any).venueSeat.rowLabel,
          seatNumber: (guest as any).venueSeat.seatNumber,
          category: (guest as any).venueSeat.category,
          gateName: (guest as any).venueSeat.section?.gate?.name ?? null,
        }
      : null,
    numberedSeat: (guest as any).venueSeat
      ? {
          seatId: (guest as any).venueSeat.id,
          sectionNameAr: (guest as any).venueSeat.section?.nameAr ?? null,
          sectionNameEn: (guest as any).venueSeat.section?.nameEn ?? null,
          rowLabel: (guest as any).venueSeat.rowLabel,
          seatNumber: (guest as any).venueSeat.seatNumber,
          category: (guest as any).venueSeat.category,
          gateName: (guest as any).venueSeat.section?.gate?.name ?? null,
        }
      : null,
    credential:
      (guest as any).admissionCredential && guest.rsvpStatus === "CONFIRMED"
        ? {
            displayCode: (guest as any).admissionCredential.displayCode,
            status: (guest as any).admissionCredential.status,
            issuedAt: (guest as any).admissionCredential.issuedAt,
          }
        : null,
    deadline: {
      registrationCloseAt: (guest.event as any).registrationCloseAt || null,
      isClosed: (guest.event as any).registrationCloseAt
        ? new Date((guest.event as any).registrationCloseAt).getTime() <= Date.now()
        : false,
    },
  };

  return NextResponse.json(createSuccessResponse(publicPayload));
}
