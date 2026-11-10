import { describe, it, expect } from "vitest";
import {
  getPlans,
  getPlanByCode,
  createPlan,
  updatePlan,
  assignOrganizationPlan,
  getOrganizationEntitlements,
  checkEntitlement,
  getUsageLimit,
  requireEntitlement,
} from "@sharrifna/database";
import { ENTITLEMENT_KEYS } from "@sharrifna/shared";

describe("Phase 8: Plans Catalog & Entitlements Engine Tests", () => {
  it("seeds and provides standard data-driven plans catalog (B2C & B2B)", async () => {
    const plans = await getPlans();
    expect(plans.length).toBeGreaterThanOrEqual(8);

    const b2cEconomy = await getPlanByCode("B2C_ECONOMY");
    expect(b2cEconomy).toBeDefined();
    expect(b2cEconomy?.priceMinor).toBe(4900); // 49 SAR

    const b2cLuxury = await getPlanByCode("B2C_LUXURY");
    expect(b2cLuxury).toBeDefined();
    expect(b2cLuxury?.priceMinor).toBe(89900); // 899 SAR

    const b2bBusiness = await getPlanByCode("B2B_BUSINESS");
    expect(b2bBusiness).toBeDefined();
    expect(b2bBusiness?.priceMinor).toBe(149900); // 1499 SAR
  });

  it("prevents creating plans with duplicate code", async () => {
    await expect(
      createPlan({
        code: "B2C_ECONOMY",
        name: "Duplicate Economy",
      })
    ).rejects.toThrow("PLAN_CODE_EXISTS");
  });

  it("evaluates boolean and integer entitlements accurately", async () => {
    const testOrgId = `org_ent_${Date.now()}`;
    const economyPlan = await getPlanByCode("B2C_ECONOMY");
    const luxuryPlan = await getPlanByCode("B2C_LUXURY");

    // Assign Economy plan first
    await assignOrganizationPlan({
      organizationId: testOrgId,
      planId: economyPlan!.id,
      adminUserId: "admin_test",
    });

    // Check Economy entitlements
    const hasPremiumEconomy = await checkEntitlement(testOrgId, ENTITLEMENT_KEYS.PREMIUM_TEMPLATES);
    expect(hasPremiumEconomy).toBe(false);

    const maxEventsEconomy = await getUsageLimit(testOrgId, ENTITLEMENT_KEYS.MAX_EVENTS);
    expect(maxEventsEconomy).toBe(1);

    const maxGuestsEconomy = await getUsageLimit(testOrgId, ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT);
    expect(maxGuestsEconomy).toBe(50);

    // requireEntitlement should throw for forbidden features
    await expect(requireEntitlement(testOrgId, ENTITLEMENT_KEYS.PREMIUM_TEMPLATES)).rejects.toThrow(
      "ENTITLEMENT_FORBIDDEN"
    );

    // Upgrade to Luxury plan
    await assignOrganizationPlan({
      organizationId: testOrgId,
      planId: luxuryPlan!.id,
      adminUserId: "admin_test",
    });

    const hasPremiumLuxury = await checkEntitlement(testOrgId, ENTITLEMENT_KEYS.PREMIUM_TEMPLATES);
    expect(hasPremiumLuxury).toBe(true);

    const maxEventsLuxury = await getUsageLimit(testOrgId, ENTITLEMENT_KEYS.MAX_EVENTS);
    expect(maxEventsLuxury).toBe(5);

    const maxGuestsLuxury = await getUsageLimit(testOrgId, ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT);
    expect(maxGuestsLuxury).toBe(1500);

    await expect(requireEntitlement(testOrgId, ENTITLEMENT_KEYS.PREMIUM_TEMPLATES)).resolves.not.toThrow();
  });

  it("AUDIT: comprehensively validates all 10 standard server-side entitlement keys across Economy vs Luxury", async () => {
    const testOrgId = `org_audit_10_${Date.now()}`;
    const economyPlan = await getPlanByCode("B2C_ECONOMY");
    const luxuryPlan = await getPlanByCode("B2C_LUXURY");

    // Assign Economy
    await assignOrganizationPlan({
      organizationId: testOrgId,
      planId: economyPlan!.id,
      adminUserId: "admin_tester",
    });

    const econEnts = await getOrganizationEntitlements(testOrgId);
    expect(econEnts[ENTITLEMENT_KEYS.MAX_EVENTS]).toBe(1);
    expect(econEnts[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]).toBe(50);
    expect(econEnts[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]).toBe(5);
    expect(econEnts[ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]).toBe(false);
    expect(econEnts[ENTITLEMENT_KEYS.PAID_TICKETS]).toBe(false);
    expect(econEnts[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]).toBe(false);
    expect(econEnts[ENTITLEMENT_KEYS.SMS_MESSAGING]).toBe(false);
    expect(econEnts[ENTITLEMENT_KEYS.EMAIL_MESSAGING]).toBe(true);
    expect(econEnts[ENTITLEMENT_KEYS.CUSTOM_BRANDING]).toBe(false);
    expect(econEnts[ENTITLEMENT_KEYS.EXPORT_REPORTS]).toBe(false);
    expect(econEnts[ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]).toBe(1);

    // Upgrade to Luxury
    await assignOrganizationPlan({
      organizationId: testOrgId,
      planId: luxuryPlan!.id,
      adminUserId: "admin_tester",
    });

    const luxEnts = await getOrganizationEntitlements(testOrgId);
    expect(luxEnts[ENTITLEMENT_KEYS.MAX_EVENTS]).toBe(5);
    expect(luxEnts[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]).toBe(1500);
    expect(luxEnts[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]).toBe(150);
    expect(luxEnts[ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.PAID_TICKETS]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.SMS_MESSAGING]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.EMAIL_MESSAGING]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.CUSTOM_BRANDING]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.EXPORT_REPORTS]).toBe(true);
    expect(luxEnts[ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]).toBe(15);
  });
});
