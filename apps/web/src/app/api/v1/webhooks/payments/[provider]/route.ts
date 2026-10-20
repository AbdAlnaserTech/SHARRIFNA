import { NextResponse } from "next/server";
import {
  getOrderByReference,
  getOrderById,
  processVerifiedPaymentSuccess,
  processPaymentFailure,
  cancelOrder,
  processPaymentRefund,
} from "@sharrifna/database";
import { MockPaymentProvider, MoyasarPaymentProvider, logger } from "@sharrifna/shared";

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

  const upperProvider = provider.toUpperCase();
  let isValid = false;
  let parsedPayload: any = null;

  if (upperProvider === "MOCK") {
    const mockProvider = new MockPaymentProvider();
    const result = await mockProvider.verifyWebhook(headersObj, rawBody);
    isValid = result.isValid;
    parsedPayload = {
      orderReference: result.orderId,
      status: result.status,
      transactionId: result.transactionId,
      rawPayload: result.rawPayload,
    };
  } else if (upperProvider === "MOYASAR") {
    const moyasar = new MoyasarPaymentProvider();
    const result = await moyasar.verifyWebhook(headersObj, rawBody);

    if (!result.isValid) {
      logger.warn("Moyasar webhook verification failed", { provider: upperProvider });
      return NextResponse.json(
        { error: "INVALID_SIGNATURE: Moyasar webhook signature verification failed" },
        { status: 401 }
      );
    }

    if (result.isDuplicate) {
      logger.info("Moyasar webhook duplicate event received; returning safe idempotency acknowledgment", {
        eventId: (result.rawPayload as any)?.id,
      });
      return NextResponse.json({ received: true, duplicate: true, alreadyProcessed: true }, { status: 200 });
    }

    if (result.isUnknownEvent) {
      logger.info("Moyasar webhook unknown event acknowledged safely", {
        type: (result.rawPayload as any)?.type,
      });
      return NextResponse.json({ received: true, unknownEvent: true }, { status: 200 });
    }

    isValid = true;
    const rawData = (result.rawPayload as any)?.data || result.rawPayload || {};
    parsedPayload = {
      orderReference: result.orderId,
      status: result.status,
      transactionId: result.transactionId || rawData.id,
      rawPayload: result.rawPayload,
      eventType: (result.rawPayload as any)?.type,
      amountMinor: rawData.amount,
      currency: rawData.currency || "SAR",
    };
  } else {
    return NextResponse.json({ error: `Unsupported payment webhook provider: ${provider}` }, { status: 400 });
  }

  if (!isValid || !parsedPayload || !parsedPayload.orderReference) {
    return NextResponse.json({ error: "INVALID_SIGNATURE: Webhook signature verification failed" }, { status: 401 });
  }

  // Authoritative Order Resolution (checks by publicReference or primary key UUID)
  let order = await getOrderByReference(parsedPayload.orderReference);
  if (!order) {
    order = await getOrderById(parsedPayload.orderReference);
  }

  if (!order) {
    logger.warn("Payment webhook order not found", { orderReference: parsedPayload.orderReference, provider: upperProvider });
    return NextResponse.json({ error: "ORDER_NOT_FOUND" }, { status: 404 });
  }

  // Handle Refund Event
  if (parsedPayload.eventType === "payment_refunded" || parsedPayload.status === "REFUNDED") {
    await processPaymentRefund({
      orderId: order.id,
      refundAmountMinor: parsedPayload.amountMinor || order.totalMinor,
      reason: "Refunded via payment gateway webhook",
    });
    return NextResponse.json({ received: true, status: "REFUNDED", orderReference: order.publicReference });
  }

  // Handle Cancellation / Expiration Event
  if (parsedPayload.status === "CANCELLED") {
    await cancelOrder(order.id, "Payment cancelled by provider or customer");
    return NextResponse.json({ received: true, status: "CANCELLED", orderReference: order.publicReference });
  }

  // Handle Payment Succeeded -> Atomically transition order and issue E-tickets
  if (parsedPayload.status === "SUCCEEDED") {
    const result = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: upperProvider,
      providerReference: parsedPayload.transactionId || `webhook_tx_${Date.now()}`,
      amountMinor: parsedPayload.amountMinor || order.totalMinor,
      currency: parsedPayload.currency || order.currency,
    });

    logger.info("Payment confirmed via webhook; tickets issued atomically", {
      orderId: order.id,
      orderReference: order.publicReference,
      alreadyProcessed: result.alreadyProcessed,
    });

    return NextResponse.json({
      received: true,
      orderReference: order.publicReference,
      alreadyProcessed: result.alreadyProcessed,
      status: "PAID",
    });
  }

  // Handle Payment Failed -> Release inventory reservation
  await processPaymentFailure({
    orderId: order.id,
    provider: upperProvider,
    providerReference: parsedPayload.transactionId,
    errorMessage: parsedPayload.errorMessage || "Payment declined or failed via webhook",
  });

  return NextResponse.json({ received: true, status: "FAILED", orderReference: order.publicReference });
}
