"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { TopToast } from "@/components/ui/TopToast";
import {
  DEFAULT_AI_SERVICE_COSTS,
  DEFAULT_AI_SERVICE_SPECS,
  DEFAULT_AI_TOPUP_PACKS,
  DEFAULT_PLAN_MONTHLY_CREDITS,
  ZERO_COST_MANUAL_OPERATIONS,
  buildDefaultTaxProfile,
  computeAiLowCreditAlert,
  computeInclusiveVatBreakdown,
  type AITopUpPack,
  type BusinessCirclePlanCode,
  type TaxRegistrationProfile,
} from "@sharrifna/shared";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Coins,
  Crown,
  ExternalLink,
  FileText,
  FlipHorizontal,
  Linkedin,
  Mail,
  MapPin,
  MessageSquare,
  Palette,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
  Wand2,
  X,
  Zap,
} from "lucide-react";

type CircleTabId =
  | "accounts-vip"
  | "ai-brand-kit"
  | "subscriptions"
  | "smart-networking";

type BillingCycle = "MONTHLY" | "ANNUAL";

interface CircleSubscription {
  planCode: string;
  status: string;
  billingCycle: BillingCycle;
  renewsAt?: string;
}

interface CircleUsage {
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
}

interface CircleBrandKit {
  organizationName: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  typography: string;
  taglineAr: string;
  taglineEn: string;
}

interface CircleVipEvent {
  id: string;
  title: string;
  eventDate: string;
  venueName: string;
  category?: string;
  status?: string;
  vipTables: number;
  vipSeats: number;
  confirmedRsvps: number;
  gatesCount: number;
  slug?: string;
  realEventId?: string;
  studioUrl?: string;
  seatingUrl?: string;
  guestsUrl?: string;
  checkinUrl?: string;
  publicUrl?: string;
}

interface CirclePlan {
  code: string;
  name: string;
  nameAr: string;
  badgeAr: string;
  badgeEn: string;
  descriptionAr: string;
  descriptionEn: string;
  pricingMode?: "FIXED" | "CUSTOM_QUOTE";
  annualSavingsPercent?: number;
  annualStartingFrom?: boolean;
  monthlyPriceSar: number;
  annualPriceSar: number;
  eventsLimit: number;
  vipSeatsLimit: number;
  aiCreditsIncluded: number;
  featuresAr: string[];
  featuresEn: string[];
  recommended?: boolean;
}

interface NetworkingCard {
  id: string;
  fullName: string;
  title: string;
  company: string;
  industry: string;
  email: string;
  phone: string;
  linkedinUrl?: string;
  bio: string;
  interests: string[];
  cardToken?: string;
}

interface SmartMatchItem {
  id: string;
  fullName: string;
  title: string;
  company: string;
  industry: string;
  compatibility: number;
  sharedInterests: string[];
  reasonAr: string;
  reasonEn: string;
}

interface BusinessCircleData {
  organizationName: string;
  planTier: string;
  billingCycle: BillingCycle;
  subscription: CircleSubscription;
  usage: CircleUsage;
  brandKit: CircleBrandKit;
  vipEvents: CircleVipEvent[];
  plans: CirclePlan[];
  networkingCards: NetworkingCard[];
  taxProfile: TaxRegistrationProfile;
}

const BRAND_KIT_STORAGE_KEY = "invailix_active_brand_kit";

const LUXURY_BRAND_PRESETS = [
  {
    id: "champagne-obsidian",
    nameAr: "ذهب الشامبانيا الملكي",
    nameEn: "Royal Champagne",
    primaryColor: "#BC9368",
    secondaryColor: "#171412",
    accentColor: "#D5B490",
  },
  {
    id: "sovereign-gold",
    nameAr: "ذهب القمم السيادي",
    nameEn: "Sovereign Gold",
    primaryColor: "#D4AF37",
    secondaryColor: "#14110D",
    accentColor: "#FDE68A",
  },
  {
    id: "executive-emerald",
    nameAr: "زمرد القاعات التنفيذي",
    nameEn: "Executive Emerald",
    primaryColor: "#0F766E",
    secondaryColor: "#0B1D1B",
    accentColor: "#5EEAD4",
  },
  {
    id: "summit-navy",
    nameAr: "أزرق المؤتمرات الدولي",
    nameEn: "Summit Navy",
    primaryColor: "#1D4ED8",
    secondaryColor: "#0D1529",
    accentColor: "#93C5FD",
  },
  {
    id: "najd-bronze",
    nameAr: "برونز نجد الفاخر",
    nameEn: "Najd Bronze",
    primaryColor: "#7C2D12",
    secondaryColor: "#1D110C",
    accentColor: "#FDBA74",
  },
] as const;

const INTEREST_TAG_SUGGESTIONS = [
  "AI & EventTech",
  "Venture Capital",
  "Hospitality VIP",
  "FinTech",
  "Smart Cities",
  "Luxury Retail",
  "Corporate Protocol",
  "Clean Energy",
] as const;

const DEFAULT_GROWTH_PLAN: CirclePlan = {
  code: "CIRCLE_GROWTH",
  name: "Circle Growth",
  nameAr: "باقة النمو المؤسسي",
  badgeAr: "الأكثر اختياراً",
  badgeEn: "Most Popular",
  descriptionAr: "مصممة للجهات والشركات المتوسطة لتشغيل المؤتمرات والمنتديات والتعارف المهني الذكي.",
  descriptionEn: "Engineered for mid-market enterprises running multi-gate summits and AI executive matchmaking.",
  pricingMode: "FIXED",
  annualSavingsPercent: 17,
  annualStartingFrom: false,
  monthlyPriceSar: 1699,
  annualPriceSar: 16990,
  eventsLimit: 20,
  vipSeatsLimit: 1500,
  aiCreditsIncluded: 450,
  recommended: true,
  featuresAr: [
    "حتى ٢٠ فعالية رسمية وقمة تنفيذية",
    "حتى ١٬٥٠٠ مقعد VIP مع توزيع طاولات ذكي",
    "٤٥٠ رصيد ذكاء اصطناعي شهرياً",
    "١٥٠ بطاقة تعارف مع محرك المطابقة الذكي",
  ],
  featuresEn: [
    "Up to 20 formal events & executive summits",
    "Up to 1,500 VIP seats with smart table orchestration",
    "450 monthly AI credits across Studio & Concierge",
    "150 digital networking cards + Smart Matchmaker",
  ],
};

const DEFAULT_PLANS: CirclePlan[] = [
  {
    code: "CIRCLE_STARTER",
    name: "Circle Starter",
    nameAr: "باقة البداية المؤسسية",
    badgeAr: "للشركات الصاعدة",
    badgeEn: "Starter",
    descriptionAr: "مثالية للشركات الناشئة والجهات التي تنظم فعاليات تنفيذية ربع سنوية بهوية موحدة.",
    descriptionEn: "Tailored for growing teams hosting quarterly executive briefings with unified brand identity.",
    pricingMode: "FIXED",
    annualSavingsPercent: 17,
    annualStartingFrom: false,
    monthlyPriceSar: 799,
    annualPriceSar: 7990,
    eventsLimit: 5,
    vipSeatsLimit: 300,
    aiCreditsIncluded: 120,
    featuresAr: [
      "حتى ٥ فعاليات تنفيذية ومؤتمرات سنوياً",
      "حتى ٣٠٠ مقعد VIP وبوابات QR ذكية",
      "١٢٠ رصيد ذكاء اصطناعي شهرياً",
      "٢٥ بطاقة تعارف رقمية للقيادات",
    ],
    featuresEn: [
      "Up to 5 corporate events & summits per year",
      "Up to 300 VIP seats with QR gate admission",
      "120 monthly AI Concierge & Copywriter credits",
      "25 digital executive networking cards",
    ],
  },
  DEFAULT_GROWTH_PLAN,
  {
    code: "CIRCLE_ENTERPRISE",
    name: "Circle Enterprise",
    nameAr: "باقة المؤسسات الكبرى",
    badgeAr: "حلول سيادية وكبرى",
    badgeEn: "Enterprise",
    descriptionAr: "منظومة متكاملة للجهات الحكومية والشركات القابضة — الاشتراك حسب الاتفاق والسنوي يبدأ من ٣٤٬٩٩٠ ريال.",
    descriptionEn: "Full-scale hospitality & accreditation suite for ministries, holdings, and international summits — custom agreement starting from 34,990 SAR/year.",
    pricingMode: "CUSTOM_QUOTE",
    annualSavingsPercent: 0,
    annualStartingFrom: true,
    monthlyPriceSar: 0,
    annualPriceSar: 34990,
    eventsLimit: 100,
    vipSeatsLimit: 10000,
    aiCreditsIncluded: 2000,
    featuresAr: [
      "حتى ١٠٠ فعالية ومؤتمر دولي سنوياً",
      "حتى ١٠٬٠٠٠ مقعد VIP وبوابات دخول متعددة",
      "٢٬٠٠٠ رصيد ذكاء اصطناعي شهرياً",
      "١٬٠٠٠ بطاقة تعارف تنفيذية مع مطابقة AI",
    ],
    featuresEn: [
      "Up to 100 global summits & institutional events",
      "Up to 10,000 VIP seats with multi-gate QR",
      "2,000 monthly AI credits with priority routing",
      "1,000 executive networking cards + AI Matchmaker",
    ],
  },
];

const DEFAULT_PRIMARY_CARD: NetworkingCard = {
  id: "card-exec-1",
  fullName: "م. فيصل المنصور",
  title: "نائب الرئيس للاستثمار والتقنية",
  company: "مجموعة الأفق التنفيذية القابضة",
  industry: "Venture Capital & AI",
  email: "f.almansour@horizon-circle.sa",
  phone: "+966 50 412 8890",
  linkedinUrl: "https://linkedin.com",
  bio: "قيادة استثمارات التقنية العميقة ومنصات الفعاليات الذكية في الشرق الأوسط.",
  interests: ["AI & EventTech", "Venture Capital", "Smart Cities", "FinTech"],
  cardToken: "IBC-9041",
};

const INITIAL_FALLBACK_DATA: BusinessCircleData = {
  organizationName: "مجموعة الأفق التنفيذية القابضة",
  planTier: "CIRCLE_GROWTH",
  billingCycle: "ANNUAL",
  subscription: {
    planCode: "CIRCLE_GROWTH",
    status: "ACTIVE",
    billingCycle: "ANNUAL",
    renewsAt: "2027-01-15",
  },
  usage: {
    eventsUsed: 8,
    eventsLimit: 24,
    vipSeatsUsed: 940,
    vipSeatsLimit: 2500,
    aiCreditsBalance: 415,
    networkingCardsCount: 4,
  },
  brandKit: {
    organizationName: "مجموعة الأفق التنفيذية القابضة",
    logoUrl: "",
    primaryColor: "#BC9368",
    secondaryColor: "#171412",
    accentColor: "#D5B490",
    typography: "amiri-tajawal",
    taglineAr: "حيث تلتقي القيادة بالضيافة التنفيذية الرفيعة",
    taglineEn: "Where Executive Leadership Meets Bespoke Hospitality",
  },
  vipEvents: [
    {
      id: "vip-evt-1",
      title: "قمة مستقبل التقنية المالية والاستثمار 2026",
      eventDate: "2026-12-28",
      venueName: "مركز الملك عبدالله المالي — القاعة الكبرى",
      category: "CONFERENCE",
      status: "ACTIVE",
      vipTables: 28,
      vipSeats: 280,
      confirmedRsvps: 246,
      gatesCount: 4,
      slug: "fintech-leadership-summit-2026",
    },
    {
      id: "vip-evt-2",
      title: "ملتقى مجلس الإدارة والشركاء الاستراتيجيين",
      eventDate: "2027-01-14",
      venueName: "فندق الريتز كارلتون الرياض — قاعة نجد",
      category: "CORPORATE",
      status: "PUBLISHED",
      vipTables: 16,
      vipSeats: 140,
      confirmedRsvps: 128,
      gatesCount: 2,
      slug: "strategic-partners-gala",
    },
    {
      id: "vip-evt-3",
      title: "معرض الابتكار والمدن الذكية التنفيذي",
      eventDate: "2027-02-09",
      venueName: "مركز جدة للمؤتمرات والمنتديات",
      category: "EXHIBITION",
      status: "UPCOMING",
      vipTables: 36,
      vipSeats: 420,
      confirmedRsvps: 312,
      gatesCount: 6,
      slug: "smart-cities-executive-expo",
    },
  ],
  plans: DEFAULT_PLANS,
  taxProfile: buildDefaultTaxProfile(),
  networkingCards: [
    DEFAULT_PRIMARY_CARD,
    {
      id: "card-exec-2",
      fullName: "أ. نورة العتيبي",
      title: "مديرة الشراكات الاستراتيجية والبروتوكول",
      company: "شركة روافد للضيافة والقمم",
      industry: "Hospitality & Protocol",
      email: "n.alotaibi@rawafid-vip.sa",
      phone: "+966 55 301 7742",
      linkedinUrl: "https://linkedin.com",
      bio: "تصميم تجارب كبار الشخصيات وإدارة البروتوكول الدولي للمنتديات الاقتصادية.",
      interests: ["Hospitality VIP", "Corporate Protocol", "AI & EventTech", "Luxury Retail"],
      cardToken: "IBC-9042",
    },
    {
      id: "card-exec-3",
      fullName: "د. طارق الزهراني",
      title: "الشريك المؤسس — قطاع التكنولوجيا المالية",
      company: "صندوق مسار للنمو",
      industry: "FinTech & Capital",
      email: "t.alzahrani@masar-fund.sa",
      phone: "+966 54 880 1209",
      linkedinUrl: "https://linkedin.com",
      bio: "دعم شركات التكنولوجيا المالية سريعة النمو وبناء تحالفات التمويل المؤسسي.",
      interests: ["FinTech", "Venture Capital", "Smart Cities", "Clean Energy"],
      cardToken: "IBC-9043",
    },
    {
      id: "card-exec-4",
      fullName: "أ. ريم الدوسري",
      title: "رئيسة الابتكار وتجربة العملاء",
      company: "دار القمة للتطوير العمراني",
      industry: "Smart Cities & Luxury",
      email: "r.aldosari@qimmah-dev.sa",
      phone: "+966 56 719 3340",
      linkedinUrl: "https://linkedin.com",
      bio: "ابتكار وجهات الضيافة الذكية والمشاريع الحضرية المستدامة في المملكة.",
      interests: ["Smart Cities", "Luxury Retail", "Hospitality VIP", "AI & EventTech"],
      cardToken: "IBC-9044",
    },
  ],
};

function generateDeterministicQrMatrix(seed: string, size = 11): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const matrix: boolean[][] = [];
  for (let row = 0; row < size; row++) {
    const line: boolean[] = [];
    for (let col = 0; col < size; col++) {
      const inTopLeft = row < 3 && col < 3;
      const inTopRight = row < 3 && col >= size - 3;
      const inBottomLeft = row >= size - 3 && col < 3;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const localR = row < 3 ? row : row - (size - 3);
        const localC = col < 3 ? col : col - (size - 3);
        const isBorder =
          localR === 0 || localR === 2 || localC === 0 || localC === 2;
        const isCenter = localR === 1 && localC === 1;
        line.push(isBorder || isCenter);
      } else {
        const mixed = (hash ^ (row * 73856093) ^ (col * 19349663)) >>> 0;
        line.push((mixed % 11) < 5);
      }
    }
    matrix.push(line);
  }
  return matrix;
}

