import { z } from "zod";
import { computeInclusiveVatBreakdown, type BusinessCirclePlanCode } from "./business-circle";

export const USD_TO_SAR_RATE = 3.75;

export const AI_GOVERNANCE_SETTING_KEYS = {
  SERVICE_COSTS_JSON: "AI_SERVICE_COSTS_JSON",
  PLAN_QUOTAS_JSON: "AI_PLAN_MONTHLY_CREDITS_JSON",
  TOPUP_PACKS_JSON: "AI_TOPUP_PACKS_JSON",
  LOW_CREDIT_THRESHOLD_PCT: "AI_LOW_CREDIT_THRESHOLD_PCT",
} as const;

export type AIServiceKey =
  | "INVITATION_STATIC"
  | "INVITATION_ANIMATED"
  | "INVITATION_INTERACTIVE"
  | "INVITATION_VIDEO_REEL"
  | "AI_DESIGN_REGENERATE"
  | "SMART_MATCHMAKING"
  | "INVITATION_COPY"
  | "REWRITE_COPY"
  | "THEME_SUGGESTION";

export interface AIServiceCostSpec {
  key: AIServiceKey;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  descriptionEn: string;
  credits: number;
  category: "CREATION" | "REGENERATION" | "NETWORKING" | "STUDIO_MICRO";
  liveProviderName: string;
  liveModelId: string;
  actualCostPerOpSar: number;
  maxReserveCeilingSar: number;
  isPrimaryBusinessCircleMetric: boolean;
}

export interface AIProviderCostBenchmark {
  providerId: string;
  providerNameAr: string;
  providerNameEn: string;
  modelId: string;
  roleInPlatformAr: string;
  roleInPlatformEn: string;
  inputRateUsdPer1M: number;
  outputRateUsdPer1M: number;
  imageRateUsdEach: number | null;
  typicalCallCostSar: number;
  runtimeStatusAr: string;
  runtimeStatusEn: string;
}

export interface AITopUpPack {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  credits: number;
  priceSar: number;
  priceMinor: number;
  badgeAr: string;
  badgeEn: string;
  popular?: boolean;
}

export interface AIGovernanceConfig {
  serviceCosts: Record<AIServiceKey, number>;
  planMonthlyCredits: Record<BusinessCirclePlanCode, number>;
  topUpPacks: AITopUpPack[];
  lowCreditThresholdPct: number;
  updatedAt?: string;
}

