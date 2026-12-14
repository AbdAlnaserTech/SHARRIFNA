import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import {
  AI_PROVIDER_COST_BENCHMARKS,
  DEFAULT_AI_SERVICE_COSTS,
  DEFAULT_AI_TOPUP_PACKS,
  DEFAULT_PLAN_MONTHLY_CREDITS,
  TAX_SETTING_KEYS,
  computeAiLowCreditAlert,
  computeBusinessCircleProfitabilityStudy,
  resetBusinessCircleStore,
} from "@sharrifna/shared";
import {
  adjustAICredits,
  createOrganization,
  createSubscriptionCheckoutSession,
  ensureMonthlyAiCreditsRenewal,
  executeProtectedAiServiceOperation,
  getAdminAiProfitabilityReport,
  getAiGovernanceConfig,
  getOrganizationAiWalletSummary,
  getPlanByCode,
  memoryStore,
  processSubscriptionPaymentSuccess,
  purchaseAiTopUpPack,
  setPlatformSetting,
  syncOrgAiWalletBalance,
  updateAiGovernanceConfig,
} from "@sharrifna/database";
import {
  GET as getCircleCredits,
  POST as postCircleCredits,
} from "../../apps/web/src/app/api/v1/business-circle/credits/route";

describe("Phase 44: Business Circle AI Credits Governance, Monthly Annual Renewal, Top-Ups & Profitability", () => {
  beforeEach(() => {
    memoryStore.platformSettings.clear();
    memoryStore.aiUsages.clear();
    memoryStore.aiWallets.clear();
    memoryStore.aiOperations.clear();
    memoryStore.aiCreditAdjustments.clear();
    resetBusinessCircleStore();
  });

  it("1. Defines weighted AI service credit tiers, top-up packs, provider benchmarks, and zero-cost manual edits", () => {
    expect(DEFAULT_AI_SERVICE_COSTS.INVITATION_STATIC).toBe(2);
    expect(DEFAULT_AI_SERVICE_COSTS.INVITATION_ANIMATED).toBe(4);
    expect(DEFAULT_AI_SERVICE_COSTS.INVITATION_INTERACTIVE).toBe(6);
    expect(DEFAULT_AI_SERVICE_COSTS.INVITATION_VIDEO_REEL).toBe(12);
    expect(DEFAULT_AI_SERVICE_COSTS.AI_DESIGN_REGENERATE).toBe(3);
    expect(DEFAULT_AI_SERVICE_COSTS.SMART_MATCHMAKING).toBe(1);

    expect(DEFAULT_PLAN_MONTHLY_CREDITS.CIRCLE_STARTER).toBe(120);
    expect(DEFAULT_PLAN_MONTHLY_CREDITS.CIRCLE_GROWTH).toBe(450);
    expect(DEFAULT_PLAN_MONTHLY_CREDITS.CIRCLE_ENTERPRISE).toBe(2000);
    expect(DEFAULT_AI_TOPUP_PACKS).toHaveLength(3);
    expect(AI_PROVIDER_COST_BENCHMARKS.some((b) => b.modelId === "gemini-2.5-flash")).toBe(true);
  });

  it("2. Renews AI credits monthly even for ANNUAL Circle subscribers without double-granting within same month", async () => {
    const org = await createOrganization({
      name: "مؤسسة الأفق السنوية",
      userId: "usr_annual_org",
    });
    const growthPlan = await getPlanByCode("CIRCLE_GROWTH");
    expect(growthPlan).toBeDefined();

    const invoice = await createSubscriptionCheckoutSession({
      organizationId: org.id,
      planId: growthPlan!.id,
      billingCycle: "ANNUAL",
      userId: "usr_annual_org",
    });

    const activation = await processSubscriptionPaymentSuccess({
      invoiceReference: invoice.invoiceReference,
      provider: "MOYASAR",
    });
    expect(activation.aiCreditsGranted).toBe(450);

    // Same calendar month should NOT double grant
    const now = new Date();
    const currentMonthKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const sameMonthCheck = await ensureMonthlyAiCreditsRenewal({
      organizationId: org.id,
      periodKey: currentMonthKey,
    });
    expect(sameMonthCheck.renewed).toBe(false);
    expect(sameMonthCheck.newBalance).toBe(450);

    // Subsequent months renew monthly allowance even though subscription billingMode is ANNUAL
    const nextMonth = await ensureMonthlyAiCreditsRenewal({
      organizationId: org.id,
      periodKey: "2027-02",
    });
    expect(nextMonth.renewed).toBe(true);
    expect(nextMonth.creditsGranted).toBe(450);
    expect(nextMonth.newBalance).toBe(900);

    const monthThree = await ensureMonthlyAiCreditsRenewal({
      organizationId: org.id,
      periodKey: "2027-03",
    });
    expect(monthThree.renewed).toBe(true);
    expect(monthThree.newBalance).toBe(1350);
  });

  it("3. Deducts configured credits atomically, releases 0 credits on technical failure, and charges 0 for manual edits/resends", async () => {
    const org = await createOrganization({
      name: "شركة الرؤية التنفيذية",
      userId: "usr_credit_safety",
    });
    await adjustAICredits({
      organizationId: org.id,
      adminUserId: "usr_admin",
      amount: 100,
      reason: "رصيد اختباري أولي",
    });
    await syncOrgAiWalletBalance(org.id, 100);

    // Successful interactive generation deducts 6 credits
    const okRun = await executeProtectedAiServiceOperation({
      organizationId: org.id,
      userId: "usr_credit_safety",
      serviceKey: "INVITATION_INTERACTIVE",
      operationId: "op-interactive-1",
      estimatedProviderCostMinor: 2,
      executor: async () => ({ generated: true }),
    });
    expect(okRun.creditsDeducted).toBe(6);
    expect(okRun.remainingBalance).toBe(94);

    // Failed video reel generation MUST deduct 0 credits and restore balance to 94
    await expect(
      executeProtectedAiServiceOperation({
        organizationId: org.id,
        userId: "usr_credit_safety",
        serviceKey: "INVITATION_VIDEO_REEL",
        operationId: "op-reel-fail-1",
        executor: async () => {
          throw new Error("SIMULATED_UPSTREAM_TIMEOUT");
        },
      })
    ).rejects.toThrow("SIMULATED_UPSTREAM_TIMEOUT");

    const balAfterFail = await syncOrgAiWalletBalance(org.id);
    expect(balAfterFail).toBe(94);

    // Manual edit & Resend must deduct 0 credits
    const manualEdit = await executeProtectedAiServiceOperation({
      organizationId: org.id,
      userId: "usr_credit_safety",
      serviceKey: "MANUAL_EDIT",
      operationId: "op-manual-edit-1",
      executor: async () => ({ saved: true }),
    });
    expect(manualEdit.creditsDeducted).toBe(0);
    expect(manualEdit.remainingBalance).toBe(94);

    const resendOp = await executeProtectedAiServiceOperation({
      organizationId: org.id,
      userId: "usr_credit_safety",
      serviceKey: "INVITATION_RESEND",
      operationId: "op-resend-1",
      executor: async () => ({ resent: true }),
    });
    expect(resendOp.creditsDeducted).toBe(0);
    expect(resendOp.remainingBalance).toBe(94);

    // Wallet summary tracks consumed (6), remaining (94), and released failures (1)
    const summary = await getOrganizationAiWalletSummary({
      organizationId: org.id,
      fallbackPlanCode: "CIRCLE_STARTER",
    });
    expect(summary.creditsConsumed).toBe(6);
    expect(summary.creditsRemaining).toBe(94);
    expect(summary.failedReleasedCount).toBe(1);
  });

  it("4. Supports live Admin governance updates (quotas, service costs, top-up packs) and VAT-aware Top-Up purchases", async () => {
    const org = await createOrganization({
      name: "دار الفعاليات الذكية",
      userId: "usr_gov_test",
    });

    await setPlatformSetting({
      key: TAX_SETTING_KEYS.VAT_REGISTERED,
      value: "true",
      isPublic: true,
      adminUserId: "usr_super_admin",
    });

    const updatedGov = await updateAiGovernanceConfig({
      planMonthlyCredits: {
        CIRCLE_STARTER: 150,
        CIRCLE_GROWTH: 500,
        CIRCLE_ENTERPRISE: 2500,
      },
      serviceCosts: {
        INVITATION_STATIC: 3,
        INVITATION_VIDEO_REEL: 15,
      },
      topUpPacks: [
        {
          id: "topup-boost-100",
          code: "TOPUP_STARTER_100",
          nameAr: "باقة شحن سريعة معدّلة",
          nameEn: "Updated Boost Pack",
          credits: 120,
          priceSar: 230,
          badgeAr: "معدل",
          badgeEn: "Custom",
        },
        ...DEFAULT_AI_TOPUP_PACKS.slice(1).map((p) => ({ ...p })),
      ],
      lowCreditThresholdPct: 25,
      adminUserId: "usr_super_admin",
    });

    expect(updatedGov.planMonthlyCredits.CIRCLE_GROWTH).toBe(500);
    expect(updatedGov.serviceCosts.INVITATION_VIDEO_REEL).toBe(15);
    expect(updatedGov.lowCreditThresholdPct).toBe(25);

    const growthPlan = await getPlanByCode("CIRCLE_GROWTH");
    const entCredits = growthPlan?.entitlements?.find(
      (e: any) => e.featureKey === "AI_CREDITS_INCLUDED"
    );
    expect(entCredits?.integerValue).toBe(500);

    // Purchase Top-Up pack under active 15% inclusive VAT
    const topUpRes = await purchaseAiTopUpPack({
      organizationId: org.id,
      userId: "usr_gov_test",
      packCode: "TOPUP_STARTER_100",
    });
    expect(topUpRes.creditsAdded).toBe(120);
    expect(topUpRes.newBalance).toBe(120);
    expect(topUpRes.financials.totalMinor).toBe(23000);
    expect(topUpRes.financials.subtotalMinor).toBe(20000);
    expect(topUpRes.financials.vatMinor).toBe(3000);

    const report = await getAdminAiProfitabilityReport();
    expect(report.governance.planMonthlyCredits.CIRCLE_ENTERPRISE).toBe(2500);
    expect(report.planProfitabilityStudy.length).toBe(3);
  });

  it("5. Computes sustainable margins (> 80%) across all 3 Circle tiers and verifies low-credit alerts + Business Circle credits API", async () => {
    const study = computeBusinessCircleProfitabilityStudy({ vatRegistered: true });
    for (const row of study) {
      expect(row.sustainableMarginOk).toBe(true);
      expect(row.actualGrossMarginPct).toBeGreaterThan(98);
      expect(row.extremeScenarioMarginPct).toBeGreaterThan(80);
      expect(row.extremeCloudVideoMaxCostSar).toBeLessThan(row.effectiveMonthlyRevenuePreVatSar);
    }

    expect(computeAiLowCreditAlert({ remainingCredits: 24, monthlyQuota: 120, thresholdPct: 20 }).level).toBe("LOW");
    expect(computeAiLowCreditAlert({ remainingCredits: 0, monthlyQuota: 120, thresholdPct: 20 }).level).toBe("DEPLETED");
    expect(computeAiLowCreditAlert({ remainingCredits: 80, monthlyQuota: 120, thresholdPct: 20 }).level).toBe("OK");

    // Verify GET & POST /api/v1/business-circle/credits in workspace mode
    const initialGet = await getCircleCredits(new Request("http://localhost/api/v1/business-circle/credits"));
    const initialJson = await initialGet.json();
    expect(initialJson.success).toBe(true);
    const startingBalance = initialJson.data.creditsRemaining;

    // Simulate technical failure via API -> 503 with 0 deducted
    const failPost = await postCircleCredits(
      new Request("http://localhost/api/v1/business-circle/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "EXECUTE_AI_ACTION",
          serviceKey: "INVITATION_VIDEO_REEL",
          simulateFailure: true,
        }),
      })
    );
    expect(failPost.status).toBe(503);

    const checkAfterFail = await getCircleCredits(new Request("http://localhost/api/v1/business-circle/credits"));
    const afterFailJson = await checkAfterFail.json();
    expect(afterFailJson.data.creditsRemaining).toBe(startingBalance);

    // Top-up via API
    const topupPost = await postCircleCredits(
      new Request("http://localhost/api/v1/business-circle/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PURCHASE_TOPUP",
          packCode: "TOPUP_STARTER_100",
        }),
      })
    );
    const topupJson = await topupPost.json();
    expect(topupPost.status).toBe(200);
    expect(topupJson.data.newBalance).toBe(startingBalance + 100);
  });

  it("6. Preserves deterministic UI (no Math.random / Date.now in business-circle page) and renders all governance & wallet testids", () => {
    const circleUi = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/business-circle/page.tsx"),
      "utf8"
    );
    expect(circleUi).not.toContain("Math.random");
    expect(circleUi).not.toContain("Date.now");
    expect(circleUi).toContain('data-testid="circle-ai-wallet-section"');
    expect(circleUi).toContain('data-testid="ai-service-cost-matrix"');
    expect(circleUi).toContain('data-testid="ai-topup-packs-section"');
    expect(circleUi).toContain('data-testid="annual-monthly-renewal-badge"');

    const adminUi = fs.readFileSync(
      path.resolve(process.cwd(), "apps/web/src/app/admin/page.tsx"),
      "utf8"
    );
    expect(adminUi).toContain('data-testid="admin-plan-credits-editor"');
    expect(adminUi).toContain('data-testid="admin-service-costs-editor"');
    expect(adminUi).toContain('data-testid="admin-topup-packs-editor"');
    expect(adminUi).toContain('data-testid="admin-ai-profitability-monitor"');
  });
});
