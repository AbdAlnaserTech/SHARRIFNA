import { z } from "zod";

// ============================================================================
// INVAILIX Business Circle — B2B Corporate Subscriptions, AI Brand Kit,
// VIP Corporate Events & Smart Executive Networking
// ============================================================================

export const BillingCycleSchema = z.enum(["MONTHLY", "ANNUAL"]);
export type BillingCycle = z.infer<typeof BillingCycleSchema>;

export const BusinessCirclePlanCodeSchema = z.enum([
  "CIRCLE_STARTER",
  "CIRCLE_GROWTH",
  "CIRCLE_ENTERPRISE",
]);
export type BusinessCirclePlanCode = z.infer<typeof BusinessCirclePlanCodeSchema>;

export const BusinessCirclePlanEntitlementsSchema = z.object({
  maxEvents: z.number().int().positive(),
  maxVipSeats: z.number().int().positive(),
  aiCreditsMonthly: z.number().int().nonnegative(),
  maxNetworkingCards: z.number().int().positive(),
  autoBrandKit: z.boolean(),
  smartMatchmaker: z.boolean(),
});
export type BusinessCirclePlanEntitlements = z.infer<
  typeof BusinessCirclePlanEntitlementsSchema
>;

export const TAX_SETTING_KEYS = {
  VAT_REGISTERED: "VAT_REGISTERED",
  VAT_RATE_PERCENT: "VAT_RATE_PERCENT",
  COMPANY_TAX_NUMBER: "COMPANY_TAX_NUMBER",
} as const;

export const DEFAULT_VAT_RATE_PERCENT = 15;

export interface TaxRegistrationProfile {
  vatRegistered: boolean;
  vatRatePercent: number;
  taxNumber: string | null;
  vatIncludedNoticeAr: string;
  vatIncludedNoticeEn: string;
}

export interface InvoiceTaxBreakdown {
  vatRegistered: boolean;
  vatRatePercent: number;
  subtotalMinor: number;
  vatMinor: number;
  totalMinor: number;
  subtotalSar: number;
  vatSar: number;
  totalSar: number;
}

export function buildDefaultTaxProfile(overrides?: {
  vatRegistered?: boolean;
  vatRatePercent?: number;
  taxNumber?: string | null;
}): TaxRegistrationProfile {
  const vatRegistered = Boolean(overrides?.vatRegistered);
  const vatRatePercent =
    typeof overrides?.vatRatePercent === "number" && Number.isFinite(overrides.vatRatePercent)
      ? overrides.vatRatePercent
      : DEFAULT_VAT_RATE_PERCENT;
  return {
    vatRegistered,
    vatRatePercent,
    taxNumber: overrides?.taxNumber?.trim() ? overrides.taxNumber.trim() : null,
    vatIncludedNoticeAr: "الأسعار شاملة ضريبة القيمة المضافة",
    vatIncludedNoticeEn: "Prices include 15% VAT",
  };
}

/**
 * Extracts Pre-Tax (Subtotal), VAT (15%), and Total (Gross) from an inclusive price
 * once official VAT registration is active; returns 0% VAT before registration.
 */
export function computeInclusiveVatBreakdown(params: {
  grossMinor: number;
  vatRegistered: boolean;
  vatRatePercent?: number;
}): InvoiceTaxBreakdown {
  const totalMinor = Math.max(0, Math.round(params.grossMinor));
  const configuredRate =
    typeof params.vatRatePercent === "number" && Number.isFinite(params.vatRatePercent) && params.vatRatePercent >= 0
      ? params.vatRatePercent
      : DEFAULT_VAT_RATE_PERCENT;

  if (!params.vatRegistered || configuredRate === 0) {
    return {
      vatRegistered: false,
      vatRatePercent: 0,
      subtotalMinor: totalMinor,
      vatMinor: 0,
      totalMinor,
      subtotalSar: Number((totalMinor / 100).toFixed(2)),
      vatSar: 0,
      totalSar: Number((totalMinor / 100).toFixed(2)),
    };
  }

  const subtotalMinor = Math.round(totalMinor / (1 + configuredRate / 100));
  const vatMinor = totalMinor - subtotalMinor;

  return {
    vatRegistered: true,
    vatRatePercent: configuredRate,
    subtotalMinor,
    vatMinor,
    totalMinor,
    subtotalSar: Number((subtotalMinor / 100).toFixed(2)),
    vatSar: Number((vatMinor / 100).toFixed(2)),
    totalSar: Number((totalMinor / 100).toFixed(2)),
  };
}

export interface BusinessCirclePlan {
  code: BusinessCirclePlanCode;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  badgeAr: string;
  badgeEn: string;
  pricingMode: "FIXED" | "CUSTOM_QUOTE";
  annualSavingsPercent: number;
  annualStartingFrom?: boolean;
  monthlyPriceSar: number;
  annualPriceSar: number;
  monthlyPriceMinor: number;
  annualPriceMinor: number;
  currency: "SAR";
  highlighted?: boolean;
  entitlements: BusinessCirclePlanEntitlements;
  featuresAr: string[];
  featuresEn: string[];
}

