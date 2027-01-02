"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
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
  TEMPLATE_OCCASION_SECTIONS,
  resolveTemplateOccasionSection,
  getTemplateOccasionSectionSpec,
  resolveOccasionWorld,
  resolveThemeReelPreset,
  resolveAnimeStoryboard,
  resolveThemeMediaUrl,
  buildInvitationRenderData,
  type CanonicalWeddingTheme,
  type TemplateOccasionSectionId,
} from "@sharrifna/shared";
import {
  RegisteredTemplateShowcase,
  hasRegisteredShowcase,
} from "@/components/invitation/TemplateRegistry";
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
  Volume2,
  VolumeX,
  RotateCcw,
} from "lucide-react";

type StyleFilterCategory =
  | "all"
  | "wax-sealed"
  | "illustrated"
  | "islamic"
  | "blossom"
  | "occasions";

type FilterCategory =
  | "all"
  | TemplateOccasionSectionId
  | "wax-sealed"
  | "illustrated"
  | "islamic"
  | "blossom"
  | "occasions";

const OCCASION_SECTION_ID_SET = new Set<string>(
  TEMPLATE_OCCASION_SECTIONS.map((sec) => sec.id)
);

const STYLE_FILTER_ID_SET = new Set<string>([
  "wax-sealed",
  "illustrated",
  "islamic",
  "blossom",
  "occasions",
]);

