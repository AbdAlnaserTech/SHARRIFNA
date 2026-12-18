import { prisma } from "./index";
import { encryptIban, decryptIban, maskIban } from "./admission-crypto";
import {
  checkDatabaseConnection,
  memoryStore,
  logAudit,
  getOrganizationById,
  getPlanById,
  getPlanByCode,
  getEventsByOrganization,
  getEventById,
  getActiveOrganizationSubscription,
  getOrganizationEntitlements,
  getUsageLimit,
  assignOrganizationPlan,
  adjustAICredits,
  checkGuestLimitForEvent,
  checkTeamMemberLimit,
  getPlatformTaxProfile,
  setPlatformSetting,
  getPersistedBusinessCircleWorkspace,
  savePersistedBusinessCircleWorkspace,
} from "./services";
import { getAiGovernanceConfig } from "./ai-credits-governance-services";
import {
  ENTITLEMENT_KEYS,
  buildInitialBusinessCircleState,
  computeBusinessCircleUsage,
  getBusinessCirclePlan,
  getBusinessCirclePlanPriceSar,
  type BusinessCircleGlobalStore,
  type BusinessCirclePlanCode,
} from "@sharrifna/shared";

// ==========================================
// SAUDI BANK CODES & ROUTING MAP
// ==========================================
export const SAUDI_BANKS: Record<string, { nameAr: string; nameEn: string; code: string }> = {
  "80": { nameAr: "مصرف الراجحي", nameEn: "Al Rajhi Bank", code: "RJHI" },
  "10": { nameAr: "البنك الأهلي السعودي", nameEn: "Saudi National Bank (SNB)", code: "NCBI" },
  "20": { nameAr: "بنك الرياض", nameEn: "Riyad Bank", code: "RIBL" },
  "05": { nameAr: "البنك السعودي الفرنسي", nameEn: "Banque Saudi Fransi", code: "BSFR" },
  "15": { nameAr: "بنك الجزيرة", nameEn: "Bank AlJazira", code: "BJAZ" },
  "45": { nameAr: "البنك السعودي الأول (ساب)", nameEn: "Saudi Awwal Bank (SABB)", code: "SABB" },
  "40": { nameAr: "البنك العربي الوطني", nameEn: "Arab National Bank", code: "ARNB" },
  "30": { nameAr: "بنك البلاد", nameEn: "Bank Albilad", code: "ALBI" },
  "50": { nameAr: "مصرف الإنماء", nameEn: "Alinma Bank", code: "INMA" },
  "65": { nameAr: "بنك الخليج الدولي", nameEn: "Gulf International Bank", code: "GIB" },
};

/**
 * Validates a Saudi IBAN (International Bank Account Number).
 * Format: SA + 2 check digits + 2 bank routing digits + 18 account digits (Total 24 alphanumeric).
 */
export function validateSaudiIBAN(rawIban: string): {
  isValid: boolean;
  cleanIban: string;
  bankName?: string;
  bankCode?: string;
  error?: string;
} {
  const clean = rawIban.replace(/[\s-]/g, "").toUpperCase();

  if (!clean.startsWith("SA")) {
    return { isValid: false, cleanIban: clean, error: "Saudi IBAN must start with 'SA'" };
  }

  if (clean.length !== 24) {
    return {
      isValid: false,
      cleanIban: clean,
      error: `Saudi IBAN must be exactly 24 characters (current: ${clean.length})`,
    };
  }

  if (!/^SA\d{2}[A-Z0-9]{20}$/.test(clean)) {
    return { isValid: false, cleanIban: clean, error: "Invalid Saudi IBAN character format" };
  }

  // Extract 2-digit bank identifier (chars 4 and 5)
  const bankId = clean.slice(4, 6);
  const bankInfo = SAUDI_BANKS[bankId];

  return {
    isValid: true,
    cleanIban: clean,
    bankName: bankInfo ? `${bankInfo.nameAr} - ${bankInfo.nameEn}` : "بنك سعودي معتمد",
    bankCode: bankInfo?.code || "SA_BANK",
  };
}

// ==========================================
// FINANCIAL CALCULATIONS & PRICING MATH
// ==========================================

export interface OrderFinancialsInput {
  subtotalMinor: number;
  platformFeePercent?: number; // default 5%
  vatPercent?: number; // default 15%
  gatewayFeeMinor?: number; // default 0
}

export interface OrderFinancialsOutput {
  subtotalMinor: number;
  platformFeeMinor: number;
  vatMinor: number;
  gatewayFeeMinor: number;
  totalMinor: number;
  organizerShareMinor: number;
}

/**
 * Computes exact integer minor unit breakdown for paid ticket orders.
 * Platform fee: default 5% of subtotal.
 * VAT on platform fee: default 15% of platform fee.
 * Total charged: subtotal + platform fee + VAT + gateway fee.
 */
