"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  RotateCcw,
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
  Gift,
  Heart,
  Crown,
  Play,
  Square,
  Cake,
  Map as MapIcon,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface RoyalBabyOasisShowcaseProps {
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
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

type BabyThemeTone = "boy" | "girl" | "neutral";

interface OasisPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const OASIS_ASSETS = {
  canopy: "/images/templates/royal-baby-oasis/oasis-canopy.webp",
  nursery: "/images/templates/royal-baby-oasis/oasis-nursery.webp",
  cake: "/images/templates/royal-baby-oasis/oasis-cake.webp",
  hall: "/images/templates/royal-baby-oasis/oasis-hall.webp",
} as const;

const OASIS_GALLERY: OasisPhoto[] = [
  {
    id: "oasis-canopy",
    src: OASIS_ASSETS.canopy,
    captionAr: "مهد التاج الذهبي الملكي",
    captionEn: "Royal Golden Crown Canopy",
    subAr: "سرير كلاسيكي مزين بالتول العاجي والأزهار السماوية والهلال الذهبي",
    subEn: "Classic canopy crib framed by ivory tulle, blue florals, and crescent mobile",
  },
  {
    id: "oasis-nursery",
    src: OASIS_ASSETS.nursery,
    captionAr: "واحة الغيوم والهلال المضيء",
    captionEn: "Cloud & Crescent Nursery",
    subAr: "غرفة استقبال دافئة بالغيوم المعلقة وأضواء النجوم وكرسي الهزاز",
    subEn: "Warm sunlit nursery glowing with suspended clouds, stars, and moon light",
  },
  {
    id: "oasis-cake",
    src: OASIS_ASSETS.cake,
    captionAr: "مائدة الكعكة والضيافة اللؤلؤية",
    captionEn: "Moon & Stars Cake Table",
    subAr: "كعكة من طبقتين بالهلال الذهبي مع الماكرون والهدايا وأزهار الساج",
    subEn: "Two-tier crescent cake with macarons, keepsake booties, and sage ribbons",
  },
  {
    id: "oasis-hall",
    src: OASIS_ASSETS.hall,
    captionAr: "القاعة الملكية الكبرى للاستقبال",
    captionEn: "Grand Royal Reception Hall",
    subAr: "إطلالة بانورامية للبالونات السماوية والعاجية والساج تحت الثريات",
    subEn: "Grand hall draped in ivory, sky blue, sage, and champagne gold balloons",
  },
];

const TONE_PRESETS: Record<
  BabyThemeTone,
  {
    labelAr: string;
    labelEn: string;
    badgeAr: string;
    badgeEn: string;
    accent: string;
    secondary: string;
    softBg: string;
    border: string;
  }
> = {
  boy: {
    labelAr: "أمير (سماوي)",
    labelEn: "Boy (Sky)",
    badgeAr: "بشارة مولود ملكي",
    badgeEn: "Royal Baby Boy",
    accent: "#7CA9CC",
    secondary: "#98B09A",
    softBg: "#EFF6FC",
    border: "rgba(124, 169, 204, 0.45)",
  },
  girl: {
    labelAr: "أميرة (وردي لؤلؤي)",
    labelEn: "Girl (Pearl Blush)",
    accent: "#D99AA9",
    secondary: "#C9A461",
    badgeAr: "بشارة مولودة ملكية",
    badgeEn: "Royal Baby Girl",
    softBg: "#FDF2F5",
    border: "rgba(217, 154, 169, 0.45)",
  },
  neutral: {
    labelAr: "ملكي محايد (ساج وذهبي)",
    labelEn: "Neutral (Sage & Gold)",
    badgeAr: "بشارة قدوم مولودنا",
    badgeEn: "Welcome Little One",
    accent: "#98B09A",
    secondary: "#C9A461",
    softBg: "#F2F6F2",
    border: "rgba(152, 176, 154, 0.5)",
  },
};

/** Delicate champagne-gold crescent & floral rule (zero Unicode emojis). */
function RoyalCrescentRule({ color = "#C9A461" }: { color?: string }) {
  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className="w-full max-w-[215px] h-6 mx-auto">
      <path d="M12 12H92M148 12H228" stroke={color} strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" />
      <path
        d="M123 6.2a6 6 0 1 0 0 11.6 4.8 4.8 0 0 1 0-11.6Z"
        fill={color}
        fillOpacity="0.92"
      />
      <circle cx="101" cy="12" r="2" fill={color} fillOpacity="0.65" />
      <circle cx="139" cy="12" r="2" fill={color} fillOpacity="0.65" />
      <circle cx="129.5" cy="9" r="1.2" fill={color} />
    </svg>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function OasisReveal({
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
 * Luxury newborn arrival invitation dedicated exclusively to `royal-baby-oasis`
 * (واحة المولود الملكية). Supports Boy, Girl, and Neutral tone presets, HD 9:16
 * video opener with skip toggle, customizable text & photo, RSVP, map & calendar.
 */
export function RoyalBabyOasisShowcase({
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
  dateStrAr = "14 مايو 2027",
  dateStrEn = "May 14, 2027",
  timeStrAr = "04:00 عصراً",
  timeStrEn = "04:00 PM",
  accentColor,
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_royal_baby_oasis.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: RoyalBabyOasisShowcaseProps) {
  const isAr = locale === "ar";
  const [tone, setTone] = useState<BabyThemeTone>("boy");
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [wishText, setWishText] = useState("");
  const [attending, setAttending] = useState<"yes" | "maybe" | "no">("yes");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isTablet = viewportMode === "tablet";
  const toneMeta = TONE_PRESETS[tone];
  const goldAccent = accentColor || "#C9A461";
  const hasVideo = Boolean(heroVideoUrl);
  const activeLightboxPhoto = lightboxIdx !== null ? OASIS_GALLERY[lightboxIdx] : undefined;

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const compute = () => {
      const target = new Date(eventDate).getTime();
      if (Number.isNaN(target)) return;
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    compute();
    const timer = setInterval(compute, 1000);
    return () => clearInterval(timer);
  }, [eventDate]);

  useEffect(() => {
    if (!isOpened || reducedMotion) return;
    let raf = 0;
    const handleScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setScrollOffset(Math.max(0, Math.min(260, -rect.top)));
        }
        raf = 0;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isOpened, reducedMotion]);

  const handleOpenInvitation = useCallback(() => {
    if (isOpening || isOpened) return;
    setIsOpening(true);
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 380);
  }, [isOpened, isOpening]);

  const handleReplay = useCallback(() => {
    setIsPlayingFilm(false);
    setIsOpened(false);
    setIsOpening(false);
    setScrollOffset(0);
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleToggleFilm = useCallback(() => {
    if (!hasVideo) return;
    setIsPlayingFilm((prev) => {
      const next = !prev;
      if (next) setFilmReplayKey((k) => k + 1);
      return next;
    });
  }, [hasVideo]);

  const handleCloseLightbox = useCallback(() => setLightboxIdx(null), []);
  const handlePrevLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i - 1 + OASIS_GALLERY.length) % OASIS_GALLERY.length));
  }, []);
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i + 1) % OASIS_GALLERY.length));
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCloseLightbox();
      if (e.key === "ArrowLeft") isAr ? handleNextLightbox() : handlePrevLightbox();
      if (e.key === "ArrowRight") isAr ? handlePrevLightbox() : handleNextLightbox();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, isAr, handleCloseLightbox, handlePrevLightbox, handleNextLightbox]);

  const handleCopyShare = useCallback(async () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/royal-baby-oasis";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const handleWhatsAppShare = useCallback(() => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/royal-baby-oasis";
    const text = isAr
      ? `يسعدنا دعوتكم لحفل استقبال ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `You are joyfully invited to welcome ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }, [isAr, headlineAr, headlineEn, dateStrAr, dateStrEn, venueAr, venueEn]);

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  return (
    <div
      ref={containerRef}
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "inherit" }}
      data-testid="royal-baby-oasis-showcase"
      className={`relative w-full mx-auto overflow-hidden rounded-[2rem] border bg-[#FBF7F0] text-[#352C24] shadow-2xl shadow-[#C9A461]/20 transition-colors duration-500 ${
        isTablet ? "max-w-[740px]" : "max-w-[440px]"
      } border-[#C9A461]/35`}
    >
      {/* Top floating bar */}
      <div className="absolute top-3 inset-x-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {isOpened && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold bg-[#FFFDF9]/90 border border-[#C9A461]/45 text-[#6E5327] backdrop-blur-md hover:bg-white transition-colors"
              aria-label={isAr ? "إعادة الافتتاحية" : "Replay opening"}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-bold bg-[#FFFDF9]/90 border border-[#C9A461]/45 text-[#5A4420] backdrop-blur-md hover:bg-white transition-colors"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* STAGE 1: ROYAL CANOPY ENTRANCE */}
      {!isOpened ? (
        <div
          className={`relative w-full min-h-[660px] flex flex-col justify-end overflow-hidden transition-all duration-500 ${
            isOpening ? "opacity-0 scale-[1.03]" : "opacity-100 scale-100"
          }`}
        >
          <img
            src={customPhotoUrl || OASIS_ASSETS.canopy}
            alt={isAr ? "مهد التاج الذهبي الملكي" : "Royal Golden Crown Canopy"}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FBF7F0] via-[#FBF7F0]/45 to-[#352C24]/20" />

          <div className="relative z-10 p-6 sm:p-8 text-center space-y-4">
            <div
              style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-[11px] font-bold tracking-wide text-[#4E3E2A] backdrop-blur-sm"
            >
              <Crown className="w-3.5 h-3.5" style={{ color: goldAccent }} />
              <span>{isAr ? `INVAILIX • ${toneMeta.badgeAr}` : `INVAILIX • ${toneMeta.badgeEn}`}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight text-[#2F251D]">
              {isAr ? headlineAr : headlineEn}
            </h1>

            <p className="text-xs sm:text-sm max-w-[320px] mx-auto leading-relaxed font-medium text-[#665646]">
              {isAr ? `${dateStrAr} • ${venueAr}` : `${dateStrEn} • ${venueEn}`}
            </p>

            {/* Gender / Tone Switcher right on the cover */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {(["boy", "girl", "neutral"] as BabyThemeTone[]).map((key) => {
                const active = tone === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTone(key)}
                    style={active ? { backgroundColor: TONE_PRESETS[key].accent, borderColor: TONE_PRESETS[key].accent } : undefined}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold border transition-all ${
                      active
                        ? "text-white shadow-sm"
                        : "bg-[#FFFDF9]/85 border-[#C9A461]/35 text-[#5D4C3A] hover:bg-white"
                    }`}
                  >
                    {isAr ? TONE_PRESETS[key].labelAr : TONE_PRESETS[key].labelEn}
                  </button>
                );
              })}
            </div>

            <RoyalCrescentRule color={goldAccent} />

            <div className="pt-1 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleOpenInvitation}
                style={{
                  background: `linear-gradient(135deg, ${goldAccent} 0%, ${toneMeta.accent} 100%)`,
                }}
                className="w-full max-w-[270px] rounded-full px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-[#C9A461]/35 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? "افتح بشارة المولود" : "Open Royal Announcement"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* STAGE 2: FULL INVITATION SUITE */
        <div className="space-y-0">
          {/* 1. HERO — Arched Royal Oasis Frame + HD 9:16 Video Opener */}
          <section className="px-5 pt-14 pb-4 text-center space-y-4">
            <div className="space-y-2.5">
              <div
                style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold text-[#4E3E2A]"
              >
                <Heart className="w-3 h-3" style={{ color: toneMeta.accent }} />
                <span>{isAr ? titleAr : titleEn}</span>
              </div>
              <h2 className="text-3xl font-black leading-tight tracking-tight text-[#2F251D]">
                {isAr ? headlineAr : headlineEn}
              </h2>
              <p className="text-xs sm:text-sm font-medium max-w-[340px] mx-auto leading-relaxed text-[#5F5041]">
                {isAr ? poemAr : poemEn}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
                {(["boy", "girl", "neutral"] as BabyThemeTone[]).map((key) => {
                  const active = tone === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTone(key)}
                      style={active ? { backgroundColor: TONE_PRESETS[key].accent, borderColor: TONE_PRESETS[key].accent } : undefined}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold border transition-all ${
                        active ? "text-white" : "bg-[#FFFDF9] border-[#C9A461]/35 text-[#5D4C3A]"
                      }`}
                    >
                      {isAr ? TONE_PRESETS[key].labelAr : TONE_PRESETS[key].labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[340px] p-1.5 rounded-t-[999px] rounded-b-[2rem] border border-[#C9A461]/45 bg-[#FFFDF9] shadow-lg shadow-[#C9A461]/15">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.65rem] bg-[#2F251D]">
                {isPlayingFilm && hasVideo ? (
                  <video
                    key={filmReplayKey}
                    src={heroVideoUrl || undefined}
                    poster={OASIS_ASSETS.nursery}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setIsPlayingFilm(false)}
                    className="absolute inset-0 w-full h-full object-cover bg-black z-20"
                  />
                ) : (
                  <img
                    src={customPhotoUrl || OASIS_ASSETS.nursery}
                    alt={isAr ? "واحة الغيوم والهلال المضيء" : "Cloud & Crescent Nursery"}
                    style={{
                      transform: reducedMotion ? undefined : `translateY(${Math.min(18, scrollOffset * 0.1)}px) scale(1.04)`,
                    }}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-150 will-change-transform"
                  />
                )}
                {hasVideo && (
                  <button
                    type="button"
                    onClick={handleToggleFilm}
                    className="absolute bottom-3 inset-x-0 mx-auto w-fit z-30 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-[#2F251D]/75 text-white border border-white/30 backdrop-blur-md hover:bg-[#2F251D] transition-colors shadow-md"
                  >
                    {isPlayingFilm ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {isPlayingFilm
                        ? isAr ? "تخطي الفيديو" : "Skip Video"
                        : isAr ? "تشغيل فيلم الافتتاح" : "Play Opening Film"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-0.5 flex justify-center">
              <ChevronDown className="w-5 h-5 text-[#8A755E] animate-bounce motion-reduce:animate-none" />
            </div>
          </section>

          {/* 2. COUNTDOWN & EVENT META */}
          <OasisReveal className="px-5 py-6">
            <div className="rounded-3xl border border-[#C9A461]/30 bg-[#FFFDF9] p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#8E7657]">
                  {isAr ? "موعد استقبال المولود" : "Reception Countdown"}
                </p>
                <p className="text-sm font-extrabold text-[#2F251D]">{isAr ? hostsAr : hostsEn}</p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { value: timeLeft.days, labelAr: "يوم", labelEn: "Days" },
                  { value: timeLeft.hours, labelAr: "ساعة", labelEn: "Hours" },
                  { value: timeLeft.minutes, labelAr: "دقيقة", labelEn: "Min" },
                  { value: timeLeft.seconds, labelAr: "ثانية", labelEn: "Sec" },
                ].map((item) => (
                  <div
                    key={item.labelEn}
                    style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
                    className="rounded-2xl py-2.5 px-1 border"
                  >
                    <div className="text-xl font-black tabular-nums leading-none text-[#2F251D]">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-semibold mt-1 text-[#6B5A48]">
                      {isAr ? item.labelAr : item.labelEn}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                <div className="rounded-2xl p-3 border border-[#C9A461]/25 bg-[#FBF7F0] flex items-start gap-2">
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5" style={{ color: toneMeta.accent }} />
                  <div>
                    <div className="text-[10px] font-semibold text-[#8A755E]">{isAr ? "التاريخ" : "Date"}</div>
                    <div className="font-bold mt-0.5">{isAr ? dateStrAr : dateStrEn}</div>
                  </div>
                </div>
                <div className="rounded-2xl p-3 border border-[#C9A461]/25 bg-[#FBF7F0] flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: goldAccent }} />
                  <div>
                    <div className="text-[10px] font-semibold text-[#8A755E]">{isAr ? "الوقت" : "Time"}</div>
                    <div className="font-bold mt-0.5">{isAr ? timeStrAr : timeStrEn}</div>
                  </div>
                </div>
              </div>

              <AddToCalendar
                title={isAr ? headlineAr : headlineEn}
                description={isAr ? poemAr : poemEn}
                location={`${isAr ? venueAr : venueEn} — ${isAr ? cityAr : cityEn}`}
                startDateTime={eventDate}
                primaryColor={goldAccent}
              />
            </div>
          </OasisReveal>

          {/* 3. CAKE & HOSPITALITY */}
          <OasisReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div
                style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold text-[#4E3E2A]"
              >
                <Cake className="w-3.5 h-3.5" style={{ color: goldAccent }} />
                <span>{isAr ? "ركن الضيافة والكعكة" : "Hospitality & Cake"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F251D]">
                {isAr ? "لحظات الفرح والتوزيعات" : "Celebration & Keepsakes"}
              </h3>
            </div>

            <div className="rounded-3xl overflow-hidden border border-[#C9A461]/30 bg-[#FFFDF9] shadow-sm">
              <button
                type="button"
                onClick={() => setLightboxIdx(2)}
                className="relative block w-full aspect-[4/5] max-h-[380px] overflow-hidden group text-start"
              >
                <img
                  src={OASIS_ASSETS.cake}
                  alt={isAr ? "مائدة الكعكة والضيافة" : "Moon & Stars Cake Table"}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/20 to-transparent text-white flex items-end justify-between">
                  <div>
                    <div className="text-sm font-black">{isAr ? "كعكة الهلال والنجوم" : "Moon & Stars Cake"}</div>
                    <div className="text-[11px] text-white/85">{isAr ? "اضغط للتكبير" : "Tap to enlarge"}</div>
                  </div>
                  <Maximize2 className="w-4 h-4 text-white/90" />
                </div>
              </button>

              <div className="p-4 grid grid-cols-2 gap-2.5 text-center text-xs">
                {[
                  { labelAr: "الاستقبال والترحيب", labelEn: "Welcome", valAr: "04:00 م", valEn: "04:00 PM" },
                  { labelAr: "توزيعات المولود", labelEn: "Keepsakes", valAr: "05:30 م", valEn: "05:30 PM" },
                ].map((slot) => (
                  <div key={slot.labelEn} className="rounded-2xl p-3 bg-[#FBF7F0] border border-[#C9A461]/25">
                    <div className="text-[10px] font-semibold text-[#8A755E]">{isAr ? slot.labelAr : slot.labelEn}</div>
                    <div className="font-black mt-0.5 tabular-nums">{isAr ? slot.valAr : slot.valEn}</div>
                  </div>
                ))}
              </div>
            </div>
          </OasisReveal>

          {/* 4. GALLERY */}
          <OasisReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div
                style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold text-[#4E3E2A]"
              >
                <Camera className="w-3.5 h-3.5" style={{ color: toneMeta.accent }} />
                <span>{isAr ? "معرض الواحة الملكية" : "Royal Oasis Gallery"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F251D]">{isAr ? "تفاصيل الاستقبال" : "Reception Scenes"}</h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {OASIS_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A461]/30 group text-start"
                >
                  <img
                    src={photo.src}
                    alt={isAr ? photo.captionAr : photo.captionEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/75 to-transparent">
                    <span className="block text-[10px] font-bold text-white line-clamp-1">
                      {isAr ? photo.captionAr : photo.captionEn}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </OasisReveal>

          {/* 5. VENUE MAP */}
          <OasisReveal className="px-5 pb-6 space-y-3">
            <div className="text-center space-y-1">
              <div
                style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold text-[#4E3E2A]"
              >
                <MapIcon className="w-3.5 h-3.5" style={{ color: goldAccent }} />
                <span>{isAr ? "موقع الاستقبال" : "Venue & Directions"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F251D]">{isAr ? venueAr : venueEn}</h3>
              <p className="text-xs text-[#6B5A48]">{isAr ? cityAr : cityEn}</p>
            </div>
            <VenueRouteMapCard
              venueName={isAr ? venueAr : venueEn}
              cityName={isAr ? cityAr : cityEn}
              locale={isAr ? "ar" : "en"}
              variant="ivory"
              accentColor={goldAccent}
            />
          </OasisReveal>

          {/* 6. RSVP */}
          <OasisReveal className="px-5 pb-6">
            <div className="rounded-3xl border border-[#C9A461]/30 bg-[#FFFDF9] p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <div
                  style={{ backgroundColor: toneMeta.softBg, borderColor: toneMeta.border }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold text-[#4E3E2A]"
                >
                  <Gift className="w-3.5 h-3.5" style={{ color: goldAccent }} />
                  <span>{isAr ? "تأكيد الحضور" : "RSVP"}</span>
                </div>
                <h3 className="text-xl font-black text-[#2F251D]">
                  {isAr ? "يسعدنا تشريفكم" : "Confirm Your Attendance"}
                </h3>
              </div>

              {rsvpSubmitted ? (
                <div className="rounded-2xl border border-[#98B09A]/60 bg-[#F2F6F2] p-4 text-center space-y-3 text-[#2F4633]">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-[#4C7A52]" />
                  <div className="text-sm font-black">
                    {isAr ? "تم تأكيد حضورك في واحة المولود الملكية!" : "Your Royal Baby Oasis pass is confirmed!"}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-bold">
                    <QrCode className="w-4 h-4" />
                    <span className="tabular-nums">INV-OASIS-2027</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="text-[11px] underline font-semibold opacity-80"
                  >
                    {isAr ? "تعديل البيانات" : "Edit response"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitRsvp} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">{isAr ? "الاسم الكريم" : "Guest Name"}</label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "مثال: عائلة آل خالد" : "e.g., Khalid Family"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#C9A461]/35 bg-[#FBF7F0] text-[#352C24] outline-none focus:ring-2 focus:ring-[#C9A461]/40"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{isAr ? "عدد الضيوف" : "Guests"}</span>
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#C9A461]/35 bg-[#FBF7F0] text-[#352C24] outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold">{isAr ? "حالة الحضور" : "Status"}</label>
                      <select
                        value={attending}
                        onChange={(e) => setAttending(e.target.value as "yes" | "maybe" | "no")}
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#C9A461]/35 bg-[#FBF7F0] text-[#352C24] outline-none"
                      >
                        <option value="yes">{isAr ? "سأحضر بكل سرور" : "Joyfully attending"}</option>
                        <option value="maybe">{isAr ? "ربما" : "Maybe"}</option>
                        <option value="no">{isAr ? "أعتذر" : "Unable to attend"}</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">{isAr ? "تهنئة للمولود (اختياري)" : "Blessing note (optional)"}</label>
                    <input
                      type="text"
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      placeholder={isAr ? "بورك لكما في الموهوب!" : "Wishing endless joy and blessings!"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#C9A461]/35 bg-[#FBF7F0] text-[#352C24] outline-none focus:ring-2 focus:ring-[#C9A461]/40"
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      background: `linear-gradient(135deg, ${goldAccent} 0%, ${toneMeta.accent} 100%)`,
                    }}
                    className="w-full rounded-full py-3 text-xs font-black text-white shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    {isAr ? "تأكيد الحضور وإصدار البطاقة" : "Confirm RSVP & Issue Pass"}
                  </button>
                </form>
              )}
            </div>
          </OasisReveal>

          {/* 7. CLOSING GRAND HALL VISTA */}
          <section className="relative min-h-[420px] flex flex-col justify-end overflow-hidden">
            <img
              src={OASIS_ASSETS.hall}
              alt={isAr ? "القاعة الملكية الكبرى للاستقبال" : "Grand Royal Reception Hall"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2F251D] via-[#2F251D]/45 to-transparent" />
            <div className="relative z-10 p-6 text-center space-y-4 text-white">
              <RoyalCrescentRule color="#E8CFA0" />
              <h3 className="text-2xl font-black leading-tight">
                {isAr ? "بانتظاركم لمشاركتنا فرحتنا" : "We Cannot Wait to Celebrate With You"}
              </h3>
              <p className="text-xs text-white/85 max-w-[300px] mx-auto">
                {isAr ? `${hostsAr} • ${venueAr}` : `${hostsEn} • ${venueEn}`}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-[#98B09A] text-[#17281A] hover:brightness-105 transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة واتساب" : "WhatsApp"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-white/15 border border-white/30 text-white backdrop-blur-md hover:bg-white/25 transition-all"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#E8CFA0]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                </button>
              </div>
              <div className="pt-2 text-[10px] tracking-[0.2em] uppercase text-white/60 font-semibold">
                INVAILIX • ROYAL BABY OASIS
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Lightbox */}
      {mounted &&
        lightboxIdx !== null &&
        activeLightboxPhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={handleCloseLightbox}
          >
            <button
              type="button"
              onClick={handleCloseLightbox}
              className="absolute top-4 end-4 rounded-full p-2.5 bg-white/15 text-white hover:bg-white/25"
              aria-label={isAr ? "إغلاق" : "Close"}
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                isAr ? handleNextLightbox() : handlePrevLightbox();
              }}
              className="absolute start-4 rounded-full p-2.5 bg-white/15 text-white hover:bg-white/25"
              aria-label={isAr ? "السابق" : "Previous"}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                isAr ? handlePrevLightbox() : handleNextLightbox();
              }}
              className="absolute end-4 rounded-full p-2.5 bg-white/15 text-white hover:bg-white/25"
              aria-label={isAr ? "التالي" : "Next"}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="max-w-md w-full space-y-3 text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={activeLightboxPhoto.src}
                alt={isAr ? activeLightboxPhoto.captionAr : activeLightboxPhoto.captionEn}
                className="w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl mx-auto"
              />
              <div className="text-white space-y-1">
                <div className="text-sm font-black">
                  {isAr ? activeLightboxPhoto.captionAr : activeLightboxPhoto.captionEn}
                </div>
                <div className="text-xs text-white/75">
                  {isAr ? activeLightboxPhoto.subAr : activeLightboxPhoto.subEn}
                </div>
                <div className="text-[11px] text-white/50 tabular-nums">
                  {lightboxIdx + 1} / {OASIS_GALLERY.length}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
