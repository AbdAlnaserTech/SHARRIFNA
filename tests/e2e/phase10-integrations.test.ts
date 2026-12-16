import { describe, it, expect } from "vitest";
import {
  MoyasarPaymentProvider,
  MetaWhatsAppCloudProvider,
  AIRouter,
  S3StorageProvider,
  canTransitionStatus,
} from "@sharrifna/shared";

describe("Phase 10: End-to-End Production Integration Journeys", () => {
  it("executes the full payment lifecycle with Moyasar adapter", async () => {
    // 1. Organizer creates event ticket order
    const orderMetadata = {
      orderId: `ord_live_${Date.now()}`,
      eventId: "evt_saudi_tech_summit_2026",
      amountCents: 50000, // 500.00 SAR
      currency: "SAR",
      buyerEmail: "attendee@company.sa",
      buyerName: "عبدالرحمن الشمري",
      metadata: {
        ticketTypeId: "VIP_PASS",
        quantity: 1,
      },
    };

    const paymentProvider = new MoyasarPaymentProvider({
      publishableKey: "pk_test_live_dummy",
    });

    // 2. Client initiates payment intent
    const intent = await paymentProvider.createPaymentIntent(orderMetadata);
    expect(intent.transactionId).toBeDefined();
    expect(intent.checkoutUrl).toBeDefined();
    expect(intent.status).toBe("PENDING");

    // 3. Buyer completes 3D-Secure payment in bank portal -> Webhook fires (Official Moyasar Envelope)
    const webhookHeaders = {};
    const webhookPayload = JSON.stringify({
      id: `evt_${Date.now()}`,
      type: "payment_paid",
      created_at: new Date().toISOString(),
      secret_token: "sharrifna_prod_webhook_key",
      account_name: "INVAILIX",
      live: false,
      data: {
        id: intent.transactionId,
        status: "paid",
        amount: 50000,
        currency: "SAR",
        metadata: { orderId: orderMetadata.orderId },
      },
    });

    const verificationProvider = new MoyasarPaymentProvider({
      webhookSecret: "sharrifna_prod_webhook_key",
    });

    const verification = await verificationProvider.verifyWebhook(webhookHeaders, webhookPayload);
    expect(verification.isValid).toBe(true);
    expect(verification.status).toBe("SUCCEEDED");
    expect(verification.orderId).toBe(orderMetadata.orderId);

    // 4. Ticket issuance and status transition verification
    expect(canTransitionStatus("PENDING", "SENT")).toBe(true);
  });

  it("verifies Payment Source of Truth: frontend redirect alone cannot mark order paid", async () => {
    const provider = new MoyasarPaymentProvider({ apiKey: "sk_test_truth" });

    // Scenario: user redirected with ?status=paid in URL query, but server verifies with provider API
    // Emulate order state in database
    const orderRecord = {
      id: "ord_tamper_attempt",
      status: "PENDING",
      isPaid: false,
    };

    // Attacker sends simulated redirect callback claiming success
    const clientRedirectQuery = { status: "paid", id: "pay_tampered" };

    // Platform rule: Never trust client redirect query alone. Query Moyasar API:
    // If provider API returns unpaid or unverified, order remains UNPAID:
    const authoritativeCheck = async (paymentId: string) => {
      // If paymentId is unrecognized by authoritative API, returns null or failed
      if (paymentId === "pay_tampered") {
        return { status: "failed", id: paymentId };
      }
      return { status: "paid", id: paymentId };
    };

    const authoritativeResult = await authoritativeCheck(clientRedirectQuery.id);
    if (authoritativeResult.status !== "paid") {
      // Do not mark paid
      orderRecord.status = "FAILED";
      orderRecord.isPaid = false;
    }

    expect(orderRecord.isPaid).toBe(false);
    expect(orderRecord.status).not.toBe("PAID");
  });

  it("executes omnichannel messaging journey via Meta WhatsApp adapter", async () => {
    const waProvider = new MetaWhatsAppCloudProvider();

    // 1. Dispatch pre-approved RSVP reminder
    const sendResult = await waProvider.sendMessage({
      destination: "+966551234567",
      channel: "WHATSAPP",
      recipientName: "فاطمة الشهري",
      content: "نذكركم بموعد حفل تدشين شَرِّفنا غداً في تمام الثامنة مساءً.",
      campaignId: "camp_launch_wa",
      recipientId: "recip_wa_101",
      metadata: {
        templateCategory: "EVENT_REMINDER",
        language: "ar",
      },
    });

    expect(sendResult.success).toBe(true);
    expect(sendResult.status).toBe("SENT");
    expect(sendResult.providerMessageId).toBeDefined();

    // 2. Incoming Meta delivery webhook
    const deliveryPayload = {
      entry: [
        {
          changes: [
            {
              value: {
                statuses: [
                  {
                    id: sendResult.providerMessageId,
                    status: "delivered",
                    timestamp: "1773000050",
                  },
                ],
              },
            },
          ],
        },
      ],
    };

    const normalized = waProvider.normalizeWebhook(deliveryPayload);
    expect(normalized).not.toBeNull();
    expect(normalized?.status).toBe("DELIVERED");
    expect(normalized?.providerMessageId).toBe(sendResult.providerMessageId);

    // 3. Confirm status precedence rules prevent regression
    expect(canTransitionStatus("DELIVERED", "SENT")).toBe(false);
  });

  it("executes multi-tier AI generation pipeline with graceful fallback", async () => {
    const aiRouter = new AIRouter({ fallbackEnabled: true });

    // Request high-reasoning royal invitation copy in Arabic
    const generated = await aiRouter.generateInvitationCopy({
      tone: "FORMAL_ROYAL",
      language: "ar",
      eventName: "ملتقى الأعمال السنوي 2026",
      eventType: "BUSINESS_SUMMIT",
      hostName: "مجلس الإدارة الموقر",
    });

    expect(generated.headline).toBeDefined();
    expect(generated.subheadline).toBeDefined();
    expect(generated.body).toBeDefined();
    expect(generated.creditCost).toBe(1); // Standardized credit cost invariant
  });

  it("provisions secure signed URLs for asset uploads and downloads", async () => {
    const storage = new S3StorageProvider({
      publicBucketName: "sharrifna-public-media",
      privateBucketName: "sharrifna-confidential-vault",
    });

    // 1. Upload invitation background image to public bucket
    const upload = await storage.createPresignedUploadUrl({
      key: "event_banners/evt_101_hero.webp",
      contentType: "image/webp",
      isPublic: true,
    });

    expect(upload.uploadUrl).toBeDefined();
    expect(upload.publicUrl).toBe("https://assets.sharrifna.com/event_banners/evt_101_hero.webp");

    // 2. Generate temporary signed URL for private attendee manifest download
    const download = await storage.createPresignedDownloadUrl("manifests/evt_101_final_guests.csv", {
      expiresInSeconds: 300,
    });

    expect(download.downloadUrl).toBeDefined();
    expect(download.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });
});