export const BUSINESS_CIRCLE_PLANS: readonly BusinessCirclePlan[] = [
  {
    code: "CIRCLE_STARTER",
    nameAr: "باقة البداية المؤسسية",
    nameEn: "Circle Starter",
    descriptionAr:
      "مثالية للشركات الناشئة والجهات التي تنظم فعاليات تنفيذية ربع سنوية بهوية موحدة.",
    descriptionEn:
      "Tailored for growing teams hosting quarterly executive briefings with unified brand identity.",
    badgeAr: "للشركات الصاعدة",
    badgeEn: "Starter",
    pricingMode: "FIXED",
    annualSavingsPercent: 17,
    annualStartingFrom: false,
    monthlyPriceSar: 799,
    annualPriceSar: 7990,
    monthlyPriceMinor: 79900,
    annualPriceMinor: 799000,
    currency: "SAR",
    highlighted: false,
    entitlements: {
      maxEvents: 5,
      maxVipSeats: 300,
      aiCreditsMonthly: 120,
      maxNetworkingCards: 25,
      autoBrandKit: true,
      smartMatchmaker: false,
    },
    featuresAr: [
      "حتى ٥ فعاليات تنفيذية ومؤتمرات سنوياً",
      "حتى ٣٠٠ مقعد VIP وبوابات QR ذكية",
      "١٢٠ رصيد ذكاء اصطناعي شهرياً",
      "٢٥ بطاقة تعارف رقمية للقيادات",
      "هوية بصرية تلقائية للشعار والألوان",
    ],
    featuresEn: [
      "Up to 5 corporate events & summits per year",
      "Up to 300 VIP seats with QR gate admission",
      "120 monthly AI Concierge & Copywriter credits",
      "25 digital executive networking cards",
      "Automated Brand Kit logo & palette sync",
    ],
  },
  {
    code: "CIRCLE_GROWTH",
    nameAr: "باقة النمو المؤسسي",
    nameEn: "Circle Growth",
    descriptionAr:
      "مصممة للجهات والشركات المتوسطة لتشغيل المؤتمرات والمنتديات والتعارف المهني الذكي.",
    descriptionEn:
      "Engineered for mid-market enterprises running multi-gate summits and AI executive matchmaking.",
    badgeAr: "الأكثر اختياراً",
    badgeEn: "Most Popular",
    pricingMode: "FIXED",
    annualSavingsPercent: 17,
    annualStartingFrom: false,
    monthlyPriceSar: 1699,
    annualPriceSar: 16990,
    monthlyPriceMinor: 169900,
    annualPriceMinor: 1699000,
    currency: "SAR",
    highlighted: true,
    entitlements: {
      maxEvents: 20,
      maxVipSeats: 1500,
      aiCreditsMonthly: 450,
      maxNetworkingCards: 150,
      autoBrandKit: true,
      smartMatchmaker: true,
    },
    featuresAr: [
      "حتى ٢٠ فعالية رسمية وقمة تنفيذية",
      "حتى ١٬٥٠٠ مقعد VIP مع توزيع طاولات ذكي",
      "٤٥٠ رصيد ذكاء اصطناعي شهرياً",
      "١٥٠ بطاقة تعارف مع محرك المطابقة الذكي",
      "هوية AI Brand Kit متكاملة للاستوديو",
    ],
    featuresEn: [
      "Up to 20 formal events & executive summits",
      "Up to 1,500 VIP seats with smart table orchestration",
      "450 monthly AI credits across Studio & Concierge",
      "150 digital networking cards + Smart Matchmaker",
      "Full AI Brand Kit sync across all invitations",
    ],
  },
  {
    code: "CIRCLE_ENTERPRISE",
    nameAr: "باقة المؤسسات الكبرى",
    nameEn: "Circle Enterprise",
    descriptionAr:
      "منظومة متكاملة للجهات الحكومية والشركات القابضة والقمم الدولية — الاشتراك حسب الاتفاق والسنوي يبدأ من ٣٤٬٩٩٠ ريال.",
    descriptionEn:
      "Full-scale hospitality & accreditation suite for ministries, holdings, and international summits — custom agreement starting from 34,990 SAR/year.",
    badgeAr: "حلول سيادية وكبرى",
    badgeEn: "Enterprise",
    pricingMode: "CUSTOM_QUOTE",
    annualSavingsPercent: 0,
    annualStartingFrom: true,
    monthlyPriceSar: 0,
    annualPriceSar: 34990,
    monthlyPriceMinor: 0,
    annualPriceMinor: 3499000,
    currency: "SAR",
    highlighted: false,
    entitlements: {
      maxEvents: 100,
      maxVipSeats: 10000,
      aiCreditsMonthly: 2000,
      maxNetworkingCards: 1000,
      autoBrandKit: true,
      smartMatchmaker: true,
    },
    featuresAr: [
      "حتى ١٠٠ فعالية ومؤتمر دولي سنوياً",
      "حتى ١٠٬٠٠٠ مقعد VIP وبوابات دخول متعددة",
      "٢٬٠٠٠ رصيد ذكاء اصطناعي شهرياً",
      "١٬٠٠٠ بطاقة تعارف تنفيذية مع مطابقة AI",
      "اتفاقية مخصصة وسجل تدقيق ودعم أولوية SLA",
    ],
    featuresEn: [
      "Up to 100 global summits & institutional events",
      "Up to 10,000 VIP seats with multi-gate QR",
      "2,000 monthly AI credits with priority routing",
      "1,000 executive networking cards + AI Matchmaker",
      "Custom institutional agreement & dedicated SLA",
    ],
  },
] as const;

