import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  BUSINESS_CIRCLE_PLANS,
  DEFAULT_PLANS,
  TAX_SETTING_KEYS,
  computeInclusiveVatBreakdown,
} from "@sharrifna/shared";
import {
  createOrganization,
  createSubscriptionCheckoutSession,
  getPlatformTaxProfile,
  getPlanByCode,
  memoryStore,
  setPlatformSetting,
} from "@sharrifna/database";
import { GET as getTaxSettingRoute } from "../../apps/web/src/app/api/v1/settings/tax/route";

describe("Phase 42: Business Circle Revised Pricing, Custom Enterprise Quote & Official 15% VAT System", () => {
  beforeEach(() => {
    memoryStore.platformSettings.clear();
  });

  it("sets tentative Business Circle prices (Starter 799/7,990, Growth 1,699/16,990, Enterprise custom from 34,990) consistently in shared + DB plans", () => {
    const starter = BUSINESS_CIRCLE_PLANS.find((p) => p.code === "CIRCLE_STARTER");
    const growth = BUSINESS_CIRCLE_PLANS.find((p) => p.code === "CIRCLE_GROWTH");
    const enterprise = BUSINESS_CIRCLE_PLANS.find((p) => p.code === "CIRCLE_ENTERPRISE");

    expect(starter?.monthlyPriceSar).toBe(799);
    expect(starter?.annualPriceSar).toBe(7990);
    expect(Math.round((1 - 7990 / (799 * 12)) * 100)).toBe(17);

    expect(growth?.monthlyPriceSar).toBe(1699);
    expect(growth?.annualPriceSar).toBe(16990);
    expect(Math.round((1 - 16990 / (1699 * 12)) * 100)).toBe(17);

    expect(enterprise?.pricingMode).toBe("CUSTOM_QUOTE");
    expect(enterprise?.annualPriceSar).toBe(34990);
    expect(enterprise?.annualStartingFrom).toBe(true);

    const dbStarter = DEFAULT_PLANS.find((p) => p.code === "CIRCLE_STARTER");
    const dbGrowth = DEFAULT_PLANS.find((p) => p.code === "CIRCLE_GROWTH");
    const dbEnt = DEFAULT_PLANS.find((p) => p.code === "CIRCLE_ENTERPRISE");
    expect(dbStarter?.priceMinor).toBe(79900);
    expect(dbGrowth?.priceMinor).toBe(169900);
    expect(dbEnt?.priceMinor).toBeNull();
    expect(dbEnt?.billingModel).toBe("CUSTOM");
  });

  it("extracts Pre-Tax, 15% VAT, and Gross Total accurately when tax registration is enabled vs 0% before registration", () => {
    // Pre-registration
    const starterPre = computeInclusiveVatBreakdown({ grossMinor: 79900, vatRegistered: false });
    expect(starterPre.vatRegistered).toBe(false);
    expect(starterPre.subtotalMinor).toBe(79900);
    expect(starterPre.vatMinor).toBe(0);
    expect(starterPre.totalMinor).toBe(79900);

    // Post-registration (15% inclusive VAT inside 799 SAR / 1,699 SAR / 16,990 SAR)
    const starterVat = computeInclusiveVatBreakdown({ grossMinor: 79900, vatRegistered: true, vatRatePercent: 15 });
    expect(starterVat.vatRegistered).toBe(true);
    expect(starterVat.subtotalMinor).toBe(69478); // 694.78 SAR
    expect(starterVat.vatMinor).toBe(10422); // 104.22 SAR
    expect(starterVat.totalMinor).toBe(79900);

    const growthAnnualVat = computeInclusiveVatBreakdown({ grossMinor: 1699000, vatRegistered: true, vatRatePercent: 15 });
    expect(growthAnnualVat.subtotalMinor).toBe(1477391); // 14,773.91 SAR
    expect(growthAnnualVat.vatMinor).toBe(221609); // 2,216.09 SAR
    expect(growthAnnualVat.totalMinor).toBe(1699000);
  });

  it("persists VAT registration toggle cleanly via PlatformSetting and applies it to subscription checkout invoices", async () => {
    const org = await createOrganization({
      name: "شركة المدار للاختبار",
      userId: "usr_vat_test",
    });
    const growthPlan = await getPlanByCode("CIRCLE_GROWTH");
    expect(growthPlan).toBeDefined();

    // Initially VAT is NOT registered
    const initialTax = await getPlatformTaxProfile();
    expect(initialTax.vatRegistered).toBe(false);

    const preVatRes = await getTaxSettingRoute();
    const preVatJson = await preVatRes.json();
    expect(preVatJson.data.vatRegistered).toBe(false);

    const invoicePreVat = await createSubscriptionCheckoutSession({
      organizationId: org.id,
      planId: growthPlan!.id,
      billingCycle: "MONTHLY",
      userId: "usr_vat_test",
    });
    expect(invoicePreVat.financials.subtotalMinor).toBe(169900);
    expect(invoicePreVat.financials.vatMinor).toBe(0);
    expect(invoicePreVat.financials.totalMinor).toBe(169900);
    expect(invoicePreVat.taxProfile.vatRegistered).toBe(false);

    // Admin enables official VAT registration (15%)
    await setPlatformSetting({
      key: TAX_SETTING_KEYS.VAT_REGISTERED,
      value: "true",
      isPublic: true,
      adminUserId: "usr_super_admin",
    });
    await setPlatformSetting({
      key: TAX_SETTING_KEYS.COMPANY_TAX_NUMBER,
      value: "310000000000003",
      isPublic: true,
      adminUserId: "usr_super_admin",
    });

    const activeTax = await getPlatformTaxProfile();
    expect(activeTax.vatRegistered).toBe(true);
    expect(activeTax.vatRatePercent).toBe(15);
    expect(activeTax.taxNumber).toBe("310000000000003");

    const postVatRes = await getTaxSettingRoute();
    const postVatJson = await postVatRes.json();
    expect(postVatJson.data.vatRegistered).toBe(true);
    expect(postVatJson.data.taxNumber).toBe("310000000000003");

    const invoicePostVat = await createSubscriptionCheckoutSession({
      organizationId: org.id,
      planId: growthPlan!.id,
      billingCycle: "ANNUAL",
      userId: "usr_vat_test",
    });
    expect(invoicePostVat.financials.totalMinor).toBe(1699000);
    expect(invoicePostVat.financials.subtotalMinor).toBe(1477391);
    expect(invoicePostVat.financials.vatMinor).toBe(221609);
    expect(invoicePostVat.taxProfile.vatRegistered).toBe(true);

    // Enterprise plan blocks self-serve checkout cleanly in favor of Request Quote
    const entPlan = await getPlanByCode("CIRCLE_ENTERPRISE");
    expect(entPlan).toBeDefined();
    await expect(
      createSubscriptionCheckoutSession({
        organizationId: org.id,
        planId: entPlan!.id,
        billingCycle: "ANNUAL",
        userId: "usr_vat_test",
      })
    ).rejects.toThrow("CUSTOM_QUOTE_REQUIRED");
  });

  it("renders Enterprise quote button, conditional VAT notice, itemized e-invoice breakdown, and Admin VAT toggle in UI", () => {
    const circleUi = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/business-circle/page.tsx"),
      "utf8"
    );
    expect(circleUi).toContain("request-quote-btn-CIRCLE_ENTERPRISE");
    expect(circleUi).toContain("طلب عرض سعر");
    expect(circleUi).toContain("حسب الاتفاق");
    expect(circleUi).toContain("34990");
    expect(circleUi).toContain('data-testid="tax-inclusive-notice"');
    expect(circleUi).toContain("الأسعار شاملة ضريبة القيمة المضافة");
    expect(circleUi).toContain("circle-electronic-invoice-preview");
    expect(circleUi).toContain("قيمة الاشتراك قبل الضريبة");

    const adminUi = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/admin/page.tsx"),
      "utf8"
    );
    expect(adminUi).toContain("admin-vat-settings-card");
    expect(adminUi).toContain("admin-toggle-vat-btn");
    expect(adminUi).toContain("TAX_SETTING_KEYS.VAT_REGISTERED");

    const checkoutUi = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/checkout/page.tsx"),
      "utf8"
    );
    expect(checkoutUi).toContain("قيمة الاشتراك قبل الضريبة");
    expect(checkoutUi).toContain("الأسعار شاملة ضريبة القيمة المضافة");
    expect(checkoutUi).toContain('data-testid="checkout-subtotal"');
    expect(checkoutUi).toContain('data-testid="checkout-vat"');
    expect(checkoutUi).toContain('data-testid="checkout-total"');

    const contactUi = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/contact/page.tsx"),
      "utf8"
    );
    expect(contactUi).toContain("CIRCLE_ENTERPRISE");
    expect(contactUi).toContain("34,990");
  });
});
