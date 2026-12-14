import { z } from "zod";

// Feature Entitlement Keys
export const ENTITLEMENT_KEYS = {
  MAX_EVENTS: "MAX_EVENTS",
  MAX_GUESTS_PER_EVENT: "MAX_GUESTS_PER_EVENT",
  AI_CREDITS_INCLUDED: "AI_CREDITS_INCLUDED",
  PREMIUM_TEMPLATES: "PREMIUM_TEMPLATES",
  PAID_TICKETS: "PAID_TICKETS",
  WHATSAPP_MESSAGING: "WHATSAPP_MESSAGING",
  SMS_MESSAGING: "SMS_MESSAGING",
  EMAIL_MESSAGING: "EMAIL_MESSAGING",
  CUSTOM_BRANDING: "CUSTOM_BRANDING",
  EXPORT_REPORTS: "EXPORT_REPORTS",
  TEAM_MEMBERS_LIMIT: "TEAM_MEMBERS_LIMIT",
} as const;

export type EntitlementKey = (typeof ENTITLEMENT_KEYS)[keyof typeof ENTITLEMENT_KEYS];

// Plan Default Constants (B2C & B2B)
export interface PlanDefinition {
  code: string;
  name: string;
  description: string;
  audienceType: "B2C" | "B2B";
  billingModel: "PER_EVENT" | "MONTHLY" | "YEARLY" | "CUSTOM";
  priceMinor: number | null; // in SAR halalas (e.g. 4900 = 49 SAR)
  currency: string;
  isPublic: boolean;
  sortOrder: number;
  entitlements: Record<string, { type: "BOOLEAN" | "INTEGER" | "STRING"; value: boolean | number | string }>;
}

export const DEFAULT_PLANS: PlanDefinition[] = [
  // B2C Plans
  {
    code: "B2C_ECONOMY",
    name: "Economy",
    description: "للمناسبات العائلية الصغيرة والتجمعات البسيطة",
    audienceType: "B2C",
    billingModel: "PER_EVENT",
    priceMinor: 4900, // 49 SAR
    currency: "SAR",
    isPublic: true,
    sortOrder: 1,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 50 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 5 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 1 },
    },
  },
  {
    code: "B2C_BASIC",
    name: "Basic",
    description: "لحفلات التخرج وأعياد الميلاد والمناسبات المتوسطة",
    audienceType: "B2C",
    billingModel: "PER_EVENT",
    priceMinor: 14900, // 149 SAR
    currency: "SAR",
    isPublic: true,
    sortOrder: 2,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 150 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 20 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: false },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 2 },
    },
  },
  {
    code: "B2C_PRO",
    name: "Professional",
    description: "لحفلات الخطوبة والمناسبات الخاصة الكبيرة",
    audienceType: "B2C",
    billingModel: "PER_EVENT",
    priceMinor: 44900, // 449 SAR (VAT included)
    currency: "SAR",
    isPublic: true,
    sortOrder: 3,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 400 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 60 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 5 },
    },
  },
  {
    code: "B2C_LUXURY",
    name: "Luxury",
    description: "لحفلات الزفاف الفاخرة والمناسبات الكبرى مع ميزات غير محدودة",
    audienceType: "B2C",
    billingModel: "PER_EVENT",
    priceMinor: 89900, // 899 SAR (VAT included)
    currency: "SAR",
    isPublic: true,
    sortOrder: 4,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 1500 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 150 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 15 },
    },
  },

  // B2B Plans (Approved Default Model: PER_EVENT; Recurring schedules pending owner approval)
  {
    code: "B2B_STARTER",
    name: "Starter",
    description: "للشركات الصغيرة والمؤسسات الناشئة لإدارة فعالياتها المستقلة",
    audienceType: "B2B",
    billingModel: "PER_EVENT",
    priceMinor: 49900, // 499 SAR per event (+15% VAT on invoice)
    currency: "SAR",
    isPublic: true,
    sortOrder: 5,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 300 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 100 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 5 },
    },
  },
  {
    code: "B2B_BUSINESS",
    name: "Business",
    description: "لوكلات تنظيم الفعاليات والشركات المتوسطة",
    audienceType: "B2B",
    billingModel: "PER_EVENT",
    priceMinor: 149900, // 1499 SAR per event (+15% VAT on invoice)
    currency: "SAR",
    isPublic: true,
    sortOrder: 6,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 1000 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 400 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 15 },
    },
  },
  {
    code: "B2B_PRO",
    name: "Professional",
    description: "للمؤتمرات الكبيرة والمعارض والشركات المتخصصة",
    audienceType: "B2B",
    billingModel: "PER_EVENT",
    priceMinor: 349900, // 3,499 SAR per event (+15% VAT on invoice)
    currency: "SAR",
    isPublic: true,
    sortOrder: 7,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 1 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 3000 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 1000 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 50 },
    },
  },
  {
    code: "B2B_ENTERPRISE",
    name: "Enterprise",
    description: "حلول مخصصة للجهات الحكومية والشركات الضخمة",
    audienceType: "B2B",
    billingModel: "CUSTOM",
    priceMinor: null, // Custom pricing
    currency: "SAR",
    isPublic: false,
    sortOrder: 8,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 99999 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 99999 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 5000 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 999 },
    },
  },
  // INVAILIX Business Circle Recurring Corporate Tiers
  {
    code: "CIRCLE_STARTER",
    name: "Circle Starter",
    description: "دائرة الأعمال — مثالية للشركات الناشئة والفعاليات التنفيذية ربع السنوية",
    audienceType: "B2B",
    billingModel: "MONTHLY",
    priceMinor: 79900, // 799 SAR/mo | 7,990 SAR/yr (~17% annual savings)
    currency: "SAR",
    isPublic: false,
    sortOrder: 9,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 5 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 300 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 120 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 10 },
    },
  },
  {
    code: "CIRCLE_GROWTH",
    name: "Circle Growth",
    description: "دائرة الأعمال — للشركات المتوسطة لتشغيل المؤتمرات والمنتديات والتعارف الذكي",
    audienceType: "B2B",
    billingModel: "MONTHLY",
    priceMinor: 169900, // 1,699 SAR/mo | 16,990 SAR/yr (~17% annual savings)
    currency: "SAR",
    isPublic: false,
    sortOrder: 10,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 20 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 1500 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 450 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 25 },
    },
  },
  {
    code: "CIRCLE_ENTERPRISE",
    name: "Circle Enterprise",
    description: "دائرة الأعمال — للجهات الحكومية والشركات الكبرى حسب الاتفاق (السنوي يبدأ من 34,990 ريال)",
    audienceType: "B2B",
    billingModel: "CUSTOM",
    priceMinor: null, // Custom quote — starting from 34,990 SAR/year
    currency: "SAR",
    isPublic: false,
    sortOrder: 11,
    entitlements: {
      [ENTITLEMENT_KEYS.MAX_EVENTS]: { type: "INTEGER", value: 100 },
      [ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]: { type: "INTEGER", value: 10000 },
      [ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]: { type: "INTEGER", value: 2000 },
      [ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.PAID_TICKETS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.SMS_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EMAIL_MESSAGING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.CUSTOM_BRANDING]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.EXPORT_REPORTS]: { type: "BOOLEAN", value: true },
      [ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]: { type: "INTEGER", value: 100 },
    },
  },
];
