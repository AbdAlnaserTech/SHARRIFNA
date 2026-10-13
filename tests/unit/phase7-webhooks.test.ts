import { describe, it, expect } from "vitest";
import {
  canTransitionStatus,
  STATUS_PRECEDENCE,
  MockWhatsAppProvider,
  MockSMSProvider,
  MockEmailProvider,
} from "@sharrifna/shared";

describe("Phase 7: Webhook State Precedence & Out-of-Order Delivery Protection", () => {
  it("allows standard forward status transitions (PENDING -> QUEUED -> SENT -> DELIVERED -> READ)", () => {
    expect(canTransitionStatus("PENDING", "QUEUED")).toBe(true);
    expect(canTransitionStatus("QUEUED", "SENT")).toBe(true);
    expect(canTransitionStatus("SENT", "DELIVERED")).toBe(true);
    expect(canTransitionStatus("DELIVERED", "READ")).toBe(true);
    expect(canTransitionStatus("READ", "READ")).toBe(true);
  });

  it("strictly prevents status regression when out-of-order events arrive", () => {
    // If message is already READ, an out-of-order SENT or DELIVERED event must be rejected
    expect(canTransitionStatus("READ", "SENT")).toBe(false);
    expect(canTransitionStatus("READ", "DELIVERED")).toBe(false);
    expect(canTransitionStatus("READ", "QUEUED")).toBe(false);

    // If message is DELIVERED, an out-of-order SENT event must be rejected
    expect(canTransitionStatus("DELIVERED", "SENT")).toBe(false);
    expect(canTransitionStatus("DELIVERED", "QUEUED")).toBe(false);
  });

  it("never overwrites terminal failure states (FAILED / BOUNCED) with earlier states", () => {
    expect(canTransitionStatus("FAILED", "SENT")).toBe(false);
    expect(canTransitionStatus("FAILED", "QUEUED")).toBe(false);
    expect(canTransitionStatus("BOUNCED", "SENT")).toBe(false);
  });

  it("normalizes provider webhooks correctly across all mock adapters", () => {
    const wa = new MockWhatsAppProvider();
    const sms = new MockSMSProvider();
    const email = new MockEmailProvider();

    const normalizedWa = wa.normalizeWebhook({
      eventId: "evt_123",
      providerMessageId: "msg_wa_456",
      status: "DELIVERED",
      occurredAt: "2026-10-12T00:00:00Z",
    });

    expect(normalizedWa).not.toBeNull();
    expect(normalizedWa?.provider).toBe("MOCK_WHATSAPP");
    expect(normalizedWa?.providerMessageId).toBe("msg_wa_456");
    expect(normalizedWa?.status).toBe("DELIVERED");

    const normalizedSms = sms.normalizeWebhook({
      providerMessageId: "msg_sms_789",
      status: "SENT",
    });
    expect(normalizedSms?.provider).toBe("MOCK_SMS");

    const normalizedEmail = email.normalizeWebhook({
      providerMessageId: "msg_email_001",
      status: "READ",
    });
    expect(normalizedEmail?.provider).toBe("MOCK_EMAIL");
    expect(normalizedEmail?.status).toBe("READ");
  });
});
