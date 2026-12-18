import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  checkDatabaseConnection,
  createEventDraft,
  createEventTable,
  getAiGovernanceConfig,
  getPersistedBusinessCircleWorkspace,
  getPlatformTaxProfile,
  getSession,
  prisma,
  savePersistedBusinessCircleWorkspace,
  updateEventBrand,
} from "@sharrifna/database";
import {
  BUSINESS_CIRCLE_PLANS,
  BusinessCirclePatchSchema,
  BusinessCirclePlanCodeSchema,
  buildDefaultTaxProfile,
  buildInitialBusinessCircleState,
  buildVipEventFromInput,
  computeBusinessCircleUsage,
  createErrorResponse,
  createSuccessResponse,
  getBusinessCirclePlan,
  getBusinessCirclePlanPriceSar,
  getBusinessCircleStore,
  resolveSessionToken,
  type BusinessCircleDashboardData,
  type BusinessCircleGlobalStore,
  type TaxRegistrationProfile,
} from "@sharrifna/shared";

async function resolveSessionAndDb(request?: Request) {
  const token = await resolveSessionToken(request, cookies);
  const session = token ? getSession(token) : null;
  if (!session) {
    return { session: null, dbConnected: false };
  }
  try {
    const dbConnected = await checkDatabaseConnection();
    return { session, dbConnected };
  } catch {
    return { session, dbConnected: false };
  }
}

async function resolveTenantWorkspace(params: {
  session: { userId: string; organizationId: string } | null;
  dbConnected: boolean;
  aiGovernance?: BusinessCircleDashboardData["aiGovernance"];
}): Promise<{ store: BusinessCircleGlobalStore; isPersistedTenant: boolean }> {
  const { session, dbConnected, aiGovernance } = params;

  if (session && dbConnected) {
    let org: any = null;
    try {
      org = await prisma.organization.findUnique({
        where: { id: session.organizationId },
      });
    } catch {
      org = null;
    }

    const existing = await getPersistedBusinessCircleWorkspace<BusinessCircleGlobalStore>(
      session.organizationId
    );

    const base = existing
      ? {
          ...buildInitialBusinessCircleState(),
          ...existing,
          activeCardId: existing.activeCardId || existing.networkingCards?.[0]?.id || "",
        }
      : {
          ...buildInitialBusinessCircleState(),
          activeCardId: "",
        };

    if (!base.activeCardId) {
      base.activeCardId = base.networkingCards[0]?.id ?? "";
    }

    if (org && !org.deletedAt) {
      base.organizationName = org.name;
      base.brandKit = {
        ...base.brandKit,
        organizationName: org.name,
        ...(org.logoUrl ? { logoUrl: org.logoUrl } : {}),
      };

      const parsedPlan = BusinessCirclePlanCodeSchema.safeParse(org.planTier);
      if (parsedPlan.success) {
        base.planTier = parsedPlan.data;
        base.subscription = {
          ...base.subscription,
          planCode: parsedPlan.data,
          priceSar: getBusinessCirclePlanPriceSar(parsedPlan.data, base.billingCycle),
        };
      }

      base.usage = computeBusinessCircleUsage({
        planCode: base.planTier,
        vipEvents: base.vipEvents,
        networkingCards: base.networkingCards,
        aiCreditsBalance: org.aiCreditBalance > 0 ? org.aiCreditBalance : base.usage.aiCreditsBalance,
        aiCreditsMonthlyQuota: aiGovernance?.planMonthlyCredits?.[base.planTier],
      });
    }

    return { store: base, isPersistedTenant: true };
  }

  return { store: getBusinessCircleStore(), isPersistedTenant: false };
}

function buildPublicPayload(
  store: BusinessCircleGlobalStore,
  taxProfile: TaxRegistrationProfile = buildDefaultTaxProfile(),
  aiGovernance?: BusinessCircleDashboardData["aiGovernance"]
): BusinessCircleDashboardData {
  return {
    organizationName: store.organizationName,
    planTier: store.planTier,
    billingCycle: store.billingCycle,
    subscription: { ...store.subscription },
    usage: { ...store.usage },
    brandKit: { ...store.brandKit },
    vipEvents: store.vipEvents.map((e) => ({ ...e })),
    plans: BUSINESS_CIRCLE_PLANS,
    networkingCards: store.networkingCards.map((c) => ({
      ...c,
      interests: [...c.interests],
    })),
    taxProfile,
    aiGovernance,
  };
}

