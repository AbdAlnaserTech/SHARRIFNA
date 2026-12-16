import { NextResponse } from "next/server";
import {
  findPaymentByProviderReference,
  getOrderByReference,
  getOrderById,
  processVerifiedPaymentSuccess,
  processPaymentFailure,
  cancelOrder,
  processPaymentRefund,
  recordPaymentWebhookEventDurable,
  getSubscriptionInvoiceByReference,
  processSubscriptionPaymentSuccess,
  processSubscriptionPaymentFailure,
} from "@sharrifna/database";
import { MoyasarPaymentProvider, logger } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ provider: string }>;
}

// Prohibited test, mock, and simulated payment provider aliases.
// FAIL-CLOSED: Simulated payment webhooks are permanently prohibited on public HTTP endpoints.
const PROHIBITED_TEST_PROVIDERS = new Set([
  "MOCK",
  "SIMULATED",
  "SANDBOX",
  "TEST",
  "DEV",
  "DEBUG",
  "FAKE",
  "LOCAL",
  "TESTING",
]);

export async function POST(request: Request, { params }: RouteParams) {
  const { provider } = await params;
  const rawBody = await request.text();
  const headersObj: Record<string, string> = {};
  request.headers.forEach((v, k) => {
    headersObj[k.toLowerCase()] = v;
  });

  const normalizedProvider = (provider || "").trim().toUpperCase();

  // 1. FAIL-CLOSED: Simulated, mock, and test payment providers are strictly prohibited
  // from public HTTP webhook endpoints. Simulated sandbox checkouts must strictly use
  // the authenticated/loopback-gated /api/v1/orders/[orderReference]/payment endpoint.
  if (
    PROHIBITED_TEST_PROVIDERS.has(normalizedProvider) ||
    normalizedProvider.includes("MOCK") ||
    normalizedProvider.includes("SIMULAT") ||
    normalizedProvider.includes("SANDBOX") ||
    normalizedProvider.includes("TEST") ||
    normalizedProvider.includes("FAKE") ||
    normalizedProvider.includes("LOCAL")
  ) {
    logger.warn("Security Alert: Attempted invocation of prohibited test/mock payment provider on public webhook endpoint", {
      provider: normalizedProvider,
      ip: headersObj["x-forwarded-for"] || headersObj["x-real-ip"] || "unknown",
    });
    return NextResponse.json(
      {
        error: "TEST_WEBHOOK_PROHIBITED: Mock, simulated, and test payment webhooks are permanently prohibited on public HTTP endpoints. Use authorized sandbox endpoints on loopback.",
        code: "TEST_PROVIDER_FORBIDDEN",
      },
      { status: 403 }
    );
  }

  // 2. Reject unsupported providers with 400 Bad Request
  if (normalizedProvider !== "MOYASAR") {
    logger.warn("Unsupported payment webhook provider requested", { provider: normalizedProvider });
    return NextResponse.json(
      {
        error: `Unsupported payment webhook provider: ${provider}`,
        code: "UNSUPPORTED_PROVIDER",
      },
      { status: 400 }
    );
  }

  // 3. Process Authentic Moyasar Webhook
  const moyasar = new MoyasarPaymentProvider();
  const result = await moyasar.verifyWebhook(headersObj, rawBody);

  if (!result.isValid) {
    logger.warn("Moyasar webhook verification failed", { provider: normalizedProvider });
    return NextResponse.json(
      { error: "INVALID_SECRET_TOKEN: Moyasar webhook secret token verification failed", code: "INVALID_SECRET_TOKEN" },
      { status: 401 }
    );
  }

  if (result.isDuplicate) {
    logger.info("Moyasar webhook duplicate event received; returning safe idempotency acknowledgment", {
      eventId: result.eventId || (result.rawPayload as any)?.id,
    });
    return NextResponse.json({ received: true, duplicate: true, alreadyProcessed: true }, { status: 200 });
  }

  if (result.isUnknownEvent) {
    logger.info("Moyasar webhook unknown event acknowledged safely", {
      type: result.eventType || (result.rawPayload as any)?.type,
    });
    return NextResponse.json({ received: true, unknownEvent: true }, { status: 200 });
  }

  const rawData = (result.rawPayload as any)?.data || result.rawPayload || {};
  const parsedPayload = {
    orderReference: result.orderId,
    status: result.status,
    transactionId: result.transactionId || rawData.id,
    eventId: result.eventId || (result.rawPayload as any)?.id,
    rawPayload: result.rawPayload,
    eventType: result.eventType || (result.rawPayload as any)?.type,
    amountMinor: typeof result.amountMinor === "number" ? result.amountMinor : (typeof rawData.amount === "number" ? rawData.amount : undefined),
    currency: result.currency || rawData.currency || "SAR",
    live: result.live ?? (result.rawPayload as any)?.live ?? false,
    errorMessage: rawData.message || rawData.fee_format || undefined,
  };

  if (!parsedPayload.orderReference) {
    return NextResponse.json(
      { error: "MISSING_ORDER_REFERENCE: Webhook payload missing orderReference", code: "MISSING_ORDER_REFERENCE" },
      { status: 400 }
    );
  }

  if (!parsedPayload.transactionId) {
    return NextResponse.json(
      { error: "MISSING_PAYMENT_ID: Webhook payload missing provider payment ID", code: "MISSING_PAYMENT_ID" },
      { status: 400 }
    );
  }

  // Durable Deduplication Check via Database Ledger (based on Webhook Event ID)
  const eventId = parsedPayload.eventId || parsedPayload.transactionId;
  if (eventId) {
    const dedupe = await recordPaymentWebhookEventDurable(
      normalizedProvider,
      eventId,
      parsedPayload.eventType,
      parsedPayload.rawPayload
    );
    if (dedupe.isDuplicate) {
      logger.info("Durable webhook event duplicate rejected safely", { provider: normalizedProvider, eventId });
      return NextResponse.json({ received: true, duplicate: true, alreadyProcessed: true }, { status: 200 });
    }
  }

  // Handle SaaS Subscription Invoices with authoritative Moyasar verification
  if (parsedPayload.orderReference.startsWith("sub_inv_")) {
    const subInvoice = await getSubscriptionInvoiceByReference(parsedPayload.orderReference);
    if (!subInvoice) {
      return NextResponse.json(
        { error: "SUBSCRIPTION_INVOICE_NOT_FOUND", code: "INVOICE_NOT_FOUND" },
        { status: 404 }
      );
    }

    if (parsedPayload.status === "SUCCEEDED") {
      let authoritativePayment = null;
      try {
        authoritativePayment = await moyasar.fetchAuthoritativePayment(parsedPayload.transactionId);
      } catch (err: any) {
        return NextResponse.json(
          { error: `GATEWAY_FETCH_FAILED: ${err.message}`, code: "GATEWAY_UNAVAILABLE" },
          { status: 502 }
        );
      }

      if (
        !authoritativePayment ||
        (authoritativePayment.status !== "paid" && authoritativePayment.status !== "captured")
      ) {
        return NextResponse.json(
          { error: "AUTHORITATIVE_STATUS_NOT_PAID", code: "PAYMENT_STATUS_INVALID" },
          { status: 409 }
        );
      }

      const isProdSub =
        (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production") &&
        process.env.NODE_ENV !== "test";
      if (isProdSub && !authoritativePayment.live) {
        return NextResponse.json(
          { error: "TEST_PAYMENT_IN_PRODUCTION", code: "INVALID_ENVIRONMENT" },
          { status: 400 }
        );
      }

      if (authoritativePayment.amount !== subInvoice.totalMinor) {
        return NextResponse.json(
          { error: "AMOUNT_MISMATCH", code: "AMOUNT_MISMATCH" },
          { status: 400 }
        );
      }

      if (
        authoritativePayment.currency.toUpperCase() !==
        (subInvoice.currency || "SAR").toUpperCase()
      ) {
        return NextResponse.json(
          { error: "CURRENCY_MISMATCH", code: "CURRENCY_MISMATCH" },
          { status: 400 }
        );
      }

      if (
        authoritativePayment.orderId &&
        authoritativePayment.orderId !== subInvoice.invoiceReference &&
        authoritativePayment.orderId !== subInvoice.id
      ) {
        return NextResponse.json(
          { error: "ORDER_MISMATCH", code: "ORDER_MISMATCH" },
          { status: 400 }
        );
      }

      const subResult = await processSubscriptionPaymentSuccess({
        invoiceReference: subInvoice.invoiceReference,
        provider: normalizedProvider,
        providerPaymentId: authoritativePayment.id,
      });
      return NextResponse.json({
        received: true,
        type: "SUBSCRIPTION",
        status: "ACTIVE",
        invoiceReference: subInvoice.invoiceReference,
        aiCreditsGranted: subResult.aiCreditsGranted,
      });
    } else if (parsedPayload.status === "FAILED" || parsedPayload.status === "CANCELLED") {
      await processSubscriptionPaymentFailure({
        invoiceReference: subInvoice.invoiceReference,
        reason: parsedPayload.errorMessage || "Subscription payment failed via gateway webhook",
      });
      return NextResponse.json({
        received: true,
        type: "SUBSCRIPTION",
        status: parsedPayload.status,
        invoiceReference: subInvoice.invoiceReference,
      });
    }
  }

  // Authoritative Order Resolution (checks by publicReference or primary key UUID)
  let order = await getOrderByReference(parsedPayload.orderReference);
  if (!order) {
    order = await getOrderById(parsedPayload.orderReference);
  }

  if (!order) {
    logger.warn("Payment webhook order not found", { orderReference: parsedPayload.orderReference, provider: normalizedProvider });
    return NextResponse.json({ error: "ORDER_NOT_FOUND", code: "ORDER_NOT_FOUND" }, { status: 404 });
  }

  // Handle Authorized (Funds Reserved but NOT Captured) -> Do NOT issue tickets
  if (parsedPayload.status === "AUTHORIZED") {
    logger.info("Moyasar payment authorized; awaiting capture before issuing tickets", {
      orderReference: order.publicReference,
      paymentId: parsedPayload.transactionId,
    });
    return NextResponse.json({
      received: true,
      status: "AUTHORIZED",
      orderReference: order.publicReference,
      ticketsIssued: 0,
      message: "Payment authorized; awaiting capture before issuing tickets",
    });
  }

  // Handle Refund Event
  if (parsedPayload.eventType === "payment_refunded" || (parsedPayload.status as string) === "REFUNDED") {
    const refundResult = await processPaymentRefund({
      orderId: order.id,
      refundAmountMinor: parsedPayload.amountMinor || order.totalMinor,
      reason: "Refunded via payment gateway webhook",
    });
    return NextResponse.json({
      received: true,
      status: refundResult.isPartial ? "PARTIALLY_REFUNDED" : "REFUNDED",
      orderReference: order.publicReference,
      isPartial: Boolean(refundResult.isPartial),
    });
  }

  // Handle Cancellation / Expiration Event
  if (parsedPayload.status === "CANCELLED") {
    await cancelOrder(order.id, "Payment cancelled by provider or customer");
    return NextResponse.json({ received: true, status: "CANCELLED", orderReference: order.publicReference });
  }

  // Handle Payment Succeeded -> Authoritative Server-to-Server Verification
  if (parsedPayload.status === "SUCCEEDED") {
    // 1. Mandatory S2S authoritative fetch directly from Moyasar Payments API
    let authoritativePayment = null;
    try {
      authoritativePayment = await moyasar.fetchAuthoritativePayment(parsedPayload.transactionId);
    } catch (err: any) {
      logger.error("Authoritative Moyasar payment fetch failed", {
        paymentId: parsedPayload.transactionId,
        error: err.message,
      });
      return NextResponse.json(
        { error: `GATEWAY_FETCH_FAILED: ${err.message}`, code: "GATEWAY_UNAVAILABLE" },
        { status: 502 }
      );
    }

    if (!authoritativePayment) {
      logger.error("Authoritative Moyasar payment not found on gateway", { paymentId: parsedPayload.transactionId });
      return NextResponse.json(
        { error: "AUTHORITATIVE_PAYMENT_NOT_FOUND: Gateway has no record of payment", code: "PAYMENT_NOT_FOUND" },
        { status: 404 }
      );
    }

    // 2. Authoritative Status Verification (must be confirmed paid or captured)
    if (authoritativePayment.status !== "paid" && authoritativePayment.status !== "captured") {
      logger.error("Authoritative payment status mismatch", {
        paymentId: parsedPayload.transactionId,
        gatewayStatus: authoritativePayment.status,
        expected: "paid",
      });
      return NextResponse.json(
        {
          error: `AUTHORITATIVE_STATUS_NOT_PAID: Gateway reports payment status as '${authoritativePayment.status}'`,
          code: "PAYMENT_STATUS_INVALID",
        },
        { status: 409 }
      );
    }

    // 3. Environment Check: Reject test payment in production
    const isProductionEnv =
      (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production") &&
      process.env.NODE_ENV !== "test";

    if (isProductionEnv && !authoritativePayment.live) {
      logger.error("Authoritative payment is not a live transaction in production environment", {
        paymentId: parsedPayload.transactionId,
      });
      return NextResponse.json(
        { error: "TEST_PAYMENT_IN_PRODUCTION: Authoritative payment is not live", code: "INVALID_ENVIRONMENT" },
        { status: 400 }
      );
    }

    // 4. Authoritative Amount Validation
    if (authoritativePayment.amount !== order.totalMinor) {
      logger.error("Authoritative payment amount mismatch", {
        orderId: order.id,
        orderTotalMinor: order.totalMinor,
        authoritativeAmount: authoritativePayment.amount,
      });
      return NextResponse.json(
        { error: "AMOUNT_MISMATCH: Authoritative amount does not match order total", code: "AMOUNT_MISMATCH" },
        { status: 400 }
      );
    }

    // 5. Authoritative Currency Validation
    if (authoritativePayment.currency.toUpperCase() !== order.currency.toUpperCase()) {
      logger.error("Authoritative payment currency mismatch", {
        orderId: order.id,
        orderCurrency: order.currency,
        authoritativeCurrency: authoritativePayment.currency,
      });
      return NextResponse.json(
        { error: "CURRENCY_MISMATCH: Authoritative currency does not match order currency", code: "CURRENCY_MISMATCH" },
        { status: 400 }
      );
    }

    // 6. Authoritative Order Association Validation (metadata MUST contain orderId)
    if (
      !authoritativePayment.orderId ||
      (authoritativePayment.orderId !== order.publicReference && authoritativePayment.orderId !== order.id)
    ) {
      logger.error("Authoritative payment order metadata mismatch", {
        orderId: order.id,
        orderPublicReference: order.publicReference,
        gatewayOrderId: authoritativePayment.orderId,
      });
      return NextResponse.json(
        { error: "ORDER_MISMATCH: Payment associated with a different order or missing order association", code: "ORDER_MISMATCH" },
        { status: 400 }
      );
    }

    // 7. Cross-Order Provider Payment ID Re-use Check
    const existingPayment = await findPaymentByProviderReference(
      normalizedProvider,
      authoritativePayment.id
    );

    if (existingPayment && existingPayment.orderId !== order.id) {
      logger.error("Provider payment ID already used on different order", {
        paymentId: authoritativePayment.id,
        existingOrderId: existingPayment.orderId,
        attemptedOrderId: order.id,
      });
      return NextResponse.json(
        { error: "PAYMENT_ID_ALREADY_USED: This payment ID was already used for another order", code: "PAYMENT_ID_ALREADY_USED" },
        { status: 409 }
      );
    }

    // 8. Atomically transition order and issue E-tickets
    const result = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: normalizedProvider,
      providerReference: authoritativePayment.id,
      amountMinor: authoritativePayment.amount,
      currency: authoritativePayment.currency,
    });

    logger.info("Payment confirmed via authoritative Moyasar verification; tickets issued atomically", {
      orderId: order.id,
      orderReference: order.publicReference,
      alreadyProcessed: result.alreadyProcessed,
    });

    return NextResponse.json({
      received: true,
      orderReference: order.publicReference,
      alreadyProcessed: result.alreadyProcessed,
      status: "PAID",
      tickets: result.tickets,
    });
  }

  // Handle Payment Failed -> Release inventory reservation
  await processPaymentFailure({
    orderId: order.id,
    provider: normalizedProvider,
    providerReference: parsedPayload.transactionId,
    errorMessage: parsedPayload.errorMessage || "Payment declined or failed via webhook",
  });

  return NextResponse.json({ received: true, status: "FAILED", orderReference: order.publicReference });
}
