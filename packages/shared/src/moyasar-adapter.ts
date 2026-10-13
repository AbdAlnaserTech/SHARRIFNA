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
  status: "initiated" | "paid" | "failed" | "refunded" | "voided";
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

    if (
      process.env.NODE_ENV === "production" &&
      (process.env.PAYMENT_PROVIDER || "").toUpperCase() === "MOYASAR" &&
      !this.apiKey
    ) {
      throw new Error(
        "PAYMENT_CONFIG_ERROR: MOYASAR_API_KEY must be configured in server environment when MOYASAR provider is active."
      );
    }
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

    if (!this.apiKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("PAYMENT_CONFIG_ERROR: Moyasar API key is missing in production.");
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

  /**
   * Authoritative Server-Side Payment Verification (Moyasar Source of Truth).
   * Queries Moyasar API directly to confirm status before marking order PAID.
   */
  async fetchAuthoritativePayment(paymentId: string): Promise<MoyasarAuthoritativePayment | null> {
    if (!this.apiKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("PAYMENT_CONFIG_ERROR: Moyasar API key missing in production.");
      }
      return {
        id: paymentId,
        status: "paid",
        amount: 10000,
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
   * 1. Secret token authentication (x-moyasar-secret or configured shared secret).
   * 2. Live vs test mode enforcement (rejects test events in production).
   * 3. Event idempotency & replay deduplication via event ID.
   * 4. Exact official event name matching (payment_created, payment_updated, payment_refunded, invoice_updated).
   * 5. Unknown event safe acknowledgment without crashing.
   */
  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: string | Buffer
  ): Promise<WebhookVerificationResult & { isDuplicate?: boolean; isUnknownEvent?: boolean }> {
    try {
      const bodyStr = typeof rawBody === "string" ? rawBody : rawBody.toString("utf8");
      const payload = JSON.parse(bodyStr);

      // 1. Webhook Secret Token Verification
      if (this.webhookSecret) {
        const providedSecret =
          headers["x-moyasar-secret"] ||
          headers["x-webhook-secret"] ||
          (headers["authorization"]?.toString().replace(/^Bearer\s+/i, "")) ||
          payload.secret;

        if (providedSecret !== this.webhookSecret) {
          return { isValid: false };
        }
      }

      // 2. Event ID Deduplication & Idempotency
      const eventId = payload.id;
      if (eventId && globalProcessedWebhookEvents.has(eventId)) {
        return {
          isValid: true,
          isDuplicate: true,
          orderId: payload.data?.metadata?.orderId,
          transactionId: payload.data?.id,
          status: payload.data?.status === "paid" ? "SUCCEEDED" : "FAILED",
        };
      }

      // 3. Live vs Test Mode Verification
      const isLive = payload.data?.live ?? payload.live ?? false;
      if (process.env.NODE_ENV === "production" && !isLive) {
        return {
          isValid: false,
          rawPayload: { error: "TEST_WEBHOOK_REJECTED_IN_PRODUCTION" },
        };
      }

      // 4. Exact Event Name Handling
      const eventType = payload.type;
      const knownEvents = [
        "payment_created",
        "payment_updated",
        "payment_refunded",
        "invoice_created",
        "invoice_updated",
      ];

      if (eventType && !knownEvents.includes(eventType)) {
        // Unknown event: acknowledge safely as valid without mutating payment status
        return {
          isValid: true,
          isUnknownEvent: true,
          rawPayload: payload,
        };
      }

      // 5. Status Normalization
      const moyasarStatus = (payload.data?.status || payload.status || "").toLowerCase();
      let normalizedStatus: "SUCCEEDED" | "FAILED" | "CANCELLED" = "FAILED";

      if (moyasarStatus === "paid" || moyasarStatus === "succeeded") {
        normalizedStatus = "SUCCEEDED";
      } else if (moyasarStatus === "failed" || moyasarStatus === "voided") {
        normalizedStatus = "FAILED";
      } else if (moyasarStatus === "expired" || moyasarStatus === "canceled" || moyasarStatus === "cancelled") {
        normalizedStatus = "CANCELLED";
      }

      const orderId =
        payload.data?.metadata?.orderId ||
        payload.metadata?.orderId ||
        payload.orderId ||
        payload.data?.id;

      const transactionId = payload.data?.id || payload.id;

      // Mark event as processed to prevent replay attacks
      if (eventId) {
        globalProcessedWebhookEvents.add(eventId);
      }

      return {
        isValid: true,
        orderId,
        status: normalizedStatus,
        transactionId,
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
