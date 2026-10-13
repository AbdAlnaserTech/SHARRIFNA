import { describe, it, expect } from "vitest";
import { MockPaymentProvider } from "@sharrifna/shared/payment-provider";
import { MockAIProviderAdapter, DEFAULT_MODEL_REGISTRY } from "@sharrifna/shared/ai-gateway";

describe("Decoupled Provider Adapters (Payment & AI)", () => {
  it("executes mock payment intent without vendor lock-in", async () => {
    const paymentProvider = new MockPaymentProvider();
    expect(paymentProvider.providerName).toBe("MOCK");

    const intent = await paymentProvider.createPaymentIntent({
      orderId: "ord_123",
      eventId: "evt_456",
      amountCents: 5000,
      currency: "SAR",
      buyerEmail: "buyer@example.com",
      buyerName: "Ahmed Ali",
    });

    expect(intent.status).toBe("PENDING");
    expect(intent.transactionId).toContain("mock_txn_");
    expect(intent.checkoutUrl).toContain("orderId=ord_123");

    // Test Webhook Verification
    const webhookRes = await paymentProvider.verifyWebhook({}, JSON.stringify({ orderId: "ord_123", status: "SUCCEEDED" }));
    expect(webhookRes.isValid).toBe(true);
    expect(webhookRes.orderId).toBe("ord_123");
  });

  it("executes AI text generation via decoupled gateway adapter", async () => {
    const aiAdapter = new MockAIProviderAdapter();
    expect(aiAdapter.providerName).toBe("MOCK");

    const result = await aiAdapter.generateText({
      operation: "POETIC_COPY",
      prompt: "حفل زفاف راقٍ لأحمد وسارة",
      language: "ar",
    });

    expect(result.operation).toBe("POETIC_COPY");
    expect(result.result).toContain("نتشرف بدعوتكم");
    expect(result.creditCost).toBe(1);
    expect(DEFAULT_MODEL_REGISTRY[result.modelUsed]).toBeDefined();
  });
});