export function getBusinessCirclePlan(
  code: BusinessCirclePlanCode | string
): BusinessCirclePlan {
  return (
    BUSINESS_CIRCLE_PLANS.find((p) => p.code === code) ??
    BUSINESS_CIRCLE_PLANS[1]!
  );
}

export function getBusinessCirclePlanPriceSar(
  code: BusinessCirclePlanCode,
  billingCycle: BillingCycle
): number {
  const plan = getBusinessCirclePlan(code);
  return billingCycle === "ANNUAL" ? plan.annualPriceSar : plan.monthlyPriceSar;
}

// ============================================================================
// AI Brand Kit Schema & Neutral Executive Defaults
// ============================================================================

const hexColorRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;

const safeLogoUrlSchema = z
  .string()
  .trim()
  .max(300000)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("data:image/"),
    { message: "Logo URL must be a relative path, http(s) URL, or image data URL" }
  );

export const BusinessCircleBrandKitSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  logoUrl: safeLogoUrlSchema,
  primaryColor: z.string().trim().regex(hexColorRegex, "Invalid hex color"),
  secondaryColor: z.string().trim().regex(hexColorRegex, "Invalid hex color"),
  accentColor: z.string().trim().regex(hexColorRegex, "Invalid hex color"),
  typography: z.string().trim().min(2).max(80),
  taglineAr: z.string().trim().min(2).max(200),
  taglineEn: z.string().trim().min(2).max(200),
});

export type BusinessCircleBrandKit = z.infer<typeof BusinessCircleBrandKitSchema>;

// Crisp inline SVG crest (never 404s, zero external dependencies, SSR-safe)
const DEFAULT_ALMADAR_LOGO_DATA_URL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
      '<rect width="64" height="64" rx="16" fill="#141A24"/>' +
      '<rect x="2" y="2" width="60" height="60" rx="14" stroke="#BC9368" stroke-width="2"/>' +
      '<circle cx="32" cy="32" r="16" stroke="#E5C794" stroke-width="2"/>' +
      '<path d="M32 18L42 32L32 46L22 32Z" stroke="#BC9368" stroke-width="2" fill="#BC9368" fill-opacity="0.18"/>' +
      "</svg>"
  );

export const DEFAULT_BUSINESS_CIRCLE_BRAND_KIT: BusinessCircleBrandKit = {
  organizationName: "مجموعة المدار للتقنية",
  logoUrl: DEFAULT_ALMADAR_LOGO_DATA_URL,
  primaryColor: "#BC9368",
  secondaryColor: "#141A24",
  accentColor: "#E5C794",
  typography: "IBM Plex Sans Arabic",
  taglineAr: "نصنع تجارب الضيافة التنفيذية والقمم القيادية بمعايير عالمية",
  taglineEn: "Crafting Executive Summits & VIP Hospitality with Global Precision",
};

// ============================================================================
// VIP Corporate Events Schema & Showcase Seed
// ============================================================================

export const VipEventCategorySchema = z.enum([
  "CONFERENCE",
  "EXECUTIVE_SUMMIT",
  "GALA_DINNER",
  "CORPORATE",
  "EXHIBITION",
  "PRODUCT_LAUNCH",
]);
export type VipEventCategory = z.infer<typeof VipEventCategorySchema>;

export const VipEventStatusSchema = z.enum([
  "ACTIVE",
  "UPCOMING",
  "DRAFT",
  "COMPLETED",
]);
export type VipEventStatus = z.infer<typeof VipEventStatusSchema>;

export interface BusinessCircleVipEvent {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  eventType: VipEventCategory;
  categoryLabelAr: string;
  categoryLabelEn: string;
  venueName: string;
  venueNameEn: string;
  eventDate: string;
  status: VipEventStatus;
  vipSeatsTotal: number;
  vipSeatsConfirmed: number;
  vipTablesCount: number;
  qrGatesCount: number;
  qrAdmissionsVerified: number;
  multiGateQrEnabled: boolean;
  studioUrl: string;
  realEventId?: string;
  seatingUrl?: string;
  guestsUrl?: string;
  checkinUrl?: string;
  publicUrl?: string;
}

