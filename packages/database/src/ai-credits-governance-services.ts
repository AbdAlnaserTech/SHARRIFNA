import crypto from "node:crypto";
import {
  AI_GOVERNANCE_SETTING_KEYS,
  DEFAULT_AI_SERVICE_COSTS,
  DEFAULT_AI_TOPUP_PACKS,
  DEFAULT_LOW_CREDIT_THRESHOLD_PCT,
  DEFAULT_PLAN_MONTHLY_CREDITS,
  ENTITLEMENT_KEYS,
  buildDefaultAiGovernanceConfig,
  computeAiLowCreditAlert,
  computeBusinessCircleProfitabilityStudy,
  computeInclusiveVatBreakdown,
  type AIGovernanceConfig,
  type AIServiceKey,
  type AITopUpPack,
  type BusinessCirclePlanCode,
} from "@sharrifna/shared";
import { prisma } from "./index";
import {
  adjustAICredits,
  checkDatabaseConnection,
  getActiveOrganizationSubscription,
  getOrCreateAIWallet,
  getPlanByCode,
  getPlatformSetting,
  getPlatformTaxProfile,
  logAudit,
  memoryStore,
  releaseAICreditReservation,
  reserveAICreditsAtomically,
  setPlatformSetting,
  settleAICreditsAtomically,
  upsertPlanEntitlements,
} from "./services";

function formatMonthPeriodKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export async function getAiGovernanceConfig(): Promise<AIGovernanceConfig> {
  const defaults = buildDefaultAiGovernanceConfig();
  const [costsRaw, quotasRaw, packsRaw, thresholdRaw] = await Promise.all([
    getPlatformSetting(AI_GOVERNANCE_SETTING_KEYS.SERVICE_COSTS_JSON, ""),
    getPlatformSetting(AI_GOVERNANCE_SETTING_KEYS.PLAN_QUOTAS_JSON, ""),
    getPlatformSetting(AI_GOVERNANCE_SETTING_KEYS.TOPUP_PACKS_JSON, ""),
    getPlatformSetting(
      AI_GOVERNANCE_SETTING_KEYS.LOW_CREDIT_THRESHOLD_PCT,
      String(DEFAULT_LOW_CREDIT_THRESHOLD_PCT)
    ),
  ]);

  let serviceCosts = { ...defaults.serviceCosts };
  if (costsRaw) {
    try {
      const parsed = JSON.parse(costsRaw);
      if (parsed && typeof parsed === "object") {
        for (const key of Object.keys(defaults.serviceCosts) as AIServiceKey[]) {
          const val = Number(parsed[key]);
          if (Number.isFinite(val) && val >= 0) {
            serviceCosts[key] = Math.round(val);
          }
        }
      }
    } catch {
      // Fallback safely to defaults on malformed JSON
    }
  }

  let planMonthlyCredits = { ...defaults.planMonthlyCredits };
  if (quotasRaw) {
    try {
      const parsed = JSON.parse(quotasRaw);
      if (parsed && typeof parsed === "object") {
        for (const code of [
          "CIRCLE_STARTER",
          "CIRCLE_GROWTH",
          "CIRCLE_ENTERPRISE",
        ] as BusinessCirclePlanCode[]) {
          const val = Number(parsed[code]);
          if (Number.isFinite(val) && val >= 1) {
            planMonthlyCredits[code] = Math.round(val);
          }
        }
      }
    } catch {
      // Fallback safely to defaults
    }
  }

  let topUpPacks = defaults.topUpPacks;
  if (packsRaw) {
    try {
      const parsed = JSON.parse(packsRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        topUpPacks = parsed.map((p: any) => {
          const priceSar = Number(p.priceSar) > 0 ? Number(p.priceSar) : 199;
          return {
            id: String(p.id || p.code),
            code: String(p.code || p.id),
            nameAr: String(p.nameAr || "باقة رصيد إضافي"),
            nameEn: String(p.nameEn || "Extra AI Credit Pack"),
            credits: Math.max(1, Math.round(Number(p.credits) || 100)),
            priceSar,
            priceMinor:
              typeof p.priceMinor === "number" && p.priceMinor > 0
                ? Math.round(p.priceMinor)
                : Math.round(priceSar * 100),
            badgeAr: String(p.badgeAr || "رصيد إضافي"),
            badgeEn: String(p.badgeEn || "Add-on"),
            popular: Boolean(p.popular),
          } satisfies AITopUpPack;
        });
      }
    } catch {
      // Fallback cleanly to defaults
    }
  }

  const parsedThreshold = Number.parseInt(thresholdRaw || "20", 10);
  const lowCreditThresholdPct =
    Number.isFinite(parsedThreshold) && parsedThreshold >= 5 && parsedThreshold <= 50
      ? parsedThreshold
      : DEFAULT_LOW_CREDIT_THRESHOLD_PCT;

  return {
    serviceCosts,
    planMonthlyCredits,
    topUpPacks,
    lowCreditThresholdPct,
  };
}