function normalizePlans(rawPlans: unknown): CirclePlan[] {
  if (!Array.isArray(rawPlans) || rawPlans.length === 0) {
    return DEFAULT_PLANS;
  }

  return rawPlans.map((item: any, idx: number) => {
    const fallback: CirclePlan =
      DEFAULT_PLANS.find((p) => p.code === item?.code || p.name === item?.nameEn || p.name === item?.name) ??
      DEFAULT_PLANS[idx % DEFAULT_PLANS.length] ??
      DEFAULT_GROWTH_PLAN;
    const monthly =
      typeof item?.monthlyPriceSar === "number"
        ? item.monthlyPriceSar
        : typeof item?.priceMonthlySar === "number"
        ? item.priceMonthlySar
        : typeof item?.monthlyPriceMinor === "number"
        ? Math.round(item.monthlyPriceMinor / 100)
        : fallback.monthlyPriceSar;
    const annual =
      typeof item?.annualPriceSar === "number"
        ? item.annualPriceSar
        : typeof item?.priceAnnualSar === "number"
        ? item.priceAnnualSar
        : typeof item?.annualPriceMinor === "number"
        ? Math.round(item.annualPriceMinor / 100)
        : fallback.annualPriceSar;

    return {
      code: String(item?.code || fallback.code),
      name: String(item?.nameEn || item?.name || fallback.name),
      nameAr: String(item?.nameAr || fallback.nameAr),
      badgeAr: String(item?.badgeAr || fallback.badgeAr),
      badgeEn: String(item?.badgeEn || fallback.badgeEn),
      descriptionAr: String(item?.descriptionAr || item?.description || fallback.descriptionAr),
      descriptionEn: String(item?.descriptionEn || item?.description || fallback.descriptionEn),
      pricingMode: item?.pricingMode || fallback.pricingMode || "FIXED",
      annualSavingsPercent:
        typeof item?.annualSavingsPercent === "number"
          ? item.annualSavingsPercent
          : fallback.annualSavingsPercent ?? 17,
      annualStartingFrom: Boolean(item?.annualStartingFrom ?? fallback.annualStartingFrom),
      monthlyPriceSar: monthly,
      annualPriceSar: annual,
      eventsLimit: Number(item?.entitlements?.maxEvents ?? item?.eventsLimit ?? fallback.eventsLimit),
      vipSeatsLimit: Number(item?.entitlements?.maxVipSeats ?? item?.vipSeatsLimit ?? fallback.vipSeatsLimit),
      aiCreditsIncluded: Number(
        item?.entitlements?.aiCreditsMonthly ?? item?.aiCreditsIncluded ?? fallback.aiCreditsIncluded
      ),
      featuresAr: Array.isArray(item?.featuresAr) ? item.featuresAr : fallback.featuresAr,
      featuresEn: Array.isArray(item?.featuresEn) ? item.featuresEn : fallback.featuresEn,
      recommended: Boolean(item?.highlighted ?? item?.recommended ?? fallback.recommended),
    };
  });
}

function normalizeVipEvents(rawEvents: unknown): CircleVipEvent[] {
  if (!Array.isArray(rawEvents) || rawEvents.length === 0) {
    return INITIAL_FALLBACK_DATA.vipEvents;
  }

  return rawEvents.map((ev: any, i: number) => ({
    id: String(ev?.id || `vip-ev-${i + 1}`),
    title: String(ev?.title || ev?.titleAr || ev?.titleEn || ev?.name || "VIP Summit"),
    eventDate: String(ev?.eventDate || "2027-01-20").slice(0, 10),
    venueName: String(ev?.venueName || ev?.venueNameEn || "Executive Ballroom"),
    category: String(ev?.category || ev?.eventType || "CONFERENCE"),
    status: String(ev?.status || "ACTIVE"),
    vipTables: Number(ev?.vipTables ?? ev?.vipTablesCount ?? 12),
    vipSeats: Number(ev?.vipSeats ?? ev?.vipSeatsTotal ?? 120),
    confirmedRsvps: Number(ev?.confirmedRsvps ?? ev?.vipSeatsConfirmed ?? 85),
    gatesCount: Number(ev?.gatesCount ?? ev?.qrGatesCount ?? 2),
    slug: ev?.slug ? String(ev.slug) : undefined,
    realEventId: ev?.realEventId ? String(ev.realEventId) : undefined,
    studioUrl: ev?.studioUrl ? String(ev.studioUrl) : undefined,
    seatingUrl: ev?.seatingUrl ? String(ev.seatingUrl) : undefined,
    guestsUrl: ev?.guestsUrl ? String(ev.guestsUrl) : undefined,
    checkinUrl: ev?.checkinUrl ? String(ev.checkinUrl) : undefined,
    publicUrl: ev?.publicUrl ? String(ev.publicUrl) : undefined,
  }));
}

function normalizeNetworkingCards(rawCards: unknown): NetworkingCard[] {
  if (!Array.isArray(rawCards) || rawCards.length === 0) {
    return INITIAL_FALLBACK_DATA.networkingCards;
  }

  return rawCards.map((c: any, idx: number) => ({
    id: String(c?.id || `card-${idx + 1}`),
    fullName: String(c?.fullName || c?.name || "Executive Member"),
    title: String(c?.jobTitle || c?.title || c?.role || "Executive Director"),
    company: String(c?.companyName || c?.company || c?.organizationName || "INVAILIX Circle"),
    industry: String(c?.industry || "Corporate Leadership"),
    email: String(c?.email || "executive@invailix.com"),
    phone: String(c?.phone || "+966 50 000 0000"),
    linkedinUrl: c?.linkedinUrl ? String(c.linkedinUrl) : undefined,
    bio: String(c?.bio || c?.summary || "Member of INVAILIX Executive Business Circle."),
    interests: Array.isArray(c?.interests)
      ? c.interests.map((x: unknown) => String(x))
      : typeof c?.interests === "string"
      ? c.interests
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean)
      : ["AI & EventTech", "Corporate Protocol"],
    cardToken: c?.qrPayload
      ? String(c.qrPayload)
      : c?.cardToken
      ? String(c.cardToken)
      : `IBC-${9000 + idx + 1}`,
  }));
}

function computeSmartMatches(
  activeCard: NetworkingCard,
  allCards: NetworkingCard[],
  apiMatches?: any[]
): SmartMatchItem[] {
  const candidates = allCards.filter((c) => c.id !== activeCard.id);
  const baseInterests = new Set(activeCard.interests.map((i) => i.toLowerCase()));

  return candidates
    .map((candidate, idx) => {
      const apiMatch = Array.isArray(apiMatches)
        ? apiMatches.find(
            (m) =>
              (m?.cardId === activeCard.id && m?.peerCardId === candidate.id) ||
              (!m?.peerCardId && (m?.cardId === candidate.id || m?.id === candidate.id))
          )
        : undefined;

      const shared = candidate.interests.filter((interest) =>
        baseInterests.has(interest.toLowerCase())
      );
      const unionCount = new Set([
        ...activeCard.interests.map((x) => x.toLowerCase()),
        ...candidate.interests.map((x) => x.toLowerCase()),
      ]).size;

      const jaccard = unionCount > 0 ? shared.length / unionCount : 0.35;
      const computedScore = Math.min(
        98,
        Math.max(64, Math.round(58 + jaccard * 38 + (candidate.industry === activeCard.industry ? 6 : 0)))
      );
      const compatibility =
        typeof apiMatch?.matchScore === "number"
          ? apiMatch.matchScore
          : typeof apiMatch?.compatibility === "number"
          ? apiMatch.compatibility
          : typeof apiMatch?.compatibilityScore === "number"
          ? apiMatch.compatibilityScore
          : typeof apiMatch?.score === "number"
          ? apiMatch.score
          : computedScore;

      const effectiveShared =
        Array.isArray(apiMatch?.sharedInterests) && apiMatch.sharedInterests.length > 0
          ? apiMatch.sharedInterests.map(String)
          : shared.length > 0
          ? shared
          : candidate.interests.slice(0, 2);

      return {
        id: candidate.id,
        fullName: candidate.fullName,
        title: candidate.title,
        company: candidate.company,
        industry: candidate.industry,
        compatibility,
        sharedInterests: effectiveShared,
        reasonAr:
          (apiMatch?.reasonAr ? String(apiMatch.reasonAr) : null) ||
          (effectiveShared.length > 0
            ? `تقاطع قيادي مباشر في ${effectiveShared.slice(0, 2).join(" و ")} مع تكامل قطاعي`
            : `فرصة شراكة تنفيذية في قطاع ${candidate.industry}`),
        reasonEn:
          (apiMatch?.reasonEn ? String(apiMatch.reasonEn) : null) ||
          (effectiveShared.length > 0
            ? `Strong leadership overlap in ${effectiveShared.slice(0, 2).join(" & ")}`
            : `High-value executive synergy in ${candidate.industry}`),
        _order: idx,
      };
    })
    .sort((a, b) => b.compatibility - a.compatibility || a._order - b._order)
    .map(({ _order: _, ...rest }) => rest);
}

