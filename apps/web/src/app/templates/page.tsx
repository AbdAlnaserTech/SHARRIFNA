"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import { AnimeStoryInvitation } from "@/components/invitation/AnimeStoryInvitation";
import { RoyalPhoneEnvelopeShowcase } from "@/components/invitation/RoyalPhoneEnvelopeShowcase";
import {
  GALLERY_WEDDING_THEMES,
  resolveOccasionWorld,
  resolveThemeReelPreset,
  resolveAnimeStoryboard,
  resolveThemeMediaUrl,
  type CanonicalWeddingTheme,
} from "@sharrifna/shared";
import {
  Sparkles,
  Check,
  ArrowLeft,
  ArrowRight,
  Eye,
  X,
  Film,
  MailOpen,
  Wand2,
  Search,
  Play,
  Pause,
} from "lucide-react";

type FilterCategory =
  | "all"
  | "video-couture"
  | "wax-sealed"
  | "illustrated"
  | "islamic"
  | "blossom"
  | "occasions"
  | "conferences"
  | "anime-kids"
  | "newborn";

const COUTURE_VIDEO_SUITE_SLUGS = [
  "crimson-opera-curtains",
  "blush-olive-silk",
  "plum-silk-hydrangea",
  "pearl-swan-sanctuary",
  "blush-villa-gatefold",
  "baroque-amber-atelier",
] as const;

const COUTURE_VIDEO_SUITE_SET = new Set<string>(COUTURE_VIDEO_SUITE_SLUGS);

function getOpenerChipLabel(item: CanonicalWeddingTheme, isAr: boolean): string {
  if (isAr && item.openerStyleLabelAr) return item.openerStyleLabelAr;
  if (!isAr && item.openerStyleLabelEn) return item.openerStyleLabelEn;
  switch (item.openerVariant) {
    case "SILK_CURTAINS":
      return isAr ? "ستائر الأوبرا" : "Opera Curtains";
    case "PALACE_DOORS":
      return isAr ? "بوابات قصر" : "Palace Doors";
    case "VELVET_POCKET":
      return isAr ? "مخمل" : "Velvet Pocket";
    case "FLORAL_ENVELOPE":
      return isAr ? "مظروف أزهار" : "Floral Seal";
    case "SILK_RIBBON":
      return isAr ? "شريط حرير" : "Silk Ribbon";
    default:
      return isAr ? "ختم شمعي" : "Royal Seal";
  }
}

/**
 * Deterministic inline SVG foil & architectural arch overlay tailored to each theme motif
 * (Najdi stepped geometric arch, Dream Pearl halo rays, Pacewalk saffron garland, etc.).
 */
function ThemeCoverFoilOverlay({ item }: { item: CanonicalWeddingTheme }) {
  const motif = item.motifKey;
  const foil = item.palette.primary;
  const accent = item.palette.accent;

  if (motif === "najdi") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-85"
      >
        {/* Najdi stepped crenellation top & geometric Sadu diamond */}
        <path
          d="M12 28 L12 18 L24 18 L24 12 L36 12 L36 18 L74 18 L74 12 L86 12 L86 18 L98 18 L98 28"
          fill="none"
          stroke={accent}
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        <rect
          x="8"
          y="10"
          width="94"
          height="186"
          rx="14"
          fill="none"
          stroke={foil}
          strokeWidth="1"
          strokeDasharray="3 2"
          strokeOpacity="0.65"
        />
        <polygon
          points="55,154 64,163 55,172 46,163"
          fill="none"
          stroke={accent}
          strokeWidth="1.1"
          strokeOpacity="0.9"
        />
      </svg>
    );
  }

  if (motif === "pearl-noir") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        {/* Dream Visuals obsidian veil + champagne pearl double-ring halo */}
        <rect x="0" y="0" width="110" height="206" fill="#0E0D11" fillOpacity="0.34" />
        <polygon points="0,0 52,0 110,145 110,206 42,206 0,72" fill={accent} fillOpacity="0.09" />
        <circle cx="55" cy="103" r="31" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.7" />
        <circle cx="55" cy="103" r="36" fill="none" stroke={foil} strokeWidth="0.75" strokeDasharray="2 3" strokeOpacity="0.75" />
      </svg>
    );
  }

  if (motif === "saffron") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#E6A845" fillOpacity="0.1" />
        <path
          d="M16 176 Q55 152 94 176"
          fill="none"
          stroke={foil}
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        <circle cx="55" cy="162" r="3.5" fill={accent} fillOpacity="0.9" />
        <circle cx="38" cy="167" r="2.2" fill={foil} fillOpacity="0.85" />
        <circle cx="72" cy="167" r="2.2" fill={foil} fillOpacity="0.85" />
      </svg>
    );
  }

  if (motif === "summit") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-80"
      >
        <rect
          x="7"
          y="9"
          width="96"
          height="188"
          rx="14"
          fill="none"
          stroke={foil}
          strokeWidth="1.2"
          strokeOpacity="0.7"
        />
        <path d="M22 24 H88 M22 182 H88" stroke={accent} strokeWidth="1" strokeOpacity="0.85" />
        <polygon points="55,158 63,166 55,174 47,166" fill={foil} fillOpacity="0.35" stroke={accent} strokeWidth="1" />
      </svg>
    );
  }

  if (motif === "anime-eid") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#120F24" fillOpacity="0.14" />
        <path
          d="M10 186 L10 26 Q55 8 100 26 L100 186"
          fill="none"
          stroke={accent}
          strokeWidth="1"
          strokeOpacity="0.75"
        />
        <circle cx="24" cy="30" r="2" fill={accent} fillOpacity="0.9" />
        <circle cx="86" cy="34" r="1.8" fill={foil} fillOpacity="0.9" />
        <circle cx="55" cy="18" r="2.2" fill={accent} fillOpacity="0.9" />
      </svg>
    );
  }

  if (motif === "opera-velvet") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#3B0309" fillOpacity="0.28" />
        <path d="M0 0 L110 0 L110 18 Q82 36 55 20 Q28 36 0 18 Z" fill="#4A040A" stroke={foil} strokeWidth="1" strokeOpacity="0.85" />
        <line x1="7" y1="26" x2="7" y2="188" stroke={accent} strokeWidth="0.9" strokeDasharray="2 6" strokeOpacity="0.8" />
        <line x1="103" y1="26" x2="103" y2="188" stroke={accent} strokeWidth="0.9" strokeDasharray="2 6" strokeOpacity="0.8" />
      </svg>
    );
  }

  if (motif === "olive-blush") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#E7B9B2" fillOpacity="0.14" />
        <path d="M0 0 L110 0 L110 34 Q82 54 55 40 Q28 54 0 34 Z" fill="none" stroke={foil} strokeWidth="1.2" strokeOpacity="0.85" />
        <line x1="8" y1="104" x2="102" y2="104" stroke={foil} strokeWidth="2.4" strokeOpacity="0.7" />
        <circle cx="55" cy="104" r="6" fill={foil} fillOpacity="0.85" stroke={accent} strokeWidth="0.8" />
      </svg>
    );
  }

  if (motif === "plum-silk") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#2E0B1C" fillOpacity="0.24" />
        <path d="M0 162 Q55 138 110 162 L110 206 L0 206 Z" fill={accent} fillOpacity="0.12" />
        <circle cx="55" cy="96" r="14" fill="none" stroke={foil} strokeWidth="1" strokeOpacity="0.85" />
        <circle cx="55" cy="96" r="18" fill="none" stroke={accent} strokeWidth="0.7" strokeDasharray="2 2" strokeOpacity="0.75" />
      </svg>
    );
  }

  if (motif === "pearl-feather") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#FAF7F2" fillOpacity="0.08" />
        <ellipse cx="55" cy="104" rx="14" ry="20" fill="#FAF7F2" fillOpacity="0.22" stroke={foil} strokeWidth="1.1" />
        <line x1="55" y1="88" x2="55" y2="120" stroke={foil} strokeWidth="0.9" strokeOpacity="0.9" />
      </svg>
    );
  }

  if (motif === "blush-gatefold") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#FCEBE4" fillOpacity="0.16" />
        <line x1="55" y1="10" x2="55" y2="196" stroke={foil} strokeWidth="1" strokeOpacity="0.7" />
        <rect x="6" y="10" width="98" height="186" rx="14" fill="none" stroke={foil} strokeWidth="1" strokeOpacity="0.75" />
        <circle cx="55" cy="103" r="8" fill="#F3C6C2" fillOpacity="0.85" stroke={foil} strokeWidth="1" />
      </svg>
    );
  }

  if (motif === "baroque-gold") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect x="0" y="0" width="110" height="206" fill="#2B1C12" fillOpacity="0.28" />
        <ellipse cx="55" cy="98" rx="28" ry="40" fill="none" stroke={foil} strokeWidth="1.3" strokeOpacity="0.9" />
        <ellipse cx="55" cy="98" rx="33" ry="45" fill="none" stroke={accent} strokeWidth="0.7" strokeDasharray="2 3" strokeOpacity="0.8" />
      </svg>
    );
  }

  if (motif === "anime-kids") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 110 206"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <rect
          x="8"
          y="10"
          width="94"
          height="186"
          rx="16"
          fill="none"
          stroke={foil}
          strokeWidth="1.1"
          strokeDasharray="4 3"
          strokeOpacity="0.7"
        />
        <circle cx="22" cy="24" r="3" fill={accent} fillOpacity="0.85" />
        <circle cx="88" cy="28" r="2.6" fill={foil} fillOpacity="0.85" />
        <circle cx="55" cy="186" r="2.5" fill="#FDE68A" fillOpacity="0.9" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 206"
      className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-75"
    >
      <path
        d="M12 192 L12 36 Q55 10 98 36 L98 192"
        fill="none"
        stroke={foil}
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <polygon
        points="55,14 58,18 55,22 52,18"
        fill={accent}
        fillOpacity="0.8"
      />
    </svg>
  );
}

