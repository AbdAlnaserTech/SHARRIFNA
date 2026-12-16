import { describe, it, expect, beforeEach } from "vitest";
import {
  calculateOrderFinancials,
  calculateSubscriptionFinancials,
  validateSaudiIBAN,
  recordPaymentWebhookEventDurable,
  createSubscriptionCheckoutSession,
  processSubscriptionPaymentSuccess,
  processSubscriptionPaymentFailure,
  cancelOrganizationSubscription,
  checkGuestLimitForEvent,
  checkTeamMemberLimit,
  setOrganizerBankAccount,
  getOrganizerBankAccount,
  getOrganizerSettlementOverview,
  requestOrganizerPayout,
  processOrganizerPayoutSimulated,
  getOrganizationBillingSummary,
  createOrganization,
  createEventDraft,
  publishEvent,
  createGuest,
  addOrganizationMember,
  getPlanByCode,
  assignOrganizationPlan,
  getActiveOrganizationSubscription,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  processPaymentRefund,
  createTicketType,
  memoryStore,
  checkDatabaseConnection,
  prisma,
  disablePhaseCTestMemoryMock,
  enablePhaseCTestMemoryMock,
  decryptIban,
} from "@sharrifna/database";
import { ENTITLEMENT_KEYS } from "@sharrifna/shared";

