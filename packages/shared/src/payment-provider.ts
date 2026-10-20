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

/**
 * Saudi Arabia 15% Value Added Tax (VAT) Calculation Standard
 * Enforces ZATCA-compliant 15% VAT on service fees and ticketing items.
 */
export interface SaudiVatBreakdown {
  subtotalMinor: number;
  platformFeeMinor: number;
  vatRate: number; // 0.15 (15%)
  vatMinor: number;
  totalMinor: number;
}

export function calculateSaudiOrderPricing(
  subtotalMinor: number,
  platformFeePercentage: number = 0.05
): SaudiVatBreakdown {
  const platformFeeMinor = Math.round(subtotalMinor * platformFeePercentage);
  const vatMinor = Math.round(platformFeeMinor * 0.15); // 15% VAT on platform service fee
  const totalMinor = subtotalMinor + platformFeeMinor + vatMinor;

  return {
    subtotalMinor,
    platformFeeMinor,
    vatRate: 0.15,
    vatMinor,
    totalMinor,
  };
}

/**
 * Saudi B2C Tax Inclusive Breakdown (ZATCA compliant)
 * Calculates the net ticket price and the embedded 15% VAT component.
 */
export interface SaudiB2CTicketVatBreakdown {
  grossTicketMinor: number;
  netTicketMinor: number;
  vatMinor: number;
  vatRate: number; // 0.15
}

export function calculateSaudiB2CInclusiveVat(grossTicketMinor: number): SaudiB2CTicketVatBreakdown {
  const netTicketMinor = Math.round((grossTicketMinor * 100) / 115);
  const vatMinor = grossTicketMinor - netTicketMinor;

  return {
    grossTicketMinor,
    netTicketMinor,
    vatMinor,
    vatRate: 0.15,
  };
}

/**
 * Event Ticket Cancellation & Refund Policy Configuration
 */
export interface CancellationPolicyConfig {
  policyType: "FULL_REFUND" | "PARTIAL_REFUND" | "NO_REFUND" | "POLICY_PENDING";
  cutoffHoursBeforeEvent: number;
  cancellationFeeBps?: number;
  isRefundable: boolean;
}

export function getDefaultCancellationPolicy(): CancellationPolicyConfig {
  return {
    policyType: "POLICY_PENDING",
    cutoffHoursBeforeEvent: 24,
    cancellationFeeBps: 0,
    isRefundable: false,
  };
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
