"use client";

import React, { useState, useEffect, useMemo } from "react";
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
} from "lucide-react";
import { BrandLogo } from "./brand/BrandLogo";
import { applyPersonalizationTokens, PersonalizationTokens, normalizeLayerDocument } from "@sharrifna/shared";
import { InvitationCanvasCard } from "./InvitationCanvasCard";
import { AddToCalendar } from "./invitation/AddToCalendar";
import { ScrollRevealSection } from "./invitation/ScrollRevealSection";
import { ScratchDateReveal } from "./invitation/ScratchDateReveal";
import { MonthlyWeddingCalendar } from "./invitation/MonthlyWeddingCalendar";
import { VenueRouteMapCard } from "./invitation/VenueRouteMapCard";
import { RoyalMomentsAlbum } from "./invitation/RoyalMomentsAlbum";
import { IslamicBlessingsBanner } from "./invitation/IslamicBlessingsBanner";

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
  } | null;
  invitation?: {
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

export function InvitationRenderer({
  event,
  brand,
  invitation,
  guest,
  previewTokens,
  viewport = "desktop",
  motionProfile: motionOverride,
  onRsvpClick,
  onDeclineClick,
  onRegisterClick,
  onBuyTicketsClick,
  previewMode = false,
}: InvitationRendererProps) {
  const { locale, direction } = useDirection();

  // Visual Palette - Dark Luxury Defaults
  const primary = brand?.primaryColor || "#BC9368"; // Champagne Gold
  const secondary = brand?.secondaryColor || "#252322"; // Card Background
  const accent = brand?.accentColor || "#D5B490"; // Light Gold
  const bg = brand?.backgroundColor || "#1B1B1B"; // Dark Charcoal
  const text = brand?.textColor || "#FFFFFF"; // Primary text
  const radius = brand?.borderRadiusPreset || "rounded-2xl";

  const motionMode =
    motionOverride ||
    invitation?.styleConfig?.animationPreset ||
    invitation?.template?.animationProfile ||
    "ELEGANT";

  // Personalization Tokens
  const effectiveTokens: PersonalizationTokens = useMemo(() => {
    return {
      guestName: guest?.name || previewTokens?.guestName,
      hostName: previewTokens?.hostName || (locale === "ar" ? "الداعي الكريم" : "The Host"),
      eventName: event.name || previewTokens?.eventName,
      venueName: event.venueName || previewTokens?.venueName || (locale === "ar" ? "قاعة الاحتفال" : "Celebration Hall"),
      tableNumber: guest?.seating?.tableNumber ?? previewTokens?.tableNumber,
      tableName: guest?.seating?.tableName ?? previewTokens?.tableName,
      seatNumber: guest?.seating?.seatNumber ?? previewTokens?.seatNumber,
      zoneName: guest?.seating?.zoneName ?? previewTokens?.zoneName,
      ...previewTokens,
    };
  }, [guest, previewTokens, event, locale]);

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

  // Operational Date & Time
  const eventDate = new Date(event.startDateTime);
  const isValidDate = !isNaN(eventDate.getTime());
  const formattedDate = isValidDate
    ? eventDate.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
  const formattedTime = isValidDate
    ? eventDate.toLocaleTimeString(locale === "ar" ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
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

  return (
    <div
      className={`min-h-[600px] w-full flex flex-col items-center justify-start p-4 sm:p-8 transition-colors duration-300 select-none overflow-x-hidden ${viewportStyles}`}
      style={{
        backgroundColor: bg,
        color: text,
      }}
      dir={direction}
    >
      <div className="w-full space-y-8 text-center">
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
                <ScrollRevealSection key="hero" animation="fade-up" delayMs={50}>
                  <div className="space-y-6 pt-2">
                    {/* Luxury Emblem / Brand Monogram */}
                    <div className="flex flex-col items-center justify-center space-y-2">
                      {brand?.logoUrl ? (
                        <div
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden flex items-center justify-center border-2 shadow-2xl p-1"
                          style={{
                            borderColor: primary,
                            backgroundColor: secondary,
                          }}
                        >
                          <img
                            src={brand.logoUrl}
                            alt={event.name}
                            className="w-full h-full object-cover rounded-full"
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
                        <p className="text-[11px] text-[#D4D0CD]">
                          {locale === "ar" ? "دعوة خاصة ومميزة موجهة إلى" : "Distinguished Invitation For"}
                        </p>
                        <h3 className="text-lg sm:text-xl font-bold mt-1" style={{ color: primary }}>
                          {guest.name}
                        </h3>
                        {guest.rsvpStatus && guest.rsvpStatus !== "PENDING" && (
                          <div className="mt-2 flex items-center justify-center gap-1.5">
                            {guest.rsvpStatus === "CONFIRMED" ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{locale === "ar" ? "تم تأكيد الحضور" : "RSVP Confirmed"}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-400 bg-red-950/60 border border-red-500/40 px-2.5 py-0.5 rounded-full">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{locale === "ar" ? "تم الاعتذار عن الحضور" : "RSVP Declined"}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Curated Template Artwork Vignette (when selected template has signature artSvg & no overriding layer canvas) */}
                    {!layerDoc && templateArtSvg && (
                      <div
                        className="max-w-sm mx-auto rounded-2xl overflow-hidden border shadow-xl p-2"
                        style={{
                          borderColor: `${primary}66`,
                          backgroundColor: secondary,
                        }}
                      >
                        <img
                          src={templateArtSvg}
                          alt={invitation?.template?.nameAr || event.name}
                          className="w-full h-48 sm:h-56 object-cover rounded-xl"
                        />
                      </div>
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
                      {((invitation?.layoutConfig?.weddingDetails?.groomName &&
                        invitation?.layoutConfig?.weddingDetails?.brideName) ||
                        (effectiveTokens?.groomName && effectiveTokens?.brideName)) && (
                        <div className="py-2 space-y-1.5">
                          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#D5B490] px-3.5 py-1 rounded-full bg-[#1B1B1B] border border-[#BC9368]/40 inline-block shadow-sm">
                            {locale === "ar" ? "العروسان" : "The Couple"}
                          </span>
                          <div
                            className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-arabic pt-1 drop-shadow-sm"
                            style={{ color: accent }}
                          >
                            {invitation?.layoutConfig?.weddingDetails?.groomName || effectiveTokens.groomName} &{" "}
                            {invitation?.layoutConfig?.weddingDetails?.brideName || effectiveTokens.brideName}
                          </div>
                        </div>
                      )}

                      <h1
                        className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-snug drop-shadow-sm font-arabic"
                        style={{ color: text }}
                      >
                        {headline}
                      </h1>

                      {subheadline && (
                        <h2
                          className="text-base sm:text-xl font-medium tracking-wide max-w-2xl mx-auto font-arabic"
                          style={{ color: accent }}
                        >
                          {subheadline}
                        </h2>
                      )}

                      <div className="flex items-center justify-center gap-2 pt-1">
                        <div className="w-12 sm:w-16 h-px" style={{ backgroundColor: primary }} />
                        <div className="w-2 h-2 rotate-45 border" style={{ borderColor: primary, backgroundColor: secondary }} />
                        <div className="w-12 sm:w-16 h-px" style={{ backgroundColor: primary }} />
                      </div>
                    </div>
                  </div>
                </ScrollRevealSection>
              );
            }

            case "message":
              return (
                <ScrollRevealSection key="message" animation="slide-right" delayMs={100}>
                  <div className="space-y-6">
                    <IslamicBlessingsBanner
                      locale={locale === "en" ? "en" : "ar"}
                      accentColor={primary}
                    />
                    <div
                      className={`p-6 sm:p-8 border shadow-xl backdrop-blur-md max-w-2xl mx-auto leading-relaxed whitespace-pre-line text-[#D4D0CD] font-arabic ${radius}`}
                      style={{
                        backgroundColor: secondary,
                        borderColor: `${primary}45`,
                      }}
                    >
                      <p className="text-sm sm:text-base leading-loose">{body}</p>
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "countdown":
              return (
                <ScrollRevealSection key="countdown" animation="fade-up" delayMs={120}>
                  <div
                    className={`p-4 sm:p-6 border backdrop-blur-md mx-auto max-w-lg shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}55`,
                    }}
                  >
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-[#D4D0CD] mb-3">
                      {timeLeft.isPast
                        ? locale === "ar"
                          ? "الفعالية جارية الآن أو انتهت"
                          : "Event in Progress or Concluded"
                        : locale === "ar"
                        ? "المتبقي على انطلاق الفعالية"
                        : "Time Remaining Until Event"}
                    </p>
                    <div className="grid grid-cols-4 gap-2 sm:gap-4">
                      <div className="p-2 sm:p-3 rounded-xl bg-[#1B1B1B]/80 border border-[#5A5759]/40 shadow-inner">
                        <span className="block text-lg sm:text-2xl font-black font-mono text-[#D5B490]">
                          {timeLeft.days}
                        </span>
                        <span className="text-[10px] text-[#D4D0CD] block mt-0.5">
                          {locale === "ar" ? "يوم" : "Days"}
                        </span>
                      </div>
                      <div className="p-2 sm:p-3 rounded-xl bg-[#1B1B1B]/80 border border-[#5A5759]/40 shadow-inner">
                        <span className="block text-lg sm:text-2xl font-black font-mono text-[#D5B490]">
                          {timeLeft.hours}
                        </span>
                        <span className="text-[10px] text-[#D4D0CD] block mt-0.5">
                          {locale === "ar" ? "ساعة" : "Hours"}
                        </span>
                      </div>
                      <div className="p-2 sm:p-3 rounded-xl bg-[#1B1B1B]/80 border border-[#5A5759]/40 shadow-inner">
                        <span className="block text-lg sm:text-2xl font-black font-mono text-[#D5B490]">
                          {timeLeft.minutes}
                        </span>
                        <span className="text-[10px] text-[#D4D0CD] block mt-0.5">
                          {locale === "ar" ? "دقيقة" : "Mins"}
                        </span>
                      </div>
                      <div className="p-2 sm:p-3 rounded-xl bg-[#1B1B1B]/80 border border-[#5A5759]/40 shadow-inner">
                        <span className="block text-lg sm:text-2xl font-black font-mono text-[#D5B490]">
                          {timeLeft.seconds}
                        </span>
                        <span className="text-[10px] text-[#D4D0CD] block mt-0.5">
                          {locale === "ar" ? "ثانية" : "Secs"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 space-y-4">
                      <ScratchDateReveal
                        eventDate={event?.startDateTime}
                        accentColor={primary}
                        locale={locale === "en" ? "en" : "ar"}
                      />
                      <MonthlyWeddingCalendar
                        eventDate={event?.startDateTime}
                        locale={locale === "en" ? "en" : "ar"}
                        variant="dark"
                        accentColor={primary}
                      />
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "details":
              return (
                <ScrollRevealSection key="details" animation="slide-left" delayMs={140}>
                  <div
                    className={`p-6 sm:p-8 border shadow-2xl backdrop-blur-md text-start ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: primary,
                    }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                          style={{ borderColor: primary, color: primary, backgroundColor: "#1B1B1B" }}
                        >
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs text-[#D4D0CD] block">
                            {locale === "ar" ? "التاريخ واليوم" : "Date & Day"}
                          </span>
                          <span className="text-sm font-semibold text-white block mt-0.5">
                            {formattedDate || (locale === "ar" ? "يحدد لاحقاً" : "TBD")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                          style={{ borderColor: primary, color: primary, backgroundColor: "#1B1B1B" }}
                        >
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs text-[#D4D0CD] block">
                            {locale === "ar" ? "الوقت والجدول" : "Time"}
                          </span>
                          <span className="text-sm font-semibold text-white block mt-0.5">
                            {formattedTime || (locale === "ar" ? "يحدد لاحقاً" : "TBD")}
                          </span>
                        </div>
                      </div>

                      {event.venueName && (
                        <div className="flex items-start gap-4 sm:col-span-2 border-t border-[#5A5759]/30 pt-4">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-md"
                            style={{ borderColor: primary, color: primary, backgroundColor: "#1B1B1B" }}
                          >
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs text-[#D4D0CD] block">
                              {locale === "ar" ? "الموقع والقاعة" : "Venue & Location"}
                            </span>
                            <span className="text-sm font-semibold text-white block mt-0.5">
                              {event.venueName}
                            </span>
                            {event.venueAddress && (
                              <span className="text-xs text-[#D4D0CD] block mt-0.5">
                                {event.venueAddress}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {event.venueName && (
                      <div className="mt-5 pt-4 border-t border-[#5A5759]/30">
                        <VenueRouteMapCard
                          venueName={event.venueName}
                          cityName={event.venueAddress || ""}
                          locale={locale === "en" ? "en" : "ar"}
                          variant="dark"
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
                <ScrollRevealSection key="calendar" animation="fade-up" delayMs={150}>
                  <div
                    className={`p-5 sm:p-6 border backdrop-blur-md text-center max-w-lg mx-auto space-y-3 shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}50`,
                    }}
                  >
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#D5B490]">
                      <Calendar className="w-4 h-4" style={{ color: primary }} />
                      <span>{locale === "ar" ? "حفظ الموعد في التقويم" : "Save Date to Calendar"}</span>
                    </div>
                    <p className="text-[11px] text-[#D4D0CD]">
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
                <ScrollRevealSection key="schedule" animation="slide-right" delayMs={160}>
                  <div
                    className={`p-6 border text-start space-y-4 shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: primary,
                    }}
                  >
                    <h4 className="text-sm font-bold uppercase tracking-wider text-center" style={{ color: primary }}>
                      {locale === "ar" ? "برنامج الحفل ومراسم الزفة" : "Program Agenda & Zaffa"}
                    </h4>
                    <div className="space-y-3">
                      {event.schedules.map((s, idx) => (
                        <div
                          key={s.id || idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#1B1B1B]/70 border border-[#5A5759]/30 text-xs shadow-sm"
                        >
                          <div>
                            <div className="font-semibold text-white">{s.title}</div>
                            {s.description && (
                              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{s.description}</div>
                            )}
                          </div>
                          <div className="text-[#BC9368] font-mono font-bold shrink-0 ltr:ml-2 rtl:mr-2 bg-[#0C0A0A] px-2.5 py-1 rounded-md border border-[#BC9368]/30">
                            {s.startTime}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "hosts":
              return (
                <ScrollRevealSection key="hosts" animation="fade-up" delayMs={120}>
                  <div
                    className={`p-6 border text-center space-y-2 shadow-lg ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}40`,
                    }}
                  >
                    <Users className="w-6 h-6 mx-auto" style={{ color: primary }} />
                    <h4 className="text-xs font-semibold text-[#D4D0CD] uppercase tracking-wider">
                      {locale === "ar" ? "الداعي والجهة المنظمة" : "Hosted & Organized By"}
                    </h4>
                    <p className="text-base font-bold text-white font-arabic">
                      {effectiveTokens.hostName}
                    </p>
                  </div>
                </ScrollRevealSection>
              );

            case "dressCode":
              return (
                <ScrollRevealSection key="dressCode" animation="slide-right" delayMs={140}>
                  <div
                    className={`p-5 border flex items-center justify-center gap-3 text-start shadow-md ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}35`,
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{ borderColor: primary, color: primary, backgroundColor: "#1B1B1B" }}
                    >
                      <Shirt className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] text-[#D4D0CD] block">
                        {locale === "ar" ? "الزي والبروتوكول المعتمد" : "Dress Code & Attire"}
                      </span>
                      <span className="text-xs font-semibold text-white block mt-0.5">
                        {locale === "ar" ? "الزي الوطني الرسمي / بدلة رسمية فاخرة" : "Formal National Attire / Black Tie"}
                      </span>
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "location":
              if (!event.venueName && !event.venueAddress) return null;
              return (
                <ScrollRevealSection key="location" animation="slide-left" delayMs={150}>
                  <div
                    className={`p-6 border text-center space-y-3 shadow-xl ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}45`,
                    }}
                  >
                    <Compass className="w-6 h-6 mx-auto" style={{ color: primary }} />
                    <h4 className="text-xs font-semibold text-[#D4D0CD] uppercase tracking-wider">
                      {locale === "ar" ? "الوصول والموقع الجغرافي" : "Venue Directions"}
                    </h4>
                    <p className="text-sm font-medium text-white max-w-md mx-auto">
                      {[event.venueName, event.venueAddress].filter(Boolean).join(" — ")}
                    </p>
                    <div className="pt-2">
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(
                          [event.venueName, event.venueAddress].filter(Boolean).join(" ")
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-bold px-5 py-2.5 rounded-xl border transition-all hover:bg-white/10 shadow-md cursor-pointer"
                        style={{
                          borderColor: primary,
                          color: accent,
                          backgroundColor: "#1B1B1B",
                        }}
                      >
                        <Navigation className="w-4 h-4 text-[#BC9368]" />
                        <span>{locale === "ar" ? "فتح في خرائط Google" : "Open in Google Maps"}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-70 ltr:ml-1 rtl:mr-1" />
                      </a>
                    </div>
                  </div>
                </ScrollRevealSection>
              );

            case "notes":
              return (
                <ScrollRevealSection key="notes" animation="fade-up" delayMs={120}>
                  <div
                    className={`p-5 border text-start space-y-2 text-xs text-[#D4D0CD] shadow-md ${radius}`}
                    style={{
                      backgroundColor: secondary,
                      borderColor: `${primary}30`,
                    }}
                  >
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <Info className="w-4 h-4" style={{ color: primary }} />
                      <span>{locale === "ar" ? "ملاحظات هامة للضيوف" : "Important Guest Notes"}</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-[11px] leading-relaxed text-[#D4D0CD]">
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
                  <ScrollRevealSection key="cta" animation="scale-up" delayMs={100}>
                    <div className="pt-2">
                      <div
                        className="px-6 py-3 rounded-xl border text-xs font-bold inline-block opacity-85 shadow-md"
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
                <ScrollRevealSection key="cta" animation="scale-up" delayMs={100}>
                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                    {event.accessModel === "PRIVATE_INVITATION" && (
                      <>
                        {onRsvpClick && (
                          <Button
                            onClick={onRsvpClick}
                            className="w-full sm:w-auto px-8 py-3 text-sm font-extrabold shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                            style={{
                              backgroundColor: primary,
                              color: "#0C0A0A",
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
                            className="w-full sm:w-auto px-6 py-3 text-sm font-semibold border-[#5A5759] text-[#D4D0CD] hover:text-white hover:border-[#FF3B30] transition-colors cursor-pointer"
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
                          color: "#0C0A0A",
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
                          color: "#0C0A0A",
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

        {/* Royal Arched Moments Photo Album ("Our Moments") */}
        <ScrollRevealSection animation="fade-up" delayMs={140}>
          <RoyalMomentsAlbum
            locale={locale === "en" ? "en" : "ar"}
            accentColor={primary}
          />
        </ScrollRevealSection>
      </div>
    </div>
  );
}