export default function BusinessCirclePage() {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<CircleTabId>("accounts-vip");
  const [circleData, setCircleData] = useState<BusinessCircleData>(INITIAL_FALLBACK_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    message: string | null;
    type: "success" | "error" | "info";
  }>({ message: null, type: "info" });

  // Tab 1: Quick VIP Event Creator state
  const [showVipEventForm, setShowVipEventForm] = useState<boolean>(false);
  const [vipEventDraft, setVipEventDraft] = useState({
    title: "",
    eventDate: "2027-03-10",
    venueName: "",
    category: "CONFERENCE",
    vipTables: 20,
    vipSeats: 200,
    gatesCount: 3,
  });

  // Tab 2: AI Brand Kit Editor state
  const [brandKitDraft, setBrandKitDraft] = useState<CircleBrandKit>(
    INITIAL_FALLBACK_DATA.brandKit
  );
  const [mockupMode, setMockupMode] = useState<"dark" | "ivory">("dark");

  // Tab 3: Subscription billing toggle & AI Wallet state
  const [selectedBillingCycle, setSelectedBillingCycle] =
    useState<BillingCycle>("ANNUAL");
  const [creditsConsumed, setCreditsConsumed] = useState<number>(35);
  const [creditsTopUpAdded, setCreditsTopUpAdded] = useState<number>(0);
  const [monthlyCreditsQuota, setMonthlyCreditsQuota] = useState<number>(450);
  const [lowCreditThresholdPct, setLowCreditThresholdPct] = useState<number>(20);
  const [nextMonthlyRenewalAt, setNextMonthlyRenewalAt] = useState<string>("2027-02-01");
  const [serviceCostsMap, setServiceCostsMap] = useState<Record<string, number>>({
    ...DEFAULT_AI_SERVICE_COSTS,
  });
  const [planQuotasMap, setPlanQuotasMap] = useState<Record<BusinessCirclePlanCode, number>>({
    ...DEFAULT_PLAN_MONTHLY_CREDITS,
  });
  const [topUpPacks, setTopUpPacks] = useState<AITopUpPack[]>(() =>
    DEFAULT_AI_TOPUP_PACKS.map((p) => ({ ...p }))
  );
  const [creditOpSeq, setCreditOpSeq] = useState<number>(1);
  const [lastAiActionNotice, setLastAiActionNotice] = useState<string | null>(null);
  const [authRequiredNotice, setAuthRequiredNotice] = useState<boolean>(false);

  // Tab 4: Smart Networking & 3D Card state
  const [selectedCardId, setSelectedCardId] = useState<string>(
    DEFAULT_PRIMARY_CARD.id
  );
  const [isCardFlipped, setIsCardFlipped] = useState<boolean>(false);
  const [cardTilt, setCardTilt] = useState<{ rx: number; ry: number; sx: number; sy: number }>({
    rx: 0,
    ry: 0,
    sx: 50,
    sy: 50,
  });
  const [apiMatches, setApiMatches] = useState<any[]>([]);
  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [newCardDraft, setNewCardDraft] = useState({
    fullName: "",
    title: "",
    company: "",
    industry: "AI & EventTech",
    email: "",
    phone: "",
    linkedinUrl: "",
    bio: "",
    interestsText: "AI & EventTech, Venture Capital, Hospitality VIP",
  });

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      setToast({ message, type });
    },
    []
  );

  const persistBrandKitLocally = useCallback((kit: CircleBrandKit) => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(BRAND_KIT_STORAGE_KEY, JSON.stringify(kit));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const hydrateFromServer = useCallback(async () => {
    setIsLoading(true);
    try {
      const [circleRes, networkingRes, creditsRes] = await Promise.allSettled([
        fetch("/api/v1/business-circle", { cache: "no-store" }),
        fetch("/api/v1/business-circle/networking", { cache: "no-store" }),
        fetch("/api/v1/business-circle/credits", { cache: "no-store" }),
      ]);

      let nextData = { ...INITIAL_FALLBACK_DATA };

      if (circleRes.status === "fulfilled" && circleRes.value.ok) {
        const json = await circleRes.value.json();
        if (json?.success && json?.data) {
          const d = json.data;
          const normalizedBrandKit: CircleBrandKit = {
            organizationName:
              d.brandKit?.organizationName ||
              d.organizationName ||
              INITIAL_FALLBACK_DATA.brandKit.organizationName,
            logoUrl: d.brandKit?.logoUrl || "",
            primaryColor: d.brandKit?.primaryColor || "#BC9368",
            secondaryColor: d.brandKit?.secondaryColor || "#171412",
            accentColor: d.brandKit?.accentColor || "#D5B490",
            typography: d.brandKit?.typography || "amiri-tajawal",
            taglineAr:
              d.brandKit?.taglineAr ||
              INITIAL_FALLBACK_DATA.brandKit.taglineAr,
            taglineEn:
              d.brandKit?.taglineEn ||
              INITIAL_FALLBACK_DATA.brandKit.taglineEn,
          };

          const normalizedEvents = normalizeVipEvents(d.vipEvents);

          const normalizedCards = normalizeNetworkingCards(d.networkingCards);
          const cycle: BillingCycle =
            d.billingCycle === "MONTHLY" ? "MONTHLY" : "ANNUAL";

          nextData = {
            organizationName:
              d.organizationName || normalizedBrandKit.organizationName,
            planTier: d.planTier || d.subscription?.planCode || "CIRCLE_GROWTH",
            billingCycle: cycle,
            subscription: d.subscription || {
              planCode: d.planTier || "CIRCLE_GROWTH",
              status: "ACTIVE",
              billingCycle: cycle,
            },
            usage: {
              eventsUsed: Number(d.usage?.eventsUsed ?? normalizedEvents.length),
              eventsLimit: Number(d.usage?.eventsLimit ?? 24),
              vipSeatsUsed: Number(d.usage?.vipSeatsUsed ?? 940),
              vipSeatsLimit: Number(d.usage?.vipSeatsLimit ?? 2500),
              aiCreditsBalance: Number(d.usage?.aiCreditsBalance ?? 415),
              aiCreditsMonthlyQuota: Number(d.usage?.aiCreditsMonthlyQuota ?? 450),
              aiCreditsConsumed: Number(d.usage?.aiCreditsConsumed ?? 35),
              aiCreditsTopUpAdded: Number(d.usage?.aiCreditsTopUpAdded ?? 0),
              nextMonthlyRenewalAt: d.usage?.nextMonthlyRenewalAt || "2027-02-01",
              networkingCardsCount: Number(
                d.usage?.networkingCardsCount ?? normalizedCards.length
              ),
            },
            brandKit: normalizedBrandKit,
            vipEvents: normalizedEvents,
            plans: normalizePlans(d.plans),
            networkingCards: normalizedCards,
            taxProfile: d.taxProfile
              ? buildDefaultTaxProfile({
                  vatRegistered: Boolean(d.taxProfile.vatRegistered),
                  vatRatePercent: Number(d.taxProfile.vatRatePercent ?? 15),
                  taxNumber: d.taxProfile.taxNumber ?? null,
                })
              : buildDefaultTaxProfile(),
          };

          if (d.aiGovernance) {
            if (d.aiGovernance.serviceCosts) setServiceCostsMap(d.aiGovernance.serviceCosts);
            if (d.aiGovernance.planMonthlyCredits) setPlanQuotasMap(d.aiGovernance.planMonthlyCredits);
            if (Array.isArray(d.aiGovernance.topUpPacks) && d.aiGovernance.topUpPacks.length > 0) {
              setTopUpPacks(d.aiGovernance.topUpPacks);
            }
            if (typeof d.aiGovernance.lowCreditThresholdPct === "number") {
              setLowCreditThresholdPct(d.aiGovernance.lowCreditThresholdPct);
            }
          }
        }
      }

      if (creditsRes.status === "fulfilled" && creditsRes.value.ok) {
        const crJson = await creditsRes.value.json();
        if (crJson?.success && crJson?.data) {
          const cw = crJson.data;
          if (typeof cw.creditsRemaining === "number") {
            nextData.usage.aiCreditsBalance = cw.creditsRemaining;
          }
          if (typeof cw.monthlyQuota === "number") {
            setMonthlyCreditsQuota(cw.monthlyQuota);
          }
          if (typeof cw.creditsConsumed === "number") {
            setCreditsConsumed(cw.creditsConsumed);
          }
          if (typeof cw.topUpCreditsAdded === "number") {
            setCreditsTopUpAdded(cw.topUpCreditsAdded);
          }
          if (typeof cw.nextMonthlyRenewalAt === "string") {
            setNextMonthlyRenewalAt(cw.nextMonthlyRenewalAt.slice(0, 10));
          }
          if (cw.governance) {
            if (cw.governance.serviceCosts) setServiceCostsMap(cw.governance.serviceCosts);
            if (cw.governance.planMonthlyCredits) setPlanQuotasMap(cw.governance.planMonthlyCredits);
            if (Array.isArray(cw.governance.topUpPacks) && cw.governance.topUpPacks.length > 0) {
              setTopUpPacks(cw.governance.topUpPacks);
            }
            if (typeof cw.governance.lowCreditThresholdPct === "number") {
              setLowCreditThresholdPct(cw.governance.lowCreditThresholdPct);
            }
          }
        }
      }

      if (networkingRes.status === "fulfilled" && networkingRes.value.ok) {
        const netJson = await networkingRes.value.json();
        if (netJson?.success && netJson?.data) {
          const cardsSource = Array.isArray(netJson.data)
            ? netJson.data
            : netJson.data.cards || netJson.data.networkingCards;
          if (Array.isArray(cardsSource) && cardsSource.length > 0) {
            nextData.networkingCards = normalizeNetworkingCards(cardsSource);
            nextData.usage.networkingCardsCount = nextData.networkingCards.length;
          }
          if (Array.isArray(netJson.data?.matches)) {
            setApiMatches(netJson.data.matches);
          }
        }
      }

      // Check if user saved a Brand Kit locally for immediate continuity
      try {
        const savedRaw = window.localStorage.getItem(BRAND_KIT_STORAGE_KEY);
        if (savedRaw) {
          const savedKit = JSON.parse(savedRaw);
          if (savedKit && typeof savedKit === "object" && savedKit.primaryColor) {
            nextData.brandKit = {
              ...nextData.brandKit,
              ...savedKit,
            };
          }
        }
      } catch {
        // Ignore malformed localStorage
      }

      setCircleData(nextData);
      setBrandKitDraft(nextData.brandKit);
      setSelectedBillingCycle(nextData.billingCycle);
      if (nextData.networkingCards[0]) {
        setSelectedCardId(nextData.networkingCards[0].id);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as CircleTabId | null;
      if (
        tabParam &&
        ["accounts-vip", "ai-brand-kit", "subscriptions", "smart-networking"].includes(
          tabParam
        )
      ) {
        setActiveTab(tabParam);
      }
    } catch {
      // Ignore query parsing issues
    }
    hydrateFromServer();
  }, [hydrateFromServer]);

  // Tab 1 KPI Aggregates
  const kpis = useMemo(() => {
    const totalTables = circleData.vipEvents.reduce(
      (acc, ev) => acc + (ev.vipTables || 0),
      0
    );
    const totalConfirmed = circleData.vipEvents.reduce(
      (acc, ev) => acc + (ev.confirmedRsvps || 0),
      0
    );
    const totalGates = circleData.vipEvents.reduce(
      (acc, ev) => acc + (ev.gatesCount || 1),
      0
    );
    return {
      activeEvents: circleData.vipEvents.length,
      vipTables: totalTables,
      confirmedRsvps: totalConfirmed,
      multiGateQr: totalGates,
    };
  }, [circleData.vipEvents]);

  // Tab 1 Action: Create VIP Event
  const handleCreateVipEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipEventDraft.title.trim() || !vipEventDraft.venueName.trim()) {
      showToast(
        isAr
          ? "يرجى إدخال عنوان الفعالية واسم القاعة"
          : "Please enter the event title and venue name.",
        "error"
      );
      return;
    }

    setIsSyncing(true);
    const localVipEvent = {
      title: vipEventDraft.title.trim(),
      eventDate: vipEventDraft.eventDate,
      venueName: vipEventDraft.venueName.trim(),
      category: vipEventDraft.category,
      vipTables: Number(vipEventDraft.vipTables) || 10,
      vipSeats: Number(vipEventDraft.vipSeats) || 100,
      gatesCount: Number(vipEventDraft.gatesCount) || 2,
    };

    const serverVipEventPayload = {
      titleAr: localVipEvent.title,
      titleEn: localVipEvent.title,
      eventType: localVipEvent.category,
      venueName: localVipEvent.venueName,
      eventDate: localVipEvent.eventDate,
      vipSeatsTotal: localVipEvent.vipSeats,
      vipTablesCount: localVipEvent.vipTables,
      qrGatesCount: localVipEvent.gatesCount,
    };

    try {
      const res = await fetch("/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_VIP_EVENT",
          vipEvent: serverVipEventPayload,
        }),
      });

      const createdEvent: CircleVipEvent = {
        id: `vip-evt-${circleData.vipEvents.length + 1}`,
        ...localVipEvent,
        status: "ACTIVE",
        confirmedRsvps: Math.round(localVipEvent.vipSeats * 0.45),
      };

      if (res.status === 401) {
        setAuthRequiredNotice(true);
        showToast(
          isAr
            ? "يرجى تسجيل الدخول بحساب الجهة لحفظ الفعالية وإدارة طاولاتها في قاعدة البيانات"
            : "Please sign in with your organization account to persist VIP events & tables.",
          "error"
        );
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        showToast(
          errJson?.error?.message ||
            (isAr ? "تعذر إنشاء الفعالية — تحقق من حدود باقتك الحالية" : "Could not create VIP event."),
          "error"
        );
        return;
      }

      setAuthRequiredNotice(false);
      const json = await res.json();
      if (json?.success && json?.data?.vipEvents) {
        const normalized = normalizeVipEvents(json.data.vipEvents);
        setCircleData((prev) => ({
          ...prev,
          vipEvents: normalized,
          usage: json.data.usage || {
            ...prev.usage,
            eventsUsed: prev.usage.eventsUsed + 1,
          },
        }));
      } else {
        setCircleData((prev) => ({
          ...prev,
          vipEvents: [createdEvent, ...prev.vipEvents],
          usage: {
            ...prev.usage,
            eventsUsed: prev.usage.eventsUsed + 1,
          },
        }));
      }

      setShowVipEventForm(false);
      setVipEventDraft({
        title: "",
        eventDate: "2027-03-10",
        venueName: "",
        category: "CONFERENCE",
        vipTables: 20,
        vipSeats: 200,
        gatesCount: 3,
      });
      showToast(
        isAr
          ? "تم تسجيل الفعالية الرسمية وربطها بهوية الجهة بنجاح"
          : "VIP corporate event created and linked to your organization kit.",
        "success"
      );
    } catch {
      showToast(
        isAr
          ? "تعذر الاتصال بالخادم — تم حفظ المعاينة محلياً"
          : "Network unavailable — preview event added locally.",
        "info"
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // Tab 2 Action: File Upload for Brand Logo
  const handleBrandLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast(
        isAr
          ? "يرجى اختيار شعار بحجم أقل من 2 ميجابايت"
          : "Please select a logo image smaller than 2MB.",
        "error"
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBrandKitDraft((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Tab 2 Action: Save Brand Kit
  const handleSaveBrandKit = async () => {
    setIsSyncing(true);
    persistBrandKitLocally(brandKitDraft);

    try {
      const res = await fetch("/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_BRAND_KIT",
          brandKit: brandKitDraft,
        }),
      });

      if (res.status === 401) {
        setAuthRequiredNotice(true);
        setCircleData((prev) => ({
          ...prev,
          organizationName: brandKitDraft.organizationName || prev.organizationName,
          brandKit: brandKitDraft,
        }));
        showToast(
          isAr
            ? "تم الحفظ في المتصفح مؤقتاً — سجّل الدخول لحفظ هوية AI Brand Kit على حساب المؤسسة"
            : "Cached locally for Studio — sign in to save permanently to your organization.",
          "info"
        );
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        showToast(errJson?.error?.message || "تعذر حفظ الهوية البصرية", "error");
        return;
      }

      setAuthRequiredNotice(false);
      const json = await res.json();
      if (json?.success && json?.data?.brandKit) {
        persistBrandKitLocally(json.data.brandKit);
      }

      setCircleData((prev) => ({
        ...prev,
        organizationName: brandKitDraft.organizationName || prev.organizationName,
        brandKit: brandKitDraft,
      }));
      showToast(
        isAr
          ? "تم حفظ AI Brand Kit وتفعيله للاستوديو فوراً"
          : "AI Brand Kit saved & synced for Studio auto-load!",
        "success"
      );
    } catch {
      setCircleData((prev) => ({
        ...prev,
        organizationName: brandKitDraft.organizationName || prev.organizationName,
        brandKit: brandKitDraft,
      }));
      showToast(
        isAr
          ? "تم حفظ الهوية البصرية محلياً لتعمل في الاستوديو مباشرة"
          : "Brand Kit persisted locally for immediate Studio use.",
        "success"
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // Tab 3 Action: Switch Subscription Plan / Billing Cycle
  const handleSwitchSubscription = async (plan: CirclePlan) => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/v1/business-circle", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SWITCH_SUBSCRIPTION",
          planCode: plan.code,
          billingCycle: selectedBillingCycle,
        }),
      });

      const resolvedQuota =
        planQuotasMap[plan.code as BusinessCirclePlanCode] ?? plan.aiCreditsIncluded;

      if (res.status === 401) {
        setAuthRequiredNotice(true);
        showToast(
          isAr
            ? "يرجى تسجيل الدخول لإتمام الترقية وإصدار الفاتورة"
            : "Please sign in to upgrade your plan.",
          "error"
        );
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        showToast(errJson?.error?.message || "تعذر تغيير الباقة", "error");
        return;
      }

      setAuthRequiredNotice(false);
      const json = await res.json();
      if (json?.success && json?.data) {
        const nextBal = Number(json.data.usage?.aiCreditsBalance ?? resolvedQuota);
        setCircleData((prev) => ({
          ...prev,
          planTier: json.data.planTier || plan.code,
          billingCycle: json.data.billingCycle || selectedBillingCycle,
          subscription: json.data.subscription || {
            planCode: plan.code,
            status: "ACTIVE",
            billingCycle: selectedBillingCycle,
          },
          usage: json.data.usage || {
            ...prev.usage,
            eventsLimit: plan.eventsLimit,
            vipSeatsLimit: plan.vipSeatsLimit,
            aiCreditsBalance: nextBal,
          },
        }));
        setMonthlyCreditsQuota(resolvedQuota);
        setCreditsConsumed(Number(json.data.usage?.aiCreditsConsumed ?? 0));
      }

      showToast(
        isAr
          ? `تم تفعيل باقة ${plan.name} (${selectedBillingCycle === "ANNUAL" ? "سنوي — يتجدد رصيد AI شهرياً" : "شهري"}) بنجاح`
          : `Activated ${plan.name} (${selectedBillingCycle}) plan successfully!`,
        "success"
      );
    } catch {
      showToast(
        isAr
          ? `تم تحديث المعاينة إلى باقة ${plan.name}`
          : `Updated preview to ${plan.name}.`,
        "info"
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // Tab 3 Action: Purchase Top-Up Credits Pack
  const handlePurchaseTopUpPack = async (pack: AITopUpPack) => {
    setIsSyncing(true);
    setLastAiActionNotice(null);
    try {
      const res = await fetch("/api/v1/business-circle/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PURCHASE_TOPUP",
          packCode: pack.code,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json?.data) {
        const nextBal = Number(json.data.newBalance ?? circleData.usage.aiCreditsBalance + pack.credits);
        setCircleData((prev) => ({
          ...prev,
          usage: { ...prev.usage, aiCreditsBalance: nextBal },
        }));
        setCreditsTopUpAdded((t) => t + pack.credits);
        setLastAiActionNotice(
          isAr
            ? `تم شحن +${pack.credits} نقطة إضافية بنجاح (المرجع: ${json.data.invoiceReference}). الرصيد المتاح الآن: ${nextBal} نقطة.`
            : `Credited +${pack.credits} extra AI points (${json.data.invoiceReference}). New balance: ${nextBal}.`
        );
        showToast(
          isAr
            ? `تم إضافة ${pack.credits} نقطة إلى رصيد الذكاء الاصطناعي!`
            : `Added ${pack.credits} AI credits to wallet!`,
          "success"
        );
      } else {
        showToast(json?.error?.message || "تعذر إتمام شحن الرصيد", "error");
      }
    } catch {
      showToast(isAr ? "حدث خطأ أثناء الاتصال بالخادم" : "Network error", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Protected AI Action Execution / Pre-Cost & Failure Safety Verification
  const handleExecuteProtectedAiAction = async (
    serviceKey: string,
    simulateFailure = false
  ) => {
    setIsSyncing(true);
    const nextSeq = creditOpSeq + 1;
    setCreditOpSeq(nextSeq);
    const opId = `circle-op-${serviceKey.toLowerCase()}-${nextSeq}`;
    try {
      const res = await fetch("/api/v1/business-circle/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "EXECUTE_AI_ACTION",
          serviceKey,
          operationId: opId,
          simulateFailure,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json?.data) {
        const d = json.data;
        if (typeof d.remainingBalance === "number") {
          setCircleData((prev) => ({
            ...prev,
            usage: { ...prev.usage, aiCreditsBalance: d.remainingBalance },
          }));
        }
        if (typeof d.creditsConsumed === "number") {
          setCreditsConsumed(d.creditsConsumed);
        }
        const deducted = Number(d.creditsDeducted ?? 0);
        setLastAiActionNotice(
          deducted === 0
            ? isAr
              ? "عملية مجانية (0 نقاط مخصومة): تعديل النصوص أو إعادة الإرسال لا يستهلك رصيد AI."
              : "Free manual/resend operation (0 credits deducted)."
            : isAr
            ? `تم التنفيذ وخصم ${deducted} نقطة — المتبقي الآن ${d.remainingBalance} نقطة.`
            : `Executed successfully (-${deducted} credits). Remaining: ${d.remainingBalance}.`
        );
        showToast(
          deducted === 0
            ? isAr
              ? "تم التنفيذ مجاناً (0 نقاط)"
              : "Completed free (0 credits)"
            : isAr
            ? `تم خصم ${deducted} نقطة بنجاح`
            : `Deducted ${deducted} credits`,
          "success"
        );
      } else {
        const msg =
          json?.error?.message ||
          (isAr
            ? "لم يُخصم أي رصيد (0 نقاط)"
            : "0 credits deducted on technical failure");
        setLastAiActionNotice(msg);
        showToast(msg, "error");
      }
    } catch {
      setLastAiActionNotice(
        isAr
          ? "فشل الاتصال تقنياً — حماية تلقائية: لم يُخصم أي رصيد (0 نقاط)."
          : "Connection failed — 0 credits deducted."
      );
      showToast(isAr ? "تعذر الاتصال — 0 نقاط مخصومة" : "Failed — 0 deducted", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Tab 4 Action: Create Networking Card
  const handleCreateNetworkingCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardDraft.fullName.trim() || !newCardDraft.title.trim()) {
      showToast(
        isAr
          ? "يرجى إدخال الاسم الكامل والمسمى الوظيفي"
          : "Please enter full name and executive title.",
        "error"
      );
      return;
    }

    setIsSyncing(true);
    const parsedInterests = newCardDraft.interestsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const localCardFields = {
      fullName: newCardDraft.fullName.trim(),
      title: newCardDraft.title.trim(),
      company: newCardDraft.company.trim() || circleData.organizationName || "INVAILIX Circle",
      industry: newCardDraft.industry.trim() || "Corporate Leadership",
      email: newCardDraft.email.trim() || "executive@invailix.com",
      phone: newCardDraft.phone.trim() || "+966501124400",
      linkedinUrl: newCardDraft.linkedinUrl.trim() || undefined,
      bio:
        newCardDraft.bio.trim() ||
        (isAr
          ? "عضو تنفيذي في دائرة أعمال إنفايليكس لبناء الشراكات الاستراتيجية."
          : "Executive member of INVAILIX Business Circle for strategic partnerships."),
      interests: parsedInterests.length > 0 ? parsedInterests : ["AI & EventTech"],
    };

    const serverNetworkingPayload = {
      fullName: localCardFields.fullName,
      jobTitle: localCardFields.title,
      companyName: localCardFields.company,
      email: localCardFields.email,
      phone: localCardFields.phone,
      interests: localCardFields.interests,
      cardTheme: "OBSIDIAN_GOLD",
    };

    try {
      const res = await fetch("/api/v1/business-circle/networking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serverNetworkingPayload),
      });

      let addedCard: NetworkingCard = {
        id: `card-exec-${circleData.networkingCards.length + 1}`,
        ...localCardFields,
        cardToken: `IBC-${9041 + circleData.networkingCards.length}`,
      };
      let updatedCardsList: NetworkingCard[] | null = null;

      if (res.status === 401) {
        setAuthRequiredNotice(true);
        showToast(
          isAr
            ? "يرجى تسجيل الدخول لإصدار وحفظ بطاقة تعارف جديدة"
            : "Please sign in to issue and persist a new networking card.",
          "error"
        );
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        showToast(errJson?.error?.message || "تعذر إنشاء بطاقة التعارف", "error");
        return;
      }

      setAuthRequiredNotice(false);
      const json = await res.json();
      if (json?.success && json?.data) {
        const returnedCard = json.data.card || json.data;
        if (returnedCard && returnedCard.id) {
          addedCard = normalizeNetworkingCards([returnedCard])[0] ?? addedCard;
        }
        if (Array.isArray(json.data.networkingCards) && json.data.networkingCards.length > 0) {
          updatedCardsList = normalizeNetworkingCards(json.data.networkingCards);
        }
        if (Array.isArray(json.data.matches)) {
          setApiMatches(json.data.matches);
        }
      }

      setCircleData((prev) => ({
        ...prev,
        networkingCards: updatedCardsList ?? [addedCard, ...prev.networkingCards],
        usage: {
          ...prev.usage,
          networkingCardsCount: updatedCardsList
            ? updatedCardsList.length
            : prev.usage.networkingCardsCount + 1,
        },
      }));
      setSelectedCardId(addedCard.id);
      setIsCardFlipped(false);
      setNewCardDraft({
        fullName: "",
        title: "",
        company: "",
        industry: "AI & EventTech",
        email: "",
        phone: "",
        linkedinUrl: "",
        bio: "",
        interestsText: "AI & EventTech, Venture Capital",
      });
      showToast(
        isAr
          ? "تم إنشاء بطاقة التعارف الرقمية وتحديث مطابقات الذكاء الاصطناعي"
          : "Executive card created & Smart Matchmaker updated!",
        "success"
      );
    } catch {
      showToast(
        isAr ? "حدث خطأ أثناء حفظ البطاقة" : "Could not save card.",
        "error"
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const activeNetworkingCard: NetworkingCard = useMemo(() => {
    return (
      circleData.networkingCards.find((c) => c.id === selectedCardId) ??
      circleData.networkingCards[0] ??
      DEFAULT_PRIMARY_CARD
    );
  }, [circleData.networkingCards, selectedCardId]);

  const smartMatches = useMemo(
    () =>
      computeSmartMatches(
        activeNetworkingCard,
        circleData.networkingCards,
        apiMatches
      ),
    [activeNetworkingCard, circleData.networkingCards, apiMatches]
  );

  const qrMatrix = useMemo(
    () =>
      generateDeterministicQrMatrix(
        `${activeNetworkingCard.id}-${activeNetworkingCard.fullName}-${activeNetworkingCard.cardToken || "IBC"}`
      ),
    [activeNetworkingCard]
  );

  const activePlanMeta: CirclePlan = useMemo(() => {
    return (
      circleData.plans.find((p) => p.code === circleData.planTier) ??
      circleData.plans[1] ??
      DEFAULT_GROWTH_PLAN
    );
  }, [circleData.plans, circleData.planTier]);

  const tabs: {
    id: CircleTabId;
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "accounts-vip",
      labelAr: "حسابات الجهات وفعاليات VIP",
      labelEn: "Corporate & VIP Events",
      icon: Building2,
    },
    {
      id: "ai-brand-kit",
      labelAr: "AI Brand Kit الذكي",
      labelEn: "Smart AI Brand Kit",
      icon: Palette,
    },
    {
      id: "subscriptions",
      labelAr: "الاشتراكات وحدود الاستخدام",
      labelEn: "Plans & Quotas",
      icon: Crown,
    },
    {
      id: "smart-networking",
      labelAr: "بطاقات التعارف الذكي",
      labelEn: "Smart Networking",
      icon: QrCode,
    },
  ];

  const handle3DCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setCardTilt({
      rx: (0.5 - y) * 10,
      ry: (x - 0.5) * 12,
      sx: Math.round(x * 100),
      sy: Math.round(y * 100),
    });
  };

  const reset3DCardTilt = () => {
    setCardTilt({ rx: 0, ry: 0, sx: 50, sy: 50 });
  };

  return (
    <div
      dir={direction}
      className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col overflow-x-hidden selection:bg-[#BC9368]/30"
    >
      <Navigation />

      <TopToast
        message={toast.message}
        type={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, message: null }))}
      />

      {/* Ambient Dark-Luxury Radial Aura (SSR-deterministic) */}
      <div className="relative flex-1 pt-24 sm:pt-28 pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(188, 147, 104, 0.16) 0%, rgba(27, 27, 27, 0) 75%)",
          }}
        />

        <main className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Executive Hero Header */}
          <section
            data-testid="business-circle-hero"
            className="rounded-3xl bg-gradient-to-br from-[#252322] via-[#1C1A18] to-[#12100F] border border-[#BC9368]/30 p-6 sm:p-8 lg:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.55)] relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -end-24 w-72 h-72 rounded-full blur-3xl opacity-25"
              style={{ backgroundColor: brandKitDraft.primaryColor || "#BC9368" }}
            />

            <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141210] border border-[#BC9368]/40 text-xs font-semibold text-[#D5B490]">
                  <Crown className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span>
                    {isAr
                      ? "INVAILIX BUSINESS CIRCLE • دائرة الأعمال"
                      : "INVAILIX BUSINESS CIRCLE • EXECUTIVE SUITE"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-[#FFFFFF] leading-tight font-amiri">
                  {isAr
                    ? "منظومة الفعاليات المؤسسية والهوية التنفيذية الذكية"
                    : "Enterprise Event Suite & Executive Brand Circle"}
                </h1>

                <p className="text-sm sm:text-base text-[#ABA49D] leading-relaxed max-w-2xl">
                  {isAr
                    ? "أدر حساب جهتك المؤسسية، وفعّل هوية AI Brand Kit التلقائية على الدعوات والاستوديو، وتحكّم باشتراكاتك وبطاقات التعارف الذكي من منصة تنفيذية واحدة."
                    : "Orchestrate corporate summits, sync your live AI Brand Kit across Studio invitations, manage recurring B2B quotas, and unlock AI executive matchmaking."}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141210] border border-[#5A5759]/40 text-xs text-[#D5B490] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{activePlanMeta.name}</span>
                  </span>
                  <span
                    data-testid="hero-ai-credits-pill"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141210] border border-[#5A5759]/40 text-xs text-[#ABA49D] tabular-nums"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>
                      {circleData.usage.aiCreditsBalance.toLocaleString()}{" "}
                      {isAr ? "متبقي" : "Remaining"} ·{" "}
                      {creditsConsumed.toLocaleString()}{" "}
                      {isAr ? "مستهلك" : "Consumed"}
                    </span>
                  </span>
                </div>

                <Link
                  href="/events/new?eventType=CONFERENCE"
                  data-testid="launch-vip-event-cta"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#C9A77E] via-[#BC9368] to-[#D5B490] text-[#0C0A0A] text-sm font-bold shadow-[0_8px_28px_rgba(188,147,104,0.35)] hover:shadow-[0_12px_36px_rgba(213,180,144,0.45)] transition-all hover:-translate-y-0.5"
                >
                  <span>
                    {isAr
                      ? "إطلاق فعالية رسمية بهوية الجهة"
                      : "Launch Official Branded Event"}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* 4-Tab Navigation Bar */}
          <div
            role="tablist"
            aria-label={
              isAr ? "أقسام دائرة الأعمال" : "Business Circle sections"
            }
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-2 rounded-2xl bg-[#141210] border border-[#5A5759]/30"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`circle-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl flex items-center justify-center sm:justify-start gap-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] font-extrabold shadow-[0_6px_24px_rgba(188,147,104,0.32)]"
                      : "bg-[#201E1C] text-[#D4D0CD] hover:text-[#FFFFFF] hover:bg-[#2A2725] border border-transparent hover:border-[#BC9368]/30"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? "text-[#0C0A0A]" : "text-[#BC9368]"
                    }`}
                  />
                  <span className={`truncate ${isSelected ? "text-[#0C0A0A]" : ""}`}>
                    {isAr ? tab.labelAr : tab.labelEn}
                  </span>
                </button>
              );
            })}
          </div>

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#ABA49D] px-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#BC9368]" />
              <span>
                {isAr
                  ? "جارٍ مزامنة بيانات دائرة الأعمال..."
                  : "Synchronizing Business Circle workspace..."}
              </span>
            </div>
          )}

          {authRequiredNotice && (
            <div
              data-testid="circle-auth-required-banner"
              className="rounded-2xl bg-amber-950/50 border border-amber-500/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2.5 text-amber-200">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {isAr
                    ? "أنت تشاهد وضع الاستعراض العام. سجّل الدخول بحساب الجهة لحفظ الفعاليات والهوية والاشتراكات وبطاقات التعارف في قاعدة البيانات."
                    : "You are in public preview mode. Sign in with your organization account to save VIP events, Brand Kit, and networking cards."}
                </span>
              </div>
              <Link
                href="/login?redirect=/business-circle"
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold inline-flex items-center justify-center shrink-0"
              >
                {isAr ? "تسجيل الدخول" : "Sign In"}
              </Link>
            </div>
          )}

          {/* ================================================================
              TAB 1: حسابات الجهات وفعاليات VIP
             ================================================================ */}
          {activeTab === "accounts-vip" && (
            <section
              data-testid="circle-panel-accounts-vip"
              className="space-y-6 transition-opacity duration-300"
            >
              {/* Corporate Org Header Card */}
              <div className="rounded-2xl bg-[#252322] border border-[#BC9368]/30 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border shrink-0 overflow-hidden"
                    style={{
                      backgroundColor: brandKitDraft.secondaryColor || "#171412",
                      borderColor: brandKitDraft.primaryColor || "#BC9368",
                    }}
                  >
                    {brandKitDraft.logoUrl ? (
                      <img
                        src={brandKitDraft.logoUrl}
                        alt={circleData.organizationName}
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <Building2
                        className="w-7 h-7"
                        style={{ color: brandKitDraft.primaryColor || "#BC9368" }}
                      />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-bold text-[#FFFFFF] truncate">
                        {circleData.organizationName}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-[11px] font-bold text-[#D5B490]">
                        {circleData.billingCycle === "ANNUAL"
                          ? isAr
                            ? "اشتراك سنوي نشط"
                            : "Annual Active"
                          : isAr
                          ? "اشتراك شهري نشط"
                          : "Monthly Active"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#ABA49D] truncate">
                      {isAr ? brandKitDraft.taglineAr : brandKitDraft.taglineEn}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] text-[#ABA49D]">
                        {isAr ? "ألوان الهوية المعتمدة:" : "Active Brand Swatches:"}
                      </span>
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: brandKitDraft.primaryColor }}
                        title={brandKitDraft.primaryColor}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: brandKitDraft.secondaryColor }}
                        title={brandKitDraft.secondaryColor}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: brandKitDraft.accentColor }}
                        title={brandKitDraft.accentColor}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    data-testid="toggle-vip-event-form"
                    onClick={() => setShowVipEventForm((v) => !v)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#171513] hover:bg-[#2F2C2B] border border-[#BC9368]/40 text-xs sm:text-sm font-bold text-[#D5B490] inline-flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#BC9368]" />
                    <span>
                      {isAr ? "إنشاء فعالية VIP سريعة" : "Quick VIP Event"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ai-brand-kit")}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#171513] hover:bg-[#2F2C2B] border border-[#5A5759]/40 text-xs sm:text-sm font-semibold text-[#FFFFFF] inline-flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Palette className="w-4 h-4 text-[#BC9368]" />
                    <span>{isAr ? "تعديل هوية الجهة" : "Edit Brand Kit"}</span>
                  </button>
                </div>
              </div>

              {/* Formal Event KPI Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    id: "active-events",
                    labelAr: "الفعاليات النشطة",
                    labelEn: "Active Events",
                    value: kpis.activeEvents,
                    subAr: `من حد ${circleData.usage.eventsLimit} فعالية`,
                    subEn: `of ${circleData.usage.eventsLimit} quota`,
                    icon: Calendar,
                  },
                  {
                    id: "vip-tables",
                    labelAr: "طاولات VIP",
                    labelEn: "VIP Tables",
                    value: kpis.vipTables,
                    subAr: "موزعة على القاعات التنفيذية",
                    subEn: "Executive hall seating",
                    icon: Crown,
                  },
                  {
                    id: "confirmed-rsvps",
                    labelAr: "تأكيدات الحضور المؤكدة",
                    labelEn: "Confirmed RSVPs",
                    value: kpis.confirmedRsvps,
                    subAr: `من ${circleData.usage.vipSeatsLimit.toLocaleString()} مقعد متاح`,
                    subEn: `of ${circleData.usage.vipSeatsLimit.toLocaleString()} VIP seats`,
                    icon: Users,
                  },
                  {
                    id: "multi-gate-qr",
                    labelAr: "بوابات الدخول الذكية QR",
                    labelEn: "Multi-Gate QR",
                    value: kpis.multiGateQr,
                    subAr: "بوابات متزامنة عالية الأمان",
                    subEn: "Synchronized security gates",
                    icon: QrCode,
                  },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <div
                      key={tile.id}
                      data-testid={`kpi-tile-${tile.id}`}
                      className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368]/50 p-5 transition-all hover:-translate-y-0.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-[#ABA49D]">
                          {isAr ? tile.labelAr : tile.labelEn}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-[#171513] border border-[#BC9368]/30 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-[#BC9368]" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-[#FFFFFF] tabular-nums">
                        {tile.value.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-[#ABA49D] mt-1">
                        {isAr ? tile.subAr : tile.subEn}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Inline Modal / Form for CREATE_VIP_EVENT */}
              {showVipEventForm && (
                <form
                  onSubmit={handleCreateVipEvent}
                  data-testid="vip-event-create-form"
                  className="rounded-2xl bg-[#1C1A18] border-2 border-[#BC9368]/50 p-5 sm:p-6 space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF]">
                        {isAr
                          ? "إضافة فعالية VIP مؤسسية جديدة"
                          : "Create Corporate VIP Event"}
                      </h3>
                      <p className="text-xs text-[#ABA49D]">
                        {isAr
                          ? "تُربط الفعالية تلقائياً بهوية الجهة وبوابات الدخول المتعددة."
                          : "Automatically inherits your organization Brand Kit & multi-gate QR config."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowVipEventForm(false)}
                      aria-label="Close"
                      className="w-9 h-9 rounded-xl bg-[#252322] border border-[#5A5759]/40 flex items-center justify-center text-[#ABA49D] hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? "عنوان الفعالية" : "Event Title"}
                      </label>
                      <input
                        type="text"
                        required
                        data-testid="vip-event-title-input"
                        value={vipEventDraft.title}
                        onChange={(e) =>
                          setVipEventDraft((p) => ({
                            ...p,
                            title: e.target.value,
                          }))
                        }
                        placeholder={
                          isAr
                            ? "مثال: قمة الاستثمار التنفيذية 2027"
                            : "e.g., Executive Investment Summit 2027"
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? "المقر / القاعة" : "Venue / Ballroom"}
                      </label>
                      <input
                        type="text"
                        required
                        data-testid="vip-event-venue-input"
                        value={vipEventDraft.venueName}
                        onChange={(e) =>
                          setVipEventDraft((p) => ({
                            ...p,
                            venueName: e.target.value,
                          }))
                        }
                        placeholder={
                          isAr ? "فندق الريتز كارلتون الرياض" : "KAFD Grand Hall"
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? "تاريخ الفعالية" : "Event Date"}
                      </label>
                      <input
                        type="date"
                        value={vipEventDraft.eventDate}
                        onChange={(e) =>
                          setVipEventDraft((p) => ({
                            ...p,
                            eventDate: e.target.value,
                          }))
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? "عدد طاولات VIP" : "VIP Tables"}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={vipEventDraft.vipTables}
                        onChange={(e) =>
                          setVipEventDraft((p) => ({
                            ...p,
                            vipTables: Number(e.target.value),
                          }))
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] tabular-nums outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? "مقاعد كبار الشخصيات" : "VIP Seats"}
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={10000}
                        value={vipEventDraft.vipSeats}
                        onChange={(e) =>
                          setVipEventDraft((p) => ({
                            ...p,
                            vipSeats: Number(e.target.value),
                          }))
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] tabular-nums outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? "بوابات QR المتعددة" : "Multi-Gate QR Count"}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        value={vipEventDraft.gatesCount}
                        onChange={(e) =>
                          setVipEventDraft((p) => ({
                            ...p,
                            gatesCount: Number(e.target.value),
                          }))
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] tabular-nums outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowVipEventForm(false)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#252322] text-xs font-semibold text-[#ABA49D] hover:text-white cursor-pointer"
                    >
                      {isAr ? "إلغاء" : "Cancel"}
                    </button>
                    <button
                      type="submit"
                      disabled={isSyncing}
                      data-testid="vip-event-submit-btn"
                      className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isAr ? "اعتماد فعالية VIP" : "Confirm VIP Event"}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* Live VIP Events Table (Desktop) & Cards (Mobile) */}
              <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 overflow-hidden">
                <div className="px-5 py-4 border-b border-[#1B1B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF]">
                      {isAr
                        ? "جدول فعاليات VIP والقمم الرسمية"
                        : "Live VIP Corporate Events"}
                    </h3>
                    <p className="text-xs text-[#ABA49D]">
                      {isAr
                        ? "متابعة فورية للطاولات والتأكيدات وبوابات الدخول لكل فعالية"
                        : "Real-time overview of VIP tables, confirmed RSVPs, and gate passes."}
                    </p>
                  </div>
                  <Link
                    href="/events/new?eventType=CONFERENCE"
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#171513] border border-[#BC9368]/40 text-xs font-bold text-[#D5B490] hover:text-white inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <span>
                      {isAr
                        ? "إطلاق فعالية رسمية بهوية الجهة"
                        : "Launch Branded Event"}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-[#1B1B1B]">
                  {circleData.vipEvents.map((ev) => (
                    <div key={ev.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-[#FFFFFF]">
                          {ev.title}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 shrink-0">
                          {ev.status || "ACTIVE"}
                        </span>
                      </div>
                      <div className="text-xs text-[#ABA49D] space-y-1">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{ev.venueName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{ev.eventDate}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                        <div className="rounded-xl bg-[#171513] p-2">
                          <div className="text-sm font-bold text-[#FFFFFF] tabular-nums">
                            {ev.vipTables}
                          </div>
                          <div className="text-[10px] text-[#ABA49D]">
                            {isAr ? "طاولة VIP" : "Tables"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-[#171513] p-2">
                          <div className="text-sm font-bold text-[#D5B490] tabular-nums">
                            {ev.confirmedRsvps}/{ev.vipSeats}
                          </div>
                          <div className="text-[10px] text-[#ABA49D]">
                            {isAr ? "تأكيد حضور" : "RSVPs"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-[#171513] p-2">
                          <div className="text-sm font-bold text-[#FFFFFF] tabular-nums">
                            {ev.gatesCount}
                          </div>
                          <div className="text-[10px] text-[#ABA49D]">
                            {isAr ? "بوابات QR" : "QR Gates"}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                        <Link
                          href={ev.seatingUrl || (ev.realEventId ? `/events/${ev.realEventId}?tab=seating` : "/dashboard")}
                          className="px-3 py-1.5 rounded-lg bg-[#171513] border border-[#BC9368]/35 text-[11px] font-bold text-[#D5B490] hover:text-white"
                        >
                          {isAr ? "الطاولات VIP" : "VIP Tables"}
                        </Link>
                        <Link
                          href={ev.guestsUrl || (ev.realEventId ? `/events/${ev.realEventId}?tab=guests` : "/dashboard")}
                          className="px-3 py-1.5 rounded-lg bg-[#171513] border border-[#5A5759]/35 text-[11px] font-semibold text-[#D4D0CD] hover:text-white"
                        >
                          {isAr ? "الضيوف و QR" : "Guests & QR"}
                        </Link>
                        <Link
                          href={ev.studioUrl || "/events/new?eventType=CONFERENCE&world=conferences"}
                          className="px-3 py-1.5 rounded-lg bg-[#BC9368]/20 border border-[#BC9368]/45 text-[11px] font-bold text-[#FDE68A]"
                        >
                          {isAr ? "الاستوديو" : "Studio"}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="bg-[#1A1816] text-[11px] font-bold text-[#ABA49D] uppercase tracking-wider border-b border-[#1B1B1B]">
                        <th className="py-3.5 px-5 text-start">
                          {isAr ? "الفعالية والمقر" : "Event & Venue"}
                        </th>
                        <th className="py-3.5 px-4 text-start">
                          {isAr ? "التاريخ" : "Date"}
                        </th>
                        <th className="py-3.5 px-4 text-start">
                          {isAr ? "طاولات VIP" : "VIP Tables"}
                        </th>
                        <th className="py-3.5 px-4 text-start">
                          {isAr ? "الحضور المؤكد" : "Confirmed RSVPs"}
                        </th>
                        <th className="py-3.5 px-4 text-start">
                          {isAr ? "بوابات QR" : "Multi-Gate"}
                        </th>
                        <th className="py-3.5 px-5 text-end">
                          {isAr ? "الحالة" : "Status"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1B1B1B] text-sm">
                      {circleData.vipEvents.map((ev) => (
                        <tr
                          key={ev.id}
                          className="hover:bg-[#2A2725]/60 transition-colors"
                        >
                          <td className="py-4 px-5">
                            <div className="font-bold text-[#FFFFFF]">
                              {ev.title}
                            </div>
                            <div className="text-xs text-[#ABA49D] flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                              <span>{ev.venueName}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs text-[#D4D0CD] tabular-nums">
                            {ev.eventDate}
                          </td>
                          <td className="py-4 px-4 font-bold text-[#FFFFFF] tabular-nums">
                            {ev.vipTables}
                          </td>
                          <td className="py-4 px-4 tabular-nums">
                            <span className="font-bold text-[#D5B490]">
                              {ev.confirmedRsvps}
                            </span>
                            <span className="text-xs text-[#ABA49D]">
                              {" "}
                              / {ev.vipSeats}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-xs text-[#D4D0CD] tabular-nums">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#171513] border border-[#5A5759]/30">
                              <QrCode className="w-3.5 h-3.5 text-[#BC9368]" />
                              <span>
                                {ev.gatesCount}{" "}
                                {isAr ? "بوابات" : "Gates"}
                              </span>
                            </span>
                          </td>
                          <td className="py-4 px-5 text-end">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <Link
                                href={ev.seatingUrl || (ev.realEventId ? `/events/${ev.realEventId}?tab=seating` : "/dashboard")}
                                className="px-2.5 py-1 rounded-lg bg-[#171513] border border-[#BC9368]/35 text-[11px] font-bold text-[#D5B490] hover:text-white"
                              >
                                {isAr ? "الطاولات" : "Tables"}
                              </Link>
                              <Link
                                href={ev.guestsUrl || (ev.realEventId ? `/events/${ev.realEventId}?tab=guests` : "/dashboard")}
                                className="px-2.5 py-1 rounded-lg bg-[#171513] border border-[#5A5759]/35 text-[11px] font-semibold text-[#D4D0CD] hover:text-white"
                              >
                                {isAr ? "الضيوف" : "Guests"}
                              </Link>
                              <Link
                                href={ev.studioUrl || "/events/new?eventType=CONFERENCE&world=conferences"}
                                className="px-2.5 py-1 rounded-lg bg-[#BC9368]/20 border border-[#BC9368]/40 text-[11px] font-bold text-[#FDE68A]"
                              >
                                {isAr ? "الاستوديو" : "Studio"}
                              </Link>
                              <span className="inline-flex px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-[11px] font-bold text-emerald-300">
                                {ev.status || "ACTIVE"}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* ================================================================
              TAB 2: AI Brand Kit الذكي
             ================================================================ */}
          {activeTab === "ai-brand-kit" && (
            <section
              data-testid="circle-panel-ai-brand-kit"
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Brand Kit Editor Controls */}
              <div className="lg:col-span-7 rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 sm:p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B1B1B] pb-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#FFFFFF] flex items-center gap-2">
                      <Wand2 className="w-5 h-5 text-[#BC9368]" />
                      <span>
                        {isAr
                          ? "محرر الهوية البصرية الذكية (AI Brand Kit)"
                          : "Smart AI Brand Kit Studio"}
                      </span>
                    </h2>
                    <p className="text-xs text-[#ABA49D] mt-1">
                      {isAr
                        ? "كل تعديل ينعكس لحظياً على بطاقة المعاينة ويُحفظ تلقائياً للاستوديو."
                        : "Live changes reflect immediately on your VIP mockup and sync with the Invitation Studio."}
                    </p>
                  </div>
                </div>

                {/* Org Name & Logo Upload / URL */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {isAr ? "اسم الجهة / الشركة" : "Organization Name"}
                    </label>
                    <input
                      type="text"
                      data-testid="brand-kit-org-name-input"
                      value={brandKitDraft.organizationName}
                      onChange={(e) =>
                        setBrandKitDraft((p) => ({
                          ...p,
                          organizationName: e.target.value,
                        }))
                      }
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {isAr ? "رابط الشعار (Logo URL)" : "Logo URL"}
                    </label>
                    <input
                      type="url"
                      data-testid="brand-kit-logo-url-input"
                      value={brandKitDraft.logoUrl}
                      onChange={(e) =>
                        setBrandKitDraft((p) => ({
                          ...p,
                          logoUrl: e.target.value,
                        }))
                      }
                      placeholder="https://example.com/logo.png"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-xs sm:text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {isAr ? "رفع ملف الشعار (معاينة فورية)" : "Upload Logo File"}
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#141210] hover:bg-[#1E1B19] border border-dashed border-[#BC9368]/50 text-xs font-semibold text-[#D5B490] flex items-center justify-center gap-2 cursor-pointer transition-colors">
                        <Upload className="w-4 h-4 text-[#BC9368]" />
                        <span>
                          {isAr ? "اختر صورة الشعار" : "Choose Logo Image"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          data-testid="brand-kit-logo-file-input"
                          onChange={handleBrandLogoFileUpload}
                          className="sr-only"
                        />
                      </label>
                      {brandKitDraft.logoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setBrandKitDraft((p) => ({ ...p, logoUrl: "" }))
                          }
                          aria-label="Clear logo"
                          className="min-h-[44px] px-3 rounded-xl bg-[#141210] border border-[#5A5759]/40 text-xs text-[#ABA49D] hover:text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Luxury Presets */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#D4D0CD] block">
                    {isAr
                      ? "باليتات الفخامة المؤسسية السريعة"
                      : "Luxury Corporate Palettes"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {LUXURY_BRAND_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        data-testid={`brand-preset-${preset.id}`}
                        onClick={() =>
                          setBrandKitDraft((p) => ({
                            ...p,
                            primaryColor: preset.primaryColor,
                            secondaryColor: preset.secondaryColor,
                            accentColor: preset.accentColor,
                          }))
                        }
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#141210] hover:bg-[#1F1C19] border border-[#5A5759]/40 hover:border-[#BC9368]/60 text-xs text-[#D4D0CD] flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <span className="flex items-center -space-x-1">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.primaryColor }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.accentColor }}
                          />
                        </span>
                        <span>{isAr ? preset.nameAr : preset.nameEn}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary / Secondary / Accent Color Pickers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      key: "primaryColor" as const,
                      labelAr: "اللون الأساسي",
                      labelEn: "Primary Color",
                      testId: "brand-kit-primary-color",
                    },
                    {
                      key: "secondaryColor" as const,
                      labelAr: "لون الخلفية",
                      labelEn: "Secondary Surface",
                      testId: "brand-kit-secondary-color",
                    },
                    {
                      key: "accentColor" as const,
                      labelAr: "اللون المميز",
                      labelEn: "Accent Highlight",
                      testId: "brand-kit-accent-color",
                    },
                  ].map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#D4D0CD]">
                        {isAr ? field.labelAr : field.labelEn}
                      </label>
                      <div className="flex items-center gap-2 min-h-[44px] px-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50">
                        <input
                          type="color"
                          data-testid={field.testId}
                          value={brandKitDraft[field.key]}
                          onChange={(e) =>
                            setBrandKitDraft((p) => ({
                              ...p,
                              [field.key]: e.target.value,
                            }))
                          }
                          className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={brandKitDraft[field.key]}
                          onChange={(e) =>
                            setBrandKitDraft((p) => ({
                              ...p,
                              [field.key]: e.target.value,
                            }))
                          }
                          className="w-full bg-transparent text-xs font-mono text-[#FFFFFF] outline-none uppercase"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Typography & Bilingual Taglines */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {isAr ? "نمط الخط المعتمد" : "Executive Typography"}
                    </label>
                    <select
                      value={brandKitDraft.typography}
                      onChange={(e) =>
                        setBrandKitDraft((p) => ({
                          ...p,
                          typography: e.target.value,
                        }))
                      }
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] outline-none"
                    >
                      <option value="amiri-tajawal">
                        {isAr
                          ? "الأميري الكلاسيكي + تجوال (تراثي فاخر)"
                          : "Amiri Calligraphic + Tajawal (Royal Heritage)"}
                      </option>
                      <option value="cormorant-inter">
                        {isAr
                          ? "كورمورانت + إنتر (قمم ومؤتمرات دولية)"
                          : "Cormorant Garamond + Inter (International Summit)"}
                      </option>
                      <option value="modern-exec">
                        {isAr
                          ? "تجوال هندسي حديث (شركات وتقنية)"
                          : "Modern Geometric Executive"}
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {isAr ? "الشعار اللفظي (عربي)" : "Brand Tagline (AR)"}
                    </label>
                    <input
                      type="text"
                      value={brandKitDraft.taglineAr}
                      onChange={(e) =>
                        setBrandKitDraft((p) => ({
                          ...p,
                          taglineAr: e.target.value,
                        }))
                      }
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {isAr ? "الشعار اللفظي (إنجليزي)" : "Brand Tagline (EN)"}
                    </label>
                    <input
                      type="text"
                      value={brandKitDraft.taglineEn}
                      onChange={(e) =>
                        setBrandKitDraft((p) => ({
                          ...p,
                          taglineEn: e.target.value,
                        }))
                      }
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] outline-none"
                    />
                  </div>
                </div>

                {/* Actions: Save & Apply to Studio */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-[#1B1B1B]">
                  <button
                    type="button"
                    disabled={isSyncing}
                    data-testid="save-brand-kit-btn"
                    onClick={handleSaveBrandKit}
                    className="min-h-[46px] px-6 py-3 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_6px_22px_rgba(188,147,104,0.3)]"
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {isAr ? "حفظ وتفعيل الهوية الذكية" : "Save AI Brand Kit"}
                    </span>
                  </button>

                  <Link
                    href="/#studio"
                    data-testid="apply-brand-to-studio-cta"
                    onClick={() => persistBrandKitLocally(brandKitDraft)}
                    className="min-h-[46px] px-6 py-3 rounded-xl bg-[#141210] hover:bg-[#1E1C1A] border border-[#BC9368]/50 text-[#D5B490] hover:text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-[#BC9368]" />
                    <span>
                      {isAr
                        ? "تطبيق الهوية على الاستوديو الآن"
                        : "Apply Brand Identity to Studio"}
                    </span>
                    <ArrowIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Real-Time Live VIP Card Mockup */}
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#D5B490] uppercase tracking-wider">
                    {isAr
                      ? "معاينة بطاقة VIP الحية (Real-Time)"
                      : "Live Real-Time VIP Card Mockup"}
                  </span>
                  <div className="inline-flex p-1 rounded-xl bg-[#141210] border border-[#5A5759]/40">
                    <button
                      type="button"
                      onClick={() => setMockupMode("dark")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        mockupMode === "dark"
                          ? "bg-[#BC9368] text-[#0C0A0A]"
                          : "text-[#ABA49D]"
                      }`}
                    >
                      {isAr ? "ليلي" : "Dark"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMockupMode("ivory")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        mockupMode === "ivory"
                          ? "bg-[#EAE3D9] text-[#141210]"
                          : "text-[#ABA49D]"
                      }`}
                    >
                      {isAr ? "عاجي" : "Ivory"}
                    </button>
                  </div>
                </div>

                <div
                  data-testid="brand-kit-live-mockup"
                  className="rounded-3xl p-6 sm:p-8 border-2 relative overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.65)] transition-all duration-300"
                  style={{
                    background:
                      mockupMode === "dark"
                        ? `linear-gradient(145deg, ${brandKitDraft.secondaryColor || "#171412"} 0%, #0C0A0A 100%)`
                        : "linear-gradient(145deg, #FAF6EE 0%, #EFE6D5 100%)",
                    borderColor: brandKitDraft.primaryColor || "#BC9368",
                    color: mockupMode === "dark" ? "#FFFFFF" : "#1B1815",
                  }}
                >
                  {/* Decorative foil corner glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -end-16 w-48 h-48 rounded-full blur-2xl opacity-30"
                    style={{ backgroundColor: brandKitDraft.accentColor }}
                  />

                  <div className="relative space-y-6 text-center">
                    {/* Live Logo Badge */}
                    <div className="flex justify-center">
                      <div
                        className="w-16 h-16 rounded-2xl border flex items-center justify-center overflow-hidden shadow-lg"
                        style={{
                          borderColor: brandKitDraft.primaryColor,
                          backgroundColor:
                            mockupMode === "dark"
                              ? "rgba(255,255,255,0.04)"
                              : "rgba(20,18,16,0.06)",
                        }}
                      >
                        {brandKitDraft.logoUrl ? (
                          <img
                            data-testid="brand-kit-mockup-logo"
                            src={brandKitDraft.logoUrl}
                            alt={brandKitDraft.organizationName}
                            className="w-full h-full object-contain p-1.5"
                          />
                        ) : (
                          <Crown
                            className="w-7 h-7"
                            style={{ color: brandKitDraft.primaryColor }}
                          />
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span
                        className="inline-flex px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border"
                        style={{
                          color:
                            mockupMode === "dark"
                              ? brandKitDraft.accentColor
                              : brandKitDraft.primaryColor,
                          borderColor: brandKitDraft.primaryColor,
                        }}
                      >
                        {isAr ? "دعوة كبار الشخصيات • VIP" : "VIP EXECUTIVE INVITATION"}
                      </span>

                      <h3
                        className={`text-xl sm:text-2xl font-bold leading-snug ${
                          brandKitDraft.typography === "amiri-tajawal"
                            ? "font-amiri"
                            : ""
                        }`}
                      >
                        {brandKitDraft.organizationName ||
                          "INVAILIX Executive Circle"}
                      </h3>

                      <p
                        className="text-xs leading-relaxed"
                        style={{
                          color:
                            mockupMode === "dark" ? "#D4D0CD" : "#4A433C",
                        }}
                      >
                        {isAr
                          ? brandKitDraft.taglineAr
                          : brandKitDraft.taglineEn}
                      </p>
                    </div>

                    <div
                      className="h-px w-2/3 mx-auto opacity-50"
                      style={{ backgroundColor: brandKitDraft.primaryColor }}
                    />

                    <div className="grid grid-cols-2 gap-3 text-start text-xs">
                      <div
                        className="rounded-xl p-3 border"
                        style={{
                          borderColor: `${brandKitDraft.primaryColor}45`,
                          backgroundColor:
                            mockupMode === "dark"
                              ? "rgba(255,255,255,0.03)"
                              : "rgba(0,0,0,0.03)",
                        }}
                      >
                        <div className="opacity-70 text-[10px]">
                          {isAr ? "الطاولة التنفيذية" : "VIP Table"}
                        </div>
                        <div
                          className="font-bold mt-0.5 tabular-nums"
                          style={{
                            color:
                              mockupMode === "dark"
                                ? brandKitDraft.accentColor
                                : brandKitDraft.primaryColor,
                          }}
                        >
                          {isAr ? "جناح القمة • T-01" : "Summit Suite • T-01"}
                        </div>
                      </div>
                      <div
                        className="rounded-xl p-3 border"
                        style={{
                          borderColor: `${brandKitDraft.primaryColor}45`,
                          backgroundColor:
                            mockupMode === "dark"
                              ? "rgba(255,255,255,0.03)"
                              : "rgba(0,0,0,0.03)",
                        }}
                      >
                        <div className="opacity-70 text-[10px]">
                          {isAr ? "بوابة الدخول" : "Gate Access"}
                        </div>
                        <div className="font-bold mt-0.5 flex items-center gap-1">
                          <QrCode
                            className="w-3.5 h-3.5"
                            style={{ color: brandKitDraft.primaryColor }}
                          />
                          <span>VIP Gate A</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================================================================
              TAB 3: الاشتراكات الشهرية والسنوية وحدود الاستخدام
             ================================================================ */}
          {activeTab === "subscriptions" && (
            <section
              data-testid="circle-panel-subscriptions"
              className="space-y-8"
            >
              {/* Usage Quota Progress Bars */}
              <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#FFFFFF]">
                      {isAr
                        ? "حدود الاستخدام المؤسسية الحالية"
                        : "Current Organization Usage & Quotas"}
                    </h2>
                    <p className="text-xs text-[#ABA49D]">
                      {isAr
                        ? `الباقة النشطة: ${activePlanMeta.name} • دورة الفوترة: ${
                            circleData.billingCycle === "ANNUAL"
                              ? "سنوي"
                              : "شهري"
                          }`
                        : `Active tier: ${activePlanMeta.name} • Cycle: ${circleData.billingCycle}`}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/50 border border-emerald-500/40 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{circleData.subscription.status || "ACTIVE"}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      id: "events",
                      labelAr: "الفعاليات الرسمية",
                      labelEn: "Formal Events",
                      used: circleData.usage.eventsUsed,
                      limit: circleData.usage.eventsLimit,
                    },
                    {
                      id: "vip-seats",
                      labelAr: "مقاعد كبار الشخصيات",
                      labelEn: "VIP Seats",
                      used: circleData.usage.vipSeatsUsed,
                      limit: circleData.usage.vipSeatsLimit,
                    },
                    {
                      id: "ai-credits",
                      labelAr: "رصيد الذكاء الاصطناعي",
                      labelEn: "AI Credits Balance",
                      used: circleData.usage.aiCreditsBalance,
                      limit: Math.max(
                        activePlanMeta.aiCreditsIncluded,
                        circleData.usage.aiCreditsBalance,
                        100
                      ),
                    },
                    {
                      id: "networking-cards",
                      labelAr: "بطاقات التعارف النشطة",
                      labelEn: "Networking Cards",
                      used: circleData.usage.networkingCardsCount,
                      limit: 100,
                    },
                  ].map((meter) => {
                    const pct = Math.min(
                      100,
                      Math.max(
                        6,
                        Math.round((meter.used / Math.max(1, meter.limit)) * 100)
                      )
                    );
                    return (
                      <div
                        key={meter.id}
                        className="rounded-xl bg-[#161412] border border-[#5A5759]/25 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#D4D0CD]">
                            {isAr ? meter.labelAr : meter.labelEn}
                          </span>
                          <span className="font-bold text-[#D5B490] tabular-nums">
                            {meter.used.toLocaleString()} /{" "}
                            {meter.limit.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-[#2A2725] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#977351] via-[#BC9368] to-[#D5B490] transition-all duration-700 ease-out"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-[#ABA49D] tabular-nums">
                          {pct}%{" "}
                          {meter.id === "ai-credits"
                            ? isAr
                              ? "متاح"
                              : "available"
                            : isAr
                            ? "مستخدم"
                            : "used"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Animated Billing Toggle: شهري / سنوي — وفّر 17% */}
              <div className="flex flex-col items-center gap-3 text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-[#FFFFFF]">
                  {isAr
                    ? "اختر خطة الاشتراك المؤسسي المناسبة"
                    : "Choose Your Corporate Circle Subscription"}
                </h3>
                <div
                  data-testid="subscription-billing-toggle"
                  className="inline-flex p-1.5 rounded-2xl bg-[#141210] border border-[#BC9368]/35 shadow-inner"
                >
                  <button
                    type="button"
                    data-testid="billing-cycle-monthly"
                    onClick={() => setSelectedBillingCycle("MONTHLY")}
                    className={`min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      selectedBillingCycle === "MONTHLY"
                        ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                        : "text-[#D4D0CD] hover:text-white"
                    }`}
                  >
                    {isAr ? "اشتراك شهري" : "Monthly Billing"}
                  </button>
                  <button
                    type="button"
                    data-testid="billing-cycle-annual"
                    onClick={() => setSelectedBillingCycle("ANNUAL")}
                    className={`min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
                      selectedBillingCycle === "ANNUAL"
                        ? "bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] shadow-md"
                        : "text-[#D4D0CD] hover:text-white"
                    }`}
                  >
                    <span>
                      {isAr
                        ? "سنوي — وفّر 17% تقريباً"
                        : "Annual — Save ~17%"}
                    </span>
                    <Zap className="w-3.5 h-3.5" />
                  </button>
                </div>
                {circleData.taxProfile?.vatRegistered && (
                  <div
                    data-testid="tax-inclusive-notice"
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-xs font-bold text-emerald-300"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isAr
                        ? "الأسعار شاملة ضريبة القيمة المضافة"
                        : "Prices include 15% VAT"}
                    </span>
                  </div>
                )}
              </div>

              {/* 3 B2B Plan Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {circleData.plans.map((plan) => {
                  const isEnterpriseQuote =
                    plan.pricingMode === "CUSTOM_QUOTE" ||
                    plan.code === "CIRCLE_ENTERPRISE";
                  const isCurrent =
                    !isEnterpriseQuote &&
                    circleData.planTier === plan.code &&
                    circleData.billingCycle === selectedBillingCycle;
                  const price =
                    selectedBillingCycle === "ANNUAL"
                      ? plan.annualPriceSar
                      : plan.monthlyPriceSar;
                  const effectiveMonthly =
                    selectedBillingCycle === "ANNUAL"
                      ? Math.round(plan.annualPriceSar / 12)
                      : plan.monthlyPriceSar;

                  return (
                    <div
                      key={plan.code}
                      data-testid={`circle-plan-card-${plan.code}`}
                      className={`rounded-3xl bg-[#252322] p-6 sm:p-7 flex flex-col justify-between relative transition-all duration-300 hover:-translate-y-1 ${
                        plan.recommended
                          ? "border-2 border-[#BC9368] shadow-[0_18px_50px_rgba(188,147,104,0.22)]"
                          : "border border-[#5A5759]/35 hover:border-[#BC9368]/60"
                      }`}
                    >
                      {plan.recommended && (
                        <div className="absolute -top-3.5 start-6 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] text-[11px] font-bold">
                          {isAr ? plan.badgeAr : plan.badgeEn}
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xl font-bold text-[#FFFFFF]">
                            {plan.name}
                          </h4>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#171513] border border-[#BC9368]/30 text-[11px] font-semibold text-[#D5B490]">
                            {isAr ? plan.badgeAr : plan.badgeEn}
                          </span>
                        </div>

                        <p className="text-xs text-[#ABA49D] leading-relaxed min-h-[36px]">
                          {isAr ? plan.descriptionAr : plan.descriptionEn}
                        </p>

                        <div className="py-3 border-y border-[#1B1B1B]">
                          {isEnterpriseQuote ? (
                            <>
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                                  {isAr ? "حسب الاتفاق" : "Custom Quote"}
                                </span>
                                <span className="text-xs text-[#D5B490] font-semibold">
                                  {isAr ? "اتفاقية مؤسسية مخصصة" : "Tailored Agreement"}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#E5C794] mt-1.5 font-semibold tabular-nums">
                                {isAr
                                  ? `الاشتراك السنوي يبدأ من ${plan.annualPriceSar.toLocaleString()} ريال`
                                  : `Annual subscription starts from ${plan.annualPriceSar.toLocaleString()} SAR`}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-baseline gap-2">
                                <span className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] tabular-nums">
                                  {price.toLocaleString()}
                                </span>
                                <span className="text-xs text-[#D5B490] font-semibold">
                                  {isAr
                                    ? selectedBillingCycle === "ANNUAL"
                                      ? "ريال / سنوياً"
                                      : "ريال / شهرياً"
                                    : selectedBillingCycle === "ANNUAL"
                                    ? "SAR / year"
                                    : "SAR / month"}
                                </span>
                              </div>
                              {selectedBillingCycle === "ANNUAL" && (
                                <div className="text-[11px] text-emerald-300 mt-1 tabular-nums">
                                  {isAr
                                    ? `يعادل ${effectiveMonthly.toLocaleString()} ر.س شهرياً (التوفير السنوي 17% تقريباً)`
                                    : `Equivalent to ${effectiveMonthly.toLocaleString()} SAR/mo (~17% annual savings)`}
                                </div>
                              )}
                            </>
                          )}
                          {circleData.taxProfile?.vatRegistered && !isEnterpriseQuote && (
                            <div className="text-[10px] text-[#ABA49D] mt-1">
                              {isAr
                                ? "شامل ضريبة القيمة المضافة (15%)"
                                : "Includes 15% VAT"}
                            </div>
                          )}
                        </div>

                        <ul className="space-y-2.5 text-xs text-[#D4D0CD]">
                          {(isAr ? plan.featuresAr : plan.featuresEn).map(
                            (feat, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Check className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>

                      {isEnterpriseQuote ? (
                        <Link
                          href={`/contact?plan=CIRCLE_ENTERPRISE&cycle=${selectedBillingCycle}`}
                          data-testid="request-quote-btn-CIRCLE_ENTERPRISE"
                          className="mt-6 w-full min-h-[46px] px-4 py-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-[#2D261F] to-[#1A1612] hover:from-[#3A3026] hover:to-[#241E18] border border-[#BC9368]/65 text-[#E5C794] shadow-md"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{isAr ? "طلب عرض سعر" : "Request Quote"}</span>
                          <ArrowIcon className="w-4 h-4" />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled={isSyncing || isCurrent}
                          data-testid={`switch-plan-btn-${plan.code}`}
                          onClick={() => handleSwitchSubscription(plan)}
                          className={`mt-6 w-full min-h-[46px] px-4 py-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            isCurrent
                              ? "bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 cursor-default"
                              : plan.recommended
                              ? "bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] hover:brightness-105 shadow-lg"
                              : "bg-[#171513] hover:bg-[#2E2B29] border border-[#BC9368]/45 text-[#FFFFFF]"
                          }`}
                        >
                          {isCurrent ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>
                                {isAr ? "الاشتراك النشط حالياً" : "Current Active Plan"}
                              </span>
                            </>
                          ) : (
                            <>
                              <TrendingUp className="w-4 h-4" />
                              <span>
                                {isAr
                                  ? "تفعيل / ترقية الاشتراك"
                                  : "Activate / Upgrade Plan"}
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Electronic Invoice Preview Card for Active / Selected Plan */}
              {(() => {
                const selectedFixedPlan =
                  circleData.plans.find(
                    (p) =>
                      p.code === circleData.planTier &&
                      p.pricingMode !== "CUSTOM_QUOTE"
                  ) ??
                  circleData.plans.find((p) => p.code === "CIRCLE_GROWTH") ??
                  circleData.plans[0]!;
                const selectedPriceSar =
                  selectedBillingCycle === "ANNUAL"
                    ? selectedFixedPlan.annualPriceSar
                    : selectedFixedPlan.monthlyPriceSar;
                const vatRegistered = Boolean(
                  circleData.taxProfile?.vatRegistered
                );
                const taxRatePercent =
                  circleData.taxProfile?.vatRatePercent ?? 15;
                const invBreakdown = computeInclusiveVatBreakdown({
                  grossMinor: selectedPriceSar * 100,
                  vatRegistered,
                  vatRatePercent: taxRatePercent,
                });
                const checkoutCycle =
                  selectedBillingCycle === "ANNUAL" ? "YEARLY" : "MONTHLY";

                return (
                  <div
                    data-testid="circle-electronic-invoice-preview"
                    className="rounded-2xl bg-[#181614] border border-[#BC9368]/35 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <FileText className="w-4 h-4 text-[#BC9368]" />
                        <h4 className="text-sm sm:text-base font-bold text-white">
                          {isAr
                            ? `معاينة الفاتورة الإلكترونية — ${selectedFixedPlan.name}`
                            : `Electronic Invoice Breakdown — ${selectedFixedPlan.name}`}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#252322] border border-[#BC9368]/40 text-[#D5B490]">
                          {vatRegistered
                            ? isAr
                              ? "الأسعار شاملة ضريبة القيمة المضافة"
                              : "Prices include 15% VAT"
                            : isAr
                            ? "قبل التسجيل الضريبي (0% ضريبة)"
                            : "Pre-Tax Registration (0% VAT)"}
                        </span>
                      </div>
                      <p className="text-xs text-[#ABA49D]">
                        {isAr
                          ? "توضح الفاتورة الإلكترونية قيمة الاشتراك قبل الضريبة، وقيمة ضريبة القيمة المضافة (15% عند التفعيل من لوحة الإدارة)، والإجمالي المستحق."
                          : "Itemized e-invoice showing pre-tax subscription fee, 15% VAT (once tax registration is enabled in Admin), and total due."}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                        <div className="rounded-xl bg-[#252322] border border-white/10 p-3">
                          <div className="text-[11px] text-[#ABA49D]">
                            {isAr
                              ? "قيمة الاشتراك قبل الضريبة"
                              : "Pre-Tax Subscription"}
                          </div>
                          <div
                            data-testid="circle-invoice-subtotal"
                            className="text-sm sm:text-base font-bold text-white font-mono mt-0.5 tabular-nums"
                          >
                            {invBreakdown.subtotalSar.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            {isAr ? "ر.س" : "SAR"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-[#252322] border border-white/10 p-3">
                          <div className="text-[11px] text-[#ABA49D]">
                            {isAr
                              ? `ضريبة القيمة المضافة (${invBreakdown.vatRatePercent}%)`
                              : `VAT (${invBreakdown.vatRatePercent}%)`}
                          </div>
                          <div
                            data-testid="circle-invoice-vat"
                            className="text-sm sm:text-base font-bold text-[#E5C794] font-mono mt-0.5 tabular-nums"
                          >
                            {invBreakdown.vatSar.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            {isAr ? "ر.س" : "SAR"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-[#252322] border border-[#BC9368]/45 p-3">
                          <div className="text-[11px] text-[#D5B490]">
                            {isAr ? "الإجمالي في الفاتورة" : "Invoice Total"}
                          </div>
                          <div
                            data-testid="circle-invoice-total"
                            className="text-sm sm:text-base font-bold text-emerald-300 font-mono mt-0.5 tabular-nums"
                          >
                            {invBreakdown.totalSar.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            {isAr ? "ر.س" : "SAR"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col gap-2">
                      <Link
                        href={`/checkout?plan=${selectedFixedPlan.code}&billingCycle=${checkoutCycle}`}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] text-xs font-bold inline-flex items-center justify-center gap-2 hover:brightness-105 shadow-md"
                      >
                        <FileText className="w-4 h-4" />
                        <span>
                          {isAr
                            ? "إصدار الفاتورة الرسمية والدفع"
                            : "Proceed to Official E-Invoice"}
                        </span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })()}

              {/* AI Credits Wallet Breakdown, Monthly Renewal Notice, Pre-Execution Costs & Top-Up Packs */}
              {(() => {
                const walletQuota = Math.max(
                  1,
                  planQuotasMap[circleData.planTier as BusinessCirclePlanCode] ??
                    monthlyCreditsQuota
                );
                const walletTotalPool = Math.max(
                  walletQuota + creditsTopUpAdded,
                  circleData.usage.aiCreditsBalance
                );
                const lowAlert = computeAiLowCreditAlert({
                  remainingCredits: circleData.usage.aiCreditsBalance,
                  monthlyQuota: walletQuota,
                  thresholdPct: lowCreditThresholdPct,
                });

                return (
                  <div
                    data-testid="circle-ai-wallet-section"
                    className="space-y-6"
                  >
                    {/* Low-Credit Warning Alert */}
                    {lowAlert.isLow && (
                      <div
                        data-testid="low-credit-alert-banner"
                        className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          lowAlert.isDepleted
                            ? "bg-red-950/40 border-red-500/50 text-red-200"
                            : "bg-amber-950/40 border-amber-500/50 text-amber-200"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold">
                          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                          <span>
                            {isAr ? lowAlert.messageAr : lowAlert.messageEn}
                          </span>
                        </div>
                        <a
                          href="#ai-topup-packs"
                          className="shrink-0 min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 text-[#0C0A0A] text-xs font-bold inline-flex items-center justify-center"
                        >
                          {isAr ? "شحن رصيد إضافي الآن" : "Top Up Credits Now"}
                        </a>
                      </div>
                    )}

                    {/* Consumed vs Remaining Wallet Overview */}
                    <div className="rounded-3xl bg-[#252322] border border-[#BC9368]/35 p-5 sm:p-7 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                            <Coins className="w-5 h-5 text-[#BC9368]" />
                            <span>
                              {isAr
                                ? "محفظة رصيد الذكاء الاصطناعي وتكلفة الخدمات"
                                : "AI Credits Wallet, Monthly Renewal & Pre-Execution Costs"}
                            </span>
                          </h3>
                          <p className="text-xs text-[#ABA49D] mt-1">
                            {isAr
                              ? `يتجدد الرصيد الشهري (${walletQuota.toLocaleString()} نقطة) تلقائياً كل شهر حتى للمشتركين سنوياً · موعد التجديد القادم: ${nextMonthlyRenewalAt}`
                              : `Monthly quota (${walletQuota.toLocaleString()} credits) renews every month even for annual plans · Next renewal: ${nextMonthlyRenewalAt}`}
                          </p>
                        </div>
                        <span
                          data-testid="annual-monthly-renewal-badge"
                          className="shrink-0 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-xs font-bold text-emerald-300"
                        >
                          {isAr
                            ? "✓ تجديد شهري تلقائي حتى للاشتراك السنوي"
                            : "✓ Renews Monthly Even on Annual Plan"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="rounded-2xl bg-[#161412] border border-[#5A5759]/30 p-4">
                          <div className="text-[11px] text-[#ABA49D]">
                            {isAr ? "الحصة الشهرية للباقة" : "Monthly Quota"}
                          </div>
                          <div
                            data-testid="wallet-monthly-quota"
                            className="text-xl font-black text-white mt-1 tabular-nums"
                          >
                            {walletQuota.toLocaleString()}{" "}
                            <span className="text-xs text-[#BC9368]">
                              {isAr ? "نقطة/شهر" : "pts/mo"}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-[#161412] border border-[#5A5759]/30 p-4">
                          <div className="text-[11px] text-[#ABA49D]">
                            {isAr ? "الرصيد المستهلك" : "Credits Consumed"}
                          </div>
                          <div
                            data-testid="wallet-credits-consumed"
                            className="text-xl font-black text-amber-300 mt-1 tabular-nums"
                          >
                            {creditsConsumed.toLocaleString()}{" "}
                            <span className="text-xs text-[#ABA49D]">
                              {isAr ? "نقطة" : "pts"}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-[#161412] border border-[#BC9368]/45 p-4">
                          <div className="text-[11px] text-[#D5B490]">
                            {isAr ? "الرصيد المتبقي المتاح" : "Credits Remaining"}
                          </div>
                          <div
                            data-testid="wallet-credits-remaining"
                            className="text-xl font-black text-emerald-300 mt-1 tabular-nums"
                          >
                            {circleData.usage.aiCreditsBalance.toLocaleString()}{" "}
                            <span className="text-xs text-[#D5B490]">
                              {isAr ? "نقطة" : "pts"}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-[#161412] border border-[#5A5759]/30 p-4">
                          <div className="text-[11px] text-[#ABA49D]">
                            {isAr ? "الرصيد الإضافي المشحون" : "Top-Up Added"}
                          </div>
                          <div
                            data-testid="wallet-topup-added"
                            className="text-xl font-black text-[#D5B490] mt-1 tabular-nums"
                          >
                            +{creditsTopUpAdded.toLocaleString()}{" "}
                            <span className="text-xs text-[#ABA49D]">
                              {isAr ? "من إجمالي " + walletTotalPool : "of " + walletTotalPool}
                            </span>
                          </div>
                        </div>
                      </div>

                      {lastAiActionNotice && (
                        <div
                          data-testid="ai-action-feedback-banner"
                          className="rounded-xl bg-[#161412] border border-[#BC9368]/40 p-3 text-xs text-[#F5EFEA]"
                        >
                          {lastAiActionNotice}
                        </div>
                      )}

                      {/* Service Points Matrix + Pre-Execution Cost & Zero-Deduct Protection */}
                      <div
                        data-testid="ai-service-cost-matrix"
                        className="space-y-3 pt-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-[#F5EFEA]">
                            {isAr
                              ? "جدول استهلاك النقاط قبل تنفيذ عملية التوليد (شفافية كاملة)"
                              : "Pre-Execution AI Service Cost Schedule"}
                          </h4>
                          <span className="text-[11px] text-[#D5B490]">
                            {isAr
                              ? "لا يُخصم أي رصيد عند فشل التوليد تقنياً أو عند التعديل اليدوي"
                              : "0 credits deducted on technical failure or manual edit"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {DEFAULT_AI_SERVICE_SPECS.filter(
                            (s) => s.isPrimaryBusinessCircleMetric
                          ).map((spec) => {
                            const liveCost =
                              serviceCostsMap[spec.key] ?? spec.credits;
                            return (
                              <div
                                key={spec.key}
                                data-testid={`service-cost-card-${spec.key}`}
                                className="rounded-2xl bg-[#161412] border border-[#5A5759]/30 p-4 flex flex-col justify-between gap-3"
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs sm:text-sm font-bold text-white">
                                      {isAr ? spec.labelAr : spec.labelEn}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#BC9368]/20 border border-[#BC9368]/50 text-[11px] font-black text-[#FDE68A] tabular-nums shrink-0">
                                      {liveCost}{" "}
                                      {isAr ? "نقاط" : "pts"}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-[#ABA49D] leading-relaxed">
                                    {isAr ? spec.descriptionAr : spec.descriptionEn}
                                  </p>
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                                  <button
                                    type="button"
                                    disabled={isSyncing}
                                    data-testid={`test-ai-exec-btn-${spec.key}`}
                                    onClick={() =>
                                      handleExecuteProtectedAiAction(spec.key, false)
                                    }
                                    className="px-3 py-1.5 rounded-lg bg-[#252322] hover:bg-[#BC9368] text-[#D5B490] hover:text-[#0C0A0A] border border-[#BC9368]/40 text-[11px] font-bold transition cursor-pointer"
                                  >
                                    {isAr
                                      ? `تنفيذ (${liveCost} ${liveCost === 1 ? "نقطة" : "نقاط"})`
                                      : `Run (${liveCost} pts)`}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSyncing}
                                    data-testid={`test-ai-fail-safe-btn-${spec.key}`}
                                    onClick={() =>
                                      handleExecuteProtectedAiAction(spec.key, true)
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-[#1F1A1A] hover:bg-red-950/50 text-[#ABA49D] hover:text-red-200 border border-white/10 text-[10px] font-semibold transition cursor-pointer"
                                  >
                                    {isAr ? "اختبار حماية الفشل (0 خصم)" : "Fail-Safe Test"}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Zero-Cost Guarantees Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                          {ZERO_COST_MANUAL_OPERATIONS.map((freeOp) => (
                            <div
                              key={freeOp.key}
                              data-testid={`zero-cost-policy-${freeOp.key}`}
                              className="rounded-xl bg-emerald-950/25 border border-emerald-500/30 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="text-emerald-200 font-semibold">
                                {isAr ? freeOp.labelAr : freeOp.labelEn}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">
                                0 {isAr ? "نقاط" : "pts"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Extra AI Credits Top-Up Packs */}
                    <div
                      id="ai-topup-packs"
                      data-testid="ai-topup-packs-section"
                      className="rounded-3xl bg-[#252322] border border-[#BC9368]/35 p-5 sm:p-7 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {isAr
                              ? "شراء رصيد ذكاء اصطناعي إضافي (Top-Up Packs)"
                              : "Purchase Extra AI Credit Top-Up Packs"}
                          </h3>
                          <p className="text-xs text-[#ABA49D]">
                            {isAr
                              ? "تُضاف فوراً إلى محفظتك عند نفاد الرصيد الشهري وتخضع لنفس الإعدادات الضريبية."
                              : "Added instantly to your wallet whenever you need extra capacity."}
                          </p>
                        </div>
                        {circleData.taxProfile?.vatRegistered && (
                          <span className="px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-[11px] font-bold text-emerald-300">
                            {isAr ? "الأسعار شاملة ضريبة القيمة المضافة" : "Prices include 15% VAT"}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {topUpPacks.map((pack) => {
                          const vatSplit = computeInclusiveVatBreakdown({
                            grossMinor: pack.priceMinor || Math.round(pack.priceSar * 100),
                            vatRegistered: Boolean(circleData.taxProfile?.vatRegistered),
                            vatRatePercent: circleData.taxProfile?.vatRatePercent ?? 15,
                          });
                          return (
                            <div
                              key={pack.code}
                              data-testid={`topup-pack-card-${pack.code}`}
                              className={`rounded-2xl bg-[#161412] p-5 flex flex-col justify-between gap-4 border ${
                                pack.popular
                                  ? "border-[#BC9368]"
                                  : "border-[#5A5759]/35"
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#BC9368]/20 text-[#D5B490]">
                                    {isAr ? pack.badgeAr : pack.badgeEn}
                                  </span>
                                  <span className="text-xs font-mono text-[#ABA49D]">
                                    {(pack.priceSar / Math.max(1, pack.credits)).toFixed(2)}{" "}
                                    {isAr ? "ر.س/نقطة" : "SAR/pt"}
                                  </span>
                                </div>
                                <div className="text-base font-bold text-white">
                                  {isAr ? pack.nameAr : pack.nameEn}
                                </div>
                                <div className="text-2xl font-black text-[#D5B490] tabular-nums">
                                  {pack.priceSar.toLocaleString()}{" "}
                                  <span className="text-xs font-semibold text-[#ABA49D]">
                                    {isAr ? "ر.س" : "SAR"}
                                  </span>
                                </div>
                                {circleData.taxProfile?.vatRegistered && (
                                  <div className="text-[10px] text-[#ABA49D] font-mono">
                                    {isAr
                                      ? `قبل الضريبة ${vatSplit.subtotalSar.toFixed(2)} + ضريبة ${vatSplit.vatSar.toFixed(2)} ر.س`
                                      : `Excl. VAT ${vatSplit.subtotalSar.toFixed(2)} + VAT ${vatSplit.vatSar.toFixed(2)}`}
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                disabled={isSyncing}
                                data-testid={`buy-topup-btn-${pack.code}`}
                                onClick={() => handlePurchaseTopUpPack(pack)}
                                className="w-full min-h-[42px] rounded-xl bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] text-xs font-extrabold hover:brightness-105 transition cursor-pointer"
                              >
                                {isAr
                                  ? `شحن +${pack.credits.toLocaleString()} نقطة الآن`
                                  : `Top Up +${pack.credits.toLocaleString()} Credits`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {/* ================================================================
              TAB 4: بطاقات التعارف والتعارف المهني الذكي
             ================================================================ */}
          {activeTab === "smart-networking" && (
            <section
              data-testid="circle-panel-smart-networking"
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* 3D Glassmorphic Digital Business Card Preview */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-lg font-bold text-[#FFFFFF] flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-[#BC9368]" />
                      <span>
                        {isAr
                          ? "بطاقة التعارف الرقمية الثلاثية الأبعاد"
                          : "3D Glassmorphic Executive Card"}
                      </span>
                    </h2>
                    <button
                      type="button"
                      data-testid="flip-networking-card-btn"
                      onClick={() => setIsCardFlipped((f) => !f)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#252322] hover:bg-[#2F2C2B] border border-[#BC9368]/40 text-xs font-bold text-[#D5B490] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FlipHorizontal className="w-3.5 h-3.5" />
                      <span>{isAr ? "قلب البطاقة" : "Flip Card"}</span>
                    </button>
                  </div>

                  {/* 3D Perspective Container */}
                  <div
                    className="relative w-full"
                    style={{ perspective: "1200px" }}
                    onMouseMove={handle3DCardMove}
                    onMouseLeave={reset3DCardTilt}
                  >
                    <div
                      data-testid="networking-3d-card"
                      className="relative w-full min-h-[300px] transition-transform duration-500 motion-reduce:transition-none"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: isCardFlipped
                          ? "rotateY(180deg)"
                          : `rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
                      }}
                    >
                      {/* Front Face */}
                      <div
                        className="rounded-3xl p-6 border border-[#BC9368]/45 bg-gradient-to-br from-[#2B2724]/95 via-[#181614]/95 to-[#0D0B0A]/98 backdrop-blur-xl shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col justify-between min-h-[300px] relative overflow-hidden"
                        style={{ backfaceVisibility: "hidden" }}
                      >
                        {/* Traveling Sheen Hover Spotlight */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-45"
                          style={{
                            background: `radial-gradient(circle at ${cardTilt.sx}% ${cardTilt.sy}%, rgba(213, 180, 144, 0.22), transparent 58%)`,
                          }}
                        />

                        <div className="relative flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/35 text-[10px] font-bold text-[#D5B490]">
                              <Award className="w-3 h-3" />
                              <span>{activeNetworkingCard.cardToken || "IBC-VIP"}</span>
                            </span>
                            <h3 className="text-xl font-bold text-[#FFFFFF] truncate pt-1">
                              {activeNetworkingCard.fullName}
                            </h3>
                            <p className="text-xs font-semibold text-[#D5B490]">
                              {activeNetworkingCard.title}
                            </p>
                            <p className="text-xs text-[#ABA49D]">
                              {activeNetworkingCard.company}
                            </p>
                          </div>

                          {/* Deterministic SVG QR Code */}
                          <div
                            data-testid="networking-card-svg-qr"
                            className="p-2 rounded-2xl bg-[#FAF6EE] border border-[#BC9368]/60 shadow-md shrink-0"
                          >
                            <svg
                              width="74"
                              height="74"
                              viewBox="0 0 11 11"
                              role="img"
                              aria-label="Executive QR Pass"
                            >
                              {qrMatrix.map((row, rIdx) =>
                                row.map((filled, cIdx) =>
                                  filled ? (
                                    <rect
                                      key={`${rIdx}-${cIdx}`}
                                      x={cIdx}
                                      y={rIdx}
                                      width="0.92"
                                      height="0.92"
                                      rx="0.12"
                                      fill="#141210"
                                    />
                                  ) : null
                                )
                              )}
                            </svg>
                          </div>
                        </div>

                        <div className="relative space-y-3 pt-4 border-t border-[#FFFFFF]/10">
                          <div className="flex flex-wrap gap-1.5">
                            {activeNetworkingCard.interests.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded-full bg-[#141210]/80 border border-[#5A5759]/40 text-[10px] font-semibold text-[#E4D3C4]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[#ABA49D]">
                            <span className="truncate">{activeNetworkingCard.email}</span>
                            <span className="text-[#BC9368] font-bold shrink-0">
                              INVAILIX CIRCLE
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Back Face */}
                      <div
                        className="absolute inset-0 rounded-3xl p-6 border border-[#BC9368]/50 bg-gradient-to-br from-[#191614] to-[#0C0A09] shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col justify-between min-h-[300px]"
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                        }}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#D5B490]">
                              {isAr ? "نبذة تنفيذية" : "Executive Bio"}
                            </span>
                            <span className="text-[11px] text-[#ABA49D]">
                              {activeNetworkingCard.industry}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
                            {activeNetworkingCard.bio}
                          </p>
                        </div>

                        <div className="space-y-2 text-xs text-[#D4D0CD] border-t border-[#252322] pt-3">
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{activeNetworkingCard.email}</span>
                          </div>
                          <div className="flex items-center gap-2 tabular-nums">
                            <Phone className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{activeNetworkingCard.phone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{activeNetworkingCard.company}</span>
                          </div>
                          {activeNetworkingCard.linkedinUrl && (
                            <div className="flex items-center gap-2">
                              <Linkedin className="w-3.5 h-3.5 text-[#BC9368]" />
                              <span className="truncate">{activeNetworkingCard.linkedinUrl}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Selector Strip */}
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-[#ABA49D] block">
                      {isAr
                        ? "اختر بطاقة عضو لمعاينتها وحساب التوافق:"
                        : "Select a member card to inspect & match:"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {circleData.networkingCards.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedCardId(c.id);
                            setIsCardFlipped(false);
                          }}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            c.id === activeNetworkingCard.id
                              ? "bg-[#BC9368] text-[#0C0A0A] border-[#BC9368]"
                              : "bg-[#252322] text-[#D4D0CD] border-[#5A5759]/35 hover:border-[#BC9368]/50"
                          }`}
                        >
                          {c.fullName}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Add Executive Card Form + Smart Matchmaker Panel */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Smart Matchmaker Panel */}
                  <div
                    data-testid="smart-matchmaker-panel"
                    className="rounded-2xl bg-[#252322] border border-[#BC9368]/35 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF] flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-[#BC9368]" />
                          <span>
                            {isAr
                              ? "محرك التعارف المهني الذكي (Smart Matchmaker)"
                              : "AI Smart Executive Matchmaker"}
                          </span>
                        </h3>
                        <p className="text-xs text-[#ABA49D]">
                          {isAr
                            ? `ترشيحات مرتبة بنسبة التوافق المهني مع ${activeNetworkingCard.fullName}`
                            : `Ranked compatibility matches for ${activeNetworkingCard.fullName}`}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#171513] border border-[#BC9368]/35 text-[11px] font-bold text-[#D5B490] tabular-nums">
                          {smartMatches.length}{" "}
                          {isAr ? "تطابق ذكي" : "Ranked Matches"}
                        </span>
                        <button
                          type="button"
                          disabled={isSyncing}
                          data-testid="run-smart-matchmaker-ai-btn"
                          onClick={() =>
                            handleExecuteProtectedAiAction("SMART_MATCHMAKING", false)
                          }
                          className="min-h-[34px] px-3 py-1 rounded-full bg-[#BC9368]/20 hover:bg-[#BC9368] border border-[#BC9368]/50 text-[11px] font-bold text-[#FDE68A] hover:text-[#0C0A0A] transition cursor-pointer"
                        >
                          {isAr
                            ? `تحليل ذكي (${serviceCostsMap.SMART_MATCHMAKING ?? 1} نقطة)`
                            : `Run AI Match (${serviceCostsMap.SMART_MATCHMAKING ?? 1} pt)`}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {smartMatches.map((match) => {
                        const isConnected = connectedIds.includes(match.id);
                        return (
                          <div
                            key={match.id}
                            data-testid={`smart-match-card-${match.id}`}
                            className="rounded-2xl bg-[#161412] border border-[#5A5759]/30 hover:border-[#BC9368]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-[#FFFFFF]">
                                  {match.fullName}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#BC9368]/20 border border-[#BC9368]/50 text-xs font-extrabold text-[#D5B490] tabular-nums">
                                  {match.compatibility}%{" "}
                                  {isAr ? "توافق" : "Match"}
                                </span>
                              </div>
                              <div className="text-xs text-[#ABA49D]">
                                {match.title} — {match.company}
                              </div>
                              <p className="text-[11px] text-[#D4D0CD]">
                                {isAr ? match.reasonAr : match.reasonEn}
                              </p>
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {match.sharedInterests.map((interest) => (
                                  <span
                                    key={interest}
                                    className="px-2 py-0.5 rounded-full bg-[#252322] border border-[#BC9368]/25 text-[10px] font-semibold text-[#D5B490]"
                                  >
                                    {interest}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setConnectedIds((prev) =>
                                  prev.includes(match.id)
                                    ? prev
                                    : [...prev, match.id]
                                );
                                showToast(
                                  isAr
                                    ? `تم إرسال دعوة تعارف تنفيذي إلى ${match.fullName}`
                                    : `Executive introduction sent to ${match.fullName}!`,
                                  "success"
                                );
                              }}
                              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold shrink-0 inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                isConnected
                                  ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300"
                                  : "bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                              }`}
                            >
                              {isConnected ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>
                                    {isAr ? "تم إرسال الطلب" : "Connected"}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="w-3.5 h-3.5" />
                                  <span>
                                    {isAr ? "طلب تعارف" : "Connect"}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Form to Add Executive Card */}
                  <form
                    onSubmit={handleCreateNetworkingCard}
                    data-testid="networking-card-create-form"
                    className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 sm:p-6 space-y-4"
                  >
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF] flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-[#BC9368]" />
                        <span>
                          {isAr
                            ? "إضافة بطاقة تعارف تنفيذي جديدة"
                            : "Create Executive Networking Card"}
                        </span>
                      </h3>
                      <p className="text-xs text-[#ABA49D]">
                        {isAr
                          ? "أضف بيانات القيادي واهتماماته ليتم تفعيل رمز QR والمطابقة الذكية فوراً."
                          : "Add an executive profile and interests to generate a live QR pass & AI matches."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        data-testid="networking-fullname-input"
                        value={newCardDraft.fullName}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            fullName: e.target.value,
                          }))
                        }
                        placeholder={
                          isAr
                            ? "الاسم الكامل (مثال: د. سلطان القحطاني)"
                            : "Full Name"
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                      <input
                        type="text"
                        required
                        data-testid="networking-title-input"
                        value={newCardDraft.title}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            title: e.target.value,
                          }))
                        }
                        placeholder={
                          isAr
                            ? "المسمى الوظيفي (مثال: الرئيس التنفيذي)"
                            : "Executive Title"
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                      <input
                        type="text"
                        value={newCardDraft.company}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            company: e.target.value,
                          }))
                        }
                        placeholder={isAr ? "الشركة / الجهة" : "Company"}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                      <input
                        type="email"
                        value={newCardDraft.email}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            email: e.target.value,
                          }))
                        }
                        placeholder={isAr ? "البريد التنفيذي" : "Executive Email"}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                      <input
                        type="text"
                        value={newCardDraft.phone}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            phone: e.target.value,
                          }))
                        }
                        placeholder={isAr ? "رقم التواصل" : "Phone Number"}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                      <input
                        type="text"
                        value={newCardDraft.industry}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            industry: e.target.value,
                          }))
                        }
                        placeholder={isAr ? "القطاع" : "Industry"}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#D4D0CD] block">
                        {isAr
                          ? "الاهتمامات التنفيذية (مفصولة بفاصلة)"
                          : "Executive Interests (comma-separated)"}
                      </label>
                      <input
                        type="text"
                        data-testid="networking-interests-input"
                        value={newCardDraft.interestsText}
                        onChange={(e) =>
                          setNewCardDraft((p) => ({
                            ...p,
                            interestsText: e.target.value,
                          }))
                        }
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] outline-none"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {INTEREST_TAG_SUGGESTIONS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              setNewCardDraft((p) => {
                                const current = p.interestsText
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean);
                                if (current.includes(tag)) return p;
                                return {
                                  ...p,
                                  interestsText: [...current, tag].join(", "),
                                };
                              })
                            }
                            className="px-2.5 py-1 rounded-full bg-[#141210] hover:bg-[#1E1C1A] border border-[#5A5759]/35 text-[11px] text-[#D5B490] cursor-pointer"
                          >
                            + {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={newCardDraft.bio}
                      onChange={(e) =>
                        setNewCardDraft((p) => ({ ...p, bio: e.target.value }))
                      }
                      placeholder={
                        isAr
                          ? "نبذة مهنية موجزة..."
                          : "Short executive biography..."
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#141210] border border-[#5A5759]/50 focus:border-[#BC9368] text-sm text-[#FFFFFF] placeholder:text-[#ABA49D]/60 outline-none"
                    />

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSyncing}
                        data-testid="networking-submit-btn"
                        className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>
                          {isAr
                            ? "إصدار البطاقة الذكية"
                            : "Issue Smart Card"}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
