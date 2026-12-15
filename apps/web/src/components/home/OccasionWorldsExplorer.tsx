"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import {
  ALL_OCCASION_WORLDS,
  OCCASION_FLAIR_BURSTS,
  resolveExtendedOccasionWorld,
  resolveOccasionReelPreset,
  getOccasionRecommendedThemes,
  resolveWeddingTheme,
  type ExtendedOccasionWorldDefinition,
  type OccasionCardPreset,
  type OccasionFlairKind,
} from "@sharrifna/shared";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import {
  Sparkles,
  Film,
  MailOpen,
  ArrowLeft,
  ArrowRight,
  Crown,
  GraduationCap,
  HeartHandshake,
  Cake,
  Baby,
  Building2,
  RotateCcw,
  ExternalLink,
  Gem,
  Flower2,
  Calendar,
  MapPin,
} from "lucide-react";

const WORLD_ICON_MAP = {
  weddings: Crown,
  engagements: HeartHandshake,
  graduations: GraduationCap,
  birthdays: Cake,
  kids: Baby,
  conferences: Building2,
} as const;

function SealedOccasionMotif({
  kind,
  primaryHex,
  secondaryHex,
}: {
  kind: OccasionFlairKind;
  primaryHex: string;
  secondaryHex: string;
}) {
  if (kind === "ENGAGEMENT_RING_SHIMMER") {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" aria-hidden="true">
        <circle cx="25" cy="27" r="11" fill="none" stroke={primaryHex} strokeWidth="2.4" />
        <circle cx="39" cy="27" r="11" fill="none" stroke={secondaryHex} strokeWidth="2.4" />
        <polygon points="39,9 43,14 39,19 35,14" fill="#FFFFFF" stroke={secondaryHex} strokeWidth="1.2" />
        <path d="M39 3 V7 M33 7 L36 10 M45 7 L42 10" stroke={secondaryHex} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "GRADUATION_CAP_CONFETTI") {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" aria-hidden="true">
        <polygon points="32,8 56,19 32,30 8,19" fill={primaryHex} fillOpacity="0.22" stroke={primaryHex} strokeWidth="2" />
        <path d="M18 25 V34 C18 39 46 39 46 34 V25" fill="none" stroke={primaryHex} strokeWidth="2" />
        <path d="M51 21 V35" stroke={secondaryHex} strokeWidth="2" strokeLinecap="round" />
        <circle cx="51" cy="36" r="2.5" fill={secondaryHex} />
      </svg>
    );
  }
  if (kind === "BIRTHDAY_FIREWORKS") {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" aria-hidden="true">
        <circle cx="32" cy="24" r="4" fill={secondaryHex} />
        <path
          d="M32 6 V14 M32 34 V42 M14 24 H22 M42 24 H50 M19 11 L25 17 M39 31 L45 37 M45 11 L39 17 M25 31 L19 37"
          stroke={primaryHex}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="19" cy="11" r="2" fill={secondaryHex} />
        <circle cx="45" cy="11" r="2" fill="#38BDF8" />
        <circle cx="45" cy="37" r="2" fill="#F472B6" />
      </svg>
    );
  }
  if (kind === "KIDS_PASTEL_BALLOONS") {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" aria-hidden="true">
        <ellipse cx="22" cy="19" rx="8" ry="10" fill={primaryHex} fillOpacity="0.88" />
        <ellipse cx="42" cy="18" rx="8" ry="10" fill={secondaryHex} fillOpacity="0.88" />
        <ellipse cx="32" cy="14" rx="8.5" ry="10.5" fill="#FBBF24" fillOpacity="0.92" />
        <path d="M22 29 Q20 37 23 44 M32 25 Q33 34 31 44 M42 28 Q44 37 41 44" fill="none" stroke="#E5E0DB" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "CONFERENCE_EXECUTIVE_SUMMIT") {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" aria-hidden="true">
        <rect x="14" y="10" width="36" height="24" rx="4" fill={primaryHex} fillOpacity="0.16" stroke={primaryHex} strokeWidth="2" />
        <path d="M24 38 H40 M32 34 V38" stroke={primaryHex} strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="32,15 37,22 32,29 27,22" fill={secondaryHex} fillOpacity="0.85" stroke={primaryHex} strokeWidth="1.2" />
      </svg>
    );
  }
  // WEDDING_BLOSSOMS (Zafaf royal arch + blossom crest)
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9 shrink-0" aria-hidden="true">
      <path d="M12 43 V23 C12 13 22 7 32 5 C42 7 52 13 52 23 V43" fill="none" stroke={primaryHex} strokeWidth="1.8" />
      <path d="M32 16 C36 20 37 26 32 32 C27 26 28 20 32 16 Z" fill={secondaryHex} fillOpacity="0.9" />
      <path d="M23 23 C28 22 31 25 32 30 C27 30 24 28 23 23 Z" fill={primaryHex} fillOpacity="0.8" />
      <path d="M41 23 C36 22 33 25 32 30 C37 30 40 28 41 23 Z" fill={primaryHex} fillOpacity="0.8" />
    </svg>
  );
}

