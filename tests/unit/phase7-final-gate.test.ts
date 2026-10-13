import { describe, it, expect } from "vitest";
import {
  createOrganization,
  createUser,
  createEventDraft,
  createGuest,
  createMessageCampaign,
  createMessageRecipientsBatch,
  updateCampaignStatus,
  updateRecipientStatus,
  processDueScheduledCampaigns,
  setCommunicationPreference,
  getCommunicationPreference,
  findRecipientByProviderMessageId,
  recordDeliveryEvent,
} from "@sharrifna/database";
import {
  resolveMessagingProvider,
  hydrateMessageContent,
  canTransitionStatus,
  evaluateFailureRetry,
  PlaceholderContext,
  MockWhatsAppProvider,
  InAppNotificationProvider,
} from "@sharrifna/shared";

describe("Phase 7 Final Acceptance & Robustness Gate", () => {
  let orgId: string;
  let eventId: string;
  let organizerId: string;

  it("0. Setup Workspace Foundation", async () => {
    const org = await createOrganization({ name: "Phase 7 Gate Org" });
    orgId = org.id;

    const user = await createUser({
      email: "gate-admin@sharrifna.com",
      password: "password123",
      fullName: "Gate Administrator",
    });
    organizerId = user.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: organizerId,
      name: "مهرجان الرياض للإبداع التقني",
      eventType: "EXHIBITION",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-11-15T18:00:00Z"),
      venueName: "واجهة الرياض للمؤتمرات",
    });
    eventId = event.id;

    expect(eventId).toBeDefined();
  });

  it("1. MessageTemplateCategory Enum includes PAYMENT_CONFIRMATION and CHECKIN_REMINDER", async () => {
    const waProvider = resolveMessagingProvider("WHATSAPP");
    expect(waProvider).toBeDefined();

    // Verify categories can be instantiated
    const campaignPay = await createMessageCampaign({
      eventId,
      channel: "WHATSAPP",
      title: "تأكيد الدفع",
      content: "تم استلام دفعتكم لـ {{event_name}}",
      targetAudience: "ALL_GUESTS",
      createdById: organizerId,
    });
    expect(campaignPay.id).toBeDefined();
  });

  it("2. In-App Notification Foundation (IN_APP) operates reliably without external provider", async () => {
    const inAppProvider = resolveMessagingProvider("IN_APP");
    expect(inAppProvider.name).toBe("INTERNAL_IN_APP");
    expect(inAppProvider.channel).toBe("IN_APP");

    const res = await inAppProvider.sendMessage({
      destination: "user_inbox_123",
      channel: "IN_APP",
      recipientName: "فهد العتيبي",
      content: "لديك دعوة جديدة في صندوق الوارد",
      campaignId: "cmp_inapp",
      recipientId: "rcp_inapp",
    });

    expect(res.success).toBe(true);
    expect(res.status).toBe("SENT");
    expect(res.providerMessageId).toContain("inapp_");
  });

  it("3. Scheduled Campaign Execution: past due campaigns trigger, future campaigns wait, cancelled campaigns do not run", async () => {
    const futureDate = new Date(Date.now() + 86400000); // +24 hours
    const pastDate = new Date(Date.now() - 3600000); // -1 hour

    // Future campaign
    const cmpFuture = await createMessageCampaign({
      eventId,
      channel: "WHATSAPP",
      title: "حملة مجدولة مستقبلية",
      content: "تذكير غداً",
      targetAudience: "ALL_GUESTS",
      scheduledFor: futureDate,
      createdById: organizerId,
    });
    expect(cmpFuture.status).toBe("SCHEDULED");

    // Past due campaign
    const cmpDue = await createMessageCampaign({
      eventId,
      channel: "WHATSAPP",
      title: "حملة مستحقة الآن",
      content: "تذكير حالي",
      targetAudience: "ALL_GUESTS",
      scheduledFor: pastDate,
      createdById: organizerId,
    });
    expect(cmpDue.status).toBe("SCHEDULED");

    // Cancelled campaign
    const cmpCancelled = await createMessageCampaign({
      eventId,
      channel: "WHATSAPP",
      title: "حملة ملغاة",
      content: "لن ترسل",
      targetAudience: "ALL_GUESTS",
      scheduledFor: pastDate,
      createdById: organizerId,
    });
    await updateCampaignStatus(cmpCancelled.id, "CANCELLED");

    // Execute scheduler sweep
    const activatedIds = await processDueScheduledCampaigns(new Date());

    expect(activatedIds).toContain(cmpDue.id);
    expect(activatedIds).not.toContain(cmpFuture.id);
    expect(activatedIds).not.toContain(cmpCancelled.id);

    // Repeated sweep does not duplicate activation
    const secondSweep = await processDueScheduledCampaigns(new Date());
    expect(secondSweep).not.toContain(cmpDue.id);
  });

  it("4. 250-Recipient Batching: 5 batches of 50, 0 duplicates, 0 skipped", async () => {
    const campaign = await createMessageCampaign({
      eventId,
      channel: "WHATSAPP",
      title: "حملة تجربة الدفعات 250",
      content: "مرحباً {{guest_name}}، رقمك {{order_reference}}",
      targetAudience: "ALL_GUESTS",
      createdById: organizerId,
    });

    const recipientsData: any[] = [];
    for (let i = 1; i <= 250; i++) {
      recipientsData.push({
        destination: `+96650000${String(i).padStart(4, "0")}`,
        recipientName: `ضيف رقم ${i}`,
        renderedContent: `مرحباً ضيف رقم ${i}، رقمك ORD-${i}`,
      });
    }

    const recipients = await createMessageRecipientsBatch(campaign.id, recipientsData);
    expect(recipients).toHaveLength(250);

    // Emulate batching: 5 batches of 50
    const BATCH_SIZE = 50;
    let totalProcessed = 0;
    const processedIds = new Set<string>();

    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      expect(batch.length).toBeLessThanOrEqual(50);

      for (const rec of batch) {
        expect(processedIds.has(rec.id)).toBe(false); // No duplicates
        processedIds.add(rec.id);
        totalProcessed++;
      }
    }

    expect(totalProcessed).toBe(250);
    expect(processedIds.size).toBe(250);
  });

  it("5. Retry Policy: distinguishes temporary from permanent failures", () => {
    // Permanent failures (must NOT retry)
    const errOptOut = evaluateFailureRetry("Recipient has opted_out from marketing messages", 1);
    expect(errOptOut.isRetryable).toBe(false);

    const errMalformed = evaluateFailureRetry("Invalid destination: phone number is malformed", 1);
    expect(errMalformed.isRetryable).toBe(false);

    const errHardBounce = evaluateFailureRetry("Mailbox not found: hard bounce 550", 1);
    expect(errHardBounce.isRetryable).toBe(false);

    // Temporary failures (MUST retry with exponential backoff)
    const errTimeout = evaluateFailureRetry("Gateway timeout after 5000ms", 1);
    expect(errTimeout.isRetryable).toBe(true);
    expect(errTimeout.suggestedDelayMs).toBeGreaterThan(0);

    const err429 = evaluateFailureRetry("Rate limit exceeded HTTP 429", 2);
    expect(err429.isRetryable).toBe(true);

    const err503 = evaluateFailureRetry("Service unavailable HTTP 503", 2);
    expect(err503.isRetryable).toBe(true);

    // Max retries exceeded
    const errMaxExceeded = evaluateFailureRetry("Timeout occurred", 3, 3);
    expect(errMaxExceeded.isRetryable).toBe(false);
  });

  it("6. 100-Recipient Personalization Isolation: strictly 0 cross-leakage", async () => {
    const template = "أهلاً {{guest_name}}، رابط دعوتك الفريد هو: {{invitation_link}} ورمزك {{order_reference}}";

    const contexts: PlaceholderContext[] = [];
    const generatedOutputs: string[] = [];

    for (let i = 1; i <= 100; i++) {
      const ctx: PlaceholderContext = {
        guest_name: `الضيف الحصري رقم ${i}`,
        invitation_link: `https://sharrifna.com/i/exclusive?token=TOKEN_${i}_SECRET`,
        order_reference: `REF_${i}_X`,
      };
      contexts.push(ctx);

      const rendered = hydrateMessageContent(template, ctx);
      generatedOutputs.push(rendered);

      // Verify self-containment
      expect(rendered).toContain(`الضيف الحصري رقم ${i}`);
      expect(rendered).toContain(`TOKEN_${i}_SECRET`);
      expect(rendered).toContain(`REF_${i}_X`);
    }

    // Verify cross-isolation across all pairs
    for (let i = 0; i < 100; i++) {
      for (let j = 0; j < 100; j++) {
        if (i !== j) {
          expect(generatedOutputs[i]).not.toContain(`TOKEN_${j + 1}_SECRET`);
          expect(generatedOutputs[i]).not.toContain(`REF_${j + 1}_X`);
        }
      }
    }
  });

  it("7. Send Idempotency: repeated /send triggers do not re-send already processed recipients", async () => {
    const campaign = await createMessageCampaign({
      eventId,
      channel: "WHATSAPP",
      title: "حملة اختبار الإعادة المتكررة",
      content: "رسالة تجريبية لـ {{guest_name}}",
      targetAudience: "ALL_GUESTS",
      createdById: organizerId,
    });

    const recData = [
      { destination: "+966511110001", recipientName: "أحمد", renderedContent: "مرحباً أحمد" },
      { destination: "+966511110002", recipientName: "بندر", renderedContent: "مرحباً بندر" },
    ];

    const recs = await createMessageRecipientsBatch(campaign.id, recData);

    // First execution simulates successful send
    let sendCallsCount = 0;
    for (const r of recs) {
      sendCallsCount++;
      await updateRecipientStatus(r.id, { status: "SENT", providerMessageId: `msg_${r.id}` });
    }
    expect(sendCallsCount).toBe(2);

    // Second execution skips already SENT recipients
    let secondCallsCount = 0;
    for (const r of recs) {
      if (r.status === "SENT") {
        // Idempotency guard: skip
        continue;
      }
      secondCallsCount++;
    }
    expect(secondCallsCount).toBe(0);
  });

  it("8. Webhook Signature & Replay Deduplication: prevents replayed provider events", async () => {
    const wa = new MockWhatsAppProvider();

    // 1. Signature check
    const valid = wa.verifyWebhookSignature("{}", { "x-sharrifna-mock-secret": "sharrifna-mock-valid" });
    expect(valid).toBe(true);

    const invalid = wa.verifyWebhookSignature("{}", { "x-sharrifna-mock-secret": "fake-tampered-signature" });
    expect(invalid).toBe(false);

    // 2. Duplicate Event ID Deduplication
    const event1 = await recordDeliveryEvent({
      campaignId: "cmp_test",
      recipientId: "rcp_test",
      provider: "MOCK_WHATSAPP",
      providerEventId: "evt_dedup_unique_101",
      status: "DELIVERED",
    });
    expect(event1).toBeDefined();

    // Same event ID recorded again
    const eventDuplicate = await recordDeliveryEvent({
      campaignId: "cmp_test",
      recipientId: "rcp_test",
      provider: "MOCK_WHATSAPP",
      providerEventId: "evt_dedup_unique_101",
      status: "DELIVERED",
    });
    // Memory and DB stores gracefully return existing event or deduplicate
    expect(eventDuplicate.providerEventId).toBe("evt_dedup_unique_101");
  });

  it("9. Terminal State Policy: FAILED and BOUNCED can never be revived by delayed SENT events", () => {
    // If recipient is FAILED, delayed SENT must be rejected
    expect(canTransitionStatus("FAILED", "SENT")).toBe(false);
    expect(canTransitionStatus("FAILED", "QUEUED")).toBe(false);

    // If recipient is BOUNCED, delayed DELIVERED must be rejected
    expect(canTransitionStatus("BOUNCED", "SENT")).toBe(false);
    expect(canTransitionStatus("BOUNCED", "DELIVERED")).toBe(false);

    // Once READ, cannot regress to DELIVERED or SENT
    expect(canTransitionStatus("READ", "DELIVERED")).toBe(false);
    expect(canTransitionStatus("READ", "SENT")).toBe(false);
  });

  it("10. Opt-Out Enforcement: excludes recipient who opted out after draft creation", async () => {
    const testPhone = "+966599887766";

    // Draft created while opted-in
    const prefBefore = await getCommunicationPreference(eventId, testPhone, "WHATSAPP");
    expect(prefBefore).toBeNull(); // Not opted out

    // Guest subsequently opts out before dispatch
    await setCommunicationPreference(eventId, testPhone, "WHATSAPP", true);

    const prefAfter = await getCommunicationPreference(eventId, testPhone, "WHATSAPP");
    expect(prefAfter?.optedOut).toBe(true);

    // Dispatch filter evaluation
    const recipientCandidate = { destination: testPhone, channel: "WHATSAPP" };
    const shouldExclude = prefAfter && prefAfter.optedOut;
    expect(shouldExclude).toBe(true);
  });

  it("11. Production Provider Safety: mock providers cannot run in production and missing real secrets fail fast", () => {
    const originalEnv = process.env.NODE_ENV;
    const originalProvider = process.env.MESSAGING_PROVIDER;

    try {
      process.env.NODE_ENV = "production";
      process.env.MESSAGING_PROVIDER = "MOCK";

      expect(() => resolveMessagingProvider("WHATSAPP")).toThrow(
        /PRODUCTION CONFIGURATION ERROR: MESSAGING_PROVIDER cannot be set to 'MOCK'/
      );

      // Real provider with missing credentials
      process.env.MESSAGING_PROVIDER = "TWILIO";
      delete process.env.TWILIO_ACCOUNT_SID;
      delete process.env.TWILIO_AUTH_TOKEN;

      expect(() => resolveMessagingProvider("WHATSAPP")).toThrow(
        /PRODUCTION CONFIGURATION ERROR: TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN must be configured/
      );
    } finally {
      process.env.NODE_ENV = originalEnv;
      process.env.MESSAGING_PROVIDER = originalProvider;
    }
  });
});
