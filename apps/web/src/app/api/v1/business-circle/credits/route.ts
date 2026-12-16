import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  checkDatabaseConnection,
  ensureMonthlyAiCreditsRenewal,
  executeProtectedAiServiceOperation,
  getAiGovernanceConfig,
  getOrganizationAiWalletSummary,
  getPlatformTaxProfile,
  getSession,
  purchaseAiTopUpPack,
} from "@sharrifna/database";
import {
  AI_PROVIDER_COST_BENCHMARKS,
  DEFAULT_AI_SERVICE_SPECS,
  ZERO_COST_MANUAL_OPERATIONS,
  computeAiLowCreditAlert,
  computeInclusiveVatBreakdown,
  createErrorResponse,
  createSuccessResponse,
  getBusinessCirclePlan,
  getBusinessCircleStore,
  resolveSessionToken,
  type AIServiceKey,
} from "@sharrifna/shared";

const CreditActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("PURCHASE_TOPUP"),
    packCode: z.string().min(3),
  }),
  z.object({
    action: z.literal("EXECUTE_AI_ACTION"),
    serviceKey: z.enum([
      "INVITATION_STATIC",
      "INVITATION_ANIMATED",
      "INVITATION_INTERACTIVE",
      "INVITATION_VIDEO_REEL",
      "AI_DESIGN_REGENERATE",
      "SMART_MATCHMAKING",
      "INVITATION_COPY",
      "REWRITE_COPY",
      "THEME_SUGGESTION",
      "MANUAL_EDIT",
      "INVITATION_RESEND",
    ]),
    operationId: z.string().min(2).optional(),
    simulateFailure: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("RENEW_MONTHLY_CYCLE"),
    periodKey: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  }),
]);

async function resolveSessionAndDb(request?: Request) {
  const token = await resolveSessionToken(request, cookies);
  const session = token ? getSession(token) : null;
  if (!session) return { session: null, dbConnected: false };
  try {
    const dbConnected = await checkDatabaseConnection();
    return { session, dbConnected };
  } catch {
    return { session, dbConnected: false };
  }
}