export function calculateOrderFinancials(input: OrderFinancialsInput): OrderFinancialsOutput {
  if (input.subtotalMinor < 0) {
    throw new Error("INVALID_AMOUNT: subtotalMinor cannot be negative");
  }

  const feeRate = input.platformFeePercent !== undefined ? input.platformFeePercent : 5;
  const vatRate = input.vatPercent !== undefined ? input.vatPercent : 15;
  const gatewayFee = Math.max(0, input.gatewayFeeMinor || 0);

  const platformFeeMinor = Math.round(input.subtotalMinor * (feeRate / 100));
  const vatMinor = Math.round(platformFeeMinor * (vatRate / 100));
  const totalMinor = input.subtotalMinor + platformFeeMinor + vatMinor + gatewayFee;

  return {
    subtotalMinor: input.subtotalMinor,
    platformFeeMinor,
    vatMinor,
    gatewayFeeMinor: gatewayFee,
    totalMinor,
    organizerShareMinor: input.subtotalMinor,
  };
}

export interface SubscriptionFinancialsInput {
  planPriceMinor: number;
  billingCycle?: "PER_EVENT" | "MONTHLY" | "YEARLY" | "ANNUAL" | "CUSTOM";
  vatPercent?: number; // default 15%
  isVatInclusive?: boolean; // true for B2C consumer / Circle inclusive pricing where VAT is inside face price
}

export interface SubscriptionFinancialsOutput {
  subtotalMinor: number;
  vatMinor: number;
  totalMinor: number;
  billingCycle: "PER_EVENT" | "MONTHLY" | "YEARLY" | "CUSTOM";
  discountMinor: number;
}

/**
 * Computes integer minor unit pricing for SaaS subscriptions.
 * Annual discount: 12 months for the price of 10 months (2 months free, ~17% saved).
 * VAT: 15% Saudi VAT when registered (0% prior to registration).
 * If isVatInclusive: Total is fixed to advertised price, subtotal = round(total / 1.15), vat = total - subtotal.
 * If not isVatInclusive: Subtotal is base price, vat = round(subtotal * 0.15), total = subtotal + vat.
 */
export function calculateSubscriptionFinancials(input: SubscriptionFinancialsInput): SubscriptionFinancialsOutput {
  const cycle = input.billingCycle === "ANNUAL" ? "YEARLY" : (input.billingCycle || "PER_EVENT");
  const basePrice = Math.max(0, input.planPriceMinor);
  const vatRate = input.vatPercent !== undefined ? input.vatPercent : 15;

  let subtotalMinor = basePrice;
  let discountMinor = 0;

  if (cycle === "YEARLY") {
    // 12 months for the price of 10 months (2 months discount)
    const annualFullPrice = basePrice * 12;
    const billedMonths = basePrice * 10;
    discountMinor = annualFullPrice - billedMonths;

    if (input.isVatInclusive) {
      const totalMinor = billedMonths;
      subtotalMinor = Math.round(totalMinor / (1 + vatRate / 100));
      const vatMinor = totalMinor - subtotalMinor;
      return {
        subtotalMinor,
        vatMinor,
        totalMinor,
        billingCycle: cycle,
        discountMinor,
      };
    } else {
      subtotalMinor = billedMonths;
      const vatMinor = Math.round(subtotalMinor * (vatRate / 100));
      const totalMinor = subtotalMinor + vatMinor;
      return {
        subtotalMinor,
        vatMinor,
        totalMinor,
        billingCycle: cycle,
        discountMinor,
      };
    }
  }

  // PER_EVENT or MONTHLY
  if (input.isVatInclusive) {
    const totalMinor = basePrice;
    subtotalMinor = Math.round(totalMinor / (1 + vatRate / 100));
    const vatMinor = totalMinor - subtotalMinor;
    return {
      subtotalMinor,
      vatMinor,
      totalMinor,
      billingCycle: cycle,
      discountMinor: 0,
    };
  }

  const vatMinor = Math.round(subtotalMinor * (vatRate / 100));
  const totalMinor = subtotalMinor + vatMinor;

  return {
    subtotalMinor,
    vatMinor,
    totalMinor,
    billingCycle: cycle,
    discountMinor: 0,
  };
}

// ==========================================
// DURABLE WEBHOOK DEDUPLICATION LEDGER
// ==========================================

export async function recordPaymentWebhookEventDurable(
  provider: string,
  eventId: string,
  eventType?: string,
  payload?: any
): Promise<{ isDuplicate: boolean; webhookEvent: any }> {
  const upperProvider = provider.toUpperCase();
  const connected = await checkDatabaseConnection();

  if (connected) {
    try {
      const record = await (prisma as any).paymentWebhookEvent.create({
        data: {
          provider: upperProvider,
          eventId,
          eventType: eventType || null,
          payload: payload || undefined,
        },
      });
      return { isDuplicate: false, webhookEvent: record };
    } catch (err: any) {
      if (err.code === "P2002" || err.message?.includes("Unique constraint")) {
        return { isDuplicate: true, webhookEvent: null };
      }
      throw err;
    }
  }

  // Memory fallback
  const key = `${upperProvider}:${eventId}`;
  if (memoryStore.paymentWebhookEvents.has(key)) {
    return { isDuplicate: true, webhookEvent: memoryStore.paymentWebhookEvents.get(key) };
  }

  const record = {
    id: `whe_${crypto.randomUUID()}`,
    provider: upperProvider,
    eventId,
    eventType: eventType || null,
    payload: payload || null,
    processedAt: new Date(),
  };
  memoryStore.paymentWebhookEvents.set(key, record);
  return { isDuplicate: false, webhookEvent: record };
}