export const AI_PROVIDER_COST_BENCHMARKS: readonly AIProviderCostBenchmark[] = [
  {
    providerId: "google-gemini-flash",
    providerNameAr: "Google Gemini 2.5 Flash (الأساسي الفعلي)",
    providerNameEn: "Google Gemini 2.5 Flash (Primary Live)",
    modelId: "gemini-2.5-flash",
    roleInPlatformAr: "صياغة النصوص، المساعد الذكي Concierge، وتوليد سكريبت الدعوات والمشاهد",
    roleInPlatformEn: "Invitation copy, AI Concierge, copywriter, and 3-Act reel scripts",
    inputRateUsdPer1M: 0.3,
    outputRateUsdPer1M: 2.5,
    imageRateUsdEach: null,
    typicalCallCostSar: 0.004,
    runtimeStatusAr: "مربوط فعلياً في نقاط النهاية الحية",
    runtimeStatusEn: "Active on live REST AI endpoints",
  },
  {
    providerId: "google-gemini-image",
    providerNameAr: "Google Gemini 2.5 Flash Image (للصور المخصصة)",
    providerNameEn: "Google Gemini 2.5 Flash Image (Bespoke Art)",
    modelId: "gemini-2.5-flash-image",
    roleInPlatformAr: "احتياطي توليد الصور الفنية المخصصة (عند الطلب خارج القوالب الجاهزة)",
    roleInPlatformEn: "Optional custom key-art generation beyond curated catalog themes",
    inputRateUsdPer1M: 0.3,
    outputRateUsdPer1M: 30.0,
    imageRateUsdEach: 0.039,
    typicalCallCostSar: 0.1463,
    runtimeStatusAr: "اختياري عند الطلب فقط (القوالب الجاهزة صفر تكلفة)",
    runtimeStatusEn: "On-demand image tier (curated gallery is 0.00 SAR)",
  },
  {
    providerId: "openai-gpt4o-mini",
    providerNameAr: "OpenAI GPT-4o mini (احتياطي توزيع الأحمال)",
    providerNameEn: "OpenAI GPT-4o mini (Fast Failover)",
    modelId: "gpt-4o-mini",
    roleInPlatformAr: "مسار التحويل الاحتياطي التلقائي عند ضغط المزود الرئيسي",
    roleInPlatformEn: "Circuit-breaker automatic text failover",
    inputRateUsdPer1M: 0.15,
    outputRateUsdPer1M: 0.6,
    imageRateUsdEach: null,
    typicalCallCostSar: 0.0011,
    runtimeStatusAr: "مهيّأ في الموجّه المتعدد ai-router.ts",
    runtimeStatusEn: "Configured in multi-provider AIRouter",
  },
  {
    providerId: "anthropic-claude-sonnet",
    providerNameAr: "Anthropic Claude 3.7 Sonnet (صياغة ملكية فاخرة)",
    providerNameEn: "Anthropic Claude 3.7 Sonnet (Literary Luxury)",
    modelId: "claude-3-7-sonnet-20250219",
    roleInPlatformAr: "مسار البلاغة العربية المتقدمة والصياغات الملكية والشعرية عند التفعيل",
    roleInPlatformEn: "High-rhetoric Arabic/English literary & royal tone routing",
    inputRateUsdPer1M: 3.0,
    outputRateUsdPer1M: 15.0,
    imageRateUsdEach: null,
    typicalCallCostSar: 0.0264,
    runtimeStatusAr: "مهيّأ لمسار COMPLEX_REASONING في ai-router.ts",
    runtimeStatusEn: "Configured for COMPLEX_REASONING routing",
  },
  {
    providerId: "invailix-local-cinema",
    providerNameAr: "محرك INVAILIX للأنيميشن والفيديو والمطابقة الحتمية",
    providerNameEn: "INVAILIX Client Cinema Canvas & Deterministic Matchmaker",
    modelId: "cinema-reel-renderer + matchmaker-v1",
    roleInPlatformAr: "رندرة فيديو Reels 9:16/16:9 بالمتصفح + حركات الفتح والقصص + خوارزمية التعارف",
    roleInPlatformEn: "Client-side Canvas MP4/WebM reel renderer, SVG animations, and compatibility scoring",
    inputRateUsdPer1M: 0,
    outputRateUsdPer1M: 0,
    imageRateUsdEach: null,
    typicalCallCostSar: 0,
    runtimeStatusAr: "يعمل محلياً بالكامل بتكلفة API خارجية = 0.00 ر.س",
    runtimeStatusEn: "Runs locally with 0.00 SAR external API GPU cost",
  },
];

