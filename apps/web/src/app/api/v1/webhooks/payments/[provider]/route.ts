import { NextResponse } from "next/server";
import { getOrderByReference, processVerifiedPaymentSuccess, processPaymentFailure } from "@sharrifna/database";
import { MockPaymentProvider } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ provider: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const { provider } = await params;
  const rawBody = await request.text();
  const headersObj: Record<string, string> = {};
  request.headers.forEach((v, k) => {
    headersObj[k.toLowerCase()] = v;
  });

  // Security check: Provider selection abstraction
  let isValid = false;
  let parsedPayload: any = null;

  if (provider.toUpperCase() === "MOCK") {
    const mockProvider = new MockPaymentProvider();
    const result = await mockProvider.verifyWebhook(headersObj, rawBody);
    isValid = result.isValid;
    parsedPayload = result.rawPayload;
  } else {
    // Other providers reserved for production configuration
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  if (!isValid || !parsedPayload || !parsedPayload.orderReference) {
    return NextResponse.json({ error: "INVALID_SIGNATURE: Webhook signature verification failed" }, { status: 401 });
  }

  const order = await getOrderByReference(parsedPayload.orderReference);
  if (!order) {
    return NextResponse.json({ error: "ORDER_NOT_FOUND" }, { status: 404 });
  }

  // Idempotent processing: Repeated webhooks must not double process
  if (parsedPayload.status === "SUCCEEDED") {
    const result = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: provider.toUpperCase(),
      providerReference: parsedPayload.transactionId || `webhook_tx_${Date.now()}`,
      amountMinor: parsedPayload.amountMinor || order.totalMinor,
      currency: parsedPayload.currency || order.currency,
    });

    return NextResponse.json({
      received: true,
      orderReference: order.publicReference,
      alreadyProcessed: result.alreadyProcessed,
    });
  } else {
    await processPaymentFailure({
      orderId: order.id,
      provider: provider.toUpperCase(),
      providerReference: parsedPayload.transactionId,
      errorMessage: parsedPayload.errorMessage || "Payment failed via webhook",
    });

    return NextResponse.json({ received: true, status: "FAILED" });
  }
}