export async function GET(request: Request) {
  try {
    const [{ session, dbConnected }, taxProfile, aiGovernance] = await Promise.all([
      resolveSessionAndDb(request),
      getPlatformTaxProfile().catch(() => buildDefaultTaxProfile()),
      getAiGovernanceConfig().catch(() => undefined),
    ]);

    const { store } = await resolveTenantWorkspace({
      session,
      dbConnected,
      aiGovernance,
    });

    if (aiGovernance) {
      store.usage = {
        ...store.usage,
        aiCreditsMonthlyQuota:
          aiGovernance.planMonthlyCredits[store.planTier] ??
          store.usage.aiCreditsMonthlyQuota,
      };
    }

    return NextResponse.json(createSuccessResponse(buildPublicPayload(store, taxProfile, aiGovernance)));
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to load Business Circle workspace";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const [{ session, dbConnected }, taxProfile, aiGovernance] = await Promise.all([
      resolveSessionAndDb(request),
      getPlatformTaxProfile().catch(() => buildDefaultTaxProfile()),
      getAiGovernanceConfig().catch(() => undefined),
    ]);

    const isStrictProduction =
      (process.env.VERCEL_ENV === "production" || process.env.APP_ENV === "production") &&
      process.env.NODE_ENV !== "test";

    if (isStrictProduction && !session) {
      return NextResponse.json(
        createErrorResponse("UNAUTHORIZED", "يجب تسجيل الدخول لحفظ التعديلات في مساحة عمل دائرة الأعمال"),
        { status: 401 }
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const parsed = BusinessCirclePatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        issue: issue.message,
      }));
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          "Invalid Business Circle update payload",
          details
        ),
        { status: 400 }
      );
    }

    const { store, isPersistedTenant } = await resolveTenantWorkspace({
      session,
      dbConnected,
      aiGovernance,
    });
    const input = parsed.data;

    if (input.action === "UPDATE_BRAND_KIT") {
      const updatedBrandKit = {
        ...store.brandKit,
        ...input.brandKit,
      };
      store.brandKit = updatedBrandKit;
      store.organizationName = updatedBrandKit.organizationName;

      if (session && dbConnected) {
        try {
          await prisma.organization.update({
            where: { id: session.organizationId },
            data: {
              name: updatedBrandKit.organizationName,
              logoUrl: updatedBrandKit.logoUrl || null,
            },
          });
          await prisma.auditLog.create({
            data: {
              organizationId: session.organizationId,
              userId: session.userId,
              action: "BUSINESS_CIRCLE_BRAND_KIT_UPDATED",
              entityType: "ORGANIZATION",
              entityId: session.organizationId,
              metadata: updatedBrandKit,
            },
          });
        } catch {
          // Keep store updated cleanly
        }
      }
    } else if (input.action === "SWITCH_SUBSCRIPTION") {
      const targetPlan = getBusinessCirclePlan(input.planCode);
      if (targetPlan.pricingMode === "CUSTOM_QUOTE") {
        return NextResponse.json(
          createErrorResponse(
            "CUSTOM_QUOTE_REQUIRED",
            "باقة Circle Enterprise تخضع للاتفاق المخصص (تبدأ من 34,990 ر.س سنوياً) — يرجى التقديم عبر زر طلب عرض سعر."
          ),
          { status: 400 }
        );
      }
      const targetPrice = getBusinessCirclePlanPriceSar(
        targetPlan.code,
        input.billingCycle
      );

      store.planTier = targetPlan.code;
      store.billingCycle = input.billingCycle;
      store.subscription = {
        ...store.subscription,
        planCode: targetPlan.code,
        billingCycle: input.billingCycle,
        status: "ACTIVE",
        priceSar: targetPrice,
        renewsAt: new Date(
          Date.now() +
            (input.billingCycle === "ANNUAL" ? 365 : 30) * 24 * 60 * 60 * 1000
        ).toISOString(),
      };
      const nextQuota =
        aiGovernance?.planMonthlyCredits?.[targetPlan.code] ??
        targetPlan.entitlements.aiCreditsMonthly;
      store.usage = computeBusinessCircleUsage({
        planCode: targetPlan.code,
        vipEvents: store.vipEvents,
        networkingCards: store.networkingCards,
        aiCreditsBalance: nextQuota,
        aiCreditsMonthlyQuota: nextQuota,
        aiCreditsConsumed: 0,
        aiCreditsTopUpAdded: 0,
      });

      if (session && dbConnected) {
        try {
          await prisma.organization.update({
            where: { id: session.organizationId },
            data: {
              planTier: targetPlan.code,
              aiCreditBalance: nextQuota,
            },
          });
          await prisma.auditLog.create({
            data: {
              organizationId: session.organizationId,
              userId: session.userId,
              action: "BUSINESS_CIRCLE_SUBSCRIPTION_SWITCHED",
              entityType: "SUBSCRIPTION",
              entityId: store.subscription.id,
              metadata: {
                planCode: targetPlan.code,
                billingCycle: input.billingCycle,
                priceSar: targetPrice,
              },
            },
          });
        } catch {
          // Non-blocking audit persistence
        }
      }
    } else if (input.action === "CREATE_VIP_EVENT") {
      const activePlan = getBusinessCirclePlan(store.planTier);
      if (store.vipEvents.length >= activePlan.entitlements.maxEvents) {
        return NextResponse.json(
          createErrorResponse(
            "QUOTA_EXCEEDED",
            `لقد وصلت إلى الحد الأقصى للفعاليات في باقة ${activePlan.nameAr} (${activePlan.entitlements.maxEvents} فعاليات) — يرجى الترقية لإضافة فعاليات أخرى.`
          ),
          { status: 403 }
        );
      }
      if (input.vipEvent.vipSeatsTotal > activePlan.entitlements.maxVipSeats) {
        return NextResponse.json(
          createErrorResponse(
            "QUOTA_EXCEEDED",
            `عدد مقاعد VIP المطلوب (${input.vipEvent.vipSeatsTotal}) يتجاوز الحد الأقصى في الباقة الحالية (${activePlan.entitlements.maxVipSeats} مقعد).`
          ),
          { status: 403 }
        );
      }

      const createdEvent = buildVipEventFromInput(
        input.vipEvent,
        Date.now()
      );

      if (session && dbConnected) {
        try {
          const mappedType =
            input.vipEvent.eventType === "EXECUTIVE_SUMMIT"
              ? "CONFERENCE"
              : input.vipEvent.eventType === "GALA_DINNER"
              ? "CORPORATE"
              : input.vipEvent.eventType;
          const parsedStart = new Date(`${input.vipEvent.eventDate}T19:00:00Z`);
          const startDateTime = Number.isNaN(parsedStart.getTime())
            ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            : parsedStart;

          const realEvent = await createEventDraft({
            organizationId: session.organizationId,
            createdById: session.userId,
            name: input.vipEvent.titleAr,
            eventType: mappedType as any,
            accessModel: "PRIVATE_INVITATION",
            venueName: input.vipEvent.venueName,
            startDateTime,
            capacity: input.vipEvent.vipSeatsTotal,
          });

          if (realEvent?.id) {
            createdEvent.realEventId = realEvent.id;
            createdEvent.slug = realEvent.slug || createdEvent.slug;
            createdEvent.studioUrl = `/events/${realEvent.id}?tab=studio`;
            createdEvent.seatingUrl = `/events/${realEvent.id}?tab=seating`;
            createdEvent.guestsUrl = `/events/${realEvent.id}?tab=guests`;
            createdEvent.checkinUrl = `/events/${realEvent.id}?tab=checkin`;
            createdEvent.publicUrl = `/e/${realEvent.slug}`;

            await updateEventBrand(realEvent.id, {
              logo: store.brandKit.logoUrl || null,
              primaryColor: store.brandKit.primaryColor || "#BC9368",
              secondaryColor: store.brandKit.secondaryColor || "#252322",
              accentColor: store.brandKit.accentColor || "#D5B490",
              headingFont: store.brandKit.typography || "IBM Plex Sans Arabic",
              bodyFont: store.brandKit.typography || "IBM Plex Sans Arabic",
            }).catch(() => {});

            const tablesToSeed = Math.min(Math.max(1, input.vipEvent.vipTablesCount || 1), 20);
            const seatsPerTable = Math.max(
              4,
              Math.ceil((input.vipEvent.vipSeatsTotal || 80) / Math.max(1, input.vipEvent.vipTablesCount || 1))
            );
            for (let tIdx = 1; tIdx <= tablesToSeed; tIdx++) {
              await createEventTable({
                eventId: realEvent.id,
                organizationId: session.organizationId,
                tableNumber: tIdx,
                name: tIdx <= 3 ? `طاولة كبار الشخصيات VIP ${tIdx}` : `طاولة رقم ${tIdx}`,
                capacity: seatsPerTable,
                shape: "ROUND",
                zoneName: tIdx <= 3 ? "VIP" : "MAIN",
              }).catch(() => {});
            }
          }
        } catch {
          // Preserve resilient workspace event recording if DB draft creation is skipped
        }
      }

      store.vipEvents = [createdEvent, ...store.vipEvents];
      store.usage = computeBusinessCircleUsage({
        planCode: store.planTier,
        vipEvents: store.vipEvents,
        networkingCards: store.networkingCards,
        aiCreditsBalance: store.usage.aiCreditsBalance,
        aiCreditsMonthlyQuota: aiGovernance?.planMonthlyCredits?.[store.planTier],
      });

      if (session && dbConnected) {
        try {
          await prisma.auditLog.create({
            data: {
              organizationId: session.organizationId,
              userId: session.userId,
              action: "BUSINESS_CIRCLE_VIP_EVENT_CREATED",
              entityType: "EVENT",
              entityId: createdEvent.realEventId || createdEvent.id,
              metadata: {
                titleAr: createdEvent.titleAr,
                eventType: createdEvent.eventType,
                venueName: createdEvent.venueName,
                vipSeatsTotal: createdEvent.vipSeatsTotal,
                vipTablesCount: createdEvent.vipTablesCount,
                realEventId: createdEvent.realEventId || null,
              },
            },
          });
        } catch {
          // Non-blocking audit persistence
        }
      }
    }

    if (isPersistedTenant && session) {
      await savePersistedBusinessCircleWorkspace({
        organizationId: session.organizationId,
        workspace: store,
        adminUserId: session.userId,
      });
    }

    return NextResponse.json(createSuccessResponse(buildPublicPayload(store, taxProfile, aiGovernance)));
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to update Business Circle workspace";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}
