import { NextResponse } from "next/server";
import { getTicketByReference } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ ticketReference: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { ticketReference } = await params;
  const ticket = await getTicketByReference(ticketReference);

  if (!ticket) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Ticket not found"), { status: 404 });
  }

  // E-Ticket Public Safe Representation
  const publicTicket = {
    publicReference: ticket.publicReference,
    holderName: ticket.holderName,
    status: ticket.status,
    issuedAt: ticket.issuedAt,
    ticketType: {
      name: ticket.ticketType?.name,
      description: ticket.ticketType?.description,
      currency: ticket.ticketType?.currency,
      priceMinor: ticket.ticketType?.priceMinor,
    },
    order: {
      publicReference: ticket.order?.publicReference,
      buyerName: ticket.order?.buyerName,
      buyerEmail: ticket.order?.buyerEmail,
      paidAt: ticket.order?.paidAt,
    },
    event: {
      name: ticket.event?.name,
      slug: ticket.event?.slug,
      startDateTime: ticket.event?.startDateTime,
      endDateTime: ticket.event?.endDateTime,
      venueName: ticket.event?.venueName,
      address: ticket.event?.address,
      brand: ticket.event?.brand,
    },
    qrPayload: ticket.qrPayload,
  };

  return NextResponse.json(createSuccessResponse(publicTicket));
}
