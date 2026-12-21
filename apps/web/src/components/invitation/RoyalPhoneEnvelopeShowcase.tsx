"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  Volume2,
  VolumeX,
  RotateCcw,
  Sun,
  Moon,
  Heart,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { ScrollRevealSection } from "./ScrollRevealSection";
import { ScratchDateReveal } from "./ScratchDateReveal";
import { MonthlyWeddingCalendar } from "./MonthlyWeddingCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";
import { resolveOccasionBlessing } from "./IslamicBlessingsBanner";
import { LivingCinemaHeroFrame } from "./LivingCinemaHeroFrame";
import { resolveOpenerVariantMedia } from "@sharrifna/shared";

function inferShowcaseOccasion(
  occasionType?: string,
  category?: string,
  slug?: string,
  titleAr?: string,
  titleEn?: string
): string {
  if (occasionType) return occasionType;
  if (category) return category;
  const hay = `${slug || ""} ${titleAr || ""} ${titleEn || ""}`.toLowerCase();
  if (/(grad|تخرج|تفوق|academic|commencement)/.test(hay)) return "GRADUATION";
  if (/(conf|corp|business|summit|مؤتمر|شركات|أعمال|ملتقى)/.test(hay)) return "CONFERENCE";
  if (/(eid|عيد|أعياد)/.test(hay)) return "EID";
  if (/(kid|newborn|anime|طفل|أطفال|مولود|أنمي)/.test(hay)) return "KIDS";
  if (/(birth|ميلاد)/.test(hay)) return "BIRTHDAY";
  if (/(saffron|celebration|gala|احتفال|بهجة|مناسبات)/.test(hay)) return "CELEBRATION";
  if (/(engag|خطوب|ملك)/.test(hay)) return "ENGAGEMENT";
  return "WEDDING";
}

export type CoutureMusicTrack =
  | "WALTZ_STRINGS"
  | "OPERA_VIOLIN"
  | "ROMANTIC_HARP"
  | "CELLO_AMBIENT"
  | "ROYAL_ZAFFA";

export interface RoyalPhoneEnvelopeShowcaseProps {
  slug: string;
  titleAr: string;
  titleEn: string;
  coupleAr: string;
  coupleEn: string;
  hostsAr: string;
  hostsEn: string;
  poemAr: string;
  poemEn: string;
  venueAr: string;
  venueEn: string;
  cityAr?: string;
  cityEn?: string;
  eventDate: string;
  hijriDateAr?: string;
  dateStrAr?: string;
  dateStrEn?: string;
  openerVariant?:
    | "SILK_RIBBON"
    | "FLORAL_ENVELOPE"
    | "PALACE_DOORS"
    | "VELVET_POCKET"
    | "ROYAL_ENVELOPE"
    | "SILK_CURTAINS";
  motifKey?: string;
  occasionType?: string;
  category?: string;
  accentColor?: string;
  secondaryColor?: string;
  artImageUrl?: string | null;
  coverImageUrl?: string | null;
  heroVideoUrl?: string | null;
  customPhotoUrl?: string | null;
  fontFamilyCss?: string;
  musicTrack?: CoutureMusicTrack;
  dressCodeSwatches?: string[];
  defaultOpened?: boolean;
  defaultPaperMode?: "ivory" | "dark";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

const PHONE_SEAL_SPARKLES = [
  { id: 1, topPct: 14, leftPct: 16, sizePx: 4, delayS: 0.2 },
  { id: 2, topPct: 22, leftPct: 82, sizePx: 5, delayS: 1.0 },
  { id: 3, topPct: 40, leftPct: 10, sizePx: 3, delayS: 1.7 },
  { id: 4, topPct: 44, leftPct: 88, sizePx: 4, delayS: 0.6 },
  { id: 5, topPct: 68, leftPct: 14, sizePx: 4, delayS: 1.3 },
  { id: 6, topPct: 72, leftPct: 84, sizePx: 3, delayS: 2.1 },
  { id: 7, topPct: 28, leftPct: 48, sizePx: 3, delayS: 0.9 },
] as const;

/**
 * High-realism interactive smartphone simulator housing a tactile 3D silk/wax envelope
 * that unseals into a scrollable luxury invitation with live countdown, monthly heart calendar,
 * Quranic blessing, venue map route ("Open in Google Maps"), and instant RSVP gate pass.
 */
export function RoyalPhoneEnvelopeShowcase({
  slug,
  titleAr,
  titleEn,
  coupleAr,
  coupleEn,
  hostsAr,
  hostsEn,
  poemAr,
  poemEn,
  venueAr,
  venueEn,
  cityAr = "المملكة العربية السعودية",
  cityEn = "Saudi Arabia",
  eventDate,
  hijriDateAr = "",
  dateStrAr = "مايو 29, 2026",
  dateStrEn = "May 29, 2026",
  openerVariant = "SILK_RIBBON",
  motifKey,
  occasionType,
  category,
  accentColor = "#BC9368",
  artImageUrl,
  coverImageUrl,
  heroVideoUrl,
  customPhotoUrl = null,
  fontFamilyCss,
  musicTrack = "ROMANTIC_HARP",
  dressCodeSwatches,
  defaultOpened = false,
  defaultPaperMode = "ivory",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: RoyalPhoneEnvelopeShowcaseProps) {
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const occasionBlessing = resolveOccasionBlessing(
    inferShowcaseOccasion(occasionType, category, slug, titleAr, titleEn)
  );

  const [paperMode, setPaperMode] = useState<"ivory" | "dark">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(defaultOpened);
  const [isOpening, setIsOpening] = useState(false);
  const [waxBroken, setWaxBroken] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [rsvpStatus, setRsvpStatus] = useState<"PENDING" | "CONFIRMED" | "DECLINED">("PENDING");
  const [companionCount] = useState(1);

  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    setIsOpened(defaultOpened);
    setIsOpening(false);
    setWaxBroken(false);
  }, [slug, defaultOpened]);

