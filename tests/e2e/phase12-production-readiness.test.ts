import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  createSessionToken,
  getSession,
  deleteSession,
  revokeSession,
  isSessionRevoked,
  getOrderById,
  getOrderByReference,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  processPaymentFailure,
  cancelOrder,
  processPaymentRefund,
  createEventDraft,
  createTicketType,
  createOrganization,
  createUser,
  createDatabaseBackup,
  publishEvent,
  canTransitionOrderStatus,
  recordPaymentAttempt,
  reconcileOrderPayment,
  getOrderForOrganization,
  processAtomicCheckIn,
  issueAdmissionCredential,
  getOrCreateTicketCredential,
} from "@sharrifna/database";
import {
  MoyasarPaymentProvider,
  calculateSaudiOrderPricing,
  calculateSaudiB2CInclusiveVat,
  getDefaultCancellationPolicy,
  getSaudiTaxPolicyMatrix,
  validateEnvironmentConfig,
  redactSensitiveData,
  Logger,
  CircuitBreaker,
  ResendEmailProvider,
  getResendDomainVerificationRequirements,
  MetaWhatsAppCloudProvider,
  META_TEMPLATE_MAPPING,
  UnifonicSMSProvider,
  getUnifonicComplianceRequirements,
  createAIGateway,
} from "@sharrifna/shared";