export const CreateVipEventInputSchema = z.object({
  titleAr: z.string().trim().min(2).max(160),
  titleEn: z.string().trim().min(2).max(160).optional(),
  eventType: VipEventCategorySchema.default("CONFERENCE"),
  venueName: z.string().trim().min(2).max(160),
  venueNameEn: z.string().trim().max(160).optional(),
  eventDate: z.string().trim().min(4).max(60),
  vipSeatsTotal: z.coerce.number().int().min(10).max(50000).default(180),
  vipTablesCount: z.coerce.number().int().min(1).max(2000).default(18),
  qrGatesCount: z.coerce.number().int().min(1).max(50).default(3),
  multiGateQrEnabled: z.boolean().default(true),
});
export type CreateVipEventInput = z.infer<typeof CreateVipEventInputSchema>;

const CATEGORY_LABELS: Record<
  VipEventCategory,
  { ar: string; en: string; studioEventType: string }
> = {
  CONFERENCE: {
    ar: "مؤتمر دولي",
    en: "Conference",
    studioEventType: "CONFERENCE",
  },
  EXECUTIVE_SUMMIT: {
    ar: "قمة تنفيذية",
    en: "Executive Summit",
    studioEventType: "CONFERENCE",
  },
  GALA_DINNER: {
    ar: "عشاء رسمي VIP",
    en: "VIP Gala Dinner",
    studioEventType: "CORPORATE",
  },
  CORPORATE: {
    ar: "فعالية مؤسسية",
    en: "Corporate Event",
    studioEventType: "CORPORATE",
  },
  EXHIBITION: {
    ar: "معرض أعمال",
    en: "Exhibition",
    studioEventType: "EXHIBITION",
  },
  PRODUCT_LAUNCH: {
    ar: "إطلاق منتج",
    en: "Product Launch",
    studioEventType: "PRODUCT_LAUNCH",
  },
};

export const DEFAULT_BUSINESS_CIRCLE_VIP_EVENTS: BusinessCircleVipEvent[] = [
  {
    id: "bc-evt-summit-2027",
    slug: "almadar-ai-cloud-conference-2027",
    titleAr: "مؤتمر المدار للذكاء الاصطناعي والحوسبة السحابية",
    titleEn: "Al-Madar AI & Cloud Architecture Conference",
    eventType: "CONFERENCE",
    categoryLabelAr: "مؤتمر دولي",
    categoryLabelEn: "Conference",
    venueName: "مركز الرياض الدولي للمؤتمرات والمعارض",
    venueNameEn: "Riyadh International Convention & Exhibition Center",
    eventDate: "2027-02-18",
    status: "ACTIVE",
    vipSeatsTotal: 420,
    vipSeatsConfirmed: 368,
    vipTablesCount: 42,
    qrGatesCount: 4,
    qrAdmissionsVerified: 341,
    multiGateQrEnabled: true,
    studioUrl: "/events/new?eventType=CONFERENCE&world=conferences",
  },
  {
    id: "bc-evt-exec-forum",
    slug: "gulf-executive-leadership-summit",
    titleAr: "قمة القيادات التنفيذية والتحول الرقمي",
    titleEn: "Executive Leadership & Digital Transformation Summit",
    eventType: "EXECUTIVE_SUMMIT",
    categoryLabelAr: "قمة تنفيذية",
    categoryLabelEn: "Executive Summit",
    venueName: "فندق فيرمونت — قاعة القمة التنفيذية بالرياض",
    venueNameEn: "Fairmont Riyadh Executive Summit Hall",
    eventDate: "2027-03-11",
    status: "UPCOMING",
    vipSeatsTotal: 180,
    vipSeatsConfirmed: 152,
    vipTablesCount: 18,
    qrGatesCount: 3,
    qrAdmissionsVerified: 0,
    multiGateQrEnabled: true,
    studioUrl: "/events/new?eventType=CONFERENCE&world=conferences",
  },
  {
    id: "bc-evt-gala-dinner",
    slug: "strategic-partners-vip-gala-dinner",
    titleAr: "حفل العشاء السنوي لتكريم الشركاء الاستراتيجيين",
    titleEn: "Annual Strategic Partners VIP Gala Dinner",
    eventType: "GALA_DINNER",
    categoryLabelAr: "عشاء رسمي VIP",
    categoryLabelEn: "VIP Gala Dinner",
    venueName: "حي السفارات — قاعة النخيل للضيافة",
    venueNameEn: "Diplomatic Quarter — Al-Nakheel Hospitality Hall",
    eventDate: "2027-04-04",
    status: "UPCOMING",
    vipSeatsTotal: 140,
    vipSeatsConfirmed: 118,
    vipTablesCount: 14,
    qrGatesCount: 2,
    qrAdmissionsVerified: 0,
    multiGateQrEnabled: true,
    studioUrl: "/events/new?eventType=CORPORATE&world=conferences",
  },
];