// ==========================================
// SAAS SUBSCRIPTION CHECKOUT & LIFECYCLE
// ==========================================

export async function createSubscriptionCheckoutSession(data: {
  organizationId: string;
  planId: string;
  billingCycle?: "PER_EVENT" | "MONTHLY" | "YEARLY" | "ANNUAL";
  userId: string;
  returnUrl?: string;
}) {
  const org = await getOrganizationById(data.organizationId);
  if (!org) throw new Error("Organization not found");

  let plan = await getPlanById(data.planId);
  if (!plan) {
    plan = await getPlanByCode(data.planId);
  }
  if (!plan) throw new Error("Plan not found");
  if (!plan.isActive) throw new Error("Selected plan is not currently active");

  if (plan.billingModel === "CUSTOM" || plan.priceMinor === null) {
    throw new Error(
      `CUSTOM_QUOTE_REQUIRED: باقة ${plan.name} تخضع للاتفاق المخصص — يرجى التقديم عبر زر طلب عرض سعر.`
    );
  }

  const normalizedInputCycle = data.billingCycle === "ANNUAL" ? "YEARLY" : data.billingCycle;

  // If plan is PER_EVENT and caller requested MONTHLY or YEARLY without an approved recurring schedule:
  if (normalizedInputCycle && normalizedInputCycle !== "PER_EVENT" && plan.billingModel === "PER_EVENT") {
    throw new Error(
      `RECURRING_SCHEDULE_PENDING: Plan ${plan.code} is priced per event (${(plan.priceMinor || 0) / 100} SAR). Recurring ${normalizedInputCycle.toLowerCase()} subscriptions are pending owner approval of dedicated pricing schedules.`
    );
  }

  const billingCycle = (normalizedInputCycle || plan.billingModel || "PER_EVENT") as "PER_EVENT" | "MONTHLY" | "YEARLY";
  const priceMinor = plan.priceMinor || 0;
  const taxProfile = await getPlatformTaxProfile();
  const isCirclePlan = String(plan.code || "").startsWith("CIRCLE_");
  const isVatInclusive = plan.audienceType === "B2C" || isCirclePlan;
  const vatPercent = taxProfile.vatRegistered ? taxProfile.vatRatePercent : 0;
  const financials = calculateSubscriptionFinancials({
    planPriceMinor: priceMinor,
    billingCycle,
    vatPercent,
    isVatInclusive,
  });

  const invoiceReference = `sub_inv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const connected = await checkDatabaseConnection();

  let invoice: any = null;
  if (connected) {
    invoice = await (prisma as any).subscriptionInvoice.create({
      data: {
        organizationId: data.organizationId,
        planId: plan.id,
        billingCycle,
        subtotalMinor: financials.subtotalMinor,
        vatMinor: financials.vatMinor,
        totalMinor: financials.totalMinor,
        currency: plan.currency || "SAR",
        status: "PENDING",
        provider: "MOCK",
        invoiceReference,
      },
    });
  } else {
    invoice = {
      id: `sinv_${crypto.randomUUID()}`,
      organizationId: data.organizationId,
      planId: data.planId,
      subscriptionId: null,
      billingCycle,
      subtotalMinor: financials.subtotalMinor,
      vatMinor: financials.vatMinor,
      totalMinor: financials.totalMinor,
      currency: plan.currency || "SAR",
      status: "PENDING",
      provider: "MOCK",
      providerInvoiceId: null,
      providerPaymentId: null,
      invoiceReference,
      paidAt: null,
      failedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStore.subscriptionInvoices.set(invoice.id, invoice);
  }

  logAudit({
    organizationId: data.organizationId,
    userId: data.userId,
    action: "SUBSCRIPTION_CHECKOUT_INITIATED",
    entityType: "SUBSCRIPTION_INVOICE",
    entityId: invoice.id,
    metadata: {
      planCode: plan.code,
      billingCycle,
      totalMinor: financials.totalMinor,
      invoiceReference,
    },
  });

  return {
    invoiceReference,
    financials,
    taxProfile,
    plan: {
      id: plan.id,
      code: plan.code,
      name: plan.name,
      audienceType: plan.audienceType,
    },
    paymentSession: {
      provider: "MOCK",
      invoiceReference,
      amountMinor: financials.totalMinor,
      currency: plan.currency || "SAR",
      checkoutUrl: `/api/v1/billing/simulate-checkout?invoice=${invoiceReference}`,
    },
  };
}

export async function getSubscriptionInvoiceByReference(reference: string) {
  const connected = await checkDatabaseConnection();
  let invoice: any = null;

  if (connected) {
    invoice = await (prisma as any).subscriptionInvoice.findUnique({
      where: { invoiceReference: reference },
      include: { plan: { include: { entitlements: true } } },
    });
  } else {
    invoice = Array.from(memoryStore.subscriptionInvoices.values()).find(
      (inv) => inv.invoiceReference === reference || inv.id === reference
    );
    if (invoice && !invoice.plan) {
      invoice.plan = (await getPlanById(invoice.planId)) || (await getPlanByCode(invoice.planId));
    }
  }

  return invoice;
}

export async function processSubscriptionPaymentSuccess(data: {
  invoiceReference: string;
  provider?: string;
  providerPaymentId?: string;
  adminUserId?: string;
}) {
  const connected = await checkDatabaseConnection();
  let invoice: any = null;

  if (connected) {
    invoice = await (prisma as any).subscriptionInvoice.findUnique({
      where: { invoiceReference: data.invoiceReference },
      include: { plan: { include: { entitlements: true } } },
    });
  } else {
    invoice = Array.from(memoryStore.subscriptionInvoices.values()).find(
      (inv) => inv.invoiceReference === data.invoiceReference || inv.id === data.invoiceReference
    );
    if (invoice && !invoice.plan) {
      invoice.plan = (await getPlanById(invoice.planId)) || (await getPlanByCode(invoice.planId));
    }
  }

  if (!invoice) throw new Error("Subscription invoice not found");

  if (invoice.status === "SUCCEEDED" || invoice.status === "PAID") {
    const existingSub = await getActiveOrganizationSubscription(invoice.organizationId);
    return { invoice, subscription: existingSub, alreadyProcessed: true };
  }

  const now = new Date();
  let endsAt: Date | null = null;

  if (invoice.billingCycle === "MONTHLY") {
    endsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
  } else if (invoice.billingCycle === "YEARLY") {
    endsAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000); // 365 days
  }

  // 1. Assign / Update Organization Subscription
  const sub = await assignOrganizationPlan({
    organizationId: invoice.organizationId,
    planId: invoice.planId,
    adminUserId: data.adminUserId || "system_payment_webhook",
    billingMode: invoice.billingCycle,
    externalReference: data.providerPaymentId || data.invoiceReference,
    notes: `Activated via payment invoice ${invoice.invoiceReference}`,
  });

  // Update subscription endsAt if recurring
  if (endsAt) {
    if (connected) {
      await (prisma as any).organizationSubscription.update({
        where: { id: sub.id },
        data: { endsAt, updatedAt: now },
      });
    } else {
      const s = memoryStore.organizationSubscriptions.get(sub.id);
      if (s) {
        s.endsAt = endsAt;
        s.updatedAt = now;
      }
    }
  }

  // 2. Mark invoice as PAID
  if (connected) {
    invoice = await (prisma as any).subscriptionInvoice.update({
      where: { id: invoice.id },
      data: {
        status: "SUCCEEDED",
        subscriptionId: sub.id,
        paidAt: now,
        provider: data.provider || invoice.provider,
        providerPaymentId: data.providerPaymentId || `sim_pay_${Date.now()}`,
        updatedAt: now,
      },
      include: { plan: { include: { entitlements: true } } },
    });
  } else {
    invoice.status = "SUCCEEDED";
    invoice.subscriptionId = sub.id;
    invoice.paidAt = now;
    invoice.provider = data.provider || invoice.provider;
    invoice.providerPaymentId = data.providerPaymentId || `sim_pay_${Date.now()}`;
    invoice.updatedAt = now;
    memoryStore.subscriptionInvoices.set(invoice.id, invoice);
  }

  // 3. Auto-grant Monthly AI Credits included in the plan (synced with Admin governance)
  let aiCreditsGranted = 0;
  const plan = invoice.plan || (await getPlanById(invoice.planId)) || (await getPlanByCode(invoice.planId));
  if (plan && plan.entitlements) {
    const governance = await getAiGovernanceConfig().catch(() => null);
    const govQuota =
      governance &&
      (plan.code === "CIRCLE_STARTER" ||
        plan.code === "CIRCLE_GROWTH" ||
        plan.code === "CIRCLE_ENTERPRISE")
        ? governance.planMonthlyCredits[plan.code as "CIRCLE_STARTER" | "CIRCLE_GROWTH" | "CIRCLE_ENTERPRISE"]
        : null;
    const aiCreditEnt = plan.entitlements.find(
      (e: any) => e.featureKey === ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED
    );
    const grantAmount =
      typeof govQuota === "number" && govQuota > 0
        ? govQuota
        : aiCreditEnt?.integerValue || 0;

    if (grantAmount > 0) {
      aiCreditsGranted = grantAmount;
      try {
        await adjustAICredits({
          organizationId: invoice.organizationId,
          adminUserId: data.adminUserId || "system_subscription_grant",
          amount: aiCreditsGranted,
          reason: `باقة ${plan.name}: رصيد ذكاء اصطناعي شهري مشمول`,
          reference: invoice.invoiceReference,
        });
        const periodKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
        await setPlatformSetting({
          key: `AI_RENEWAL_${invoice.organizationId}_${periodKey}`.toUpperCase(),
          value: JSON.stringify({
            grantedAt: now.toISOString(),
            planCode: plan.code,
            billingMode: invoice.billingCycle,
            creditsGranted: aiCreditsGranted,
            sourceInvoice: invoice.invoiceReference,
          }),
          isPublic: false,
          description: "Initial subscription monthly AI credit grant lock",
        });
      } catch (e) {
        // Credits adjustment logged; does not block subscription activation
      }
    }
  }

  if (
    plan &&
    (plan.code === "CIRCLE_STARTER" ||
      plan.code === "CIRCLE_GROWTH" ||
      plan.code === "CIRCLE_ENTERPRISE")
  ) {
    try {
      const circlePlanCode = plan.code as BusinessCirclePlanCode;
      const circleCycle = invoice.billingCycle === "YEARLY" ? "ANNUAL" : "MONTHLY";
      const existingWs =
        await getPersistedBusinessCircleWorkspace<BusinessCircleGlobalStore>(
          invoice.organizationId
        );
      const baseWs = existingWs
        ? { ...buildInitialBusinessCircleState(), ...existingWs }
        : { ...buildInitialBusinessCircleState(), activeCardId: "" };
      const monthlyQuota =
        aiCreditsGranted > 0
          ? aiCreditsGranted
          : getBusinessCirclePlan(circlePlanCode).entitlements.aiCreditsMonthly;

      baseWs.planTier = circlePlanCode;
      baseWs.billingCycle = circleCycle;
      baseWs.subscription = {
        ...baseWs.subscription,
        planCode: circlePlanCode,
        billingCycle: circleCycle,
        status: "ACTIVE",
        priceSar: getBusinessCirclePlanPriceSar(circlePlanCode, circleCycle),
        renewsAt: endsAt
          ? endsAt.toISOString()
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };
      baseWs.usage = computeBusinessCircleUsage({
        planCode: circlePlanCode,
        vipEvents: baseWs.vipEvents,
        networkingCards: baseWs.networkingCards,
        aiCreditsBalance: monthlyQuota,
        aiCreditsMonthlyQuota: monthlyQuota,
        aiCreditsConsumed: 0,
      });

      await savePersistedBusinessCircleWorkspace({
        organizationId: invoice.organizationId,
        workspace: baseWs,
        adminUserId: data.adminUserId,
      });
    } catch {
      // Non-blocking workspace sync; subscription and credits remain authoritative
    }
  }

  logAudit({
    organizationId: invoice.organizationId,
    userId: data.adminUserId || "system",
    action: "SUBSCRIPTION_ACTIVATED",
    entityType: "ORGANIZATION_SUBSCRIPTION",
    entityId: sub.id,
    metadata: {
      invoiceReference: invoice.invoiceReference,
      planCode: plan?.code,
      aiCreditsGranted,
      billingCycle: invoice.billingCycle,
    },
  });

  return { invoice, subscription: sub, aiCreditsGranted, alreadyProcessed: false };
}

export async function processSubscriptionPaymentFailure(data: {
  invoiceReference: string;
  reason?: string;
}) {
  const connected = await checkDatabaseConnection();
  let invoice: any = null;

  if (connected) {
    invoice = await (prisma as any).subscriptionInvoice.update({
      where: { invoiceReference: data.invoiceReference },
      data: {
        status: "FAILED",
        failedAt: new Date(),
        updatedAt: new Date(),
      },
    });
  } else {
    invoice = Array.from(memoryStore.subscriptionInvoices.values()).find(
      (inv) => inv.invoiceReference === data.invoiceReference || inv.id === data.invoiceReference
    );
    if (invoice) {
      invoice.status = "FAILED";
      invoice.failedAt = new Date();
      invoice.updatedAt = new Date();
    }
  }

  if (invoice?.subscriptionId) {
    // If recurring renewal failed, transition to PAST_DUE
    if (connected) {
      await (prisma as any).organizationSubscription.update({
        where: { id: invoice.subscriptionId },
        data: { status: "PAST_DUE", updatedAt: new Date() },
      });
    } else {
      const sub = memoryStore.organizationSubscriptions.get(invoice.subscriptionId);
      if (sub) {
        sub.status = "PAST_DUE";
        sub.updatedAt = new Date();
      }
    }
  }

  return invoice;
}

export async function cancelOrganizationSubscription(data: {
  organizationId: string;
  userId: string;
  reason?: string;
}) {
  const activeSub = await getActiveOrganizationSubscription(data.organizationId);
  if (!activeSub) throw new Error("No active subscription found to cancel");

  const now = new Date();
  const connected = await checkDatabaseConnection();

  if (connected) {
    await (prisma as any).organizationSubscription.update({
      where: { id: activeSub.id },
      data: {
        status: "CANCELLED",
        endsAt: now,
        updatedAt: now,
        notes: data.reason ? `Cancelled: ${data.reason}` : activeSub.notes,
      },
    });
  } else {
    const sub = memoryStore.organizationSubscriptions.get(activeSub.id);
    if (sub) {
      sub.status = "CANCELLED";
      sub.endsAt = now;
      sub.updatedAt = now;
    }
  }

  logAudit({
    organizationId: data.organizationId,
    userId: data.userId,
    action: "SUBSCRIPTION_CANCELLED",
    entityType: "ORGANIZATION_SUBSCRIPTION",
    entityId: activeSub.id,
    metadata: { reason: data.reason },
  });

  return { success: true, subscriptionId: activeSub.id };
}

// ==========================================
// ENTITLEMENT LIMIT VERIFICATION SERVICES
// ==========================================
export { checkGuestLimitForEvent, checkTeamMemberLimit };

export async function getOrganizationBillingSummary(organizationId: string) {
  const org = await getOrganizationById(organizationId);
  if (!org) throw new Error("Organization not found");

  const subscription = await getActiveOrganizationSubscription(organizationId);
  const entitlements = await getOrganizationEntitlements(organizationId);
  const taxProfile = await getPlatformTaxProfile();

  const connected = await checkDatabaseConnection();
  let eventsCount = 0;
  let membersCount = 0;
  let invoices: any[] = [];
  let bankAccount: any = null;

  if (connected) {
    eventsCount = await prisma.event.count({
      where: { organizationId, deletedAt: null },
    });
    membersCount = await prisma.organizationMember.count({
      where: { organizationId },
    });
    invoices = await (prisma as any).subscriptionInvoice.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    bankAccount = await (prisma as any).organizerBankAccount.findUnique({
      where: { organizationId },
    });
  } else {
    eventsCount = Array.from(memoryStore.events.values()).filter(
      (e) => e.organizationId === organizationId && !e.deletedAt
    ).length;
    membersCount = Array.from(memoryStore.organizationMembers.values()).filter(
      (m) => m.organizationId === organizationId
    ).length;
    invoices = Array.from(memoryStore.subscriptionInvoices.values())
      .filter((inv) => inv.organizationId === organizationId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10);
    bankAccount = memoryStore.organizerBankAccounts.get(organizationId) || null;
  }

  return {
    organization: {
      id: org.id,
      name: org.name,
      aiCreditBalance: org.aiCreditBalance || 0,
    },
    subscription: subscription
      ? {
          id: subscription.id,
          status: subscription.status,
          billingMode: subscription.billingMode,
          startsAt: subscription.startsAt,
          endsAt: subscription.endsAt,
          plan: {
            id: subscription.plan.id,
            code: subscription.plan.code,
            name: subscription.plan.name,
            audienceType: subscription.plan.audienceType,
            priceMinor: subscription.plan.priceMinor,
            currency: subscription.plan.currency,
          },
        }
      : null,
    usage: {
      events: {
        used: eventsCount,
        max: entitlements[ENTITLEMENT_KEYS.MAX_EVENTS] || 0,
        unlimited: (entitlements[ENTITLEMENT_KEYS.MAX_EVENTS] || 0) === 0,
      },
      teamMembers: {
        used: membersCount,
        max: entitlements[ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT] || 1,
      },
      aiCredits: {
        balance: org.aiCreditBalance || 0,
        planIncluded: entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED] || 0,
      },
    },
    features: {
      premiumTemplates: Boolean(entitlements[ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]),
      paidTickets: Boolean(entitlements[ENTITLEMENT_KEYS.PAID_TICKETS]),
      whatsappMessaging: Boolean(entitlements[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]),
      smsMessaging: Boolean(entitlements[ENTITLEMENT_KEYS.SMS_MESSAGING]),
      emailMessaging: Boolean(entitlements[ENTITLEMENT_KEYS.EMAIL_MESSAGING]),
      customBranding: Boolean(entitlements[ENTITLEMENT_KEYS.CUSTOM_BRANDING]),
      exportReports: Boolean(entitlements[ENTITLEMENT_KEYS.EXPORT_REPORTS]),
    },
    bankAccount: bankAccount
      ? {
          accountHolder: bankAccount.accountHolder,
          iban: maskIban(decryptIban(bankAccount.iban)), // securely decrypted in memory & masked
          bankName: bankAccount.bankName,
          isVerified: bankAccount.isVerified,
        }
      : null,
    taxProfile,
    recentInvoices: invoices.map((inv) => ({
      id: inv.id,
      reference: inv.invoiceReference,
      subtotalMinor: inv.subtotalMinor,
      vatMinor: inv.vatMinor,
      totalMinor: inv.totalMinor,
      currency: inv.currency,
      status: inv.status,
      billingCycle: inv.billingCycle,
      createdAt: inv.createdAt,
      paidAt: inv.paidAt,
    })),
  };
}

// ==========================================
// ORGANIZER MERCHANT ACCOUNTS & PAYOUTS
// ==========================================

export async function setOrganizerBankAccount(data: {
  organizationId: string;
  accountHolder: string;
  iban: string;
  bankName?: string;
  bankCode?: string;
  userId: string;
}) {
  const validation = validateSaudiIBAN(data.iban);
  if (!validation.isValid) {
    throw new Error(`INVALID_IBAN: ${validation.error}`);
  }

  const bankName = data.bankName || validation.bankName;
  const bankCode = data.bankCode || validation.bankCode;
  const encryptedIban = encryptIban(validation.cleanIban);
  const connected = await checkDatabaseConnection();

  let record: any = null;
  if (connected) {
    record = await (prisma as any).organizerBankAccount.upsert({
      where: { organizationId: data.organizationId },
      update: {
        accountHolder: data.accountHolder,
        iban: encryptedIban,
        bankName,
        bankCode,
        isVerified: true,
        verifiedAt: new Date(),
        updatedAt: new Date(),
      },
      create: {
        organizationId: data.organizationId,
        accountHolder: data.accountHolder,
        iban: encryptedIban,
        bankName,
        bankCode,
        isVerified: true,
        verifiedAt: new Date(),
      },
    });
  } else {
    record = {
      id: `oba_${crypto.randomUUID()}`,
      organizationId: data.organizationId,
      accountHolder: data.accountHolder,
      iban: encryptedIban,
      bankName,
      bankCode,
      isVerified: true,
      verifiedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStore.organizerBankAccounts.set(data.organizationId, record);
  }

  logAudit({
    organizationId: data.organizationId,
    userId: data.userId,
    action: "ORGANIZER_BANK_ACCOUNT_CONFIGURED",
    entityType: "ORGANIZER_BANK_ACCOUNT",
    entityId: record.id,
    metadata: {
      accountHolder: data.accountHolder,
      bankCode,
      bankName,
    },
  });

  return {
    ...record,
    iban: validation.cleanIban,
    ibanMasked: maskIban(validation.cleanIban),
  };
}

export async function getOrganizerBankAccount(organizationId: string) {
  const connected = await checkDatabaseConnection();
  let raw: any = null;
  if (connected) {
    raw = await (prisma as any).organizerBankAccount.findUnique({
      where: { organizationId },
    });
  } else {
    raw = memoryStore.organizerBankAccounts.get(organizationId) || null;
  }

  if (!raw) return null;

  const decryptedIban = decryptIban(raw.iban);
  return {
    ...raw,
    iban: decryptedIban,
    ibanMasked: maskIban(decryptedIban),
  };
}

export async function getOrganizerSettlementOverview(
  organizationId: string,
  eventId?: string
) {
  const connected = await checkDatabaseConnection();
  let paidOrders: any[] = [];
  let refundedOrders: any[] = [];
  let payouts: any[] = [];

  if (connected) {
    const eventFilter = eventId ? { eventId } : {};
    paidOrders = await prisma.order.findMany({
      where: {
        organizationId,
        status: "PAID",
        ...eventFilter,
      },
      include: { items: true },
    });

    refundedOrders = await prisma.order.findMany({
      where: {
        organizationId,
        status: "REFUNDED",
        ...eventFilter,
      },
      include: { items: true },
    });

    payouts = await (prisma as any).organizerPayout.findMany({
      where: {
        organizationId,
        ...(eventId ? { eventId } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  } else {
    paidOrders = Array.from(memoryStore.orders.values()).filter(
      (o) =>
        o.organizationId === organizationId &&
        o.status === "PAID" &&
        (!eventId || o.eventId === eventId)
    );

    refundedOrders = Array.from(memoryStore.orders.values()).filter(
      (o) =>
        o.organizationId === organizationId &&
        o.status === "REFUNDED" &&
        (!eventId || o.eventId === eventId)
    );

    const seenPayoutIds = new Set<string>();
    payouts = Array.from(memoryStore.organizerPayouts.values())
      .filter((p) => {
        if (seenPayoutIds.has(p.id)) return false;
        seenPayoutIds.add(p.id);
        return p.organizationId === organizationId && (!eventId || p.eventId === eventId);
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  const grossTicketSalesMinor = paidOrders.reduce((sum, o) => sum + (o.subtotalMinor || 0), 0);
  const platformFeesMinor = paidOrders.reduce((sum, o) => sum + (o.platformFeeMinor || 0), 0);
  const vatMinor = Math.round(platformFeesMinor * 0.15);
  const refundedTicketsMinor = refundedOrders.reduce((sum, o) => sum + (o.subtotalMinor || 0), 0);

  const netEarningsMinor = Math.max(0, grossTicketSalesMinor - refundedTicketsMinor);

  // Completed or in-flight payouts
  const completedPayoutsMinor = payouts
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amountMinor, 0);

  const pendingPayoutsMinor = payouts
    .filter((p) => p.status === "REQUESTED" || p.status === "PROCESSING")
    .reduce((sum, p) => sum + p.amountMinor, 0);

  const availableBalanceMinor = Math.max(
    0,
    netEarningsMinor - completedPayoutsMinor - pendingPayoutsMinor
  );

  const bankAccount = await getOrganizerBankAccount(organizationId);

  return {
    organizationId,
    eventId: eventId || null,
    financials: {
      grossTicketSalesMinor,
      platformFeesMinor,
      vatMinor,
      refundedTicketsMinor,
      netEarningsMinor,
      completedPayoutsMinor,
      pendingPayoutsMinor,
      availableBalanceMinor,
      currency: "SAR",
    },
    isPayoutReady: Boolean(bankAccount && bankAccount.isVerified),
    bankAccount: bankAccount
      ? {
          accountHolder: bankAccount.accountHolder,
          iban: bankAccount.iban.replace(/.(?=.{4})/g, "*"),
          bankName: bankAccount.bankName,
        }
      : null,
    payoutHistory: payouts.map((p) => ({
      id: p.id,
      reference: p.reference,
      amountMinor: p.amountMinor,
      status: p.status,
      requestedAt: p.requestedAt,
      processedAt: p.processedAt,
      notes: p.notes,
    })),
  };
}

export async function requestOrganizerPayout(data: {
  organizationId: string;
  eventId?: string;
  amountMinor: number;
  userId: string;
  notes?: string;
}) {
  if (data.amountMinor <= 0) {
    throw new Error("INVALID_AMOUNT: Payout amount must be greater than zero");
  }

  const bankAccount = await getOrganizerBankAccount(data.organizationId);
  if (!bankAccount || !bankAccount.isVerified) {
    throw new Error("BANK_ACCOUNT_REQUIRED: Verified bank account is required before requesting payouts");
  }

  const settlement = await getOrganizerSettlementOverview(data.organizationId, data.eventId);
  if (data.amountMinor > settlement.financials.availableBalanceMinor) {
    throw new Error(
      `INSUFFICIENT_BALANCE: Requested amount (${data.amountMinor / 100} SAR) exceeds available balance (${settlement.financials.availableBalanceMinor / 100} SAR)`
    );
  }

  const reference = `pay_req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const connected = await checkDatabaseConnection();

  let payout: any = null;
  if (connected) {
    payout = await (prisma as any).organizerPayout.create({
      data: {
        organizationId: data.organizationId,
        eventId: data.eventId || null,
        amountMinor: data.amountMinor,
        currency: "SAR",
        status: "REQUESTED",
        reference,
        bankAccountId: bankAccount.id,
        notes: data.notes || null,
      },
    });
  } else {
    payout = {
      id: `pout_${crypto.randomUUID()}`,
      organizationId: data.organizationId,
      eventId: data.eventId || null,
      amountMinor: data.amountMinor,
      currency: "SAR",
      status: "REQUESTED",
      reference,
      bankAccountId: bankAccount.id,
      notes: data.notes || null,
      requestedAt: new Date(),
      processedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStore.organizerPayouts.set(payout.id, payout);
  }

  logAudit({
    organizationId: data.organizationId,
    userId: data.userId,
    action: "ORGANIZER_PAYOUT_REQUESTED",
    entityType: "ORGANIZER_PAYOUT",
    entityId: payout.id,
    metadata: {
      amountMinor: data.amountMinor,
      reference,
      eventId: data.eventId,
    },
  });

  return payout;
}

export async function processOrganizerPayoutSimulated(
  payoutIdOrReference: string,
  newStatus: "COMPLETED" | "REJECTED" | "CANCELLED",
  notes?: string
) {
  const connected = await checkDatabaseConnection();
  const now = new Date();
  let payout: any = null;

  if (connected) {
    payout = await (prisma as any).organizerPayout.findFirst({
      where: {
        OR: [{ id: payoutIdOrReference }, { reference: payoutIdOrReference }],
      },
    });

    if (!payout) throw new Error("Organizer payout not found");

    payout = await (prisma as any).organizerPayout.update({
      where: { id: payout.id },
      data: {
        status: newStatus,
        processedAt: newStatus === "COMPLETED" ? now : payout.processedAt,
        notes: notes ? `${payout.notes ? payout.notes + " | " : ""}${notes}` : payout.notes,
        updatedAt: now,
      },
    });
  } else {
    payout =
      memoryStore.organizerPayouts.get(payoutIdOrReference) ||
      Array.from(memoryStore.organizerPayouts.values()).find(
        (p) => p.id === payoutIdOrReference || p.reference === payoutIdOrReference
      );

    if (!payout) throw new Error("Organizer payout not found");

    payout.status = newStatus;
    if (newStatus === "COMPLETED") payout.processedAt = now;
    if (notes) payout.notes = `${payout.notes ? payout.notes + " | " : ""}${notes}`;
    payout.updatedAt = now;
  }

  logAudit({
    organizationId: payout.organizationId,
    action: "ORGANIZER_PAYOUT_STATUS_CHANGED",
    entityType: "ORGANIZER_PAYOUT",
    entityId: payout.id,
    metadata: {
      status: newStatus,
      reference: payout.reference,
      amountMinor: payout.amountMinor,
    },
  });

  return payout;
}
