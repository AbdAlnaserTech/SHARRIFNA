"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Crown,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  RotateCcw,
  Sun,
  Moon,
  Copy,
  Check,
  Share2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Maximize2,
  Camera,
  Users,
  Music,
  Volume2,
  VolumeX,
  Play,
  Square,
  Gift,
  Wine,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface RoyalCelebrationNightShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  hostsAr: string;
  hostsEn: string;
  poemAr: string;
  poemEn: string;
  venueAr: string;
  venueEn: string;
  cityAr?: string;
  cityEn?: string;
  eventDate: string;
  dateStrAr?: string;
  dateStrEn?: string;
  timeStrAr?: string;
  timeStrEn?: string;
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  defaultPaperMode?: "dark" | "ivory";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

interface GalaPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const GALA_ASSETS = {
  palaceEntrance: "/images/templates/royal-celebration-night/palace-entrance.webp",
  grandHall: "/images/templates/royal-celebration-night/grand-hall.webp",
  royalCake: "/images/templates/royal-celebration-night/royal-cake.webp",
  goldDetails: "/images/templates/royal-celebration-night/gold-details.webp",
  ballroomGuests: "/images/templates/royal-celebration-night/ballroom-guests.webp",
} as const;

const GALA_GALLERY: GalaPhoto[] = [
  {
    id: "gala-entrance",
    src: GALA_ASSETS.palaceEntrance,
    captionAr: "المدخل الملكي والسجاد القرمزي",
    captionEn: "Royal Entrance & Velvet Carpet",
    subAr: "واجهة كلاسيكية سوداء ومذهّبة بإضاءة بنفسجية وترتيبات زهور عاجية",
    subEn: "Black-and-gold neoclassical facade lit in royal purple and ivory blooms",
  },
  {
    id: "gala-hall",
    src: GALA_ASSETS.grandHall,
    captionAr: "القاعة الرئيسية والثريات الكريستالية",
    captionEn: "Grand Crystal Ballroom",
    subAr: "أقواس فاخرة وقوس زهور أبيض يعكس وهج الثريات على الرخام الداكن",
    subEn: "Gilded arches and white floral centerpiece mirrored on dark marble",
  },
  {
    id: "gala-cake",
    src: GALA_ASSETS.royalCake,
    captionAr: "كعكة الاحتفال الملكية المذهّبة",
    captionEn: "Champagne-Gold Celebration Cake",
    subAr: "أربع طبقات مزخرفة بالذهب والورود البنفسجية والعاجية على أضواء الشموع",
    subEn: "Four-tier filigree cake crowned with royal purple and ivory roses",
  },
  {
    id: "gala-details",
    src: GALA_ASSETS.goldDetails,
    captionAr: "تفاصيل الطاولات والهدايا الذهبية",
    captionEn: "Candlelit Table & Golden Accents",
    subAr: "مخمل أسود وشموع شامبانيا وهدايا مربوطة بأشرطة حريرية ولمسات كريستال",
    subEn: "Matte black velvet, champagne tapers, silk-tied gifts, and crystal votives",
  },
  {
    id: "gala-guests",
    src: GALA_ASSETS.ballroomGuests,
    captionAr: "أجواء الأمسية والضيوف تحت الثريات",
    captionEn: "Evening Gala Atmosphere",
    subAr: "لقاء دافئ يجمع الأحبة والضيوف في ليلة استثنائية لا تُنسى",
    subEn: "An unforgettable celebration uniting cherished guests beneath crystal lights",
  },
];

const GALA_SWATCHES = [
  { hex: "#DFC082", nameAr: "ذهب شامبانيا", nameEn: "Champagne Gold" },
  { hex: "#0B090C", nameAr: "أسود مطفي", nameEn: "Matte Black" },
  { hex: "#F7F1E5", nameAr: "عاجي دافئ", nameEn: "Warm Ivory" },
  { hex: "#7C3AED", nameAr: "بنفسجي ملكي", nameEn: "Royal Purple" },
  { hex: "#E8E3F2", nameAr: "بريق كريستال", nameEn: "Crystal" },
] as const;

/** Custom inline crystal diamond divider in champagne gold & crystal silver. */
function CrystalChandelierRule({ gold = "#DFC082" }: { gold?: string }) {
  return (
    <svg
      viewBox="0 0 240 18"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[205px] h-4 mx-auto"
    >
      <path d="M0 9H92M148 9H240" stroke={gold} strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M120 2L127 9L120 16L113 9Z" stroke="#E8E3F2" strokeWidth="1" fill={gold} fillOpacity="0.35" />
      <circle cx="101" cy="9" r="1.5" fill={gold} />
      <circle cx="139" cy="9" r="1.5" fill={gold} />
    </svg>
  );
}

