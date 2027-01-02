"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Badge } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Users,
  Award,
  ShieldCheck,
  Heart,
  Navigation,
  Info,
  Camera,
  Shirt,
  Share2,
  Compass,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Download,
  QrCode,
  Briefcase,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { BrandLogo } from "./brand/BrandLogo";
import {
  applyPersonalizationTokens,
  PersonalizationTokens,
  normalizeLayerDocument,
  resolveAnimeStoryboard,
  findWeddingThemeOrNull,
  resolveOpenerVariantMedia,
  buildInvitationRenderData,
} from "@sharrifna/shared";
import {
  RegisteredTemplateShowcase,
  hasRegisteredShowcase,
} from "./invitation/TemplateRegistry";
import { InvitationCanvasCard } from "./InvitationCanvasCard";
import { AddToCalendar } from "./invitation/AddToCalendar";
import { ScrollRevealSection } from "./invitation/ScrollRevealSection";
import { AnimeStoryInvitation } from "./invitation/AnimeStoryInvitation";
import { LivingCinemaHeroFrame } from "./invitation/LivingCinemaHeroFrame";
import { ScratchDateReveal } from "./invitation/ScratchDateReveal";
import { MonthlyWeddingCalendar } from "./invitation/MonthlyWeddingCalendar";
import { VenueRouteMapCard } from "./invitation/VenueRouteMapCard";
import { RoyalMomentsAlbum } from "./invitation/RoyalMomentsAlbum";
import { IslamicBlessingsBanner, resolveOccasionBlessing } from "./invitation/IslamicBlessingsBanner";

export interface InvitationRendererProps {
  event: {
    id: string;
    name: string;
    slug: string;
    eventType: string;
    accessModel: string;
    startDateTime: string | Date;
    endDateTime?: string | Date | null;
    venueName?: string | null;
    venueAddress?: string | null;
    capacity?: number | null;
    themeConfig?: {
      brandLogoUrl?: string | null;
      logoUrl?: string | null;
      brandPrimaryColor?: string | null;
      brandAccentColor?: string | null;
      primaryColor?: string | null;
      accentColor?: string | null;
      brandColors?: {
        primary?: string | null;
        accent?: string | null;
        secondary?: string | null;
      } | null;
    } | null;
    schedules?: Array<{
      id?: string;
      title: string;
      startTime: string;
      endTime?: string;
      description?: string;
    }>;
  };
  brand?: {
    primaryColor?: string | null;
    secondaryColor?: string | null;
    accentColor?: string | null;
    backgroundColor?: string | null;
    textColor?: string | null;
    headingFont?: string | null;
    bodyFont?: string | null;
    backgroundImageUrl?: string | null;
    borderRadiusPreset?: string | null;
    visualStyle?: string | null;
    logoUrl?: string | null;
    brandLogoUrl?: string | null;
    brandColors?: {
      primary?: string | null;
      accent?: string | null;
      secondary?: string | null;
    } | null;
  } | null;
  invitation?: {
    id?: string | null;
    headline?: string | null;
    subheadline?: string | null;
    body?: string | null;
    template?: {
      id?: string;
      slug?: string;
      nameAr?: string;
      nameEn?: string;
      name?: string;
      category?: string;
      layoutSchema?: any;
      styleSchema?: any;
      animationProfile?: string;
      artSvg?: string | null;
      coverSvg?: string | null;
      openerVariant?: string | null;
      heroVideoUrl?: string | null;
    } | null;
    sectionConfig?: any;
    layoutConfig?: any;
    styleConfig?: any;
  } | null;
  guest?: {
    id: string;
    name: string;
    rsvpStatus: string;
    companionsConfirmed?: number;
    companionNames?: string[];
    seating?: {
      tableNumber?: number | null;
      tableName?: string | null;
      seatNumber?: number | null;
      zoneName?: string | null;
    } | null;
  } | null;
  previewTokens?: PersonalizationTokens;
  viewport?: "mobile" | "tablet" | "desktop";
  motionProfile?: "NONE" | "SUBTLE" | "ELEGANT";
  paperMode?: "ivory" | "dark";
  activeOpenerVariant?: string | null;
  hideCountdownScratch?: boolean;
  onRsvpClick?: () => void;
  onDeclineClick?: () => void;
  onRegisterClick?: () => void;
  onBuyTicketsClick?: () => void;
  previewMode?: boolean;
}

interface SectionItem {
  key: string;
  visible: boolean;
  order: number;
}

const DEFAULT_SECTIONS: SectionItem[] = [
  { key: "hero", visible: true, order: 1 },
  { key: "countdown", visible: true, order: 2 },
  { key: "message", visible: true, order: 3 },
  { key: "details", visible: true, order: 4 },
  { key: "calendar", visible: true, order: 5 },
  { key: "schedule", visible: true, order: 6 },
  { key: "hosts", visible: true, order: 7 },
  { key: "dressCode", visible: true, order: 8 },
  { key: "location", visible: true, order: 9 },
  { key: "notes", visible: true, order: 10 },
  { key: "cta", visible: true, order: 11 },
];

export function isCorporateNetworkingEvent(
  eventType?: string | null,
  templateCategory?: string | null
): boolean {
  const combined = `${eventType || ""} ${templateCategory || ""}`.toUpperCase();
  return (
    combined.includes("CONFERENCE") ||
    combined.includes("CORPORATE") ||
    combined.includes("BUSINESS") ||
    combined.includes("EXHIBITION")
  );
}

const DETERMINISTIC_QR_CELLS = [
  1, 1, 1, 0, 1, 1, 1,
  1, 0, 1, 1, 1, 0, 1,
  1, 1, 1, 0, 1, 1, 1,
  0, 1, 0, 1, 0, 1, 0,
  1, 1, 1, 1, 0, 1, 1,
  1, 0, 1, 0, 1, 0, 1,
  1, 1, 1, 0, 1, 1, 1,
] as const;

function CalligraphicSectionDivider({
  label,
  primary,
  surfaceBg,
  accent,
}: {
  label?: string;
  primary: string;
  surfaceBg: string;
  accent: string;
}) {
  return (
    <div
      className="w-full max-w-sm mx-auto flex items-center justify-center gap-2.5 py-0.5 select-none"
      data-testid="calligraphic-section-divider"
      aria-hidden={!label}
    >
      <span
        className="h-px flex-1"
        style={{ background: `linear-gradient(90deg, transparent 0%, ${primary}77 100%)` }}
      />
      <span
        className="w-2 h-2 rotate-45 border shrink-0"
        style={{ borderColor: primary, backgroundColor: surfaceBg }}
      />
      {label && (
        <span
          className="text-xs sm:text-sm font-bold font-amiri tracking-wide px-1 whitespace-nowrap"
          style={{ color: accent }}
        >
          {label}
        </span>
      )}
      <span
        className="w-2 h-2 rotate-45 border shrink-0"
        style={{ borderColor: primary, backgroundColor: surfaceBg }}
      />
      <span
        className="h-px flex-1"
        style={{ background: `linear-gradient(90deg, ${primary}77 0%, transparent 100%)` }}
      />
    </div>
  );
}

