import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getPlanByCode,
  getPlanById,
  createSubscriptionCheckoutSession,
  DEFAULT_INVITATION_TEMPLATES,
  getInvitationTemplateById,
  getOrganizationById,
} from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse, DEFAULT_PLANS } from "@sharrifna/shared";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(
      createErrorResponse("UNAUTHORIZED", "يجب تسجيل الدخول لمتابعة عملية الشراء"),
      { status: 401 }
    );
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(
      createErrorResponse("UNAUTHORIZED", "جلسة المستخدم منتهية الصلاحية، يرجى تسجيل الدخول مجدداً"),
      { status: 401 }
    );
  }

  const organization = await getOrganizationById(session.organizationId);
  if (!organization) {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "مساحة العمل أو المنظمة غير موجودة"),
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const itemType = (body.itemType || (body.planCode ? "PLAN" : "TEMPLATE")) as "PLAN" | "TEMPLATE";
    const planCode = body.planCode || (body.planId ? body.planId : null);
    const templateId = body.templateId || null;
    const billingCycle = body.billingCycle || undefined;
    const returnUrl = body.returnUrl || "/dashboard";

    const publishableKey =
      process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY ||
      process.env.MOYASAR_PUBLISHABLE_KEY ||
      null;
    const secretKey =
      process.env.MOYASAR_SECRET_KEY ||
      process.env.MOYASAR_API_KEY ||
      null;
    const isStrictProduction =
      process.env.VERCEL_ENV === "production" || process.env.APP_ENV === "production";
    const isConfigured = Boolean(publishableKey && secretKey);
    const isLiveKey = Boolean(
      publishableKey?.startsWith("pk_live_") && secretKey?.startsWith("sk_live_")
    );
    const allowSandboxSimulation =
      !isStrictProduction &&
      (process.env.ALLOW_SANDBOX_CHECKOUT === "true" ||
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT === "true" ||
        process.env.APP_ENV === "staging" ||
        process.env.APP_ENV === "development" ||
        process.env.APP_ENV === "local_demo");

    const moyasarConfig = {
      isConfigured,
      publishableKey,
      isSandbox: !isLiveKey,
      allowSandboxSimulation,
      providerName: "MOYASAR",
    };

    // -------------------------------------------------------------
    // Journey 2: Plan Purchase (Or Template Bundled With Plan)
    // -------------------------------------------------------------
    if (itemType === "PLAN" || planCode) {
      const codeToFind = planCode || "B2C_PRO";
      let plan = (await getPlanByCode(codeToFind)) || (await getPlanById(codeToFind));

      if (!plan) {
        const fallbackDef = DEFAULT_PLANS.find((p) => p.code === codeToFind);
        if (fallbackDef) {
          plan = {
            id: `plan_${fallbackDef.code}`,
            ...fallbackDef,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any;
        }
      }

      if (!plan) {
        return NextResponse.json(
          createErrorResponse("NOT_FOUND", `الباقة المختارة غير متوفرة (${codeToFind})`),
          { status: 404 }
        );
      }

      if (plan.billingModel === "CUSTOM" || plan.priceMinor === null) {
        return NextResponse.json(
          createErrorResponse(
            "CUSTOM_QUOTE_REQUIRED",
            `باقة ${plan.name} تخضع للاتفاق المخصص — يرجى التواصل لطلب عرض سعر.`
          ),
          { status: 400 }
        );
      }

      // Create subscription invoice on server
      const checkoutSession = await createSubscriptionCheckoutSession({
        organizationId: session.organizationId,
        planId: plan.id || plan.code,
        billingCycle,
        userId: session.userId,
        returnUrl,
      });

      // Find template metadata if templateId was provided with plan
      let attachedTemplate: any = null;
      if (templateId) {
        attachedTemplate =
          DEFAULT_INVITATION_TEMPLATES.find((t) => t.slug === templateId) ||
          (await getInvitationTemplateById(templateId));
      }

      return NextResponse.json(
        createSuccessResponse({
          itemType: "PLAN",
          invoiceReference: checkoutSession.invoiceReference,
          financials: checkoutSession.financials,
          taxProfile: checkoutSession.taxProfile,
          plan: {
            id: plan.id,
            code: plan.code,
            name: plan.name,
            description: plan.description,
            audienceType: plan.audienceType,
            billingModel: plan.billingModel,
            priceMinor: plan.priceMinor,
            entitlements: plan.entitlements,
          },
          template: attachedTemplate
            ? {
                slug: attachedTemplate.slug,
                name: attachedTemplate.name,
                category: attachedTemplate.category,
                description: attachedTemplate.description,
              }
            : null,
          paymentSession: {
            provider: moyasarConfig.isConfigured ? "MOYASAR" : "MOCK",
            invoiceReference: checkoutSession.invoiceReference,
            amountMinor: checkoutSession.financials.totalMinor,
            currency: plan.currency || "SAR",
            checkoutUrl: `/checkout?invoice=${checkoutSession.invoiceReference}`,
          },
          moyasarConfig,
          organization: {
            id: organization.id,
            name: organization.name,
          },
        })
      );
    }

    // -------------------------------------------------------------
    // Journey 1: Standalone Template Purchase
    // -------------------------------------------------------------
    const template =
      DEFAULT_INVITATION_TEMPLATES.find((t) => t.slug === templateId) ||
      (templateId ? await getInvitationTemplateById(templateId) : null);

    if (!template && templateId) {
      return NextResponse.json(
        createErrorResponse("NOT_FOUND", `القالب المختار غير موجود (${templateId})`),
        { status: 404 }
      );
    }

    // In accordance with product policy: Standalone template prices are pending commercial approval
    // Generate a test simulation invoice so the user can test the workflow
    const simulationInvoiceRef = `sub_inv_tpl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    // Create a sandbox invoice associated with B2C_PRO entitlement so simulation can grant PREMIUM_TEMPLATES
    const proPlan = (await getPlanByCode("B2C_PRO")) || (await getPlanById("B2C_PRO"));
    const sandboxSession = await createSubscriptionCheckoutSession({
      organizationId: session.organizationId,
      planId: proPlan?.id || "B2C_PRO",
      billingCycle: "PER_EVENT",
      userId: session.userId,
      returnUrl,
    });

    return NextResponse.json(
      createSuccessResponse({
        itemType: "TEMPLATE",
        template: template
          ? {
              slug: template.slug,
              name: template.name,
              category: template.category,
              description: template.description,
              isPremium: template.isPremium,
            }
          : {
              slug: templateId || "custom-template",
              name: "قالب مخصص",
              category: "CUSTOM",
              description: "تصميم دعوة رقمية مخصصة",
              isPremium: true,
            },
        priceStatus: "PENDING_COMMERCIAL_APPROVAL",
        pricingStatus: "PENDING_COMMERCIAL_APPROVAL",
        pricingNotice: "سعر الشراء المستقل للقالب معلّق حالياً بانتظار الاعتماد التجاري والمالي.",
        notice: {
          ar: "سعر الشراء المستقل للقالب بانتظار الاعتماد المالي والتجاري. يوصى باختيار باقة الزفاف الاحترافية B2C Pro (449 ر.س شامل الضريبة) لتفعيل القالب فوراً مع كامل الميزات.",
          en: "Standalone template price is pending commercial approval. Recommended: Upgrade to B2C Pro (449 SAR VAT incl.) to unlock full platform features.",
        },
        suggestedPlan: {
          code: "B2C_PRO",
          name: "باقة الزفاف الاحترافية (B2C Pro)",
          priceMinor: 44900,
          totalSar: 449,
          currency: "SAR",
          vatInclusive: true,
        },
        invoiceReference: sandboxSession.invoiceReference || simulationInvoiceRef,
        financials: sandboxSession.financials,
        taxProfile: sandboxSession.taxProfile,
        paymentSession: {
          provider: moyasarConfig.isConfigured ? "MOYASAR" : "MOCK",
          invoiceReference: sandboxSession.invoiceReference || simulationInvoiceRef,
          amountMinor: sandboxSession.financials?.totalMinor || 44900,
          currency: "SAR",
          checkoutUrl: `/checkout?invoice=${sandboxSession.invoiceReference || simulationInvoiceRef}`,
        },
        moyasarConfig,
        organization: {
          id: organization.id,
          name: organization.name,
        },
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("VALIDATION_ERROR", err.message || "فشل إعداد جلسة الدفع"),
      { status: 400 }
    );
  }
}
