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
  Heart,
  Crown,
  Play,
  Square,
  Gem,
  Map as MapIcon,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface PearlPalaceWeddingShowcaseProps {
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

interface PearlPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const PEARL_ASSETS = {
  exterior: "/images/templates/pearl-palace-wedding/pearl-exterior.webp",
  couple: "/images/templates/pearl-palace-wedding/pearl-couple.webp",
  closeup: "/images/templates/pearl-palace-wedding/pearl-closeup.webp",
  rings: "/images/templates/pearl-palace-wedding/pearl-rings.webp",
  ballroom: "/images/templates/pearl-palace-wedding/pearl-ballroom.webp",
} as const;

const PEARL_GALLERY: PearlPhoto[] = [
  {
    id: "pearl-exterior",
    src: PEARL_ASSETS.exterior,
    captionAr: "قصر اللؤلؤ والزمرد الملكي",
    captionEn: "Pearl & Emerald Palace Exterior",
    subAr: "سلالم رخامية عاجية بسجاد زمردي وأقواس من الورود البيضاء واللؤلؤ",
    subEn: "Ivory marble stairs with deep emerald runner and white floral garlands",
  },
  {
    id: "pearl-couple",
    src: PEARL_ASSETS.couple,
    captionAr: "العروسان في بهو الثريات",
    captionEn: "Couple Beneath Chandeliers",
    subAr: "إطلالة ملكية بين الستائر الزمردية الفاخرة والثريات الكريستالية",
    subEn: "Regal portrait framed by emerald velvet drapes and crystal chandeliers",
  },
  {
    id: "pearl-closeup",
    src: PEARL_ASSETS.closeup,
    captionAr: "لحظة حب واطمئنان",
    captionEn: "Intimate Bridal Portrait",
    subAr: "تفاصيل فستان اللؤلؤ المطرز ولمسة الزمرد الهادئة في عيون العروسين",
    subEn: "Beaded pearl gown details and warm candlelit gaze between the couple",
  },
  {
    id: "pearl-rings",
    src: PEARL_ASSETS.rings,
    captionAr: "الخواتم واللؤلؤ والختم الذهبي",
    captionEn: "Emerald Velvet Rings & Pearls",
    subAr: "صندوق خواتم مخملي زمردي مع عقد اللؤلؤ وساعة الجيب وختم الشمع الذهبي",
    subEn: "Emerald ring box, strand pearls, wax-sealed card, and white roses",
  },
  {
    id: "pearl-ballroom",
    src: PEARL_ASSETS.ballroom,
    captionAr: "قاعة الاحتفال الكبرى",
    captionEn: "Grand Emerald Pearl Ballroom",
    subAr: "مائدة ملكية بكراسي الزمرد الأخضر وباقات الورود البيضاء تحت الثريات",
    subEn: "Opulent banquet hall dressed in emerald velvet chairs and ivory roses",
  },
];

const PEARL_SWATCHES = [
  { hex: "#FAF6F0", nameAr: "عاجي لؤلؤي", nameEn: "Pearl Ivory" },
  { hex: "#C6A25E", nameAr: "ذهبي شامبانيا", nameEn: "Champagne Gold" },
  { hex: "#0F3D31", nameAr: "زمردي عميق", nameEn: "Deep Emerald" },
  { hex: "#EFE6D8", nameAr: "بيج دافئ", nameEn: "Warm Beige" },
  { hex: "#FFFDF9", nameAr: "أبيض لؤلؤي", nameEn: "Pearl White" },
] as const;

/** Delicate emerald & pearl champagne-gold divider (zero Unicode emojis). */
function EmeraldPearlRule({ color = "#C6A25E" }: { color?: string }) {
  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className="w-full max-w-[225px] h-6 mx-auto">
      <path d="M12 12H92M148 12H228" stroke={color} strokeOpacity="0.52" strokeWidth="1" strokeLinecap="round" />
      <path d="M104 12L112 7.5L120 12L112 16.5Z" fill="#0F3D31" fillOpacity="0.72" />
      <path d="M136 12L128 7.5L120 12L128 16.5Z" fill="#0F3D31" fillOpacity="0.72" />
      <circle cx="120" cy="12" r="3.6" fill="#FFFDF9" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function PearlReveal({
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
 * Luxury emerald & pearl palace wedding invitation dedicated exclusively to
 * `pearl-palace-wedding` (ليلة اللؤلؤ الملكية). Features the signature royal
 * arched dome video frame and 5 unique high-harmony WebP scenes.
 */
export function PearlPalaceWeddingShowcase({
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
  dateStrAr = "25 يونيو 2027",
  dateStrEn = "June 25, 2027",
  timeStrAr = "08:00 مساءً",
  timeStrEn = "08:00 PM",
  accentColor = "#C6A25E",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_pearl_palace_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: PearlPalaceWeddingShowcaseProps) {
  const isAr = locale === "ar";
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
  const goldAccent = accentColor || "#C6A25E";
  const hasVideo = Boolean(heroVideoUrl);
  const activeLightboxPhoto = lightboxIdx !== null ? PEARL_GALLERY[lightboxIdx] : undefined;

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
        if (rect) setScrollOffset(Math.max(0, Math.min(260, -rect.top)));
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
    setLightboxIdx((i) => (i === null ? null : (i - 1 + PEARL_GALLERY.length) % PEARL_GALLERY.length));
  }, []);
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i + 1) % PEARL_GALLERY.length));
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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/pearl-palace-wedding";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const handleWhatsAppShare = useCallback(() => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/pearl-palace-wedding";
    const text = isAr
      ? `يتشرف أهل العروسين بدعوتكم لحفل زفاف ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `You are cordially invited to the wedding of ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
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
      data-testid="pearl-palace-wedding-showcase"
      className={`relative w-full mx-auto overflow-hidden rounded-[2rem] border border-[#C6A25E]/40 bg-[#FAF6F0] text-[#172822] shadow-2xl shadow-[#0F3D31]/18 ${
        isTablet ? "max-w-[740px]" : "max-w-[440px]"
      }`}
    >
      {/* Floating top utility bar */}
      <div className="absolute top-3 inset-x-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto">
          {isOpened && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold bg-[#0F3D31]/85 border border-[#C6A25E]/55 text-[#FAF6F0] backdrop-blur-md hover:bg-[#0F3D31] transition-colors"
              aria-label={isAr ? "إعادة الافتتاحية" : "Replay opening"}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-bold bg-[#0F3D31]/85 border border-[#C6A25E]/55 text-[#FAF6F0] backdrop-blur-md hover:bg-[#0F3D31] transition-colors"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* STAGE 1: PEARL PALACE EXTERIOR COVER */}
      {!isOpened ? (
        <div
          className={`relative w-full min-h-[660px] flex flex-col justify-end overflow-hidden transition-all duration-500 ${
            isOpening ? "opacity-0 scale-[1.03]" : "opacity-100 scale-100"
          }`}
        >
          <img
            src={customPhotoUrl || PEARL_ASSETS.exterior}
            alt={isAr ? "قصر اللؤلؤ والزمرد الملكي" : "Pearl & Emerald Palace Exterior"}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D31] via-[#0F3D31]/50 to-[#0F3D31]/15" />

          <div className="relative z-10 p-6 sm:p-8 text-center space-y-4 text-[#FFFDF9]">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#C6A25E]/65 bg-[#0F3D31]/70 text-[11px] font-bold tracking-wide text-[#F3E1B8] backdrop-blur-sm">
              <Crown className="w-3.5 h-3.5 text-[#C6A25E]" />
              <span>{isAr ? "INVAILIX • ليلة اللؤلؤ الملكية" : "INVAILIX • Pearl Palace Wedding"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              {isAr ? headlineAr : headlineEn}
            </h1>

            <p className="text-xs sm:text-sm max-w-[320px] mx-auto leading-relaxed font-medium text-[#E5ECE8]">
              {isAr ? `${dateStrAr} • ${venueAr}` : `${dateStrEn} • ${venueEn}`}
            </p>

            <EmeraldPearlRule color="#E8CFA0" />

            <div className="pt-1 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleOpenInvitation}
                style={{
                  background: `linear-gradient(135deg, ${goldAccent} 0%, #E8CFA0 100%)`,
                }}
                className="w-full max-w-[270px] rounded-full px-6 py-3.5 text-sm font-black text-[#0F3D31] shadow-lg shadow-[#0F3D31]/40 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? "افتح دعوة اللؤلؤ الملكية" : "Open Royal Invitation"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* STAGE 2: FULL WEDDING SUITE */
        <div className="space-y-0">
          {/* 1. HERO — Arched Royal Dome Frame + HD 9:16 Video Opener */}
          <section className="px-5 pt-14 pb-4 text-center space-y-4">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#0F3D31]/25 bg-[#E9F0EC] text-[11px] font-bold text-[#0F3D31]">
                <Heart className="w-3 h-3 text-[#C6A25E]" />
                <span>{isAr ? titleAr : titleEn}</span>
              </div>
              <h2 className="text-3xl font-black leading-tight tracking-tight text-[#0F3D31]">
                {isAr ? headlineAr : headlineEn}
              </h2>
              <p className="text-xs sm:text-sm font-medium max-w-[340px] mx-auto leading-relaxed text-[#42574F]">
                {isAr ? poemAr : poemEn}
              </p>
              <div className="flex items-center justify-center gap-2 pt-0.5">
                {PEARL_SWATCHES.map((sw) => (
                  <span
                    key={sw.hex}
                    title={isAr ? sw.nameAr : sw.nameEn}
                    style={{ backgroundColor: sw.hex }}
                    className="w-4 h-4 rounded-full border border-[#C6A25E]/60 shadow-sm"
                  />
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[340px] p-1.5 rounded-t-[999px] rounded-b-[2rem] border border-[#C6A25E]/50 bg-[#FFFDF9] shadow-lg shadow-[#0F3D31]/12">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.65rem] bg-[#0F3D31]">
                {isPlayingFilm && hasVideo ? (
                  <video
                    key={filmReplayKey}
                    src={heroVideoUrl || undefined}
                    poster={PEARL_ASSETS.couple}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setIsPlayingFilm(false)}
                    className="absolute inset-0 w-full h-full object-cover bg-black z-20"
                  />
                ) : (
                  <img
                    src={customPhotoUrl || PEARL_ASSETS.couple}
                    alt={isAr ? "العروسان في بهو الثريات" : "Couple Beneath Chandeliers"}
                    style={{
                      transform: reducedMotion ? undefined : `translateY(${Math.min(18, scrollOffset * 0.1)}px) scale(1.04)`,
                    }}
                    className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-150 will-change-transform"
                  />
                )}
                {hasVideo && (
                  <button
                    type="button"
                    onClick={handleToggleFilm}
                    className="absolute bottom-3 inset-x-0 mx-auto w-fit z-30 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-[#0F3D31]/82 text-[#FFFDF9] border border-[#C6A25E]/60 backdrop-blur-md hover:bg-[#0F3D31] transition-colors shadow-md"
                  >
                    {isPlayingFilm ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {isPlayingFilm
                        ? isAr ? "تخطي الفيديو" : "Skip Video"
                        : isAr ? "تشغيل فيلم الزفاف" : "Play Wedding Film"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-0.5 flex justify-center">
              <ChevronDown className="w-5 h-5 text-[#4E6E61] animate-bounce motion-reduce:animate-none" />
            </div>
          </section>

          {/* 2. COUNTDOWN & EVENT META */}
          <PearlReveal className="px-5 py-6">
            <div className="rounded-3xl border border-[#C6A25E]/35 bg-[#FFFDF9] p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#7A6438]">
                  {isAr ? "موعد ليلة اللؤلؤ" : "Wedding Countdown"}
                </p>
                <p className="text-sm font-extrabold text-[#0F3D31]">{isAr ? hostsAr : hostsEn}</p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { value: timeLeft.days, labelAr: "يوم", labelEn: "Days" },
                  { value: timeLeft.hours, labelAr: "ساعة", labelEn: "Hours" },
                  { value: timeLeft.minutes, labelAr: "دقيقة", labelEn: "Min" },
                  { value: timeLeft.seconds, labelAr: "ثانية", labelEn: "Sec" },
                ].map((item) => (
                  <div key={item.labelEn} className="rounded-2xl py-2.5 px-1 border border-[#0F3D31]/15 bg-[#EFE6D8]/55">
                    <div className="text-xl font-black tabular-nums leading-none text-[#0F3D31]">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-semibold mt-1 text-[#4E635B]">
                      {isAr ? item.labelAr : item.labelEn}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                <div className="rounded-2xl p-3 border border-[#C6A25E]/25 bg-[#FAF6F0] flex items-start gap-2">
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5 text-[#0F3D31]" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#5E7068]">{isAr ? "التاريخ" : "Date"}</div>
                    <div className="font-bold mt-0.5">{isAr ? dateStrAr : dateStrEn}</div>
                  </div>
                </div>
                <div className="rounded-2xl p-3 border border-[#C6A25E]/25 bg-[#FAF6F0] flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#C6A25E]" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#5E7068]">{isAr ? "الوقت" : "Time"}</div>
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
          </PearlReveal>

          {/* 3. CLOSE-UP STORY PORTRAIT */}
          <PearlReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#0F3D31]/25 bg-[#E9F0EC] text-[10px] font-bold text-[#0F3D31]">
                <Heart className="w-3.5 h-3.5 text-[#C6A25E]" />
                <span>{isAr ? "قصتنا" : "Our Story"}</span>
              </div>
              <h3 className="text-xl font-black text-[#0F3D31]">
                {isAr ? "بريق اللؤلؤ ولمسة الزمرد" : "Pearls & Timeless Love"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(2)}
              className="relative block w-full aspect-[4/5] max-h-[390px] rounded-3xl overflow-hidden border border-[#C6A25E]/40 shadow-sm group text-start"
            >
              <img
                src={PEARL_ASSETS.closeup}
                alt={isAr ? "لحظة حب واطمئنان" : "Intimate Bridal Portrait"}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0F3D31]/85 via-[#0F3D31]/25 to-transparent text-white flex items-end justify-between">
                <div>
                  <div className="text-sm font-black">{isAr ? "لقاء العمر" : "Forever Begins"}</div>
                  <div className="text-[11px] text-white/85">{isAr ? "اضغط للتكبير" : "Tap to enlarge"}</div>
                </div>
                <Maximize2 className="w-4 h-4 text-white/90" />
              </div>
            </button>
          </PearlReveal>

          {/* 4. RINGS, PEARLS & EMERALD DETAILS */}
          <PearlReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C6A25E]/40 bg-[#EFE6D8] text-[10px] font-bold text-[#5C4621]">
                <Gem className="w-3.5 h-3.5 text-[#0F3D31]" />
                <span>{isAr ? "التفاصيل الملكية" : "Royal Details"}</span>
              </div>
              <h3 className="text-xl font-black text-[#0F3D31]">
                {isAr ? "الخواتم واللؤلؤ والختم الذهبي" : "Emerald Velvet Rings & Pearls"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(3)}
              className="relative block w-full aspect-[4/5] max-h-[370px] rounded-3xl overflow-hidden border border-[#C6A25E]/40 shadow-sm group text-start"
            >
              <img
                src={PEARL_ASSETS.rings}
                alt={isAr ? "الخواتم واللؤلؤ والختم الذهبي" : "Emerald Velvet Rings & Pearls"}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0F3D31]/85 via-[#0F3D31]/20 to-transparent text-white flex items-end justify-between">
                <span className="text-xs font-extrabold">{isAr ? "تفاصيل اللؤلؤ والزمرد" : "Emerald & Pearl Keepsakes"}</span>
                <Maximize2 className="w-4 h-4 text-white/90" />
              </div>
            </button>
          </PearlReveal>

          {/* 5. 5-SCENE GALLERY */}
          <PearlReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C6A25E]/40 bg-[#FFFDF9] text-[10px] font-bold text-[#0F3D31]">
                <Camera className="w-3.5 h-3.5 text-[#C6A25E]" />
                <span>{isAr ? "معرض ليلة اللؤلؤ" : "Pearl Palace Gallery"}</span>
              </div>
              <h3 className="text-xl font-black text-[#0F3D31]">{isAr ? "مشاهد الأمسية الملكية" : "Curated Palace Scenes"}</h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PEARL_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C6A25E]/35 group text-start"
                >
                  <img
                    src={photo.src}
                    alt={isAr ? photo.captionAr : photo.captionEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-[#0F3D31]/85 to-transparent">
                    <span className="block text-[9px] font-bold text-white line-clamp-1">
                      {isAr ? photo.captionAr : photo.captionEn}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </PearlReveal>

          {/* 6. VENUE MAP */}
          <PearlReveal className="px-5 pb-6 space-y-3">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#0F3D31]/20 bg-[#E9F0EC] text-[10px] font-bold text-[#0F3D31]">
                <MapIcon className="w-3.5 h-3.5 text-[#C6A25E]" />
                <span>{isAr ? "موقع الحفل" : "Venue & Directions"}</span>
              </div>
              <h3 className="text-xl font-black text-[#0F3D31]">{isAr ? venueAr : venueEn}</h3>
              <p className="text-xs text-[#42574F]">{isAr ? cityAr : cityEn}</p>
            </div>
            <VenueRouteMapCard
              venueName={isAr ? venueAr : venueEn}
              cityName={isAr ? cityAr : cityEn}
              locale={isAr ? "ar" : "en"}
              variant="ivory"
              accentColor={goldAccent}
            />
          </PearlReveal>

          {/* 7. RSVP */}
          <PearlReveal className="px-5 pb-6">
            <div className="rounded-3xl border border-[#C6A25E]/35 bg-[#FFFDF9] p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#0F3D31]/20 bg-[#E9F0EC] text-[10px] font-bold text-[#0F3D31]">
                  <Crown className="w-3.5 h-3.5 text-[#C6A25E]" />
                  <span>{isAr ? "تأكيد الحضور" : "RSVP"}</span>
                </div>
                <h3 className="text-xl font-black text-[#0F3D31]">
                  {isAr ? "يتشرف أهل العروسين بتأكيد حضوركم" : "Kindly Confirm Your Attendance"}
                </h3>
              </div>

              {rsvpSubmitted ? (
                <div className="rounded-2xl border border-[#0F3D31]/30 bg-[#E9F0EC] p-4 text-center space-y-3 text-[#0F3D31]">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-[#0F3D31]" />
                  <div className="text-sm font-black">
                    {isAr ? "تم تأكيد حضورك في ليلة اللؤلؤ الملكية!" : "Your Pearl Palace Wedding pass is confirmed!"}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-bold">
                    <QrCode className="w-4 h-4 text-[#C6A25E]" />
                    <span className="tabular-nums">INV-PEARL-2027</span>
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
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#C6A25E]/35 bg-[#FAF6F0] text-[#172822] outline-none focus:ring-2 focus:ring-[#C6A25E]/40"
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
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#C6A25E]/35 bg-[#FAF6F0] text-[#172822] outline-none"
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
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#C6A25E]/35 bg-[#FAF6F0] text-[#172822] outline-none"
                      >
                        <option value="yes">{isAr ? "سأحضر بكل سرور" : "Joyfully attending"}</option>
                        <option value="maybe">{isAr ? "ربما" : "Maybe"}</option>
                        <option value="no">{isAr ? "أعتذر" : "Unable to attend"}</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">{isAr ? "تهنئة للعروسين (اختياري)" : "Wishes for the couple (optional)"}</label>
                    <input
                      type="text"
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      placeholder={isAr ? "بارك الله لكما وبارك عليكما!" : "Wishing you endless joy and blessings!"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#C6A25E]/35 bg-[#FAF6F0] text-[#172822] outline-none focus:ring-2 focus:ring-[#C6A25E]/40"
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      background: `linear-gradient(135deg, #0F3D31 0%, ${goldAccent} 100%)`,
                    }}
                    className="w-full rounded-full py-3 text-xs font-black text-white shadow-md hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    {isAr ? "تأكيد الحضور وإصدار البطاقة" : "Confirm RSVP & Issue Pass"}
                  </button>
                </form>
              )}
            </div>
          </PearlReveal>

          {/* 8. CLOSING GRAND BALLROOM BANQUET */}
          <section className="relative min-h-[430px] flex flex-col justify-end overflow-hidden">
            <img
              src={PEARL_ASSETS.ballroom}
              alt={isAr ? "قاعة الاحتفال الكبرى" : "Grand Emerald Pearl Ballroom"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A2921] via-[#0A2921]/50 to-transparent" />
            <div className="relative z-10 p-6 text-center space-y-4 text-white">
              <EmeraldPearlRule color="#E8CFA0" />
              <h3 className="text-2xl font-black leading-tight">
                {isAr ? "حضوركم يكتمل به بهاء ليلتنا" : "Your Presence Completes Our Evening"}
              </h3>
              <p className="text-xs text-white/85 max-w-[300px] mx-auto">
                {isAr ? `${hostsAr} • ${venueAr}` : `${hostsEn} • ${venueEn}`}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-[#E8CFA0] text-[#0F3D31] hover:brightness-105 transition-all"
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
                INVAILIX • PEARL PALACE WEDDING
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
            className="fixed inset-0 z-[120] bg-[#08211B]/92 backdrop-blur-md flex items-center justify-center p-4"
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
                  {lightboxIdx + 1} / {PEARL_GALLERY.length}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