export const DEFAULT_AI_SERVICE_SPECS: readonly AIServiceCostSpec[] = [
  {
    key: "INVITATION_STATIC",
    labelAr: "توليد الدعوة الثابتة",
    labelEn: "Static Invitation Generation",
    descriptionAr: "توليد صياغة الدعوة وتنسيق البطاقة الثابتة أو الملصق مع إمكانية إضافة خلفية ذكية",
    descriptionEn: "AI copy & layout composition for static/parchment invitations",
    credits: 2,
    category: "CREATION",
    liveProviderName: "Google Gemini 2.5 Flash + Template Engine",
    liveModelId: "gemini-2.5-flash",
    actualCostPerOpSar: 0.004,
    maxReserveCeilingSar: 0.15,
    isPrimaryBusinessCircleMetric: true,
  },
  {
    key: "INVITATION_ANIMATED",
    labelAr: "توليد الدعوة المتحركة",
    labelEn: "Animated Invitation Generation",
    descriptionAr: "توليد بطاقة بوابات القصر أو الشريط الحريري أو المشاهد المتحركة بالذكاء الاصطناعي",
    descriptionEn: "AI copy + animated opener transitions and motion layers",
    credits: 4,
    category: "CREATION",
    liveProviderName: "Google Gemini 2.5 Flash + Motion Engine",
    liveModelId: "gemini-2.5-flash",
    actualCostPerOpSar: 0.008,
    maxReserveCeilingSar: 0.3,
    isPrimaryBusinessCircleMetric: true,
  },
  {
    key: "INVITATION_INTERACTIVE",
    labelAr: "توليد الدعوة التفاعلية",
    labelEn: "Interactive Suite Generation",
    descriptionAr: "توليد دعوة متكاملة تشمل الخريطة، تأكيد الحضور QR، كشط الموعد، وهوية Brand Kit",
    descriptionEn: "Full interactive invitation suite with RSVP, map, Brand Kit & AI copy",
    credits: 6,
    category: "CREATION",
    liveProviderName: "Google Gemini 2.5 Flash + Interactive Engine",
    liveModelId: "gemini-2.5-flash",
    actualCostPerOpSar: 0.012,
    maxReserveCeilingSar: 0.45,
    isPrimaryBusinessCircleMetric: true,
  },
  {
    key: "INVITATION_VIDEO_REEL",
    labelAr: "توليد الدعوة السينمائية والفيديو",
    labelEn: "Cinematic & Video Reel Generation",
    descriptionAr: "توليد سكريبت 3 فصول بالذكاء الاصطناعي + إخراج فيديو سينمائي 9:16 أو 16:9",
    descriptionEn: "3-Act AI script + full cinematic Canvas video reel render",
    credits: 12,
    category: "CREATION",
    liveProviderName: "Gemini 2.5 Flash Script + Local Canvas Video",
    liveModelId: "gemini-2.5-flash + cinema-reel",
    actualCostPerOpSar: 0.005,
    maxReserveCeilingSar: 1.5,
    isPrimaryBusinessCircleMetric: true,
  },
  {
    key: "AI_DESIGN_REGENERATE",
    labelAr: "إعادة توليد التصميم بالذكاء الاصطناعي",
    labelEn: "AI Design & Theme Regeneration",
    descriptionAr: "إعادة اقتراح الألوان والخطوط والصياغة الإبداعية بالكامل في الاستوديو",
    descriptionEn: "Full AI redesign suggestion across typography, palette, and copy",
    credits: 3,
    category: "REGENERATION",
    liveProviderName: "Google Gemini 2.5 Flash",
    liveModelId: "gemini-2.5-flash",
    actualCostPerOpSar: 0.008,
    maxReserveCeilingSar: 0.25,
    isPrimaryBusinessCircleMetric: true,
  },
  {
    key: "SMART_MATCHMAKING",
    labelAr: "المطابقة والتعارف المهني الذكي",
    labelEn: "Smart Executive Matchmaking",
    descriptionAr: "تشغيل جلسة تحليل وتطابق القيادات ورواد الأعمال مع تعليل ذكي للتعاون",
    descriptionEn: "AI compatibility analysis across executive profiles & interests",
    credits: 1,
    category: "NETWORKING",
    liveProviderName: "Deterministic Matchmaker + Gemini Flash",
    liveModelId: "matchmaker-v1",
    actualCostPerOpSar: 0.004,
    maxReserveCeilingSar: 0.05,
    isPrimaryBusinessCircleMetric: true,
  },
  {
    key: "INVITATION_COPY",
    labelAr: "توليد نص دعوة فقط",
    labelEn: "AI Invitation Copy",
    descriptionAr: "صياغة نص الدعوة بالذكاء الاصطناعي في الاستوديو",
    descriptionEn: "Studio AI invitation text synthesis",
    credits: 1,
    category: "STUDIO_MICRO",
    liveProviderName: "Google Gemini 2.5 Flash",
    liveModelId: "gemini-2.5-flash",
    actualCostPerOpSar: 0.004,
    maxReserveCeilingSar: 0.04,
    isPrimaryBusinessCircleMetric: false,
  },
  {
    key: "REWRITE_COPY",
    labelAr: "إعادة صياغة النص بنبرة أخرى",
    labelEn: "AI Copy Rewrite",
    descriptionAr: "تحسين أو إعادة صياغة نص موجود",
    descriptionEn: "AI rewrite with target tone",
    credits: 1,
    category: "STUDIO_MICRO",
    liveProviderName: "Google Gemini 2.5 Flash",
    liveModelId: "gemini-2.5-flash",
    actualCostPerOpSar: 0.004,
    maxReserveCeilingSar: 0.04,
    isPrimaryBusinessCircleMetric: false,
  },
  {
    key: "THEME_SUGGESTION",
    labelAr: "اقتراح ثيم وألوان",
    labelEn: "AI Theme Suggestion",
    descriptionAr: "اقتراح لوحة الألوان والفئة البصرية للمناسبة",
    descriptionEn: "Palette and visual vibe recommendation",
    credits: 1,
    category: "STUDIO_MICRO",
    liveProviderName: "INVAILIX Curated Theme Engine",
    liveModelId: "deterministic-theme-v1",
    actualCostPerOpSar: 0,
    maxReserveCeilingSar: 0.02,
    isPrimaryBusinessCircleMetric: false,
  },
];

