import { NextResponse } from "next/server";
import { prisma, createOrderWithReservation } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  let event: any = null;
  try {
    event = await prisma.event.findUnique({
      where: { slug: slug.toLowerCase() },
    });
  } catch {
    const { getEventsByOrganization } = await import("@sharrifna/database");
    const all = await getEventsByOrganization("any");
    event = all.find((e: any) => e.slug === slug.toLowerCase()) || null;
  }

  if (!event || event.status !== "PUBLISHED") {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Event is not publicly accessible or does not exist"),
      { status: 404 }
    );
  }

  // Enforce Organization Active Status (Suspension locks checkout safely)
  try {
    const { verifyOrganizationActive, getPlatformSetting, checkEntitlement } = await import("@sharrifna/database");
    await verifyOrganizationActive(event.organizationId);

    // Feature Flag Enforcement: PAID_TICKETS_ENABLED
    const paidTicketsFlag = await getPlatformSetting("PAID_TICKETS_ENABLED", "true");
    if (paidTicketsFlag === "false") {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "FEATURE_FLAG_DISABLED: Paid ticketing is temporarily disabled across the platform."),
        { status: 403 }
      );
    }

    // Entitlement Check: PAID_TICKETS
    const hasPaidTicketsEntitlement = await checkEntitlement(event.organizationId, "PAID_TICKETS");
    if (!hasPaidTicketsEntitlement) {
      return NextResponse.json(
        createErrorResponse("FORBIDDEN", "ENTITLEMENT_FORBIDDEN: Paid tickets are not enabled for this organizer plan."),
        { status: 403 }
      );
    }
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", err.message || "Tickets are currently unavailable for this event."),
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    if (!body.buyerName || body.buyerName.trim().length < 2) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Buyer name is required"),
        { status: 400 }
      );
    }
    if (!body.buyerEmail || !body.buyerEmail.includes("@")) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Valid buyer email is required"),
        { status: 400 }
      );
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Order must contain at least 1 ticket item"),
        { status: 400 }
      );
    }

    // SERVER AUTHORITATIVE PRICING:
    // Client-submitted prices or totals are completely ignored
    const order = await createOrderWithReservation({
      eventId: event.id,
      items: body.items,
      buyerName: body.buyerName.trim(),
      buyerEmail: body.buyerEmail.toLowerCase().trim(),
      buyerMobile: body.buyerMobile?.trim() || undefined,
      seatIds: Array.isArray(body.seatIds) ? body.seatIds : undefined,
      holdToken: typeof body.holdToken === "string" ? body.holdToken : undefined,
    });

    return NextResponse.json(createSuccessResponse(order), { status: 201 });
  } catch (err: any) {
    if (
      err.message?.includes("SEAT_HOLD_EXPIRED") ||
      err.message?.includes("SEAT_ALREADY_RESERVED") ||
      err.message?.includes("SEAT_HOLD_MISMATCH") ||
      err.message?.includes("SEAT_COUNT_MISMATCH")
    ) {
      return NextResponse.json(createErrorResponse("CONFLICT", err.message), { status: 409 });
    }
    if (err.message?.includes("INVENTORY_EXCEEDED")) {
      return NextResponse.json(createErrorResponse("CAPACITY_EXCEEDED", err.message), { status: 400 });
    }
    if (err.message?.includes("VALIDATION_ERROR") || err.message?.includes("QUANTITY_LIMIT")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
    }
    if (err.message?.includes("SALE_NOT_STARTED") || err.message?.includes("SALE_ENDED")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to create order"),
      { status: 500 }
    );
  }
}