const COUTURE_VIDEO_SUITE_SLUGS = [
  "anime-eid-lanterns",
  "anime-kids-balloons",
  "anime-sea-captain",
  "anime-soccer-striker",
  "anime-ocean-coral",
  "anime-royal-princess",
  "anime-sky-hero",
  "anime-ninja-scroll",
  "anime-sakura-party",
  "newborn-sage-cart-reception",
  "newborn-pastel-table-welcome",
  "newborn-blush-pram-reception",
  "newborn-royal-blue-reception",
  "newborn-celestial-moon",
  "newborn-princess-blossom",
  "newborn-prince-cradle",
  "saffron-mehfil",
  "celebration-joy",
  "moonlight-garden-wedding",
  "royal-midnight-wedding",
  "dream-carnival-birthday",
  "rose-snow-city",
  "alpine-winter-express",
  "winter-carousel-village",
  "winter-opera-gala",
  "safari-storybook",
  "pastel-space-mission",
  "rooftop-after-dark",
  "midnight-black-tie",
  "starlit-fashion-birthday",
  "chateaucore-princess",
  "saudi-pearl-palace-wedding",
  "najdi-heritage-wedding",
  "venue-story-wedding",
  "neon-city-wedding",
  "luxury-unboxing-wedding",
  "crimson-opera-curtains",
  "pearl-zafaf",
  "moonlit-coast-wedding",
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
  eager = false,
  onQuickPreview,
}: {
  item: CanonicalWeddingTheme;
  locale: string;
  isRtl: boolean;
  eager?: boolean;
  onQuickPreview: (item: CanonicalWeddingTheme, initialTab?: "card" | "video") => void;
}) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const isBasicPlan = item.recommendedPlanCode === "B2C_BASIC";
  const openerChip = getOpenerChipLabel(item, locale === "ar");
  const inspirationTag = locale === "ar" ? item.inspirationTagAr : item.inspirationTagEn;
  const sectionSpec = getTemplateOccasionSectionSpec(resolveTemplateOccasionSection(item));
  const ARTWORK_MATCHED_VIDEO_SLUGS = new Set([
    "silk-ribbon",
    "bustan-floral",
    "ward-rose",
    "velvet-atelier",
    "liwan-olive",
    "palace-gates",
    "lilac-lavender",
    "emerald-ekran",
    "diriyah-najdi",
    "pearl-zafaf",
    "saffron-mehfil",
    "newborn-prince-cradle",
    "royal-rose-palace",
    "pearl-palace-wedding",
    "spring-garden-wedding",
    "spring-garden-story",
    "celebration-joy",
    "graduation-honors",
    "royal-celebration-night",
    "joy-garden",
    "executive-summit",
    "leadership-majlis",
    "future-horizon",
    "winter-opera-gala",
    "winter-carousel-village",
    "alpine-winter-express",
    "rose-snow-city",
    "dream-carnival-birthday",
    "royal-midnight-wedding",
    "moonlight-garden-wedding",
    "safari-storybook",
    "pastel-space-mission",
    "rooftop-after-dark",
    "midnight-black-tie",
    "starlit-fashion-birthday",
    "chateaucore-princess",
    "saudi-pearl-palace-wedding",
    "najdi-heritage-wedding",
    "venue-story-wedding",
    "neon-city-wedding",
    "luxury-unboxing-wedding",
    "crimson-opera-curtains",
    "moonlit-coast-wedding",
    "anime-eid-lanterns",
    "anime-kids-adventure",
    "anime-sakura-festival",
    "anime-kids-balloons",
    "anime-sea-captain",
    "anime-soccer-striker",
    "anime-ocean-coral",
    "anime-royal-princess",
    "anime-sky-hero",
    "anime-ninja-scroll",
    "anime-sakura-party",
    "newborn-prince-cradle",
    "royal-baby-oasis",
    "celestial-blue-prince",
    "rose-pearl-princess",
    "newborn-princess-blossom",
    "newborn-celestial-moon",
    "newborn-royal-blue-reception",
    "newborn-blush-pram-reception",
    "newborn-pastel-table-welcome",
    "newborn-sage-cart-reception",
  ]);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [manualVideoState, setManualVideoState] = useState<null | "play" | "pause">(null);
  const hasMatchingVideo = Boolean(item.heroVideoUrl && ARTWORK_MATCHED_VIDEO_SLUGS.has(item.slug));
  const showVideo = Boolean(
    hasMatchingVideo && (manualVideoState === "play" || (manualVideoState === null && (isInView || isHovered)))
  );
  const resolvedVideoSrc = resolveThemeMediaUrl(item.heroVideoUrl) || item.heroVideoUrl || undefined;

  useEffect(() => {
    if (!hasMatchingVideo || typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px", threshold: 0.12 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [hasMatchingVideo]);

  useEffect(() => {
    const el = videoElRef.current;
    if (!el) return;
    if (showVideo) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [showVideo, resolvedVideoSrc]);

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-[#252322] rounded-2xl border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
      data-testid={`template-card-${item.slug}`}
    >
      {/* Phone Stage Preview Container (Zaffa Dual Tactile Phones + Hover Curtain/Flap Peek) */}
      <div className="bg-gradient-to-b from-[#171411] via-[#1C1814] to-[#131110] relative h-[342px] sm:h-[354px] flex flex-col items-center justify-center p-4 pb-10 overflow-hidden select-none border-b border-[#5A5759]/30">
        <Link
          href={`/templates/${item.slug}`}
          aria-label={locale === "ar" ? item.nameAr : item.nameEn}
          className="absolute inset-0 z-10 cursor-pointer"
        />
        {/* Subtle studio glow tinted to theme palette */}
        <div
          className="absolute inset-x-8 top-5 bottom-5 rounded-full blur-2xl opacity-30 pointer-events-none group-hover:opacity-45 transition-opacity duration-500"
          style={{ backgroundColor: item.palette.primary }}
        />

        <div className="relative z-20 flex items-center justify-center pointer-events-none">
          {/* Secondary Companion Phone (Tactile Sealed Envelope + Hover Curtain/Flap Peek + Specular Foil Sweep) */}
          <div
            className="w-[106px] h-[198px] bg-[#141211] rounded-[23px] p-[3px] shadow-[0_14px_30px_rgba(0,0,0,0.65)] border -rotate-6 translate-x-4 translate-y-3 z-0 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:-rotate-9 group-hover:translate-x-5"
            style={{ borderColor: `${item.palette.primary}77` }}
          >
            <div
              className="w-full h-full rounded-[19px] overflow-hidden relative bg-[#F8F3EA] border flex flex-col items-center justify-center"
              style={{ borderColor: `${item.palette.accent}99` }}
            >
              <div className="w-8 h-2 bg-[#0C0A0A] rounded-full mx-auto absolute top-1.5 left-1/2 -translate-x-1/2 z-30" />
              {item.coverSvg &&
                (eager ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolveThemeMediaUrl(item.coverSvg) || item.coverSvg}
                    alt={locale === "ar" ? item.nameAr : item.nameEn}
                    loading="eager"
                    decoding="sync"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolveThemeMediaUrl(item.coverSvg) || item.coverSvg}
                    alt={locale === "ar" ? item.nameAr : item.nameEn}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ))}
              <ThemeCoverFoilOverlay item={item} />
              <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FFF8E6]/45 to-transparent skew-x-[-20deg] -translate-x-full group-hover:translate-x-[320%] transition-transform duration-700 ease-out z-20" />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#FAF6EE]/30 to-transparent -translate-x-full group-hover:translate-x-0 transition-transform duration-500 z-20" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#FAF6EE]/30 to-transparent translate-x-full group-hover:translate-x-0 transition-transform duration-500 z-20" />
            </div>
          </div>

          {/* Primary Foreground Cinema iPhone (Full-Screen Animated Invitation Video / Hero Showcase) */}
          <div
            className="w-[156px] h-[278px] bg-[#141211] rounded-[30px] p-[4.5px] shadow-[0_22px_48px_rgba(0,0,0,0.85)] border-2 rotate-2 -translate-x-2 z-10 transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-0"
            style={{ borderColor: `${item.palette.primary}CC` }}
          >
            <div
              className="w-full h-full rounded-[25px] overflow-hidden relative bg-[#120F0D] border flex flex-col"
              style={{ borderColor: `${item.palette.accent}88` }}
            >
              {/* iPhone Dynamic Island */}
              <div className="w-12 h-3 bg-[#080707] rounded-full mx-auto absolute top-2 left-1/2 -translate-x-1/2 z-30 border border-white/10" />

              {showVideo ? (
                <video
                  ref={videoElRef}
                  src={resolvedVideoSrc}
                  poster={resolveThemeMediaUrl(item.artSvg) || item.artSvg || undefined}
                  preload="none"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  {item.artSvg &&
                    (eager ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveThemeMediaUrl(item.artSvg) || item.artSvg}
                        alt={locale === "ar" ? item.nameAr : item.nameEn}
                        loading="eager"
                        decoding="sync"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveThemeMediaUrl(item.artSvg) || item.artSvg}
                        alt={locale === "ar" ? item.nameAr : item.nameEn}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ))}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 pt-8 bg-gradient-to-t from-black/90 via-black/55 to-transparent text-center z-10">
                    <div className="font-amiri font-arabic text-xs font-extrabold text-white leading-tight line-clamp-1">
                      {locale === "ar" ? item.sampleCoupleAr : item.sampleCoupleEn}
                    </div>
                    <div className="text-[8.5px] text-[#F5DFB0] font-semibold mt-0.5 line-clamp-1">
                      {item.sampleDateStr}
                    </div>
                  </div>
                </>
              )}

              {hasMatchingVideo && (
                <button
                  type="button"
                  data-testid={`template-video-toggle-${item.slug}`}
                  aria-label={
                    showVideo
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
                    setManualVideoState(showVideo ? "pause" : "play");
                  }}
                  className="pointer-events-auto touch-manipulation absolute top-7 right-2 z-40 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black/95 backdrop-blur-sm text-[9px] font-bold text-[#FDE68A] inline-flex items-center gap-1 cursor-pointer border border-[#BC9368]/60 shadow"
                >
                  {showVideo ? (
                    <Pause className="w-2.5 h-2.5" />
                  ) : (
                    <Play className="w-2.5 h-2.5" />
                  )}
                  <span>
                    {showVideo
                      ? locale === "ar"
                        ? "حي"
                        : "LIVE"
                      : locale === "ar"
                      ? "تشغيل"
                      : "PLAY"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Non-Overlapping Tap Pill Cleanly Positioned Below Phones */}
        <div className="absolute inset-x-0 bottom-2 flex justify-center z-20 pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-[#241E18]/95 border border-[#BC9368]/45 text-[#FAF6EE] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-colors text-[10px] font-bold shadow">
            {locale === "ar" ? "اضغطوا لفتح الدعوة" : "Tap to Open"}
          </span>
        </div>
      </div>

      {/* Card Info Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3 bg-[#252322]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/templates/${item.slug}`}>
              <h3 className="text-base sm:text-lg font-bold text-[#FFFFFF] font-arabic group-hover:text-[#D5B490] transition-colors">
                {locale === "ar" ? item.nameAr : item.nameEn}
              </h3>
            </Link>
            <p className="text-xs font-semibold mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border"
                style={{
                  color: sectionSpec.accentHex,
                  borderColor: `${sectionSpec.accentHex}55`,
                  backgroundColor: `${sectionSpec.accentHex}14`,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: sectionSpec.accentHex }}
                />
                <span>{locale === "ar" ? sectionSpec.cardBadgeAr : sectionSpec.cardBadgeEn}</span>
              </span>
              <span className="text-[10.5px] text-[#ABA49D] font-medium">
                {locale === "ar" ? item.categoryLabelAr : item.categoryLabelEn}
              </span>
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

function resolveFilterCategoryFromQuery(queryCat?: string | null): FilterCategory {
  if (!queryCat) return "all";
  const normalized = queryCat.trim().toLowerCase();
  if (normalized === "all") {
    return "all";
  }
  if (
    normalized === "birthday" ||
    normalized === "birthdays" ||
    normalized.includes("ميلاد")
  ) {
    return "birthdays";
  }
  if (
    normalized.includes("newborn") ||
    normalized.includes("baby") ||
    normalized.includes("molud") ||
    normalized.includes("مولود") ||
    normalized.includes("مواليد") ||
    normalized.includes("بشارة")
  ) {
    return "newborn";
  }
  if (
    normalized === "jaha" ||
    normalized === "engagement" ||
    normalized === "engagements" ||
    normalized === "nikah" ||
    normalized === "milkah" ||
    normalized.includes("جاهة") ||
    normalized.includes("خطب") ||
    normalized.includes("خطوب") ||
    normalized.includes("ملك") ||
    normalized.includes("عقد")
  ) {
    return "engagements";
  }
  if (
    normalized === "joy" ||
    normalized === "joy-celebrations" ||
    normalized === "celebration" ||
    normalized === "celebrations" ||
    normalized === "gala" ||
    normalized === "galas" ||
    normalized.includes("فرح") ||
    normalized.includes("أفراح") ||
    normalized.includes("افراح") ||
    normalized.includes("احتفال")
  ) {
    return "joy-celebrations";
  }
  if (
    normalized === "wedding" ||
    normalized === "weddings" ||
    normalized.includes("زفاف") ||
    normalized.includes("أعراس") ||
    normalized.includes("اعراس") ||
    normalized.includes("عرس")
  ) {
    return "weddings";
  }
  if (
    normalized.includes("grad") ||
    normalized.includes("تخرج") ||
    normalized.includes("خريج")
  ) {
    return "graduations";
  }
  if (
    normalized.includes("conf") ||
    normalized.includes("corp") ||
    normalized.includes("summit") ||
    normalized.includes("مؤتمر") ||
    normalized.includes("شرك") ||
    normalized.includes("أعمال")
  ) {
    return "conferences";
  }
  if (
    normalized.includes("anime") ||
    normalized.includes("eid") ||
    normalized.includes("kid") ||
    normalized.includes("أنمي") ||
    normalized.includes("انمي") ||
    normalized.includes("عيد") ||
    normalized.includes("أطفال") ||
    normalized.includes("اطفال")
  ) {
    return "anime-kids";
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
  if (normalized.includes("occasion")) {
    return "occasions";
  }
  return "all";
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
  const [selectedStyleFilter, setSelectedStyleFilter] = useState<StyleFilterCategory>("all");
  const [selectedColorTone, setSelectedColorTone] = useState<string>("all");
  const [selectedTier, setSelectedTier] = useState<"all" | "premium" | "standard">("all");
  const [sortBy, setSortBy] = useState<"featured" | "name" | "opener">("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [previewingTemplate, setPreviewingTemplate] = useState<CanonicalWeddingTheme | null>(null);
  const [previewTab, setPreviewTab] = useState<"card" | "video">("card");
  const [customModalAnimeImg, setCustomModalAnimeImg] = useState<string | null>(null);
  const [modalOpenerVariant, setModalOpenerVariant] = useState<string | null>(null);
  const [modalIntroDone, setModalIntroDone] = useState(false);
  const [modalVideoMuted, setModalVideoMuted] = useState(true);
  const [showCustomReelStudio, setShowCustomReelStudio] = useState(false);

  const openQuickPreview = (item: CanonicalWeddingTheme, initialTab: "card" | "video" = "card") => {
    setPreviewTab(initialTab);
    setCustomModalAnimeImg(null);
    setModalOpenerVariant(null);
    setModalIntroDone(false);
    setModalVideoMuted(true);
    setShowCustomReelStudio(false);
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
  const couturePriorityThemes = useMemo(
    () =>
      COUTURE_VIDEO_SUITE_SLUGS.map((slug) =>
        GALLERY_WEDDING_THEMES.find((t) => t.slug === slug)
      ).filter((t): t is CanonicalWeddingTheme => Boolean(t)),
    []
  );

  const weddingThemesOrdered = useMemo(() => {
    const allWeddings = GALLERY_WEDDING_THEMES.filter((t) => t.category === "WEDDING");
    return [
      ...couturePriorityThemes.filter((t) => t.category === "WEDDING"),
      ...allWeddings.filter((t) => !COUTURE_VIDEO_SUITE_SET.has(t.slug)),
    ];
  }, [couturePriorityThemes]);

  const sectionsMeta = useMemo(() => {
    const countMap = new Map<TemplateOccasionSectionId, number>();
    for (const sec of TEMPLATE_OCCASION_SECTIONS) {
      countMap.set(sec.id, 0);
    }
    for (const t of GALLERY_WEDDING_THEMES) {
      const sid = resolveTemplateOccasionSection(t);
      countMap.set(sid, (countMap.get(sid) ?? 0) + 1);
    }
    return TEMPLATE_OCCASION_SECTIONS.map((sec) => ({
      ...sec,
      count: countMap.get(sec.id) ?? 0,
    }));
  }, []);

  const categories = useMemo(() => {
    return [
      {
        id: "all" as const,
        labelAr: `الكل (${GALLERY_WEDDING_THEMES.length})`,
        labelEn: `All (${GALLERY_WEDDING_THEMES.length})`,
        accentHex: "#BC9368",
      },
      ...sectionsMeta.map((sec) => ({
        id: sec.id,
        labelAr: `${sec.tabLabelAr} (${sec.count})`,
        labelEn: `${sec.tabLabelEn} (${sec.count})`,
        accentHex: sec.accentHex,
      })),
    ];
  }, [sectionsMeta]);

  const styleFilterOptions: ReadonlyArray<{
    id: StyleFilterCategory;
    labelAr: string;
    labelEn: string;
  }> = useMemo(
    () => [
      { id: "all", labelAr: "جميع الأساليب", labelEn: "All Styles" },
      { id: "wax-sealed", labelAr: "مختومة بالحب", labelEn: "Sealed with Love" },
      { id: "illustrated", labelAr: "عوالم مرسومة", labelEn: "Illustrated Worlds" },
      { id: "islamic", labelAr: "تصاميم إسلامية", labelEn: "Islamic Heritage" },
      { id: "blossom", labelAr: "مجموعة الأزهار", labelEn: "Botanical Collection" },
      { id: "occasions", labelAr: "مناسبات واحتفالات", labelEn: "Occasions & Honors" },
    ],
    []
  );

  const getThemeColorTone = (t: CanonicalWeddingTheme): string => {
    const hex = (t.palette.primary || "").replace("#", "");
    if (hex.length !== 6) return "gold-ivory";
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const l = (max + min) / 2;
    if (d < 0.08) return l < 0.35 ? "dark-luxury" : "gold-ivory";
    let h = 0;
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
    if (h >= 75 && h < 170) return "green-olive";
    if (h >= 170 && h < 260) return "blue-sky";
    if (h >= 260 || h < 22) return "rose-velvet";
    return "gold-ivory";
  };

  const hasExtraFilters =
    selectedStyleFilter !== "all" ||
    selectedColorTone !== "all" ||
    selectedTier !== "all" ||
    sortBy !== "featured";

  const filteredTemplates = useMemo(() => {
    const orderedAll = [
      ...couturePriorityThemes,
      ...GALLERY_WEDDING_THEMES.filter((t) => !COUTURE_VIDEO_SUITE_SET.has(t.slug)),
    ];

    const byCat =
      selectedCategory === "all"
        ? orderedAll
        : OCCASION_SECTION_ID_SET.has(selectedCategory)
        ? orderedAll.filter((t) => resolveTemplateOccasionSection(t) === selectedCategory)
        : STYLE_FILTER_ID_SET.has(selectedCategory)
        ? orderedAll.filter((t) => t.galleryCategory === selectedCategory)
        : weddingThemesOrdered;

    const byStyle =
      selectedStyleFilter === "all"
        ? byCat
        : byCat.filter((t) => t.galleryCategory === selectedStyleFilter);

    const byColor =
      selectedColorTone === "all"
        ? byStyle
        : byStyle.filter((t) => getThemeColorTone(t) === selectedColorTone);

    const byTier =
      selectedTier === "all"
        ? byColor
        : byColor.filter((t) => {
            const isPrem = t.isPremium ?? t.recommendedPlanCode !== "B2C_BASIC";
            return selectedTier === "premium" ? isPrem : !isPrem;
          });

    const q = searchQuery.trim().toLowerCase();
    const matched = !q
      ? byTier
      : byTier.filter((t) => {
          const sec = getTemplateOccasionSectionSpec(resolveTemplateOccasionSection(t));
          return [
            t.nameAr,
            t.nameEn,
            t.descAr,
            t.descEn,
            t.slug,
            t.categoryLabelAr,
            t.categoryLabelEn,
            t.sampleCoupleAr,
            t.sampleCoupleEn,
            sec.titleAr,
            sec.titleEn,
            sec.tabLabelAr,
            sec.tabLabelEn,
          ]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(q));
        });

    if (sortBy === "name") {
      return [...matched].sort((a, b) =>
        locale === "ar"
          ? a.nameAr.localeCompare(b.nameAr, "ar")
          : a.nameEn.localeCompare(b.nameEn, "en")
      );
    }
    if (sortBy === "opener") {
      return [...matched].sort((a, b) => a.openerVariant.localeCompare(b.openerVariant));
    }
    if (sortBy === "featured" && selectedCategory === "conferences") {
      const confPriority = ["leadership-majlis", "future-horizon", "executive-summit"];
      return [...matched].sort((a, b) => {
        const ai = confPriority.indexOf(a.slug);
        const bi = confPriority.indexOf(b.slug);
        if (ai === -1 && bi === -1) return 0;
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      });
    }
    return matched;
  }, [
    selectedCategory,
    selectedStyleFilter,
    selectedColorTone,
    selectedTier,
    sortBy,
    searchQuery,
    locale,
    couturePriorityThemes,
    weddingThemesOrdered,
  ]);

  const groupedSections = useMemo(() => {
    const sortItemsForSection = (
      items: CanonicalWeddingTheme[],
      prioritySlugs: readonly string[]
    ) => {
      if (sortBy !== "featured") return items;
      const rank = new Map<string, number>();
      prioritySlugs.forEach((s, idx) => rank.set(s, idx));
      return [...items].sort((a, b) => {
        const ra = rank.get(a.slug) ?? 999;
        const rb = rank.get(b.slug) ?? 999;
        return ra - rb;
      });
    };

    return TEMPLATE_OCCASION_SECTIONS.map((sec) => {
      const items = filteredTemplates.filter(
        (t) => resolveTemplateOccasionSection(t) === sec.id
      );
      return {
        ...sec,
        items: sortItemsForSection(items, sec.prioritySlugs),
      };
    }).filter((sec) => sec.items.length > 0);
  }, [filteredTemplates, sortBy]);

  const activeSectionSpec = useMemo(() => {
    if (!OCCASION_SECTION_ID_SET.has(selectedCategory)) return null;
    return getTemplateOccasionSectionSpec(selectedCategory as TemplateOccasionSectionId);
  }, [selectedCategory]);

  const selectCategoryAndScrollTop = (catId: string) => {
    setSelectedCategory(catId);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToSection = (sectionId: TemplateOccasionSectionId) => {
    if (typeof document === "undefined") return;
    const el = document.getElementById(`section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
                  ? "ابحث باسم القالب أو المناسبة..."
                  : "Search by template or occasion..."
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

        {/* Category Filter Tabs (Separated by Occasion) */}
        <div
          className="flex items-center justify-center flex-wrap gap-2 pt-2"
          data-testid="templates-occasion-tabs"
        >
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-testid={`occasion-tab-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[44px] sm:min-h-[40px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer inline-flex items-center gap-2 ${
                  isActive
                    ? "bg-[#BC9368] text-[#0C0A0A] shadow-md shadow-[#BC9368]/20 border border-[#BC9368] font-bold"
                    : "bg-[#252322] text-[#D4D0CD] border border-[#5A5759]/40 hover:border-[#BC9368] hover:text-[#FFFFFF]"
                }`}
              >
                {cat.id !== "all" && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: isActive ? "#0C0A0A" : cat.accentHex,
                    }}
                  />
                )}
                <span>{locale === "ar" ? cat.labelAr : cat.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Section Jump Bar (Visible in "All" grouped view) */}
        {selectedCategory === "all" && groupedSections.length > 1 && (
          <div
            className="rounded-2xl bg-[#161413] border border-[#BC9368]/25 px-3 sm:px-4 py-3 flex items-center gap-2 overflow-x-auto"
            data-testid="templates-section-jump-bar"
          >
            <span className="text-[11px] font-bold text-[#D5B490] shrink-0 whitespace-nowrap">
              {locale === "ar" ? "انتقال سريع للأقسام:" : "Jump to section:"}
            </span>
            {groupedSections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="shrink-0 whitespace-nowrap min-h-[34px] px-3 py-1 rounded-xl bg-[#221F1D] hover:bg-[#2C2724] border border-[#5A5759]/40 hover:border-[#BC9368] text-[11px] font-semibold text-[#F4EFEA] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span
                  className="font-mono text-[10px] font-bold"
                  style={{ color: sec.accentHex }}
                >
                  {sec.orderNumber}
                </span>
                <span>{locale === "ar" ? sec.tabLabelAr : sec.tabLabelEn}</span>
                <span className="text-[10px] text-[#ABA49D]">({sec.items.length})</span>
              </button>
            ))}
          </div>
        )}

        {/* Secondary Smart Filters: Color Tone, Plan Tier & Sort */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#161413] border border-[#5A5759]/30 px-4 py-3"
          data-testid="templates-smart-filters"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#ABA49D]">
              {locale === "ar" ? "اللون:" : "Tone:"}
            </span>
            {[
              { id: "all", ar: "الكل", en: "All", dot: "#BC9368" },
              { id: "gold-ivory", ar: "ذهبي وعاجي", en: "Gold & Ivory", dot: "#DFC07A" },
              { id: "rose-velvet", ar: "وردي ومخملي", en: "Rose & Velvet", dot: "#C86B79" },
              { id: "green-olive", ar: "أخضر وزيتوني", en: "Emerald & Olive", dot: "#5B7A54" },
              { id: "blue-sky", ar: "أزرق وسماوي", en: "Azure & Sky", dot: "#6B9CC9" },
            ].map((tone) => {
              const active = selectedColorTone === tone.id;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => setSelectedColorTone(tone.id)}
                  data-testid={`filter-tone-${tone.id}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition cursor-pointer border ${
                    active
                      ? "bg-[#BC9368]/20 border-[#BC9368] text-[#FDE68A]"
                      : "bg-[#252322] border-[#5A5759]/35 text-[#D4D0CD] hover:border-[#BC9368]/60 hover:text-white"
                  }`}
                >
                  {tone.id !== "all" && (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/25"
                      style={{ backgroundColor: tone.dot }}
                    />
                  )}
                  <span>{locale === "ar" ? tone.ar : tone.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedStyleFilter}
              onChange={(e) => setSelectedStyleFilter(e.target.value as StyleFilterCategory)}
              data-testid="filter-style-select"
              aria-label={locale === "ar" ? "تصفية حسب أسلوب التصميم" : "Filter by design style"}
              className="min-h-[36px] px-3 rounded-xl bg-[#252322] border border-[#5A5759]/45 focus:border-[#BC9368] text-[11px] font-semibold text-[#FFFFFF] focus:outline-none cursor-pointer"
            >
              {styleFilterOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {locale === "ar" ? opt.labelAr : opt.labelEn}
                </option>
              ))}
            </select>

            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value as "all" | "premium" | "standard")}
              data-testid="filter-tier-select"
              aria-label={locale === "ar" ? "تصفية حسب الباقة" : "Filter by tier"}
              className="min-h-[36px] px-3 rounded-xl bg-[#252322] border border-[#5A5759]/45 focus:border-[#BC9368] text-[11px] font-semibold text-[#FFFFFF] focus:outline-none cursor-pointer"
            >
              <option value="all">{locale === "ar" ? "جميع الباقات" : "All Tiers"}</option>
              <option value="premium">{locale === "ar" ? "مميز (برو)" : "Premium (Pro)"}</option>
              <option value="standard">{locale === "ar" ? "أساسي (بيسك)" : "Standard (Basic)"}</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "name" | "opener")}
              data-testid="filter-sort-select"
              aria-label={locale === "ar" ? "ترتيب القوالب" : "Sort templates"}
              className="min-h-[36px] px-3 rounded-xl bg-[#252322] border border-[#5A5759]/45 focus:border-[#BC9368] text-[11px] font-semibold text-[#FFFFFF] focus:outline-none cursor-pointer"
            >
              <option value="featured">{locale === "ar" ? "الأبرز أولاً" : "Featured First"}</option>
              <option value="name">{locale === "ar" ? "الاسم (أ - ي)" : "Name (A - Z)"}</option>
              <option value="opener">{locale === "ar" ? "أسلوب الفتح" : "Opener Style"}</option>
            </select>

            <span className="text-[11px] font-bold text-[#D5B490] px-2">
              {locale === "ar"
                ? `${filteredTemplates.length} قالب`
                : `${filteredTemplates.length} shown`}
            </span>

            {hasExtraFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStyleFilter("all");
                  setSelectedColorTone("all");
                  setSelectedTier("all");
                  setSortBy("featured");
                }}
                className="text-[11px] font-bold text-[#BC9368] hover:text-[#FDE68A] underline cursor-pointer px-1"
              >
                {locale === "ar" ? "إعادة ضبط" : "Reset"}
              </button>
            )}
          </div>
        </div>

        {/* Separated Occasion Sections or Filtered Grid / Empty State */}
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
                setSelectedStyleFilter("all");
                setSelectedColorTone("all");
                setSelectedTier("all");
                setSortBy("featured");
                setSearchQuery("");
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              {locale === "ar" ? "استعراض كافة النماذج" : "Browse All Templates"}
            </button>
          </div>
        ) : activeSectionSpec ? (
          <section
            id={`section-${activeSectionSpec.id}`}
            data-testid={`templates-section-${activeSectionSpec.id}`}
            className="space-y-6 pt-2 scroll-mt-28"
          >
            <div
              className="rounded-3xl bg-[#161413] border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl"
              style={{ borderColor: `${activeSectionSpec.accentHex}44` }}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-black border"
                    style={{
                      color: activeSectionSpec.accentHex,
                      borderColor: `${activeSectionSpec.accentHex}66`,
                      backgroundColor: `${activeSectionSpec.accentHex}1A`,
                    }}
                  >
                    {activeSectionSpec.orderNumber}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
                    {locale === "ar" ? activeSectionSpec.titleAr : activeSectionSpec.titleEn}
                  </h2>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#252322] border border-[#5A5759]/40 text-[#D5B490]">
                    {locale === "ar"
                      ? `${filteredTemplates.length} قالب`
                      : `${filteredTemplates.length} templates`}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#D4D0CD] max-w-2xl leading-relaxed">
                  {locale === "ar" ? activeSectionSpec.subtitleAr : activeSectionSpec.subtitleEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => selectCategoryAndScrollTop("all")}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#252322] hover:bg-[#2F2B29] border border-[#5A5759]/50 hover:border-[#BC9368] text-xs font-bold text-[#F4EFEA] transition-colors shrink-0 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isRtl ? <ArrowRight className="w-3.5 h-3.5 text-[#BC9368]" /> : <ArrowLeft className="w-3.5 h-3.5 text-[#BC9368]" />}
                <span>{locale === "ar" ? "عرض كل الأقسام" : "View All Sections"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              {filteredTemplates.map((item, idx) => (
                <DualPhoneCard
                  key={item.slug}
                  item={item}
                  locale={locale}
                  isRtl={isRtl}
                  eager={idx < 8}
                  onQuickPreview={openQuickPreview}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-14 pt-2" data-testid="templates-grouped-sections">
            {groupedSections.map((sec, secIdx) => (
              <section
                key={sec.id}
                id={`section-${sec.id}`}
                data-testid={`templates-section-${sec.id}`}
                className="space-y-5 scroll-mt-28"
              >
                <div
                  className="rounded-3xl bg-gradient-to-l from-[#1C1917] to-[#141211] border p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
                  style={{ borderColor: `${sec.accentHex}40` }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-black border"
                        style={{
                          color: sec.accentHex,
                          borderColor: `${sec.accentHex}66`,
                          backgroundColor: `${sec.accentHex}1A`,
                        }}
                      >
                        {sec.orderNumber}
                      </span>
                      <h2 className="text-lg sm:text-2xl font-extrabold text-[#FFFFFF]">
                        {locale === "ar" ? sec.titleAr : sec.titleEn}
                      </h2>
                      <span
                        className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                        style={{
                          color: sec.accentHex,
                          borderColor: `${sec.accentHex}45`,
                          backgroundColor: `${sec.accentHex}12`,
                        }}
                      >
                        {locale === "ar"
                          ? `${sec.items.length} ${sec.items.length === 1 ? "قالب" : sec.items.length === 2 ? "قالبان" : sec.items.length <= 10 ? "قوالب" : "قالباً"}`
                          : `${sec.items.length} ${sec.items.length === 1 ? "template" : "templates"}`}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#D4D0CD]/90 max-w-2xl leading-relaxed">
                      {locale === "ar" ? sec.subtitleAr : sec.subtitleEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectCategoryAndScrollTop(sec.id)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#252322] hover:bg-[#2F2B29] border border-[#5A5759]/50 hover:border-[#BC9368] text-xs font-bold text-[#F4EFEA] transition-colors shrink-0 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {locale === "ar" ? "عرض هذا القسم فقط" : "Open Section Only"}
                    </span>
                    {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-[#BC9368]" /> : <ArrowRight className="w-3.5 h-3.5 text-[#BC9368]" />}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                  {sec.items.map((item, idx) => (
                    <DualPhoneCard
                      key={item.slug}
                      item={item}
                      locale={locale}
                      isRtl={isRtl}
                      eager={secIdx === 0 && idx < 8}
                      onQuickPreview={openQuickPreview}
                    />
                  ))}
                </div>
              </section>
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
                previewingTemplate.heroVideoUrl && !modalIntroDone ? (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative w-full max-w-[330px] aspect-[9/16] rounded-3xl overflow-hidden border-2 border-[#BC9368]/60 bg-[#090808] shadow-2xl">
                      <video
                        key={previewingTemplate.slug}
                        src={resolveThemeMediaUrl(previewingTemplate.heroVideoUrl) || previewingTemplate.heroVideoUrl}
                        poster={
                          resolveThemeMediaUrl(previewingTemplate.coverSvg || previewingTemplate.artSvg) ||
                          previewingTemplate.coverSvg ||
                          previewingTemplate.artSvg ||
                          undefined
                        }
                        autoPlay
                        playsInline
                        muted={modalVideoMuted}
                        onEnded={() => setModalIntroDone(true)}
                        className="w-full h-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10">
                        <span className="px-2.5 py-1 rounded-full bg-black/70 border border-[#BC9368]/50 text-[10px] font-bold text-[#F5DFB0]">
                          {locale === "ar" ? "الفيديو الاستفتاحي" : "Opening Video"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setModalVideoMuted((m) => !m)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-white/25 text-[10px] font-bold text-white cursor-pointer"
                        >
                          {modalVideoMuted ? <VolumeX className="w-3 h-3 text-[#F5DFB0]" /> : <Volume2 className="w-3 h-3 text-[#F5DFB0]" />}
                          <span>{modalVideoMuted ? (locale === "ar" ? "تشغيل الصوت" : "Unmute") : (locale === "ar" ? "كتم" : "Mute")}</span>
                        </button>
                      </div>
                      <div className="absolute bottom-4 inset-x-4 flex flex-col items-center gap-2 z-10">
                        <button
                          type="button"
                          onClick={() => setModalIntroDone(true)}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs font-extrabold shadow-lg cursor-pointer transition"
                        >
                          {locale === "ar" ? "دخول بطاقة الدعوة التفاعلية ←" : "Enter Interactive Invitation →"}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {previewingTemplate.heroVideoUrl && (
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => setModalIntroDone(false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B1B1B] border border-[#BC9368]/45 text-[11px] font-bold text-[#F5DFB0] hover:border-[#BC9368] cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3 text-[#BC9368]" />
                          <span>{locale === "ar" ? "إعادة تشغيل الفيديو الاستفتاحي" : "Replay Opening Video"}</span>
                        </button>
                      </div>
                    )}
                    {previewAnimeStoryboard ? (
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
                    ) : hasRegisteredShowcase(previewingTemplate.slug) ? (
                      <div
                        data-testid="gallery-modal-registered-showcase"
                        className="w-full max-w-[430px] mx-auto"
                      >
                        <RegisteredTemplateShowcase
                          slug={previewingTemplate.slug}
                          data={buildInvitationRenderData({
                            event: {
                              id: `gallery-preview-${previewingTemplate.slug}`,
                              slug: previewingTemplate.slug,
                              name:
                                locale === "ar"
                                  ? previewingTemplate.sampleCoupleAr
                                  : previewingTemplate.sampleCoupleEn,
                              eventType: previewingTemplate.category,
                              startDateTime: "2027-05-29T20:00:00.000Z",
                              venueName:
                                locale === "ar"
                                  ? previewingTemplate.sampleVenueAr
                                  : previewingTemplate.sampleVenueEn,
                            },
                            invitation: {
                              template: previewingTemplate,
                              headline:
                                locale === "ar"
                                  ? previewingTemplate.sampleCoupleAr
                                  : previewingTemplate.sampleCoupleEn,
                              body:
                                locale === "ar"
                                  ? previewingTemplate.poemAr || previewingTemplate.descAr
                                  : previewingTemplate.poemEn || previewingTemplate.descEn,
                              layoutConfig: {
                                openerVariant: previewingTemplate.openerVariant,
                                weddingDetails: {
                                  groomName:
                                    locale === "ar"
                                      ? previewingTemplate.sampleGroomAr
                                      : previewingTemplate.sampleGroomEn,
                                  brideName:
                                    locale === "ar"
                                      ? previewingTemplate.sampleBrideAr
                                      : previewingTemplate.sampleBrideEn,
                                  hostsText:
                                    locale === "ar"
                                      ? previewingTemplate.sampleHostsAr
                                      : previewingTemplate.sampleHostsEn,
                                },
                              },
                            },
                            locale: locale === "en" ? "en" : "ar",
                            isPreview: true,
                          })}
                          viewportMode="mobile"
                          defaultPaperMode={
                            previewingTemplate.palette.isLightBackground ? "ivory" : "dark"
                          }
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
                    )}
                  </div>
                )
              ) : (
                <div className="space-y-4">
                  {previewingTemplate.heroVideoUrl && (
                    <div className="flex flex-col items-center space-y-3">
                      <div className="relative w-full max-w-[330px] aspect-[9/16] rounded-3xl overflow-hidden border-2 border-[#BC9368]/60 bg-[#090808] shadow-2xl">
                        <video
                          key={`reel-${previewingTemplate.slug}`}
                          src={resolveThemeMediaUrl(previewingTemplate.heroVideoUrl) || previewingTemplate.heroVideoUrl}
                          poster={
                            resolveThemeMediaUrl(previewingTemplate.coverSvg || previewingTemplate.artSvg) ||
                            previewingTemplate.coverSvg ||
                            previewingTemplate.artSvg ||
                            undefined
                          }
                          autoPlay
                          loop
                          controls
                          playsInline
                          muted={modalVideoMuted}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCustomReelStudio((v) => !v)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/50 hover:border-[#BC9368] text-[11px] font-bold text-[#D5B490] cursor-pointer"
                      >
                        {showCustomReelStudio
                          ? locale === "ar"
                            ? "إخفاء استوديو ريلز الأسماء المخصصة"
                            : "Hide Custom Storyboard Studio"
                          : locale === "ar"
                          ? "توليد فيديو إضافي بالأسماء والموسيقى"
                          : "Generate Custom Name Storyboard Reel"}
                      </button>
                    </div>
                  )}

                  {(!previewingTemplate.heroVideoUrl || showCustomReelStudio) && (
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