function FlairParticleGlyph({
  kind,
  color,
  sizePx,
}: {
  kind: OccasionFlairKind;
  color: string;
  sizePx: number;
}) {
  if (kind === "KIDS_PASTEL_BALLOONS") {
    return (
      <svg width={sizePx} height={sizePx * 1.45} viewBox="0 0 24 36" aria-hidden="true">
        <ellipse cx="12" cy="11" rx="9" ry="10.5" fill={color} />
        <ellipse cx="9" cy="7.5" rx="2.4" ry="3.6" fill="#FFFFFF" fillOpacity="0.45" />
        <path d="M12 22 Q14 28 11 35" fill="none" stroke="#E5E0DB" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "ENGAGEMENT_RING_SHIMMER") {
    return (
      <svg width={sizePx} height={sizePx} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1 Q12 12 23 12 Q12 12 12 23 Q12 12 1 12 Q12 12 12 1 Z" fill={color} />
      </svg>
    );
  }
  if (kind === "BIRTHDAY_FIREWORKS") {
    return (
      <svg width={sizePx} height={sizePx} viewBox="0 0 24 24" aria-hidden="true">
        <line x1="12" y1="2" x2="12" y2="22" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="12" cy="4" r="2.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (kind === "GRADUATION_CAP_CONFETTI") {
    return (
      <span
        className="block rounded-[2px]"
        style={{
          width: `${sizePx}px`,
          height: `${Math.max(5, Math.round(sizePx * 0.58))}px`,
          backgroundColor: color,
        }}
      />
    );
  }
  if (kind === "CONFERENCE_EXECUTIVE_SUMMIT") {
    return (
      <svg width={sizePx} height={sizePx} viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="12,2 21,12 12,22 3,12" fill={color} fillOpacity="0.9" />
      </svg>
    );
  }
  // WEDDING_BLOSSOMS
  return (
    <svg width={sizePx} height={sizePx * 1.15} viewBox="0 0 24 28" aria-hidden="true">
      <path d="M12 2 C19 4, 22 14, 12 26 C2 14, 5 4, 12 2 Z" fill={color} />
    </svg>
  );
}

export interface OccasionOpenerPreviewCardProps {
  world: ExtendedOccasionWorldDefinition;
  card: OccasionCardPreset;
  displayTitle?: string;
  displayVenue?: string;
  displayDate?: string;
  compact?: boolean;
  testIdPrefix?: string;
}

const PLAYFUL_SPARKLE_NODES = [
  { id: "s1", topPct: 16, leftPct: 14, color: "#FDE68A", delayMs: 40 },
  { id: "s2", topPct: 20, leftPct: 84, color: "#F472B6", delayMs: 120 },
  { id: "s3", topPct: 72, leftPct: 12, color: "#38BDF8", delayMs: 190 },
  { id: "s4", topPct: 76, leftPct: 86, color: "#34D399", delayMs: 260 },
  { id: "s5", topPct: 38, leftPct: 90, color: "#FBBF24", delayMs: 90 },
  { id: "s6", topPct: 42, leftPct: 10, color: "#A78BFA", delayMs: 160 },
] as const;

/**
 * Deterministic, SSR-safe tactile interactive opener preview tailored for each Occasion World
 * (including Conferences & Anime Eid/Kids worlds).
 * Unseals on click/tap with occasion-matched celebration flair (rose/gold blossoms, ring shimmer,
 * floating graduation cap & gold confetti, fireworks glow, floating pastel balloons + sparkles, or summit podium crest).
 */
export function OccasionOpenerPreviewCard({
  world,
  card,
  displayTitle,
  displayVenue,
  displayDate,
  compact = false,
  testIdPrefix = "occasion-opener-preview",
}: OccasionOpenerPreviewCardProps) {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const [isOpened, setIsOpened] = useState(false);

  // Reset preview seal smoothly when switching world or card preset
  useEffect(() => {
    setIsOpened(false);
  }, [world.slug, card.id]);

  const titleText = displayTitle?.trim() || (isAr ? card.sampleTitleAr : card.sampleTitleEn);
  const venueText = displayVenue?.trim() || (isAr ? card.sampleVenueAr : card.sampleVenueEn);
  const dateText = displayDate?.trim() || card.sampleDateStr;
  const verseText = isAr ? card.sampleVerseAr : card.sampleVerseEn;
  const flair = world.flair;
  const burstNodes = OCCASION_FLAIR_BURSTS[flair.kind];
  const isKidsOrAnime =
    flair.kind === "KIDS_PASTEL_BALLOONS" ||
    card.templateSlug === "anime-kids-balloons" ||
    card.templateSlug === "anime-eid-lanterns";
  const previewBackdropImg = card.cardImage || (world.slug === "conferences" ? world.heroImage : undefined);

  return (
    <div
      className="relative w-full rounded-2xl border border-[#BC9368]/35 overflow-hidden transition-all duration-500 shadow-xl"
      style={{
        background: `linear-gradient(145deg, ${card.secondaryColor}, ${card.backgroundColor})`,
      }}
      dir={direction}
      data-testid={`${testIdPrefix}-container-${world.slug}`}
    >
      {!isOpened ? (
        <button
          type="button"
          onClick={() => setIsOpened(true)}
          aria-expanded={false}
          data-testid={`${testIdPrefix}-${world.slug}`}
          className={`group relative w-full text-center flex flex-col items-center justify-center gap-2.5 px-4 cursor-pointer transition-transform duration-300 hover:scale-[1.01] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BC9368] ${
            compact ? "min-h-[180px] py-4" : "min-h-[210px] py-5 sm:py-6"
          }`}
        >
          {previewBackdropImg && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewBackdropImg}
                alt={titleText}
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/70"
              />
            </>
          )}
          {/* Specular Zafaf / Pacewalk Foil Sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#FDE68A]/15 to-transparent skew-x-[-20deg] -translate-x-full group-hover:translate-x-[320%] transition-transform duration-700 ease-out motion-reduce:hidden"
          />

          {/* Framed Arch / Envelope Border */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed"
            style={{ borderColor: `${flair.primaryHex}55` }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5">
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-black/55"
              style={{ color: flair.primaryHex, borderColor: `${flair.primaryHex}66` }}
            >
              {isAr ? flair.labelAr : flair.labelEn}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/55 border border-white/15 text-[#E5E0DB]">
              {card.openerVariant}
            </span>
          </div>

          <div className="relative z-10 flex items-center justify-center">
            <div
              className="p-2.5 rounded-full border bg-black/55 shadow-lg group-hover:scale-105 transition-transform motion-reduce:transform-none"
              style={{
                borderColor: `${flair.primaryHex}88`,
                boxShadow: `0 0 24px ${flair.glowRgba}`,
              }}
            >
              <SealedOccasionMotif
                kind={flair.kind}
                primaryHex={flair.primaryHex}
                secondaryHex={flair.secondaryHex}
              />
            </div>
          </div>

          <div className="relative z-10 space-y-1 max-w-md">
            <div className="text-sm sm:text-base font-black text-white font-amiri font-arabic line-clamp-1">
              {titleText}
            </div>
            <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[11px] font-extrabold shadow">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? flair.tapHintAr : flair.tapHintEn}</span>
            </div>
          </div>
        </button>
      ) : (
        <div
          data-testid={`${testIdPrefix}-opened-${world.slug}`}
          className={`relative w-full px-4 flex flex-col items-center justify-center text-center overflow-hidden ${
            compact ? "min-h-[180px] py-4" : "min-h-[210px] py-5 sm:py-6"
          }`}
        >
          {/* Ambient Occasion Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-85"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${flair.glowRgba}, transparent 72%)`,
            }}
          />

          {/* Deterministic Occasion Celebration Flair Burst Layer */}
          <div
            aria-hidden="true"
            data-testid={`occasion-flair-${flair.kind}`}
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {flair.kind === "ENGAGEMENT_RING_SHIMMER" && (
              <div className="occasion-ring-halo absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full border-2 border-[#F4A5B9]/45 shadow-[0_0_28px_rgba(244,165,185,0.45)]" />
            )}
            {flair.kind === "GRADUATION_CAP_CONFETTI" && (
              <div className="occasion-cap-float absolute top-2.5 end-5 text-[#F5C451] opacity-90">
                <GraduationCap className="w-6 h-6" />
              </div>
            )}
            {flair.kind === "BIRTHDAY_FIREWORKS" && (
              <div
                className="occasion-firework-ring absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full opacity-55"
                style={{
                  background:
                    "radial-gradient(circle, rgba(251,191,36,0.35) 0%, rgba(192,132,252,0.22) 45%, transparent 72%)",
                }}
              />
            )}
            {burstNodes.map((node) => (
              <span
                key={node.id}
                className={`occasion-flair-particle ${
                  isKidsOrAnime ? "occasion-balloon-rise" : ""
                } absolute top-1/2 left-1/2`}
                style={{
                  transform: `translate(calc(-50% + ${node.dxPct * 2.1}px), calc(-50% + ${node.dyPct * 1.4}px)) rotate(${node.rotateDeg}deg)`,
                  animationDelay: `${node.delayMs}ms`,
                }}
              >
                <FlairParticleGlyph kind={flair.kind} color={node.color} sizePx={node.sizePx} />
              </span>
            ))}
            {isKidsOrAnime &&
              PLAYFUL_SPARKLE_NODES.map((sp) => (
                <span
                  key={sp.id}
                  data-testid="playful-kids-eid-sparkle"
                  className="occasion-star-twinkle absolute"
                  style={{
                    top: `${sp.topPct}%`,
                    left: `${sp.leftPct}%`,
                    animationDelay: `${sp.delayMs}ms`,
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
                      fill={sp.color}
                    />
                  </svg>
                </span>
              ))}
          </div>

          <div className="relative z-10 space-y-2.5 max-w-md w-full">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-[#BC9368]/50 text-[11px] font-bold text-[#FDE68A]">
              {flair.kind === "ENGAGEMENT_RING_SHIMMER" ? (
                <Gem className="w-3.5 h-3.5 text-[#F4A5B9]" />
              ) : flair.kind === "WEDDING_BLOSSOMS" ? (
                <Flower2 className="w-3.5 h-3.5 text-[#FDA4AF]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#F5C451]" />
              )}
              <span>{isAr ? flair.openedToastAr : flair.openedToastEn}</span>
            </div>

            <h4 className="text-lg sm:text-xl font-black text-white font-amiri font-arabic leading-snug">
              {titleText}
            </h4>

            {!compact && (
              <p className="text-xs text-[#E5E0DB] leading-relaxed line-clamp-2">
                {verseText}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#E5E0DB]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 tabular-nums">
                <Calendar className="w-3 h-3 text-[#BC9368]" />
                <span>{dateText}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 line-clamp-1 max-w-[230px]">
                <MapPin className="w-3 h-3 text-[#BC9368] shrink-0" />
                <span className="truncate">{venueText}</span>
              </span>
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() => setIsOpened(false)}
                data-testid={`${testIdPrefix}-replay-${world.slug}`}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black/75 border border-[#BC9368]/50 text-[#F4E8DB] hover:border-[#BC9368] hover:text-white text-xs font-bold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{isAr ? "إعادة الختم والمعاينة" : "Re-seal Preview"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes occasionFlairPop {
          0% {
            opacity: 0;
            scale: 0.45;
          }
          45% {
            opacity: 0.95;
            scale: 1.08;
          }
          100% {
            opacity: 0.85;
            scale: 1;
          }
        }
        @keyframes occasionBalloonRise {
          0%, 100% {
            margin-top: 0px;
          }
          50% {
            margin-top: -8px;
          }
        }
        @keyframes occasionRingHalo {
          0%, 100% {
            opacity: 0.35;
            transform: translate(-50%, -50%) scale(0.95);
          }
          50% {
            opacity: 0.85;
            transform: translate(-50%, -50%) scale(1.08);
          }
        }
        @keyframes occasionStarTwinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.8) rotate(0deg);
          }
          50% {
            opacity: 1;
            transform: scale(1.22) rotate(18deg);
          }
        }
        .occasion-flair-particle {
          animation: occasionFlairPop 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .occasion-balloon-rise {
          animation: occasionFlairPop 0.65s cubic-bezier(0.16, 1, 0.3, 1) both,
            occasionBalloonRise 3.2s ease-in-out infinite;
        }
        .occasion-star-twinkle {
          animation: occasionStarTwinkle 2.1s ease-in-out infinite;
        }
        .occasion-ring-halo,
        .occasion-firework-ring {
          animation: occasionRingHalo 2.6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .occasion-flair-particle,
          .occasion-balloon-rise,
          .occasion-star-twinkle,
          .occasion-ring-halo,
          .occasion-firework-ring {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Shared synced Wave-1 & curated luxury themes strip for an Occasion World.
 */
export function WorldRecommendedThemesStrip({
  world,
  activeCardTemplateSlug,
  onSelectCardId,
}: {
  world: ExtendedOccasionWorldDefinition;
  activeCardTemplateSlug?: string;
  onSelectCardId?: (cardId: string) => void;
}) {
  const { locale } = useDirection();
  const isAr = locale === "ar";
  const themes = useMemo(() => getOccasionRecommendedThemes(world), [world]);
  const activeCanonicalSlug = activeCardTemplateSlug
    ? resolveWeddingTheme(activeCardTemplateSlug).slug
    : undefined;

  return (
    <div
      data-testid="world-recommended-themes"
      className="rounded-2xl border border-[#BC9368]/25 bg-[#141210] p-3.5 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#D5B490] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>
            {isAr
              ? "الثيمات الفاخرة المتزامنة لهذا العالم:"
              : "Synced Wave-1 & Luxury Themes:"}
          </span>
        </span>
        <Link
          href="/templates"
          className="min-h-[44px] inline-flex items-center gap-1 text-xs font-bold text-[#D5B490] hover:text-white underline underline-offset-4 px-1"
        >
          <span>{isAr ? "معرض القوالب" : "Templates Gallery"}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {themes.map((theme) => {
          const matchingCard = world.cards.find(
            (c) =>
              c.templateSlug === theme.slug ||
              resolveWeddingTheme(c.templateSlug).slug === theme.slug
          );
          const isCurrent = activeCanonicalSlug === theme.slug;

          if (matchingCard && onSelectCardId) {
            return (
              <div
                key={theme.slug}
                className={`inline-flex items-center rounded-xl border transition ${
                  isCurrent
                    ? "bg-[#BC9368]/20 border-[#BC9368]"
                    : "bg-[#1A1714] border-white/15 hover:border-[#BC9368]/60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectCardId(matchingCard.id)}
                  data-testid={`recommended-theme-${theme.slug}`}
                  className="min-h-[44px] px-3 py-2 inline-flex items-center gap-2 text-xs font-bold text-[#F5EFEA] cursor-pointer"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: theme.palette.primary }}
                  />
                  <span>{isAr ? theme.nameAr : theme.nameEn}</span>
                </button>
                <Link
                  href={`/templates/${theme.slug}`}
                  aria-label={`${isAr ? "فتح قالب" : "Open template"} ${isAr ? theme.nameAr : theme.nameEn}`}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border-s border-white/10 text-[#D5B490] hover:text-white"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          }

          return (
            <Link
              key={theme.slug}
              href={`/templates/${theme.slug}`}
              data-testid={`recommended-theme-${theme.slug}`}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-white/15 bg-[#1A1714] hover:border-[#BC9368]/60 inline-flex items-center gap-2 text-xs font-bold text-[#F5EFEA] transition"
            >
              <span
                className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                style={{ backgroundColor: theme.palette.primary }}
              />
              <span>{isAr ? theme.nameAr : theme.nameEn}</span>
              <ExternalLink className="w-3 h-3 text-[#D5B490]" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function OccasionWorldsExplorer({ embedded = false }: { embedded?: boolean }) {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeWorldSlug, setActiveWorldSlug] = useState<ExtendedOccasionWorldDefinition["slug"]>("weddings");
  const [selectedCardId, setSelectedCardId] = useState<string>(ALL_OCCASION_WORLDS[0]?.cards[0]?.id ?? "");
  const [stageMode, setStageMode] = useState<"card" | "video">("card");

  const activeWorld: ExtendedOccasionWorldDefinition = useMemo(
    () =>
      ALL_OCCASION_WORLDS.find((w) => w.slug === activeWorldSlug) ??
      resolveExtendedOccasionWorld(activeWorldSlug),
    [activeWorldSlug]
  );

  const activeCard: OccasionCardPreset = useMemo(() => {
    return activeWorld.cards.find((c) => c.id === selectedCardId) ?? activeWorld.cards[0]!;
  }, [activeWorld, selectedCardId]);

  const reelPreset = useMemo(
    () => resolveOccasionReelPreset(activeWorld, activeCard),
    [activeWorld, activeCard]
  );

  const handleSelectWorld = (world: ExtendedOccasionWorldDefinition) => {
    setActiveWorldSlug(world.slug);
    setSelectedCardId(world.cards[0]?.id ?? "");
  };

  const createHref = useMemo(() => {
    const qs = new URLSearchParams({
      world: activeWorld.slug,
      eventType: activeWorld.eventType,
      plan: activeWorld.recommendedPlanCode,
      templateId: activeCard.templateSlug,
      title: isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn,
      venue: isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn,
      opener: activeCard.openerVariant,
      color: activeCard.accentColor,
      secondaryColor: activeCard.secondaryColor,
    }).toString();
    return `/events/new?${qs}`;
  }, [activeWorld, activeCard, isAr]);

  return (
    <section
      id="occasion-worlds"
      className={embedded ? "relative py-6 sm:py-8 overflow-x-hidden" : "relative py-14 sm:py-20 bg-[#0B0A09] overflow-x-hidden"}
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#D5B490]">
              <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "٦ عوالم مناسبات منفصلة ومتخصصة" : "6 Dedicated Luxury Occasion Worlds"}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#F5EFEA]">
              {isAr
                ? "اختر عالم مناسبتك واستعرض بطاقته التفاعلية وفيديو الـ AI"
                : "Choose your occasion world with bespoke cards & live motion reels"}
            </h2>
            <p className="text-sm text-[#D4D0CD] leading-relaxed">
              {isAr
                ? "كل مناسبة لها عالمها المستقل، حركاتها الفريدة، جزيئاتها المتحركة، وكرت دعوة مخصص مع رابط جاهز للضيوف."
                : "Every celebration has its own world, unique animations, floating FX particles, and shareable guest invitation link."}
            </p>
          </div>

          <Link
            href="/occasions"
            className="min-h-[44px] inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-xl border border-[#BC9368]/40 bg-[#171411] text-xs sm:text-sm font-bold text-[#E5E0DB] hover:border-[#BC9368] hover:text-white transition"
          >
            <span>{isAr ? "عرض جميع العوالم المستقلة" : "View All 6 Worlds"}</span>
            <ArrowIcon className="w-4 h-4 text-[#BC9368]" />
          </Link>
        </div>

        {/* Dedicated World Tabs (Flex-wrap safe across mobile 390px, tablet 768px, desktop 1280px) */}
        <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Occasion Worlds">
          {ALL_OCCASION_WORLDS.map((world) => {
            const Icon = WORLD_ICON_MAP[world.slug] || Sparkles;
            const isActive = world.slug === activeWorld.slug;
            return (
              <button
                key={world.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectWorld(world)}
                className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  isActive
                    ? "bg-[#BC9368] text-[#0C0A0A] border-[#F4E8DB] shadow-[0_6px_25px_rgba(188,147,104,0.4)] scale-[1.01]"
                    : "bg-[#151311] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{isAr ? world.nameAr : world.nameEn}</span>
              </button>
            );
          })}
        </div>

        {/* World Hero + Cards & Interactive Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Side: World Showcase Banner + Synced Themes + Curated Cards */}
          <div className="lg:col-span-6 min-w-0 space-y-5">
            {/* Banner Card */}
            <div
              className="relative rounded-3xl overflow-hidden border border-[#BC9368]/30 p-5 sm:p-6 min-h-[220px] flex flex-col justify-end shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${activeWorld.gradientFrom}, ${activeWorld.gradientTo})`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeCard.cardImage ?? activeWorld.heroImage}
                alt={isAr ? activeWorld.nameAr : activeWorld.nameEn}
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

              <div className="relative z-10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      color: activeWorld.accentColor,
                      borderColor: `${activeWorld.accentColor}66`,
                      backgroundColor: "rgba(0,0,0,0.65)",
                    }}
                  >
                    {isAr ? activeWorld.taglineAr : activeWorld.taglineEn}
                  </span>
                  <Link
                    href={`/occasions/${activeWorld.slug}`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#D5B490] transition underline underline-offset-4"
                  >
                    <span>{isAr ? `صفحة ${activeWorld.nameAr}` : `${activeWorld.nameEn} Page`}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  {isAr ? activeWorld.nameAr : activeWorld.nameEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#E5E0DB] leading-relaxed">
                  {isAr ? activeWorld.descriptionAr : activeWorld.descriptionEn}
                </p>
              </div>
            </div>

            {/* Synced Wave-1 Luxury Themes */}
            <WorldRecommendedThemesStrip
              world={activeWorld}
              activeCardTemplateSlug={activeCard.templateSlug}
              onSelectCardId={setSelectedCardId}
            />

            {/* Cards List inside this Occasion World */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#D5B490]">
                {isAr
                  ? `بطاقات وتصاميم ${activeWorld.nameAr} (اضغط لتجربة الحركة والفيديو):`
                  : `${activeWorld.nameEn} Signature Cards (Tap to preview):`}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {activeWorld.cards.map((card) => {
                  const selected = card.id === activeCard.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSelectedCardId(card.id)}
                      className={`min-h-[44px] w-full text-start rounded-2xl p-4 border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        selected
                          ? "bg-[#1C1814] border-[#BC9368] shadow-[0_0_25px_rgba(188,147,104,0.2)]"
                          : "bg-[#13110F] border-white/10 hover:border-[#BC9368]/45"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-white">
                            {isAr ? card.titleAr : card.titleEn}
                          </span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-black/45"
                            style={{
                              color: card.accentColor,
                            }}
                          >
                            {isAr ? card.badgeAr : card.badgeEn}
                          </span>
                          {card.inspirationTagEn && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#E5E0DB]">
                              {isAr ? card.inspirationTagAr : card.inspirationTagEn}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#D4D0CD]">
                          {isAr ? card.subtitleAr : card.subtitleEn}
                        </p>
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-[#D5B490] font-medium pt-0.5">
                          <Film className="w-3.5 h-3.5 shrink-0" />
                          <span>{isAr ? card.videoEffectLabelAr : card.videoEffectLabelEn}</span>
                        </div>
                      </div>

                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border"
                        style={{
                          borderColor: card.accentColor,
                          backgroundColor: `${card.accentColor}15`,
                          color: card.accentColor,
                        }}
                      >
                        <Sparkles className="w-4 h-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Side: Live Interactive Opener + Live Video Reel Stage */}
          <div className="lg:col-span-6 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161412] border border-[#BC9368]/25 rounded-2xl p-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setStageMode("card")}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    stageMode === "card"
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>{isAr ? "بطاقة الدعوة التفاعلية" : "Interactive Card"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode("video")}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    stageMode === "video"
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>{isAr ? "فيديو الدعوة المتحرك" : "Animated Video Reel"}</span>
                </button>
              </div>
              <span className="text-[11px] font-bold px-2.5 text-[#D5B490]">
                {isAr ? activeCard.titleAr : activeCard.titleEn}
              </span>
            </div>

            {stageMode === "card" ? (
              <div className="space-y-4">
                <OccasionOpenerPreviewCard
                  world={activeWorld}
                  card={activeCard}
                  testIdPrefix="explorer-opener-preview"
                />

                <InvitationOpeningExperience
                  key={`${activeCard.id}-${activeCard.particleMood}`}
                  variant={activeCard.openerVariant}
                  particleMood={activeCard.particleMood}
                  coupleNames={isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                  hostsText={isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn}
                  headline={isAr ? activeWorld.nameAr : activeWorld.nameEn}
                  eventDate={activeCard.sampleDateStr}
                  showScratchDateReveal={true}
                >
                  <div
                    className="p-6 sm:p-8 text-center space-y-4 rounded-b-3xl border-t border-[#BC9368]/30"
                    style={{
                      background: `radial-gradient(circle at top, ${activeCard.secondaryColor}, ${activeCard.backgroundColor})`,
                    }}
                  >
                    <div
                      className="inline-block px-3 py-1 rounded-full text-[11px] font-bold border bg-black/45"
                      style={{
                        color: activeCard.accentColor,
                        borderColor: `${activeCard.accentColor}55`,
                      }}
                    >
                      {isAr ? activeCard.badgeAr : activeCard.badgeEn}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black text-white font-arabic">
                      {isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                    </h3>
                    <p className="text-sm text-[#E5E0DB] leading-relaxed max-w-md mx-auto">
                      {isAr ? activeCard.sampleVerseAr : activeCard.sampleVerseEn}
                    </p>
                    <div className="pt-2 flex flex-wrap justify-center gap-2.5 text-xs text-[#D4D0CD]">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/55 border border-white/15">
                        <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                        <span>{activeCard.sampleDateStr}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/55 border border-white/15">
                        <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                        <span>{isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn}</span>
                      </span>
                    </div>
                  </div>
                </InvitationOpeningExperience>
              </div>
            ) : (
              <VideoReelGenerator
                key={`${activeWorld.slug}-${activeCard.id}`}
                title={isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                subtitle={isAr ? activeWorld.nameAr : activeWorld.nameEn}
                verse={isAr ? activeCard.sampleVerseAr : activeCard.sampleVerseEn}
                venue={isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn}
                dateStr={activeCard.sampleDateStr}
                hostsText={isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn}
                particleMood={activeCard.particleMood}
                defaultCinemaTheme={reelPreset.cinemaTheme}
                defaultSoundtrack={reelPreset.soundtrackMood}
                accentColor={activeCard.accentColor}
                secondaryColor={activeCard.secondaryColor}
                backgroundColor={activeCard.backgroundColor}
                coverImageUrl={activeCard.cardImage ?? activeWorld.heroImage}
                locale={locale}
              />
            )}

            {/* Direct CTA */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={createHref}
                className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-lg hover:brightness-105 transition"
              >
                <span>{isAr ? "صمّم دعوتك بهذه البطاقة وأصدر الرابط" : "Create & Issue Link With This Card"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                href={`/occasions/${activeWorld.slug}`}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[#BC9368]/45 bg-[#181512] text-[#E5E0DB] hover:border-[#BC9368] hover:text-white text-sm font-bold transition"
              >
                <span>{isAr ? `تصفح ${activeWorld.nameAr}` : `Open ${activeWorld.nameEn}`}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