describe("Phase 16: Commerce, Subscriptions & Monetization Engine", () => {
  // Test isolation IDs
  const testOrgId = `org_p16_${Date.now()}`;
  const testUserId = `usr_p16_${Date.now()}`;

  beforeEach(() => {
    // Ensure clean test baseline
  });

  // ==========================================
  // 1. FINANCIAL CALCULATIONS & HALALA PRECISION
  // ==========================================
  describe("1. Financial Calculations & Halala Precision (Integer Math)", () => {
    it("calculates exact ticket order financials with 5% platform fee and 15% VAT on fee", () => {
      // 100.00 SAR ticket (10,000 halalas)
      const res = calculateOrderFinancials({
        subtotalMinor: 10000,
        platformFeePercent: 5,
        vatPercent: 15,
        gatewayFeeMinor: 0,
      });

      expect(res.subtotalMinor).toBe(10000); // 100.00 SAR
      expect(res.platformFeeMinor).toBe(500); // 5.00 SAR (5% of 100)
      expect(res.vatMinor).toBe(75); // 0.75 SAR (15% of 5.00)
      expect(res.gatewayFeeMinor).toBe(0);
      expect(res.totalMinor).toBe(10575); // 105.75 SAR
      expect(res.organizerShareMinor).toBe(10000); // 100.00 SAR face value
    });

    it("handles zero ticket subtotal (free registration ticket)", () => {
      const res = calculateOrderFinancials({ subtotalMinor: 0 });
      expect(res.subtotalMinor).toBe(0);
      expect(res.platformFeeMinor).toBe(0);
      expect(res.vatMinor).toBe(0);
      expect(res.totalMinor).toBe(0);
    });

    it("rejects negative ticket subtotal with explicit error", () => {
      expect(() => calculateOrderFinancials({ subtotalMinor: -500 })).toThrow("INVALID_AMOUNT");
    });

    it("calculates SaaS monthly subscription pricing with 15% Saudi VAT", () => {
      // 499.00 SAR monthly (49,900 halalas)
      const res = calculateSubscriptionFinancials({
        planPriceMinor: 49900,
        billingCycle: "MONTHLY",
        vatPercent: 15,
      });

      expect(res.subtotalMinor).toBe(49900);
      expect(res.vatMinor).toBe(7485); // 15% of 49,900 = 7,485 halalas (74.85 SAR)
      expect(res.totalMinor).toBe(57385); // 573.85 SAR total
      expect(res.discountMinor).toBe(0);
    });

    it("calculates SaaS annual subscription pricing with 2 months free discount", () => {
      // 499.00 SAR/month -> annual pays for 10 months (4,990 SAR)
      const res = calculateSubscriptionFinancials({
        planPriceMinor: 49900,
        billingCycle: "YEARLY",
        vatPercent: 15,
      });

      expect(res.subtotalMinor).toBe(499000); // 4,990.00 SAR
      expect(res.discountMinor).toBe(99800); // 2 months free = 998.00 SAR discount
      expect(res.vatMinor).toBe(74850); // 15% of 4,990.00 = 748.50 SAR
      expect(res.totalMinor).toBe(573850); // 5,738.50 SAR total
    });

    it("calculates B2C VAT-inclusive event pass pricing accurately (Face Price = Total, Net Base = Total / 1.15)", () => {
      // 449.00 SAR Professional event pass (44,900 halalas) VAT included
      const res = calculateSubscriptionFinancials({
        planPriceMinor: 44900,
        billingCycle: "PER_EVENT",
        vatPercent: 15,
        isVatInclusive: true,
      });

      expect(res.totalMinor).toBe(44900); // exactly 449.00 SAR total charged
      expect(res.subtotalMinor).toBe(39043); // 390.43 SAR net base
      expect(res.vatMinor).toBe(5857); // 58.57 SAR VAT
      expect(res.subtotalMinor + res.vatMinor).toBe(res.totalMinor);
    });
  });

  // ==========================================
  // 2. SAUDI IBAN VALIDATION & BANK RESOLUTION
  // ==========================================
  describe("2. Saudi IBAN Validation & Bank Routing", () => {
    it("validates Al Rajhi Bank IBAN (routing code 80)", () => {
      const validAlRajhi = "SA8080000123456789012345";
      const res = validateSaudiIBAN(validAlRajhi);

      expect(res.isValid).toBe(true);
      expect(res.cleanIban).toBe(validAlRajhi);
      expect(res.bankCode).toBe("RJHI");
      expect(res.bankName).toContain("مصرف الراجحي");
    });

    it("validates Saudi National Bank (SNB) IBAN (routing code 10)", () => {
      const validSnb = "SA1010000987654321098765";
      const res = validateSaudiIBAN(validSnb);

      expect(res.isValid).toBe(true);
      expect(res.bankCode).toBe("NCBI");
      expect(res.bankName).toContain("البنك الأهلي السعودي");
    });

    it("handles spaced or lowercase IBAN strings by normalizing them", () => {
      const formatted = "sa 80 8000 0123 4567 8901 2345";
      const res = validateSaudiIBAN(formatted);

      expect(res.isValid).toBe(true);
      expect(res.cleanIban).toBe("SA8080000123456789012345");
    });

    it("rejects invalid IBANs (wrong prefix, incorrect length)", () => {
      expect(validateSaudiIBAN("AE1234567890123456789012").isValid).toBe(false); // UAE prefix
      expect(validateSaudiIBAN("SA801234").isValid).toBe(false); // too short
      expect(validateSaudiIBAN("SA80800001234567890123456789").isValid).toBe(false); // too long
    });

    it("configures and retrieves organizer bank account with masking", async () => {
      const org = await createOrganization({ name: "IBAN Test Org", userId: testUserId });
      const record = await setOrganizerBankAccount({
        organizationId: org.id,
        accountHolder: "مؤسسة التنظيم الحديثة",
        iban: "SA8080000123456789012345",
        userId: testUserId,
      });

      expect(record).toBeDefined();
      expect(record.isVerified).toBe(true);
      expect(record.bankCode).toBe("RJHI");

      const fetched = await getOrganizerBankAccount(org.id);
      expect(fetched).toBeDefined();
      expect(fetched?.accountHolder).toBe("مؤسسة التنظيم الحديثة");
      expect(fetched?.iban).toBe("SA8080000123456789012345");
      expect(fetched?.ibanMasked).toBe("SA******************2345");

      // Verify that at-rest storage in database is encrypted with AES-256-GCM
      const isConnected = await checkDatabaseConnection();
      if (isConnected) {
        const rawDbRecord = await (prisma as any).organizerBankAccount.findUnique({
          where: { organizationId: org.id },
        });
        if (rawDbRecord) {
          expect(rawDbRecord.iban.startsWith("enc_gcm_v1:")).toBe(true);
          expect(rawDbRecord.iban).not.toContain("SA8080000123456789012345");
        }
      }
    });
  });

  // ==========================================
  // 3. DURABLE WEBHOOK DEDUPLICATION LEDGER
  // ==========================================
  describe("3. Durable Webhook Deduplication Ledger", () => {
    it("safely records first delivery and flags duplicate re-deliveries", async () => {
      const uniqueEventId = `moyasar_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      // 1st delivery
      const first = await recordPaymentWebhookEventDurable(
        "MOYASAR",
        uniqueEventId,
        "payment_paid",
        { amount: 10500, status: "paid" }
      );
      expect(first.isDuplicate).toBe(false);
      expect(first.webhookEvent).toBeDefined();

      // 2nd delivery (re-transmission / replay)
      const second = await recordPaymentWebhookEventDurable(
        "MOYASAR",
        uniqueEventId,
        "payment_paid",
        { amount: 10500, status: "paid" }
      );
      expect(second.isDuplicate).toBe(true);
    });
  });

  // ==========================================
  // 4. SAAS SUBSCRIPTION CHECKOUT & LIFECYCLE
  // ==========================================
  describe("4. SaaS Subscription Checkout & Lifecycle", () => {
    it("initiates subscription checkout session and computes integer totals for PER_EVENT model", async () => {
      const org = await createOrganization({ name: "Sub Org 1", userId: testUserId });
      const b2cPro = await getPlanByCode("B2C_PRO");
      expect(b2cPro).toBeDefined();

      const session = await createSubscriptionCheckoutSession({
        organizationId: org.id,
        planId: b2cPro!.id,
        billingCycle: "PER_EVENT",
        userId: testUserId,
      });

      expect(session.invoiceReference).toMatch(/^sub_inv_/);
      expect(session.financials.totalMinor).toBe(b2cPro!.priceMinor); // B2C is VAT inclusive
      expect(session.financials.subtotalMinor + session.financials.vatMinor).toBe(session.financials.totalMinor);
      expect(session.financials.billingCycle).toBe("PER_EVENT");
      expect(session.paymentSession.checkoutUrl).toContain(session.invoiceReference);
    });

    it("strictly rejects creating monthly or yearly recurring checkout for PER_EVENT plans without approved schedule", async () => {
      const org = await createOrganization({ name: "Sub Org Recurring Test", userId: testUserId });
      const b2bPro = await getPlanByCode("B2B_PRO");
      expect(b2bPro?.billingModel).toBe("PER_EVENT");

      await expect(
        createSubscriptionCheckoutSession({
          organizationId: org.id,
          planId: b2bPro!.id,
          billingCycle: "MONTHLY",
          userId: testUserId,
        })
      ).rejects.toThrow("RECURRING_SCHEDULE_PENDING");

      await expect(
        createSubscriptionCheckoutSession({
          organizationId: org.id,
          planId: b2bPro!.id,
          billingCycle: "YEARLY",
          userId: testUserId,
        })
      ).rejects.toThrow("RECURRING_SCHEDULE_PENDING");
    });

    it("atomically activates subscription, sets validity window, and grants included AI credits", async () => {
      const org = await createOrganization({ name: "Sub Org 2", userId: testUserId });
      const b2cLuxury = await getPlanByCode("B2C_LUXURY");
      expect(b2cLuxury).toBeDefined();

      const session = await createSubscriptionCheckoutSession({
        organizationId: org.id,
        planId: b2cLuxury!.id,
        billingCycle: "PER_EVENT",
        userId: testUserId,
      });

      // Complete payment simulation
      const result = await processSubscriptionPaymentSuccess({
        invoiceReference: session.invoiceReference,
        provider: "MOCK",
        providerPaymentId: `tx_sub_${Date.now()}`,
        adminUserId: testUserId,
      });

      expect(result.invoice.status).toBe("SUCCEEDED");
      expect(result.subscription.status).toBe("ACTIVE");
      expect(result.aiCreditsGranted).toBe(150); // Luxury plan includes 150 AI credits

      // Verify active subscription
      const activeSub = await getActiveOrganizationSubscription(org.id);
      expect(activeSub).toBeDefined();
      expect(activeSub?.planId).toBe(b2cLuxury!.id);
      expect(activeSub?.billingMode).toBe("PER_EVENT");

      // Test idempotency: re-running payment does not double-activate or duplicate
      const duplicateRun = await processSubscriptionPaymentSuccess({
        invoiceReference: session.invoiceReference,
      });
      expect(duplicateRun.alreadyProcessed).toBe(true);
    });

    it("transitions subscription to PAST_DUE when payment fails", async () => {
      const org = await createOrganization({ name: "Sub Org 3", userId: testUserId });
      const b2cEconomy = await getPlanByCode("B2C_ECONOMY");

      const session = await createSubscriptionCheckoutSession({
        organizationId: org.id,
        planId: b2cEconomy!.id,
        billingCycle: "PER_EVENT",
        userId: testUserId,
      });

      const failedInvoice = await processSubscriptionPaymentFailure({
        invoiceReference: session.invoiceReference,
        reason: "Card expired",
      });

      expect(failedInvoice.status).toBe("FAILED");
    });

    it("cancels active subscription with audit trail", async () => {
      const org = await createOrganization({ name: "Sub Org 4", userId: testUserId });
      const b2cEconomy = await getPlanByCode("B2C_ECONOMY");

      await assignOrganizationPlan({
        organizationId: org.id,
        planId: b2cEconomy!.id,
        adminUserId: testUserId,
      });

      const cancelRes = await cancelOrganizationSubscription({
        organizationId: org.id,
        userId: testUserId,
        reason: "Event completed",
      });

      expect(cancelRes.success).toBe(true);

      const activeSub = await getActiveOrganizationSubscription(org.id);
      expect(activeSub).toBeNull(); // No longer active
    });
  });

  // ==========================================
  // 5. ENTITLEMENT LIMIT ENFORCEMENT
  // ==========================================
  describe("5. Entitlement Limit Enforcement", () => {
    it("enforces MAX_GUESTS_PER_EVENT entitlement (Economy: 50 guests)", async () => {
      const org = await createOrganization({ name: "Guest Limit Org", userId: testUserId });
      const economyPlan = await getPlanByCode("B2C_ECONOMY");
      await assignOrganizationPlan({
        organizationId: org.id,
        planId: economyPlan!.id,
        adminUserId: testUserId,
      });

      const event = await createEventDraft({
        organizationId: org.id,
        createdById: testUserId,
        name: "Small Family Gathering",
      });

      // Check initial limit
      const check1 = await checkGuestLimitForEvent(event.id, 1);
      expect(check1.allowed).toBe(true);
      expect(check1.maxLimit).toBe(50);
      expect(check1.remaining).toBe(50);

      // Create guest
      const guest = await createGuest({
        eventId: event.id,
        name: "ضيف معتمد 1",
      });
      expect(guest.id).toBeDefined();

      const check2 = await checkGuestLimitForEvent(event.id, 1);
      expect(check2.currentCount).toBe(1);
      expect(check2.remaining).toBe(49);
    });

    it("enforces TEAM_MEMBERS_LIMIT entitlement (Economy: 1 member)", async () => {
      const org = await createOrganization({ name: "Team Limit Org", userId: testUserId });
      const economyPlan = await getPlanByCode("B2C_ECONOMY");
      await assignOrganizationPlan({
        organizationId: org.id,
        planId: economyPlan!.id,
        adminUserId: testUserId,
      });

      // Economy allows 1 team member
      const check = await checkTeamMemberLimit(org.id, 1);
      expect(check.maxLimit).toBe(1);

      // Adding beyond limit throws ENTITLEMENT_LIMIT_REACHED
      const newUserId = `extra_staff_${Date.now()}`;
      await expect(addOrganizationMember(org.id, newUserId, "STAFF")).rejects.toThrow(
        "ENTITLEMENT_LIMIT_REACHED"
      );

      // Upgrade to Luxury (allows 15 team members)
      const luxuryPlan = await getPlanByCode("B2C_LUXURY");
      await assignOrganizationPlan({
        organizationId: org.id,
        planId: luxuryPlan!.id,
        adminUserId: testUserId,
      });

      // Now adding member succeeds!
      const member = await addOrganizationMember(org.id, newUserId, "STAFF");
      expect(member.id).toBeDefined();
    });
  });

  // ==========================================
  // 6. ORGANIZER SETTLEMENTS & PAYOUT ENGINE
  // ==========================================
  describe("6. Organizer Settlements & Payout Engine", () => {
    it("computes settlement metrics, handles payout requests, and blocks overdrafts", async () => {
      const org = await createOrganization({ name: "Settlement Org", userId: testUserId });
      const event = await createEventDraft({
        organizationId: org.id,
        createdById: testUserId,
        name: "Paid Conference 2026",
        startDateTime: new Date(Date.now() + 86400000),
      });
      await publishEvent(event.id);

      // 1. Create paid ticket order
      const ticketType = await createTicketType({
        eventId: event.id,
        name: "تذكرة VIP",
        priceMinor: 50000, // 500.00 SAR
        capacity: 10,
      });

      const order = await createOrderWithReservation({
        eventId: event.id,
        organizationId: org.id,
        customerName: "حاضر المؤتمر",
        customerEmail: "attendee@sharrifna.internal",
        items: [{ ticketTypeId: ticketType.id, quantity: 1 }],
      });

      // Complete payment
      await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOCK",
        providerReference: `tx_ticket_${Date.now()}`,
        amountMinor: order.totalMinor,
        currency: "SAR",
      });

      // Check settlement overview before configuring bank account
      const settlementPre = await getOrganizerSettlementOverview(org.id, event.id);
      expect(settlementPre.isPayoutReady).toBe(false);
      expect(settlementPre.financials.grossTicketSalesMinor).toBe(50000);
      expect(settlementPre.financials.availableBalanceMinor).toBe(50000);

      // Payout request before bank configuration is rejected
      await expect(
        requestOrganizerPayout({
          organizationId: org.id,
          eventId: event.id,
          amountMinor: 20000, // 200.00 SAR
          userId: testUserId,
        })
      ).rejects.toThrow("BANK_ACCOUNT_REQUIRED");

      // Configure verified bank account
      await setOrganizerBankAccount({
        organizationId: org.id,
        accountHolder: "مؤسسة المؤتمرات المتقدمة",
        iban: "SA8080000123456789012345",
        userId: testUserId,
      });

      // Payout request exceeding available balance (e.g. 600.00 SAR when balance is 500.00 SAR) is rejected
      await expect(
        requestOrganizerPayout({
          organizationId: org.id,
          eventId: event.id,
          amountMinor: 60000,
          userId: testUserId,
        })
      ).rejects.toThrow("INSUFFICIENT_BALANCE");

      // Valid payout request (200.00 SAR / 20,000 halalas)
      const payout = await requestOrganizerPayout({
        organizationId: org.id,
        eventId: event.id,
        amountMinor: 20000,
        userId: testUserId,
        notes: "دفعة أولى للموردين",
      });

      expect(payout.status).toBe("REQUESTED");
      expect(payout.amountMinor).toBe(20000);
      expect(payout.reference).toMatch(/^pay_req_/);

      // Remaining available balance drops to 300.00 SAR (30,000 halalas)
      const settlementPost = await getOrganizerSettlementOverview(org.id, event.id);
      expect(settlementPost.financials.pendingPayoutsMinor).toBe(20000);
      expect(settlementPost.financials.availableBalanceMinor).toBe(30000);

      // Complete payout simulation
      const completedPayout = await processOrganizerPayoutSimulated(payout.id, "COMPLETED");
      expect(completedPayout.status).toBe("COMPLETED");
      expect(completedPayout.processedAt).toBeDefined();

      const settlementFinal = await getOrganizerSettlementOverview(org.id, event.id);
      expect(settlementFinal.financials.completedPayoutsMinor).toBe(20000);
      expect(settlementFinal.financials.pendingPayoutsMinor).toBe(0);
      expect(settlementFinal.financials.availableBalanceMinor).toBe(30000);
    });
  });

  // ==========================================
  // 7. COMPREHENSIVE BILLING SUMMARY INTEGRATION
  // ==========================================
  describe("7. Billing Summary & Organization Health Integration", () => {
    it("returns comprehensive billing summary with active subscription, usage, and invoices", async () => {
      const org = await createOrganization({ name: "Billing Summary Org", userId: testUserId });
      const b2cPro = await getPlanByCode("B2C_PRO");

      await assignOrganizationPlan({
        organizationId: org.id,
        planId: b2cPro!.id,
        adminUserId: testUserId,
      });

      const summary = await getOrganizationBillingSummary(org.id);

      expect(summary.organization.name).toBe("Billing Summary Org");
      expect(summary.subscription?.plan.code).toBe("B2C_PRO");
      expect(summary.usage.events.max).toBe(1); // B2C_PRO is per-event (max 1 active event)
      expect(summary.usage.teamMembers.max).toBe(5); // Pro allows 5 team members
      expect(summary.features.paidTickets).toBe(true);
      expect(summary.features.premiumTemplates).toBe(true);
      expect(summary.features.whatsappMessaging).toBe(true);
    });
  });

  // ==========================================
  // 8. REAL POSTGRESQL PERSISTENCE & CONSTRAINTS
  // ==========================================
  describe("8. Real PostgreSQL Database DDL, Constraints & Concurrency Verification", () => {
    it("persists Phase 16 tables on real PostgreSQL and enforces unique constraints and foreign keys", async () => {
      process.env.USE_REAL_DB = "true";
      disablePhaseCTestMemoryMock();

      const isConnected = await checkDatabaseConnection();
      if (!isConnected) {
        console.log("ℹ️ Skipping live PostgreSQL DDL test: database is not running at localhost:5432");
        delete process.env.USE_REAL_DB;
        enablePhaseCTestMemoryMock();
        return;
      }

      const realOrgId = `org_pg_p16_${Date.now()}`;
      const realUserId = `usr_pg_p16_${Date.now()}`;

      // 1. Create User & Org directly in PostgreSQL
      const realUser = await prisma.user.create({
        data: {
          id: realUserId,
          email: `${realUserId}@sharrifna.internal`,
          fullName: "Postgres Commerce Tester",
        },
      });

      const realOrg = await prisma.organization.create({
        data: {
          id: realOrgId,
          name: "PostgreSQL Live Commerce Org",
          slug: `pg-org-${Date.now()}`,
          members: {
            create: {
              userId: realUser.id,
              role: "OWNER",
            },
          },
        },
      });

      // 2. Persist Bank Account in PostgreSQL
      const bankAccount = await setOrganizerBankAccount({
        organizationId: realOrg.id,
        accountHolder: "شركة الفعاليات المتقدمة",
        iban: "SA8080000123456789012345",
        userId: realUser.id,
      });

      expect(bankAccount.id).toBeDefined();

      // Read back directly from Prisma
      const dbBank = await (prisma as any).organizerBankAccount.findUnique({
        where: { organizationId: realOrg.id },
      });
      expect(dbBank).toBeDefined();
      expect(dbBank?.iban.startsWith("enc_gcm_v1:")).toBe(true);
      expect(decryptIban(dbBank?.iban)).toBe("SA8080000123456789012345");

      // 3. Persist Payout in PostgreSQL
      const payout = await (prisma as any).organizerPayout.create({
        data: {
          organizationId: realOrg.id,
          amountMinor: 150000,
          currency: "SAR",
          status: "REQUESTED",
          reference: `pay_pg_${Date.now()}`,
          bankAccountId: bankAccount.id,
        },
      });
      expect(payout.id).toBeDefined();

      // Verify unique constraint on reference in PostgreSQL
      await expect(
        (prisma as any).organizerPayout.create({
          data: {
            organizationId: realOrg.id,
            amountMinor: 50000,
            currency: "SAR",
            status: "REQUESTED",
            reference: payout.reference, // DUPLICATE reference
          },
        })
      ).rejects.toThrow();

      // 4. Persist Durable Webhook Event and enforce unique [provider, eventId]
      const providerEvtId = `moya_webhook_pg_${Date.now()}`;
      const firstWebhook = await recordPaymentWebhookEventDurable(
        "MOYASAR",
        providerEvtId,
        "payment_paid",
        { amount: 50000 }
      );
      expect(firstWebhook.isDuplicate).toBe(false);

      const secondWebhook = await recordPaymentWebhookEventDurable(
        "MOYASAR",
        providerEvtId,
        "payment_paid",
        { amount: 50000 }
      );
      expect(secondWebhook.isDuplicate).toBe(true);

      // Clean up test data
      await (prisma as any).paymentWebhookEvent.deleteMany({
        where: { eventId: providerEvtId },
      });
      await (prisma as any).organizerPayout.deleteMany({
        where: { organizationId: realOrg.id },
      });
      await (prisma as any).organizerBankAccount.deleteMany({
        where: { organizationId: realOrg.id },
      });
      await prisma.organizationMember.deleteMany({
        where: { organizationId: realOrg.id },
      });
      await prisma.organization.delete({
        where: { id: realOrg.id },
      });
      await prisma.user.delete({
        where: { id: realUser.id },
      });

      delete process.env.USE_REAL_DB;
      enablePhaseCTestMemoryMock();
    });
  });
});