/** Delicate velvet-gala corner flourishes echoing Parisian ballroom paneling. */
function VelvetGalaCorners({ gold = "#DFC082" }: { gold?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-5 h-5 border-t border-r"
        style={{ borderColor: `${gold}80` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-5 h-5 border-t border-l"
        style={{ borderColor: `${gold}80` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-5 h-5 border-b border-r"
        style={{ borderColor: `${gold}80` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-5 h-5 border-b border-l"
        style={{ borderColor: `${gold}80` }}
      />
    </>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function GalaReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.disconnect();
          }
        }
      },
      { threshold: 0.08, rootMargin: "48px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Bespoke luxury gala celebration experience dedicated exclusively to
 * `royal-celebration-night` (ليلة الاحتفال الملكية).
 * Palette: Champagne Gold, Matte Black, Warm Ivory, Royal Purple & Crystal Highlights.
 * Optional heroVideoUrl slot prepared for future cinematic opener video.
 */
export function RoyalCelebrationNightShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
  hostsAr,
  hostsEn,
  poemAr,
  poemEn,
  venueAr,
  venueEn,
  cityAr = "الرياض، المملكة العربية السعودية",
  cityEn = "Riyadh, Saudi Arabia",
  eventDate,
  dateStrAr = "24 سبتمبر 2027",
  dateStrEn = "September 24, 2027",
  timeStrAr = "08:00 مساءً",
  timeStrEn = "08:00 PM",
  accentColor = "#DFC082",
  customPhotoUrl = null,
  heroVideoUrl = null,
  fontFamilyCss,
  defaultPaperMode = "dark",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: RoyalCelebrationNightShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"dark" | "ivory">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chimeTimerRef = useRef<number | null>(null);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"CONFIRMED" | "DECLINED" | null>(null);
  const [guestCount, setGuestCount] = useState(2);
  const [copiedLink, setCopiedLink] = useState(false);

  // Deterministic initial countdown avoids any SSR/CSR hydration mismatch
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && window.matchMedia) {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  useEffect(() => {
    const targetMs = new Date(eventDate).getTime();
    const tick = () => {
      const diff = Number.isNaN(targetMs) ? 0 : Math.max(0, targetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [eventDate]);

  // Gentle synthesized crystal-harp celebration ambient chime (no external MP3 needed)
  const stopAmbientAudio = useCallback(() => {
    if (chimeTimerRef.current !== null) {
      window.clearInterval(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  const toggleAmbientMusic = useCallback(() => {
    if (musicOn) {
      stopAmbientAudio();
      setMusicOn(false);
      return;
    }
    try {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      audioCtxRef.current = ctx;
      const notes = [261.63, 329.63, 392.0, 493.88, 523.25];
      let step = 0;
      const playNote = () => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length] ?? 392.0;
        step += 1;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 2.2);
      };
      playNote();
      chimeTimerRef.current = window.setInterval(playNote, 1900);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn, stopAmbientAudio]);

  useEffect(() => stopAmbientAudio, [stopAmbientAudio]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % GALA_GALLERY.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + GALA_GALLERY.length) % GALA_GALLERY.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx]);

  const handleSuiteScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      const top = e.currentTarget.scrollTop;
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        setScrollOffset(top);
        rafRef.current = null;
      });
    },
    [reducedMotion]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const isIvory = paperMode === "ivory";
  const gold = accentColor || "#DFC082";
  const purple = isIvory ? "#6D28D9" : "#9F67FF";

  const surfaceBg = isIvory
    ? "bg-[#F8F3EA] text-[#1C1422]"
    : "bg-[#0B090C] text-[#F7F1E5]";
  const cardBg = isIvory
    ? "bg-[#FFFDFA] border-[#DDD1BE] text-[#1C1422] shadow-sm"
    : "bg-[#14101A]/95 border-[#DFC082]/28 text-[#F7F1E5] shadow-[0_14px_38px_rgba(0,0,0,0.65)]";
  const insetBg = isIvory
    ? "bg-[#F3ECE0] border-[#DFD3C0]"
    : "bg-[#0E0A13] border-[#9F67FF]/22";
  const mutedText = isIvory ? "text-[#584D5F]" : "text-[#C8BFD0]";
  const goldText = isIvory ? "text-[#8A651F]" : "text-[#EAD098]";

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 660);
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard errors
    }
  };

  const shareWhatsAppUrl = () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : "https://invailix.vercel.app/templates/royal-celebration-night";
    const msg = isAr
      ? `يتشرف ${hostsAr} بدعوتكم لحضور ${headlineAr} — ${dateStrAr} (${timeStrAr}) في ${venueAr}\n${url}`
      : `${hostsEn} warmly invites you to ${headlineEn} — ${dateStrEn} (${timeStrEn}) at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("royal-gala-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const eveningTimeline = isAr
    ? [
        { time: "08:00 م", title: "الوصول والسجاد القرمزي", desc: "استقبال الضيوف والتصوير عند البوابة الملكية المضيئة" },
        { time: "08:45 م", title: "افتتاح القاعة وكلمة الترحيب", desc: "بداية الأمسية الاحتفالية تحت الثريات الكريستالية" },
        { time: "09:45 م", title: "لحظة الكعكة الملكية والتهاني", desc: "الاحتفاء بكعكة الشامبانيا المذهّبة وتبادل المباركات" },
        { time: "10:30 م", title: "العشاء الفاخر وأجواء الأمسية", desc: "مأدبة احتفالية راقية وموسيقى هادئة حتى ختام السهرة" },
      ]
    : [
        { time: "08:00 PM", title: "Red Carpet Arrival", desc: "Royal welcome and portraits beneath the illuminated entrance" },
        { time: "08:45 PM", title: "Ballroom Welcome", desc: "Opening remarks beneath cascading crystal chandeliers" },
        { time: "09:45 PM", title: "Royal Cake Moment", desc: "Champagne-gold cake ceremony and heartfelt congratulations" },
        { time: "10:30 PM", title: "Gala Dinner & Celebration", desc: "Fine candlelit dining and ambient strings late into the night" },
      ];

  const heroParallax = reducedMotion ? 0 : Math.min(36, scrollOffset * 0.12);
  const cakeParallax = reducedMotion ? 0 : Math.max(-20, Math.min(20, (scrollOffset - 760) * 0.07));
  const closingParallax = reducedMotion ? 0 : Math.max(-20, Math.min(20, (scrollOffset - 1600) * 0.06));

  const activeLightbox = lightboxIdx !== null ? GALA_GALLERY[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[404px]";

  return (
    <div
      className="w-full min-w-0 flex flex-col items-center space-y-4"
      data-testid="royal-celebration-night-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#130F17] border border-[#DFC082]/30 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("dark")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isIvory ? "bg-[#DFC082] text-[#0B090C] shadow-sm" : "text-[#CFC6D8] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "ملكي داكن" : "Noir"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("ivory")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isIvory ? "bg-[#F7F1E5] text-[#1C1422] shadow-sm" : "text-[#CFC6D8] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#DFC082]" />
            <span>{isAr ? "عاجي دافئ" : "Ivory"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleAmbientMusic}
            data-testid="gala-music-toggle"
            aria-label={musicOn ? (isAr ? "إيقاف الموسيقى" : "Mute music") : isAr ? "تشغيل الموسيقى" : "Play music"}
            className="p-1.5 rounded-xl bg-[#1D1624] border border-[#DFC082]/35 text-[#EAD098] hover:border-[#DFC082] transition cursor-pointer"
          >
            {musicOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              data-testid="gala-locale-toggle"
              className="px-2.5 py-1.5 rounded-xl bg-[#1D1624] border border-[#DFC082]/35 text-[#F4ECDE] hover:border-[#DFC082] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#1D1624] border border-[#DFC082]/35 text-[#F4ECDE] hover:border-[#DFC082] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#DFC082]" />}
            <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
          </button>
          {isOpened && (
            <button
              type="button"
              onClick={() => {
                setIsOpened(false);
                setIsPlayingFilm(false);
                setScrollOffset(0);
              }}
              title={isAr ? "إعادة عرض المدخل" : "Replay entrance"}
              aria-label={isAr ? "إعادة عرض المدخل" : "Replay entrance"}
              className="p-1.5 rounded-xl bg-[#1D1624] border border-[#DFC082]/35 text-[#CFC6D8] hover:text-white hover:border-[#DFC082] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Royal Champagne-Gold & Purple Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[38px] p-[2px] shadow-[0_32px_95px_rgba(0,0,0,0.9)] transition-all duration-500`}
        style={{
          background: `linear-gradient(155deg, ${gold}AA 0%, ${purple}77 52%, rgba(232,227,242,0.55) 100%)`,
        }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="rounded-[36px] p-2 bg-[#09070B]">
          <div className={`relative w-full rounded-[29px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
            {/* Top Speaker Notch */}
            <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
              <div className="w-20 h-4 bg-[#09070B] rounded-full border border-[#DFC082]/25" />
            </div>

            {!isOpened ? (
              /* ===================================================== */
              /* ACT 1: PALACE ENTRANCE OPENING GATE                   */
              /* ===================================================== */
              <div
                data-testid="gala-closed-cover"
                className="relative w-full aspect-[9/16] max-h-[690px] min-h-[560px] overflow-hidden cursor-pointer group"
                onClick={handleOpen}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={GALA_ASSETS.palaceEntrance}
                  alt={isAr ? "مدخل ليلة الاحتفال الملكية" : "Royal Celebration Night Entrance"}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out ${
                    isOpening ? "scale-110" : "scale-100 group-hover:scale-105"
                  }`}
                />

                {/* Soft Purple & Champagne Crystal Glow */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 22%, rgba(232,227,242,0.2) 0%, rgba(124,58,237,0.16) 40%, rgba(11,9,12,0.88) 94%)",
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B090C] via-[#0B090C]/20 to-[#0B090C]/55" />

                {/* Parting Velvet Double Doors */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-[#DFC082]/45 transition-transform duration-700 ease-in-out ${
                    isOpening ? "translate-x-full opacity-95" : "translate-x-0 opacity-20"
                  }`}
                  style={{
                    background: "linear-gradient(270deg, rgba(11,9,12,0.92) 0%, rgba(124,58,237,0.18) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-[#DFC082]/45 transition-transform duration-700 ease-in-out ${
                    isOpening ? "-translate-x-full opacity-95" : "translate-x-0 opacity-20"
                  }`}
                  style={{
                    background: "linear-gradient(90deg, rgba(11,9,12,0.92) 0%, rgba(124,58,237,0.18) 100%)",
                  }}
                />

                <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#DFC082]/50" />
                <VelvetGalaCorners gold={gold} />

                {/* Top Official Crest */}
                <div
                  className={`relative z-10 pt-10 px-6 text-center space-y-2.5 transition-all duration-500 ${
                    isOpening ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  {customPhotoUrl && (
                    <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border border-[#DFC082]/75 bg-white/95 p-1 shadow-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={customPhotoUrl}
                        alt={isAr ? "شعار المناسبة" : "Event Emblem"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0B090C]/80 backdrop-blur-md border border-[#DFC082]/60 text-[#F4E4BC] text-[10px] font-bold tracking-[0.14em] uppercase shadow-lg">
                    <Crown className="w-3.5 h-3.5 text-[#DFC082]" />
                    <span>{isAr ? "دعوة احتفال ملكية" : "ROYAL GALA INVITATION"}</span>
                  </div>

                  <p className="text-[11px] font-semibold text-[#F7F1E5]/95 drop-shadow">
                    {isAr ? hostsAr : hostsEn}
                  </p>
                </div>

                {/* Bottom Title & Enter Button */}
                <div
                  className={`absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-3.5 transition-all duration-500 ${
                    isOpening ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  <CrystalChandelierRule gold={gold} />

                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-[#E8CE94] tracking-wide">
                      {isAr ? titleAr : titleEn}
                    </p>
                    <h2 className="text-[28px] font-extrabold text-white font-amiri leading-tight drop-shadow-xl">
                      {isAr ? headlineAr : headlineEn}
                    </h2>
                    <p className="text-[11.5px] text-[#EDE6DA] font-medium">
                      {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="gala-open-gate-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpen();
                      }}
                      className="px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 text-[#0B090C] shadow-[0_12px_34px_rgba(223,192,130,0.42)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, #F7E8C3 0%, ${gold} 58%, #B38A42 100%)`,
                      }}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isAr ? "افتحوا دعوة الاحتفال" : "Enter Celebration"}</span>
                    </button>
                    <span className="text-[10px] text-[#DDD3E4]/90">
                      {isAr ? "أمسية ملكية بالذهب الشامبانيا والبنفسجي" : "Champagne gold & royal purple evening"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* ===================================================== */
              /* ACT 2: OPENED ROYAL CELEBRATION EXPERIENCE            */
              /* ===================================================== */
              <div
                data-testid="gala-opened-suite"
                onScroll={handleSuiteScroll}
                className="relative w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
              >
                {/* --- HERO: GRAND CRYSTAL BALLROOM (OR OPTIONAL VIDEO) --- */}
                <GalaReveal>
                  <div className="text-center space-y-3">
                    {customPhotoUrl && (
                      <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden border border-[#DFC082]/60 bg-white/95 p-1 shadow-md">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPhotoUrl}
                          alt={isAr ? "شعار المناسبة" : "Event Emblem"}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border"
                      style={{
                        borderColor: `${gold}66`,
                        backgroundColor: isIvory ? "#EFE6D5" : "rgba(124,58,237,0.16)",
                        color: isIvory ? "#7E5B1C" : "#F3DFB2",
                      }}
                    >
                      <Crown className="w-3.5 h-3.5" style={{ color: gold }} />
                      <span>{isAr ? "ليلة الاحتفال الملكية" : "ROYAL CELEBRATION NIGHT"}</span>
                    </div>

                    <h1 className="text-[26px] font-extrabold font-amiri leading-snug">
                      {isAr ? headlineAr : headlineEn}
                    </h1>
                    <p className={`text-xs font-medium ${mutedText}`}>
                      {isAr ? hostsAr : hostsEn}
                    </p>

                    <div
                      className={`relative mx-auto w-full overflow-hidden border shadow-[0_20px_50px_rgba(0,0,0,0.55)] mt-2 bg-[#0B090C] transition-all duration-300 ${
                        isPlayingFilm && heroVideoUrl
                          ? "max-w-[292px] aspect-[9/16] rounded-[24px]"
                          : "max-w-[336px] aspect-[3/4] rounded-t-[130px] rounded-b-[22px]"
                      }`}
                      style={{ borderColor: `${gold}88` }}
                    >
                      {isPlayingFilm && heroVideoUrl ? (
                        <video
                          key={filmReplayKey}
                          data-testid="gala-hero-video"
                          src={heroVideoUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={isAr ? "فيلم ليلة الاحتفال الملكية" : "Royal Celebration Film"}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={GALA_ASSETS.grandHall}
                            alt={isAr ? "القاعة الرئيسية والثريات الكريستالية" : "Grand Crystal Ballroom"}
                            style={{ transform: `translate3d(0, ${heroParallax}px, 0) scale(1.12)` }}
                            className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#0B090C] via-[#0B090C]/68 to-transparent" />
                          <div
                            className="pointer-events-none absolute inset-2.5 rounded-t-[122px] rounded-b-[16px] border"
                            style={{ borderColor: `${gold}44` }}
                          />
                          <div className="absolute bottom-3.5 inset-x-4 text-center space-y-1">
                            <CrystalChandelierRule gold={gold} />
                            <p className="text-[11.5px] font-bold text-[#F3DFB2] drop-shadow">
                              {isAr ? dateStrAr : dateStrEn} · {isAr ? timeStrAr : timeStrEn}
                            </p>
                            <p className="text-[10px] text-[#F7F1E5] truncate max-w-[265px] mx-auto">
                              {isAr ? venueAr : venueEn}
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {isPlayingFilm && heroVideoUrl && (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsPlayingFilm(false)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border cursor-pointer ${insetBg} ${goldText}`}
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>{isAr ? "تجاوز الفيلم والعودة للقاعة" : "Skip Film"}</span>
                        </button>
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={scrollToRsvp}
                        className="px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#0B090C] shadow-lg transition hover:brightness-110 cursor-pointer"
                        style={{
                          background: `linear-gradient(135deg, #F7E8C3 0%, ${gold} 100%)`,
                        }}
                      >
                        <span>{isAr ? "تأكيد الحضور" : "Confirm RSVP"}</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      {heroVideoUrl && !isPlayingFilm && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlayingFilm(true);
                            setFilmReplayKey((k) => k + 1);
                          }}
                          className="px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer"
                          style={{
                            borderColor: `${gold}77`,
                            color: isIvory ? "#7E5B1C" : "#F3DFB2",
                            backgroundColor: isIvory ? "#EFE6D5" : "rgba(223,192,130,0.12)",
                          }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? "تشغيل فيلم الأمسية" : "Play Film"}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={toggleAmbientMusic}
                        className={`px-3.5 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer ${insetBg} ${goldText}`}
                      >
                        <Music className="w-3.5 h-3.5" />
                        <span>{musicOn ? (isAr ? "إيقاف الموسيقى" : "Stop Audio") : isAr ? "موسيقى الأمسية" : "Play Audio"}</span>
                      </button>
                    </div>
                  </div>
                </GalaReveal>

                {/* --- ROYAL WELCOME & ENTRANCE SNAPSHOT --- */}
                <GalaReveal delayMs={40}>
                  <div className={`relative rounded-2xl border p-5 text-center space-y-3 overflow-hidden ${cardBg}`}>
                    <VelvetGalaCorners gold={gold} />
                    <p className={`text-sm font-bold font-amiri ${goldText}`}>
                      {isAr ? "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" : "In the Name of Joy & Celebration"}
                    </p>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>
                      {isAr ? poemAr : poemEn}
                    </p>
                    <CrystalChandelierRule gold={gold} />
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(0)}
                      className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#DFC082]/40 cursor-pointer block bg-[#0B090C]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={GALA_ASSETS.palaceEntrance}
                        alt={isAr ? "المدخل الملكي" : "Royal Palace Entrance"}
                        className="w-full h-full object-cover object-[50%_58%] transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B090C]/85 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 inset-x-3 text-[11px] font-bold text-[#F7F1E5]">
                        {isAr ? "الاستقبال عند المدخل الملكي" : "Welcome at the Royal Entrance"}
                      </span>
                    </button>
                  </div>
                </GalaReveal>

                {/* --- LIVE COUNTDOWN & CALENDAR --- */}
                <GalaReveal delayMs={60}>
                  <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                    <div className={`flex items-center justify-center gap-1.5 text-[11px] font-bold ${goldText}`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{isAr ? "العد التنازلي لليلة الاحتفال" : "Countdown to Celebration"}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2" dir="ltr">
                      {[
                        { v: countdown.days, lAr: "يوم", lEn: "Days" },
                        { v: countdown.hours, lAr: "ساعة", lEn: "Hrs" },
                        { v: countdown.minutes, lAr: "دقيقة", lEn: "Min" },
                        { v: countdown.seconds, lAr: "ثانية", lEn: "Sec" },
                      ].map((item) => (
                        <div key={item.lEn} className={`rounded-xl py-2.5 px-1 border ${insetBg}`}>
                          <div className="text-lg font-extrabold font-mono leading-none tabular-nums" style={{ color: gold }}>
                            {String(item.v).padStart(2, "0")}
                          </div>
                          <div className={`text-[9.5px] font-semibold mt-1 ${mutedText}`}>
                            {isAr ? item.lAr : item.lEn}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-1 flex justify-center">
                      <AddToCalendar
                        title={isAr ? headlineAr : headlineEn}
                        description={isAr ? poemAr : poemEn}
                        location={isAr ? `${venueAr} — ${cityAr}` : `${venueEn} — ${cityEn}`}
                        startDateTime={eventDate}
                        primaryColor={gold}
                      />
                    </div>
                  </div>
                </GalaReveal>

                {/* --- CELEBRATION SECTION: ROYAL CAKE & TIMELINE --- */}
                <GalaReveal delayMs={70}>
                  <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(2)}
                      className="group relative w-full h-[240px] overflow-hidden block cursor-pointer bg-[#0B090C]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={GALA_ASSETS.royalCake}
                        alt={isAr ? "كعكة الاحتفال الملكية" : "Royal Celebration Cake"}
                        style={{ transform: `translate3d(0, ${cakeParallax}px, 0) scale(1.16)` }}
                        className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B090C]/92 via-[#0B090C]/20 to-transparent" />
                      <div className="absolute bottom-3.5 inset-x-4 text-center space-y-0.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E8CE94]">
                          <Wine className="w-3.5 h-3.5" />
                          <span>{isAr ? "فقرات الأمسية الملكية" : "EVENING PROGRAM"}</span>
                        </span>
                        <h3 className="text-base font-extrabold font-amiri text-white">
                          {isAr ? "برنامج الاحتفال والضيافة" : "Celebration Timeline"}
                        </h3>
                      </div>
                    </button>

                    <div className="p-4 space-y-2.5">
                      {eveningTimeline.map((row, idx) => (
                        <div key={idx} className={`flex items-start gap-3 p-2.5 rounded-xl border ${insetBg}`}>
                          <span
                            className="px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0"
                            style={{
                              backgroundColor: isIvory ? "#EFE6D5" : "rgba(223,192,130,0.16)",
                              color: isIvory ? "#7E5B1C" : "#F3DFB2",
                            }}
                          >
                            {row.time}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-snug">{row.title}</div>
                            <div className={`text-[10px] mt-0.5 leading-relaxed ${mutedText}`}>{row.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </GalaReveal>

                {/* --- GOLDEN DETAILS & DRESS CODE PALETTE --- */}
                <GalaReveal delayMs={85}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                    <div className="text-center space-y-1">
                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${goldText}`}>
                        <Gift className="w-3.5 h-3.5" />
                        <span>{isAr ? "التفاصيل الذهبية وقواعد الأناقة" : "GOLDEN DETAILS & ATTIRE"}</span>
                      </div>
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "لوحة ألوان الأمسية الملكية" : "Royal Gala Color Palette"}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxIdx(3)}
                      className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#DFC082]/40 cursor-pointer block bg-[#0B090C]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={GALA_ASSETS.goldDetails}
                        alt={isAr ? "تفاصيل الطاولات والهدايا الذهبية" : "Golden Table Details"}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B090C]/80 via-transparent to-transparent" />
                      <div className="absolute bottom-2.5 inset-x-3 text-center text-[10.5px] font-bold text-[#F7F1E5]">
                        {isAr ? "الزي المقترح: إطلالة رسمية فاخرة" : "Dress Code: Black Tie & Royal Elegance"}
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      {GALA_SWATCHES.map((sw) => (
                        <div key={sw.hex} className="flex flex-col items-center gap-1">
                          <span
                            className="w-7 h-7 rounded-full border border-white/30 shadow-inner"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <span className={`text-[8.5px] font-semibold ${mutedText}`}>
                            {isAr ? sw.nameAr : sw.nameEn}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </GalaReveal>

                {/* --- GALA 5-PHOTO GALLERY (PORTAL LIGHTBOX) --- */}
                <GalaReveal delayMs={100}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="gala-photo-gallery">
                    <div className="text-center space-y-1">
                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${goldText}`}>
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isAr ? "ألبوم ليلة الاحتفال" : "CELEBRATION GALLERY"}</span>
                      </div>
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "لمحات من أجواء القاعة" : "Inside the Gala"}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {GALA_GALLERY.slice(0, 4).map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIdx(idx)}
                          data-testid={`gala-gallery-item-${idx}`}
                          className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#DFC082]/40 cursor-pointer bg-[#0B090C]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={isAr ? photo.captionAr : photo.captionEn}
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Maximize2 className="w-3 h-3 text-[#F3DFB2]" />
                          </div>
                          <p className="absolute bottom-2 inset-x-2 text-center text-[9.5px] font-bold text-[#F7F1E5] line-clamp-1">
                            {isAr ? photo.captionAr : photo.captionEn}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </GalaReveal>

                {/* --- VENUE & MAP --- */}
                <GalaReveal delayMs={110}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    locale={locale}
                    variant={isIvory ? "ivory" : "dark"}
                    accentColor={gold}
                  />
                </GalaReveal>

                {/* --- RSVP & CRYSTAL VIP PASS --- */}
                <GalaReveal delayMs={120}>
                  <div
                    id="royal-gala-rsvp-section"
                    data-testid="gala-rsvp-section"
                    className={`relative rounded-2xl border p-4 space-y-3 overflow-hidden ${cardBg}`}
                  >
                    <VelvetGalaCorners gold={gold} />
                    <div className="text-center space-y-1">
                      <h3 className={`text-sm font-extrabold ${goldText}`}>
                        {isAr ? "تأكيد الحضور وإصدار البطاقة الملكية" : "RSVP & Royal Gala Pass"}
                      </h3>
                      <p className={`text-[10.5px] ${mutedText}`}>
                        {isAr
                          ? "يسعدنا تأكيد حضوركم لتجهيز مقاعدكم بكل عناية"
                          : "Please confirm attendance to reserve your seats"}
                      </p>
                    </div>

                    {attendance ? (
                      <div
                        data-testid="gala-rsvp-pass"
                        className={`rounded-xl border p-4 text-center space-y-3 ${insetBg}`}
                      >
                        <CheckCircle2
                          className="w-8 h-8 mx-auto"
                          style={{ color: attendance === "CONFIRMED" ? gold : purple }}
                        />
                        <div className="space-y-0.5">
                          <div className="text-sm font-extrabold">
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? "تم تأكيد حضوركم بكل سرور"
                                : "Attendance Confirmed"
                              : isAr
                              ? "نشكركم على الرد ونقدّر اعتذاركم"
                              : "Response Recorded"}
                          </div>
                          <div className={`text-[11px] ${mutedText}`}>
                            {guestName.trim() || (isAr ? "ضيفنا الكريم" : "Honored Guest")}
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? ` · ${guestCount} ${guestCount === 1 ? "ضيف" : "ضيوف"}`
                                : ` · ${guestCount} ${guestCount === 1 ? "guest" : "guests"}`
                              : ""}
                          </div>
                        </div>
                        {attendance === "CONFIRMED" && (
                          <div className="inline-flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border border-[#DFC082]/45 bg-[#0B090C]">
                            <QrCode className="w-12 h-12 text-[#EAD098]" />
                            <span className="text-[10px] font-mono font-bold text-[#F7F1E5]" dir="ltr">
                              INV-ROYAL-2027
                            </span>
                          </div>
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={() => setAttendance(null)}
                            className={`text-[11px] font-bold underline cursor-pointer ${mutedText}`}
                          >
                            {isAr ? "تعديل الرد" : "Edit response"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder={isAr ? "الاسم الكريم" : "Your Full Name"}
                          className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#DFC082]/50 ${insetBg}`}
                        />
                        <div className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${insetBg}`}>
                          <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                            <Users className="w-3.5 h-3.5" />
                            <span>{isAr ? "عدد الحضور" : "Party Size"}</span>
                          </span>
                          <select
                            value={guestCount}
                            onChange={(e) => setGuestCount(Number(e.target.value))}
                            aria-label={isAr ? "عدد الحضور" : "Guest count"}
                            className="bg-transparent font-bold focus:outline-none cursor-pointer"
                          >
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                              <option key={n} value={n} className="bg-[#14101A] text-white">
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="gala-rsvp-confirm-btn"
                            onClick={() => {
                              setAttendance("CONFIRMED");
                              onRsvpConfirm?.();
                            }}
                            className="py-2.5 px-3 rounded-xl text-xs font-extrabold text-[#0B090C] shadow-md hover:brightness-110 transition cursor-pointer"
                            style={{
                              background: `linear-gradient(135deg, #F7E8C3 0%, ${gold} 100%)`,
                            }}
                          >
                            {isAr ? "سأحضر بكل سرور" : "Accept"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAttendance("DECLINED")}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border hover:border-[#9F67FF]/60 transition cursor-pointer ${insetBg}`}
                          >
                            {isAr ? "أعتذر عن الحضور" : "Decline"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </GalaReveal>

                {/* --- CLOSING ATMOSPHERE: GUESTS BALLROOM --- */}
                <GalaReveal delayMs={130}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(4)}
                    className="group relative w-full h-[220px] rounded-2xl overflow-hidden border border-[#DFC082]/45 block cursor-pointer bg-[#0B090C]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={GALA_ASSETS.ballroomGuests}
                      alt={isAr ? "أجواء القاعة والضيوف" : "Celebrating Ballroom Guests"}
                      style={{ transform: `translate3d(0, ${closingParallax}px, 0) scale(1.16)` }}
                      className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B090C]/95 via-[#0B090C]/35 to-transparent" />
                    <div className="absolute bottom-4 inset-x-4 text-center space-y-1">
                      <CrystalChandelierRule gold={gold} />
                      <h3 className="text-base font-extrabold font-amiri text-white">
                        {isAr ? "بانتظار تشريفكم تكتمل الليلة" : "We Look Forward to Celebrating With You"}
                      </h3>
                      <p className="text-[10.5px] text-[#E6DDCD]">
                        {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                      </p>
                    </div>
                  </button>
                </GalaReveal>

                {/* --- SHARE BAR --- */}
                <GalaReveal delayMs={140}>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className={`px-4 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${cardBg}`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" style={{ color: gold }} />}
                      <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Link Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                    </button>
                    <a
                      href={shareWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#0B090C] transition hover:brightness-110"
                      style={{
                        background: `linear-gradient(135deg, #F7E8C3 0%, ${gold} 100%)`,
                      }}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "مشاركة عبر واتساب" : "Share on WhatsApp"}</span>
                    </a>
                  </div>
                </GalaReveal>

                <div className={`text-center text-[10px] pt-2 pb-1 ${mutedText}`}>
                  {isAr ? "مصممة حصرياً عبر منصة إنفايليكس · INVAILIX" : "Crafted exclusively on INVAILIX"}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Viewport Portal Lightbox */}
      {mounted &&
        activeLightbox &&
        lightboxIdx !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
            className="fixed inset-0 z-[120] bg-[#09070B]/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-[#DFC082]/45 bg-[#130F17] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              dir={isAr ? "rtl" : "ltr"}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 left-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:border-[#DFC082] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-[3/4] max-h-[72vh] w-full bg-[#0B090C]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + GALA_GALLERY.length) % GALA_GALLERY.length)}
                  aria-label={isAr ? "السابق" : "Previous"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 border border-[#DFC082]/40 text-white flex items-center justify-center hover:border-[#DFC082] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % GALA_GALLERY.length)}
                  aria-label={isAr ? "التالي" : "Next"}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 border border-[#DFC082]/40 text-white flex items-center justify-center hover:border-[#DFC082] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 text-center space-y-1 border-t border-[#DFC082]/25">
                <p className="text-sm font-extrabold text-white">
                  {isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                </p>
                <p className="text-xs text-[#C8BFD0]">
                  {isAr ? activeLightbox.subAr : activeLightbox.subEn}
                </p>
                <p className="text-[10px] font-mono text-[#EAD098] pt-1" dir="ltr">
                  {lightboxIdx + 1} / {GALA_GALLERY.length}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