export function InvitationRenderer({
  event,
  brand,
  invitation,
  guest,
  previewTokens,
  viewport = "desktop",
  motionProfile: motionOverride,
  paperMode = "dark",
  activeOpenerVariant = null,
  hideCountdownScratch = false,
  onRsvpClick,
  onDeclineClick,
  onRegisterClick,
  onBuyTicketsClick,
  previewMode = false,
}: InvitationRendererProps) {
  const { locale, direction, setLocale } = useDirection();
  const isIvory = paperMode === "ivory";

  // Unified Template Registry resolution (maps all 39 bespoke showcases across
  // preview, studio, and live guest pages /e/[slug] + /e/[slug]/invitation/[token])
  const resolvedRegistrySlug = String(
    invitation?.template?.slug ||
      (event?.themeConfig as Record<string, any> | null | undefined)?.templateSlug ||
      ""
  ).trim();
  // Backwards-compatibility versioning guard: legacy live v1 invitations for
  // upgraded slugs (`celebration-joy`, `saffron-mehfil`, `newborn-prince-cradle`,
  // `newborn-princess-blossom`, `newborn-celestial-moon`, `newborn-royal-blue-reception`) without `templateVersion: "v2"` keep v1 layout.
  const resolvedTemplateVersion = String(
    invitation?.layoutConfig?.templateVersion ||
      (event?.themeConfig as Record<string, any> | null | undefined)?.templateVersion ||
      ""
  ).trim();
  const isVersionedLegacyV1 =
    !previewMode &&
    (resolvedRegistrySlug === "celebration-joy" ||
      resolvedRegistrySlug === "saffron-mehfil" ||
      resolvedRegistrySlug === "newborn-prince-cradle" ||
      resolvedRegistrySlug === "newborn-princess-blossom" ||
      resolvedRegistrySlug === "newborn-celestial-moon" ||
      resolvedRegistrySlug === "newborn-royal-blue-reception" ||
      resolvedRegistrySlug === "newborn-blush-pram-reception" ||
      resolvedRegistrySlug === "newborn-pastel-table-welcome" ||
      resolvedRegistrySlug === "newborn-sage-cart-reception" ||
      resolvedRegistrySlug === "anime-eid-lanterns" ||
      resolvedRegistrySlug === "anime-kids-balloons" ||
      resolvedRegistrySlug === "anime-sea-captain" ||
      resolvedRegistrySlug === "anime-soccer-striker" ||
      resolvedRegistrySlug === "anime-ocean-coral" ||
      resolvedRegistrySlug === "anime-royal-princess" ||
      resolvedRegistrySlug === "anime-sky-hero" ||
      resolvedRegistrySlug === "anime-ninja-scroll" ||
      resolvedRegistrySlug === "anime-sakura-party") &&
    resolvedTemplateVersion !== "v2";
  const shouldUseRegisteredShowcase =
    !isVersionedLegacyV1 &&
    !(invitation?.layoutConfig?.layers && Array.isArray(invitation.layoutConfig.layers)) &&
    hasRegisteredShowcase(resolvedRegistrySlug);

  const registryRenderData = useMemo(() => {
    if (!shouldUseRegisteredShowcase) return null;
    return buildInvitationRenderData({
      event: {
        id: event.id,
        slug: event.slug,
        name: event.name,
        eventType: event.eventType,
        startDateTime: event.startDateTime,
        venueName: event.venueName,
        venueAddress: event.venueAddress,
        themeConfig: event.themeConfig as Record<string, any> | null | undefined,
      },
      invitation: {
        id: invitation?.id || null,
        headline: invitation?.headline,
        subheadline: invitation?.subheadline,
        body: invitation?.body,
        template: invitation?.template,
        layoutConfig: invitation?.layoutConfig,
        styleConfig: invitation?.styleConfig,
        sectionConfig: invitation?.sectionConfig,
      },
      brand: brand as Record<string, any> | null | undefined,
      guest: guest
        ? {
            name: guest.name,
            rsvpStatus: guest.rsvpStatus,
            companionsConfirmed: guest.companionsConfirmed,
          }
        : null,
      previewTokens: previewTokens as Record<string, any> | undefined,
      locale: locale === "en" ? "en" : "ar",
      isPreview: previewMode,
    });
  }, [
    shouldUseRegisteredShowcase,
    event,
    invitation,
    brand,
    guest,
    previewTokens,
    locale,
    previewMode,
  ]);

  const isCorporateEvent = isCorporateNetworkingEvent(
    event.eventType,
    invitation?.template?.category
  );
  const rawOccasionType = event.eventType || invitation?.template?.category || "WEDDING";
  const resolvedOccasionType = isCorporateEvent ? "CONFERENCE" : rawOccasionType;
  const occasionBlessing = resolveOccasionBlessing(resolvedOccasionType);

  const combinedOccasionHint = `${event.eventType || ""} ${invitation?.template?.category || ""} ${invitation?.template?.slug || ""}`.toLowerCase();
  const isExplicitNonWeddingEvent = /(workshop|launch|expo|forum|seminar|kids|newborn|baby|birthday|graduation|eid|corporate|conference|ورشة|إطلاق|ندوة|معرض|تخرج|ميلاد|مولود|مواليد|قدوم|بشارة|تمايم|أطفال|اطفال|عيد|مؤتمر|أعمال|اعمال)/.test(
    combinedOccasionHint
  );
  const explicitNoKidsPolicy = invitation?.layoutConfig?.weddingDetails?.noKidsPolicy;
  const showNoKidsNotice =
    explicitNoKidsPolicy !== undefined
      ? Boolean(explicitNoKidsPolicy)
      : Boolean(occasionBlessing.isMarriage && !isExplicitNonWeddingEvent);
  const customGuestNote =
    typeof invitation?.layoutConfig?.weddingDetails?.customGuestNote === "string"
      ? invitation.layoutConfig.weddingDetails.customGuestNote.trim()
      : "";

  const [showNetworkingCard, setShowNetworkingCard] = useState(true);
  const [networkingExchanged, setNetworkingExchanged] = useState(false);

  const resolvedBrandLogoUrl =
    brand?.logoUrl ||
    brand?.brandLogoUrl ||
    event?.themeConfig?.brandLogoUrl ||
    event?.themeConfig?.logoUrl ||
    invitation?.styleConfig?.brandLogoUrl ||
    invitation?.layoutConfig?.brandLogoUrl ||
    (previewTokens as Record<string, any> | undefined)?.brandLogoUrl ||
    null;

  const customBrandPrimary =
    brand?.brandColors?.primary ||
    event?.themeConfig?.brandColors?.primary ||
    event?.themeConfig?.brandPrimaryColor ||
    event?.themeConfig?.primaryColor ||
    invitation?.styleConfig?.brandColors?.primary ||
    invitation?.styleConfig?.brandPrimaryColor ||
    brand?.primaryColor ||
    null;

  const explicitBrandAccent =
    brand?.brandColors?.accent ||
    event?.themeConfig?.brandColors?.accent ||
    event?.themeConfig?.brandAccentColor ||
    event?.themeConfig?.accentColor ||
    invitation?.styleConfig?.brandColors?.accent ||
    invitation?.styleConfig?.brandAccentColor ||
    null;

  // Adaptive Luxury Surface Palette (Warm Ivory Paper #FAF6EE vs Dark Luxury #16120F)
  const primary = customBrandPrimary || (isIvory ? "#9A7341" : "#BC9368");
  const secondary = isIvory ? "#FFFDF9" : brand?.secondaryColor || "#221C18";
  const nestedBg = isIvory ? "#F5EFE4" : "#16120F";
  const accent = explicitBrandAccent || (isIvory ? "#7D582C" : brand?.accentColor || "#D5B490");
  const bg = isIvory ? "#FAF6EE" : brand?.backgroundColor || "#16120F";
  const text = isIvory ? "#3B2E22" : brand?.textColor || "#FFFFFF";
  const mutedTextClass = isIvory ? "text-[#6E5840]" : "text-[#D4D0CD]";
  const radius = brand?.borderRadiusPreset || "rounded-2xl";

  const motionMode =
    motionOverride ||
    invitation?.styleConfig?.animationPreset ||
    invitation?.template?.animationProfile ||
    "ELEGANT";
  const scrollEnabled = motionMode !== "NONE";

  // Personalization Tokens
  const effectiveTokens: PersonalizationTokens = useMemo(() => {
    return {
      guestName: guest?.name || previewTokens?.guestName,
      hostName:
        previewTokens?.hostName ||
        invitation?.layoutConfig?.weddingDetails?.hostsText ||
        (locale === "ar" ? "الداعي الكريم" : "The Host"),
      eventName: event.name || previewTokens?.eventName,
      venueName: event.venueName || previewTokens?.venueName || (locale === "ar" ? "قاعة الاحتفال" : "Celebration Hall"),
      tableNumber: guest?.seating?.tableNumber ?? previewTokens?.tableNumber,
      tableName: guest?.seating?.tableName ?? previewTokens?.tableName,
      seatNumber: guest?.seating?.seatNumber ?? previewTokens?.seatNumber,
      zoneName: guest?.seating?.zoneName ?? previewTokens?.zoneName,
      ...previewTokens,
    };
  }, [guest, previewTokens, invitation?.layoutConfig?.weddingDetails?.hostsText, event, locale]);

  const rawHeadline = invitation?.headline || (locale === "ar" ? `دعوة لحضور ${event.name}` : `Invitation to ${event.name}`);
  const rawSubheadline = invitation?.subheadline || (locale === "ar" ? "يسعدنا ويشرفنا تواجدكم معنا" : "We are honored by your presence");
  const rawBody =
    invitation?.body ||
    (locale === "ar"
      ? "يتشرف {{hostName}} بدعوة {{guestName}} لحضور {{eventName}} في {{venueName}}، متطلعين لمشاركتكم أبهى الأوقات."
      : "The host cordially invites {{guestName}} to celebrate {{eventName}} at {{venueName}}.");

  const headline = applyPersonalizationTokens(rawHeadline, effectiveTokens, locale as "ar" | "en");
  const subheadline = applyPersonalizationTokens(rawSubheadline, effectiveTokens, locale as "ar" | "en");
  const body = applyPersonalizationTokens(rawBody, effectiveTokens, locale as "ar" | "en");

  // Normalized Layer Document for Canvas View
  const layerDoc = useMemo(() => {
    if (invitation?.layoutConfig?.layers && Array.isArray(invitation.layoutConfig.layers)) {
      return normalizeLayerDocument(invitation.layoutConfig, { event, brand, invitation });
    }
    return null;
  }, [invitation?.layoutConfig, event, brand, invitation]);

  const animeStoryboard = useMemo(
    () =>
      resolveAnimeStoryboard(invitation?.template?.slug) ||
      resolveAnimeStoryboard(event?.slug),
    [invitation?.template?.slug, event?.slug]
  );

  // Operational Date & Time (UTC-pinned for deterministic SSR hydration)
  const eventDate = new Date(event.startDateTime);
  const isValidDate = !isNaN(eventDate.getTime());
  const formattedDate = isValidDate
    ? eventDate.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      })
    : "";
  const formattedTime = isValidDate
    ? eventDate.toLocaleTimeString(locale === "ar" ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      })
    : "";

  // Real-time Countdown Calculation
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number; isPast: boolean }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    if (!isValidDate) return;

    function updateTimer() {
      const diff = eventDate.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds, isPast: false });
    }

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [event.startDateTime, isValidDate]);

  // Section Ordering and Visibility Logic
  const sectionsToRender = useMemo(() => {
    const rawConfig = invitation?.sectionConfig;
    if (Array.isArray(rawConfig) && rawConfig.length > 0) {
      const merged = DEFAULT_SECTIONS.map((def) => {
        const found = rawConfig.find((c: any) => c.key === def.key);
        return found ? { ...def, ...found } : def;
      });
      return merged
        .filter((s) => s.key === "hero" || s.key === "details" || s.key === "cta" || s.visible !== false)
        .sort((a, b) => a.order - b.order);
    }
    if (rawConfig && typeof rawConfig === "object") {
      return DEFAULT_SECTIONS.filter((s) => {
        if (s.key === "hero" || s.key === "details" || s.key === "cta") return true;
        return rawConfig[s.key] !== false;
      });
    }
    return DEFAULT_SECTIONS;
  }, [invitation?.sectionConfig]);

  // Viewport constraints for live preview
  const viewportStyles = useMemo(() => {
    switch (viewport) {
      case "mobile":
        return "max-w-[390px] w-full text-xs shadow-2xl mx-auto";
      case "tablet":
        return "max-w-[768px] w-full text-sm shadow-2xl mx-auto";
      case "desktop":
      default:
        return "max-w-3xl w-full mx-auto";
    }
  }, [viewport]);

  const vipCardDisplayName =
    guest?.name ||
    effectiveTokens.guestName ||
    (locale === "ar" ? "ضيف كبار الشخصيات VIP" : "Distinguished VIP Delegate");

  const handleDownloadNetworkingVCard = () => {
    if (typeof window === "undefined") return;
    const vcfLines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${vipCardDisplayName}`,
      `ORG:${effectiveTokens.hostName || event.name}`,
      `TITLE:${locale === "ar" ? "بطاقة تعارف مهني ذكية — VIP" : "Smart VIP Networking Delegate"}`,
      `NOTE:${event.name} (${event.venueName || "INVAILIX Business Circle"})`,
      "END:VCARD",
    ].join("\n");
    const blob = new Blob([vcfLines], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${event.slug || "invailix"}-vip-networking.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExchangeNetworkingCard = () => {
    const shareText =
      locale === "ar"
        ? `بطاقة التعارف المهني الذكية — ${vipCardDisplayName}\nالفعالية: ${event.name}\nالجهة: ${effectiveTokens.hostName || event.name}\nدائرة الأعمال: /business-circle?tab=smart-networking`
        : `Smart Networking Card — ${vipCardDisplayName}\nEvent: ${event.name}\nOrganization: ${effectiveTokens.hostName || event.name}\nBusiness Circle: /business-circle?tab=smart-networking`;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareText);
    }
    setNetworkingExchanged(true);
    setTimeout(() => setNetworkingExchanged(false), 2600);
  };

  if (shouldUseRegisteredShowcase && registryRenderData) {
    return (
      <div
        data-testid="invitation-renderer"
        data-registry-slug={resolvedRegistrySlug}
        data-paper-mode={paperMode}
        className="w-full max-w-full flex flex-col items-center justify-start overflow-x-hidden"
        dir={direction}
      >
        {guest && guest.name && (
          <div
            data-testid="live-guest-banner"
            className="w-full max-w-2xl mx-auto mb-3 px-4 py-3 rounded-2xl bg-[#181411]/95 border border-[#BC9368]/45 text-center shadow-lg"
          >
            <p className="text-[11px] text-[#D4D0CD]">
              {locale === "ar" ? "دعوة خاصة ومميزة موجهة إلى" : "Distinguished Invitation For"}
            </p>
            <div className="text-base sm:text-lg font-extrabold text-[#F5DFB0] font-amiri mt-0.5 break-words">
              {guest.name}
            </div>
            {guest.rsvpStatus && guest.rsvpStatus !== "PENDING" && (
              <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/40 border border-[#BC9368]/40 text-[#E4D3C4]">
                {guest.rsvpStatus === "CONFIRMED"
                  ? locale === "ar"
                    ? "تم تأكيد الحضور"
                    : "RSVP Confirmed"
                  : locale === "ar"
                  ? "تم الاعتذار عن الحضور"
                  : "RSVP Declined"}
              </div>
            )}
            {onRsvpClick && (
              <div className="mt-2.5">
                <button
                  type="button"
                  data-testid="live-guest-rsvp-btn"
                  onClick={onRsvpClick}
                  className="inline-flex items-center justify-center px-5 py-2 rounded-full text-xs font-extrabold bg-[#BC9368] text-[#110E0C] hover:bg-[#D5B490] transition shadow-md cursor-pointer"
                >
                  {guest.rsvpStatus && guest.rsvpStatus !== "PENDING"
                    ? locale === "ar"
                      ? "تحديث تأكيد الحضور الرسمي (RSVP)"
                      : "Update Official RSVP"
                    : locale === "ar"
                    ? "تأكيد الحضور الرسمي (RSVP)"
                    : "Confirm Official RSVP"}
                </button>
              </div>
            )}
          </div>
        )}
        <RegisteredTemplateShowcase
          slug={resolvedRegistrySlug}
          data={registryRenderData}
          viewportMode={viewport === "tablet" ? "tablet" : "mobile"}
          defaultPaperMode={paperMode}
          onToggleLocale={(next) => setLocale?.(next)}
          onRsvpConfirm={onRsvpClick}
        />
      </div>
    );
  }

  return (
    <div
      data-testid="invitation-renderer"
      data-paper-mode={paperMode}
      className={`min-h-[600px] w-full max-w-full flex flex-col items-center justify-start p-4 sm:p-8 transition-colors duration-300 select-none overflow-x-hidden ${viewportStyles}`}
      style={{
        backgroundColor: bg,
        color: text,
      }}
      dir={direction}
    >
      <div className="w-full min-w-0 space-y-8 text-center">
        {sectionsToRender.map((section) => {
          switch (section.key) {
            case "hero": {
              const couplePhotoUrl =
                invitation?.layoutConfig?.weddingDetails?.couplePhotoUrl ||
                (previewTokens as any)?.couplePhotoUrl ||
                null;
              const templateArtSvg =
                invitation?.template?.artSvg ||
                invitation?.template?.layoutSchema?.artSvg ||
                invitation?.layoutConfig?.artSvg ||
                null;

              return (
                <ScrollRevealSection
                  key="hero"
                  animation="fade-up"
                  delayMs={50}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div className="space-y-6 pt-2">
                    {/* Luxury Emblem / Brand Monogram */}
                    <div className="flex flex-col items-center justify-center space-y-2">
                      {resolvedBrandLogoUrl ? (
                        <div
                          data-testid="renderer-brand-logo-badge"
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex items-center justify-center border-2 shadow-2xl p-1.5 backdrop-blur-sm"
                          style={{
                            borderColor: primary,
                            backgroundColor: isIvory ? "#FFFDF9" : secondary,
                          }}
                        >
                          <img
                            src={resolvedBrandLogoUrl}
                            alt={event.name}
                            className="w-full h-full object-contain rounded-xl"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center border-2 shadow-2xl backdrop-blur-md p-3 relative group"
                          style={{
                            borderColor: primary,
                            backgroundColor: secondary,
                          }}
                        >
                          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#BC9368]/20 to-transparent pointer-events-none" />
                          <BrandLogo variant="icon" width={36} height={46} />
                        </div>
                      )}
                      <span
                        className="text-[10px] sm:text-xs uppercase tracking-widest font-semibold px-3 py-1 rounded-full border shadow-sm"
                        style={{
                          borderColor: primary,
                          color: accent,
                          backgroundColor: secondary,
                        }}
                      >
                        {invitation?.template?.category || "INVAILIX LUXURY"}
                      </span>
                    </div>

                    {/* Dedicated Couple Portrait Medallion (When Uploaded) */}
                    {couplePhotoUrl && (
                      <div className="flex justify-center pt-1">
                        <div
                          className="relative w-32 h-40 sm:w-36 sm:h-44 rounded-t-full rounded-b-2xl overflow-hidden border-2 shadow-2xl p-1"
                          style={{
                            borderColor: primary,
                            backgroundColor: secondary,
                          }}
                        >
                          <img
                            src={couplePhotoUrl}
                            alt={
                              invitation?.layoutConfig?.weddingDetails?.groomName &&
                              invitation?.layoutConfig?.weddingDetails?.brideName
                                ? `${invitation.layoutConfig.weddingDetails.groomName} & ${invitation.layoutConfig.weddingDetails.brideName}`
                                : event.name
                            }
                            className="w-full h-full object-cover rounded-t-full rounded-b-xl"
                          />
                        </div>
                      </div>
                    )}

                    {/* Dedicated Guest Badge */}
                    {guest && (
                      <div
                        className="p-4 rounded-xl border max-w-lg mx-auto shadow-md"
                        style={{
                          backgroundColor: secondary,
                          borderColor: primary,
                        }}
                      >
                        <p className={`text-[11px] ${mutedTextClass}`}>
                          {locale === "ar" ? "دعوة خاصة ومميزة موجهة إلى" : "Distinguished Invitation For"}
                        </p>
                        <h3 className="text-lg sm:text-xl font-bold mt-1" style={{ color: primary }}>
                          {guest.name}
                        </h3>
                        {guest.rsvpStatus && guest.rsvpStatus !== "PENDING" && (
                          <div className="mt-2 flex items-center justify-center gap-1.5">
                            {guest.rsvpStatus === "CONFIRMED" ? (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-semibold border px-2.5 py-0.5 rounded-full ${
                                  isIvory
                                    ? "text-emerald-800 bg-emerald-50 border-emerald-300"
                                    : "text-emerald-400 bg-emerald-950/60 border-emerald-500/40"
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{locale === "ar" ? "تم تأكيد الحضور" : "RSVP Confirmed"}</span>
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-semibold border px-2.5 py-0.5 rounded-full ${
                                  isIvory
                                    ? "text-red-800 bg-red-50 border-red-300"
                                    : "text-red-400 bg-red-950/60 border-red-500/40"
                                }`}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{locale === "ar" ? "تم الاعتذار عن الحضور" : "RSVP Declined"}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Interactive 9-Scene Anime Storyboard + Poster Card (for animated anime hero templates) */}
                    {!layerDoc && animeStoryboard && (
                      <div className="w-full max-w-lg lg:max-w-4xl mx-auto my-2 text-start">
                        <AnimeStoryInvitation
                          storyboard={animeStoryboard}
                          honoreeName={String(effectiveTokens.groomName || event.name)}
                          dateStr={formattedDate || undefined}
                          timeStr={formattedTime || undefined}
                          venue={event.venueName || event.venueAddress || undefined}
                          hostsText={
                            effectiveTokens.hostName ? String(effectiveTokens.hostName) : undefined
                          }
                          customCharacterImageUrl={
                            effectiveTokens.couplePhotoUrl
                              ? String(effectiveTokens.couplePhotoUrl)
                              : null
                          }
                          onRsvpClick={onRsvpClick}
                          locale={locale === "en" ? "en" : "ar"}
                        />
                      </div>
                    )}

                    {/* Curated Living Cinema Arch Hero (with Auto-Playing H.264 Loop + Per-Opener Scene Sync) */}
                    {!layerDoc && !animeStoryboard && (
                      (() => {
                        const matchedTheme = findWeddingThemeOrNull(invitation?.template?.slug);
                        const openerMedia = resolveOpenerVariantMedia(
                          activeOpenerVariant ||
                            invitation?.template?.openerVariant ||
                            matchedTheme?.openerVariant ||
                            "SILK_CURTAINS"
                        );
                        const customShowcaseVideo: string | undefined =
                          invitation?.template?.heroVideoUrl || undefined;
                        const hasCustomThemeArt =
                          templateArtSvg &&
                          templateArtSvg !== "/images/cinema/princess_palace_arch.webp" &&
                          templateArtSvg !== "/images/cinema/princess_palace_arch.jpg";
                        const useOpenerScene =
                          !customShowcaseVideo &&
                          (Boolean(activeOpenerVariant) || !hasCustomThemeArt);
                        const heroPosterUrl = useOpenerScene
                          ? openerMedia.posterUrl
                          : templateArtSvg || openerMedia.posterUrl;
                        const heroVideoUrl =
                          customShowcaseVideo ||
                          (useOpenerScene
                            ? openerMedia.videoUrl
                            : matchedTheme?.heroVideoUrl || openerMedia.videoUrl);

                        return (
                          <div className="my-2">
                            <LivingCinemaHeroFrame
                              videoUrl={heroVideoUrl}
                              posterUrl={heroPosterUrl}
                              alt={invitation?.template?.nameAr || event.name}
                              accentColor={primary}
                              paperMode={paperMode}
                              sceneLabelAr={customShowcaseVideo ? "فيلم الزفاف الملكي" : openerMedia.labelAr}
                              sceneLabelEn={customShowcaseVideo ? "Royal Wedding Film" : openerMedia.labelEn}
                              locale={locale === "en" ? "en" : "ar"}
                            />
                          </div>
                        );
                      })()
                    )}

                    {/* Render Visual Canvas Card if custom layers are defined */}
                    {layerDoc && (
                      <div className="max-w-md mx-auto my-3 transition-transform hover:scale-[1.01] duration-300">
                        <InvitationCanvasCard
                          document={layerDoc}
                          tokens={effectiveTokens}
                          locale={locale as "ar" | "en"}
                        />
                      </div>
                    )}

                    {/* Headline, Couple Names Calligraphy & Subheadline */}
                    <div className="space-y-3 px-2">
                      {/* Dedicated Couple Names Calligraphy Crest for Weddings */}
                      {!animeStoryboard &&
                        ((invitation?.layoutConfig?.weddingDetails?.groomName &&
                          invitation?.layoutConfig?.weddingDetails?.brideName) ||
                          (effectiveTokens?.groomName && effectiveTokens?.brideName)) && (
                        <div className="py-2 space-y-1.5">
                          <span
                            className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest px-3.5 py-1 rounded-full border inline-block shadow-sm ${
                              isIvory
                                ? "bg-[#F3EBD9] text-[#7D582C] border-[#D8C7AE]"
                                : "bg-[#1B1B1B] text-[#D5B490] border-[#BC9368]/40"
                            }`}
                          >
                            {locale === "ar" ? "العروسان" : "The Couple"}
                          </span>
                          <div
                            className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-amiri pt-1 drop-shadow-sm break-words"
                            style={{ color: accent }}
                          >
                            {invitation?.layoutConfig?.weddingDetails?.groomName || effectiveTokens.groomName} &{" "}
                            {invitation?.layoutConfig?.weddingDetails?.brideName || effectiveTokens.brideName}
                          </div>
                        </div>
                      )}

                      <h1
                        className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-snug drop-shadow-sm font-amiri break-words"
                        style={{ color: text }}
                      >
                        {headline}
                      </h1>

                      {subheadline && (
                        <h2
                          className="text-base sm:text-xl font-medium tracking-wide max-w-2xl mx-auto font-amiri break-words"
                          style={{ color: accent }}
                        >
                          {subheadline}
                        </h2>
                      )}

                      <div className="pt-1">
                        <CalligraphicSectionDivider primary={primary} surfaceBg={bg} accent={accent} />
                      </div>
                    </div>
                  </div>
                </ScrollRevealSection>
              );
            }

            case "message":
              return (
                <ScrollRevealSection
                  key="message"
                  animation="slide-right"
                  delayMs={100}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div className="space-y-6">
                    <IslamicBlessingsBanner
                      locale={locale === "en" ? "en" : "ar"}
                      accentColor={primary}
                      variant={paperMode}
                      occasionType={resolvedOccasionType}
                    />
                    <div
                      className={`p-6 sm:p-8 border shadow-xl backdrop-blur-md max-w-2xl mx-auto leading-relaxed whitespace-pre-line font-amiri break-words ${mutedTextClass} ${radius}`}
                      style={{
                        backgroundColor: secondary,
                        borderColor: `${primary}45`,
                      }}
                    >
                      <CalligraphicSectionDivider
                        label={locale === "ar" ? "نص الدعوة" : "Invitation Word"}
                        primary={primary}
                        surfaceBg={secondary}
                        accent={accent}
                      />
                      <p className="text-sm sm:text-base leading-loose mt-3">{body}</p>
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "countdown":
              return (
                <ScrollRevealSection
                  key="countdown"
                  animation="fade-up"
                  delayMs={120}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-4 sm:p-6 border backdrop-blur-md mx-auto max-w-lg shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}55`,
                    }}
                  >
                    <CalligraphicSectionDivider
                      label={locale === "ar" ? "حتى يومنا الكبير" : "The Countdown"}
                      primary={primary}
                      surfaceBg={secondary}
                      accent={accent}
                    />
                    <p className={`text-[11px] uppercase tracking-wider font-semibold mt-2 mb-3 ${mutedTextClass}`}>
                      {timeLeft.isPast
                        ? locale === "ar"
                          ? "الفعالية جارية الآن أو انتهت"
                          : "Event in Progress or Concluded"
                        : locale === "ar"
                        ? "المتبقي على انطلاق الفعالية"
                        : "Time Remaining Until Event"}
                    </p>
                    <div className="grid grid-cols-4 gap-2 sm:gap-4 tabular-nums">
                      {[
                        { val: timeLeft.days, ar: "يوم", en: "Days" },
                        { val: timeLeft.hours, ar: "ساعة", en: "Hours" },
                        { val: timeLeft.minutes, ar: "دقيقة", en: "Mins" },
                        { val: timeLeft.seconds, ar: "ثانية", en: "Secs" },
                      ].map((unit, uIdx) => (
                        <div
                          key={uIdx}
                          className={`p-2 sm:p-3 rounded-xl border shadow-inner min-w-0 ${
                            isIvory
                              ? "bg-[#F5EFE4] border-[#D8C7AE]"
                              : "bg-[#16120F]/90 border-[#BC9368]/30"
                          }`}
                        >
                          <span
                            className="block text-lg sm:text-2xl font-black font-mono tabular-nums"
                            style={{ color: accent }}
                          >
                            {String(unit.val).padStart(2, "0")}
                          </span>
                          <span className={`text-[10px] block mt-0.5 ${mutedTextClass}`}>
                            {locale === "ar" ? unit.ar : unit.en}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div
                      className={`mt-4 pt-3 border-t space-y-4 ${
                        isIvory ? "border-[#D8C7AE]/70" : "border-white/10"
                      }`}
                    >
                      {!hideCountdownScratch && (
                        <ScratchDateReveal
                          eventDate={event?.startDateTime}
                          accentColor={primary}
                          locale={locale === "en" ? "en" : "ar"}
                          variant={paperMode}
                        />
                      )}
                      <MonthlyWeddingCalendar
                        eventDate={event?.startDateTime}
                        locale={locale === "en" ? "en" : "ar"}
                        variant={paperMode}
                        accentColor={primary}
                      />
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "details":
              return (
                <ScrollRevealSection
                  key="details"
                  animation="slide-left"
                  delayMs={140}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-6 sm:p-8 border shadow-2xl backdrop-blur-md text-start ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: primary,
                    }}
                  >
                    <div className="mb-5">
                      <CalligraphicSectionDivider
                        label={locale === "ar" ? "تفاصيل الموعد والمكان" : "Date & Venue"}
                        primary={primary}
                        surfaceBg={secondary}
                        accent={accent}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="flex items-start gap-4 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                          style={{ borderColor: primary, color: primary, backgroundColor: nestedBg }}
                        >
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <span className={`text-xs block ${mutedTextClass}`}>
                            {locale === "ar" ? "التاريخ واليوم" : "Date & Day"}
                          </span>
                          <span className="text-sm font-semibold block mt-0.5 break-words" style={{ color: text }}>
                            {formattedDate || (locale === "ar" ? "يحدد لاحقاً" : "TBD")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                          style={{ borderColor: primary, color: primary, backgroundColor: nestedBg }}
                        >
                          <Clock className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <span className={`text-xs block ${mutedTextClass}`}>
                            {locale === "ar" ? "الوقت والجدول" : "Time"}
                          </span>
                          <span className="text-sm font-semibold block mt-0.5 tabular-nums" style={{ color: text }}>
                            {formattedTime || (locale === "ar" ? "يحدد لاحقاً" : "TBD")}
                          </span>
                        </div>
                      </div>

                      {event.venueName && (
                        <div
                          className={`flex items-start gap-4 sm:col-span-2 border-t pt-4 min-w-0 ${
                            isIvory ? "border-[#D8C7AE]/70" : "border-[#5A5759]/30"
                          }`}
                        >
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                            style={{ borderColor: primary, color: primary, backgroundColor: nestedBg }}
                          >
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className={`text-xs block ${mutedTextClass}`}>
                              {locale === "ar" ? "الموقع والقاعة" : "Venue & Location"}
                            </span>
                            <span className="text-sm font-semibold block mt-0.5 break-words" style={{ color: text }}>
                              {event.venueName}
                            </span>
                            {event.venueAddress && (
                              <span className={`text-xs block mt-0.5 break-words ${mutedTextClass}`}>
                                {event.venueAddress}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {event.venueName && (
                      <div
                        className={`mt-5 pt-4 border-t ${
                          isIvory ? "border-[#D8C7AE]/70" : "border-[#5A5759]/30"
                        }`}
                      >
                        <VenueRouteMapCard
                          venueName={event.venueName}
                          cityName={event.venueAddress || ""}
                          locale={locale === "en" ? "en" : "ar"}
                          variant={paperMode}
                          accentColor={primary}
                        />
                      </div>
                    )}
                  </div>
                </ScrollRevealSection>
              );

            case "calendar":
              if (!isValidDate) return null;
              return (
                <ScrollRevealSection
                  key="calendar"
                  animation="fade-up"
                  delayMs={150}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-5 sm:p-6 border backdrop-blur-md text-center max-w-lg mx-auto space-y-3 shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}50`,
                    }}
                  >
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold" style={{ color: accent }}>
                      <Calendar className="w-4 h-4" style={{ color: primary }} />
                      <span>{locale === "ar" ? "حفظ الموعد في التقويم" : "Save Date to Calendar"}</span>
                    </div>
                    <p className={`text-[11px] ${mutedTextClass}`}>
                      {locale === "ar"
                        ? "أضف المناسبة مباشرة إلى تقويمك لتصلك تنبيهات الموعد"
                        : "Add this event directly to your digital calendar"}
                    </p>
                    <AddToCalendar
                      title={event.name}
                      description={headline ? `${headline}\n${body || ""}` : event.name}
                      location={[event.venueName, event.venueAddress].filter(Boolean).join(" - ")}
                      startDateTime={event.startDateTime}
                      endDateTime={event.endDateTime}
                      primaryColor={primary}
                    />
                  </div>
                </ScrollRevealSection>
              );

            case "schedule":
              if (!event.schedules || event.schedules.length === 0) return null;
              return (
                <ScrollRevealSection
                  key="schedule"
                  animation="slide-right"
                  delayMs={160}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-6 border text-start space-y-4 shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: primary,
                    }}
                  >
                    <CalligraphicSectionDivider
                      label={
                        occasionBlessing.isMarriage
                          ? locale === "ar"
                            ? "برنامج الحفل ومراسم الزفة"
                            : "Program Agenda & Zaffa"
                          : locale === "ar"
                          ? "برنامج الفعالية والجدول"
                          : "Event Program & Schedule"
                      }
                      primary={primary}
                      surfaceBg={secondary}
                      accent={accent}
                    />
                    <div className="space-y-3">
                      {event.schedules.map((s, idx) => (
                        <div
                          key={s.id || idx}
                          className={`flex items-center justify-between gap-2 p-3 rounded-xl border text-xs shadow-sm min-w-0 ${
                            isIvory
                              ? "bg-[#F5EFE4] border-[#D8C7AE]"
                              : "bg-[#16120F]/85 border-[#BC9368]/25"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold break-words" style={{ color: text }}>{s.title}</div>
                            {s.description && (
                              <div className={`text-[11px] mt-0.5 break-words ${mutedTextClass}`}>{s.description}</div>
                            )}
                          </div>
                          <div
                            className={`font-mono font-bold tabular-nums shrink-0 ms-2 px-2.5 py-1 rounded-md border ${
                              isIvory
                                ? "bg-[#FFFDF9] border-[#D8C7AE] text-[#7D582C]"
                                : "bg-[#0C0A0A] border-[#BC9368]/30 text-[#BC9368]"
                            }`}
                          >
                            {s.startTime || (s as any).time}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "hosts":
              return (
                <ScrollRevealSection
                  key="hosts"
                  animation="fade-up"
                  delayMs={120}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-6 border text-center space-y-2 shadow-lg ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}40`,
                    }}
                  >
                    <Users className="w-6 h-6 mx-auto" style={{ color: primary }} />
                    <h4 className={`text-xs font-semibold uppercase tracking-wider ${mutedTextClass}`}>
                      {locale === "ar" ? "الداعي والجهة المنظمة" : "Hosted & Organized By"}
                    </h4>
                    <p className="text-base sm:text-lg font-bold font-amiri break-words" style={{ color: text }}>
                      {effectiveTokens.hostName}
                    </p>
                  </div>
                </ScrollRevealSection>
              );

            case "dressCode":
              return (
                <ScrollRevealSection
                  key="dressCode"
                  animation="slide-right"
                  delayMs={140}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-5 border flex items-center justify-center gap-3 text-start shadow-md ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}35`,
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{ borderColor: primary, color: primary, backgroundColor: nestedBg }}
                    >
                      <Shirt className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className={`text-[11px] block ${mutedTextClass}`}>
                        {locale === "ar" ? "اللبس والبروتوكول المعتمد" : "Dress Code & Attire"}
                      </span>
                      <span className="text-xs font-semibold block mt-0.5 break-words" style={{ color: text }}>
                        {typeof invitation?.layoutConfig?.weddingDetails?.attireNote === "string" &&
                        invitation.layoutConfig.weddingDetails.attireNote.trim()
                          ? invitation.layoutConfig.weddingDetails.attireNote.trim()
                          : occasionBlessing.isMarriage && !isExplicitNonWeddingEvent
                          ? locale === "ar"
                            ? "اللبس الرسمي الفاخر / فستان سهرة مناسب للحفل"
                            : "Formal Attire / Elegant Evening Dress"
                          : locale === "ar"
                          ? "اللبس الوطني الرسمي / بدلة رسمية فاخرة"
                          : "Formal National Attire / Black Tie"}
                      </span>
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "location":
              if (!event.venueName && !event.venueAddress) return null;
              return (
                <ScrollRevealSection
                  key="location"
                  animation="slide-left"
                  delayMs={150}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-6 border text-center space-y-3 shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}45`,
                    }}
                  >
                    <Compass className="w-6 h-6 mx-auto" style={{ color: primary }} />
                    <h4 className={`text-xs font-semibold uppercase tracking-wider ${mutedTextClass}`}>
                      {locale === "ar" ? "الوصول والموقع الجغرافي" : "Venue Directions"}
                    </h4>
                    <p className="text-sm font-medium max-w-md mx-auto break-words" style={{ color: text }}>
                      {[event.venueName, event.venueAddress].filter(Boolean).join(" — ")}
                    </p>
                    <div className="pt-2">
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(
                          [event.venueName, event.venueAddress].filter(Boolean).join(" ")
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 text-xs font-bold px-5 py-2.5 rounded-xl border transition-all hover:opacity-90 shadow-md cursor-pointer"
                        style={{
                          borderColor: primary,
                          color: accent,
                          backgroundColor: nestedBg,
                        }}
                      >
                        <Navigation className="w-4 h-4 shrink-0" style={{ color: primary }} />
                        <span>{locale === "ar" ? "فتح في خرائط Google" : "Open in Google Maps"}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-70 ms-1 shrink-0" />
                      </a>
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "notes":
              return (
                <ScrollRevealSection
                  key="notes"
                  animation="fade-up"
                  delayMs={120}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div
                    className={`p-5 border text-start space-y-2 text-xs shadow-md ${mutedTextClass} ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}30`,
                    }}
                  >
                    <div className="flex items-center gap-2 font-semibold" style={{ color: text }}>
                      <Info className="w-4 h-4 shrink-0" style={{ color: primary }} />
                      <span>{locale === "ar" ? "ملاحظات هامة للضيوف" : "Important Guest Notes"}</span>
                    </div>
                    <ul className={`list-disc list-inside space-y-1.5 text-[11px] leading-relaxed ${mutedTextClass}`}>
                      {showNoKidsNotice && (
                        <li
                          className="font-semibold"
                          style={{ color: accent }}
                          data-testid="wedding-no-kids-note"
                        >
                          {locale === "ar"
                            ? "نرجو عدم اصطحاب الأطفال، شاكرين لكم حسن تفهمكم وتعاونكم."
                            : "Kindly no children — we thank you warmly for your understanding."}
                        </li>
                      )}
                      {customGuestNote && (
                        <li className="font-medium" style={{ color: text }}>
                          {customGuestNote}
                        </li>
                      )}
                      <li>{locale === "ar" ? "خدمة ركن السيارات (Valet Parking) متوفرة لجميع الضيوف الكرام." : "Complimentary valet parking is available for all guests."}</li>
                      <li>{locale === "ar" ? "نرجو إبراز بطاقة وتصريح الدخول الرقمي عند مكتب الاستقبال." : "Please present your digital admission pass upon arrival."}</li>
                      <li>{locale === "ar" ? "يمنع التصوير داخل القاعة حفاظاً على خصوصية الحضور الكرام." : "Photography is restricted inside the hall to preserve guest privacy."}</li>
                    </ul>
                  </div>
                </ScrollRevealSection>
              );

            case "cta":
              if (previewMode) {
                return (
                  <ScrollRevealSection
                    key="cta"
                    animation="scale-up"
                    delayMs={100}
                    bidirectional={scrollEnabled}
                    accentGlow={scrollEnabled}
                    accentColor={primary}
                  >
                    <div className="pt-2">
                      <div
                        className="px-6 py-3 rounded-xl border text-xs font-bold inline-block opacity-85 shadow-md max-w-full"
                        style={{ borderColor: primary, color: accent, backgroundColor: secondary }}
                      >
                        {event.accessModel === "PRIVATE_INVITATION"
                          ? locale === "ar"
                            ? "أزرار تأكيد الحضور (RSVP) — وضع المعاينة"
                            : "RSVP Action Buttons — Preview Mode"
                          : event.accessModel === "FREE_REGISTRATION"
                          ? locale === "ar"
                            ? "زر التسجيل المجاني — وضع المعاينة"
                            : "Free Registration Button — Preview Mode"
                          : locale === "ar"
                          ? "زر شراء التذاكر — وضع المعاينة"
                          : "Buy Tickets Button — Preview Mode"}
                      </div>
                    </div>
                  </ScrollRevealSection>
                );
              }

              return (
                <ScrollRevealSection
                  key="cta"
                  animation="scale-up"
                  delayMs={100}
                  bidirectional={scrollEnabled}
                  accentGlow={scrollEnabled}
                  accentColor={primary}
                >
                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                    {event.accessModel === "PRIVATE_INVITATION" && (
                      <>
                        {onRsvpClick && (
                          <Button
                            onClick={onRsvpClick}
                            className="w-full sm:w-auto px-8 py-3 text-sm font-extrabold shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                            style={{
                              backgroundColor: primary,
                              color: isIvory ? "#FFFDF9" : "#0C0A0A",
                            }}
                          >
                            <CheckCircle2 className="w-4 h-4 me-1.5 inline" />
                            {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Respond to Invitation (RSVP)"}
                          </Button>
                        )}

                        {onDeclineClick && (
                          <Button
                            onClick={onDeclineClick}
                            variant="outline"
                            className={`w-full sm:w-auto px-6 py-3 text-sm font-semibold hover:border-[#FF3B30] transition-colors cursor-pointer ${
                              isIvory
                                ? "border-[#B8A286] text-[#3B2E22] hover:text-[#991B1B]"
                                : "border-[#5A5759] text-[#D4D0CD] hover:text-white"
                            }`}
                          >
                            <XCircle className="w-4 h-4 me-1.5 inline text-[#FF3B30]" />
                            {locale === "ar" ? "الاعتذار عن الحضور" : "Decline with Regrets"}
                          </Button>
                        )}
                      </>
                    )}

                    {event.accessModel === "FREE_REGISTRATION" && onRegisterClick && (
                      <Button
                        onClick={onRegisterClick}
                        className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        style={{
                          backgroundColor: primary,
                          color: isIvory ? "#FFFDF9" : "#0C0A0A",
                        }}
                      >
                        {locale === "ar" ? "تسجيل الحضور مجاناً" : "Free Registration"}
                      </Button>
                    )}

                    {event.accessModel === "PAID_TICKETS" && onBuyTicketsClick && (
                      <Button
                        onClick={onBuyTicketsClick}
                        className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        style={{
                          backgroundColor: primary,
                          color: isIvory ? "#FFFDF9" : "#0C0A0A",
                        }}
                      >
                        {locale === "ar" ? "شراء التذاكر" : "Book Tickets"}
                      </Button>
                    )}
                  </div>
                </ScrollRevealSection>
              );

            default:
              return null;
          }
        })}

        {/* Toggleable Smart Business Networking Card for Corporate / Conference / Exhibition VIP Invitations */}
        {isCorporateEvent && (
          <ScrollRevealSection
            animation="fade-up"
            delayMs={120}
            bidirectional={scrollEnabled}
            accentGlow={scrollEnabled}
            accentColor={primary}
          >
            <div
              data-testid="smart-networking-card-section"
              className={`p-5 sm:p-6 border shadow-2xl text-start space-y-4 ${radius}`}
              style={{
                backgroundColor: secondary,
                borderColor: primary,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
                    style={{
                      borderColor: primary,
                      backgroundColor: nestedBg,
                      color: primary,
                    }}
                  >
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-black break-words" style={{ color: text }}>
                      {locale === "ar"
                        ? "بطاقة التعارف المهني الذكية — Smart Networking Card"
                        : "Smart Networking Card — Digital VIP Pass"}
                    </h4>
                    <p className={`text-[11px] ${mutedTextClass}`}>
                      {locale === "ar"
                        ? "استعرض أو نزّل أو تبادل بطاقة أعمالك الرقمية مع ضيوف القمة والمؤتمر"
                        : "Preview, download, or exchange your digital business card with VIP attendees"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="smart-networking-toggle-btn"
                  onClick={() => setShowNetworkingCard((prev) => !prev)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer shrink-0"
                  style={{
                    borderColor: primary,
                    color: accent,
                    backgroundColor: nestedBg,
                  }}
                >
                  <QrCode className="w-4 h-4" style={{ color: primary }} />
                  <span>
                    {showNetworkingCard
                      ? locale === "ar"
                        ? "إخفاء البطاقة"
                        : "Hide Pass"
                      : locale === "ar"
                      ? "عرض البطاقة الذكية"
                      : "Show Smart Pass"}
                  </span>
                  {showNetworkingCard ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {showNetworkingCard && (
                <div
                  data-testid="smart-networking-pass-preview"
                  className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
                    isIvory
                      ? "bg-gradient-to-br from-[#FFFDF8] via-[#FAF3E6] to-[#F2E7D3] border-[#D8C7AE]"
                      : "bg-gradient-to-br from-[#171C26] via-[#12141A] to-[#0B0D11] border-[#D4AF37]/45"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      {resolvedBrandLogoUrl ? (
                        <div
                          className="w-12 h-12 rounded-xl border p-1 bg-white/5 flex items-center justify-center overflow-hidden shrink-0"
                          style={{ borderColor: primary }}
                        >
                          <img
                            src={resolvedBrandLogoUrl}
                            alt={event.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
                          style={{ borderColor: primary, color: primary, backgroundColor: nestedBg }}
                        >
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <span
                          className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                          style={{ borderColor: `${primary}66`, color: accent }}
                        >
                          {locale === "ar" ? "تصريح تعارف تنفيذي VIP" : "VIP EXECUTIVE NETWORKING"}
                        </span>
                        <div className="text-base sm:text-lg font-black break-words" style={{ color: text }}>
                          {vipCardDisplayName}
                        </div>
                        <div className={`text-xs ${mutedTextClass} break-words`}>
                          {effectiveTokens.hostName || event.name} · {event.venueName || "INVAILIX Summit"}
                        </div>
                      </div>
                    </div>

                    {/* Deterministic SVG QR Badge */}
                    <div
                      className="p-2 rounded-xl border bg-white shrink-0 self-start sm:self-center"
                      style={{ borderColor: primary }}
                      aria-label={locale === "ar" ? "رمز QR للتعارف" : "Networking QR Code"}
                    >
                      <svg width="56" height="56" viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true">
                        {DETERMINISTIC_QR_CELLS.map((on, idx) =>
                          on ? (
                            <rect
                              key={idx}
                              x={idx % 7}
                              y={Math.floor(idx / 7)}
                              width="1"
                              height="1"
                              fill="#0C0A0A"
                            />
                          ) : null
                        )}
                      </svg>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      data-testid="smart-networking-download-btn"
                      onClick={handleDownloadNetworkingVCard}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer hover:brightness-105"
                      style={{
                        backgroundColor: primary,
                        color: isIvory ? "#FFFDF9" : "#0C0A0A",
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{locale === "ar" ? "تنزيل بطاقة الأعمال (.vcf)" : "Download Card (.vcf)"}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="smart-networking-exchange-btn"
                      onClick={handleExchangeNetworkingCard}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                      style={{
                        borderColor: primary,
                        color: accent,
                        backgroundColor: nestedBg,
                      }}
                    >
                      {networkingExchanged ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: primary }} />
                      )}
                      <span>
                        {networkingExchanged
                          ? locale === "ar"
                            ? "تم نسخ بطاقة التعارف لتبادلها ✓"
                            : "Networking Card Copied ✓"
                          : locale === "ar"
                          ? "تبادل البطاقة الرقمية"
                          : "Exchange Digital Card"}
                      </span>
                    </button>

                    <Link
                      href="/business-circle?tab=smart-networking"
                      data-testid="smart-networking-circle-link"
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-dashed text-xs font-bold transition hover:opacity-90"
                      style={{
                        borderColor: `${primary}88`,
                        color: accent,
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" style={{ color: primary }} />
                      <span>
                        {locale === "ar"
                          ? "تطابق التعارف الذكي في Business Circle"
                          : "Open Smart Matchmaker"}
                      </span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </ScrollRevealSection>
        )}

        {/* Royal Arched Moments Photo Album ("Our Moments") */}
        <ScrollRevealSection
          animation="fade-up"
          delayMs={140}
          bidirectional={scrollEnabled}
          accentGlow={scrollEnabled}
          accentColor={primary}
        >
          <div className="space-y-4">
            <CalligraphicSectionDivider
              label={locale === "ar" ? "ألبوم الذكريات" : "Our Moments"}
              primary={primary}
              surfaceBg={bg}
              accent={accent}
            />
            <RoyalMomentsAlbum
              locale={locale === "en" ? "en" : "ar"}
              accentColor={primary}
              variant={paperMode}
            />
          </div>
        </ScrollRevealSection>
      </div>
    </div>
  );
}