export const ZERO_COST_MANUAL_OPERATIONS = [
  {
    key: "MANUAL_EDIT",
    credits: 0,
    labelAr: "تعديل النصوص والتاريخ والمكان يدوياً",
    labelEn: "Manual edits to copy, date, time, or venue",
  },
  {
    key: "INVITATION_RESEND",
    credits: 0,
    labelAr: "إعادة إرسال الدعوة الجاهزة للضيوف",
    labelEn: "Resending already generated invitations",
  },
  {
    key: "FAILED_GENERATION_ROLLBACK",
    credits: 0,
    labelAr: "حماية تلقائية: لا يُخصم أي رصيد عند فشل التوليد تقنياً",
    labelEn: "Zero credits deducted on technical provider failure",
  },
] as const;

export const DEFAULT_AI_SERVICE_COSTS: Record<AIServiceKey, number> = {
  INVITATION_STATIC: 2,
  INVITATION_ANIMATED: 4,
  INVITATION_INTERACTIVE: 6,
  INVITATION_VIDEO_REEL: 12,
  AI_DESIGN_REGENERATE: 3,
  SMART_MATCHMAKING: 1,
  INVITATION_COPY: 1,
  REWRITE_COPY: 1,
  THEME_SUGGESTION: 1,
};

export const DEFAULT_PLAN_MONTHLY_CREDITS: Record<BusinessCirclePlanCode, number> = {
  CIRCLE_STARTER: 120,
  CIRCLE_GROWTH: 450,
  CIRCLE_ENTERPRISE: 2000,
};

export const DEFAULT_AI_TOPUP_PACKS: readonly AITopUpPack[] = [
  {
    id: "topup-boost-100",
    code: "TOPUP_STARTER_100",
    nameAr: "باقة شحن سريعة (100 نقطة)",
    nameEn: "Quick Boost (100 Credits)",
    credits: 100,
    priceSar: 199,
    priceMinor: 19900,
    badgeAr: "للإضافات السريعة",
    badgeEn: "Quick Refill",
    popular: false,
  },
  {
    id: "topup-scale-350",
    code: "TOPUP_GROWTH_350",
    nameAr: "باقة التوسع الإضافية (350 نقطة)",
    nameEn: "Growth Pack (350 Credits)",
    credits: 350,
    priceSar: 599,
    priceMinor: 59900,
    badgeAr: "الأكثر توفيراً (1.71 ر.س/نقطة)",
    badgeEn: "Best Value",
    popular: true,
  },
  {
    id: "topup-summit-1000",
    code: "TOPUP_SCALE_1000",
    nameAr: "باقة المؤتمرات الكبرى (1,000 نقطة)",
    nameEn: "Summit Scale (1,000 Credits)",
    credits: 1000,
    priceSar: 1499,
    priceMinor: 149900,
    badgeAr: "أقل سعر للنقطة (1.50 ر.س)",
    badgeEn: "Lowest Unit Cost",
    popular: false,
  },
];

export const DEFAULT_LOW_CREDIT_THRESHOLD_PCT = 20;

export function buildDefaultAiGovernanceConfig(): AIGovernanceConfig {
  return {
    serviceCosts: { ...DEFAULT_AI_SERVICE_COSTS },
    planMonthlyCredits: { ...DEFAULT_PLAN_MONTHLY_CREDITS },
    topUpPacks: DEFAULT_AI_TOPUP_PACKS.map((p) => ({ ...p })),
    lowCreditThresholdPct: DEFAULT_LOW_CREDIT_THRESHOLD_PCT,
  };
}

