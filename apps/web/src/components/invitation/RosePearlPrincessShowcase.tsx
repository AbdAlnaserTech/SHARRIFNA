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

export interface RosePearlPrincessShowcaseProps {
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

interface PrincessPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const PRINCESS_ASSETS = {
  hall: "/images/templates/rose-pearl-princess/princess-hall.webp",
  crib: "/images/templates/rose-pearl-princess/princess-crib.webp",
  cake: "/images/templates/rose-pearl-princess/princess-cake.webp",
  details: "/images/templates/rose-pearl-princess/princess-details.webp",
} as const;

const PRINCESS_GALLERY: PrincessPhoto[] = [
  {
    id: "princess-hall",
    src: PRINCESS_ASSETS.hall,
    captionAr: "قاعة الورد واللؤلؤ الكبرى",
    captionEn: "Rose & Pearl Grand Hall",
    subAr: "ستائر عاجية متدلية وثريات كريستالية وقوس من الورود والبالونات اللؤلؤية",
    subEn: "Draped ivory ceiling, crystal chandeliers, and blush floral balloon arch",
  },
  {
    id: "princess-crib",
    src: PRINCESS_ASSETS.crib,
    captionAr: "المهد الملكي والهلال الوردي",
    captionEn: "Royal Pearl Canopy Crib",
    subAr: "مهد الأميرة المزين باللؤلؤ والتول الوردي بجوار هلال مضيء بالأزهار",
    subEn: "Pearl-draped blush canopy crib beside a glowing floral crescent moon",
  },
  {
    id: "princess-cake",
    src: PRINCESS_ASSETS.cake,
    captionAr: "طاولة كعكة اللؤلؤ والضيافة",
    captionEn: "Four-Tier Pearl Cake Table",
    subAr: "كعكة من أربع طبقات بالوردي والعاجي والذهبي مع الماكرون وأزهار اللافندر",
    subEn: "Four-tier blush, ivory, and gold pearl cake framed by macarons and roses",
  },
  {
    id: "princess-details",
    src: PRINCESS_ASSETS.details,
    captionAr: "أحذية اللؤلؤ وتفاصيل الهدايا",
    captionEn: "Pearl Satin Shoes & Gifts",
    subAr: "حذاء ساتان وردي مطرّز باللؤلؤ مع عقود اللؤلؤ والخشخيشة الذهبية",
    subEn: "Pearl-embroidered blush satin booties, strand pearls, and keepsake gifts",
  },
];

const PRINCESS_SWATCHES = [
  { hex: "#EFAFC1", nameAr: "وردي بلاش", nameEn: "Blush Pink" },
  { hex: "#FFFBF9", nameAr: "أبيض لؤلؤي", nameEn: "Pearl White" },
  { hex: "#FAF2EC", nameAr: "عاجي دافئ", nameEn: "Warm Ivory" },
  { hex: "#C8A26A", nameAr: "ذهبي شامبانيا", nameEn: "Champagne Gold" },
  { hex: "#D4C4E6", nameAr: "لافندر فاتح", nameEn: "Light Lavender" },
] as const;

/** Delicate pearl & champagne-gold filigree divider (zero Unicode emojis). */
function PearlRoseRule({ color = "#C8A26A" }: { color?: string }) {
  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className="w-full max-w-[220px] h-6 mx-auto">
      <path d="M12 12H92M148 12H228" stroke={color} strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
      <circle cx="100" cy="12" r="2.2" fill="#FFFBF9" stroke={color} strokeWidth="0.9" />
      <circle cx="110" cy="12" r="2.8" fill="#EFAFC1" fillOpacity="0.85" stroke="#FFFBF9" strokeWidth="0.8" />
      <circle cx="120" cy="12" r="4" fill="#FFFBF9" stroke={color} strokeWidth="1.2" />
      <circle cx="130" cy="12" r="2.8" fill="#D4C4E6" fillOpacity="0.85" stroke="#FFFBF9" strokeWidth="0.8" />
      <circle cx="140" cy="12" r="2.2" fill="#FFFBF9" stroke={color} strokeWidth="0.9" />
    </svg>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function PrincessReveal({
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
 * Luxury baby girl arrival invitation dedicated exclusively to `rose-pearl-princess`
 * (أميرة الورد واللؤلؤ). Palette: blush pink, pearl white, warm ivory, champagne
 * gold, and light lavender with HD 9:16 video opener & skip toggle.
 */
export function RosePearlPrincessShowcase({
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
  dateStrAr = "28 مايو 2027",
  dateStrEn = "May 28, 2027",
  timeStrAr = "04:30 عصراً",
  timeStrEn = "04:30 PM",
  accentColor = "#EFAFC1",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_rose_pearl_princess.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: RosePearlPrincessShowcaseProps) {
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
  const blushAccent = accentColor || "#EFAFC1";
  const goldAccent = "#C8A26A";
  const hasVideo = Boolean(heroVideoUrl);
  const activeLightboxPhoto = lightboxIdx !== null ? PRINCESS_GALLERY[lightboxIdx] : undefined;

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
    setLightboxIdx((i) => (i === null ? null : (i - 1 + PRINCESS_GALLERY.length) % PRINCESS_GALLERY.length));
  }, []);
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i + 1) % PRINCESS_GALLERY.length));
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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/rose-pearl-princess";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const handleWhatsAppShare = useCallback(() => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/rose-pearl-princess";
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
      data-testid="rose-pearl-princess-showcase"
      className={`relative w-full mx-auto overflow-hidden rounded-[2rem] border border-[#EFAFC1]/45 bg-[#FFFBF9] text-[#4A323B] shadow-2xl shadow-[#EFAFC1]/25 ${
        isTablet ? "max-w-[740px]" : "max-w-[440px]"
      }`}
    >
      {/* Floating utility bar */}
      <div className="absolute top-3 inset-x-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto">
          {isOpened && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold bg-[#FFFBF9]/90 border border-[#C8A26A]/45 text-[#7B5A2C] backdrop-blur-md hover:bg-white transition-colors"
              aria-label={isAr ? "إعادة الافتتاحية" : "Replay opening"}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-bold bg-[#FFFBF9]/90 border border-[#EFAFC1]/60 text-[#6F3E52] backdrop-blur-md hover:bg-white transition-colors"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* STAGE 1: ENTRANCE HALL COVER */}
      {!isOpened ? (
        <div
          className={`relative w-full min-h-[660px] flex flex-col justify-end overflow-hidden transition-all duration-500 ${
            isOpening ? "opacity-0 scale-[1.03]" : "opacity-100 scale-100"
          }`}
        >
          <img
            src={customPhotoUrl || PRINCESS_ASSETS.hall}
            alt={isAr ? "قاعة الورد واللؤلؤ الكبرى" : "Rose & Pearl Grand Hall"}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFBF9] via-[#FFFBF9]/45 to-[#4A323B]/20" />

          <div className="relative z-10 p-6 sm:p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#EFAFC1]/60 bg-[#FAF2EC]/90 text-[11px] font-bold tracking-wide text-[#7B4559] backdrop-blur-sm">
              <Crown className="w-3.5 h-3.5 text-[#C8A26A]" />
              <span>{isAr ? "INVAILIX • أميرة الورد واللؤلؤ" : "INVAILIX • Rose Pearl Princess"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight text-[#3E2730]">
              {isAr ? headlineAr : headlineEn}
            </h1>

            <p className="text-xs sm:text-sm max-w-[320px] mx-auto leading-relaxed font-medium text-[#70535E]">
              {isAr ? `${dateStrAr} • ${venueAr}` : `${dateStrEn} • ${venueEn}`}
            </p>

            <PearlRoseRule color={goldAccent} />

            <div className="pt-1 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleOpenInvitation}
                style={{
                  background: `linear-gradient(135deg, ${blushAccent} 0%, #D4C4E6 55%, ${goldAccent} 100%)`,
                }}
                className="w-full max-w-[270px] rounded-full px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-[#EFAFC1]/45 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? "افتح بشارة الأميرة" : "Open Princess Announcement"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* STAGE 2: FULL INVITATION SUITE */
        <div className="space-y-0">
          {/* 1. HERO — Arched Rose Pearl Frame + HD 9:16 Video Opener */}
          <section className="px-5 pt-14 pb-4 text-center space-y-4">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EFAFC1]/55 bg-[#FAF2EC] text-[11px] font-bold text-[#7B4559]">
                <Heart className="w-3 h-3 text-[#D9829D]" />
                <span>{isAr ? titleAr : titleEn}</span>
              </div>
              <h2 className="text-3xl font-black leading-tight tracking-tight text-[#3E2730]">
                {isAr ? headlineAr : headlineEn}
              </h2>
              <p className="text-xs sm:text-sm font-medium max-w-[340px] mx-auto leading-relaxed text-[#6E515C]">
                {isAr ? poemAr : poemEn}
              </p>
              <div className="flex items-center justify-center gap-2 pt-0.5">
                {PRINCESS_SWATCHES.map((sw) => (
                  <span
                    key={sw.hex}
                    title={isAr ? sw.nameAr : sw.nameEn}
                    style={{ backgroundColor: sw.hex }}
                    className="w-4 h-4 rounded-full border border-[#C8A26A]/45 shadow-sm"
                  />
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[340px] p-1.5 rounded-t-[999px] rounded-b-[2rem] border border-[#EFAFC1]/60 bg-white shadow-lg shadow-[#EFAFC1]/20">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.65rem] bg-[#3E2730]">
                {isPlayingFilm && hasVideo ? (
                  <video
                    key={filmReplayKey}
                    src={heroVideoUrl || undefined}
                    poster={PRINCESS_ASSETS.crib}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setIsPlayingFilm(false)}
                    className="absolute inset-0 w-full h-full object-cover bg-black z-20"
                  />
                ) : (
                  <img
                    src={customPhotoUrl || PRINCESS_ASSETS.crib}
                    alt={isAr ? "المهد الملكي والهلال الوردي" : "Royal Pearl Canopy Crib"}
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
                    className="absolute bottom-3 inset-x-0 mx-auto w-fit z-30 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-[#3E2730]/75 text-white border border-white/30 backdrop-blur-md hover:bg-[#3E2730] transition-colors shadow-md"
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
              <ChevronDown className="w-5 h-5 text-[#A07A88] animate-bounce motion-reduce:animate-none" />
            </div>
          </section>

          {/* 2. COUNTDOWN & EVENT META */}
          <PrincessReveal className="px-5 py-6">
            <div className="rounded-3xl border border-[#EFAFC1]/35 bg-[#FAF2EC]/65 p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#9E7886]">
                  {isAr ? "موعد استقبال الأميرة" : "Reception Countdown"}
                </p>
                <p className="text-sm font-extrabold text-[#3E2730]">{isAr ? hostsAr : hostsEn}</p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { value: timeLeft.days, labelAr: "يوم", labelEn: "Days" },
                  { value: timeLeft.hours, labelAr: "ساعة", labelEn: "Hours" },
                  { value: timeLeft.minutes, labelAr: "دقيقة", labelEn: "Min" },
                  { value: timeLeft.seconds, labelAr: "ثانية", labelEn: "Sec" },
                ].map((item) => (
                  <div key={item.labelEn} className="rounded-2xl py-2.5 px-1 border border-[#EFAFC1]/40 bg-[#FFFBF9]">
                    <div className="text-xl font-black tabular-nums leading-none text-[#3E2730]">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-semibold mt-1 text-[#82636E]">
                      {isAr ? item.labelAr : item.labelEn}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                <div className="rounded-2xl p-3 border border-[#EFAFC1]/35 bg-[#FFFBF9] flex items-start gap-2">
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5 text-[#D9829D]" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#9A7A86]">{isAr ? "التاريخ" : "Date"}</div>
                    <div className="font-bold mt-0.5">{isAr ? dateStrAr : dateStrEn}</div>
                  </div>
                </div>
                <div className="rounded-2xl p-3 border border-[#C8A26A]/35 bg-[#FFFBF9] flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#C8A26A]" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#9A7A86]">{isAr ? "الوقت" : "Time"}</div>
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
          </PrincessReveal>

          {/* 3. HOSPITALITY & FOUR-TIER PEARL CAKE */}
          <PrincessReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EFAFC1]/50 bg-[#FAF2EC] text-[10px] font-bold text-[#7B4559]">
                <Cake className="w-3.5 h-3.5 text-[#C8A26A]" />
                <span>{isAr ? "ركن الضيافة والكعكة" : "Hospitality & Cake"}</span>
              </div>
              <h3 className="text-xl font-black text-[#3E2730]">
                {isAr ? "طاولة الاستقبال اللؤلؤية" : "Pearl Reception Table"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(2)}
              className="relative block w-full aspect-[4/5] max-h-[390px] rounded-3xl overflow-hidden border border-[#EFAFC1]/40 shadow-sm group text-start"
            >
              <img
                src={PRINCESS_ASSETS.cake}
                alt={isAr ? "طاولة كعكة اللؤلؤ والضيافة" : "Four-Tier Pearl Cake Table"}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/20 to-transparent text-white flex items-end justify-between">
                <div>
                  <div className="text-sm font-black">{isAr ? "كعكة الورد واللؤلؤ" : "Rose & Pearl Cake"}</div>
                  <div className="text-[11px] text-white/85">{isAr ? "اضغط للتكبير" : "Tap to enlarge"}</div>
                </div>
                <Maximize2 className="w-4 h-4 text-white/90" />
              </div>
            </button>
          </PrincessReveal>

          {/* 4. PEARL SHOES & KEEPSAKE DETAILS */}
          <PrincessReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#D4C4E6]/60 bg-[#F6F1FB] text-[10px] font-bold text-[#61497A]">
                <Gift className="w-3.5 h-3.5 text-[#9B7EC0]" />
                <span>{isAr ? "تفاصيل الأميرة والهدايا" : "Keepsakes & Details"}</span>
              </div>
              <h3 className="text-xl font-black text-[#3E2730]">
                {isAr ? "أحذية اللؤلؤ وتوزيعات الاستقبال" : "Pearl Booties & Favors"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(3)}
              className="relative block w-full aspect-[4/5] max-h-[380px] rounded-3xl overflow-hidden border border-[#D4C4E6]/45 shadow-sm group text-start"
            >
              <img
                src={PRINCESS_ASSETS.details}
                alt={isAr ? "أحذية اللؤلؤ وتفاصيل الهدايا" : "Pearl Satin Shoes & Gifts"}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/20 to-transparent text-white flex items-end justify-between">
                <div>
                  <div className="text-sm font-black">{isAr ? "تفاصيل مطرّزة باللؤلؤ" : "Pearl-Embroidered Details"}</div>
                  <div className="text-[11px] text-white/85">{isAr ? "اضغط للتكبير" : "Tap to enlarge"}</div>
                </div>
                <Maximize2 className="w-4 h-4 text-white/90" />
              </div>
            </button>
          </PrincessReveal>

          {/* 5. 4-SCENE GALLERY */}
          <PrincessReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EFAFC1]/50 bg-[#FAF2EC] text-[10px] font-bold text-[#7B4559]">
                <Camera className="w-3.5 h-3.5 text-[#D9829D]" />
                <span>{isAr ? "معرض أميرة الورد واللؤلؤ" : "Princess Gallery"}</span>
              </div>
              <h3 className="text-xl font-black text-[#3E2730]">{isAr ? "مشاهد الاستقبال" : "Reception Moments"}</h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {PRINCESS_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#EFAFC1]/40 group text-start"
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
          </PrincessReveal>

          {/* 6. VENUE MAP */}
          <PrincessReveal className="px-5 pb-6 space-y-3">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EFAFC1]/50 bg-[#FAF2EC] text-[10px] font-bold text-[#7B4559]">
                <MapIcon className="w-3.5 h-3.5 text-[#C8A26A]" />
                <span>{isAr ? "موقع الاستقبال" : "Venue & Directions"}</span>
              </div>
              <h3 className="text-xl font-black text-[#3E2730]">{isAr ? venueAr : venueEn}</h3>
              <p className="text-xs text-[#70535E]">{isAr ? cityAr : cityEn}</p>
            </div>
            <VenueRouteMapCard
              venueName={isAr ? venueAr : venueEn}
              cityName={isAr ? cityAr : cityEn}
              locale={isAr ? "ar" : "en"}
              variant="ivory"
              accentColor={goldAccent}
            />
          </PrincessReveal>

          {/* 7. RSVP */}
          <PrincessReveal className="px-5 pb-6">
            <div className="rounded-3xl border border-[#EFAFC1]/40 bg-[#FAF2EC]/65 p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EFAFC1]/50 bg-[#FFFBF9] text-[10px] font-bold text-[#7B4559]">
                  <Heart className="w-3.5 h-3.5 text-[#D9829D]" />
                  <span>{isAr ? "تأكيد الحضور" : "RSVP"}</span>
                </div>
                <h3 className="text-xl font-black text-[#3E2730]">
                  {isAr ? "يسعدنا حضوركم ومشاركتنا الفرحة" : "Confirm Your Attendance"}
                </h3>
              </div>

              {rsvpSubmitted ? (
                <div className="rounded-2xl border border-[#EFAFC1]/65 bg-[#FFFBF9] p-4 text-center space-y-3 text-[#5E3243]">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-[#D9829D]" />
                  <div className="text-sm font-black">
                    {isAr ? "تم تأكيد حضورك في حفل أميرة الورد واللؤلؤ!" : "Your Rose Pearl Princess pass is confirmed!"}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-bold">
                    <QrCode className="w-4 h-4 text-[#C8A26A]" />
                    <span className="tabular-nums">INV-ROSE-2027</span>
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
                      placeholder={isAr ? "مثال: عائلة سارة" : "e.g., Sara's Family"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#EFAFC1]/50 bg-[#FFFBF9] text-[#4A323B] outline-none focus:ring-2 focus:ring-[#EFAFC1]/45"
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
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#EFAFC1]/50 bg-[#FFFBF9] text-[#4A323B] outline-none"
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
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#EFAFC1]/50 bg-[#FFFBF9] text-[#4A323B] outline-none"
                      >
                        <option value="yes">{isAr ? "سأحضر بكل سرور" : "Joyfully attending"}</option>
                        <option value="maybe">{isAr ? "ربما" : "Maybe"}</option>
                        <option value="no">{isAr ? "أعتذر" : "Unable to attend"}</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">{isAr ? "دعاء وتهنئة للأميرة (اختياري)" : "Blessing note (optional)"}</label>
                    <input
                      type="text"
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      placeholder={isAr ? "ما شاء الله، بورك لكما في الأميرة!" : "Wishing her a lifetime of joy and grace!"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#EFAFC1]/50 bg-[#FFFBF9] text-[#4A323B] outline-none focus:ring-2 focus:ring-[#EFAFC1]/45"
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      background: `linear-gradient(135deg, ${blushAccent} 0%, #D4C4E6 55%, ${goldAccent} 100%)`,
                    }}
                    className="w-full rounded-full py-3 text-xs font-black text-white shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    {isAr ? "تأكيد الحضور وإصدار البطاقة" : "Confirm RSVP & Issue Pass"}
                  </button>
                </form>
              )}
            </div>
          </PrincessReveal>

          {/* 8. CLOSING WIDE HALL VISTA */}
          <section className="relative min-h-[420px] flex flex-col justify-end overflow-hidden">
            <img
              src={PRINCESS_ASSETS.hall}
              alt={isAr ? "قاعة الورد واللؤلؤ الكبرى" : "Rose & Pearl Grand Hall"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#3E2730] via-[#3E2730]/45 to-transparent" />
            <div className="relative z-10 p-6 text-center space-y-4 text-white">
              <PearlRoseRule color="#F0DEC2" />
              <h3 className="text-2xl font-black leading-tight">
                {isAr ? "أهلاً بكم في استقبال أميرتنا" : "Celebrating Our Little Princess"}
              </h3>
              <p className="text-xs text-white/85 max-w-[300px] mx-auto">
                {isAr ? `${hostsAr} • ${venueAr}` : `${hostsEn} • ${venueEn}`}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-[#EFAFC1] text-[#3E2730] hover:brightness-105 transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة واتساب" : "WhatsApp"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-white/15 border border-white/30 text-white backdrop-blur-md hover:bg-white/25 transition-all"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#F0DEC2]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                </button>
              </div>
              <div className="pt-2 text-[10px] tracking-[0.2em] uppercase text-white/60 font-semibold">
                INVAILIX • ROSE PEARL PRINCESS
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
                  {lightboxIdx + 1} / {PRINCESS_GALLERY.length}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
