import { NextResponse } from "next/server";
import { getTicketByReference } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ ticketReference: string }>;
}

function maskEmail(email?: string | null): string | null {
  if (!email || !email.includes("@")) return null;
  const parts = email.split("@");
  const local = parts[0];
  const domain = parts[1];
  if (!local || !domain) return null;
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { ticketReference } = await params;

  // Strict format validation: reject empty, malformed, or non-canonical references
  // Canonical format requires >= 128 bits CSPRNG entropy: strictly (TKT|REG)-[0-9A-F]{32}
  const trimmed = typeof ticketReference === "string" ? ticketReference.trim() : "";
  if (!trimmed || !/^(TKT|REG)-[0-9A-F]{32}$/.test(trimmed)) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", "Invalid or malformed ticket reference"),
      { status: 400 }
    );
  }

  const ticket = await getTicketByReference(ticketReference.trim());

  if (!ticket) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Ticket not found"), { status: 404 });
  }

  // E-Ticket Public Safe Representation (Masked PII, non-enumerable, secure SVG QR)
  const publicTicket = {
    publicReference: ticket.publicReference,
    holderName: ticket.holderName,
    status: ticket.status,
    issuedAt: ticket.issuedAt,
    displayCode: ticket.displayCode || null,
    qrCodeSvg: ticket.qrCodeSvg || null,
    qrPayloadType: ticket.qrPayloadType || (ticket.qrCodeSvg ? "ADMISSION_CREDENTIAL" : "LEGACY_NON_RECOVERABLE"),
    seatAssignment: (ticket as any).seatAssignment || null,
    ticketType: {
      name: ticket.ticketType?.name,
      description: ticket.ticketType?.description,
      currency: ticket.ticketType?.currency,
      priceMinor: ticket.ticketType?.priceMinor,
    },
    order: ticket.order
      ? {
          publicReference: ticket.order.publicReference,
          buyerName: ticket.order.buyerName,
          buyerEmail: maskEmail(ticket.order.buyerEmail),
          paidAt: ticket.order.paidAt,
        }
      : null,
    event: {
      name: ticket.event?.name,
      slug: ticket.event?.slug,
      startDateTime: ticket.event?.startDateTime,
      endDateTime: ticket.event?.endDateTime,
      venueName: ticket.event?.venueName,
      address: ticket.event?.address,
      brand: ticket.event?.brand,
    },
  };

  return NextResponse.json(createSuccessResponse(publicTicket));
}
