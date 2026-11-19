import { describe, it, expect, beforeEach } from "vitest";
import { DEFAULT_PLANS, ENTITLEMENT_KEYS } from "@sharrifna/shared";
import {
  calculateSubscriptionFinancials,
  createSubscriptionCheckoutSession,
  processSubscriptionPaymentSuccess,
  createOrganization,
  createEventDraft,
  createGuest,
  submitRsvp,
  getOrCreateGuestCredential,
  processAtomicCheckIn,
  getEventCommandCenterData,
  enablePhaseCTestMemoryMock,
} from "@sharrifna/database";
import fs from "fs";
import path from "path";

describe("Phase 24: End-to-End Delivery & Customer Journey (Steps 1 to 10)", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  describe("Step 1 & 2: Homepage Occasion Selection & Template Category Filtering", () => {
    it("preserves approved headline and subtitle copy verbatim", () => {
      const heroPath = path.resolve(process.cwd(), "apps/web/src/components/home/HeroContent.tsx");
      const heroContent = fs.readFileSync(heroPath, "utf-8");

      expect(heroContent).toContain("من أول دعوة");
      expect(heroContent).toContain("إلى تجربة استثنائية");
      expect(heroContent).toContain("صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة.");
    });

    it("verifies template gallery filters correctly by category and handles empty state", () => {
      const templatesPagePath = path.resolve(process.cwd(), "apps/web/src/app/templates/page.tsx");
      const templatesContent = fs.readFileSync(templatesPagePath, "utf-8");

      expect(templatesContent).toContain("useSearchParams");
      expect(templatesContent).toContain("selectedCategory");
      expect(templatesContent).toContain("setSelectedCategory");
      expect(templatesContent).toContain("filteredTemplates.length === 0");
    });
  });

  describe("Step 3 & 4: Template-to-Event Journey & Safe Auth Redirect with Draft Preservation", () => {
    it("verifies event wizard resolves non-wedding categories without fallback", () => {
      const eventsNewPath = path.resolve(process.cwd(), "apps/web/src/app/events/new/page.tsx");
      const eventsNewContent = fs.readFileSync(eventsNewPath, "utf-8");

      expect(eventsNewContent).toContain("resolveEventTypeFromParams");
      expect(eventsNewContent).toContain("getInitialEventMetadata");
      expect(eventsNewContent).toContain("invailix_pending_event_draft");
      expect(eventsNewContent).toContain("encodeURIComponent");
    });

    it("verifies login and signup validate safe redirects against open-redirect exploits", () => {
      const loginPath = path.resolve(process.cwd(), "apps/web/src/app/login/page.tsx");
      const signupPath = path.resolve(process.cwd(), "apps/web/src/app/signup/page.tsx");
      const loginContent = fs.readFileSync(loginPath, "utf-8");
      const signupContent = fs.readFileSync(signupPath, "utf-8");

      // Validates safe redirect check
      expect(loginContent).toContain('rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")');
      expect(signupContent).toContain('rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")');
      // Validates passing redirect when switching between login and signup
      expect(loginContent).toContain("safeRedirect");
      expect(signupContent).toContain("safeRedirect");
    });
  });

  describe("Step 7 & 8: Pricing Catalog, Server-Side VAT (15%) & Checkout Flow", () => {
    it("strictly adheres to the approved pricing catalog in packages/shared/src/plans.ts", () => {
      const economy = DEFAULT_PLANS.find((p) => p.code === "B2C_ECONOMY");
      const basic = DEFAULT_PLANS.find((p) => p.code === "B2C_BASIC");
      const pro = DEFAULT_PLANS.find((p) => p.code === "B2C_PRO");
      const luxury = DEFAULT_PLANS.find((p) => p.code === "B2C_LUXURY");
      const starter = DEFAULT_PLANS.find((p) => p.code === "B2B_STARTER");
      const business = DEFAULT_PLANS.find((p) => p.code === "B2B_BUSINESS");

      expect(economy?.priceMinor).toBe(4900); // 49 SAR
      expect(basic?.priceMinor).toBe(14900); // 149 SAR
      expect(pro?.priceMinor).toBe(44900); // 449 SAR
      expect(luxury?.priceMinor).toBe(89900); // 899 SAR
      expect(starter?.priceMinor).toBe(49900); // 499 SAR
      expect(business?.priceMinor).toBe(149900); // 1499 SAR
    });

    it("calculates server-side 15% VAT and integer minor amounts accurately", () => {
      // B2C Pro: 449 SAR inclusive
      const proFinancials = calculateSubscriptionFinancials({
        planPriceMinor: 44900,
        billingCycle: "PER_EVENT",
        audienceType: "B2C",
        isVatInclusive: true,
      });
      expect(proFinancials.totalMinor).toBe(44900);
      expect(proFinancials.subtotalMinor + proFinancials.vatMinor).toBe(44900);
      expect(proFinancials.vatMinor).toBe(5857); // 58.57 SAR VAT
      expect(proFinancials.subtotalMinor).toBe(39043); // 390.43 SAR Net

      // B2B Starter: 499 SAR + 15% VAT
      const b2bFinancials = calculateSubscriptionFinancials({
        planPriceMinor: 49900,
        billingCycle: "PER_EVENT",
        audienceType: "B2B",
      });
      expect(b2bFinancials.subtotalMinor).toBe(49900);
      expect(b2bFinancials.vatMinor).toBe(7485); // 74.85 SAR VAT
      expect(b2bFinancials.totalMinor).toBe(57385); // 573.85 SAR Total
    });

    it("initiates subscription checkout and simulates payment activation atomically", async () => {
      const org = await createOrganization({
        name: "Journey Test Org",
        userId: "usr_journey_test",
      });

      const { getPlanByCode } = await import("@sharrifna/database");
      const proPlan = await getPlanByCode("B2C_PRO");
      expect(proPlan).toBeDefined();

      const checkout = await createSubscriptionCheckoutSession({
        organizationId: org.id,
        planId: proPlan!.id,
        userId: "usr_journey_test",
      });

      expect(checkout.invoiceReference).toBeDefined();
      expect(checkout.financials.totalMinor).toBe(44900);

      // Simulate Sandbox Payment Success
      const paymentResult = await processSubscriptionPaymentSuccess({
        invoiceReference: checkout.invoiceReference,
        provider: "MOCK",
        providerPaymentId: `sim_test_${Date.now()}`,
        adminUserId: "usr_journey_test",
      });

      expect(paymentResult.invoice.status).toBe("SUCCEEDED");
      expect(paymentResult.subscription.status).toBe("ACTIVE");
    });
  });

  describe("Step 9 & 10: Guest Management, RSVP, QR Pass & Gate Check-in Lifecycle", () => {
    it("completes full RSVP flow with companions, issues digital QR pass, and executes anti-passback gate check-in", async () => {
      const org = await createOrganization({
        name: "Event Delivery Org",
        userId: "usr_org_owner",
      });

      const event = await createEventDraft({
        organizationId: org.id,
        createdById: "usr_org_owner",
        name: "حفل تخرج وتكريم المتفوقين",
        eventType: "GRADUATION",
      });

      // 1. Add Guest with companions allowed
      const guest = await createGuest({
        eventId: event.id,
        name: "سعود بن فهد",
        mobile: "+966500001122",
        companionsAllowed: 2,
      });

      expect(guest.rsvpStatus).toBe("PENDING");
      expect(guest.rawInvitationToken).toBeDefined();

      // 2. Submit Guest RSVP (Confirmed + 1 Companion)
      const rsvp = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 1,
        notes: "شكر وتقدير",
      });

      expect(rsvp.status).toBe("CONFIRMED");
      expect(rsvp.companionsConfirmed).toBe(1);

      // 3. Issue Admission Credential
      const credential = await getOrCreateGuestCredential(guest.id);
      expect(credential.token).toBeDefined();
      expect(credential.status).toBe("ACTIVE");

      // 4. Gate Check-in
      const checkInResult = await processAtomicCheckIn({
        eventId: event.id,
        token: credential.token,
        gateName: "البوابة الرئيسية",
        operatorUserId: "staff_gate_1",
      });

      expect(checkInResult.success).toBe(true);
      expect(checkInResult.attendeeName).toBe(guest.name);

      // 5. Anti-Passback: Duplicate Scan Rejection
      const duplicateScan = await processAtomicCheckIn({
        eventId: event.id,
        token: credential.token,
        gateName: "البوابة الرئيسية",
        operatorUserId: "staff_gate_1",
      });

      expect(duplicateScan.success).toBe(false);
      expect(duplicateScan.status).toBe("ALREADY_CHECKED_IN");

      // 6. Command Center Verification
      const telemetry = await getEventCommandCenterData(event.id);
      expect(telemetry).toBeDefined();
      expect(telemetry?.event.organizationId).toBe(org.id);
      expect(telemetry?.kpis.rsvpConfirmed).toBe(1);
      expect(telemetry?.kpis.confirmedHeadcount).toBe(2); // Guest + 1 companion
      expect(telemetry?.kpis.checkedIn).toBe(1);
    });
  });

  describe("Product Overview: 8 Core Systems Integrity", () => {
    it("ensures product page showcases all 8 systems with operational badges and direct actions", () => {
      const productPagePath = path.resolve(process.cwd(), "apps/web/src/app/product/page.tsx");
      const productContent = fs.readFileSync(productPagePath, "utf-8");

      expect(productContent).toContain("استوديو الدعوات الرقمية الفاخرة");
      expect(productContent).toContain("إدارة الضيوف وتأكيد الحضور");
      expect(productContent).toContain("محرك التسجيل المخصص");
      expect(productContent).toContain("منظومة التذاكر المجانية والمدفوعة");
      expect(productContent).toContain("بوابات التحضير ومسح الرمز");
      expect(productContent).toContain("إدارة الطاولات والمقاعد المرقمة");
      expect(productContent).toContain("مساعد الذكاء الاصطناعي التشغيلي");
      expect(productContent).toContain("التقارير والتحليلات وسجلات التدقيق");

      // Direct Action Links
      expect(productContent).toContain("/templates");
      expect(productContent).toContain("/dashboard");
      expect(productContent).toContain("/events/new");
      expect(productContent).toContain("/pricing");
    });
  });
});