export function buildVipEventFromInput(
  input: CreateVipEventInput,
  indexSuffix = Date.now()
): BusinessCircleVipEvent {
  const categoryMeta = CATEGORY_LABELS[input.eventType] ?? CATEGORY_LABELS.CONFERENCE;
  const slugBase = (input.titleEn || input.titleAr)
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return {
    id: `bc-evt-${indexSuffix}`,
    slug: `${slugBase || "vip-event"}-${indexSuffix}`,
    titleAr: input.titleAr,
    titleEn: input.titleEn || input.titleAr,
    eventType: input.eventType,
    categoryLabelAr: categoryMeta.ar,
    categoryLabelEn: categoryMeta.en,
    venueName: input.venueName,
    venueNameEn: input.venueNameEn || input.venueName,
    eventDate: input.eventDate,
    status: "UPCOMING",
    vipSeatsTotal: input.vipSeatsTotal,
    vipSeatsConfirmed: Math.min(input.vipSeatsTotal, Math.round(input.vipSeatsTotal * 0.35)),
    vipTablesCount: input.vipTablesCount,
    qrGatesCount: input.qrGatesCount,
    qrAdmissionsVerified: 0,
    multiGateQrEnabled: input.multiGateQrEnabled,
    studioUrl: `/events/new?eventType=${categoryMeta.studioEventType}&world=conferences`,
  };
}

// ============================================================================
// Digital Executive Networking Cards & Smart Matchmaker
// ============================================================================

export interface NetworkingCardProfile {
  id: string;
  fullName: string;
  jobTitle: string;
  companyName: string;
  email: string;
  phone: string;
  interests: string[];
  cardTheme: string;
  qrPayload: string;
  verifiedExecutive: boolean;
  createdAt: string;
}

export const CreateNetworkingCardInputSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  jobTitle: z.string().trim().min(2, "Job title is required").max(100),
  companyName: z.string().trim().min(2, "Company name is required").max(120),
  email: z.string().trim().email("Valid business email is required").max(160),
  phone: z.string().trim().min(7, "Phone number is required").max(32),
  interests: z
    .union([
      z.array(z.string().trim().min(1).max(60)).min(1).max(12),
      z.string().trim().min(1),
    ])
    .transform((val) =>
      Array.isArray(val)
        ? val.map((item) => item.trim()).filter(Boolean)
        : val
            .split(/[,،]/)
            .map((item) => item.trim())
            .filter(Boolean)
    )
    .refine((arr) => arr.length >= 1, {
      message: "At least one professional interest is required",
    }),
  cardTheme: z.string().trim().min(2).max(50).default("OBSIDIAN_GOLD"),
});
export type CreateNetworkingCardInput = z.infer<
  typeof CreateNetworkingCardInputSchema
>;

export interface NetworkingMatchResult {
  cardId: string;
  peerCardId: string;
  peerProfile: NetworkingCardProfile;
  matchScore: number;
  sharedInterests: string[];
  complementaryRoles: boolean;
  reasonAr: string;
  reasonEn: string;
}

