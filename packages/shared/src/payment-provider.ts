// Core Domain Payment Entities
export interface PaymentOrderMetadata {
  orderId: string;
  eventId: string;
  amountCents: number;
  currency: string;
  buyerEmail: string;
  buyerName: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentIntentResult {
  clientSecret?: string;
  checkoutUrl?: string;
  transactionId: string;
  status: "PENDING" | "REQUIRES_ACTION" | "SUCCEEDED";
}

export interface WebhookVerificationResult {
  isValid: boolean;
  orderId?: string;
  status?: "SUCCEEDED" | "FAILED" | "CANCELLED";
  transactionId?: string;
  rawPayload?: unknown;
}

// PaymentProvider Interface Adapter
export interface PaymentProvider {
  readonly providerName: string;
  createPaymentIntent(order: PaymentOrderMetadata): Promise<PaymentIntentResult>;
  verifyWebhook(headers: Record<string, string | string[] | undefined>, rawBody: string | Buffer): Promise<WebhookVerificationResult>;
  refund(transactionId: string, amountCents?: number): Promise<{ refundId: string; status: "SUCCEEDED" | "PENDING" }>;
}

// Safe Mock Provider Adapter for Local Development & Testing
export class MockPaymentProvider implements PaymentProvider {
  readonly providerName = "MOCK";

  async createPaymentIntent(order: PaymentOrderMetadata): Promise<PaymentIntentResult> {
    return {
      transactionId: `mock_txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      checkoutUrl: `/checkout/mock?orderId=${order.orderId}&amount=${order.amountCents}`,
      status: "PENDING",
    };
  }

  async verifyWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: string | Buffer
  ): Promise<WebhookVerificationResult> {
    try {
      const payload = typeof rawBody === "string" ? JSON.parse(rawBody) : JSON.parse(rawBody.toString());
      return {
        isValid: true,
        orderId: payload.orderId ?? "mock_order_123",
        status: payload.status ?? "SUCCEEDED",
        transactionId: payload.transactionId ?? `mock_txn_${Date.now()}`,
        rawPayload: payload,
      };
    } catch {
      return { isValid: false };
    }
  }

  async refund(transactionId: string, amountCents?: number): Promise<{ refundId: string; status: "SUCCEEDED" | "PENDING" }> {
    return {
      refundId: `mock_ref_${Date.now()}`,
      status: "SUCCEEDED",
    };
  }
}
