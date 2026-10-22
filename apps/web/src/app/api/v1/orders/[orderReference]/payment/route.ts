import { NextResponse } from "next/server";
import { getOrderByReference, processVerifiedPaymentSuccess, processPaymentFailure } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse, MoyasarPaymentProvider } from "@sharrifna/shared";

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
      await processPaymentFailure({
        orderId: order.id,
        provider: "MOYASAR",
        providerReference: `fail_${Date.now()}`,
        errorMessage: "Simulated payment failure or card declined",
      });
      return NextResponse.json(createErrorResponse("PAYMENT_FAILED", "Payment was declined by provider"), {
        status: 402,
      });
    }

    const isMoyasarConfigured = Boolean(
      process.env.MOYASAR_API_KEY ||
      (process.env.PAYMENT_PROVIDER === "MOYASAR" && process.env.PAYMENT_API_KEY)
    );

    // Live Moyasar Payment Gateway Session Initiation
    if (isMoyasarConfigured) {
      try {
        const moyasar = new MoyasarPaymentProvider();
        const intent = await moyasar.createPaymentIntent({
          orderId: order.publicReference,
          eventId: order.eventId,
          amountCents: order.totalMinor,
          currency: order.currency,
          buyerEmail: order.buyerEmail,
          buyerName: order.buyerName,
          metadata: {
            orderId: order.id,
            orderReference: order.publicReference,
            returnUrl: body.returnUrl || `${process.env.NEXT_PUBLIC_APP_URL || "https://sharrifna.vercel.app"}/orders/${order.publicReference}`,
          },
        });

        return NextResponse.json(
          createSuccessResponse({
            order,
            checkoutUrl: intent.checkoutUrl,
            transactionId: intent.transactionId,
            status: intent.status,
          })
        );
      } catch (moyasarErr: any) {
        return NextResponse.json(
          createErrorResponse("PAYMENT_FAILED", `Moyasar session initiation failed: ${moyasarErr.message}`),
          { status: 502 }
        );
      }
    }

    // In staging / production, mock provider success paths must NOT be executed silently
    if (
      (process.env.APP_ENV === "staging" ||
        process.env.NODE_ENV === "production" ||
        process.env.APP_ENV === "production") &&
      process.env.NODE_ENV !== "test"
    ) {
      return NextResponse.json(
        createErrorResponse(
          "SERVICE_UNAVAILABLE",
          "External payment provider (Moyasar) is NOT_CONFIGURED. Real payment gateway credentials pending production onboarding."
        ),
        { status: 503 }
      );
    }

    // Process test payment success (dev/test only)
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
