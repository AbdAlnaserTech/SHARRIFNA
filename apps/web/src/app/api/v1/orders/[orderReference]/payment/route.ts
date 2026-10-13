import { NextResponse } from "next/server";
import { getOrderByReference, processVerifiedPaymentSuccess, processPaymentFailure } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ orderReference: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { orderReference } = await params;
  const order = await getOrderByReference(orderReference);

  if (!order) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Order not found"), { status: 404 });
  }

  // Public safe order view (do not leak internal IDs or organization secrets)
  const publicOrder = {
    publicReference: order.publicReference,
    status: order.status,
    currency: order.currency,
    subtotalMinor: order.subtotalMinor,
    platformFeeMinor: order.platformFeeMinor,
    gatewayFeeMinor: order.gatewayFeeMinor,
    totalMinor: order.totalMinor,
    buyerName: order.buyerName,
    buyerEmail: order.buyerEmail,
    buyerMobile: order.buyerMobile,
    expiresAt: order.expiresAt,
    paidAt: order.paidAt,
    items: order.items,
    event: {
      name: order.event?.name,
      slug: order.event?.slug,
      startDateTime: order.event?.startDateTime,
      venueName: order.event?.venueName,
      brand: order.event?.brand,
    },
    tickets: order.tickets?.map((t: any) => ({
      publicReference: t.publicReference,
      holderName: t.holderName,
      status: t.status,
      issuedAt: t.issuedAt,
    })),
  };

  return NextResponse.json(createSuccessResponse(publicOrder));
}

export async function POST(request: Request, { params }: RouteParams) {
  const { orderReference } = await params;
  const order = await getOrderByReference(orderReference);

  if (!order) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Order not found"), { status: 404 });
  }

  if (order.status === "PAID") {
    return NextResponse.json(createSuccessResponse({ order, message: "Order is already paid" }));
  }

  if (order.status === "EXPIRED" || new Date() > new Date(order.expiresAt)) {
    return NextResponse.json(
      createErrorResponse("CONFLICT", "Order reservation has expired"),
      { status: 409 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const shouldSimulateFailure = body.simulateFailure === true;

    if (shouldSimulateFailure) {
      const failed = await processPaymentFailure({
        orderId: order.id,
        provider: "MOCK",
        providerReference: `mock_fail_${Date.now()}`,
        errorMessage: "Simulated card declined in mock provider",
      });
      return NextResponse.json(createErrorResponse("PAYMENT_FAILED", "Payment was declined by provider"), {
        status: 402,
      });
    }

    // In staging / production, mock provider success paths must NOT be executed silently
    if ((process.env.APP_ENV === "staging" || process.env.NODE_ENV === "production") && process.env.NODE_ENV !== "test") {
      const isMoyasarConfigured = Boolean(process.env.MOYASAR_API_KEY || (process.env.PAYMENT_PROVIDER === "MOYASAR" && process.env.PAYMENT_API_KEY));
      if (!isMoyasarConfigured) {
        return NextResponse.json(
          createErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "External payment provider (Moyasar) is NOT_CONFIGURED in staging. Real payment gateway credentials pending Phase 12 onboarding."
          ),
          { status: 503 }
        );
      }
    }

    // Process payment success through backend verification
    const result = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOCK",
      providerReference: `mock_txn_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      amountMinor: order.totalMinor,
      currency: order.currency,
    });

    return NextResponse.json(createSuccessResponse(result.order), { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err.message || "Failed to process payment"),
      { status: 500 }
    );
  }
}
