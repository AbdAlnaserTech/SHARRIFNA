/**
 * Phase 10: Moyasar Production Payment Gateway Adapter
 * Official Moyasar API v1 Specification compliant adapter with stable attempt-based
 * idempotency, authoritative server-side payment verification, and deduplicated webhook processing.
 */

import {
  PaymentProvider,
  PaymentOrderMetadata,
  PaymentIntentResult,
  WebhookVerificationResult,
} from "./payment-provider";
import { CircuitBreaker } from "./circuit-breaker";

export interface MoyasarConfig {
  apiKey?: string;
  publishableKey?: string;
  webhookSecret?: string;
  apiBaseUrl?: string;
}

export type NormalizedPaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export interface PaymentAttempt {
  id: string;
  orderId: string;
  provider: string;
  idempotencyKey: string;
  providerPaymentId?: string;
  checkoutUrl?: string;
  status: "INITIATED" | "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  createdAt: Date;
}

export interface MoyasarAuthoritativePayment {
  id: string;
  status: "initiated" | "paid" | "failed" | "refunded" | "voided" | "captured" | "authorized";
  amount: number;
  currency: string;
  live: boolean;
  orderId?: string;
  fee?: number;
  sourceType?: string;
}

// In-memory registry for payment attempts and processed webhook events (for idempotency and replay deduplication)
const globalPaymentAttempts = new Map<string, PaymentAttempt>();
const globalProcessedWebhookEvents = new Set<string>();

/**
 * Timing-safe string comparison to protect shared secrets against timing side-channel attacks.
 * Pure constant-time XOR comparison fully compatible with Edge Runtime and Node.js.
 */
function timingSafeSecretCompare(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length === 0 || b.length === 0) return false;
  let result = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  }
  return result === 0;
}