export const UpdateAiGovernanceSchema = z.object({
  serviceCosts: z
    .record(
      z.enum([
        "INVITATION_STATIC",
        "INVITATION_ANIMATED",
        "INVITATION_INTERACTIVE",
        "INVITATION_VIDEO_REEL",
        "AI_DESIGN_REGENERATE",
        "SMART_MATCHMAKING",
        "INVITATION_COPY",
        "REWRITE_COPY",
        "THEME_SUGGESTION",
      ]),
      z.number().int().min(0).max(500)
    )
    .optional(),
  planMonthlyCredits: z
    .record(
      z.enum(["CIRCLE_STARTER", "CIRCLE_GROWTH", "CIRCLE_ENTERPRISE"]),
      z.number().int().min(10).max(100000)
    )
    .optional(),
  topUpPacks: z
    .array(
      z.object({
        id: z.string().min(2),
        code: z.string().min(3),
        nameAr: z.string().min(2),
        nameEn: z.string().min(2),
        credits: z.number().int().min(10).max(100000),
        priceSar: z.number().positive().max(100000),
        priceMinor: z.number().int().positive().max(10000000).optional(),
        badgeAr: z.string().default("شحن إضافي"),
        badgeEn: z.string().default("Add-on"),
        popular: z.boolean().optional(),
      })
    )
    .min(1)
    .max(6)
    .optional(),
  lowCreditThresholdPct: z.number().int().min(5).max(50).optional(),
});

export interface LowCreditAlertState {
  level: "OK" | "LOW" | "DEPLETED";
  isLow: boolean;
  isDepleted: boolean;
  thresholdPct: number;
  thresholdCredits: number;
  remainingCredits: number;
  monthlyQuota: number;
  remainingPctOfQuota: number;
  messageAr: string;
  messageEn: string;
}

export function computeAiLowCreditAlert(params: {
  remainingCredits: number;
  monthlyQuota: number;
  thresholdPct?: number;
}): LowCreditAlertState {
  const monthlyQuota = Math.max(1, params.monthlyQuota);
  const remainingCredits = Math.max(0, params.remainingCredits);
  const thresholdPct =
    typeof params.thresholdPct === "number" && params.thresholdPct >= 5 && params.thresholdPct <= 50
      ? params.thresholdPct
      : DEFAULT_LOW_CREDIT_THRESHOLD_PCT;
  const thresholdCredits = Math.max(5, Math.round((monthlyQuota * thresholdPct) / 100));
  const remainingPctOfQuota = Math.min(100, Math.round((remainingCredits / monthlyQuota) * 100));

  if (remainingCredits <= 0) {
    return {
      level: "DEPLETED",
      isLow: true,
      isDepleted: true,
      thresholdPct,
      thresholdCredits,
      remainingCredits,
      monthlyQuota,
      remainingPctOfQuota: 0,
      messageAr: "نفد رصيد الذكاء الاصطناعي بالكامل — اشحن باقة إضافية فوراً أو انتظر التجديد الشهري.",
      messageEn: "AI credit balance is depleted — purchase a Top-Up pack to continue generating.",
    };
  }

  if (remainingCredits <= thresholdCredits) {
    return {
      level: "LOW",
      isLow: true,
      isDepleted: false,
      thresholdPct,
      thresholdCredits,
      remainingCredits,
      monthlyQuota,
      remainingPctOfQuota,
      messageAr: `تنبيه: اقترب رصيد الذكاء الاصطناعي من النفاد (المتبقي ${remainingCredits} من أصل ${monthlyQuota} نقطة شهرياً).`,
      messageEn: `Low AI credits warning: ${remainingCredits} of ${monthlyQuota} monthly credits remaining.`,
    };
  }

  return {
    level: "OK",
    isLow: false,
    isDepleted: false,
    thresholdPct,
    thresholdCredits,
    remainingCredits,
    monthlyQuota,
    remainingPctOfQuota,
    messageAr: `الرصيد نشط وسليم (${remainingCredits} نقطة متاحة).`,
    messageEn: `Credit wallet healthy (${remainingCredits} credits available).`,
  };
}

export interface PlanProfitabilityRow {
  planCode: BusinessCirclePlanCode;
  planNameEn: string;
  planNameAr: string;
  monthlyCredits: number;
  grossMonthlyPriceSar: number;
  grossAnnualPriceSar: number;
  effectiveMonthlyRevenuePreVatSar: number;
  actualGeminiMaxCostSar: number;
  worstCaseBlendedMaxCostSar: number;
  extremeCloudVideoMaxCostSar: number;
  actualGrossMarginPct: number;
  worstCaseMarginPct: number;
  extremeScenarioMarginPct: number;
  sustainableMarginOk: boolean;
}

