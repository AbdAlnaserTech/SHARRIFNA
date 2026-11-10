import { describe, it, expect } from "vitest";
import {
  createOrganization,
  createUser,
  createEventDraft,
  getPlans,
  getPlanByCode,
  assignOrganizationPlan,
  getOrganizationEntitlements,
  checkEntitlement,
  getUsageLimit,
  adjustAICredits,
  getAICreditAdjustments,
  setOrganizationStatus,
  verifyOrganizationActive,
  getAdminDashboardMetrics,
  getAdminCommerceReport,
} from "@sharrifna/database";
import { ENTITLEMENT_KEYS } from "@sharrifna/shared";

describe("Phase 8: End-to-End Platform Admin Journeys", () => {
  it("Journey A: Platform Admin Plan Assignment & Entitlement Enforcement", async () => {
    // 1. Setup Organization & Super Admin
    const superAdmin = await createUser({
      email: "superadmin_journey_a@sharrifna.com",
      password: "password123",
      fullName: "Super Admin",
    });

    const org = await createOrganization({
      name: "B2B Events Agency Hub",
      userId: superAdmin.id,
    });

    // 2. Organization is assigned default economy plan (1 event, 50 guests)
    const economyPlan = await getPlanByCode("B2C_ECONOMY");
    await assignOrganizationPlan({
      organizationId: org.id,
      planId: economyPlan!.id,
      adminUserId: superAdmin.id,
    });

    const initialLimit = await getUsageLimit(org.id, ENTITLEMENT_KEYS.MAX_EVENTS);
    expect(initialLimit).toBe(1);

    // 3. Admin assigns B2B_PRO plan (1 event per purchase, 3000 guests, 1000 AI credits)
    const b2bProPlan = await getPlanByCode("B2B_PRO");
    expect(b2bProPlan).toBeDefined();

    const sub = await assignOrganizationPlan({
      organizationId: org.id,
      planId: b2bProPlan!.id,
      adminUserId: superAdmin.id,
      notes: "Annual enterprise contract approved",
    });

    expect(sub.status).toBe("ACTIVE");

    // 4. Entitlements update dynamically
    const maxEvents = await getUsageLimit(org.id, ENTITLEMENT_KEYS.MAX_EVENTS);
    expect(maxEvents).toBe(1);

    const maxGuests = await getUsageLimit(org.id, ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT);
    expect(maxGuests).toBe(3000);

    const hasPaidTickets = await checkEntitlement(org.id, ENTITLEMENT_KEYS.PAID_TICKETS);
    expect(hasPaidTickets).toBe(true);
  });

  it("Journey B: AI Credit Admin Manual Adjustment with Full Ledger Audit Trail", async () => {
    const adminUser = await createUser({
      email: "finance_admin@sharrifna.com",
      password: "password123",
      fullName: "Finance Admin",
    });

    const org = await createOrganization({
      name: "Luxury Gala Organization",
      userId: adminUser.id,
    });

    // 1. Initial balance is 0
    expect(org.aiCreditBalance).toBe(0);

    // 2. Admin adds 300 credits with support ticket reference
    const adjustment1 = await adjustAICredits({
      organizationId: org.id,
      adminUserId: adminUser.id,
      amount: 300,
      reason: "Complementary credits for annual renewal promo",
      reference: "INV-2026-901",
    });

    expect(adjustment1.balanceBefore).toBe(0);
    expect(adjustment1.balanceAfter).toBe(300);

    // 3. Admin deducts 50 credits due to quota correction
    const adjustment2 = await adjustAICredits({
      organizationId: org.id,
      adminUserId: adminUser.id,
      amount: -50,
      reason: "Correction of over-allocated credits",
      reference: "INV-2026-901-CORR",
    });

    expect(adjustment2.balanceBefore).toBe(300);
    expect(adjustment2.balanceAfter).toBe(250);

    // 4. Query ledger
    const ledger = await getAICreditAdjustments(org.id);
    expect(ledger.length).toBe(2);
    expect(ledger[0].amount).toBe(-50);
    expect(ledger[1].amount).toBe(300);
  });

  it("Journey C: Organization Suspension & Reactivation Lifecycle", async () => {
    const adminUser = await createUser({
      email: "compliance_admin@sharrifna.com",
      password: "password123",
      fullName: "Compliance Admin",
    });

    const org = await createOrganization({
      name: "Suspicious Agency Co",
      userId: adminUser.id,
    });

    // 1. Org is active
    await expect(verifyOrganizationActive(org.id)).resolves.not.toThrow();

    // 2. Admin suspends org
    const suspendedOrg = await setOrganizationStatus({
      organizationId: org.id,
      status: "SUSPENDED",
      adminUserId: adminUser.id,
      reason: "Terms of service compliance review pending",
    });

    expect(suspendedOrg.status).toBe("SUSPENDED");
    await expect(verifyOrganizationActive(org.id)).rejects.toThrow("ORGANIZATION_SUSPENDED");

    // 3. Operational actions are blocked
    await expect(
      createEventDraft({
        organizationId: org.id,
        createdById: adminUser.id,
        name: "Blocked Operational Event",
      })
    ).rejects.toThrow("ORGANIZATION_SUSPENDED");

    // 4. Admin reactivates org
    const reactivatedOrg = await setOrganizationStatus({
      organizationId: org.id,
      status: "ACTIVE",
      adminUserId: adminUser.id,
      reason: "Compliance review passed with KYC verified",
    });

    expect(reactivatedOrg.status).toBe("ACTIVE");
    await expect(verifyOrganizationActive(org.id)).resolves.not.toThrow();

    // 5. Operations resume normally
    const event = await createEventDraft({
      organizationId: org.id,
      createdById: adminUser.id,
      name: "Resumed Event",
    });
    expect(event.name).toBe("Resumed Event");
  });

  it("Journey D: Operational Metrics & Revenue Distinction (GMV vs Platform Fees)", async () => {
    const metrics = await getAdminDashboardMetrics();
    expect(metrics).toBeDefined();
    expect(metrics.commerce).toBeDefined();
    expect(metrics.commerce.gmvCurrency).toBe("SAR");
    expect(metrics.commerce.platformFeesCurrency).toBe("SAR");

    // Verify commerce report structure
    const commerceReport = await getAdminCommerceReport();
    expect(commerceReport.currency).toBe("SAR");
    expect(typeof commerceReport.gmvMinor).toBe("number");
    expect(typeof commerceReport.platformFeesMinor).toBe("number");
  });
});