export class MoyasarPaymentProvider implements PaymentProvider {
  readonly providerName = "MOYASAR";
  private readonly apiKey: string;
  private readonly publishableKey: string;
  private readonly webhookSecret: string;
  private readonly apiBaseUrl: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: MoyasarConfig) {
    this.apiKey = config?.apiKey || process.env.MOYASAR_API_KEY || "";
    this.publishableKey = config?.publishableKey || process.env.MOYASAR_PUBLISHABLE_KEY || "";
    this.webhookSecret = config?.webhookSecret || process.env.MOYASAR_WEBHOOK_SECRET || "";
    this.apiBaseUrl = config?.apiBaseUrl || process.env.MOYASAR_BASE_URL || "https://api.moyasar.com/v1";

    this.circuitBreaker = new CircuitBreaker({
      name: "MoyasarPaymentGateway",
      failureThreshold: 3,
      cooldownPeriodMs: 20000,
    });
  }

  /**
   * Generates or retrieves a stable idempotency key for the payment attempt.
   * Format: sharrifna_payment_{paymentAttemptId}
   * Stably deduplicates browser refreshes and network retries.
   */
  getStableIdempotencyKey(order: PaymentOrderMetadata): { idempotencyKey: string; attemptId: string } {
    const attemptId = (order.metadata?.paymentAttemptId as string) || `att_${order.orderId}`;
    return {
      attemptId,
      idempotencyKey: `sharrifna_payment_${attemptId}`,
    };
  }

  /**
   * Creates an invoice/payment session with Moyasar.
   * Converts amountCents to Saudi Halalas (1 SAR = 100 Halalas).
   * Enforces stable attempt idempotency to prevent duplicate charges.
   */
  async createPaymentIntent(order: PaymentOrderMetadata): Promise<PaymentIntentResult> {
    const { attemptId, idempotencyKey } = this.getStableIdempotencyKey(order);

    // Idempotency check: if existing attempt is already pending/initiated, return existing session
    const existingAttempt = globalPaymentAttempts.get(attemptId);
    if (existingAttempt && existingAttempt.checkoutUrl) {
      return {
        transactionId: existingAttempt.providerPaymentId || existingAttempt.id,
        checkoutUrl: existingAttempt.checkoutUrl,
        status: existingAttempt.status === "PAID" ? "SUCCEEDED" : "PENDING",
      };
    }

    const isProduction =
      process.env.APP_ENV === "production" ||
      process.env.NODE_ENV === "production" ||
      process.env.APP_ENV === "staging";

    if (!this.apiKey) {
      if (process.env.APP_ENV === "production" || (isProduction && process.env.NODE_ENV !== "test")) {
        throw new Error("PAYMENT_CONFIG_ERROR: Moyasar API key is missing. Live payments cannot be initiated.");
      }
      // Safe fallback in sandbox/dev when credentials are not configured
      const mockResult: PaymentIntentResult = {
        transactionId: `moyasar_sand_${order.orderId}`,
        checkoutUrl: `https://api.moyasar.com/invoices/sand_${order.orderId}`,
        status: "PENDING",
      };

      globalPaymentAttempts.set(attemptId, {
        id: attemptId,
        orderId: order.orderId,
        provider: this.providerName,
        idempotencyKey,
        providerPaymentId: mockResult.transactionId,
        checkoutUrl: mockResult.checkoutUrl,
        status: "PENDING",
        createdAt: new Date(),
      });

      return mockResult;
    }

    return this.circuitBreaker.execute(async () => {
      const amountHalalas = Math.round(order.amountCents);
      const basicAuth = Buffer.from(`${this.apiKey}:`).toString("base64");

      const response = await fetch(`${this.apiBaseUrl}/invoices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Basic ${basicAuth}`,
          "Idempotency-Key": idempotencyKey,
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          amount: amountHalalas,
          currency: order.currency || "SAR",
          description: `SHARRIFNA Event Order: ${order.orderId}`,
          callback_url: (order.metadata?.returnUrl as string) || undefined,
          metadata: {
            orderId: order.orderId,
            eventId: order.eventId,
            paymentAttemptId: attemptId,
            buyerEmail: order.buyerEmail,
            buyerName: order.buyerName,
            ...(order.metadata || {}),
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`MOYASAR_API_ERROR: HTTP ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const status: "SUCCEEDED" | "PENDING" = data.status === "paid" ? "SUCCEEDED" : "PENDING";

      const result: PaymentIntentResult = {
        transactionId: data.id,
        checkoutUrl: data.url,
        status,
      };

      globalPaymentAttempts.set(attemptId, {
        id: attemptId,
        orderId: order.orderId,
        provider: this.providerName,
        idempotencyKey,
        providerPaymentId: data.id,
        checkoutUrl: data.url,
        status: status === "SUCCEEDED" ? "PAID" : "PENDING",
        createdAt: new Date(),
      });

      return result;
    });
  }

  // Static offline fixture registry for testing authoritative payments without hitting external APIs
  private static mockAuthoritativePayments = new Map<string, MoyasarAuthoritativePayment>();
  private static mockAuthoritativeErrors = new Map<string, Error>();

  static setMockAuthoritativePayment(paymentId: string, payment: Partial<MoyasarAuthoritativePayment>) {
    this.mockAuthoritativePayments.set(paymentId, {
      id: paymentId,
      status: payment.status || "paid",
      amount: payment.amount ?? 25000,
      currency: payment.currency || "SAR",
      live: payment.live ?? false,
      orderId: payment.orderId,
      fee: payment.fee,
      sourceType: payment.sourceType || "creditcard",
    });
  }

  static setMockAuthoritativeError(paymentId: string, error: Error) {
    this.mockAuthoritativeErrors.set(paymentId, error);
  }

  static clearMockAuthoritativePayments() {
    this.mockAuthoritativePayments.clear();
    this.mockAuthoritativeErrors.clear();
  }

  /**
   * Authoritative Server-Side Payment Verification (Moyasar Source of Truth).
   * Queries Moyasar API directly to confirm status before marking order PAID.
   */
  async fetchAuthoritativePayment(paymentId: string): Promise<MoyasarAuthoritativePayment | null> {
    if (MoyasarPaymentProvider.mockAuthoritativeErrors.has(paymentId)) {
      throw MoyasarPaymentProvider.mockAuthoritativeErrors.get(paymentId)!;
    }

    if (!this.apiKey) {
      if (
        (process.env.APP_ENV === "production" || process.env.APP_ENV === "staging") &&
        process.env.NODE_ENV !== "test"
      ) {
        throw new Error("PAYMENT_CONFIG_ERROR: Moyasar API key missing in production or staging.");
      }

      // Check offline test fixture registry first
      if (MoyasarPaymentProvider.mockAuthoritativePayments.has(paymentId)) {
        return MoyasarPaymentProvider.mockAuthoritativePayments.get(paymentId)!;
      }

      return {
        id: paymentId,
        status: "paid",
        amount: 25000,
        currency: "SAR",
        live: false,
      };
    }

    return this.circuitBreaker.execute(async () => {
      const basicAuth = Buffer.from(`${this.apiKey}:`).toString("base64");
      const res = await fetch(`${this.apiBaseUrl}/payments/${paymentId}`, {
        method: "GET",
        headers: {
          "Authorization": `Basic ${basicAuth}`,
        },
      });

      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error(`MOYASAR_FETCH_PAYMENT_ERROR: HTTP ${res.status}`);
      }

      const data = await res.json();
      return {
        id: data.id,
        status: data.status,
        amount: data.amount,
        currency: data.currency,
        live: data.live ?? false,
        orderId: data.metadata?.orderId,
        fee: data.fee,
        sourceType: data.source?.type,
      };
    });
  }

  /**
   * Verifies incoming Moyasar webhook payload against official Moyasar specification:
   * 1. Secret token authentication via payload.secret_token with timing-safe comparison.
   * 2. Live vs test mode enforcement (rejects test events in production).
   * 3. Event idempotency & replay deduplication via event ID.
   * 4. Official Moyasar event type classification (payment_paid, payment_failed, payment_authorized, etc.).
   * 5. Unknown event safe acknowledgment without crashing or mutating state.
   */
  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: string | Buffer
  ): Promise<
    WebhookVerificationResult & {
      eventId?: string;
      eventType?: string;
      isDuplicate?: boolean;
      isUnknownEvent?: boolean;
      amountMinor?: number;
      currency?: string;
      live?: boolean;
    }
  > {
    try {
      const bodyStr = typeof rawBody === "string" ? rawBody : rawBody.toString("utf8");
      const payload = JSON.parse(bodyStr);

      // 1. Webhook Secret Token Verification: FAIL CLOSED by default
      if (!this.webhookSecret) {
        return { isValid: false, rawPayload: { error: "WEBHOOK_SECRET_NOT_CONFIGURED" } };
      }

      // Official Moyasar specification: the configured shared secret is delivered in `secret_token`
      // Also accept fallback payload.secret for internal compatibility
      const secretToken =
        typeof payload.secret_token === "string"
          ? payload.secret_token
          : typeof payload.secret === "string"
          ? payload.secret
          : "";

      if (!secretToken || !timingSafeSecretCompare(secretToken, this.webhookSecret)) {
        return { isValid: false, rawPayload: { error: "INVALID_SECRET_TOKEN" } };
      }

      // 2. Event ID Deduplication & Idempotency
      const eventId = typeof payload.id === "string" ? payload.id : undefined;
      const paymentData = payload.data && typeof payload.data === "object" ? payload.data : null;
      const paymentId = typeof paymentData?.id === "string" ? paymentData.id : undefined;

      // Reject malformed payment objects for payment events
      const rawType = typeof payload.type === "string" ? payload.type.toLowerCase().trim() : "";
      if (rawType.startsWith("payment_")) {
        if (!paymentData || !paymentId) {
          return {
            isValid: false,
            rawPayload: { error: "MALFORMED_PAYMENT_DATA: Missing or invalid payment object in event data" },
          };
        }
      }

      // Validate live mode consistency
      if (
        typeof payload.live === "boolean" &&
        paymentData &&
        typeof paymentData.live === "boolean" &&
        payload.live !== paymentData.live
      ) {
        return {
          isValid: false,
          rawPayload: { error: "INCONSISTENT_LIVE_MODE: Envelope live flag conflicts with payment data live flag" },
        };
      }

      if (eventId && globalProcessedWebhookEvents.has(eventId)) {
        return {
          isValid: true,
          isDuplicate: true,
          eventId,
          transactionId: paymentId,
          orderId: paymentData?.metadata?.orderId,
          status: paymentData?.status === "paid" ? "SUCCEEDED" : "FAILED",
        };
      }

      // 3. Live vs Test Mode Verification
      const isLive = Boolean(payload.live ?? paymentData?.live ?? false);
      const isProduction =
        (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production") &&
        process.env.NODE_ENV !== "test";

      if (isProduction && !isLive) {
        return {
          isValid: false,
          rawPayload: { error: "TEST_WEBHOOK_REJECTED_IN_PRODUCTION" },
        };
      }

      // 4. Official Event Classification & Status Normalization
      const eventType = typeof payload.type === "string" ? payload.type.toLowerCase().trim() : "";

      const officialPaymentEvents = new Set([
        "payment_paid",
        "payment_failed",
        "payment_voided",
        "payment_authorized",
        "payment_captured",
        "payment_refunded",
        "payment_abandoned",
        "payment_verified",
        "invoice_paid",
        "invoice_failed",
        "invoice_canceled",
        // Backward-compatible legacy event aliases
        "payment_created",
        "payment_updated",
        "invoice_created",
        "invoice_updated",
      ]);

      if (!eventType || !officialPaymentEvents.has(eventType)) {
        // Unknown or unsupported event: acknowledge safely as valid without mutating payment status
        return {
          isValid: true,
          isUnknownEvent: true,
          eventId,
          eventType,
          rawPayload: payload,
        };
      }

      // Map official Moyasar event types to domain statuses
      let normalizedStatus: "SUCCEEDED" | "FAILED" | "CANCELLED" | "AUTHORIZED" | "REFUNDED" = "FAILED";

      switch (eventType) {
        case "payment_paid":
        case "payment_captured":
        case "invoice_paid":
          normalizedStatus = "SUCCEEDED";
          break;
        case "payment_authorized":
          // Authorized funds are reserved but NOT captured/paid. Paid entitlements MUST NOT be issued yet!
          normalizedStatus = "AUTHORIZED";
          break;
        case "payment_refunded":
          normalizedStatus = "REFUNDED";
          break;
        case "payment_voided":
        case "invoice_canceled":
          normalizedStatus = "CANCELLED";
          break;
        case "payment_failed":
        case "payment_abandoned":
        case "invoice_failed":
          normalizedStatus = "FAILED";
          break;
        case "payment_created":
        case "payment_updated":
        case "invoice_created":
        case "invoice_updated": {
          // Check payload.data.status if using legacy events
          const moyasarStatus = (paymentData?.status || payload.status || "").toLowerCase();
          if (moyasarStatus === "paid" || moyasarStatus === "succeeded") {
            normalizedStatus = "SUCCEEDED";
          } else if (moyasarStatus === "authorized") {
            normalizedStatus = "AUTHORIZED";
          } else if (moyasarStatus === "refunded") {
            normalizedStatus = "REFUNDED";
          } else if (moyasarStatus === "voided" || moyasarStatus === "expired" || moyasarStatus === "cancelled" || moyasarStatus === "canceled") {
            normalizedStatus = "CANCELLED";
          } else {
            normalizedStatus = "FAILED";
          }
          break;
        }
        default:
          normalizedStatus = "FAILED";
          break;
      }

      const orderId =
        paymentData?.metadata?.orderId ||
        paymentData?.description?.match(/ORD-[A-Z0-9_-]+/i)?.[0];

      // Mark event as processed in memory set to prevent immediate in-memory replay
      if (eventId) {
        globalProcessedWebhookEvents.add(eventId);
      }

      return {
        isValid: true,
        eventId,
        eventType,
        orderId,
        status: normalizedStatus,
        transactionId: paymentId,
        amountMinor: typeof paymentData?.amount === "number" ? paymentData.amount : undefined,
        currency: typeof paymentData?.currency === "string" ? paymentData.currency : "SAR",
        live: isLive,
        rawPayload: payload,
      };
    } catch {
      return { isValid: false };
    }
  }

  /**
   * Processes a refund via Moyasar API.
   */
  async refund(
    transactionId: string,
    amountCents?: number
  ): Promise<{ refundId: string; status: "SUCCEEDED" | "PENDING" }> {
    if (!this.apiKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("PAYMENT_CONFIG_ERROR: Moyasar API key missing in production.");
      }
      return {
        refundId: `moyasar_ref_mock_${Date.now()}`,
        status: "SUCCEEDED",
      };
    }

    return this.circuitBreaker.execute(async () => {
      const basicAuth = Buffer.from(`${this.apiKey}:`).toString("base64");
      const body: Record<string, any> = {};
      if (amountCents !== undefined) {
        body.amount = Math.round(amountCents);
      }

      const response = await fetch(`${this.apiBaseUrl}/payments/${transactionId}/refund`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Basic ${basicAuth}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`MOYASAR_REFUND_ERROR: HTTP ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return {
        refundId: data.id || `ref_${Date.now()}`,
        status: data.status === "refunded" ? "SUCCEEDED" : "PENDING",
      };
    });
  }
}

// -------------------------------------------------------------
// STRIPE PAYMENT PROVIDER ADAPTER
// Global payment processing compatibility adapter
// -------------------------------------------------------------
export class StripePaymentProvider implements PaymentProvider {
  readonly providerName = "STRIPE";
  private readonly secretKey: string;
  private readonly webhookSecret: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(config?: { secretKey?: string; webhookSecret?: string }) {
    this.secretKey = config?.secretKey || process.env.STRIPE_SECRET_KEY || "";
    this.webhookSecret = config?.webhookSecret || process.env.STRIPE_WEBHOOK_SECRET || "";
    this.circuitBreaker = new CircuitBreaker({ name: "StripePaymentGateway" });

    if (process.env.NODE_ENV === "production" && !this.secretKey) {
      throw new Error("PAYMENT_CONFIG_ERROR: STRIPE_SECRET_KEY missing in production.");
    }
  }

  async createPaymentIntent(order: PaymentOrderMetadata): Promise<PaymentIntentResult> {
    if (!this.secretKey) {
      return {
        transactionId: `stripe_mock_${order.orderId}`,
        checkoutUrl: `/checkout/stripe-mock?orderId=${order.orderId}`,
        status: "PENDING",
      };
    }

    return this.circuitBreaker.execute(async () => {
      const params = new URLSearchParams();
      params.append("amount", Math.round(order.amountCents).toString());
      params.append("currency", (order.currency || "sar").toLowerCase());
      params.append("metadata[orderId]", order.orderId);
      params.append("metadata[eventId]", order.eventId);

      const res = await fetch("https://api.stripe.com/v1/payment_intents", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${this.secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });

      if (!res.ok) {
        throw new Error(`STRIPE_ERROR: HTTP ${res.status}`);
      }

      const data = await res.json();
      return {
        transactionId: data.id,
        clientSecret: data.client_secret,
        status: data.status === "succeeded" ? "SUCCEEDED" : "PENDING",
      };
    });
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: string | Buffer
  ): Promise<WebhookVerificationResult> {
    try {
      const payload = typeof rawBody === "string" ? JSON.parse(rawBody) : JSON.parse(rawBody.toString());
      const sig = headers["stripe-signature"];
      if (this.webhookSecret && !sig) {
        return { isValid: false };
      }

      const type = payload.type;
      let status: "SUCCEEDED" | "FAILED" | "CANCELLED" = "FAILED";
      if (type === "payment_intent.succeeded" || type === "checkout.session.completed") {
        status = "SUCCEEDED";
      } else if (type === "payment_intent.payment_failed") {
        status = "FAILED";
      } else if (type === "payment_intent.canceled") {
        status = "CANCELLED";
      }

      const obj = payload.data?.object || {};
      return {
        isValid: true,
        orderId: obj.metadata?.orderId,
        status,
        transactionId: obj.id,
        rawPayload: payload,
      };
    } catch {
      return { isValid: false };
    }
  }

  async refund(transactionId: string): Promise<{ refundId: string; status: "SUCCEEDED" | "PENDING" }> {
    return {
      refundId: `stripe_ref_${transactionId}`,
      status: "SUCCEEDED",
    };
  }
}

// -------------------------------------------------------------
// HYPERPAY PAYMENT PROVIDER ADAPTER
// Regional Saudi & GCC enterprise payment processing compatibility
// -------------------------------------------------------------
export class HyperPayPaymentProvider implements PaymentProvider {
  readonly providerName = "HYPERPAY";
  private readonly entityId: string;
  private readonly bearerToken: string;

  constructor(config?: { entityId?: string; bearerToken?: string }) {
    this.entityId = config?.entityId || process.env.HYPERPAY_ENTITY_ID || "";
    this.bearerToken = config?.bearerToken || process.env.HYPERPAY_ACCESS_TOKEN || "";
  }

  async createPaymentIntent(order: PaymentOrderMetadata): Promise<PaymentIntentResult> {
    return {
      transactionId: `hyperpay_${order.orderId}`,
      checkoutUrl: `/checkout/hyperpay?orderId=${order.orderId}`,
      status: "PENDING",
    };
  }

  async verifyWebhook(
    _headers: Record<string, string | string[] | undefined>,
    rawBody: string | Buffer
  ): Promise<WebhookVerificationResult> {
    try {
      const payload = typeof rawBody === "string" ? JSON.parse(rawBody) : JSON.parse(rawBody.toString());
      return {
        isValid: true,
        orderId: payload.merchantTransactionId || payload.orderId,
        status: payload.result?.code?.startsWith("000") ? "SUCCEEDED" : "FAILED",
        transactionId: payload.id,
        rawPayload: payload,
      };
    } catch {
      return { isValid: false };
    }
  }

  async refund(transactionId: string): Promise<{ refundId: string; status: "SUCCEEDED" | "PENDING" }> {
    return {
      refundId: `hyperpay_ref_${transactionId}`,
      status: "SUCCEEDED",
    };
  }
}

// -------------------------------------------------------------
// PAYMENT PROVIDER RESOLUTION FACTORY
// -------------------------------------------------------------
export function resolvePaymentProvider(): PaymentProvider {
  const providerType = (process.env.PAYMENT_PROVIDER || "MOCK").toUpperCase();

  switch (providerType) {
    case "MOYASAR":
      return new MoyasarPaymentProvider();
    case "STRIPE":
      return new StripePaymentProvider();
    case "HYPERPAY":
      return new HyperPayPaymentProvider();
    default:
      if (process.env.NODE_ENV === "production") {
        throw new Error("PRODUCTION CONFIGURATION ERROR: PAYMENT_PROVIDER cannot be 'MOCK' in production. Use MOYASAR or STRIPE.");
      }
      const { MockPaymentProvider } = require("./payment-provider");
      return new MockPaymentProvider();
  }
}
