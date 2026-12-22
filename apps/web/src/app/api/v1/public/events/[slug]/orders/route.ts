import { NextResponse } from "next/server";
import { prisma, createOrderWithReservation } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

interface OrderEventRef {
  id: string;
  slug: string;
  status: string;
  organizationId: string;
}

const ORDER_IDEMPOTENCY_TTL_MS = 15 * 60 * 1000;
const orderIdempotencyCache = new Map<string, { order: Record<string, unknown>; expiresAtMs: number }>();

function pruneExpiredIdempotencyKeys(nowMs: number) {
  if (orderIdempotencyCache.size < 200) return;
  for (const [k, v] of orderIdempotencyCache.entries()) {
    if (v.expiresAtMs <= nowMs) {
      orderIdempotencyCache.delete(k);
    }
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  let event: OrderEventRef | null = null;
  try {
    event = await prisma.event.findUnique({
      where: { slug: slug.toLowerCase() },
      select: { id: true, slug: true, status: true, organizationId: true },
    });
  } catch {
    const { getEventsByOrganization } = await import("@sharrifna/database");
    const all = await getEventsByOrganization("any");
    const found = all.find((e: OrderEventRef) => e.slug === slug.toLowerCase());
    event = found
      ? {
          id: found.id,
          slug: found.slug,
          status: found.status,
          organizationId: found.organizationId,
        }
      : null;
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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Tickets are currently unavailable for this event.";
    return NextResponse.json(
      createErrorResponse("FORBIDDEN", message),
      { status: 403 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const rawIdemKey =
      request.headers.get("idempotency-key") ||
      (typeof body.idempotencyKey === "string" ? body.idempotencyKey : "");
    const idemKey = rawIdemKey.trim();
    const validIdemKey = idemKey.length >= 4 && idemKey.length <= 128 ? `${event.id}:${idemKey}` : null;
    const nowMs = Date.now();
    pruneExpiredIdempotencyKeys(nowMs);

    if (validIdemKey) {
      const cached = orderIdempotencyCache.get(validIdemKey);
      if (cached && cached.expiresAtMs > nowMs) {
        return NextResponse.json(
          createSuccessResponse({
            ...cached.order,
            deduplicated: true,
          }),
          { status: 200 }
        );
      }
    }

    if (typeof body.buyerName !== "string" || body.buyerName.trim().length < 2) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Buyer name is required"),
        { status: 400 }
      );
    }
    if (typeof body.buyerEmail !== "string" || !body.buyerEmail.includes("@")) {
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
      buyerMobile: typeof body.buyerMobile === "string" ? body.buyerMobile.trim() || undefined : undefined,
      seatIds: Array.isArray(body.seatIds) ? body.seatIds : undefined,
      holdToken: typeof body.holdToken === "string" ? body.holdToken : undefined,
    });

    if (validIdemKey && order && typeof order === "object") {
      orderIdempotencyCache.set(validIdemKey, {
        order: order as Record<string, unknown>,
        expiresAtMs: nowMs + ORDER_IDEMPOTENCY_TTL_MS,
      });
    }

    return NextResponse.json(createSuccessResponse(order), { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create order";
    if (
      message.includes("SEAT_HOLD_EXPIRED") ||
      message.includes("SEAT_ALREADY_RESERVED") ||
      message.includes("SEAT_HOLD_MISMATCH") ||
      message.includes("SEAT_COUNT_MISMATCH")
    ) {
      return NextResponse.json(createErrorResponse("CONFLICT", message), { status: 409 });
    }
    if (message.includes("INVENTORY_EXCEEDED")) {
      return NextResponse.json(createErrorResponse("CAPACITY_EXCEEDED", message), { status: 400 });
    }
    if (message.includes("VALIDATION_ERROR") || message.includes("QUANTITY_LIMIT")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", message), { status: 400 });
    }
    if (message.includes("SALE_NOT_STARTED") || message.includes("SALE_ENDED")) {
      return NextResponse.json(createErrorResponse("VALIDATION_ERROR", message), { status: 400 });
    }
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}