export async function GET(request: Request) {
  try {
    const store = getBusinessCircleStore();
    const [{ session, dbConnected }, governance, taxProfile] = await Promise.all([
      resolveSessionAndDb(request),
      getAiGovernanceConfig(),
      getPlatformTaxProfile(),
    ]);

    if (session && dbConnected) {
      const dbSummary = await getOrganizationAiWalletSummary({
        organizationId: session.organizationId,
        fallbackPlanCode: store.planTier,
      });

      return NextResponse.json(
        createSuccessResponse({
          mode: "ORGANIZATION_WALLET",
          ...dbSummary,
          taxProfile,
          serviceSpecs: DEFAULT_AI_SERVICE_SPECS,
          zeroCostOperations: ZERO_COST_MANUAL_OPERATIONS,
          benchmarks: AI_PROVIDER_COST_BENCHMARKS,
        })
      );
    }

    const plan = getBusinessCirclePlan(store.planTier);
    const monthlyQuota =
      governance.planMonthlyCredits[store.planTier] ?? plan.entitlements.aiCreditsMonthly;
    const creditsRemaining = store.usage.aiCreditsBalance;
    const topUpCreditsAdded = store.usage.aiCreditsTopUpAdded ?? 0;
    const creditsConsumed =
      typeof store.usage.aiCreditsConsumed === "number"
        ? store.usage.aiCreditsConsumed
        : Math.max(0, monthlyQuota + topUpCreditsAdded - creditsRemaining);

    const lowCreditAlert = computeAiLowCreditAlert({
      remainingCredits: creditsRemaining,
      monthlyQuota,
      thresholdPct: governance.lowCreditThresholdPct,
    });

    return NextResponse.json(
      createSuccessResponse({
        mode: "BUSINESS_CIRCLE_WORKSPACE",
        organizationId: "workspace-demo",
        planCode: store.planTier,
        billingMode: store.billingCycle,
        monthlyQuota,
        creditsConsumed,
        creditsRemaining,
        topUpCreditsAdded,
        promoCreditsAdded: 0,
        failedReleasedCount: 0,
        nextMonthlyRenewalAt: store.usage.nextMonthlyRenewalAt || "2027-02-01T00:00:00.000Z",
        lowCreditAlert,
        governance,
        taxProfile,
        serviceSpecs: DEFAULT_AI_SERVICE_SPECS,
        zeroCostOperations: ZERO_COST_MANUAL_OPERATIONS,
        benchmarks: AI_PROVIDER_COST_BENCHMARKS,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to load credits summary"),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const parsed = CreditActionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          "Invalid AI credits action payload",
          parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            issue: issue.message,
          }))
        ),
        { status: 400 }
      );
    }

    const store = getBusinessCircleStore();
    const [{ session, dbConnected }, governance, taxProfile] = await Promise.all([
      resolveSessionAndDb(request),
      getAiGovernanceConfig(),
      getPlatformTaxProfile(),
    ]);
    const input = parsed.data;

    if (input.action === "PURCHASE_TOPUP") {
      if (session && dbConnected) {
        const result = await purchaseAiTopUpPack({
          organizationId: session.organizationId,
          userId: session.userId,
          packCode: input.packCode,
        });
        return NextResponse.json(createSuccessResponse(result));
      }

      const pack = governance.topUpPacks.find(
        (p) => p.code === input.packCode || p.id === input.packCode
      );
      if (!pack) {
        return NextResponse.json(
          createErrorResponse("NOT_FOUND", `Top-Up pack not found (${input.packCode})`),
          { status: 404 }
        );
      }
      const financials = computeInclusiveVatBreakdown({
        grossMinor: pack.priceMinor,
        vatRegistered: taxProfile.vatRegistered,
        vatRatePercent: taxProfile.vatRatePercent,
      });

      store.usage.aiCreditsBalance = (store.usage.aiCreditsBalance || 0) + pack.credits;
      store.usage.aiCreditsTopUpAdded = (store.usage.aiCreditsTopUpAdded || 0) + pack.credits;
      const monthlyQuota =
        governance.planMonthlyCredits[store.planTier] ??
        getBusinessCirclePlan(store.planTier).entitlements.aiCreditsMonthly;
      const lowCreditAlert = computeAiLowCreditAlert({
        remainingCredits: store.usage.aiCreditsBalance,
        monthlyQuota,
        thresholdPct: governance.lowCreditThresholdPct,
      });

      return NextResponse.json(
        createSuccessResponse({
          invoiceReference: `TOPUP-WS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
          pack,
          creditsAdded: pack.credits,
          newBalance: store.usage.aiCreditsBalance,
          topUpCreditsAdded: store.usage.aiCreditsTopUpAdded,
          creditsConsumed: store.usage.aiCreditsConsumed ?? 0,
          lowCreditAlert,
          financials,
          taxProfile,
        })
      );
    }

    if (input.action === "RENEW_MONTHLY_CYCLE") {
      if (session && dbConnected) {
        const renewed = await ensureMonthlyAiCreditsRenewal({
          organizationId: session.organizationId,
          periodKey: input.periodKey,
          adminUserId: session.userId,
        });
        return NextResponse.json(createSuccessResponse(renewed));
      }
      const monthlyQuota =
        governance.planMonthlyCredits[store.planTier] ??
        getBusinessCirclePlan(store.planTier).entitlements.aiCreditsMonthly;
      store.usage.aiCreditsBalance = (store.usage.aiCreditsBalance || 0) + monthlyQuota;
      return NextResponse.json(
        createSuccessResponse({
          renewed: true,
          periodKey: input.periodKey || "NEXT_CYCLE",
          creditsGranted: monthlyQuota,
          planCode: store.planTier,
          newBalance: store.usage.aiCreditsBalance,
        })
      );
    }

    // ACTION: EXECUTE_AI_ACTION (atomic consumption / 0-cost protection / zero deduction on failure)
    const serviceKey = input.serviceKey;
    const isZeroCostManual = serviceKey === "MANUAL_EDIT" || serviceKey === "INVITATION_RESEND";
    const requiredCredits = isZeroCostManual
      ? 0
      : governance.serviceCosts[serviceKey as AIServiceKey] ?? 1;
    const opId = input.operationId || `op_${serviceKey.toLowerCase()}_${crypto.randomUUID().slice(0, 8)}`;

    if (session && dbConnected) {
      try {
        const execResult = await executeProtectedAiServiceOperation({
          organizationId: session.organizationId,
          userId: session.userId,
          serviceKey,
          operationId: opId,
          executor: async () => {
            if (input.simulateFailure) {
              throw new Error("PROVIDER_TIMEOUT_SIMULATION: AI provider returned error — 0 credits deducted");
            }
            return { ok: true, serviceKey, executedAt: new Date().toISOString() };
          },
        });
        return NextResponse.json(createSuccessResponse(execResult));
      } catch (err: any) {
        if (err.message?.includes("INSUFFICIENT_AI_CREDITS")) {
          return NextResponse.json(
            createErrorResponse("INSUFFICIENT_AI_CREDITS", err.message),
            { status: 402 }
          );
        }
        return NextResponse.json(
          createErrorResponse(
            "SERVICE_UNAVAILABLE",
            `فشل التوليد تقنياً ولم يُخصم أي رصيد (0 نقاط): ${err?.message || "Provider failed"}`
          ),
          { status: 503 }
        );
      }
    }

    // Store / Preview workspace execution with identical invariants
    if (input.simulateFailure) {
      return NextResponse.json(
        createErrorResponse(
          "SERVICE_UNAVAILABLE",
          "تعذر التوليد تقنياً — حماية تلقائية: لم يتم خصم أي رصيد (0 نقاط مخصومة).",
          [{ field: "creditsDeducted", issue: "0" }]
        ),
        { status: 503 }
      );
    }

    if (!isZeroCostManual && (store.usage.aiCreditsBalance || 0) < requiredCredits) {
      return NextResponse.json(
        createErrorResponse(
          "INSUFFICIENT_AI_CREDITS",
          `INSUFFICIENT_AI_CREDITS: Required ${requiredCredits}, available ${store.usage.aiCreditsBalance}`
        ),
        { status: 402 }
      );
    }

    if (!isZeroCostManual && requiredCredits > 0) {
      store.usage.aiCreditsBalance -= requiredCredits;
      store.usage.aiCreditsConsumed = (store.usage.aiCreditsConsumed || 0) + requiredCredits;
    }

    const monthlyQuota =
      governance.planMonthlyCredits[store.planTier] ??
      getBusinessCirclePlan(store.planTier).entitlements.aiCreditsMonthly;
    const lowCreditAlert = computeAiLowCreditAlert({
      remainingCredits: store.usage.aiCreditsBalance,
      monthlyQuota,
      thresholdPct: governance.lowCreditThresholdPct,
    });

    return NextResponse.json(
      createSuccessResponse({
        serviceKey,
        creditsRequired: requiredCredits,
        creditsDeducted: isZeroCostManual ? 0 : requiredCredits,
        remainingBalance: store.usage.aiCreditsBalance,
        creditsConsumed: store.usage.aiCreditsConsumed ?? 0,
        lowCreditAlert,
        requestReference: opId,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "AI credit operation failed"),
      { status: 500 }
    );
  }
}