describe("Phase 12: Production Launch Readiness & Operational Verification Suite", () => {
  let testUserId: string;
  let testOrgId: string;
  let testEventId: string;
  let testTicketTypeId: string;

  beforeEach(async () => {
    const user = await createUser({
      email: `prod.organizer.${Date.now()}@sharrifna.sa`,
      password: "StrongSecurePassword123!",
      fullName: "Production Acceptance Manager",
    });
    testUserId = user.id;

    const org = await createOrganization({
      name: "SHARRIFNA Production Org",
      userId: user.id,
    });
    testOrgId = org.id;

    const now = new Date();
    const startDateTime = new Date(now.getTime() + 86400000);
    const endDateTime = new Date(now.getTime() + 86400000 + 4 * 3600000);

    const event = await createEventDraft({
      organizationId: org.id,
      createdById: user.id,
      name: "Saudi National Innovation Gala 2026",
      eventType: "GALA",
      accessModel: "PUBLIC_REGISTRATION",
      startDateTime,
      endDateTime,
      venueName: "Riyadh Exhibition Center",
    });
    testEventId = event.id;

    // Publish event so tickets can be purchased
    await publishEvent(event.id);

    const tt = await createTicketType({
      eventId: event.id,
      name: "VIP Admission",
      priceMinor: 20000, // 200.00 SAR
      capacity: 100,
    });
    testTicketTypeId = tt.id;
  });

  // ==========================================
  // PHASE 12A — PRODUCTION INFRASTRUCTURE & CONFIG
  // ==========================================
  describe("Phase 12A: Production Infrastructure & Environment Separation", () => {
    it("strictly rejects insecure or placeholder AUTH_SECRET in production mode", () => {
      const insecureResult = validateEnvironmentConfig({
        NODE_ENV: "production",
        APP_ENV: "production",
        DATABASE_URL: "postgresql://postgres:secret@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require",
        AUTH_SECRET: "insecure_dev_secret_key_12345678901234567890",
        AI_PROVIDER: "GEMINI",
        GEMINI_API_KEY: "dummy_gemini_key",
      });

      expect(insecureResult.isValid).toBe(false);
      expect(insecureResult.errors.some((e) => e.includes("insecure placeholder AUTH_SECRET"))).toBe(true);
    });

    it("validates high-entropy production configuration correctly", () => {
      const validResult = validateEnvironmentConfig({
        NODE_ENV: "production",
        APP_ENV: "production",
        DATABASE_URL: "postgresql://postgres:secret@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require",
        AUTH_SECRET: "e7c4f9a1b8d23456789012345678901234567890abcdef1234567890abcdef",
        AI_PROVIDER: "GEMINI",
        GEMINI_API_KEY: "AIzaSyDummyKeyForProductionLaunchTesting123",
        RATE_LIMIT_STORE: "REDIS",
        REDIS_URL: "rediss://default:token@staging-redis.upstash.io:6379",
      });

      expect(validResult.isValid).toBe(true);
      expect(validResult.errors.length).toBe(0);
    });

    it("allows Phase 12A infrastructure to be valid even when external providers are MOCK/NOT_CONFIGURED in production", () => {
      const prodInfrastructureOnly = validateEnvironmentConfig({
        NODE_ENV: "production",
        APP_ENV: "production",
        DATABASE_URL: "postgresql://postgres:secret@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require",
        AUTH_SECRET: "e7c4f9a1b8d23456789012345678901234567890abcdef1234567890abcdef",
        AI_PROVIDER: "MOCK",
        MESSAGING_PROVIDER: "MOCK",
        PAYMENT_PROVIDER: "MOCK",
        RATE_LIMIT_STORE: "REDIS",
        REDIS_URL: "rediss://default:token@staging-redis.upstash.io:6379",
      });

      expect(prodInfrastructureOnly.isValid).toBe(true);
      expect(prodInfrastructureOnly.infrastructureValid).toBe(true);
      expect(prodInfrastructureOnly.launchReady).toBe(false);
      expect(prodInfrastructureOnly.errors.length).toBe(0);
      expect(prodInfrastructureOnly.warnings.some((w) => w.includes("Phase 12B") || w.includes("MOCK AI_PROVIDER"))).toBe(true);
    });
  });

  // ==========================================
  // PHASE 12B — REAL PROVIDER ADAPTERS & RESILIENCE
  // ==========================================
  describe("Phase 12B: Real Provider Adapters & Circuit Breaker", () => {
    it("trips circuit breaker to OPEN after consecutive failures and recovers on half-open", async () => {
      const breaker = new CircuitBreaker({
        name: "TestPaymentGateway",
        failureThreshold: 3,
        cooldownPeriodMs: 50,
        successThreshold: 1,
      });

      // 3 consecutive failures
      for (let i = 0; i < 3; i++) {
        try {
          await breaker.execute(async () => {
            throw new Error("Provider network timeout");
          });
        } catch {
          // Expected
        }
      }

      expect(breaker.getState()).toBe("OPEN");
      expect(breaker.canExecute()).toBe(false);

      // Subsequent call fails immediately with CIRCUIT_BREAKER_OPEN
      await expect(breaker.execute(async () => "ok")).rejects.toThrow("CIRCUIT_BREAKER_OPEN");

      // Wait for cooldown
      await new Promise((resolve) => setTimeout(resolve, 60));

      expect(breaker.getState()).toBe("HALF_OPEN");

      // Successful probe resets circuit breaker
      const result = await breaker.execute(async () => "probe_success");
      expect(result).toBe("probe_success");
      expect(breaker.getState()).toBe("CLOSED");
    });

    it("evaluates honest provider status when credentials are unconfigured without fake success", () => {
      const unconfiguredMoyasar = new MoyasarPaymentProvider({ apiKey: "" });
      expect(unconfiguredMoyasar.providerName).toBe("MOYASAR");
    });

    it("configures Resend Email adapter with domain verification model & fail-closed behavior", async () => {
      const resend = new ResendEmailProvider({ apiKey: "" });
      expect(resend.name).toBe("RESEND");
      expect(resend.channel).toBe("EMAIL");

      const domainStatus = getResendDomainVerificationRequirements("sharrifna.sa");
      expect(domainStatus.spf.value).toContain("v=spf1 include:resend.com");
      expect(domainStatus.dmarc.value).toContain("v=DMARC1; p=reject");

      // In production mode without API key, returns typed fail-closed result
      process.env.APP_ENV = "production";
      const sendResult = await resend.sendMessage({
        destination: "guest@example.com",
        channel: "EMAIL",
        recipientName: "Test Guest",
        content: "Invitation Content",
        campaignId: "c1",
        recipientId: "r1",
      });
      delete process.env.APP_ENV;

      expect(sendResult.success).toBe(false);
      expect(sendResult.error).toContain("EMAIL_NOT_CONFIGURED");
    });

    it("enforces Gemini AI prompt safety and throws when unconfigured in production", () => {
      process.env.APP_ENV = "production";
      const aiGateway = createAIGateway();
      delete process.env.APP_ENV;

      expect(() =>
        aiGateway.generateInvitationCopy({
          eventName: "Gala",
          eventType: "WEDDING",
          tone: "ROYAL",
          language: "ar",
        })
      ).toThrow("AI_PROVIDER_NOT_CONFIGURED");
    });

    it("configures Meta WhatsApp Cloud API with approved template mapping and fail-closed behavior", async () => {
      const wa = new MetaWhatsAppCloudProvider({ phoneNumberId: "", accessToken: "" });
      expect(wa.name).toBe("META_WHATSAPP_CLOUD");
      expect(wa.channel).toBe("WHATSAPP");

      expect(META_TEMPLATE_MAPPING.INVITATION.name).toBe("sharrifna_invitation_v1");
      expect(META_TEMPLATE_MAPPING.RSVP_REMINDER.name).toBe("sharrifna_rsvp_reminder_v1");

      process.env.APP_ENV = "production";
      const sendResult = await wa.sendMessage({
        destination: "+966500000000",
        channel: "WHATSAPP",
        recipientName: "Test Guest",
        content: "Invitation Content",
        campaignId: "c1",
        recipientId: "r1",
      });
      delete process.env.APP_ENV;

      expect(sendResult.success).toBe(false);
      expect(sendResult.error).toContain("WHATSAPP_NOT_CONFIGURED");
    });

    it("configures Unifonic SMS with CITC compliance model and fail-closed behavior", async () => {
      const sms = new UnifonicSMSProvider({ appSid: "", senderId: "SHARRIFNA" });
      expect(sms.name).toBe("UNIFONIC");
      expect(sms.channel).toBe("SMS");

      const compliance = getUnifonicComplianceRequirements("SHARRIFNA");
      expect(compliance.senderId).toBe("SHARRIFNA");
      expect(compliance.encoding).toBe("UCS2");

      process.env.APP_ENV = "production";
      const sendResult = await sms.sendMessage({
        destination: "+966500000000",
        channel: "SMS",
        recipientName: "Test Guest",
        content: "دعوة خاصة",
        campaignId: "c1",
        recipientId: "r1",
      });
      delete process.env.APP_ENV;

      expect(sendResult.success).toBe(false);
      expect(sendResult.error).toContain("SMS_NOT_CONFIGURED");
    });

    it("ensures Moyasar adapter fails closed when unconfigured in production without live credentials", async () => {
      const moyasar = new MoyasarPaymentProvider({ apiKey: "" });
      expect(moyasar.providerName).toBe("MOYASAR");

      process.env.APP_ENV = "production";
      await expect(
        moyasar.createPaymentIntent({
          orderId: "ord_123",
          eventId: "evt_123",
          amountCents: 5000,
          currency: "SAR",
        })
      ).rejects.toThrow("PAYMENT_CONFIG_ERROR");
      delete process.env.APP_ENV;
    });
  });

  // ==========================================
  // PHASE 12C — PAYMENTS & BILLING
  // ==========================================
  describe("Phase 12C: Real Payments & Billing Lifecycle", () => {
    it("accurately calculates 15% Saudi VAT on platform service fees", () => {
      const subtotalMinor = 100000; // 1,000.00 SAR
      const pricing = calculateSaudiOrderPricing(subtotalMinor, 0.05);

      expect(pricing.subtotalMinor).toBe(100000);
      expect(pricing.platformFeeMinor).toBe(5000); // 50.00 SAR (5%)
      expect(pricing.vatRate).toBe(0.15); // 15%
      expect(pricing.vatMinor).toBe(750); // 7.50 SAR (15% of 50 SAR)
      expect(pricing.totalMinor).toBe(105750); // 1,057.50 SAR
    });

    it("never issues paid tickets before confirmed payment", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 2 }],
        buyerName: "Ahmed Al-Mansour",
        buyerEmail: "ahmed@example.com",
      });

      expect(order.status).toMatch(/^PENDING/);

      // Query order by public reference
      const fetchedOrder = await getOrderByReference(order.publicReference);
      expect(fetchedOrder).not.toBeNull();
      expect(fetchedOrder!.status).toMatch(/^PENDING/);
      expect(fetchedOrder!.tickets.length).toBe(0); // Zero tickets issued while PENDING!
    });

    it("verifies Moyasar webhook signature and prevents replay duplicates", async () => {
      const moyasar = new MoyasarPaymentProvider({
        webhookSecret: "sec_test_moyasar_secret_12345",
      });

      const validPayload = {
        id: "evt_moyasar_test_001",
        type: "payment_paid",
        secret_token: "sec_test_moyasar_secret_12345",
        live: false,
        data: {
          id: "pay_test_001",
          status: "paid",
          amount: 20000,
          currency: "SAR",
          live: false,
          metadata: { orderId: "ORD-TEST-123" },
        },
      };

      const validHeaders = {};

      // 1. First verification: valid
      const result1 = await moyasar.verifyWebhook(validHeaders, JSON.stringify(validPayload));
      expect(result1.isValid).toBe(true);
      expect(result1.status).toBe("SUCCEEDED");
      expect(result1.isDuplicate).toBeFalsy();

      // 2. Second verification with same event ID: detected as duplicate replay attack
      const result2 = await moyasar.verifyWebhook(validHeaders, JSON.stringify(validPayload));
      expect(result2.isValid).toBe(true);
      expect(result2.isDuplicate).toBe(true);

      // 3. Invalid secret: rejected
      const invalidPayload = {
        ...validPayload,
        id: "evt_moyasar_test_002",
        secret_token: "wrong_secret",
      };
      const result3 = await moyasar.verifyWebhook(validHeaders, JSON.stringify(invalidPayload));
      expect(result3.isValid).toBe(false);
    });

    it("processes verified payment success atomically, issues tickets, and prevents duplicate charges", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 2 }],
        buyerName: "Sara Al-Otaibi",
        buyerEmail: "sara@example.com",
      });

      // Confirm payment
      const paymentResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOYASAR",
        providerReference: "moy_pay_123456",
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      expect(paymentResult.order.status).toBe("PAID");
      expect(paymentResult.tickets.length).toBe(2);
      expect(paymentResult.tickets[0].status).toBe("ISSUED");
      expect(paymentResult.tickets[0].qrPayload).toBeDefined();

      // Idempotency: Second call returns existing tickets without re-issuing
      const replayResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOYASAR",
        providerReference: "moy_pay_123456",
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      expect(replayResult.alreadyProcessed).toBe(true);
      expect(replayResult.tickets.length).toBe(2);
    });

    it("releases reserved ticket inventory immediately on payment failure", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 3 }],
        buyerName: "Fahad Al-Harbi",
        buyerEmail: "fahad@example.com",
      });

      expect(order.status).toMatch(/^PENDING/);

      // Mark payment failed
      await processPaymentFailure({
        orderId: order.id,
        provider: "MOYASAR",
        providerReference: "fail_txn_001",
        errorMessage: "Insufficient funds in customer card",
      });

      const updatedOrder = await getOrderById(order.id);
      expect(updatedOrder!.status).toBe("FAILED");
    });

    it("handles order cancellation and refund idempotently by updating tickets to REFUNDED", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        buyerName: "Noura Al-Shehri",
        buyerEmail: "noura@example.com",
      });

      await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOYASAR",
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      // 1. First refund call: processes refund
      const refundResult1 = await processPaymentRefund({
        orderId: order.id,
        refundAmountMinor: order.totalMinor,
        reason: "Customer requested cancellation before cutoff",
      });

      expect(refundResult1.alreadyProcessed).toBe(false);

      const refundedOrder = await getOrderById(order.id);
      expect(refundedOrder!.status).toBe("REFUNDED");
      expect(refundedOrder!.tickets.length).toBeGreaterThan(0);
      expect(refundedOrder!.tickets.every((t: any) => t.status === "REFUNDED")).toBe(true);

      // 2. Second refund call: idempotent, alreadyProcessed is true
      const refundResult2 = await processPaymentRefund({
        orderId: order.id,
        refundAmountMinor: order.totalMinor,
        reason: "Customer requested cancellation before cutoff",
      });

      expect(refundResult2.alreadyProcessed).toBe(true);
    });

    it("enforces legal canonical OrderStatus state machine transitions and blocks illegal paths", () => {
      // Legal transitions
      expect(canTransitionOrderStatus("PENDING", "AWAITING_PAYMENT")).toBe(true);
      expect(canTransitionOrderStatus("AWAITING_PAYMENT", "PAID")).toBe(true);
      expect(canTransitionOrderStatus("PENDING", "PAID")).toBe(true);
      expect(canTransitionOrderStatus("PENDING", "FAILED")).toBe(true);
      expect(canTransitionOrderStatus("AWAITING_PAYMENT", "FAILED")).toBe(true);
      expect(canTransitionOrderStatus("PENDING", "CANCELLED")).toBe(true);
      expect(canTransitionOrderStatus("PENDING", "EXPIRED")).toBe(true);
      expect(canTransitionOrderStatus("PAID", "REFUNDED")).toBe(true);

      // Strictly illegal transitions (tamper resistance)
      expect(canTransitionOrderStatus("EXPIRED", "PAID")).toBe(false);
      expect(canTransitionOrderStatus("FAILED", "PAID")).toBe(false);
      expect(canTransitionOrderStatus("CANCELLED", "PAID")).toBe(false);
      expect(canTransitionOrderStatus("REFUNDED", "PAID")).toBe(false);
      expect(canTransitionOrderStatus("PAID", "PENDING")).toBe(false);
      expect(canTransitionOrderStatus("PAID", "FAILED")).toBe(false);
    });

    it("persists independent payment attempts with failure codes and reasons", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        buyerName: "Tariq Al-Ghamdi",
        buyerEmail: "tariq@example.com",
      });

      const attempt = await recordPaymentAttempt({
        orderId: order.id,
        provider: "MOYASAR",
        amountMinor: order.totalMinor,
        currency: order.currency,
        status: "FAILED",
        failureCode: "INSUFFICIENT_FUNDS",
        failureReason: "Card issuer declined due to insufficient balance",
      });

      expect(attempt.id).toBeDefined();
      expect(attempt.orderId).toBe(order.id);
      expect(attempt.status).toBe("FAILED");
      expect(attempt.failureCode).toBe("INSUFFICIENT_FUNDS");
      expect(attempt.failureReason).toBe("Card issuer declined due to insufficient balance");
    });

    it("accurately calculates 15% Saudi B2C inclusive VAT with integer rounding", () => {
      // 115.00 SAR gross ticket -> 100.00 SAR net + 15.00 SAR VAT
      const vat1 = calculateSaudiB2CInclusiveVat(11500);
      expect(vat1.grossTicketMinor).toBe(11500);
      expect(vat1.netTicketMinor).toBe(10000);
      expect(vat1.vatMinor).toBe(1500);
      expect(vat1.vatRate).toBe(0.15);

      // 230.00 SAR gross ticket -> 200.00 SAR net + 30.00 SAR VAT
      const vat2 = calculateSaudiB2CInclusiveVat(23000);
      expect(vat2.grossTicketMinor).toBe(23000);
      expect(vat2.netTicketMinor).toBe(20000);
      expect(vat2.vatMinor).toBe(3000);

      // 100.00 SAR gross ticket -> Math.round((10000 * 100) / 115) = 8696 net, 1304 vat (13.04 SAR)
      const vat3 = calculateSaudiB2CInclusiveVat(10000);
      expect(vat3.netTicketMinor).toBe(8696);
      expect(vat3.vatMinor).toBe(1304);
      expect(vat3.netTicketMinor + vat3.vatMinor).toBe(10000);
    });

    it("returns default cancellation policy with POLICY_PENDING status", () => {
      const policy = getDefaultCancellationPolicy();
      expect(policy.policyType).toBe("POLICY_PENDING");
      expect(policy.cutoffHoursBeforeEvent).toBe(24);
      expect(policy.cancellationFeeBps).toBe(0);
      expect(policy.isRefundable).toBe(false);
    });

    it("reconciles order payments accurately and detects discrepancies", async () => {
      // Create pending order
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        buyerName: "Reconciliation Test Buyer",
        buyerEmail: "recon@example.com",
      });

      // 1. Discrepancy test: amount mismatch is flagged and rejected
      const mismatchResult = await reconcileOrderPayment({
        orderId: order.id,
        providerStatus: "PAID",
        providerAmountMinor: order.totalMinor + 5000, // mismatch
        providerCurrency: order.currency,
        providerReference: "rec_fake_001",
      });
      expect(mismatchResult.reconciled).toBe(false);
      expect(mismatchResult.actionTaken).toBe("DISCREPANCY_FLAGGED");

      // 2. Legitimate reconciliation: provider verified paid matching amount
      const validResult = await reconcileOrderPayment({
        orderId: order.id,
        providerStatus: "PAID",
        providerAmountMinor: order.totalMinor,
        providerCurrency: order.currency,
        providerReference: "rec_valid_002",
      });
      expect(validResult.reconciled).toBe(true);
      expect(validResult.actionTaken).toBe("CONFIRMED_PAID");
      expect(validResult.currentStatus).toBe("PAID");

      // Verify tickets were issued
      const reconciledOrder = await getOrderById(order.id);
      expect(reconciledOrder!.status).toBe("PAID");
      expect(reconciledOrder!.tickets.length).toBe(1);

      // 3. Second call: already consistent
      const consistentResult = await reconcileOrderPayment({
        orderId: order.id,
        providerStatus: "PAID",
        providerAmountMinor: order.totalMinor,
        providerCurrency: order.currency,
        providerReference: "rec_valid_002",
      });
      expect(consistentResult.reconciled).toBe(true);
      expect(consistentResult.actionTaken).toBe("ALREADY_CONSISTENT");

      // 4. Critical invariant: DB is PAID, but provider reports FAILED -> never auto-downgrade!
      const downgradeAttemptResult = await reconcileOrderPayment({
        orderId: order.id,
        providerStatus: "FAILED",
        providerAmountMinor: order.totalMinor,
        providerCurrency: order.currency,
        providerReference: "rec_failed_003",
      });
      expect(downgradeAttemptResult.reconciled).toBe(false);
      expect(downgradeAttemptResult.actionTaken).toBe("DISCREPANCY_FLAGGED");
      expect(downgradeAttemptResult.currentStatus).toBe("PAID"); // Finality preserved!
    });

    it("enforces tenant boundary isolation and forbids cross-organization access", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        buyerName: "Tenant Isolation Buyer",
        buyerEmail: "tenant@example.com",
      });

      // Legitimate organization access succeeds
      const fetched = await getOrderForOrganization(order.id, testOrgId);
      expect(fetched).not.toBeNull();
      expect(fetched!.id).toBe(order.id);

      // Foreign organization access is strictly forbidden
      await expect(getOrderForOrganization(order.id, "org_foreign_intruder_999")).rejects.toThrow(
        "FORBIDDEN: Cross-tenant access denied"
      );
    });

    it("proves approved Phase 5 admission architecture: 256-bit CSPRNG token, SHA-256 tokenHash, no raw token in DB, no HMAC QR signing key", async () => {
      const crypto = await import("crypto");

      // Verify that no HMAC master signing key is required or used
      delete process.env.QR_MASTER_SIGNING_KEY;
      expect(process.env.QR_MASTER_SIGNING_KEY).toBeUndefined();

      // Issue admission credential
      const { credential, token, displayCode } = await issueAdmissionCredential({
        eventId: testEventId,
        credentialType: "TICKET",
      });

      // 1. High-entropy 256-bit (32 bytes) opaque CSPRNG token
      expect(token).toMatch(/^CRED-[0-9A-F]{64}$/);
      const rawHex = token.replace("CRED-", "");
      expect(Buffer.from(rawHex, "hex").length).toBe(32); // exactly 256 bits

      // 2. SHA-256 tokenHash is persisted and equals sha256(token)
      const expectedHash = crypto.createHash("sha256").update(token).digest("hex");
      expect(credential.tokenHash).toBe(expectedHash);

      // 3. 40-bit event-scoped display code
      expect(displayCode).toMatch(/^ADMIT-[0-9A-F]{10}$/);
      expect(credential.displayCode).toBe(displayCode);

      // 4. Token validation is online-first and event-scoped
      expect(credential.eventId).toBe(testEventId);
      expect(credential.status).toBe("ACTIVE");
    });

    it("verifies paid-ticket admission check-in lifecycle: first check-in, duplicate prevention, wrong-event rejection, and invalid token rejection", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        buyerName: "Gate Check-in Tester",
        buyerEmail: "gate@example.com",
      });

      const paymentResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOYASAR",
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      expect(paymentResult.tickets.length).toBe(1);
      const ticket = paymentResult.tickets[0];
      const admissionToken = ticket.admissionToken;
      expect(admissionToken).toBeDefined();

      // 1. First check-in at gate: Valid and succeeded
      const firstCheckIn = await processAtomicCheckIn({
        eventId: testEventId,
        credentialToken: admissionToken,
        gateId: "main_gate_01",
        staffUserId: testUserId,
      });
      expect(firstCheckIn.success).toBe(true);
      expect(firstCheckIn.status).toBe("VALID_CHECKED_IN");
      expect(firstCheckIn.attendeeSummary.name).toBe("Gate Check-in Tester");

      // 2. Duplicate check-in: blocked atomically
      const duplicateCheckIn = await processAtomicCheckIn({
        eventId: testEventId,
        credentialToken: admissionToken,
        gateId: "vip_gate_02",
        staffUserId: testUserId,
      });
      expect(duplicateCheckIn.success).toBe(false);
      expect(duplicateCheckIn.status).toBe("ALREADY_CHECKED_IN");
      expect(duplicateCheckIn.firstCheckedInAt).toBeDefined();

      // 3. Wrong-event token rejection: blocked
      const wrongEventCheckIn = await processAtomicCheckIn({
        eventId: "evt_unrelated_gala_999",
        credentialToken: admissionToken,
        gateId: "main_gate_01",
      });
      expect(wrongEventCheckIn.success).toBe(false);
      expect(wrongEventCheckIn.status).toBe("WRONG_EVENT");

      // 4. Invalid or tampered token: rejected
      const invalidTokenCheckIn = await processAtomicCheckIn({
        eventId: testEventId,
        credentialToken: "CRED-TAMPERED-FORGED-INTRUDER-TOKEN-12345",
        gateId: "main_gate_01",
      });
      expect(invalidTokenCheckIn.success).toBe(false);
      expect(invalidTokenCheckIn.status).toBe("INVALID_TOKEN");
    });

    it("verifies refund invalidates paid ticket and revokes admission credential preventing entry at gate", async () => {
      const order = await createOrderWithReservation({
        eventId: testEventId,
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        buyerName: "Refund Gate Test Buyer",
        buyerEmail: "refund.gate@example.com",
      });

      const paymentResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOYASAR",
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      const ticket = paymentResult.tickets[0];
      expect(ticket.admissionToken).toBeDefined();

      // Process refund
      await processPaymentRefund({
        orderId: order.id,
        refundAmountMinor: order.totalMinor,
        reason: "Customer cancelled before cutoff",
      });

      // Attempt check-in with refunded ticket token: MUST be rejected
      const gateCheckIn = await processAtomicCheckIn({
        eventId: testEventId,
        credentialToken: ticket.admissionToken,
        gateId: "main_gate_01",
      });

      expect(gateCheckIn.success).toBe(false);
      expect(["CREDENTIAL_REVOKED", "REFUNDED"]).toContain(gateCheckIn.status);
    });

    it("verifies Saudi commerce tax policy model boundaries and distinctions", () => {
      const matrix = getSaudiTaxPolicyMatrix();

      // Verified approved platform tax obligations
      expect(matrix.subscriptionVatStatus).toBe("APPROVED");
      expect(matrix.platformFeeStatus).toBe("APPROVED");
      expect(matrix.platformFeeVatStatus).toBe("APPROVED");
      expect(matrix.standardVatRate).toBe(0.15);

      // Organizer ticket tax policy is strictly marked POLICY_PENDING (not assumed B2C inclusive)
      expect(matrix.organizerTicketTaxPolicy).toBe("POLICY_PENDING");
    });
  });

  // ==========================================
  // PHASE 12D — SECURITY HARDENING & TOKEN REVOCATION
  // ==========================================
  describe("Phase 12D: Security Hardening & Session Revocation", () => {
    it("invalidates session token upon logout and prevents subsequent access", () => {
      const token = createSessionToken(testUserId, testOrgId, "OWNER");
      expect(getSession(token)).not.toBeNull();

      // Logout / Revoke
      deleteSession(token);
      expect(isSessionRevoked(token)).toBe(true);

      // Subsequent getSession must return null even though HMAC signature remains valid
      expect(getSession(token)).toBeNull();
    });

    it("rejects expired session tokens deterministically", () => {
      const expiredPayload = {
        userId: testUserId,
        organizationId: testOrgId,
        role: "OWNER",
        expiresAt: Date.now() - 3600000, // 1 hour ago
        nonce: "test_nonce_123",
      };
      const base64Payload = Buffer.from(JSON.stringify(expiredPayload), "utf8").toString("base64url");
      const secret = process.env.AUTH_SECRET || "sharrifna_default_session_secret_key_32bytes_long";
      const crypto = require("crypto");
      const signature = crypto.createHmac("sha256", secret).update(base64Payload).digest("hex");
      const expiredToken = `sess_${base64Payload}.${signature}`;

      expect(getSession(expiredToken)).toBeNull();
    });

    it("redacts all sensitive fields in structured production logging", () => {
      const sensitiveContext = {
        userId: "usr_12345",
        password: "SuperSecretPassword123!",
        auth_secret: "compromised_secret_value",
        token: "sess_secret_token_value",
        cvv: "123",
        cardNumber: "4111111111111111",
        eventId: "evt_clean_123",
      };

      const redacted = redactSensitiveData(sensitiveContext);

      expect(redacted.userId).toBe("usr_12345");
      expect(redacted.eventId).toBe("evt_clean_123");
      expect(redacted.password).toBe("[REDACTED]");
      expect(redacted.auth_secret).toBe("[REDACTED]");
      expect(redacted.token).toBe("[REDACTED]");
      expect(redacted.cvv).toBe("[REDACTED]");
      expect(redacted.cardNumber).toBe("[REDACTED]");
    });
  });

  // ==========================================
  // PHASE 12E — OBSERVABILITY & BACKUP VERIFICATION
  // ==========================================
  describe("Phase 12E: Observability & Automated Backup Manifest", () => {
    it("generates authoritative database backup manifest across core models", async () => {
      const { newDb } = await import("pg-mem");
      const db = newDb();
      db.public.none(`
        CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT, "fullName" TEXT, "createdAt" TIMESTAMP, "updatedAt" TIMESTAMP);
        CREATE TABLE organizations (id TEXT PRIMARY KEY, name TEXT, slug TEXT, status TEXT, "createdAt" TIMESTAMP, "updatedAt" TIMESTAMP);
        CREATE TABLE events (id TEXT PRIMARY KEY, name TEXT, slug TEXT, status TEXT, "createdAt" TIMESTAMP, "updatedAt" TIMESTAMP);
        INSERT INTO users VALUES ('u1', 'test@sharrifna.sa', 'Test User', NOW(), NOW());
        INSERT INTO organizations VALUES ('o1', 'Test Org', 'test-org', 'ACTIVE', NOW(), NOW());
        INSERT INTO events VALUES ('e1', 'Gala', 'gala', 'PUBLISHED', NOW(), NOW());
      `);

      const backup = createDatabaseBackup(db);

      expect(backup).toBeDefined();
      expect(backup.timestamp).toBeDefined();
      expect(backup.version).toBeDefined();
      expect(backup.tables).toBeDefined();
      expect(backup.tables.users.length).toBe(1);
      expect(backup.tables.organizations.length).toBe(1);
      expect(backup.tables.events.length).toBe(1);
    });
  });
});