export function buildNetworkingQrPayload(
  cardId: string,
  companyName: string
): string {
  // Deterministic verification digest (no Math.random so SSR/tests stay deterministic)
  const input = `${cardId}:${companyName}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `INVAILIX-B2B-CARD:${cardId}:${hex}`;
}

export const DEFAULT_NETWORKING_CARDS: NetworkingCardProfile[] = [
  {
    id: "card-tariq-alfahad",
    fullName: "طارق الفهد",
    jobTitle: "الرئيس التنفيذي للاستراتيجية",
    companyName: "مجموعة المدار للتقنية",
    email: "tariq.alfahad@almadar-tech.sa",
    phone: "+966501122334",
    interests: [
      "الذكاء الاصطناعي",
      "التقنية المالية",
      "القمم التنفيذية",
      "البنية السحابية",
    ],
    cardTheme: "OBSIDIAN_GOLD",
    qrPayload: buildNetworkingQrPayload(
      "card-tariq-alfahad",
      "مجموعة المدار للتقنية"
    ),
    verifiedExecutive: true,
    createdAt: "2027-01-10T09:00:00.000Z",
  },
  {
    id: "card-sara-almansour",
    fullName: "سارة المنصور",
    jobTitle: "نائبة الرئيس للشراكات المؤسسية",
    companyName: "شركة روافد للاستثمار",
    email: "sara.almansour@rawafid-invest.sa",
    phone: "+966504455667",
    interests: [
      "التقنية المالية",
      "رأس المال الجريء",
      "القمم التنفيذية",
      "الاستدامة ESG",
    ],
    cardTheme: "ROYAL_BRONZE",
    qrPayload: buildNetworkingQrPayload(
      "card-sara-almansour",
      "شركة روافد للاستثمار"
    ),
    verifiedExecutive: true,
    createdAt: "2027-01-11T10:15:00.000Z",
  },
  {
    id: "card-faisal-alotaibi",
    fullName: "فيصل العتيبي",
    jobTitle: "مدير عام التحول الرقمي",
    companyName: "بوابة الرياض الرقمية",
    email: "faisal.alotaibi@riyadh-digital.sa",
    phone: "+966507788990",
    interests: [
      "الذكاء الاصطناعي",
      "البنية السحابية",
      "المدن الذكية",
      "الأمن السيبراني",
    ],
    cardTheme: "PEARL_EXECUTIVE",
    qrPayload: buildNetworkingQrPayload(
      "card-faisal-alotaibi",
      "بوابة الرياض الرقمية"
    ),
    verifiedExecutive: true,
    createdAt: "2027-01-12T11:30:00.000Z",
  },
  {
    id: "card-noura-aldossary",
    fullName: "نورة الدوسري",
    jobTitle: "رئيسة الابتكار وتجربة الضيوف",
    companyName: "استوديو أفق للضيافة المؤسسية",
    email: "noura.aldossary@ofoq-hospitality.sa",
    phone: "+966509988776",
    interests: [
      "الضيافة الفاخرة",
      "القمم التنفيذية",
      "الذكاء الاصطناعي",
      "هندسة العلامات",
    ],
    cardTheme: "EMERALD_BOARD",
    qrPayload: buildNetworkingQrPayload(
      "card-noura-aldossary",
      "استوديو أفق للضيافة المؤسسية"
    ),
    verifiedExecutive: true,
    createdAt: "2027-01-13T14:00:00.000Z",
  },
  {
    id: "card-khaled-alharbi",
    fullName: "خالد الحربي",
    jobTitle: "شريك مؤسس ومدير الاستثمار",
    companyName: "صندوق آفاق النمو",
    email: "khaled.alharbi@afaq-growth.sa",
    phone: "+966502233445",
    interests: [
      "رأس المال الجريء",
      "التقنية المالية",
      "المدن الذكية",
      "هندسة العلامات",
    ],
    cardTheme: "OBSIDIAN_GOLD",
    qrPayload: buildNetworkingQrPayload(
      "card-khaled-alharbi",
      "صندوق آفاق النمو"
    ),
    verifiedExecutive: true,
    createdAt: "2027-01-14T16:20:00.000Z",
  },
];

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, " ");
}

function classifyExecutiveTrack(jobTitle: string): string {
  const lower = jobTitle.toLowerCase();
  if (
    lower.includes("استثمار") ||
    lower.includes("invest") ||
    lower.includes("شريك") ||
    lower.includes("partner") ||
    lower.includes("شراكات") ||
    lower.includes("venture")
  ) {
    return "CAPITAL_PARTNERSHIPS";
  }
  if (
    lower.includes("تقني") ||
    lower.includes("رقمي") ||
    lower.includes("cto") ||
    lower.includes("digital") ||
    lower.includes("tech") ||
    lower.includes("ai")
  ) {
    return "TECHNOLOGY_DIGITAL";
  }
  if (
    lower.includes("ابتكار") ||
    lower.includes("تجربة") ||
    lower.includes("ضيافة") ||
    lower.includes("علام") ||
    lower.includes("brand") ||
    lower.includes("hospitality")
  ) {
    return "BRAND_EXPERIENCE";
  }
  return "STRATEGY_EXECUTIVE";
}

export function computeNetworkingMatches(
  cards: readonly NetworkingCardProfile[],
  activeCardId?: string
): NetworkingMatchResult[] {
  if (!cards || cards.length < 2) return [];

  const activeCard =
    (activeCardId ? cards.find((c) => c.id === activeCardId) : undefined) ??
    cards[0]!;

  const activeTags = activeCard.interests.map((interest) => ({
    raw: interest,
    norm: normalizeTag(interest),
  }));
  const activeTrack = classifyExecutiveTrack(activeCard.jobTitle);

  const results: NetworkingMatchResult[] = [];

  for (const peer of cards) {
    if (peer.id === activeCard.id) continue;

    const peerNormSet = new Set(peer.interests.map(normalizeTag));
    const sharedInterests: string[] = [];

    for (const tag of activeTags) {
      if (peerNormSet.has(tag.norm)) {
        sharedInterests.push(tag.raw);
      } else {
        // Check token overlap for cross-phrased tags (e.g. "AI" vs "AI Strategy")
        const activeTokens = tag.norm.split(" ").filter((w) => w.length >= 2);
        const hasPartial = peer.interests.some((pRaw) => {
          const pNorm = normalizeTag(pRaw);
          return activeTokens.some((tok) => pNorm.includes(tok));
        });
        if (hasPartial) {
          sharedInterests.push(tag.raw);
        }
      }
    }

    const peerTrack = classifyExecutiveTrack(peer.jobTitle);
    const differentCompany =
      normalizeTag(peer.companyName) !== normalizeTag(activeCard.companyName);
    const complementaryRoles = activeTrack !== peerTrack && differentCompany;

    const maxTags = Math.max(activeCard.interests.length, peer.interests.length, 1);
    const interestRatio = sharedInterests.length / maxTags;
    const interestScore = Math.round(interestRatio * 46);
    const roleBonus = complementaryRoles ? 16 : differentCompany ? 8 : 2;
    const verifiedBonus = peer.verifiedExecutive ? 4 : 0;

    const rawScore = 34 + interestScore + roleBonus + verifiedBonus;
    const matchScore = Math.max(38, Math.min(98, rawScore));

    const sharedSummaryAr =
      sharedInterests.length > 0
        ? `تقاطع مباشر في: ${sharedInterests.slice(0, 3).join("، ")}`
        : "تقارب في القيادة التنفيذية وتطوير الأعمال";
    const sharedSummaryEn =
      sharedInterests.length > 0
        ? `Shared focus on ${sharedInterests.slice(0, 3).join(", ")}`
        : "Aligned executive leadership & growth mandate";

    const roleNoteAr = complementaryRoles
      ? `مع تكامل الأدوار بين (${activeCard.jobTitle}) و(${peer.jobTitle})`
      : `ضمن شبكة القيادات في ${peer.companyName}`;
    const roleNoteEn = complementaryRoles
      ? `with complementary roles (${activeCard.jobTitle} ↔ ${peer.jobTitle})`
      : `across ${peer.companyName}`;

    results.push({
      cardId: activeCard.id,
      peerCardId: peer.id,
      peerProfile: peer,
      matchScore,
      sharedInterests,
      complementaryRoles,
      reasonAr: `${sharedSummaryAr} — ${roleNoteAr}.`,
      reasonEn: `${sharedSummaryEn} — ${roleNoteEn}.`,
    });
  }

  return results.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    if (b.sharedInterests.length !== a.sharedInterests.length) {
      return b.sharedInterests.length - a.sharedInterests.length;
    }
    return a.peerCardId.localeCompare(b.peerCardId);
  });
}

// ============================================================================
// Dashboard Aggregate State & PATCH Action Schemas
// ============================================================================

export interface BusinessCircleSubscription {
  id: string;
  planCode: BusinessCirclePlanCode;
  billingCycle: BillingCycle;
  status: "ACTIVE" | "TRIALING" | "PAST_DUE";
  priceSar: number;
  renewsAt: string;
}

export interface BusinessCircleUsage {
  eventsUsed: number;
  eventsLimit: number;
  vipSeatsUsed: number;
  vipSeatsLimit: number;
  aiCreditsBalance: number;
  aiCreditsMonthlyQuota?: number;
  aiCreditsConsumed?: number;
  aiCreditsTopUpAdded?: number;
  nextMonthlyRenewalAt?: string;
  networkingCardsCount: number;
  networkingCardsLimit: number;
}

export interface BusinessCircleDashboardData {
  organizationName: string;
  planTier: BusinessCirclePlanCode;
  billingCycle: BillingCycle;
  subscription: BusinessCircleSubscription;
  usage: BusinessCircleUsage;
  brandKit: BusinessCircleBrandKit;
  vipEvents: BusinessCircleVipEvent[];
  plans: readonly BusinessCirclePlan[];
  networkingCards: NetworkingCardProfile[];
  taxProfile?: TaxRegistrationProfile;
  aiGovernance?: {
    serviceCosts: Record<string, number>;
    planMonthlyCredits: Record<BusinessCirclePlanCode, number>;
    topUpPacks: Array<{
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
    }>;
    lowCreditThresholdPct: number;
  };
}

export const BusinessCirclePatchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("UPDATE_BRAND_KIT"),
    brandKit: BusinessCircleBrandKitSchema.partial().refine(
      (obj) => Object.keys(obj).length > 0,
      { message: "At least one brandKit field must be provided" }
    ),
  }),
  z.object({
    action: z.literal("SWITCH_SUBSCRIPTION"),
    planCode: BusinessCirclePlanCodeSchema,
    billingCycle: BillingCycleSchema.default("MONTHLY"),
  }),
  z.object({
    action: z.literal("CREATE_VIP_EVENT"),
    vipEvent: CreateVipEventInputSchema,
  }),
]);
export type BusinessCirclePatchInput = z.infer<typeof BusinessCirclePatchSchema>;

export function computeBusinessCircleUsage(params: {
  planCode: BusinessCirclePlanCode;
  vipEvents: readonly BusinessCircleVipEvent[];
  networkingCards: readonly NetworkingCardProfile[];
  aiCreditsBalance?: number;
  aiCreditsMonthlyQuota?: number;
  aiCreditsConsumed?: number;
  aiCreditsTopUpAdded?: number;
  nextMonthlyRenewalAt?: string;
}): BusinessCircleUsage {
  const plan = getBusinessCirclePlan(params.planCode);
  const vipSeatsUsed = params.vipEvents.reduce(
    (sum, evt) => sum + evt.vipSeatsConfirmed,
    0
  );
  const monthlyQuota =
    typeof params.aiCreditsMonthlyQuota === "number"
      ? params.aiCreditsMonthlyQuota
      : plan.entitlements.aiCreditsMonthly;
  const aiCreditsBalance =
    typeof params.aiCreditsBalance === "number"
      ? params.aiCreditsBalance
      : monthlyQuota;
  return {
    eventsUsed: params.vipEvents.length,
    eventsLimit: plan.entitlements.maxEvents,
    vipSeatsUsed,
    vipSeatsLimit: plan.entitlements.maxVipSeats,
    aiCreditsBalance,
    aiCreditsMonthlyQuota: monthlyQuota,
    aiCreditsConsumed:
      typeof params.aiCreditsConsumed === "number"
        ? params.aiCreditsConsumed
        : Math.max(0, monthlyQuota - aiCreditsBalance),
    aiCreditsTopUpAdded: params.aiCreditsTopUpAdded ?? 0,
    nextMonthlyRenewalAt: params.nextMonthlyRenewalAt ?? "2027-02-01T00:00:00.000Z",
    networkingCardsCount: params.networkingCards.length,
    networkingCardsLimit: plan.entitlements.maxNetworkingCards,
  };
}

export function buildInitialBusinessCircleState(): BusinessCircleDashboardData {
  const defaultPlanCode: BusinessCirclePlanCode = "CIRCLE_GROWTH";
  const defaultCycle: BillingCycle = "MONTHLY";
  const plan = getBusinessCirclePlan(defaultPlanCode);
  const vipEvents = DEFAULT_BUSINESS_CIRCLE_VIP_EVENTS.map((e) => ({ ...e }));
  const networkingCards = DEFAULT_NETWORKING_CARDS.map((c) => ({
    ...c,
    interests: [...c.interests],
  }));

  return {
    organizationName: DEFAULT_BUSINESS_CIRCLE_BRAND_KIT.organizationName,
    planTier: defaultPlanCode,
    billingCycle: defaultCycle,
    subscription: {
      id: "sub-circle-demo-01",
      planCode: defaultPlanCode,
      billingCycle: defaultCycle,
      status: "ACTIVE",
      priceSar: getBusinessCirclePlanPriceSar(defaultPlanCode, defaultCycle),
      renewsAt: "2027-02-01T00:00:00.000Z",
    },
    usage: computeBusinessCircleUsage({
      planCode: defaultPlanCode,
      vipEvents,
      networkingCards,
      aiCreditsBalance: plan.entitlements.aiCreditsMonthly,
    }),
    brandKit: { ...DEFAULT_BUSINESS_CIRCLE_BRAND_KIT },
    vipEvents,
    plans: BUSINESS_CIRCLE_PLANS,
    networkingCards,
    taxProfile: buildDefaultTaxProfile(),
  };
}

export interface BusinessCircleGlobalStore extends BusinessCircleDashboardData {
  activeCardId: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __invailixBusinessCircleStore: BusinessCircleGlobalStore | undefined;
}

export function getBusinessCircleStore(): BusinessCircleGlobalStore {
  if (!globalThis.__invailixBusinessCircleStore) {
    const initial = buildInitialBusinessCircleState();
    globalThis.__invailixBusinessCircleStore = {
      ...initial,
      activeCardId: initial.networkingCards[0]?.id ?? "",
    };
  }
  return globalThis.__invailixBusinessCircleStore;
}

export function resetBusinessCircleStore(): BusinessCircleGlobalStore {
  const initial = buildInitialBusinessCircleState();
  globalThis.__invailixBusinessCircleStore = {
    ...initial,
    activeCardId: initial.networkingCards[0]?.id ?? "",
  };
  return globalThis.__invailixBusinessCircleStore;
}

export function extractBearerOrCookieToken(
  request?: Request,
  cookieName = "sharrifna_session"
): string | undefined {
  if (!request) return undefined;
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    const escaped = cookieName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = cookieHeader.match(
      new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`)
    );
    if (match?.[1]) {
      try {
        return decodeURIComponent(match[1]);
      } catch {
        return match[1];
      }
    }
  }
  return undefined;
}

export async function resolveSessionToken(
  request?: Request,
  readNextCookies?: () => Promise<{
    get(name: string): { value: string } | undefined;
  }>
): Promise<string | undefined> {
  const fromHeader = extractBearerOrCookieToken(request);
  if (fromHeader) return fromHeader;
  if (!readNextCookies) return undefined;
  try {
    const cookieStore = await readNextCookies();
    return cookieStore.get("sharrifna_session")?.value;
  } catch {
    return undefined;
  }
}

