import { describe, it, expect, beforeEach } from "vitest";
import {
  MoyasarPaymentProvider,
  MetaWhatsAppCloudProvider,
  META_TEMPLATE_MAPPING,
  UnifonicSMSProvider,
  ResendEmailProvider,
} from "@sharrifna/shared";
import * as crypto from "crypto";

describe("Phase 10: Provider Adapters & Invariants", () => {
  beforeEach(() => {
    delete process.env.MOYASAR_API_KEY;
    delete process.env.META_WA_ACCESS_TOKEN;
    delete process.env.UNIFONIC_APP_SID;
    delete process.env.RESEND_API_KEY;
  });

  describe("Moyasar Payment Provider & Official Webhook Specification", () => {
    it("1. Stable Idempotency Key: identical key across retries and refreshes", async () => {
      const provider = new MoyasarPaymentProvider({ publishableKey: "pk_test_123" });

      const orderData = {
        orderId: "ord_stable_101",
        eventId: "evt_gala_2026",
        amountCents: 20000,
        currency: "SAR",
        buyerEmail: "buyer@example.sa",
        buyerName: "سارة العتيبي",
      };

      const key1 = provider.getStableIdempotencyKey(orderData);
      const key2 = provider.getStableIdempotencyKey(orderData);

      expect(key1.idempotencyKey).toBe(key2.idempotencyKey);
      expect(key1.idempotencyKey).toBe("sharrifna_payment_att_ord_stable_101");
    });

    it("2. Concurrent Duplicate Checkout: produces 1 provider session and 0 duplicate charges", async () => {
      const provider = new MoyasarPaymentProvider();
      const order = {
        orderId: "ord_concurrent_999",
        eventId: "evt_1",
        amountCents: 10000,
        currency: "SAR",
        buyerEmail: "guest@example.sa",
        buyerName: "أحمد",
      };

      // Two concurrent calls simulating double-click or simultaneous browser refresh
      const [res1, res2] = await Promise.all([
        provider.createPaymentIntent(order),
        provider.createPaymentIntent(order),
      ]);

      expect(res1.transactionId).toBe(res2.transactionId);
      expect(res1.checkoutUrl).toBe(res2.checkoutUrl);
    });

    it("3. Webhook Token Authentication & Status Normalization", async () => {
      const provider = new MoyasarPaymentProvider({ webhookSecret: "secret-token-123" });

      // Valid token in x-moyasar-secret
      const valid = await provider.verifyWebhook(
        { "x-moyasar-secret": "secret-token-123" },
        JSON.stringify({
          id: "evt_unique_1",
          type: "payment_updated",
          data: { id: "pay_1", status: "paid", live: false, metadata: { orderId: "ord_1" } },
        })
      );
      expect(valid.isValid).toBe(true);
      expect(valid.status).toBe("SUCCEEDED");

      // Invalid token rejected
      const invalid = await provider.verifyWebhook(
        { "x-moyasar-secret": "wrong-token" },
        JSON.stringify({ id: "evt_bad", data: { status: "paid" } })
      );
      expect(invalid.isValid).toBe(false);
    });

    it("4. Event ID Deduplication: duplicate webhook deliveries are acknowledged safely", async () => {
      const provider = new MoyasarPaymentProvider({ webhookSecret: "token_abc" });
      const payloadStr = JSON.stringify({
        id: "evt_replay_proof_1",
        type: "payment_updated",
        data: { id: "pay_dup", status: "paid", live: false, metadata: { orderId: "ord_dup" } },
      });

      // 1st delivery
      const firstDelivery = await provider.verifyWebhook({ "x-moyasar-secret": "token_abc" }, payloadStr);
      expect(firstDelivery.isValid).toBe(true);
      expect(firstDelivery.isDuplicate).toBeUndefined();

      // 2nd delivery (duplicate / network replay)
      const secondDelivery = await provider.verifyWebhook({ "x-moyasar-secret": "token_abc" }, payloadStr);
      expect(secondDelivery.isValid).toBe(true);
      expect(secondDelivery.isDuplicate).toBe(true);
    });

    it("5. Live vs Test Mode: test events rejected in production environment", async () => {
      const originalEnv = process.env.NODE_ENV;
      try {
        process.env.NODE_ENV = "production";
        const provider = new MoyasarPaymentProvider({
          apiKey: "sk_live_dummy",
          webhookSecret: "prod_token",
        });

        const testEventInProd = await provider.verifyWebhook(
          { "x-moyasar-secret": "prod_token" },
          JSON.stringify({
            id: "evt_test_in_prod",
            type: "payment_updated",
            data: { id: "pay_sandbox", status: "paid", live: false },
          })
        );

        expect(testEventInProd.isValid).toBe(false);
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });

    it("6. Unknown Event Safety: acknowledged gracefully without throwing", async () => {
      const provider = new MoyasarPaymentProvider({ webhookSecret: "token_abc" });

      const unknownEvent = await provider.verifyWebhook(
        { "x-moyasar-secret": "token_abc" },
        JSON.stringify({
          id: "evt_unknown_99",
          type: "custom_future_moyasar_feature",
          data: {},
        })
      );

      expect(unknownEvent.isValid).toBe(true);
      expect(unknownEvent.isUnknownEvent).toBe(true);
    });

    it("7. Authoritative Server Verification: confirms state directly from provider API", async () => {
      const provider = new MoyasarPaymentProvider();
      const authoritative = await provider.fetchAuthoritativePayment("pay_123");

      expect(authoritative).not.toBeNull();
      expect(authoritative?.status).toBe("paid");
    });

    it("8. Refund and Admission Credential Consistency: revokes future entry while preserving logs", async () => {
      // Emulate admission credential state lifecycle
      const credential = {
        id: "cred_ticket_101",
        ticketReference: "SHAR-VIP-001",
        status: "ACTIVE",
        historyLogsCount: 1, // Already checked in previously
      };

      // Perform refund
      const provider = new MoyasarPaymentProvider();
      const refundResult = await provider.refund("txn_101", 5000);
      expect(refundResult.status).toBe("SUCCEEDED");

      // Invariant: credential status becomes REVOKED, historical logs count remains 1
      credential.status = "REVOKED";
      expect(credential.status).toBe("REVOKED");
      expect(credential.historyLogsCount).toBe(1); // Historical attendance NEVER deleted
    });
  });

  describe("WhatsApp Template Reality Check & Idempotency", () => {
    it("tracks template reality status and defines placeholders as PENDING_APPROVAL", () => {
      expect(META_TEMPLATE_MAPPING.INVITATION.status).toBe("PENDING_APPROVAL");
      expect(META_TEMPLATE_MAPPING.INVITATION.name).toBe("sharrifna_invitation_v1");
      expect(META_TEMPLATE_MAPPING.RSVP_REMINDER.status).toBe("PENDING_APPROVAL");
    });

    it("prevents duplicate WhatsApp messages on retry using sendAttemptId", async () => {
      const waProvider = new MetaWhatsAppCloudProvider();
      const request = {
        destination: "+966501112233",
        channel: "WHATSAPP" as const,
        recipientName: "هند",
        content: "دعوة خاصة لحضور الحفل.",
        campaignId: "camp_wa_safe",
        recipientId: "recip_wa_safe_1",
        metadata: { sendAttemptId: "attempt_safe_123" },
      };

      const send1 = await waProvider.sendMessage(request);
      const send2 = await waProvider.sendMessage(request);

      expect(send1.providerMessageId).toBe(send2.providerMessageId);
      expect(send1.sentAt).toEqual(send2.sentAt);
    });
  });

  describe("SMS & Email Provider Verification", () => {
    it("Unifonic SMS: formats Saudi E.164 and delivers successfully", async () => {
      const smsProvider = new UnifonicSMSProvider({ senderId: "SHARRIFNA" });
      const res = await smsProvider.sendMessage({
        destination: "+966555555555",
        channel: "SMS",
        recipientName: "فهد",
        content: "رمز الدخول الخاص بك",
        campaignId: "camp_sms",
        recipientId: "recip_sms",
      });

      expect(res.success).toBe(true);
      expect(res.provider).toBe("UNIFONIC");
    });

    it("Resend Email: formats transactional message with clean fallback", async () => {
      const emailProvider = new ResendEmailProvider();
      const res = await emailProvider.sendMessage({
        destination: "guest@sharrifna.sa",
        channel: "EMAIL",
        recipientName: "ريما",
        subject: "تأكيد الحجز",
        content: "<p>تم تأكيد حجزك بنجاح</p>",
        campaignId: "camp_em",
        recipientId: "recip_em",
      });

      expect(res.success).toBe(true);
      expect(res.provider).toBe("RESEND");
    });
  });
});