/**
 * Audits maximum theoretical AI COGS at 100% monthly credit exhaustion vs net revenue
 * so Business Circle pricing never slips below healthy unit economics.
 */
export function computeBusinessCircleProfitabilityStudy(params?: {
  governance?: AIGovernanceConfig;
  vatRegistered?: boolean;
}): PlanProfitabilityRow[] {
  const gov = params?.governance ?? buildDefaultAiGovernanceConfig();
  const vatRegistered = Boolean(params?.vatRegistered);

  // Per-credit unit cost benchmarks (SAR/credit)
  // 1) Current Live Mix (Gemini 2.5 Flash copy + local canvas video + deterministic matchmaker): ~0.005 SAR/credit
  const ACTUAL_SAR_PER_CREDIT = 0.005;
  // 2) Blended Mix with bespoke Gemini Image calls (weighted maxReserveCeilingSar across 6 services ~0.085 SAR/credit)
  const BLENDED_SAR_PER_CREDIT = 0.085;
  // 3) Extreme Future Cloud-GPU Ceiling (if heavy external image/video API ~0.125 SAR/credit is enabled)
  const EXTREME_SAR_PER_CREDIT = 0.125;

  const specs: Array<{
    code: BusinessCirclePlanCode;
    nameEn: string;
    nameAr: string;
    monthlySar: number;
    annualSar: number;
  }> = [
    {
      code: "CIRCLE_STARTER",
      nameEn: "Circle Starter",
      nameAr: "باقة البداية المؤسسية",
      monthlySar: 799,
      annualSar: 7990,
    },
    {
      code: "CIRCLE_GROWTH",
      nameEn: "Circle Growth",
      nameAr: "باقة النمو المؤسسي",
      monthlySar: 1699,
      annualSar: 16990,
    },
    {
      code: "CIRCLE_ENTERPRISE",
      nameEn: "Circle Enterprise",
      nameAr: "باقة المؤسسات الكبرى (يبدأ من)",
      monthlySar: Number((34990 / 12).toFixed(2)),
      annualSar: 34990,
    },
  ];

  return specs.map((plan) => {
    const monthlyCredits = gov.planMonthlyCredits[plan.code] ?? DEFAULT_PLAN_MONTHLY_CREDITS[plan.code];
    // Evaluate margin conservatively against Annual effective monthly net revenue (discounted 17% & pre-VAT)
    const effectiveGrossMonthly = Number((plan.annualSar / 12).toFixed(2));
    const breakdown = computeInclusiveVatBreakdown({
      grossMinor: Math.round(effectiveGrossMonthly * 100),
      vatRegistered,
      vatRatePercent: 15,
    });
    const netMonthlyRev = breakdown.subtotalSar;

    const actualCost = Number((monthlyCredits * ACTUAL_SAR_PER_CREDIT).toFixed(2));
    const blendedCost = Number((monthlyCredits * BLENDED_SAR_PER_CREDIT).toFixed(2));
    const extremeCost = Number((monthlyCredits * EXTREME_SAR_PER_CREDIT).toFixed(2));

    const pct = (cost: number) =>
      netMonthlyRev > 0
        ? Number((((netMonthlyRev - cost) / netMonthlyRev) * 100).toFixed(2))
        : 0;

    return {
      planCode: plan.code,
      planNameEn: plan.nameEn,
      planNameAr: plan.nameAr,
      monthlyCredits,
      grossMonthlyPriceSar: plan.monthlySar,
      grossAnnualPriceSar: plan.annualSar,
      effectiveMonthlyRevenuePreVatSar: netMonthlyRev,
      actualGeminiMaxCostSar: actualCost,
      worstCaseBlendedMaxCostSar: blendedCost,
      extremeCloudVideoMaxCostSar: extremeCost,
      actualGrossMarginPct: pct(actualCost),
      worstCaseMarginPct: pct(blendedCost),
      extremeScenarioMarginPct: pct(extremeCost),
      sustainableMarginOk: pct(extremeCost) >= 75 && extremeCost < netMonthlyRev,
    };
  });
}