function DualPhoneCard({
  item,
  locale,
  isRtl,
  onQuickPreview,
}: {
  item: CanonicalWeddingTheme;
  locale: string;
  isRtl: boolean;
  onQuickPreview: (item: CanonicalWeddingTheme, initialTab?: "card" | "video") => void;
}) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const isBasicPlan = item.recommendedPlanCode === "B2C_BASIC";
  const openerChip = getOpenerChipLabel(item, locale === "ar");
  const inspirationTag = locale === "ar" ? item.inspirationTagAr : item.inspirationTagEn;
  const ARTWORK_MATCHED_VIDEO_SLUGS = new Set([
    "silk-ribbon",
    "palace-gates",
    "celebration-joy",
    "graduation-honors",
    "executive-summit",
    ...COUTURE_VIDEO_SUITE_SLUGS,
  ]);
  const [isHovered, setIsHovered] = useState(false);
  const [manualVideoPlaying, setManualVideoPlaying] = useState(false);
  const hasMatchingVideo = Boolean(item.heroVideoUrl && ARTWORK_MATCHED_VIDEO_SLUGS.has(item.slug));
  const showVideo = Boolean(hasMatchingVideo && (isHovered || manualVideoPlaying));
  const resolvedVideoSrc = resolveThemeMediaUrl(item.heroVideoUrl) || item.heroVideoUrl || undefined;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-[#252322] rounded-2xl border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
      data-testid={`template-card-${item.slug}`}
    >
      {/* Phone Stage Preview Container (Zaffa Dual Tactile Phones + Hover Curtain/Flap Peek) */}
      <Link
        href={`/templates/${item.slug}`}
        className="bg-gradient-to-b from-[#171411] via-[#1C1814] to-[#131110] relative h-[288px] sm:h-[296px] flex flex-col items-center justify-center p-4 pb-10 overflow-hidden select-none cursor-pointer border-b border-[#5A5759]/30"
      >
        {/* Subtle studio glow tinted to theme palette */}
        <div
          className="absolute inset-x-10 top-6 bottom-6 rounded-full blur-2xl opacity-25 pointer-events-none group-hover:opacity-40 transition-opacity duration-500"
          style={{ backgroundColor: item.palette.primary }}
        />

        <div className="relative flex items-center justify-center">
          {/* Left Phone (Opened Ivory Royal Stationery View) */}
          <div
            className="w-[108px] h-[202px] bg-[#141211] rounded-[24px] p-[3.5px] shadow-[0_14px_30px_rgba(0,0,0,0.65)] border -rotate-3 translate-x-2.5 translate-y-1 z-0 transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:translate-x-3.5"
            style={{ borderColor: `${item.palette.primary}66` }}
          >
            <div
              className="w-full h-full bg-[#FAF6EE] rounded-[20px] overflow-hidden flex flex-col relative border"
              style={{ borderColor: `${item.palette.primary}55` }}
            >
              {/* Delicate Foil Arch Hairline inside Left Phone */}
              <div
                className="pointer-events-none absolute inset-1.5 rounded-[15px] border opacity-35"
                style={{ borderColor: item.palette.primary }}
              />
              <div className="w-9 h-2.5 bg-[#0C0A0A] rounded-full mx-auto mt-1.5 z-20" />
              <div className="px-2 pt-2 pb-1 text-center space-y-0.5 relative z-10">
                <div
                  className="text-[5.5px] tracking-widest uppercase font-bold"
                  style={{ color: item.palette.secondary === "#252322" ? "#8C6E4E" : "#7A5B3A" }}
                >
                  {item.category === "CONFERENCE"
                    ? locale === "ar"
                      ? "دعوة قمة تنفيذية"
                      : "EXECUTIVE SUMMIT"
                    : item.slug === "anime-eid-lanterns"
                    ? locale === "ar"
                      ? "عيدكم مبارك"
                      : "EID MUBARAK"
                    : item.slug === "anime-kids-balloons"
                    ? locale === "ar"
                      ? "عالم البالونات"
                      : "KIDS FIESTA"
                    : locale === "ar"
                    ? "يسعدنا حضوركم"
                    : "INVITATION"}
                </div>
                <div className="font-amiri font-arabic text-[10.5px] font-extrabold text-[#3B2E22] leading-tight line-clamp-1">
                  {locale === "ar" ? item.sampleCoupleAr : item.sampleCoupleEn}
                </div>
                <div className="text-[6px] text-[#8C6436] font-semibold">
                  {item.sampleDateStr}
                </div>
                <div
                  className="text-[5.5px] bg-[#EFE6D7] border text-[#4A3825] rounded-full px-1.5 py-0.5 inline-block font-bold"
                  style={{ borderColor: `${item.palette.primary}88` }}
                >
                  {item.category === "CONFERENCE"
                    ? locale === "ar"
                      ? "تأكيد التسجيل"
                      : "Confirm Seat"
                    : locale === "ar"
                    ? "تأكيد الحضور"
                    : "Confirm RSVP"}
                </div>
              </div>

              <div
                className="mt-auto mx-1.5 mb-1.5 h-[92px] rounded-t-[48px] rounded-b-lg relative overflow-hidden border bg-[#F1E9DA]"
                style={{ borderColor: `${item.palette.primary}66` }}
              >
                {showVideo ? (
                  <video
                    src={resolvedVideoSrc}
                    poster={resolveThemeMediaUrl(item.artSvg) || item.artSvg || undefined}
                    preload="none"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-105"
                  />
                ) : (
                  item.artSvg && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolveThemeMediaUrl(item.artSvg) || item.artSvg}
                      alt={locale === "ar" ? item.nameAr : item.nameEn}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  )
                )}
                {hasMatchingVideo && (
                  <button
                    type="button"
                    data-testid={`template-video-toggle-${item.slug}`}
                    aria-label={
                      manualVideoPlaying
                        ? locale === "ar"
                          ? "إيقاف معاينة الفيديو"
                          : "Pause video preview"
                        : locale === "ar"
                        ? "تشغيل معاينة الفيديو"
                        : "Play video preview"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setManualVideoPlaying((prev) => !prev);
                    }}
                    className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-sm text-[5.5px] font-bold text-[#FDE68A] inline-flex items-center gap-0.5 cursor-pointer border border-[#BC9368]/40"
                  >
                    {manualVideoPlaying ? (
                      <Pause className="w-2 h-2" />
                    ) : (
                      <Play className="w-2 h-2" />
                    )}
                    <span>
                      {manualVideoPlaying
                        ? locale === "ar"
                          ? "إيقاف"
                          : "PAUSE"
                        : locale === "ar"
                        ? "فيديو"
                        : "VIDEO"}
                    </span>
                  </button>
                )}
                <div
                  className="absolute inset-0 opacity-20 mix-blend-multiply pointer-events-none"
                  style={{ background: `linear-gradient(to top, ${item.palette.primary}, transparent)` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B2E22]/15 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* Right Phone (Tactile Sealed Envelope + Hover Curtain/Flap Peek + Specular Foil Sweep) */}
          <div
            className="w-[110px] h-[206px] bg-[#141211] rounded-[24px] p-[3.5px] shadow-[0_18px_38px_rgba(0,0,0,0.75)] border rotate-3 -translate-x-2.5 -translate-y-1 z-10 transition-transform duration-500 group-hover:-translate-y-2.5 group-hover:rotate-6 group-hover:-translate-x-3.5"
            style={{ borderColor: `${item.palette.primary}99` }}
          >
            <div
              className="w-full h-full rounded-[20px] overflow-hidden relative bg-[#F8F3EA] border flex flex-col items-center justify-center"
              style={{ borderColor: `${item.palette.accent}AA` }}
            >
              <div className="w-9 h-2.5 bg-[#0C0A0A] rounded-full mx-auto absolute top-1.5 left-1/2 -translate-x-1/2 z-30" />
              {item.coverSvg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolveThemeMediaUrl(item.coverSvg) || item.coverSvg}
                  alt={locale === "ar" ? item.nameAr : item.nameEn}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <ThemeCoverFoilOverlay item={item} />
              {/* Diagonal Metallic Foil Specular Sweep */}
              <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FFF8E6]/45 to-transparent skew-x-[-20deg] -translate-x-full group-hover:translate-x-[320%] transition-transform duration-700 ease-out z-20" />
              {/* Hover Curtain/Flap Peek Sheens */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#FAF6EE]/30 to-transparent -translate-x-full group-hover:translate-x-0 transition-transform duration-500 z-20" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#FAF6EE]/30 to-transparent translate-x-full group-hover:translate-x-0 transition-transform duration-500 z-20" />
            </div>
          </div>
        </div>

        {/* Non-Overlapping Tap Pill Cleanly Positioned Below Phones */}
        <div className="absolute inset-x-0 bottom-2 flex justify-center z-20 pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-[#241E18]/95 border border-[#BC9368]/45 text-[#FAF6EE] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-colors text-[10px] font-bold shadow">
            {locale === "ar" ? "اضغطوا لفتح الدعوة" : "Tap to Open"}
          </span>
        </div>
      </Link>

      {/* Card Info Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3 bg-[#252322]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/templates/${item.slug}`}>
              <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF] font-arabic group-hover:text-[#D5B490] transition-colors">
                {locale === "ar" ? item.nameAr : item.nameEn}
              </h3>
            </Link>
            <p className="text-xs font-semibold text-[#BC9368] mt-0.5">
              {locale === "ar" ? item.categoryLabelAr : item.categoryLabelEn}
            </p>
          </div>
          {item.badgeAr && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#D5B490] shrink-0">
              {locale === "ar" ? item.badgeAr : item.badgeEn}
            </span>
          )}
        </div>

        <p className="text-xs text-[#D4D0CD] line-clamp-2 leading-relaxed">
          {locale === "ar" ? item.descAr : item.descEn}
        </p>

        {/* Opener Mode Chip + Inspiration Badge + Palette Swatch Dots */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5">
            {[item.palette.primary, item.palette.secondary, item.palette.accent].map((hex, sIdx) => (
              <span
                key={sIdx}
                className="w-3.5 h-3.5 rounded-full border border-white/25 shadow-sm"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#191716] border border-[#5A5759]/45 text-[#E4D3C4] inline-flex items-center gap-1">
              <Wand2 className="w-2.5 h-2.5 text-[#BC9368]" />
              <span>{openerChip}</span>
            </span>
          </div>
          {inspirationTag && (
            <span className="text-[9.5px] font-bold text-[#ABA49D]">
              {inspirationTag}
            </span>
          )}
        </div>

        <div className="pt-2.5 border-t border-[#5A5759]/30 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#D4D0CD] font-medium">
            <span className="font-bold text-[#D5B490]">
              {isBasicPlan
                ? locale === "ar"
                  ? "ضمن باقة بيسك · 149 ر.س (شاملة الضريبة)"
                  : "In Basic · 149 SAR (VAT incl.)"
                : locale === "ar"
                ? "ضمن باقة برو · 449 ر.س (شاملة الضريبة)"
                : "In Pro · 449 SAR (VAT incl.)"}
            </span>
            <span
              className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                item.isPremium ?? !isBasicPlan
                  ? "bg-[#BC9368]/15 border-[#BC9368]/45 text-[#FDE68A]"
                  : "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
              }`}
            >
              {item.isPremium ?? !isBasicPlan
                ? locale === "ar"
                  ? "مميز"
                  : "Premium"
                : locale === "ar"
                ? "أساسي"
                : "Standard"}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onQuickPreview(item, "card")}
                className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-lg border border-[#5A5759]/60 hover:border-[#BC9368] text-[#D4D0CD] hover:text-[#FFFFFF] bg-[#1B1B1B] cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "معاينة الدعوة" : "Preview"}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickPreview(item, "video")}
                className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-lg border border-[#BC9368]/40 hover:border-[#BC9368] text-[#D5B490] hover:text-[#FFFFFF] bg-[#161412] cursor-pointer transition-colors"
                title={locale === "ar" ? "تشغيل فيديو القالب" : "Play Video Reel"}
              >
                <Film className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "فيديو ريلز" : "Video"}</span>
              </button>
            </div>
            <Link
              href={`/templates/${item.slug}`}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1 text-xs font-bold text-[#BC9368] hover:text-[#D5B490] transition-colors px-1"
            >
              <span>{locale === "ar" ? "شاهدوا التصميم" : "Details"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function resolveFilterCategoryFromQuery(queryCat?: string | null): string {
  if (!queryCat) return "all";
  const normalized = queryCat.trim().toLowerCase();
  if (normalized === "all" || normalized === "wedding" || normalized === "weddings") {
    return "all";
  }
  if (normalized.includes("video") || normalized.includes("couture") || normalized.includes("فيديو")) {
    return "video-couture";
  }
  if (normalized.includes("paint") || normalized.includes("illustrat") || normalized.includes("عالم")) {
    return "illustrated";
  }
  if (normalized.includes("seal") || normalized.includes("wax") || normalized.includes("ختم")) {
    return "wax-sealed";
  }
  if (normalized.includes("islam") || normalized.includes("إسلام")) {
    return "islamic";
  }
  if (normalized.includes("flower") || normalized.includes("blossom") || normalized.includes("زهر")) {
    return "blossom";
  }
  if (normalized.includes("conf") || normalized.includes("corp") || normalized.includes("summit") || normalized.includes("مؤتمر") || normalized.includes("شرك")) {
    return "conferences";
  }
  if (
    normalized.includes("newborn") ||
    normalized.includes("baby") ||
    normalized.includes("molud") ||
    normalized.includes("مولود") ||
    normalized.includes("بشارة")
  ) {
    return "newborn";
  }
  if (normalized.includes("anime") || normalized.includes("eid") || normalized.includes("kid") || normalized.includes("أنمي") || normalized.includes("عيد") || normalized.includes("أطفال")) {
    return "anime-kids";
  }
  if (normalized.includes("occasion") || normalized.includes("gala") || normalized.includes("grad") || normalized.includes("celebrat")) {
    return "occasions";
  }
  return normalized;
}

function TemplatesContent() {
  const { locale, direction } = useDirection();
  const router = useRouter();
  const isRtl = direction === "rtl";
  const searchParams = useSearchParams();
  const queryCat = searchParams.get("category");

  const [selectedCategory, setSelectedCategory] = useState<string>(() =>
    resolveFilterCategoryFromQuery(queryCat)
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [previewingTemplate, setPreviewingTemplate] = useState<CanonicalWeddingTheme | null>(null);
  const [previewTab, setPreviewTab] = useState<"card" | "video">("card");
  const [customModalAnimeImg, setCustomModalAnimeImg] = useState<string | null>(null);
  const [modalOpenerVariant, setModalOpenerVariant] = useState<string | null>(null);

  const openQuickPreview = (item: CanonicalWeddingTheme, initialTab: "card" | "video" = "card") => {
    setPreviewTab(initialTab);
    setCustomModalAnimeImg(null);
    setModalOpenerVariant(null);
    setPreviewingTemplate(item);
  };

  const previewAnimeStoryboard = useMemo(
    () => (previewingTemplate ? resolveAnimeStoryboard(previewingTemplate.slug) : null),
    [previewingTemplate]
  );

  useEffect(() => {
    setSelectedCategory(resolveFilterCategoryFromQuery(queryCat));
  }, [queryCat]);

  // Dynamically derived filter counts from curated catalog (zero fabricated numbers)
  const coutureVideoThemes = useMemo(
    () =>
      COUTURE_VIDEO_SUITE_SLUGS.map((slug) =>
        GALLERY_WEDDING_THEMES.find((t) => t.slug === slug)
      ).filter((t): t is CanonicalWeddingTheme => Boolean(t)),
    []
  );

  const categories = useMemo(() => {
    const countOf = (cat: FilterCategory) => {
      if (cat === "all") return GALLERY_WEDDING_THEMES.length;
      if (cat === "video-couture") return coutureVideoThemes.length;
      return GALLERY_WEDDING_THEMES.filter((t) => t.galleryCategory === cat).length;
    };

    return [
      { id: "all" as const, labelAr: `الكل (${countOf("all")})`, labelEn: `All (${countOf("all")})` },
      {
        id: "video-couture" as const,
        labelAr: `عروض الفيديو المتحركة (${countOf("video-couture")})`,
        labelEn: `Animated Video Suites (${countOf("video-couture")})`,
      },
      { id: "wax-sealed" as const, labelAr: `مختومة بالحب (${countOf("wax-sealed")})`, labelEn: `Sealed with Love (${countOf("wax-sealed")})` },
      { id: "illustrated" as const, labelAr: `عوالم مرسومة (${countOf("illustrated")})`, labelEn: `Illustrated Worlds (${countOf("illustrated")})` },
      { id: "islamic" as const, labelAr: `تصاميم إسلامية (${countOf("islamic")})`, labelEn: `Islamic Heritage (${countOf("islamic")})` },
      { id: "blossom" as const, labelAr: `مجموعة الأزهار (${countOf("blossom")})`, labelEn: `Botanical Collection (${countOf("blossom")})` },
      { id: "occasions" as const, labelAr: `الاحتفالات والتخرج (${countOf("occasions")})`, labelEn: `Occasions & Honors (${countOf("occasions")})` },
      { id: "conferences" as const, labelAr: `المؤتمرات والقمم (${countOf("conferences")})`, labelEn: `Conferences & Summits (${countOf("conferences")})` },
      { id: "anime-kids" as const, labelAr: `أنمي الأعياد والأطفال (${countOf("anime-kids")})`, labelEn: `Anime Eid & Kids (${countOf("anime-kids")})` },
      { id: "newborn" as const, labelAr: `قدوم مولود (${countOf("newborn")})`, labelEn: `Newborn Arrival (${countOf("newborn")})` },
    ];
  }, [coutureVideoThemes.length]);

  const filteredTemplates = useMemo(() => {
    const byCat =
      selectedCategory === "all"
        ? [
            ...coutureVideoThemes,
            ...GALLERY_WEDDING_THEMES.filter((t) => !COUTURE_VIDEO_SUITE_SET.has(t.slug)),
          ]
        : selectedCategory === "video-couture"
        ? coutureVideoThemes
        : GALLERY_WEDDING_THEMES.filter((t) => t.galleryCategory === selectedCategory);

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byCat;

    return byCat.filter((t) =>
      [
        t.nameAr,
        t.nameEn,
        t.descAr,
        t.descEn,
        t.slug,
        t.categoryLabelAr,
        t.categoryLabelEn,
        t.sampleCoupleAr,
        t.sampleCoupleEn,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [selectedCategory, searchQuery, coutureVideoThemes]);

  const handleUseTemplate = (theme: CanonicalWeddingTheme) => {
    try {
      localStorage.setItem("invailix_selected_template", theme.slug);
    } catch {}
    router.push(`/checkout?templateId=${encodeURIComponent(theme.slug)}&plan=${theme.recommendedPlanCode}`);
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col font-arabic" dir={direction}>
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-8">
        {/* Top Official Brand Standard Banner */}
        <div className="rounded-2xl bg-[#0C0A0A] border border-[#BC9368]/30 text-[#D5B490] py-2.5 px-4 text-center text-xs font-bold flex items-center justify-center gap-2 select-none shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>
            {locale === "ar"
              ? `مكتبة تصاميم إنفايليكس المعتمدة — ${GALLERY_WEDDING_THEMES.length} تصميماً فاخراً للزفاف والمناسبات مشمولة في باقة B2C Pro (449 ر.س شاملة الضريبة)`
              : `INVAILIX Curated Suite — All ${GALLERY_WEDDING_THEMES.length} Luxury Themes Included in B2C Pro (449 SAR VAT incl.)`}
          </span>
        </div>

        {/* Page Title & Intro Callout */}
        <div className="text-center max-w-3xl mx-auto space-y-4 pt-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#FFFFFF] tracking-tight">
            {locale === "ar"
              ? "افتحوا كل تصميم وشاهدوا تماماً ما سيراه ضيوفكم."
              : "Open each design and see exactly what your guests will see."}
          </h1>

          {/* Approved Package Callout Box */}
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl p-4 sm:p-5 text-center shadow-lg max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-1.5 text-sm sm:text-base font-bold text-[#D5B490]">
              <Check className="w-4 h-4 stroke-[3] text-[#BC9368]" />
              <span>
                {locale === "ar"
                  ? `باقة البرو (449 ر.س شاملة الضريبة) تفتح كافة القوالب (${GALLERY_WEDDING_THEMES.length} تصميماً معتمداً)`
                  : `B2C Pro Plan (449 SAR VAT incl.) Unlocks All ${GALLERY_WEDDING_THEMES.length} Curated Themes`}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#D4D0CD] mt-1.5 leading-relaxed">
              {locale === "ar"
                ? "اختاروا التصميم وبدّلوه بحرّية من استوديو التخصيص، مع رابط خاص لكل ضيف، خريطة موقع، وعدّ تنازلي، وتأكيد حضور فوري."
                : "Customize every section inside INVAILIX Studio with private guest links, maps, countdown, and instant RSVP."}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252322] text-[#D4D0CD] text-xs font-medium border border-[#5A5759]/40">
            <span>
              {locale === "ar"
                ? "متعددة اللغات: كل تصميم متوفر بالعربية والإنجليزية"
                : "Multilingual: Every design supports Arabic & English"}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#BC9368] absolute start-4 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="templates-search-input"
              placeholder={
                locale === "ar"
                  ? "ابحث باسم القالب أو المناسبة (مثل: حرير، تخرج، مولود، أنمي)..."
                  : "Search templates by name or occasion (e.g. silk, graduation, newborn)..."
              }
              className="w-full min-h-[46px] ps-11 pe-10 py-2.5 rounded-2xl bg-[#252322] border border-[#5A5759]/45 focus:border-[#BC9368] text-xs sm:text-sm text-[#FFFFFF] placeholder:text-[#ABA49D] focus:outline-none transition-colors shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label={locale === "ar" ? "مسح البحث" : "Clear search"}
                onClick={() => setSearchQuery("")}
                className="absolute end-3 p-1 rounded-full text-[#ABA49D] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-center flex-wrap gap-2 pt-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[44px] sm:min-h-[40px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#BC9368] text-[#0C0A0A] shadow-md shadow-[#BC9368]/20 border border-[#BC9368]"
                    : "bg-[#252322] text-[#D4D0CD] border border-[#5A5759]/40 hover:border-[#BC9368] hover:text-[#FFFFFF]"
                }`}
              >
                {locale === "ar" ? cat.labelAr : cat.labelEn}
              </button>
            );
          })}
        </div>

        {/* Live Couture Video Suites Spotlight (6 Auto-Playing Motion Previews at Top of Page) */}
        {(selectedCategory === "all" || selectedCategory === "video-couture") && !searchQuery.trim() && (
          <section
            data-testid="couture-video-suites-spotlight"
            className="rounded-3xl bg-gradient-to-b from-[#171310] via-[#1E1915] to-[#14110F] border border-[#BC9368]/45 p-5 sm:p-7 shadow-2xl space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#5A5759]/30 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#F5DFB0] text-xs font-bold">
                  <Film className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span>
                    {locale === "ar"
                      ? "عروض الفيديو السينمائية الجديدة (6 قوالب متحركة)"
                      : "New Couture Video Suites (6 Animated Openers)"}
                  </span>
                </div>
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#FFFFFF]">
                  {locale === "ar"
                    ? "ستائر مخملية، شرائط حرير، أبواب ثلاثية الأبعاد، وأختام شمعية متحركة"
                    : "Velvet Curtains, Silk Ribbons, 3D Gatefold Doors & Wax Seals in Motion"}
                </h2>
                <p className="text-xs sm:text-sm text-[#D4D0CD]">
                  {locale === "ar"
                    ? "تعمل المعاينة تلقائياً بدون صوت — اضغطوا على أي تصميم لتخصيص الأسماء والتاريخ والموسيقى أو تصدير فيديو الدعوة MP4."
                    : "Muted live previews play automatically — open any suite to personalize names, date, music, and export full MP4 video."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                <Link
                  href="/reels"
                  data-testid="open-full-reels-studio-link"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shadow"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "استوديو صناعة الريلز (MP4)" : "Open Reels Studio (MP4)"}</span>
                </Link>
                {selectedCategory !== "video-couture" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("video-couture")}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#252322] hover:bg-[#BC9368] text-[#D5B490] hover:text-[#0C0A0A] border border-[#BC9368]/45 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {locale === "ar" ? "عرض فيديوهات الكوتور فقط" : "Filter Couture Videos"}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {coutureVideoThemes.map((suite) => {
                const videoSrc = resolveThemeMediaUrl(suite.heroVideoUrl) || suite.heroVideoUrl || undefined;
                const posterSrc = resolveThemeMediaUrl(suite.coverSvg) || suite.coverSvg || undefined;
                return (
                  <div
                    key={suite.slug}
                    data-testid={`couture-spotlight-card-${suite.slug}`}
                    className="group rounded-2xl bg-[#221E1B] border border-[#5A5759]/45 hover:border-[#BC9368] overflow-hidden flex flex-col shadow-lg transition-all duration-300 hover:-translate-y-1"
                  >
                    <Link
                      href={`/templates/${suite.slug}`}
                      className="relative aspect-[3/4] w-full bg-[#0E0C0B] overflow-hidden block"
                    >
                      {videoSrc && (
                        <video
                          src={videoSrc}
                          poster={posterSrc}
                          preload="metadata"
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-x-0 top-0 p-2 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
                        <span className="px-2 py-0.5 rounded-full bg-black/65 border border-[#BC9368]/50 text-[9.5px] font-bold text-[#F5DFB0] inline-flex items-center gap-1">
                          <Film className="w-2.5 h-2.5 text-[#BC9368]" />
                          <span>MP4</span>
                        </span>
                        {suite.durationSec && (
                          <span dir="ltr" className="px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-[#E4D3C4]">
                            {suite.durationSec}s
                          </span>
                        )}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                        <div className="text-xs sm:text-sm font-extrabold text-white line-clamp-1">
                          {locale === "ar" ? suite.nameAr : suite.nameEn}
                        </div>
                        <div className="text-[10px] text-[#D5B490] line-clamp-1">
                          {locale === "ar" ? suite.openerStyleLabelAr : suite.openerStyleLabelEn}
                        </div>
                      </div>
                    </Link>

                    <div className="p-2.5 flex flex-col gap-1.5 bg-[#221E1B]">
                      <Link
                        href={`/templates/${suite.slug}`}
                        className="min-h-[44px] sm:min-h-[36px] w-full rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-colors px-2"
                      >
                        <span>{locale === "ar" ? "تخصيص القالب" : "Customize"}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => openQuickPreview(suite, "video")}
                        className="min-h-[44px] sm:min-h-[34px] w-full rounded-xl bg-[#161412] hover:bg-[#2E2925] border border-[#BC9368]/40 text-[#F5DFB0] text-[10.5px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer px-2"
                      >
                        <Play className="w-3 h-3 text-[#BC9368]" />
                        <span>{locale === "ar" ? "تشغيل ريلز الصوت" : "Full Video Reel"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Dual-Phone Cards Grid or Empty State */}
        {filteredTemplates.length === 0 ? (
          <div className="rounded-3xl bg-[#252322] border border-[#5A5759]/40 p-10 text-center space-y-4 max-w-lg mx-auto">
            <p className="text-sm font-bold text-[#FFFFFF]">
              {locale === "ar"
                ? "لا توجد نماذج متوفرة في هذا التصنيف حالياً"
                : "No templates available in this category currently"}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              {locale === "ar" ? "استعراض كافة النماذج" : "Browse All Templates"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 pt-4">
            {filteredTemplates.map((item) => (
              <DualPhoneCard
                key={item.slug}
                item={item}
                locale={locale}
                isRtl={isRtl}
                onQuickPreview={openQuickPreview}
              />
            ))}
          </div>
        )}

        {/* Interactive Simulator Banner Callout */}
        <div className="mt-14 bg-gradient-to-r from-stone-900 to-[#181926] text-white rounded-3xl p-6 sm:p-8 border border-amber-400/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/10 text-amber-300 text-xs font-bold border border-amber-400/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "محاكي ثلاثي الأبعاد وصوت حي" : "3D Physics & Live Web Audio"}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">
              {locale === "ar"
                ? "جرّبوا محاكي فتح الدعوة وصوت الأجراس والجسيمات الذهبية"
                : "Experience interactive opening chimes and gold stardust"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 max-w-xl">
              {locale === "ar"
                ? "اضغطوا على «معاينة الدعوة» أو ادخلوا صفحة كل قالب لتجربة فتح الظرف التفاعلي والتمرير وتأكيد الحضور RSVP."
                : "Click Preview on any design above or open its detail simulator to test envelope physics, smooth scroll, and RSVP."}
            </p>
          </div>

          <Link
            href="/templates/silk-ribbon"
            className="px-6 py-3 rounded-xl bg-[#D8AE7F] text-[#0C0A0A] font-extrabold text-sm hover:bg-[#F4E8DB] transition-all shadow-lg shrink-0 flex items-center gap-2"
          >
            <span>{locale === "ar" ? "افتحوا محاكي شريط الحرير الآن" : "Launch Simulator"}</span>
            {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </Link>
        </div>
      </main>

      {/* Quick Mobile Opener & Invitation Preview Modal */}
      {previewingTemplate && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewingTemplate(null)}
        >
          <div
            className={`w-full ${
              previewAnimeStoryboard ? "max-w-4xl" : "max-w-xl"
            } bg-[#161413] border border-[#BC9368]/50 rounded-3xl overflow-hidden shadow-2xl my-8`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#5A5759]/30 flex flex-wrap items-center justify-between gap-3 text-white">
              <div>
                <h3 className="font-bold text-base">
                  {locale === "ar" ? previewingTemplate.nameAr : previewingTemplate.nameEn}
                </h3>
                <p className="text-xs text-[#D5B490]">
                  {locale === "ar"
                    ? `${previewingTemplate.sampleCoupleAr || "حفل زفاف عبدالرحمن & نورة"} · ${previewingTemplate.sampleVenueAr || "قاعة ريتز كارلتون"}`
                    : `${previewingTemplate.sampleCoupleEn} · ${previewingTemplate.sampleVenueEn}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingTemplate(null)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/10 text-[#D4D0CD] hover:text-white cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Switcher: Interactive Card vs Video Reel */}
            <div className="px-5 py-2.5 border-b border-[#5A5759]/25 bg-[#12100F] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewTab("card")}
                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  previewTab === "card"
                    ? "bg-[#BC9368] text-[#0C0A0A]"
                    : "text-[#D4D0CD] hover:text-white bg-[#1B1B1B] border border-white/10"
                }`}
              >
                <MailOpen className="w-3.5 h-3.5" />
                <span>{locale === "ar" ? "الكرت السينمائي التفاعلي" : "Interactive Envelope"}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("video")}
                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  previewTab === "video"
                    ? "bg-[#BC9368] text-[#0C0A0A]"
                    : "text-[#D4D0CD] hover:text-white bg-[#1B1B1B] border border-white/10"
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>{locale === "ar" ? "فيديو الدعوة بالصوت والأنيميشن" : "Animated Music Video"}</span>
              </button>
            </div>

            <div className="p-4 max-h-[70vh] overflow-y-auto bg-[#0C0A0A]">
              {previewTab === "card" ? (
                previewAnimeStoryboard ? (
                  <div className="w-full max-w-3xl mx-auto">
                    <AnimeStoryInvitation
                      key={previewingTemplate.slug}
                      storyboard={previewAnimeStoryboard}
                      honoreeName={locale === "ar" ? previewingTemplate.sampleGroomAr : previewingTemplate.sampleGroomEn}
                      dateStr={previewingTemplate.sampleDateStr}
                      venue={locale === "ar" ? previewingTemplate.sampleVenueAr : previewingTemplate.sampleVenueEn}
                      hostsText={locale === "ar" ? previewingTemplate.sampleHostsAr : previewingTemplate.sampleHostsEn}
                      customCharacterImageUrl={customModalAnimeImg}
                      onCustomCharacterUpload={setCustomModalAnimeImg}
                      onGenerateVideoClick={() => setPreviewTab("video")}
                      locale={locale === "en" ? "en" : "ar"}
                    />
                  </div>
                ) : COUTURE_VIDEO_SUITE_SET.has(previewingTemplate.slug) ? (
                  <RoyalPhoneEnvelopeShowcase
                    key={previewingTemplate.slug}
                    slug={previewingTemplate.slug}
                    titleAr={previewingTemplate.nameAr}
                    titleEn={previewingTemplate.nameEn}
                    coupleAr={previewingTemplate.sampleCoupleAr}
                    coupleEn={previewingTemplate.sampleCoupleEn}
                    hostsAr={previewingTemplate.sampleHostsAr}
                    hostsEn={previewingTemplate.sampleHostsEn}
                    poemAr={previewingTemplate.poemAr || previewingTemplate.descAr}
                    poemEn={previewingTemplate.poemEn || previewingTemplate.descEn}
                    venueAr={previewingTemplate.sampleVenueAr}
                    venueEn={previewingTemplate.sampleVenueEn}
                    eventDate="2027-05-29T20:00:00"
                    dateStrAr={previewingTemplate.sampleDateStr}
                    openerVariant={previewingTemplate.openerVariant}
                    motifKey={previewingTemplate.motifKey}
                    category={previewingTemplate.category}
                    accentColor={previewingTemplate.palette.primary}
                    secondaryColor={previewingTemplate.palette.secondary}
                    artImageUrl={previewingTemplate.artSvg}
                    coverImageUrl={previewingTemplate.coverSvg}
                    heroVideoUrl={previewingTemplate.heroVideoUrl}
                    musicTrack={previewingTemplate.defaultMusicTrack || "ROMANTIC_HARP"}
                    dressCodeSwatches={previewingTemplate.dressCodeSwatches}
                    defaultPaperMode={previewingTemplate.palette.isLightBackground ? "ivory" : "dark"}
                    locale={locale === "en" ? "en" : "ar"}
                  />
                ) : (
                  <InvitationOpeningExperience
                    variant={previewingTemplate.openerVariant || "ROYAL_ENVELOPE"}
                    particleMood={
                      previewingTemplate.slug === "anime-kids-balloons"
                        ? "FLOATING_BALLOONS"
                        : previewingTemplate.slug === "anime-eid-lanterns"
                        ? "FIREWORKS_SPARKS"
                        : previewingTemplate.category === "CONFERENCE"
                        ? "GOLD_CONFETTI"
                        : resolveOccasionWorld(previewingTemplate.category).particleMood
                    }
                    showScratchDateReveal={true}
                    allowVariantSwitch={true}
                    onVariantChange={(v) => setModalOpenerVariant(v)}
                    recipientName={locale === "ar" ? "ضيفنا الكريم" : "Honored Guest"}
                    hostsText={locale === "ar" ? previewingTemplate.sampleHostsAr : previewingTemplate.sampleHostsEn}
                    coupleNames={locale === "ar" ? previewingTemplate.sampleCoupleAr : previewingTemplate.sampleCoupleEn}
                    coverImageUrl={previewingTemplate.coverSvg}
                    eventDate="2026-11-20T20:00:00Z"
                  >
                    <InvitationRenderer
                      event={{
                        id: `preview-${previewingTemplate.slug}`,
                        name: locale === "ar" ? previewingTemplate.sampleCoupleAr : previewingTemplate.sampleCoupleEn,
                        slug: previewingTemplate.slug,
                        eventType: previewingTemplate.category,
                        accessModel: "INVITE_ONLY",
                        startDateTime: "2026-11-20T20:00:00Z",
                        venueName: locale === "ar" ? previewingTemplate.sampleVenueAr : previewingTemplate.sampleVenueEn,
                        venueAddress: locale === "ar" ? "الرياض، المملكة العربية السعودية" : "Riyadh, Saudi Arabia",
                      }}
                      brand={{
                        primaryColor: previewingTemplate.palette.primary,
                        secondaryColor: previewingTemplate.palette.secondary,
                        accentColor: previewingTemplate.palette.accent,
                        backgroundColor: previewingTemplate.palette.background,
                        textColor: previewingTemplate.palette.text,
                      }}
                      invitation={{
                        template: previewingTemplate,
                        layoutConfig: {
                          openerVariant: previewingTemplate.openerVariant,
                          weddingDetails: {
                            groomName: locale === "ar" ? previewingTemplate.sampleGroomAr : previewingTemplate.sampleGroomEn,
                            brideName: locale === "ar" ? previewingTemplate.sampleBrideAr : previewingTemplate.sampleBrideEn,
                            hostsText: locale === "ar" ? previewingTemplate.sampleHostsAr : previewingTemplate.sampleHostsEn,
                          },
                        },
                      }}
                      activeOpenerVariant={modalOpenerVariant}
                      hideCountdownScratch={true}
                      guest={{
                        id: "preview-guest",
                        name: locale === "ar" ? "الأستاذ عبدالله بن فهد" : "Abdullah Al-Fahad",
                        rsvpStatus: "PENDING",
                      }}
                      viewport="mobile"
                      previewMode={true}
                    />
                  </InvitationOpeningExperience>
                )
              ) : (
                <VideoReelGenerator
                  title={locale === "ar" ? previewingTemplate.sampleCoupleAr : previewingTemplate.sampleCoupleEn}
                  subtitle={locale === "ar" ? previewingTemplate.nameAr : previewingTemplate.nameEn}
                  verse={locale === "ar" ? (previewingTemplate.poemAr || previewingTemplate.descAr) : (previewingTemplate.poemEn || previewingTemplate.descEn)}
                  venue={locale === "ar" ? previewingTemplate.sampleVenueAr : previewingTemplate.sampleVenueEn}
                  dateStr={previewingTemplate.sampleDateStr}
                  hostsText={locale === "ar" ? previewingTemplate.sampleHostsAr : previewingTemplate.sampleHostsEn}
                  particleMood={
                    previewingTemplate.slug === "anime-kids-balloons"
                      ? "FLOATING_BALLOONS"
                      : previewingTemplate.slug === "anime-eid-lanterns"
                      ? "FIREWORKS_SPARKS"
                      : previewingTemplate.category === "CONFERENCE"
                      ? "GOLD_CONFETTI"
                      : resolveOccasionWorld(previewingTemplate.category).particleMood
                  }
                  defaultCinemaTheme={resolveThemeReelPreset(previewingTemplate).cinemaTheme}
                  defaultSoundtrack={resolveThemeReelPreset(previewingTemplate).soundtrack}
                  accentColor={previewingTemplate.palette.primary}
                  secondaryColor={previewingTemplate.palette.secondary}
                  backgroundColor={previewingTemplate.palette.background}
                  coverImageUrl={customModalAnimeImg || previewingTemplate.coverSvg || previewingTemplate.artSvg}
                  locale={locale === "en" ? "en" : "ar"}
                />
              )}
            </div>

            <div className="px-5 py-4 border-t border-[#5A5759]/30 flex flex-wrap items-center justify-between gap-3 bg-[#1B1B1B]">
              <Link
                href={`/templates/${previewingTemplate.slug}`}
                className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#D5B490] hover:underline"
              >
                {locale === "ar" ? "فتح المحاكي الكامل والباقات ←" : "Open Full Simulator →"}
              </Link>
              <button
                type="button"
                onClick={() => handleUseTemplate(previewingTemplate)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] hover:opacity-95 text-[#0C0A0A] font-bold text-xs cursor-pointer"
              >
                {locale === "ar" ? "اختيار القالب والمتابعة" : "Select & Continue"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function TemplatesCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1B1B1B] flex items-center justify-center text-[#D4D0CD]">
          Loading Gallery...
        </div>
      }
    >
      <TemplatesContent />
    </Suspense>
  );
}