export async function updateAiGovernanceConfig(params: {
  serviceCosts?: Partial<Record<AIServiceKey, number>>;
  planMonthlyCredits?: Partial<Record<BusinessCirclePlanCode, number>>;
  topUpPacks?: Array<Omit<AITopUpPack, "priceMinor"> & { priceMinor?: number }>;
  lowCreditThresholdPct?: number;
  adminUserId: string;
}): Promise<AIGovernanceConfig> {
  const current = await getAiGovernanceConfig();

  const nextServiceCosts: Record<AIServiceKey, number> = {
    ...current.serviceCosts,
    ...(params.serviceCosts || {}),
  };

  const nextPlanQuotas: Record<BusinessCirclePlanCode, number> = {
    ...current.planMonthlyCredits,
    ...(params.planMonthlyCredits || {}),
  };

  const nextPacks: AITopUpPack[] = params.topUpPacks
    ? params.topUpPacks.map((p) => {
        const cleanPriceSar = Math.max(1, Number(p.priceSar));
        return {
          id: p.id,
          code: p.code,
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          credits: Math.max(1, Math.round(p.credits)),
          priceSar: cleanPriceSar,
          priceMinor:
            typeof p.priceMinor === "number" && p.priceMinor > 0
              ? Math.round(p.priceMinor)
              : Math.round(cleanPriceSar * 100),
          badgeAr: p.badgeAr || "رصيد إضافي",
          badgeEn: p.badgeEn || "Add-on",
          popular: Boolean(p.popular),
        };
      })
    : current.topUpPacks;

  const nextThreshold =
    typeof params.lowCreditThresholdPct === "number"
      ? Math.max(5, Math.min(50, Math.round(params.lowCreditThresholdPct)))
      : current.lowCreditThresholdPct;

  await Promise.all([
    setPlatformSetting({
      key: AI_GOVERNANCE_SETTING_KEYS.SERVICE_COSTS_JSON,
      value: JSON.stringify(nextServiceCosts),
      isPublic: true,
      description: "نقاط الذكاء الاصطناعي المستهلكة لكل خدمة (ثابتة/متحركة/تفاعلية/فيديو/إعادة/مطابقة)",
      adminUserId: params.adminUserId,
    }),
    setPlatformSetting({
      key: AI_GOVERNANCE_SETTING_KEYS.PLAN_QUOTAS_JSON,
      value: JSON.stringify(nextPlanQuotas),
      isPublic: true,
      description: "الحصة الشهرية لرصيد الذكاء الاصطناعي في باقات دائرة الأعمال (تتجدد شهرياً)",
      adminUserId: params.adminUserId,
    }),
    setPlatformSetting({
      key: AI_GOVERNANCE_SETTING_KEYS.TOPUP_PACKS_JSON,
      value: JSON.stringify(nextPacks),
      isPublic: true,
      description: "باقات وأسعار الرصيد الإضافي للذكاء الاصطناعي (AI Top-Up Packs)",
      adminUserId: params.adminUserId,
    }),
    setPlatformSetting({
      key: AI_GOVERNANCE_SETTING_KEYS.LOW_CREDIT_THRESHOLD_PCT,
      value: String(nextThreshold),
      isPublic: true,
      description: "نسبة تنبيه العميل عند اقتراب نفاد رصيد الذكاء الاصطناعي (%)",
      adminUserId: params.adminUserId,
    }),
  ]);

  // Synchronize PlanEntitlement rows for CIRCLE_STARTER, CIRCLE_GROWTH, CIRCLE_ENTERPRISE
  if (params.planMonthlyCredits) {
    for (const code of [
      "CIRCLE_STARTER",
      "CIRCLE_GROWTH",
      "CIRCLE_ENTERPRISE",
    ] as BusinessCirclePlanCode[]) {
      const credits = nextPlanQuotas[code];
      const plan = await getPlanByCode(code);
      if (plan && Array.isArray(plan.entitlements)) {
        const merged = plan.entitlements.map((e: any) =>
          e.featureKey === ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED
            ? {
                featureKey: e.featureKey,
                valueType: "INTEGER" as const,
                integerValue: credits,
              }
            : {
                featureKey: e.featureKey,
                valueType: e.valueType,
                booleanValue: e.booleanValue ?? undefined,
                integerValue: e.integerValue ?? undefined,
                stringValue: e.stringValue ?? undefined,
              }
        );
        await upsertPlanEntitlements(plan.id, merged);
      }
    }
  }

  logAudit({
    userId: params.adminUserId,
    action: "AI_GOVERNANCE_CONFIG_UPDATED",
    entityType: "PLATFORM_SETTING",
    entityId: "ai-credits-governance",
    metadata: {
      serviceCosts: nextServiceCosts,
      planMonthlyCredits: nextPlanQuotas,
      topUpPacksCount: nextPacks.length,
      lowCreditThresholdPct: nextThreshold,
    },
  });

  return {
    serviceCosts: nextServiceCosts,
    planMonthlyCredits: nextPlanQuotas,
    topUpPacks: nextPacks,
    lowCreditThresholdPct: nextThreshold,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Ensures AIWallet and Organization.aiCreditBalance stay synchronized across Prisma & MemoryStore.
 */
export async function syncOrgAiWalletBalance(
  organizationId: string,
  explicitBalance?: number
): Promise<number> {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const [org, wallet] = await Promise.all([
      prisma.organization.findUnique({ where: { id: organizationId } }),
      (prisma as any).aIWallet.findUnique({ where: { organizationId } }),
    ]);

    const resolvedBalance =
      typeof explicitBalance === "number"
        ? Math.max(0, explicitBalance)
        : Math.max(org?.aiCreditBalance ?? 0, wallet?.balance ?? 0);

    if (org && org.aiCreditBalance !== resolvedBalance) {
      await prisma.organization.update({
        where: { id: organizationId },
        data: { aiCreditBalance: resolvedBalance, updatedAt: now },
      });
    }

    if (!wallet) {
      await (prisma as any).aIWallet.create({
        data: { organizationId, balance: resolvedBalance },
      });
    } else if (wallet.balance !== resolvedBalance) {
      await (prisma as any).aIWallet.update({
        where: { organizationId },
        data: { balance: resolvedBalance, updatedAt: now },
      });
    }
    return resolvedBalance;
  }

  const org = memoryStore.organizations.get(organizationId);
  const wallet = await getOrCreateAIWallet(organizationId);
  const resolvedBalance =
    typeof explicitBalance === "number"
      ? Math.max(0, explicitBalance)
      : Math.max(org?.aiCreditBalance ?? 0, wallet.balance ?? 0);

  if (org) {
    org.aiCreditBalance = resolvedBalance;
    org.updatedAt = now;
  }
  wallet.balance = resolvedBalance;
  wallet.updatedAt = now;
  return resolvedBalance;
}

export async function resolvePlanMonthlyAiQuota(planCode?: string | null): Promise<number> {
  const governance = await getAiGovernanceConfig();
  const cleanCode = (planCode || "").toUpperCase();
  if (
    cleanCode === "CIRCLE_STARTER" ||
    cleanCode === "CIRCLE_GROWTH" ||
    cleanCode === "CIRCLE_ENTERPRISE"
  ) {
    return governance.planMonthlyCredits[cleanCode] ?? DEFAULT_PLAN_MONTHLY_CREDITS[cleanCode];
  }
  const dbPlan = cleanCode ? await getPlanByCode(cleanCode) : null;
  const ent = dbPlan?.entitlements?.find(
    (e: any) => e.featureKey === ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED
  );
  return ent?.integerValue ?? DEFAULT_PLAN_MONTHLY_CREDITS.CIRCLE_GROWTH;
}

/**
 * Guarantees monthly AI credit renewal for active subscriptions, INCLUDING ANNUAL PLANS
 * (`billingMode === "ANNUAL"` renews its monthly quota every month without double-granting).
 */
export async function ensureMonthlyAiCreditsRenewal(params: {
  organizationId: string;
  periodKey?: string;
  adminUserId?: string;
}): Promise<{
  renewed: boolean;
  periodKey: string;
  creditsGranted: number;
  planCode: string | null;
  newBalance: number;
}> {
  const periodKey = params.periodKey || formatMonthPeriodKey();
  const grantKey = `AI_RENEWAL_${params.organizationId}_${periodKey}`.toUpperCase();

  const activeSub = await getActiveOrganizationSubscription(params.organizationId);
  const connected = await checkDatabaseConnection();
  const org = connected
    ? await prisma.organization.findUnique({ where: { id: params.organizationId } })
    : memoryStore.organizations.get(params.organizationId);

  if (!org) {
    return {
      renewed: false,
      periodKey,
      creditsGranted: 0,
      planCode: null,
      newBalance: 0,
    };
  }

  const currentBalance = await syncOrgAiWalletBalance(params.organizationId);
  const existingGrant = await getPlatformSetting(grantKey, "");
  if (existingGrant) {
    return {
      renewed: false,
      periodKey,
      creditsGranted: 0,
      planCode: activeSub?.plan?.code || org.planTier || null,
      newBalance: currentBalance,
    };
  }

  // Must have an active subscription (MONTHLY or ANNUAL) or paid Business Circle tier
  const planCode = activeSub?.plan?.code || org.planTier || "FREE";
  const isRecurringCircle =
    planCode === "CIRCLE_STARTER" ||
    planCode === "CIRCLE_GROWTH" ||
    planCode === "CIRCLE_ENTERPRISE" ||
    activeSub?.billingMode === "ANNUAL" ||
    activeSub?.billingMode === "MONTHLY";

  if (!activeSub || !isRecurringCircle) {
    return {
      renewed: false,
      periodKey,
      creditsGranted: 0,
      planCode,
      newBalance: currentBalance,
    };
  }

  const quota = await resolvePlanMonthlyAiQuota(planCode);
  if (quota <= 0) {
    return {
      renewed: false,
      periodKey,
      creditsGranted: 0,
      planCode,
      newBalance: currentBalance,
    };
  }

  const adj = await adjustAICredits({
    organizationId: params.organizationId,
    adminUserId: params.adminUserId || "system_monthly_renewal",
    amount: quota,
    reason: `تجديد شهري تلقائي لرصيد الذكاء الاصطناعي (${planCode} · ${activeSub.billingMode} · دورة ${periodKey})`,
    reference: grantKey,
  });

  await setPlatformSetting({
    key: grantKey,
    value: JSON.stringify({
      grantedAt: new Date().toISOString(),
      planCode,
      billingMode: activeSub.billingMode,
      creditsGranted: quota,
      periodKey,
    }),
    isPublic: false,
    description: `Monthly AI credit grant lock for ${params.organizationId} (${periodKey})`,
  });

  logAudit({
    organizationId: params.organizationId,
    userId: params.adminUserId || "system_monthly_renewal",
    action: "AI_MONTHLY_CREDITS_RENEWED",
    entityType: "ORGANIZATION",
    entityId: params.organizationId,
    metadata: {
      periodKey,
      planCode,
      billingMode: activeSub.billingMode,
      creditsGranted: quota,
      balanceAfter: adj.balanceAfter,
    },
  });

  return {
    renewed: true,
    periodKey,
    creditsGranted: quota,
    planCode,
    newBalance: adj.balanceAfter,
  };
}

/**
 * Executes an AI service atomically with strict 0-credit guarantee on provider failure
 * AND 0-credit cost for manual/resend actions.
 */
export async function executeProtectedAiServiceOperation<T>(params: {
  organizationId: string;
  userId: string;
  eventId?: string | null;
  serviceKey: AIServiceKey | "MANUAL_EDIT" | "INVITATION_RESEND";
  operationId: string;
  requestReference?: string;
  providerName?: string;
  modelAlias?: string;
  estimatedProviderCostMinor?: number;
  executor: () => Promise<T>;
}): Promise<{
  result: T;
  creditsRequired: number;
  creditsDeducted: number;
  remainingBalance: number;
  requestReference: string;
}> {
  const reqRef =
    params.requestReference || `req_ai_${params.serviceKey.toLowerCase()}_${crypto.randomUUID()}`;

  if (params.serviceKey === "MANUAL_EDIT" || params.serviceKey === "INVITATION_RESEND") {
    const result = await params.executor();
    const balance = await syncOrgAiWalletBalance(params.organizationId);
    return {
      result,
      creditsRequired: 0,
      creditsDeducted: 0,
      remainingBalance: balance,
      requestReference: reqRef,
    };
  }

  const governance = await getAiGovernanceConfig();
  const requiredCredits =
    governance.serviceCosts[params.serviceKey] ?? DEFAULT_AI_SERVICE_COSTS[params.serviceKey] ?? 1;

  if (requiredCredits === 0) {
    const result = await params.executor();
    const balance = await syncOrgAiWalletBalance(params.organizationId);
    return {
      result,
      creditsRequired: 0,
      creditsDeducted: 0,
      remainingBalance: balance,
      requestReference: reqRef,
    };
  }

  // Ensure wallet row holds synced org balance before reserving
  await syncOrgAiWalletBalance(params.organizationId);

  const reservation = await reserveAICreditsAtomically({
    organizationId: params.organizationId,
    userId: params.userId,
    eventId: params.eventId || undefined,
    feature: params.serviceKey,
    provider: params.providerName || "GEMINI_2_5_FLASH",
    modelAlias: params.modelAlias || "gemini-2.5-flash",
    creditsToReserve: requiredCredits,
    requestReference: reqRef,
    operationId: params.operationId,
  });

  if (reservation.alreadyReserved) {
    throw new Error(`DUPLICATE_AI_OPERATION: ${reservation.blockedReason || reservation.existingStatus}`);
  }

  let output: T;
  try {
    output = await params.executor();
    if (output === null || output === undefined) {
      throw new Error("EMPTY_AI_OUTPUT");
    }
  } catch (err: any) {
    await releaseAICreditReservation({
      requestReference: reqRef,
      operationId: params.operationId,
      reason: `Technical failure — 0 credits deducted: ${err?.message || "Unknown provider error"}`,
      outcomeStatus: "FAILED",
    });
    const currentWallet = await getOrCreateAIWallet(params.organizationId);
    await syncOrgAiWalletBalance(params.organizationId, currentWallet.balance);
    throw err;
  }

  const settlement = await settleAICreditsAtomically({
    requestReference: reqRef,
    operationId: params.operationId,
    actualCredits: requiredCredits,
    providerCostMinor: params.estimatedProviderCostMinor ?? 1,
  });
  await syncOrgAiWalletBalance(params.organizationId, settlement.remainingBalance);

  return {
    result: output,
    creditsRequired: requiredCredits,
    creditsDeducted: settlement.actualCredits,
    remainingBalance: settlement.remainingBalance,
    requestReference: reqRef,
  };
}

/**
 * Purchases an extra AI Credits Top-Up pack (respecting official VAT toggle when enabled)
 * and credits the organization wallet immediately.
 */
export async function purchaseAiTopUpPack(params: {
  organizationId: string;
  userId: string;
  packCode: string;
  provider?: string;
}) {
  const [governance, taxProfile] = await Promise.all([
    getAiGovernanceConfig(),
    getPlatformTaxProfile(),
  ]);

  const pack =
    governance.topUpPacks.find((p) => p.code === params.packCode || p.id === params.packCode) ||
    DEFAULT_AI_TOPUP_PACKS.find((p) => p.code === params.packCode || p.id === params.packCode);

  if (!pack) {
    throw new Error(`TOPUP_PACK_NOT_FOUND: Invalid AI Top-Up pack '${params.packCode}'`);
  }

  const financials = computeInclusiveVatBreakdown({
    grossMinor: pack.priceMinor,
    vatRegistered: taxProfile.vatRegistered,
    vatRatePercent: taxProfile.vatRatePercent,
  });

  const invoiceReference = `TOPUP-${Date.now()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

  const adj = await adjustAICredits({
    organizationId: params.organizationId,
    adminUserId: params.userId,
    amount: pack.credits,
    reason: `شراء باقة رصيد إضافي: ${pack.nameAr} (+${pack.credits} نقطة)`,
    reference: invoiceReference,
  });

  await setPlatformSetting({
    key: `AI_TOPUP_${params.organizationId}_${invoiceReference}`,
    value: JSON.stringify({
      invoiceReference,
      organizationId: params.organizationId,
      packCode: pack.code,
      creditsAdded: pack.credits,
      financials,
      vatRegistered: taxProfile.vatRegistered,
      purchasedAt: new Date().toISOString(),
    }),
    isPublic: false,
    description: "AI Credits Top-Up Purchase Receipt",
  });

  logAudit({
    organizationId: params.organizationId,
    userId: params.userId,
    action: "AI_TOPUP_PURCHASED",
    entityType: "AI_CREDIT_ADJUSTMENT",
    entityId: adj.id,
    metadata: {
      invoiceReference,
      packCode: pack.code,
      creditsAdded: pack.credits,
      totalMinor: financials.totalMinor,
      vatMinor: financials.vatMinor,
      balanceAfter: adj.balanceAfter,
    },
  });

  return {
    invoiceReference,
    pack,
    creditsAdded: pack.credits,
    newBalance: adj.balanceAfter,
    financials,
    taxProfile,
  };
}

export async function getOrganizationAiWalletSummary(params: {
  organizationId: string;
  fallbackPlanCode?: string;
  periodKey?: string;
}) {
  const renewal = await ensureMonthlyAiCreditsRenewal({
    organizationId: params.organizationId,
    periodKey: params.periodKey,
  });
  const [governance, activeSub, connected] = await Promise.all([
    getAiGovernanceConfig(),
    getActiveOrganizationSubscription(params.organizationId),
    checkDatabaseConnection(),
  ]);

  const effectivePlanCode = activeSub?.plan?.code || params.fallbackPlanCode || "CIRCLE_GROWTH";
  const monthlyQuota = await resolvePlanMonthlyAiQuota(effectivePlanCode);
  const remainingCredits = await syncOrgAiWalletBalance(params.organizationId);

  let usages: any[] = [];
  let adjustments: any[] = [];
  if (connected) {
    [usages, adjustments] = await Promise.all([
      (prisma as any).aIUsage.findMany({
        where: { organizationId: params.organizationId },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      (prisma as any).aICreditAdjustment.findMany({
        where: { organizationId: params.organizationId },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);
  } else {
    usages = Array.from(memoryStore.aiUsages.values())
      .filter((u) => u.organizationId === params.organizationId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    adjustments = Array.from(memoryStore.aiCreditAdjustments.values())
      .filter((a) => a.organizationId === params.organizationId)
      .reverse();
  }

  const settledUsages = usages.filter((u) => u.status === "SETTLED" || u.status === "SUCCEEDED");
  const releasedUsages = usages.filter(
    (u) => u.status === "RELEASED" || u.status === "FAILED" || u.status === "REFUNDED"
  );

  const creditsConsumed = settledUsages.reduce((sum, u) => sum + Number(u.creditsUsed || 0), 0);
  const topUpCreditsAdded = adjustments
    .filter((a) => a.amount > 0 && String(a.reference || "").startsWith("TOPUP-"))
    .reduce((sum, a) => sum + Number(a.amount || 0), 0);
  const promoCreditsAdded = adjustments
    .filter(
      (a) =>
        a.amount > 0 &&
        !String(a.reference || "").startsWith("TOPUP-") &&
        !String(a.reference || "").startsWith("AI_RENEWAL_") &&
        !String(a.reference || "").startsWith("SUB-")
    )
    .reduce((sum, a) => sum + Number(a.amount || 0), 0);

  const lowCreditAlert = computeAiLowCreditAlert({
    remainingCredits,
    monthlyQuota,
    thresholdPct: governance.lowCreditThresholdPct,
  });

  return {
    organizationId: params.organizationId,
    planCode: effectivePlanCode,
    billingMode: activeSub?.billingMode || "MONTHLY",
    monthlyQuota,
    creditsConsumed,
    creditsRemaining: remainingCredits,
    topUpCreditsAdded,
    promoCreditsAdded,
    failedReleasedCount: releasedUsages.length,
    renewedThisCall: renewal.renewed,
    renewalPeriodKey: renewal.periodKey,
    lowCreditAlert,
    governance,
    recentUsages: usages.slice(0, 12).map((u) => ({
      id: u.id,
      feature: u.feature,
      provider: u.provider,
      modelAlias: u.modelAlias,
      creditsUsed: u.status === "RELEASED" || u.status === "FAILED" ? 0 : u.creditsUsed,
      status: u.status,
      estimatedCostMinor: u.estimatedCostMinor || 0,
      createdAt: u.createdAt,
    })),
    recentAdjustments: adjustments.slice(0, 10),
  };
}

export async function getAdminAiProfitabilityReport() {
  const [governance, taxProfile, connected] = await Promise.all([
    getAiGovernanceConfig(),
    getPlatformTaxProfile(),
    checkDatabaseConnection(),
  ]);

  let orgs: any[] = [];
  let usages: any[] = [];
  if (connected) {
    [orgs, usages] = await Promise.all([
      prisma.organization.findMany({
        select: {
          id: true,
          name: true,
          planTier: true,
          aiCreditBalance: true,
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      (prisma as any).aIUsage.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
    ]);
  } else {
    orgs = Array.from(memoryStore.organizations.values());
    usages = Array.from(memoryStore.aiUsages.values());
  }

  const settled = usages.filter((u) => u.status === "SETTLED" || u.status === "SUCCEEDED");
  const released = usages.filter(
    (u) => u.status === "RELEASED" || u.status === "FAILED" || u.status === "REFUNDED"
  );

  const totalCreditsConsumed = settled.reduce((s, u) => s + Number(u.creditsUsed || 0), 0);
  const totalActualCostMinor = settled.reduce(
    (s, u) => s + Number(u.estimatedCostMinor || 1),
    0
  );

  const byFeatureMap = new Map<
    string,
    { feature: string; calls: number; credits: number; costMinor: number }
  >();
  for (const u of settled) {
    const key = String(u.feature || "UNKNOWN");
    const row = byFeatureMap.get(key) || { feature: key, calls: 0, credits: 0, costMinor: 0 };
    row.calls += 1;
    row.credits += Number(u.creditsUsed || 0);
    row.costMinor += Number(u.estimatedCostMinor || 1);
    byFeatureMap.set(key, row);
  }

  const byOrg = orgs.map((org) => {
    const orgSettled = settled.filter((u) => u.organizationId === org.id);
    const creditsConsumed = orgSettled.reduce((s, u) => s + Number(u.creditsUsed || 0), 0);
    const actualCostMinor = orgSettled.reduce((s, u) => s + Number(u.estimatedCostMinor || 1), 0);
    return {
      organizationId: org.id,
      organizationName: org.name,
      planTier: org.planTier,
      creditsRemaining: org.aiCreditBalance ?? 0,
      creditsConsumed,
      actualCostSar: Number((actualCostMinor / 100).toFixed(4)),
    };
  });

  const planProfitabilityStudy = computeBusinessCircleProfitabilityStudy({
    governance,
    vatRegistered: taxProfile.vatRegistered,
  });

  return {
    governance,
    taxProfile,
    summary: {
      totalAiCalls: usages.length,
      settledCalls: settled.length,
      failedReleasedCalls: released.length,
      totalCreditsConsumed,
      totalActualCostMinor,
      totalActualCostSar: Number((totalActualCostMinor / 100).toFixed(4)),
    },
    byFeature: Array.from(byFeatureMap.values()).map((r) => ({
      ...r,
      costSar: Number((r.costMinor / 100).toFixed(4)),
    })),
    byOrganization: byOrg,
    planProfitabilityStudy,
  };
}