  useEffect(() => {
    const targetMs = new Date(eventDate).getTime();
    function tick() {
      const now = Date.now();
      const diff = Number.isNaN(targetMs) ? 0 : Math.max(0, targetMs - now);
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [eventDate]);

  const playChime = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") void ctx.resume();
      const trackPresets: Record<
        CoutureMusicTrack,
        { notes: number[]; wave: OscillatorType; step: number; decay: number; gain: number }
      > = {
        WALTZ_STRINGS: { notes: [392.0, 493.88, 587.33, 783.99], wave: "triangle", step: 0.14, decay: 1.0, gain: 0.055 },
        OPERA_VIOLIN: { notes: [293.66, 349.23, 440.0, 587.33, 698.46], wave: "sawtooth", step: 0.11, decay: 0.95, gain: 0.025 },
        ROMANTIC_HARP: { notes: [523.25, 659.25, 783.99, 1046.5], wave: "sine", step: 0.08, decay: 0.78, gain: 0.068 },
        CELLO_AMBIENT: { notes: [196.0, 246.94, 293.66, 392.0], wave: "triangle", step: 0.18, decay: 1.25, gain: 0.055 },
        ROYAL_ZAFFA: { notes: [261.63, 329.63, 392.0, 523.25, 659.25], wave: "triangle", step: 0.09, decay: 0.85, gain: 0.06 },
      };
      const preset = trackPresets[musicTrack] || trackPresets.ROMANTIC_HARP;
      preset.notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = preset.wave;
        const t = ctx.currentTime + idx * preset.step;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(preset.gain, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + preset.decay);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + preset.decay + 0.05);
      });
      setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 2200);
    } catch {}
  };

  // Continuous gentle ambient soundtrack loop while invitation is opened & unmuted
  useEffect(() => {
    if (!isOpened || !soundEnabled || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    let ctx: AudioContext | null = null;
    let loopTimer: ReturnType<typeof setInterval> | null = null;
    try {
      ctx = new AudioCtx();
      if (ctx.state === "suspended") void ctx.resume();

      const progressions: Record<
        CoutureMusicTrack,
        { bars: number[][]; wave: OscillatorType; gain: number; noteDur: number }
      > = {
        OPERA_VIOLIN: {
          bars: [
            [293.66, 349.23, 440.0, 587.33],
            [261.63, 329.63, 440.0, 523.25],
            [233.08, 293.66, 349.23, 466.16],
            [220.0, 277.18, 329.63, 440.0],
          ],
          wave: "triangle",
          gain: 0.026,
          noteDur: 0.65,
        },
        WALTZ_STRINGS: {
          bars: [
            [261.63, 329.63, 392.0, 523.25],
            [246.94, 392.0, 493.88, 587.33],
            [220.0, 329.63, 440.0, 523.25],
            [196.0, 293.66, 392.0, 493.88],
          ],
          wave: "triangle",
          gain: 0.028,
          noteDur: 0.62,
        },
        ROMANTIC_HARP: {
          bars: [
            [329.63, 392.0, 493.88, 659.25],
            [293.66, 369.99, 440.0, 587.33],
            [261.63, 329.63, 392.0, 523.25],
            [293.66, 392.0, 493.88, 587.33],
          ],
          wave: "sine",
          gain: 0.032,
          noteDur: 0.58,
        },
        CELLO_AMBIENT: {
          bars: [
            [196.0, 246.94, 293.66, 392.0],
            [174.61, 220.0, 261.63, 349.23],
            [164.81, 246.94, 329.63, 392.0],
            [196.0, 293.66, 369.99, 440.0],
          ],
          wave: "triangle",
          gain: 0.03,
          noteDur: 0.75,
        },
        ROYAL_ZAFFA: {
          bars: [
            [261.63, 329.63, 392.0, 523.25],
            [293.66, 349.23, 440.0, 587.33],
            [329.63, 392.0, 493.88, 659.25],
            [261.63, 392.0, 523.25, 659.25],
          ],
          wave: "triangle",
          gain: 0.028,
          noteDur: 0.55,
        },
      };

      const spec = progressions[musicTrack] || progressions.ROMANTIC_HARP;
      let barIdx = 0;

      const scheduleBar = () => {
        if (!ctx || ctx.state === "closed") return;
        const bar = spec.bars[barIdx % spec.bars.length]!;
        barIdx += 1;
        bar.forEach((freq, i) => {
          if (!ctx) return;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = spec.wave;
          const start = ctx.currentTime + i * 0.48;
          osc.frequency.setValueAtTime(freq, start);
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(spec.gain, start + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, start + spec.noteDur + 0.45);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + spec.noteDur + 0.5);
        });
      };

      scheduleBar();
      loopTimer = setInterval(scheduleBar, 2100);
    } catch {}

    return () => {
      if (loopTimer) clearInterval(loopTimer);
      if (ctx && ctx.state !== "closed") {
        void ctx.close().catch(() => {});
      }
    };
  }, [isOpened, soundEnabled, musicTrack]);

  const handleOpenEnvelope = () => {
    if (isOpening || isOpened) return;
    setWaxBroken(true);
    setIsOpening(true);
    playChime();
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 900);
  };

  const handleReset = () => {
    setIsOpened(false);
    setIsOpening(false);
    setWaxBroken(false);
  };

  const isIvory = paperMode === "ivory";
  const isSilkCurtains = openerVariant === "SILK_CURTAINS";
  const isPalaceDoors = openerVariant === "PALACE_DOORS";
  const isVelvetPocket = openerVariant === "VELVET_POCKET";
  const isRoyalGold = openerVariant === "ROYAL_ENVELOPE";
  const isSilkRibbon = openerVariant === "SILK_RIBBON" || isRoyalGold;
  const isFloralSeal = openerVariant === "FLORAL_ENVELOPE";
  const isOliveBlush = motifKey === "olive-blush";
  const isPlumSilk = motifKey === "plum-silk";
  const isPearlFeather = motifKey === "pearl-feather";
  const isBlushGatefold = motifKey === "blush-gatefold";
  const isBaroqueGold = motifKey === "baroque-gold";
  const isCoutureWorld =
    isSilkCurtains ||
    isOliveBlush ||
    isPlumSilk ||
    isPearlFeather ||
    isBlushGatefold ||
    isBaroqueGold;
  const parsedEventDate = React.useMemo(() => {
    const d = new Date(eventDate);
    if (Number.isNaN(d.getTime())) return { day: "29", month: "05", year: "27" };
    return {
      day: String(d.getUTCDate()).padStart(2, "0"),
      month: String(d.getUTCMonth() + 1).padStart(2, "0"),
      year: String(d.getUTCFullYear()).slice(-2),
    };
  }, [eventDate]);

  const fullCouple = isAr ? coupleAr : coupleEn;
  const sealMonogram = React.useMemo(() => {
    const clean = fullCouple.trim();
    if (clean.length <= 13) return clean;
    const parts = clean.split(/[&و]/).map((s) => s.trim()).filter(Boolean);
    const firstPart = parts[0] ?? "";
    const secondPart = parts[1] ?? "";
    if (firstPart && secondPart) {
      return `${firstPart.charAt(0)} & ${secondPart.charAt(0)}`;
    }
    return clean.slice(0, 10);
  }, [fullCouple]);

  const scrollToRsvpInsidePhone = () => {
    const el = document.getElementById("phone-rsvp-section");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const fallbackOpenerMedia = resolveOpenerVariantMedia(openerVariant);
  // Themes with bespoke newly generated artwork (or anime/newborn worlds) should display
  // their exact matching artwork with Ken-Burns motion instead of legacy dinner-table MP4 loops.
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
    "celebration-joy",
    "graduation-honors",
    "executive-summit",
    "crimson-opera-curtains",
    "blush-olive-silk",
    "plum-silk-hydrangea",
    "pearl-swan-sanctuary",
    "blush-villa-gatefold",
    "baroque-amber-atelier",
    "anime-eid-lanterns",
    "anime-kids-balloons",
    "anime-sea-captain",
    "anime-soccer-striker",
    "anime-ocean-coral",
    "anime-royal-princess",
    "anime-sky-hero",
    "anime-ninja-scroll",
    "anime-sakura-party",
    "newborn-prince-cradle",
    "newborn-princess-blossom",
    "newborn-celestial-moon",
    "newborn-royal-blue-reception",
    "newborn-blush-pram-reception",
    "newborn-pastel-table-welcome",
    "newborn-sage-cart-reception",
  ]);
  const isNonWeddingCustomWorld =
    motifKey === "anime-eid" ||
    motifKey === "anime-kids" ||
    slug.startsWith("anime-") ||
    slug.startsWith("newborn-") ||
    category === "NEWBORN" ||
    category === "BIRTHDAY" ||
    category === "EID";
  const allowLegacyVideo = ARTWORK_MATCHED_VIDEO_SLUGS.has(slug);
  const hasBespokeReelVideo = Boolean(heroVideoUrl && heroVideoUrl.includes("/reel_"));
  const activeHeroImage = artImageUrl || fallbackOpenerMedia.posterUrl;
  const activeHeroVideo = hasBespokeReelVideo
    ? heroVideoUrl
    : allowLegacyVideo && !isNonWeddingCustomWorld
    ? heroVideoUrl || fallbackOpenerMedia.videoUrl
    : null;

  return (
    <div className="w-full flex flex-col items-center space-y-4" data-testid="royal-phone-showcase">
      {/* Compact Controls Strip Above Phone */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#1B1B1B] border border-[#5A5759]/30 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("ivory")}
            data-testid="paper-mode-ivory-btn"
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isIvory ? "bg-[#FBF6EE] text-[#3B2E22] shadow-sm" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>{isAr ? "ورقي عاجي" : "Ivory Suite"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("dark")}
            data-testid="paper-mode-dark-btn"
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isIvory ? "bg-[#BC9368] text-[#0C0A0A] shadow-sm" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "ليلي ملكي" : "Royal Night"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              data-testid="phone-locale-toggle"
              className="px-2.5 py-1.5 rounded-xl bg-[#252322] border border-[#BC9368]/30 text-[#D5B490] font-bold hover:border-[#BC9368] transition cursor-pointer"
            >
              {isAr ? "EN" : "العربية"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-1.5 rounded-xl bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-white cursor-pointer"
            title={isAr ? "تشغيل/كتم الصوت" : "Toggle Sound"}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#BC9368]" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {isOpened && (
            <button
              type="button"
              onClick={handleReset}
              data-testid="phone-replay-envelope-btn"
              className="px-2.5 py-1.5 rounded-xl bg-[#252322] border border-[#BC9368]/40 text-[#D5B490] font-bold inline-flex items-center gap-1 hover:bg-[#BC9368]/15 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? "إغلاق الظرف" : "Replay Seal"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Physical Phone Hardware Frame */}
      <div
        className={`relative rounded-[44px] bg-[#141211] p-[11px] shadow-[0_28px_70px_rgba(0,0,0,0.85)] border-[3px] border-[#38332E] transition-all duration-500 w-full ${
          viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[392px]"
        }`}
      >
        <div
          className={`relative w-full rounded-[33px] overflow-hidden border ${
            isIvory ? "bg-[#FAF6EE] border-[#DFD2BC]" : "bg-[#0C0A0A] border-[#2C2723]"
          }`}
        >
          {/* Phone Notch */}
          <div className="relative z-20 flex items-center justify-center pt-2 pb-1 bg-transparent">
            <div className="w-24 h-5 bg-[#0C0A0A] rounded-full flex items-center justify-center shadow-inner">
              <div className="w-2 h-2 rounded-full bg-[#1F2937] mr-2" />
              <div className="w-8 h-1 rounded-full bg-[#27272A]" />
            </div>
          </div>

          {/* Scrollable Viewport */}
          <div
            className={`relative w-full h-[640px] overflow-y-auto overflow-x-hidden scrollbar-thin ${
              isOpened && isSilkCurtains
                ? "bg-gradient-to-b from-[#3A0308] via-[#240205] to-[#140103] text-[#FFF8F1]"
                : isOpened && isOliveBlush
                ? "bg-[#333A1C] text-[#FAF5EE]"
                : isOpened && isPlumSilk
                ? "bg-gradient-to-b from-[#2B091B] via-[#1A0510] to-[#11030A] text-[#FAF2F6]"
                : isOpened && isBaroqueGold
                ? "bg-gradient-to-b from-[#24170E] via-[#19100A] to-[#110A06] text-[#F7EFE4]"
                : isOpened && isBlushGatefold
                ? "bg-gradient-to-b from-[#FDF4EF] via-[#FCEBE4] to-[#F7E2DA] text-[#4E3831]"
                : isOpened && isPearlFeather
                ? "bg-[#FAF8F5] text-[#25201D]"
                : isIvory
                ? "bg-[#FAF6EE] text-[#3B2E22]"
                : "bg-[#0C0A0A] text-[#FFFFFF]"
            }`}
          >
            {!isOpened ? (
              /* ======================================================= */
              /* STATE A: TACTILE WAX SEAL / SILK RIBBON ENVELOPE        */
              /* ======================================================= */
              <div
                onClick={handleOpenEnvelope}
                data-testid="phone-sealed-envelope"
                className={`min-h-[640px] relative flex flex-col items-center justify-between cursor-pointer select-none overflow-hidden transition-colors ${
                  isCoutureWorld ? "p-0" : "p-5"
                } ${
                  isIvory
                    ? "bg-gradient-to-b from-[#FBF8F1] via-[#F4ECE0] to-[#EAE0CF]"
                    : "bg-gradient-to-b from-[#161419] via-[#0E0D11] to-[#1A1612]"
                }`}
              >
                {/* Delicate Cotton-Paper Texture Overlay */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-25"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(160,130,95,0.18) 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }}
                />

                {/* Top Monogram Header (Sleek Floating Locale Pill on Full-Bleed Couture Worlds) */}
                {isCoutureWorld ? (
                  <div className="absolute top-5 inset-x-0 z-30 flex flex-col items-center gap-1 pointer-events-none">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur-md bg-black/25 border border-white/25 text-white shadow">
                      <span>AR</span>
                      <span className="opacity-45">|</span>
                      <span>EN</span>
                    </span>
                    <span className="sr-only">{isAr ? titleAr : titleEn}</span>
                  </div>
                ) : (
                  <div className="z-10 text-center space-y-1 pt-2">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[10px] font-bold border ${
                        isIvory
                          ? "bg-white/80 border-[#D8C7AE] text-[#8C6436]"
                          : "bg-[#BC9368]/15 border-[#BC9368]/35 text-[#D5B490]"
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-[#BC9368]" />
                      <span>{isAr ? titleAr : titleEn}</span>
                    </span>
                    <div
                      className={`text-xs font-arabic pt-1 ${
                        isIvory ? "text-[#6D5B4B]" : "text-[#D4D0CD]"
                      }`}
                    >
                      {isAr ? "دعوة خاصة إلى ضيفنا الكريم" : "Personal Royal Invitation"}
                    </div>
                  </div>
                )}

                {/* Central 3D Envelope / Palace Doors / Velvet Pocket Card (Full-Bleed on Couture Worlds) */}
                <div
                  className={`relative z-10 w-full transition-all duration-700 overflow-hidden flex flex-col items-center justify-center group ${
                    isCoutureWorld
                      ? "min-h-[640px] rounded-none border-0"
                      : "max-w-[296px] sm:max-w-[308px] h-[410px] rounded-3xl shadow-[0_24px_60px_rgba(30,20,10,0.3)] border-2"
                  } ${
                    isOpening ? "scale-[1.02]" : isCoutureWorld ? "" : "hover:scale-[1.02]"
                  } ${
                    isSilkCurtains
                      ? "bg-gradient-to-b from-[#450309] via-[#260206] to-[#120103] border-[#DFC07A]/80"
                      : isPlumSilk
                      ? "bg-gradient-to-b from-[#431229] via-[#2F0B1C] to-[#1D0611] border-[#D4AF6A]/75"
                      : isOliveBlush
                      ? "bg-gradient-to-b from-[#F5D6D0] via-[#EABFB8] to-[#DEA8A0] border-[#4A512A]/65"
                      : isPearlFeather
                      ? "bg-gradient-to-b from-[#FAF7F2] via-[#F2ECE2] to-[#E7DFD2] border-[#C6B49E]"
                      : isBlushGatefold
                      ? "bg-gradient-to-b from-[#FCEBE4] via-[#F7DFD7] to-[#EED0C8] border-[#E9A8A8]"
                      : isBaroqueGold
                      ? "bg-gradient-to-b from-[#2B1C12] via-[#20140C] to-[#140D08] border-[#D1A95A]/80"
                      : isVelvetPocket
                      ? isIvory
                        ? "bg-gradient-to-b from-[#3B0D18] via-[#280710] to-[#170409] border-[#D8AE7F]/80"
                        : "bg-gradient-to-b from-[#2A0B14] via-[#1A060C] to-[#0E0407] border-[#D8AE7F]/70"
                      : isPalaceDoors
                      ? "bg-gradient-to-b from-[#1E1A16] to-[#100D0B] border-[#BC9368]/70"
                      : isRoyalGold
                      ? isIvory
                        ? "bg-gradient-to-b from-[#FAF3E6] to-[#EADCC5] border-[#C9A66B]"
                        : "bg-gradient-to-b from-[#1D1916] to-[#110F0D] border-[#D5B490]/65"
                      : isIvory
                      ? "bg-[#FDFBF7] border-[#D6C3A5]"
                      : "bg-gradient-to-b from-[#201D24] to-[#141218] border-[#BC9368]/55"
                  }`}
                >
                  {/* Deterministic Luminous Particle Micro-Sparkles */}
                  {PHONE_SEAL_SPARKLES.map((sp) => (
                    <span
                      key={sp.id}
                      aria-hidden="true"
                      className="invailix-phone-spark pointer-events-none absolute rounded-full z-[15]"
                      style={{
                        top: `${sp.topPct}%`,
                        left: `${sp.leftPct}%`,
                        width: `${sp.sizePx}px`,
                        height: `${sp.sizePx}px`,
                        backgroundColor: isIvory && !isVelvetPocket && !isPalaceDoors ? accentColor : "#FDE68A",
                        boxShadow: `0 0 8px ${accentColor}`,
                        animationDelay: `${sp.delayS}s`,
                      }}
                    />
                  ))}

                  {/* Subtle Artwork Texture Overlay (supports SVG, WebP, JPG, PNG) */}
                  {coverImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverImageUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                    />
                  )}

                  {/* Stitched Inner Gold Frame */}
                  <div
                    className="absolute inset-3 rounded-2xl border border-dashed pointer-events-none z-[5]"
                    style={{ borderColor: `${accentColor}88` }}
                  />

                  {/* BRANCH 0: SILK_CURTAINS — Crimson Pleated Opera Curtains + Chandelier + Untying Bow */}
                  {isSilkCurtains && (
                    <div data-testid="phone-silk-curtains-opener" className="absolute inset-0 overflow-hidden">
                      {/* Illuminated Chandelier Backdrop Behind Curtains */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-gradient-to-b from-[#2B0408] via-[#190204] to-[#0E0102]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeHeroImage}
                          alt=""
                          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                            isOpening ? "opacity-70 scale-105" : "opacity-30"
                          }`}
                        />
                        <svg
                          viewBox="0 0 120 80"
                          className="relative z-10 w-24 h-16 mb-2 drop-shadow-[0_0_16px_rgba(253,230,138,0.65)]"
                          aria-hidden="true"
                        >
                          <line x1="60" y1="0" x2="60" y2="18" stroke="#DFC07A" strokeWidth="2" />
                          <path d="M22 36 Q60 56 98 36" fill="none" stroke="#DFC07A" strokeWidth="1.6" />
                          <path d="M32 28 Q60 44 88 28" fill="none" stroke="#F5DFB0" strokeWidth="1.2" />
                          {[24, 38, 60, 82, 96].map((cx, i) => (
                            <g key={cx}>
                              <circle cx={cx} cy={i === 2 ? 48 : i === 1 || i === 3 ? 42 : 35} r="2.6" fill="#FDE68A" />
                              <path
                                d={`M${cx} ${i === 2 ? 50 : 44} L${cx - 2} ${i === 2 ? 58 : 50} L${cx + 2} ${i === 2 ? 58 : 50} Z`}
                                fill="#FFF8E1"
                                opacity="0.85"
                              />
                            </g>
                          ))}
                        </svg>
                        <div className="relative z-10 text-center space-y-1">
                          <div className="text-[10px] font-bold text-[#F5DFB0] tracking-[0.22em] uppercase">
                            {isAr ? "الأوبرا الملكية" : "Royal Opera"}
                          </div>
                          <div
                            className="text-lg font-extrabold text-white font-amiri font-arabic"
                            style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
                          >
                            {fullCouple}
                          </div>
                        </div>
                      </div>

                      {/* Subtle Marquee Dots Along Left & Right Stage Edges */}
                      {[14, 24, 34, 44, 54, 64, 74, 84].map((topPct) => (
                        <React.Fragment key={topPct}>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1.5 w-1.5 h-1.5 rounded-full bg-[#FDE68A]/80 shadow-[0_0_6px_#FDE68A] z-30"
                            style={{ top: `${topPct}%` }}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-1.5 w-1.5 h-1.5 rounded-full bg-[#FDE68A]/80 shadow-[0_0_6px_#FDE68A] z-30"
                            style={{ top: `${topPct}%` }}
                          />
                        </React.Fragment>
                      ))}

                      {/* Left Pleated Crimson Velvet Curtain */}
                      <div
                        className={`absolute inset-y-0 left-0 w-1/2 z-20 transition-all duration-700 ease-out ${
                          isOpening ? "-translate-x-full opacity-20" : "translate-x-0"
                        }`}
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #52040C 0px, #7A0B18 14px, #3A0207 26px, #680914 38px)",
                          borderRight: "1px solid rgba(223,192,122,0.45)",
                        }}
                      />

                      {/* Right Pleated Crimson Velvet Curtain */}
                      <div
                        className={`absolute inset-y-0 right-0 w-1/2 z-20 transition-all duration-700 ease-out ${
                          isOpening ? "translate-x-full opacity-20" : "translate-x-0"
                        }`}
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #680914 0px, #3A0207 14px, #7A0B18 26px, #52040C 38px)",
                          borderLeft: "1px solid rgba(223,192,122,0.45)",
                        }}
                      />

                      {/* Gold Scalloped Top Valance Arch */}
                      <svg
                        viewBox="0 0 300 58"
                        className="pointer-events-none absolute top-0 inset-x-0 w-full h-14 z-25"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0 0 L300 0 L300 22 Q250 56 150 28 Q50 56 0 22 Z"
                          fill="#42030A"
                          stroke="#DFC07A"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M0 20 Q50 52 150 24 Q250 52 300 20"
                          fill="none"
                          stroke="#F5DFB0"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                          opacity="0.8"
                        />
                      </svg>

                      {/* Satin Crimson Bow Belt */}
                      <div
                        className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-11 z-25 transition-all duration-700 ${
                          waxBroken ? "opacity-0 translate-y-6 scale-125" : "opacity-100"
                        }`}
                        style={{
                          background:
                            "linear-gradient(180deg, #8F0D1D 0%, #5B050F 50%, #3D0209 100%)",
                          borderTop: "1px solid rgba(223,192,122,0.5)",
                          borderBottom: "1px solid rgba(223,192,122,0.5)",
                        }}
                      />
                    </div>
                  )}

                  {/* BRANCH 1: PALACE_DOORS — Twin Miniature Gilded Palace Door Panels OR Blush Villa Gatefold */}
                  {isPalaceDoors && (
                    <div
                      data-testid={isBlushGatefold ? "phone-blush-gatefold-opener" : undefined}
                      className="absolute inset-0 overflow-hidden"
                    >
                      {/* Illuminated Inner Arch Reveal Behind Doors */}
                      <div
                        className={`absolute inset-4 rounded-2xl overflow-hidden flex flex-col items-center justify-center text-center p-4 ${
                          isBlushGatefold
                            ? "bg-gradient-to-b from-[#9EC3E6] via-[#DCEBF7] to-[#FCEBE4]"
                            : "bg-[#14100C]"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeHeroImage}
                          alt=""
                          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                            isOpening ? "opacity-75 scale-105" : isBlushGatefold ? "opacity-45" : "opacity-25"
                          }`}
                        />
                        {isBlushGatefold && (
                          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                            {[
                              { t: "18%", l: "20%", c: "#F3A8B2" },
                              { t: "28%", l: "78%", c: "#FCEBE4" },
                              { t: "58%", l: "16%", c: "#E9A8A8" },
                              { t: "66%", l: "82%", c: "#F7D9B9" },
                            ].map((petal, idx) => (
                              <span
                                key={idx}
                                className="absolute w-2.5 h-2 rounded-full opacity-80"
                                style={{ top: petal.t, left: petal.l, backgroundColor: petal.c, transform: `rotate(${idx * 35}deg)` }}
                              />
                            ))}
                          </div>
                        )}
                        <div className="relative z-10 space-y-1">
                          <div
                            className={`text-[10px] font-bold tracking-widest uppercase ${
                              isBlushGatefold ? "text-[#5E453E]" : "text-[#FDE68A]"
                            }`}
                          >
                            {isBlushGatefold
                              ? isAr
                                ? "شرفة الفيلا الوردية"
                                : "Blush Villa Terrace"
                              : isAr
                              ? "بوابة القصر الملكي"
                              : "Royal Palace Gates"}
                          </div>
                          <div
                            className={`text-base font-extrabold font-amiri font-arabic ${
                              isBlushGatefold ? "text-[#422D28]" : "text-white"
                            }`}
                            style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
                          >
                            {fullCouple}
                          </div>
                        </div>
                      </div>

                      {/* Center Volumetric Gold Light Leak */}
                      <div
                        className={`pointer-events-none absolute inset-y-3 left-1/2 -translate-x-1/2 z-20 blur-md transition-all duration-700 ${
                          isOpening ? "w-28 opacity-95" : "w-1.5 opacity-45"
                        }`}
                        style={{
                          background: isBlushGatefold
                            ? "linear-gradient(180deg, transparent 0%, rgba(252,235,228,0.95) 50%, transparent 100%)"
                            : "linear-gradient(180deg, transparent 0%, rgba(253,230,138,0.85) 50%, transparent 100%)",
                        }}
                        aria-hidden="true"
                      />

                      {/* Left Door Leaf */}
                      <div
                        className={`absolute inset-y-0 left-0 w-1/2 z-20 transition-all duration-700 ease-out p-2.5 ${
                          isBlushGatefold
                            ? "bg-gradient-to-r from-[#FDF4EF] via-[#FAEAE3] to-[#F3DDD6] border-r border-[#C9A463]/70"
                            : "bg-gradient-to-r from-[#2A241E] via-[#221D18] to-[#1A1612] border-r border-[#BC9368]/70"
                        } ${isOpening ? "-translate-x-full opacity-20" : "translate-x-0"}`}
                      >
                        {isBlushGatefold ? (
                          <div className="w-full h-full rounded-tl-2xl rounded-bl-2xl border border-[#E9A8A8]/70 flex flex-col justify-between p-2 relative">
                            <div className="flex gap-1">
                              <span className="w-3 h-3 rounded-full bg-[#E9A8A8]/80" />
                              <span className="w-2.5 h-2.5 rounded-full bg-[#F7D9B9]/90" />
                            </div>
                            <div className="flex gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#C8D9B8]/90" />
                              <span className="w-3 h-3 rounded-full bg-[#E9A8A8]/80" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-full rounded-tl-2xl rounded-bl-2xl border border-[#BC9368]/40 flex items-center justify-end pr-1.5 relative">
                            <div className="w-5 h-9 rounded-full border-2 border-[#D5B490] bg-[#0C0A0A] flex items-center justify-center shadow">
                              <span className="w-1.5 h-3.5 rounded-full bg-[#BC9368]/70" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right Door Leaf */}
                      <div
                        className={`absolute inset-y-0 right-0 w-1/2 z-20 transition-all duration-700 ease-out p-2.5 ${
                          isBlushGatefold
                            ? "bg-gradient-to-l from-[#FDF4EF] via-[#FAEAE3] to-[#F3DDD6] border-l border-[#C9A463]/70"
                            : "bg-gradient-to-l from-[#2A241E] via-[#221D18] to-[#1A1612] border-l border-[#BC9368]/70"
                        } ${isOpening ? "translate-x-full opacity-20" : "translate-x-0"}`}
                      >
                        {isBlushGatefold ? (
                          <div className="w-full h-full rounded-tr-2xl rounded-br-2xl border border-[#E9A8A8]/70 flex flex-col justify-between items-end p-2 relative">
                            <div className="flex gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#F7D9B9]/90" />
                              <span className="w-3 h-3 rounded-full bg-[#E9A8A8]/80" />
                            </div>
                            <div className="flex gap-1">
                              <span className="w-3 h-3 rounded-full bg-[#E9A8A8]/80" />
                              <span className="w-2.5 h-2.5 rounded-full bg-[#C8D9B8]/90" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-full rounded-tr-2xl rounded-br-2xl border border-[#BC9368]/40 flex items-center justify-start pl-1.5 relative">
                            <div className="w-5 h-9 rounded-full border-2 border-[#D5B490] bg-[#0C0A0A] flex items-center justify-center shadow">
                              <span className="w-1.5 h-3.5 rounded-full bg-[#BC9368]/70" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Pearl-Pink Satin Bow Belt for Blush Villa Gatefold */}
                      {isBlushGatefold && (
                        <div
                          className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-11 z-25 transition-all duration-700 ${
                            waxBroken ? "opacity-0 translate-y-6 scale-125" : "opacity-100"
                          }`}
                          style={{
                            background: "linear-gradient(180deg, #FDF2EE 0%, #F3C6C2 50%, #E7ABA7 100%)",
                            borderTop: "1px solid rgba(201,164,99,0.55)",
                            borderBottom: "1px solid rgba(201,164,99,0.55)",
                          }}
                        />
                      )}
                    </div>
                  )}

                  {/* BRANCH 2: VELVET_POCKET — Peeking Keepsake Card + Velvet Sleeve Hem */}
                  {isVelvetPocket && (
                    <>
                      {/* Peeking Monogram Card Sliding Up */}
                      <div
                        className={`absolute inset-x-5 top-6 h-56 rounded-2xl border p-4 flex flex-col items-center justify-center text-center shadow-2xl transition-all duration-700 z-10 ${
                          isOpening ? "-translate-y-12 scale-[1.03]" : "translate-y-0"
                        } ${
                          isIvory
                            ? "bg-[#FDFBF7] border-[#D8C7AE] text-[#3B2E22]"
                            : "bg-[#19161B] border-[#BC9368]/50 text-white"
                        }`}
                      >
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#BC9368]">
                          {isAr ? "بطاقة أتيلييه المخملية" : "Couture Velvet Suite"}
                        </span>
                        <div className="flex items-center justify-center gap-2 my-1.5" aria-hidden="true">
                          <span className="w-7 h-px bg-[#BC9368]/60" />
                          <span className="w-1.5 h-1.5 rotate-45 bg-[#BC9368]" />
                          <span className="w-7 h-px bg-[#BC9368]/60" />
                        </div>
                        <div className="text-lg font-extrabold font-amiri font-arabic line-clamp-1">
                          {fullCouple}
                        </div>
                        <div className="text-[10px] opacity-75 mt-1 font-arabic">
                          {isAr ? dateStrAr : dateStrEn}
                        </div>
                      </div>

                      {/* Deep Velvet Pocket Sleeve Lower Half */}
                      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#160409] via-[#2B0912] to-[#3E0F1B] border-t-2 border-[#D8AE7F] shadow-[0_-10px_28px_rgba(0,0,0,0.65)] z-20 pointer-events-none flex flex-col items-center pt-3">
                        <div className="w-3/4 flex items-center gap-2">
                          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#FDE68A]/70" />
                          <span className="text-[8px] font-mono tracking-[0.25em] text-[#FDE68A]">
                            ◇ ATELIER ◇
                          </span>
                          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#FDE68A]/70" />
                        </div>
                      </div>
                    </>
                  )}

                  {/* BRANCH 3: ENVELOPE VARIANTS (SILK_RIBBON / ROYAL_ENVELOPE / FLORAL_ENVELOPE) */}
                  {!isSilkCurtains && !isPalaceDoors && !isVelvetPocket && (
                    <>
                      {/* Animated 3D Hinged Top V-Flap (Scalloped for Olive Blush, Crisp Ivory Liner for Plum Silk) */}
                      <div
                        className={`absolute top-0 inset-x-0 h-44 origin-top transition-transform duration-700 z-20 pointer-events-none ${
                          isOpening ? "[transform:perspective(900px)_rotateX(-165deg)] opacity-85" : ""
                        }`}
                      >
                        {isOliveBlush ? (
                          <svg
                            viewBox="0 0 300 170"
                            className="w-full h-full drop-shadow-md"
                            preserveAspectRatio="none"
                          >
                            <path
                              d="M0 0 L300 0 L300 72 Q265 108 228 96 Q192 145 150 158 Q108 145 72 96 Q35 108 0 72 Z"
                              fill="#ECC3BC"
                              stroke="#C8A86B"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M0 72 Q35 108 72 96 Q108 145 150 158 Q192 145 228 96 Q265 108 300 72"
                              fill="none"
                              stroke="#FFFFFF"
                              strokeWidth="1"
                              opacity="0.55"
                            />
                          </svg>
                        ) : (
                          <>
                            <div
                              className={`w-full h-full [clip-path:polygon(0_0,100%_0,50%_100%)] shadow-md ${
                                isPlumSilk
                                  ? "bg-gradient-to-b from-[#541734] via-[#3B1024] to-[#260816]"
                                  : isIvory
                                  ? "bg-gradient-to-b from-[#EFE6D7] via-[#F7F1E6] to-[#E6D9C3]"
                                  : "bg-gradient-to-b from-[#2C2832] to-[#1B1821]"
                              }`}
                            />
                            {isPlumSilk && (
                              <div
                                className="absolute inset-x-3 top-2 bottom-3 [clip-path:polygon(0_0,100%_0,50%_100%)] bg-[#FAF4F6]/90 opacity-0 transition-opacity duration-500"
                                style={{ opacity: isOpening ? 0.9 : 0 }}
                              />
                            )}
                            <svg
                              viewBox="0 0 300 170"
                              className="absolute inset-0 w-full h-full"
                              preserveAspectRatio="none"
                            >
                              <path
                                d="M0 0 L150 168 L300 0"
                                fill="none"
                                stroke={accentColor}
                                strokeWidth="1.5"
                                opacity="0.7"
                              />
                            </svg>
                          </>
                        )}
                      </div>

                      {/* Tactile Silk Satin Ribbon Band */}
                      {isSilkRibbon && (
                        <div
                          className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-14 z-20 transition-all duration-700 ${
                            waxBroken ? "opacity-0 scale-x-125 translate-y-4" : "opacity-100"
                          } ${
                            isOliveBlush
                              ? "bg-gradient-to-b from-[#66703B] via-[#4A512A] to-[#31361B] border-y border-[#C8A86B]/70"
                              : isRoyalGold
                              ? "bg-gradient-to-b from-[#E7D3BC]/45 via-[#BC9368]/60 to-[#8C6436]/45 border-y border-[#D5B490]/65"
                              : isIvory
                              ? "bg-gradient-to-b from-white via-[#F6F0E4] to-[#E8DEC8] border-y border-[#D8C5A6]"
                              : "bg-gradient-to-b from-[#D5B490]/30 via-[#BC9368]/45 to-[#977351]/30 border-y border-[#BC9368]/50"
                          }`}
                        >
                          {/* Satin Bow Loops Left & Right */}
                          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-12 flex items-center justify-between px-1 pointer-events-none">
                            <div
                              className={`w-14 h-9 rounded-full border shadow-sm -rotate-12 ${
                                isOliveBlush
                                  ? "bg-gradient-to-r from-[#5D6635] to-[#3B4120] border-[#C8A86B]/70"
                                  : isRoyalGold
                                  ? "bg-[#BC9368]/55 border-[#FDE68A]/60"
                                  : isIvory
                                  ? "bg-gradient-to-r from-[#F9F5EC] to-[#E6D8C0] border-[#D2BFA0]"
                                  : "bg-[#BC9368]/40 border-[#D5B490]"
                              }`}
                            />
                            <div
                              className={`w-14 h-9 rounded-full border shadow-sm rotate-12 ${
                                isOliveBlush
                                  ? "bg-gradient-to-l from-[#5D6635] to-[#3B4120] border-[#C8A86B]/70"
                                  : isRoyalGold
                                  ? "bg-[#BC9368]/55 border-[#FDE68A]/60"
                                  : isIvory
                                  ? "bg-gradient-to-l from-[#F9F5EC] to-[#E6D8C0] border-[#D2BFA0]"
                                  : "bg-[#BC9368]/40 border-[#D5B490]"
                              }`}
                            />
                          </div>
                        </div>
                      )}

                      {isFloralSeal && (
                        <div
                          className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-500 ${
                            waxBroken ? "opacity-20" : "opacity-80"
                          }`}
                        >
                          {/* Delicate Botanical Stem Accent */}
                          <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
                            <path
                              d="M45 165 Q 115 120 195 75"
                              stroke={isIvory ? "#7A8C6E" : "#BC9368"}
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                              opacity="0.65"
                            />
                            <ellipse cx="78" cy="142" rx="14" ry="6" transform="rotate(-35 78 142)" fill={isIvory ? "#A3B18A" : "#BC9368"} opacity="0.4" />
                            <ellipse cx="162" cy="96" rx="14" ry="6" transform="rotate(20 162 96)" fill={isIvory ? "#A3B18A" : "#BC9368"} opacity="0.4" />
                          </svg>
                        </div>
                      )}
                    </>
                  )}

                  {/* Sculpted 3D Wax Seal Centerpiece with Specular Foil Sweep */}
                  <div
                    className={`relative z-30 flex flex-col items-center transition-all duration-700 ${
                      isVelvetPocket ? "mt-16" : ""
                    } ${
                      waxBroken ? "scale-125 -translate-y-4 opacity-0" : "group-hover:scale-105"
                    }`}
                  >
                    <div className="relative w-24 h-24 rounded-full flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.28)]">
                      {/* Pulsing Halo & Filigree Ring */}
                      <span
                        className="absolute inset-0 rounded-full animate-ping opacity-30"
                        style={{ backgroundColor: accentColor }}
                      />
                      <span className="pointer-events-none absolute -inset-1.5 rounded-full border border-[#D5B490]/45" />
                      {/* Wax Drip Organic Circle (Oval for Pearl Feather, Molten Gold Olive for Baroque) */}
                      <div
                        data-testid={isBaroqueGold ? "phone-baroque-gold-opener" : undefined}
                        className={`relative overflow-hidden flex items-center justify-center border-2 ${
                          isPearlFeather ? "w-20 h-28 rounded-full" : "w-24 h-24 rounded-full"
                        } ${
                          isSilkCurtains
                            ? "bg-gradient-to-br from-[#B51D2B] via-[#7A0A16] to-[#4A040A] border-[#F5DFB0]"
                            : isBaroqueGold
                            ? "bg-gradient-to-br from-[#E2BC6B] via-[#B8893A] to-[#6E4D1B] border-[#F7E7C4] shadow-[0_0_24px_rgba(209,169,90,0.5)]"
                            : isBlushGatefold
                            ? "bg-gradient-to-br from-[#FFF6F2] via-[#F3C6C2] to-[#DFA29E] border-[#C9A463]"
                            : isPlumSilk
                            ? "bg-gradient-to-br from-[#D4AF6A] via-[#A98241] to-[#6E5020] border-[#FAF2F6]"
                            : isOliveBlush
                            ? "bg-gradient-to-br from-[#5A6333] via-[#414724] to-[#262A14] border-[#E7D5AE]"
                            : isPearlFeather
                            ? "bg-gradient-to-br from-[#FFFFFF] via-[#F1EAE0] to-[#DACBB5] border-[#B89C74]"
                            : isFloralSeal
                            ? "bg-gradient-to-br from-[#881D29] via-[#66121C] to-[#420910] border-[#D9AE73]"
                            : isVelvetPocket || isPalaceDoors || isRoyalGold || !isIvory
                            ? "bg-gradient-to-br from-[#D5B490] via-[#BC9368] to-[#7C5A34] border-[#F8E7CF]"
                            : "bg-gradient-to-br from-[#FFFDF9] via-[#F2E9D8] to-[#DFCFAF] border-[#C5A46D]"
                        }`}
                      >
                        <span
                          className="invailix-phone-foil-sweep pointer-events-none absolute inset-0 rounded-full"
                          aria-hidden="true"
                        />
                        <div
                          className={`relative z-10 rounded-full border border-dashed flex flex-col items-center justify-center text-center px-1 ${
                            isPearlFeather ? "w-[64px] h-[94px]" : "w-[78px] h-[78px]"
                          }`}
                          style={{
                            borderColor:
                              isPearlFeather
                                ? "rgba(138,110,74,0.45)"
                                : isSilkCurtains || isPlumSilk || isOliveBlush || isFloralSeal || isVelvetPocket || isPalaceDoors || isRoyalGold || !isIvory
                                ? "rgba(255,248,235,0.55)"
                                : "rgba(140,100,54,0.45)",
                          }}
                        >
                          {isPearlFeather ? (
                            <svg viewBox="0 0 36 52" className="w-7 h-10 mb-0.5 text-[#8A7356]" aria-hidden="true">
                              <path
                                d="M18 4 C27 14 27 28 18 42 C10 30 9 16 18 4 Z"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                              <path d="M18 6 L18 48" stroke="currentColor" strokeWidth="1.1" />
                              <path d="M18 18 L24 14 M18 26 L12 22 M18 32 L23 29" stroke="currentColor" strokeWidth="0.9" />
                            </svg>
                          ) : isBaroqueGold ? (
                            <svg viewBox="0 0 40 44" className="w-8 h-9 mb-0.5 text-[#3B250C]" aria-hidden="true">
                              <path d="M20 40 Q18 22 24 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                              <ellipse cx="14" cy="24" rx="5" ry="2.4" transform="rotate(-30 14 24)" fill="currentColor" opacity="0.85" />
                              <ellipse cx="26" cy="21" rx="5" ry="2.4" transform="rotate(28 26 21)" fill="currentColor" opacity="0.85" />
                              <ellipse cx="16" cy="14" rx="4.5" ry="2.1" transform="rotate(-35 16 14)" fill="currentColor" opacity="0.85" />
                              <ellipse cx="25" cy="12" rx="4.2" ry="2" transform="rotate(24 25 12)" fill="currentColor" opacity="0.85" />
                            </svg>
                          ) : (
                            <span
                              className={`text-xs font-extrabold font-amiri font-arabic leading-tight ${
                                isSilkCurtains || isPlumSilk || isOliveBlush || isFloralSeal || isVelvetPocket || isPalaceDoors || isRoyalGold || !isIvory
                                  ? "text-[#FFFDF8]"
                                  : "text-[#6D4C25]"
                              }`}
                            >
                              {sealMonogram}
                            </span>
                          )}
                          <span
                            className={`text-[7px] font-mono tracking-widest mt-0.5 ${
                              isPearlFeather
                                ? "text-[#7A634C]"
                                : isSilkCurtains || isPlumSilk || isOliveBlush || isFloralSeal || isVelvetPocket || isPalaceDoors || isRoyalGold || !isIvory
                                ? "text-[#F5E0C2]"
                                : "text-[#8C6436]"
                            }`}
                          >
                            INVAILIX
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subtle Bottom Monogram on Envelope */}
                  <div
                    className={`absolute inset-x-4 text-center z-30 space-y-1 ${
                      isCoutureWorld ? "bottom-16 sm:bottom-18" : "bottom-5"
                    }`}
                  >
                    <div
                      className={`text-[11px] font-bold font-arabic line-clamp-1 ${
                        isSilkCurtains || isBaroqueGold || isPlumSilk || isVelvetPocket || (isPalaceDoors && !isBlushGatefold)
                          ? "text-[#FDE68A]"
                          : isBlushGatefold
                          ? "text-[#5E453E]"
                          : isOliveBlush
                          ? "text-[#2E331B]"
                          : isIvory
                          ? "text-[#5C4630]"
                          : "text-[#D5B490]"
                      }`}
                    >
                      {isAr ? hostsAr : hostsEn}
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold shadow-sm ${
                        isSilkCurtains || isBaroqueGold || isPlumSilk || isVelvetPocket || (isPalaceDoors && !isBlushGatefold)
                          ? "bg-[#BC9368] text-[#0C0A0A]"
                          : isBlushGatefold
                          ? "bg-[#5E453E] text-[#FCEBE4]"
                          : isOliveBlush
                          ? "bg-[#4A512A] text-[#FAF4EE]"
                          : isIvory
                          ? "bg-[#3B2E22] text-[#FAF6EE]"
                          : "bg-[#BC9368] text-[#0C0A0A]"
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{isAr ? "اضغطوا لفتح الدعوة" : "Tap Seal to Open"}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Date Hint & Button */}
                <div
                  className={`z-30 w-full text-center space-y-2 ${
                    isCoutureWorld ? "absolute bottom-4 inset-x-0 px-5" : "pb-1"
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    disabled={isOpening}
                    data-testid="phone-open-envelope-btn"
                    className={`w-full max-w-[300px] mx-auto py-2.5 rounded-2xl font-bold text-xs shadow-lg inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isCoutureWorld
                        ? "bg-black/35 hover:bg-black/55 backdrop-blur-md border border-white/30 text-white"
                        : isIvory
                        ? "bg-[#3B2E22] hover:bg-[#52402F] text-[#FAF6EE]"
                        : "bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A]"
                    }`}
                  >
                    <span>
                      {isOpening
                        ? isAr
                          ? "جارٍ فك الشريط وفتح الظرف..."
                          : "Opening Silk Seal..."
                        : isAr
                        ? "افتحوا الدعوة التفاعلية"
                        : "Open Interactive Invitation"}
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                  {!isCoutureWorld && (
                    <p
                      className={`text-[10px] font-medium ${
                        isIvory ? "text-[#8A755F]" : "text-[#A8A29E]"
                      }`}
                    >
                      {isAr ? `${dateStrAr} · معاينة مطابقة لهاتف الضيف` : `${dateStrEn} · Authentic Guest Mobile View`}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* ======================================================= */
              /* STATE B: OPENED SCROLLABLE ROYAL WEDDING SUITE          */
              /* ======================================================= */
              <div
                className="relative pb-36 space-y-6 animate-fadeIn"
                data-testid="phone-opened-invitation"
              >
                {/* Floating In-Screen Sound Toggle (Matches Reference Couture Videos) */}
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  aria-label={isAr ? "كتم أو تشغيل الموسيقى" : "Mute or unmute music"}
                  className="sticky top-3 float-end me-3 z-20 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#FDE68A]" /> : <VolumeX className="w-3.5 h-3.5 text-white/75" />}
                </button>

                {/* Couture World Ambient Overlays Inside Opened Invitation */}
                {isSilkCurtains && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
                    {/* Pleated Crimson Theatre Curtain Sheen */}
                    <div
                      className="absolute inset-0 opacity-30"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, rgba(138,11,26,0.38) 0px, rgba(35,2,6,0.45) 18px, rgba(112,9,21,0.35) 36px)",
                      }}
                    />
                    {/* Continuous Left & Right Marquee Stage Bulbs */}
                    {Array.from({ length: 22 }, (_, i) => i * 4.5 + 2).map((pct) => (
                      <React.Fragment key={pct}>
                        <span
                          className="absolute left-2 w-1.5 h-1.5 rounded-full bg-[#FDE68A] shadow-[0_0_8px_#FDE68A]"
                          style={{ top: `${pct}%` }}
                        />
                        <span
                          className="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#FDE68A] shadow-[0_0_8px_#FDE68A]"
                          style={{ top: `${pct}%` }}
                        />
                      </React.Fragment>
                    ))}
                  </div>
                )}

                {isBlushGatefold && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
                    {[
                      { top: "6%", left: "12%", rot: 18 },
                      { top: "14%", left: "84%", rot: -26 },
                      { top: "26%", left: "18%", rot: 42 },
                      { top: "38%", left: "78%", rot: -15 },
                      { top: "52%", left: "10%", rot: 33 },
                      { top: "64%", left: "86%", rot: -38 },
                      { top: "76%", left: "22%", rot: 25 },
                      { top: "88%", left: "74%", rot: -20 },
                    ].map((p, idx) => (
                      <span
                        key={idx}
                        className="absolute w-3 h-2 rounded-full bg-[#F3B3BA]/65 shadow-sm"
                        style={{ top: p.top, left: p.left, transform: `rotate(${p.rot}deg)` }}
                      />
                    ))}
                  </div>
                )}

                {/* 1. HERO SECTION (Bespoke Couture Headers + Couple Names + Cinema Video) */}
                <section
                  className={`relative z-10 text-center space-y-3 ${
                    isOliveBlush
                      ? "bg-gradient-to-b from-[#F2CEC8] via-[#EABFB8] to-[#333A1C] px-5 pt-4 pb-8"
                      : isPearlFeather || isBlushGatefold
                      ? "px-3 pt-2"
                      : "px-5 pt-4"
                  }`}
                >
                  {/* Hanging Glowing Crystal Chandelier for Crimson Opera */}
                  {isSilkCurtains && (
                    <div className="flex justify-center -mt-2 mb-1" aria-hidden="true">
                      <svg
                        viewBox="0 0 180 96"
                        className="w-40 h-22 drop-shadow-[0_0_20px_rgba(253,230,138,0.75)]"
                      >
                        <line x1="90" y1="0" x2="90" y2="20" stroke="#DFC07A" strokeWidth="2.2" />
                        <path d="M24 48 Q90 78 156 48" fill="none" stroke="#DFC07A" strokeWidth="1.8" />
                        <path d="M44 36 Q90 58 136 36" fill="none" stroke="#F5DFB0" strokeWidth="1.3" />
                        {[26, 48, 70, 90, 110, 132, 154].map((cx, idx) => (
                          <g key={cx}>
                            <line x1={cx} y1={idx % 2 === 0 ? 40 : 45} x2={cx} y2={idx % 2 === 0 ? 31 : 36} stroke="#F5DFB0" strokeWidth="1.2" />
                            <ellipse cx={cx} cy={idx % 2 === 0 ? 28 : 33} rx="2.4" ry="4" fill="#FFF6D6" />
                            <circle cx={cx} cy={idx === 3 ? 64 : 56} r="2.5" fill="#FDE68A" />
                          </g>
                        ))}
                      </svg>
                    </div>
                  )}

                  {/* Ornate Silver-Pearl Oval Monogram Crest for Pearl Swan Sanctuary */}
                  {isPearlFeather && (
                    <div className="mx-auto w-20 h-24 rounded-full border-2 border-[#C8BCA9] bg-white/80 shadow-md flex items-center justify-center mb-1">
                      <div className="w-16 h-20 rounded-full border border-dashed border-[#9E8B70] flex items-center justify-center font-serif text-sm font-bold text-[#4A4035]">
                        {sealMonogram}
                      </div>
                    </div>
                  )}

                  {/* Sculpted Antique-Gold Baroque Oval Portrait Frame for Baroque Amber Atelier */}
                  {isBaroqueGold && (
                    <div className="relative mx-auto w-48 h-60 mb-2 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-[5px] border-[#D1A95A] shadow-[0_0_28px_rgba(209,169,90,0.35)]" />
                      <div className="absolute -inset-2 rounded-full border border-dashed border-[#E8DAC6]/55" />
                      <div className="w-40 h-52 rounded-full overflow-hidden border-2 border-[#F5DFB0]/70">
                        {activeHeroVideo ? (
                          <video
                            src={activeHeroVideo}
                            poster={activeHeroImage}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={activeHeroImage} alt={fullCouple} className="w-full h-full object-cover" />
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
                      isOliveBlush
                        ? "text-[#3B4220]"
                        : isSilkCurtains || isPlumSilk || isBaroqueGold
                        ? "text-[#F5DFB0]"
                        : isIvory
                        ? "text-[#9A8570]"
                        : "text-[#BC9368]"
                    }`}
                  >
                    {occasionBlessing.isMarriage
                      ? isAr
                        ? "يسعدنا حضوركم لحفل زفافنا"
                        : "Together With Our Families"
                      : occasionBlessing.category === "graduation"
                      ? isAr
                        ? "يسعدنا حضوركم لحفل التخرج"
                        : "Celebrating Academic Honors"
                      : occasionBlessing.category === "conference"
                      ? isAr
                        ? "يسعدنا تشريفكم في الملتقى"
                        : "Executive Summit & Conference"
                      : isAr
                      ? "يسعدنا مشاركتكم فرحتنا"
                      : "Celebrating Together"}
                  </div>

                  {/* Calligraphic Entrance Flourish */}
                  <div className="flex items-center justify-center gap-2.5" aria-hidden="true">
                    <span className="w-10 h-px bg-gradient-to-r from-transparent via-[#BC9368] to-[#D5B490]" />
                    <span className="w-2 h-2 rotate-45 border border-[#BC9368] bg-[#BC9368]/30" />
                    <span className="w-10 h-px bg-gradient-to-l from-transparent via-[#BC9368] to-[#D5B490]" />
                  </div>

                  <h2
                    className={`text-3xl font-extrabold font-amiri font-arabic leading-snug ${
                      isOliveBlush
                        ? "text-[#2A3017]"
                        : isBlushGatefold
                        ? "text-[#4E3831]"
                        : isPearlFeather
                        ? "text-[#25201D]"
                        : isSilkCurtains || isPlumSilk || isBaroqueGold
                        ? "text-[#FFF9F0]"
                        : isIvory
                        ? "text-[#3B2E22]"
                        : "text-[#FFFFFF]"
                    }`}
                    style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
                  >
                    {isAr ? coupleAr : coupleEn}
                  </h2>

                  {customPhotoUrl && (
                    <div className="flex justify-center pt-1" data-testid="phone-custom-photo">
                      <div
                        className="relative w-28 h-36 rounded-t-full rounded-b-2xl p-1 shadow-xl border-2"
                        style={{ borderColor: accentColor }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPhotoUrl}
                          alt={isAr ? coupleAr : coupleEn}
                          className="w-full h-full object-cover rounded-t-full rounded-b-xl"
                        />
                      </div>
                    </div>
                  )}

                  <div
                    className={`text-xs font-semibold font-arabic ${
                      isOliveBlush
                        ? "text-[#3B4220]"
                        : isBlushGatefold
                        ? "text-[#7A564C]"
                        : isPearlFeather
                        ? "text-[#6D5D4B]"
                        : isSilkCurtains || isPlumSilk || isBaroqueGold
                        ? "text-[#F5DFB0]"
                        : isIvory
                        ? "text-[#7A634C]"
                        : "text-[#D5B490]"
                    }`}
                  >
                    {isAr ? dateStrAr : dateStrEn}
                    {isAr && hijriDateAr ? ` · ${hijriDateAr}` : ""}
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={scrollToRsvpInsidePhone}
                      className={`px-6 py-2 rounded-full text-xs font-bold shadow-sm transition cursor-pointer inline-flex items-center gap-1.5 ${
                        isOliveBlush
                          ? "bg-[#333A1C] text-[#FAF5EE] border border-[#C8A86B]/55"
                          : isSilkCurtains
                          ? "bg-[#7A0A16] hover:bg-[#96101F] text-[#FFF8F1] border border-[#DFC07A]/70"
                          : isPlumSilk
                          ? "bg-[#F7EEF2] text-[#2B091B] border border-[#D4AF6A]"
                          : isIvory || isPearlFeather || isBlushGatefold
                          ? "bg-[#F1E8D8] hover:bg-[#E7DAC3] text-[#4A3825] border border-[#CDBB9E]"
                          : "bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                      }`}
                    >
                      <span>{isAr ? "تأكيد الحضور" : "Confirm Attendance"}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Arched Botanical / Palace Cinema Video & Watercolor Hero */}
                  {!isBaroqueGold && (
                    <div className="mt-3">
                      <LivingCinemaHeroFrame
                        compact
                        videoUrl={activeHeroVideo}
                        posterUrl={activeHeroImage}
                        alt={isAr ? coupleAr : coupleEn}
                        accentColor={accentColor}
                        paperMode={isPearlFeather || isBlushGatefold || isOliveBlush ? "ivory" : paperMode}
                        sceneLabelAr={isNonWeddingCustomWorld ? titleAr : titleAr || fallbackOpenerMedia.labelAr}
                        sceneLabelEn={isNonWeddingCustomWorld ? titleEn : titleEn || fallbackOpenerMedia.labelEn}
                        locale={locale}
                      />
                    </div>
                  )}

                  {/* Editorial Vertical Stacked Date Pill for Olive-Blush & Plum-Silk (Matches Reference Videos) */}
                  {(isOliveBlush || isPlumSilk) && (
                    <div
                      className={`mx-auto mt-4 w-44 rounded-full py-6 px-4 shadow-xl border text-center space-y-1 ${
                        isOliveBlush
                          ? "bg-[#EABFB8] text-[#2E331B] border-[#C8A86B]/60"
                          : "bg-[#F7EEF2] text-[#2B091B] border-[#D4AF6A]/65"
                      }`}
                    >
                      <div className="text-[10px] font-bold tracking-widest uppercase opacity-75">
                        {isAr ? "موعد اللقاء" : "SAVE THE DATE"}
                      </div>
                      <div className="font-serif text-3xl font-extrabold leading-tight tracking-tight">
                        <div>{parsedEventDate.day}</div>
                        <div>{parsedEventDate.month}</div>
                        <div>{parsedEventDate.year}</div>
                      </div>
                      <div className="text-[10px] font-bold pt-1 line-clamp-2">
                        {isAr ? venueAr : venueEn}
                      </div>
                    </div>
                  )}
                </section>

                {/* 2. QURANIC VERSE & BLESSING (Context-Aware by Occasion/Category) */}
                <ScrollRevealSection animation="fade-up" delayMs={60}>
                  <section className="px-6 text-center space-y-2.5" data-testid="phone-occasion-blessing">
                    <div
                      className={`text-sm font-bold font-arabic ${
                        isIvory ? "text-[#5C4630]" : "text-[#D5B490]"
                      }`}
                    >
                      {occasionBlessing.bismillahAr}
                    </div>
                    <p
                      className={`text-xs font-arabic leading-loose ${
                        isIvory ? "text-[#4A3825]" : "text-[#E7E2DC]"
                      }`}
                    >
                      {isAr ? occasionBlessing.quoteAr : occasionBlessing.quoteEn}
                    </p>
                    <div
                      className={`text-[10px] font-semibold ${
                        isIvory ? "text-[#9A8570]" : "text-[#A8A29E]"
                      }`}
                    >
                      {isAr ? occasionBlessing.subAr : occasionBlessing.subEn}
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <span className="w-10 h-px bg-[#BC9368]/40" />
                      {occasionBlessing.isMarriage ? (
                        <Heart className="w-3 h-3 text-[#BC9368] fill-[#BC9368]/30" />
                      ) : (
                        <Sparkles className="w-3 h-3 text-[#BC9368]" />
                      )}
                      <span className="w-10 h-px bg-[#BC9368]/40" />
                    </div>
                  </section>
                </ScrollRevealSection>

                {/* 3. COUNTDOWN TO THE BIG DAY ("حتى يومنا الكبير") */}
                <ScrollRevealSection animation="fade-up" delayMs={100}>
                  <section className="px-4 space-y-2.5 text-center">
                    <div
                      className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                        isIvory ? "text-[#9A8570]" : "text-[#BC9368]"
                      }`}
                    >
                      {isAr ? "العد التنازلي" : "Countdown"}
                    </div>
                    <h3
                      className={`text-lg font-extrabold font-arabic ${
                        isIvory ? "text-[#3B2E22]" : "text-[#FFFFFF]"
                      }`}
                    >
                      {isAr ? "حتى يومنا الكبير" : "Until Our Big Day"}
                    </h3>

                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { val: countdown.days, label: isAr ? "الأيام" : "Days" },
                        { val: countdown.hours, label: isAr ? "الساعات" : "Hours" },
                        { val: countdown.minutes, label: isAr ? "الدقائق" : "Mins" },
                        { val: countdown.seconds, label: isAr ? "الثواني" : "Secs" },
                      ].map((box) => (
                        <div
                          key={box.label}
                          className={`rounded-2xl py-2.5 px-1 border ${
                            isIvory
                              ? "bg-white border-[#D8C7AE] text-[#3B2E22] shadow-sm"
                              : "bg-[#141520] border-[#BC9368]/35 text-[#D5B490]"
                          }`}
                        >
                          <div className="text-lg font-black font-mono leading-none">
                            {String(box.val).padStart(2, "0")}
                          </div>
                          <div
                            className={`text-[10px] mt-1 font-medium ${
                              isIvory ? "text-[#7A634C]" : "text-[#D4D0CD]"
                            }`}
                          >
                            {box.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </ScrollRevealSection>

                {/* 4. MONTHLY WEDDING CALENDAR GRID + HEART DATE MARKER */}
                <ScrollRevealSection animation="scale-up" delayMs={120}>
                  <section className="px-4 space-y-3">
                    <MonthlyWeddingCalendar
                      eventDate={eventDate}
                      locale={isAr ? "ar" : "en"}
                      variant={isIvory ? "ivory" : "dark"}
                      accentColor={accentColor}
                    />
                    <div className="text-center">
                      <AddToCalendar
                        title={
                          occasionBlessing.isMarriage
                            ? isAr
                              ? `حفل زفاف ${coupleAr}`
                              : `${coupleEn} Wedding`
                            : isAr
                            ? `${titleAr} — ${coupleAr}`
                            : `${titleEn} — ${coupleEn}`
                        }
                        description={isAr ? poemAr : poemEn}
                        location={isAr ? venueAr : venueEn}
                        startDateTime={eventDate}
                        primaryColor={accentColor}
                      />
                    </div>
                  </section>
                </ScrollRevealSection>

                {/* 5. INTERACTIVE GOLD SCRATCH-TO-REVEAL DATE SURPRISE */}
                <ScrollRevealSection animation="scale-up" delayMs={140}>
                  <section className="px-4">
                    <ScratchDateReveal
                      eventDate={eventDate}
                      accentColor={accentColor}
                      locale={isAr ? "ar" : "en"}
                    />
                  </section>
                </ScrollRevealSection>

                {/* 6. WELCOME WORDS & PROGRAM TIMELINE ("أهلاً بكم — بكل الحب نستقبلكم") */}
                <ScrollRevealSection animation="fade-up" delayMs={160}>
                  <section className="px-5 text-center space-y-3">
                    <div
                      className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                        isIvory ? "text-[#9A8570]" : "text-[#BC9368]"
                      }`}
                    >
                      {isAr ? "أهلاً بكم" : "Welcome"}
                    </div>
                    <h3
                      className={`text-lg font-extrabold font-arabic ${
                        isIvory ? "text-[#3B2E22]" : "text-[#FFFFFF]"
                      }`}
                    >
                      {isAr ? "بكل الحب نستقبلكم" : "With All Our Love, We Welcome You"}
                    </h3>
                    <p
                      className={`text-xs font-arabic leading-relaxed ${
                        isIvory ? "text-[#5C4630]" : "text-[#D4D0CD]"
                      }`}
                    >
                      {isAr ? poemAr : poemEn}
                    </p>

                    {/* Red-Carpet Gold Stanchions SVG for Crimson Opera Stage */}
                    {isSilkCurtains && (
                      <div className="flex justify-center py-1" aria-hidden="true">
                        <svg viewBox="0 0 220 48" className="w-44 h-10">
                          <polygon points="82,46 138,46 122,14 98,14" fill="#8F0D1D" opacity="0.85" />
                          {[38, 72, 148, 182].map((x) => (
                            <g key={x}>
                              <line x1={x} y1="14" x2={x} y2="44" stroke="#DFC07A" strokeWidth="2.2" />
                              <circle cx={x} cy="12" r="3" fill="#FDE68A" />
                              <ellipse cx={x} cy="44" rx="5" ry="1.8" fill="#DFC07A" />
                            </g>
                          ))}
                          <path d="M38 18 Q55 30 72 18" fill="none" stroke="#B51D2B" strokeWidth="2.2" />
                          <path d="M148 18 Q165 30 182 18" fill="none" stroke="#B51D2B" strokeWidth="2.2" />
                        </svg>
                      </div>
                    )}

                    <div
                      className={`p-3.5 border space-y-2 text-xs text-start ${
                        isPlumSilk
                          ? "rounded-t-[36px] rounded-b-2xl bg-[#F7EEF2] text-[#2B091B] border-[#D4AF6A]/65 shadow-lg"
                          : isOliveBlush
                          ? "rounded-3xl bg-[#272D14] text-[#FAF5EE] border-[#EABFB8]/35"
                          : isSilkCurtains
                          ? "rounded-2xl bg-[#2A0206]/90 text-[#FFF8F1] border-[#DFC07A]/45"
                          : isBaroqueGold
                          ? "rounded-2xl bg-[#26180F]/90 text-[#F7EFE4] border-[#D1A95A]/55"
                          : isBlushGatefold
                          ? "rounded-3xl bg-white/90 text-[#4E3831] border-[#E9A8A8]/55 shadow-sm"
                          : isPearlFeather || isIvory
                          ? "rounded-2xl bg-white/95 border-[#D8C7AE] text-[#3B2E22] shadow-sm"
                          : "rounded-2xl bg-[#141520] border-[#5A5759]/35"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold pb-1 border-b border-current/10">
                        <Clock className="w-3.5 h-3.5 text-[#BC9368]" />
                        <span>{isAr ? "جدول الأمسية السعيدة" : "Evening Program"}</span>
                      </div>
                      {[
                        { time: "08:00 م", labelAr: "استقبال الضيوف والقهوة العربية", labelEn: "Guest Reception" },
                        {
                          time: "09:30 م",
                          labelAr: occasionBlessing.isMarriage
                            ? "مراسم الزفة ودخول العروسين"
                            : occasionBlessing.category === "graduation"
                            ? "كلمة الخريجين والتكريم"
                            : occasionBlessing.category === "conference"
                            ? "الجلسة الافتتاحية والندوة"
                            : "الفقرة الرئيسية والاحتفال",
                          labelEn: occasionBlessing.isMarriage
                            ? "Royal Entrance"
                            : occasionBlessing.category === "graduation"
                            ? "Honors & Keynote"
                            : occasionBlessing.category === "conference"
                            ? "Opening Keynote"
                            : "Main Celebration",
                        },
                        { time: "11:00 م", labelAr: "مأدبة العشاء الملكية", labelEn: "Royal Gala Dinner" },
                      ].map((row) => (
                        <div key={row.time} className="flex items-center justify-between py-1">
                          <span>{isAr ? row.labelAr : row.labelEn}</span>
                          <span className="font-mono font-bold text-[#BC9368]">{row.time}</span>
                        </div>
                      ))}
                    </div>

                    {dressCodeSwatches && dressCodeSwatches.length > 0 && (
                      <div
                        data-testid="phone-dress-code-swatches"
                        className={`p-3.5 border text-center space-y-2.5 ${
                          isOliveBlush
                            ? "rounded-3xl bg-[#EABFB8] text-[#2E331B] border-[#C8A86B]/55"
                            : isPlumSilk
                            ? "rounded-2xl bg-[#220715] text-[#FAF2F6] border-[#D4AF6A]/45"
                            : isSilkCurtains
                            ? "rounded-2xl bg-[#2A0206]/90 text-[#FFF8F1] border-[#DFC07A]/45"
                            : isBaroqueGold
                            ? "rounded-2xl bg-[#26180F]/90 text-[#F7EFE4] border-[#D1A95A]/55"
                            : isIvory || isPearlFeather || isBlushGatefold
                            ? "rounded-2xl bg-white/90 border-[#D8C7AE] text-[#3B2E22]"
                            : "rounded-2xl bg-[#141520] border-[#BC9368]/35 text-[#F5EFE6]"
                        }`}
                      >
                        <div
                          className="text-[11px] font-bold"
                          style={{ color: isOliveBlush ? "#2E331B" : accentColor }}
                        >
                          {isAr ? "لوحة ألوان الحفل المقترحة" : "Dress Code Palette"}
                        </div>
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          {dressCodeSwatches.map((hex) => (
                            <span
                              key={hex}
                              title={hex}
                              className={`border-2 border-white/75 shadow-sm ${
                                isOliveBlush
                                  ? "w-7 h-11 rounded-full"
                                  : isPlumSilk
                                  ? "w-8 h-10 rounded-xl"
                                  : "w-8 h-8 rounded-full"
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {occasionBlessing.isMarriage && (
                      <div
                        data-testid="phone-wedding-no-kids-note"
                        className={`p-3 rounded-2xl border text-start space-y-1.5 text-[11px] ${
                          isIvory
                            ? "bg-[#FAF4E8] border-[#CDBB9E] text-[#4A3825]"
                            : "bg-[#1A1613] border-[#BC9368]/40 text-[#E7DED3]"
                        }`}
                      >
                        <div className="font-bold text-[#BC9368]">
                          {isAr ? "ملاحظات هامة للضيوف" : "Important Guest Notes"}
                        </div>
                        <p className="font-semibold leading-relaxed">
                          •{" "}
                          {isAr
                            ? "نرجو عدم اصطحاب الأطفال، شاكرين لكم حسن تفهمكم وتعاونكم."
                            : "Kindly no children — thank you warmly for your understanding."}
                        </p>
                        <p className="opacity-90 leading-relaxed">
                          •{" "}
                          {isAr
                            ? "اللبس المعتمد: فستان سهرة مناسب / اللبس الرسمي الفاخر."
                            : "Attire: Elegant Evening Dress / Formal Attire."}
                        </p>
                        <p className="opacity-80 leading-relaxed">
                          •{" "}
                          {isAr
                            ? "يمنع التصوير داخل القاعة حفاظاً على خصوصية الحضور الكرام."
                            : "Photography is restricted inside the hall to preserve guest privacy."}
                        </p>
                      </div>
                    )}
                  </section>
                </ScrollRevealSection>

                {/* 7. VENUE LOCATION & GOOGLE MAPS ROUTE CARD ("الطريق إلينا") */}
                <ScrollRevealSection animation="fade-up" delayMs={180}>
                  <section className="px-4">
                    <VenueRouteMapCard
                      venueName={isAr ? venueAr : venueEn}
                      cityName={isAr ? cityAr : cityEn}
                      locale={isAr ? "ar" : "en"}
                      variant={isIvory ? "ivory" : "dark"}
                      accentColor={accentColor}
                    />
                  </section>
                </ScrollRevealSection>

                {/* 8. INSTANT RSVP SECTION INSIDE PHONE */}
                <section id="phone-rsvp-section" className="px-4">
                  <div
                    className={`p-4 rounded-2xl border text-center space-y-3 ${
                      isIvory
                        ? "bg-white border-[#D8C7AE] shadow-sm"
                        : "bg-[#141520] border-[#BC9368]/45"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold">
                      <Calendar className="w-4 h-4 text-[#BC9368]" />
                      <span>{isAr ? "تأكيد الحضور (RSVP)" : "RSVP Confirmation"}</span>
                    </div>

                    {rsvpStatus === "CONFIRMED" ? (
                      <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 space-y-2">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{isAr ? "تم تأكيد حضوركم بنجاح" : "Attendance Confirmed!"}</span>
                        </div>
                        <div className="text-[11px] opacity-80">
                          {isAr ? `عدد المقاعد: ${companionCount + 1}` : `Seats Reserved: ${companionCount + 1}`}
                        </div>
                        <div className="p-2 rounded-lg bg-[#0C0A0A] text-[#D5B490] flex items-center justify-between text-[10px] font-mono">
                          <span>PASS · INVAILIX-QR</span>
                          <QrCode className="w-4 h-4 text-[#BC9368]" />
                        </div>
                      </div>
                    ) : rsvpStatus === "DECLINED" ? (
                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs">
                        {isAr ? "نشكركم على إبلاغنا، مع خالص التمنيات بالسعادة." : "Thank you for responding."}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRsvpStatus("CONFIRMED");
                            onRsvpConfirm?.();
                          }}
                          data-testid="phone-confirm-rsvp-btn"
                          className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer transition"
                        >
                          {isAr ? "أؤكد الحضور" : "Attending"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus("DECLINED")}
                          className={`py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition ${
                            isIvory
                              ? "border-[#D8C7AE] text-[#6D5B4B] hover:bg-[#FAF6EE]"
                              : "border-[#5A5759] text-[#D4D0CD] hover:text-white"
                          }`}
                        >
                          {isAr ? "أعتذر" : "Unable"}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Sticky Bottom Confirm Bar inside Opened Phone */}
          {isOpened && (
            <div
              className={`absolute bottom-7 inset-x-3 z-30 p-1.5 rounded-2xl backdrop-blur-md border shadow-xl flex items-center justify-between gap-2 ${
                isIvory
                  ? "bg-white/95 border-[#D8C7AE]"
                  : "bg-[#161412]/95 border-[#BC9368]/45"
              }`}
            >
              <span
                className={`text-[11px] font-bold px-2 truncate ${
                  isIvory ? "text-[#3B2E22]" : "text-[#F4EFE6]"
                }`}
              >
                {isAr ? coupleAr : coupleEn}
              </span>
              <button
                type="button"
                onClick={scrollToRsvpInsidePhone}
                className="px-4 py-1.5 rounded-xl text-[11px] font-extrabold text-white shrink-0 cursor-pointer transition"
                style={{ backgroundColor: rsvpStatus === "CONFIRMED" ? "#059669" : accentColor }}
              >
                {rsvpStatus === "CONFIRMED"
                  ? isAr
                    ? "تم التأكيد ✓"
                    : "Confirmed ✓"
                  : isAr
                  ? "تأكيد الحضور"
                  : "Confirm RSVP"}
              </button>
            </div>
          )}

          {/* Home Pill Indicator */}
          <div className="py-2 flex items-center justify-center bg-transparent">
            <div
              className={`w-28 h-1 rounded-full ${
                isIvory ? "bg-[#3B2E22]/25" : "bg-white/25"
              }`}
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes invailixPhoneFoilSweep {
          0% {
            transform: translateX(-140%) rotate(25deg);
          }
          45%, 100% {
            transform: translateX(160%) rotate(25deg);
          }
        }
        @keyframes invailixPhoneSpark {
          0%, 100% {
            opacity: 0.2;
            transform: scale(0.75);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.25);
          }
        }
        .invailix-phone-foil-sweep {
          background: linear-gradient(
            115deg,
            transparent 30%,
            rgba(255, 248, 230, 0.7) 50%,
            transparent 70%
          );
          animation: invailixPhoneFoilSweep 3.8s ease-in-out infinite;
        }
        .invailix-phone-spark {
          animation: invailixPhoneSpark 4.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .invailix-phone-foil-sweep,
          .invailix-phone-spark {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
