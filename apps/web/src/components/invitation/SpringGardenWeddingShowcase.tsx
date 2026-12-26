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
  Flower2,
  Play,
  Square,
  Gem,
  Map as MapIcon,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface SpringGardenWeddingShowcaseProps {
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

interface GardenPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const SPRING_ASSETS = {
  banquet: "/images/templates/spring-garden-wedding/spring-banquet.webp",
  arch: "/images/templates/spring-garden-wedding/spring-arch.webp",
  couple: "/images/templates/spring-garden-wedding/spring-couple.webp",
  groom: "/images/templates/spring-garden-wedding/spring-groom.webp",
  rings: "/images/templates/spring-garden-wedding/spring-rings.webp",
} as const;

const SPRING_GALLERY: GardenPhoto[] = [
  {
    id: "spring-banquet",
    src: SPRING_ASSETS.banquet,
    captionAr: "مأدبة الغروب في حديقة الزيتون",
    captionEn: "Sunset Olive Garden Banquet",
    subAr: "طاولات خشبية أنيقة وأضواء دافئة تحت أشجار الزيتون وقت الغروب",
    subEn: "Wooden farm tables glowing with fairy lights amid sunlit olive trees",
  },
  {
    id: "spring-arch",
    src: SPRING_ASSETS.arch,
    captionAr: "العروسان تحت قوس الزهور",
    captionEn: "Couple Beneath the Floral Arch",
    subAr: "قوس ربيعي بالورود الخوخية والباودر بينك مع أشرطة الحرير والشموع",
    subEn: "Peach and powder-pink rose arch draped in ribbons above glowing candles",
  },
  {
    id: "spring-couple",
    src: SPRING_ASSETS.couple,
    captionAr: "نزهة الصباح في بستان الورود",
    captionEn: "Sunlit Garden Stroll",
    subAr: "ممر حجري تحيط به أزهار الربيع وأغصان الزيتون الخضراء الهادئة",
    subEn: "Stone garden walkway lined with blush roses and ancient olive groves",
  },
  {
    id: "spring-groom",
    src: SPRING_ASSETS.groom,
    captionAr: "بورتريه العريس تحت القوس",
    captionEn: "Groom Under the Rose Arch",
    subAr: "بدلة كتان عاجية متناغمة مع وردة الخوخ وأوراق الزيتون الربيعية",
    subEn: "Soft beige linen suit accented with a peach rose boutonniere",
  },
  {
    id: "spring-rings",
    src: SPRING_ASSETS.rings,
    captionAr: "الخواتم وختم الشمع والورد",
    captionEn: "Powder-Pink Rings & Wax Seal",
    subAr: "صندوق خواتم مخملي وردي مع ورود الخوخ والشموع وختم الشمع النحاسي",
    subEn: "Powder-pink velvet ring box, peach blooms, wax stamp, and pocket watch",
  },
];

const SPRING_SWATCHES = [
  { hex: "#EBC3C5", nameAr: "وردي باودر", nameEn: "Powder Pink" },
  { hex: "#7E8F72", nameAr: "أخضر زيتوني", nameEn: "Olive Green" },
  { hex: "#FBF7F1", nameAr: "عاجي دافئ", nameEn: "Warm Ivory" },
  { hex: "#C9AE74", nameAr: "ذهبي شامبانيا", nameEn: "Light Gold" },
  { hex: "#EFCBB3", nameAr: "خوخي ناعم", nameEn: "Peach" },
] as const;

/** Delicate olive-leaf & light-gold botanical rule (zero Unicode emojis). */
function SpringOliveRule({ color = "#C9AE74" }: { color?: string }) {
  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className="w-full max-w-[225px] h-6 mx-auto">
      <path d="M12 12H92M148 12H228" stroke={color} strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" />
      <path d="M102 12C107 7.5 114 7.5 120 12C114 16.5 107 16.5 102 12Z" fill="#7E8F72" fillOpacity="0.58" />
      <path d="M138 12C133 7.5 126 7.5 120 12C126 16.5 133 16.5 138 12Z" fill="#7E8F72" fillOpacity="0.58" />
      <circle cx="120" cy="12" r="3.2" fill="#EBC3C5" stroke="#FBF7F1" strokeWidth="1" />
    </svg>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function SpringReveal({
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
 * Romantic olive & peach rose garden wedding invitation dedicated exclusively
 * to `spring-garden-wedding` (حدائق الربيع). Features the signature royal
 * arched dome video frame and 5 unique high-harmony WebP scenes.
 */
export function SpringGardenWeddingShowcase({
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
  dateStrAr = "30 أبريل 2027",
  dateStrEn = "April 30, 2027",
  timeStrAr = "05:00 مساءً",
  timeStrEn = "05:00 PM",
  accentColor = "#C9AE74",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_spring_garden_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: SpringGardenWeddingShowcaseProps) {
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
  const goldAccent = accentColor || "#C9AE74";
  const hasVideo = Boolean(heroVideoUrl);
  const activeLightboxPhoto = lightboxIdx !== null ? SPRING_GALLERY[lightboxIdx] : undefined;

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
    setLightboxIdx((i) => (i === null ? null : (i - 1 + SPRING_GALLERY.length) % SPRING_GALLERY.length));
  }, []);
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i + 1) % SPRING_GALLERY.length));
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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/spring-garden-wedding";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const handleWhatsAppShare = useCallback(() => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/spring-garden-wedding";
    const text = isAr
      ? `يسعدنا دعوتكم لحفل زفاف ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `You are joyfully invited to the wedding of ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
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
      data-testid="spring-garden-wedding-showcase"
      className={`relative w-full mx-auto overflow-hidden rounded-[2rem] border border-[#C9AE74]/40 bg-[#FBF7F1] text-[#3B392E] shadow-2xl shadow-[#7E8F72]/18 ${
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
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold bg-[#FBF7F1]/90 border border-[#7E8F72]/40 text-[#46543D] backdrop-blur-md hover:bg-white transition-colors"
              aria-label={isAr ? "إعادة الافتتاحية" : "Replay opening"}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-bold bg-[#FBF7F1]/90 border border-[#C9AE74]/45 text-[#4E5A43] backdrop-blur-md hover:bg-white transition-colors"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* STAGE 1: SUNSET OLIVE GARDEN COVER */}
      {!isOpened ? (
        <div
          className={`relative w-full min-h-[660px] flex flex-col justify-end overflow-hidden transition-all duration-500 ${
            isOpening ? "opacity-0 scale-[1.03]" : "opacity-100 scale-100"
          }`}
        >
          <img
            src={customPhotoUrl || SPRING_ASSETS.banquet}
            alt={isAr ? "مأدبة الغروب في حديقة الزيتون" : "Sunset Olive Garden Banquet"}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FBF7F1] via-[#FBF7F1]/45 to-[#3B392E]/20" />

          <div className="relative z-10 p-6 sm:p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#7E8F72]/45 bg-[#EEE5D9]/90 text-[11px] font-bold tracking-wide text-[#46543D] backdrop-blur-sm">
              <Flower2 className="w-3.5 h-3.5 text-[#7E8F72]" />
              <span>{isAr ? "INVAILIX • حدائق الربيع" : "INVAILIX • Spring Garden Wedding"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight text-[#2F3126]">
              {isAr ? headlineAr : headlineEn}
            </h1>

            <p className="text-xs sm:text-sm max-w-[320px] mx-auto leading-relaxed font-medium text-[#5A594B]">
              {isAr ? `${dateStrAr} • ${venueAr}` : `${dateStrEn} • ${venueEn}`}
            </p>

            <SpringOliveRule color={goldAccent} />

            <div className="pt-1 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleOpenInvitation}
                style={{
                  background: `linear-gradient(135deg, #7E8F72 0%, ${goldAccent} 100%)`,
                }}
                className="w-full max-w-[270px] rounded-full px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-[#7E8F72]/35 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? "افتح دعوة حدائق الربيع" : "Open Garden Invitation"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* STAGE 2: FULL GARDEN WEDDING SUITE */
        <div className="space-y-0">
          {/* 1. HERO — Arched Royal Garden Frame + HD 9:16 Video Opener */}
          <section className="px-5 pt-14 pb-4 text-center space-y-4">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#7E8F72]/40 bg-[#EFF2EC] text-[11px] font-bold text-[#46543D]">
                <Heart className="w-3 h-3 text-[#C98A90]" />
                <span>{isAr ? titleAr : titleEn}</span>
              </div>
              <h2 className="text-3xl font-black leading-tight tracking-tight text-[#2F3126]">
                {isAr ? headlineAr : headlineEn}
              </h2>
              <p className="text-xs sm:text-sm font-medium max-w-[340px] mx-auto leading-relaxed text-[#5C5B4D]">
                {isAr ? poemAr : poemEn}
              </p>
              <div className="flex items-center justify-center gap-2 pt-0.5">
                {SPRING_SWATCHES.map((sw) => (
                  <span
                    key={sw.hex}
                    title={isAr ? sw.nameAr : sw.nameEn}
                    style={{ backgroundColor: sw.hex }}
                    className="w-4 h-4 rounded-full border border-[#C9AE74]/55 shadow-sm"
                  />
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[340px] p-1.5 rounded-t-[999px] rounded-b-[2rem] border border-[#C9AE74]/45 bg-white shadow-lg shadow-[#7E8F72]/15">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.65rem] bg-[#3B392E]">
                {isPlayingFilm && hasVideo ? (
                  <video
                    key={filmReplayKey}
                    src={heroVideoUrl || undefined}
                    poster={SPRING_ASSETS.arch}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setIsPlayingFilm(false)}
                    className="absolute inset-0 w-full h-full object-cover bg-black z-20"
                  />
                ) : (
                  <img
                    src={customPhotoUrl || SPRING_ASSETS.arch}
                    alt={isAr ? "العروسان تحت قوس الزهور" : "Couple Beneath the Floral Arch"}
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
                    className="absolute bottom-3 inset-x-0 mx-auto w-fit z-30 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-[#3B392E]/78 text-white border border-white/30 backdrop-blur-md hover:bg-[#3B392E] transition-colors shadow-md"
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
              <ChevronDown className="w-5 h-5 text-[#7E8F72] animate-bounce motion-reduce:animate-none" />
            </div>
          </section>

          {/* 2. COUNTDOWN & EVENT META */}
          <SpringReveal className="px-5 py-6">
            <div className="rounded-3xl border border-[#C9AE74]/35 bg-[#EEE5D9]/60 p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#6D6A54]">
                  {isAr ? "موعد يوم الربيع" : "Wedding Countdown"}
                </p>
                <p className="text-sm font-extrabold text-[#2F3126]">{isAr ? hostsAr : hostsEn}</p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { value: timeLeft.days, labelAr: "يوم", labelEn: "Days" },
                  { value: timeLeft.hours, labelAr: "ساعة", labelEn: "Hours" },
                  { value: timeLeft.minutes, labelAr: "دقيقة", labelEn: "Min" },
                  { value: timeLeft.seconds, labelAr: "ثانية", labelEn: "Sec" },
                ].map((item) => (
                  <div key={item.labelEn} className="rounded-2xl py-2.5 px-1 border border-[#7E8F72]/30 bg-[#FBF7F1]">
                    <div className="text-xl font-black tabular-nums leading-none text-[#2F3126]">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-semibold mt-1 text-[#636656]">
                      {isAr ? item.labelAr : item.labelEn}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                <div className="rounded-2xl p-3 border border-[#7E8F72]/25 bg-[#FBF7F1] flex items-start gap-2">
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5 text-[#7E8F72]" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#78745E]">{isAr ? "التاريخ" : "Date"}</div>
                    <div className="font-bold mt-0.5">{isAr ? dateStrAr : dateStrEn}</div>
                  </div>
                </div>
                <div className="rounded-2xl p-3 border border-[#C9AE74]/30 bg-[#FBF7F1] flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#C9AE74]" />
                  <div>
                    <div className="text-[10px] font-semibold text-[#78745E]">{isAr ? "الوقت" : "Time"}</div>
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
          </SpringReveal>

          {/* 3. COUPLE GARDEN WALK & GROOM PORTRAIT */}
          <SpringReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#7E8F72]/40 bg-[#EFF2EC] text-[10px] font-bold text-[#46543D]">
                <Heart className="w-3.5 h-3.5 text-[#C98A90]" />
                <span>{isAr ? "ألبوم الحديقة" : "Garden Album"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F3126]">
                {isAr ? "بين أشجار الزيتون وورود الربيع" : "Olive Trees & Spring Blooms"}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLightboxIdx(2)}
                className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-[#C9AE74]/35 shadow-sm group text-start"
              >
                <img
                  src={SPRING_ASSETS.couple}
                  alt={isAr ? "نزهة الصباح في بستان الورود" : "Sunlit Garden Stroll"}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/70 to-transparent text-white text-[10px] font-bold">
                  {isAr ? "نزهة البستان" : "Garden Stroll"}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx(3)}
                className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-[#C9AE74]/35 shadow-sm group text-start"
              >
                <img
                  src={SPRING_ASSETS.groom}
                  alt={isAr ? "بورتريه العريس تحت القوس" : "Groom Under the Rose Arch"}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/70 to-transparent text-white text-[10px] font-bold">
                  {isAr ? "العريس تحت القوس" : "Groom Portrait"}
                </div>
              </button>
            </div>
          </SpringReveal>

          {/* 4. POWDER-PINK RINGS & WAX SEAL DETAILS */}
          <SpringReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EBC3C5]/70 bg-[#FDF2F3] text-[10px] font-bold text-[#7D4B50]">
                <Gem className="w-3.5 h-3.5 text-[#C9AE74]" />
                <span>{isAr ? "تفاصيل الحفل" : "Botanical Details"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F3126]">
                {isAr ? "الخواتم وختم الشمع والورد" : "Powder-Pink Rings & Wax Seal"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(4)}
              className="relative block w-full aspect-[4/5] max-h-[370px] rounded-3xl overflow-hidden border border-[#EBC3C5]/50 shadow-sm group text-start"
            >
              <img
                src={SPRING_ASSETS.rings}
                alt={isAr ? "الخواتم وختم الشمع والورد" : "Powder-Pink Rings & Wax Seal"}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/20 to-transparent text-white flex items-end justify-between">
                <span className="text-xs font-extrabold">{isAr ? "تفاصيل الوردي الباودر والخوخ" : "Peach & Powder-Pink Details"}</span>
                <Maximize2 className="w-4 h-4 text-white/90" />
              </div>
            </button>
          </SpringReveal>

          {/* 5. 5-SCENE GALLERY */}
          <SpringReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C9AE74]/40 bg-[#EEE5D9] text-[10px] font-bold text-[#5C533D]">
                <Camera className="w-3.5 h-3.5 text-[#7E8F72]" />
                <span>{isAr ? "معرض حدائق الربيع" : "Spring Garden Gallery"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F3126]">{isAr ? "مشاهد الحفل" : "Garden Moments"}</h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {SPRING_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9AE74]/35 group text-start"
                >
                  <img
                    src={photo.src}
                    alt={isAr ? photo.captionAr : photo.captionEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/75 to-transparent">
                    <span className="block text-[9px] font-bold text-white line-clamp-1">
                      {isAr ? photo.captionAr : photo.captionEn}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </SpringReveal>

          {/* 6. VENUE MAP */}
          <SpringReveal className="px-5 pb-6 space-y-3">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#7E8F72]/35 bg-[#EFF2EC] text-[10px] font-bold text-[#46543D]">
                <MapIcon className="w-3.5 h-3.5 text-[#C9AE74]" />
                <span>{isAr ? "موقع الحفل" : "Venue & Directions"}</span>
              </div>
              <h3 className="text-xl font-black text-[#2F3126]">{isAr ? venueAr : venueEn}</h3>
              <p className="text-xs text-[#5C5B4D]">{isAr ? cityAr : cityEn}</p>
            </div>
            <VenueRouteMapCard
              venueName={isAr ? venueAr : venueEn}
              cityName={isAr ? cityAr : cityEn}
              locale={isAr ? "ar" : "en"}
              variant="ivory"
              accentColor={goldAccent}
            />
          </SpringReveal>

          {/* 7. RSVP */}
          <SpringReveal className="px-5 pb-6">
            <div className="rounded-3xl border border-[#C9AE74]/35 bg-[#EEE5D9]/60 p-5 space-y-4 shadow-sm">
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#7E8F72]/35 bg-[#FBF7F1] text-[10px] font-bold text-[#46543D]">
                  <Flower2 className="w-3.5 h-3.5 text-[#7E8F72]" />
                  <span>{isAr ? "تأكيد الحضور" : "RSVP"}</span>
                </div>
                <h3 className="text-xl font-black text-[#2F3126]">
                  {isAr ? "يسعدنا حضوركم ومشاركتنا الفرحة" : "Kindly Confirm Your Attendance"}
                </h3>
              </div>

              {rsvpSubmitted ? (
                <div className="rounded-2xl border border-[#7E8F72]/55 bg-[#FBF7F1] p-4 text-center space-y-3 text-[#3E4C36]">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-[#7E8F72]" />
                  <div className="text-sm font-black">
                    {isAr ? "تم تأكيد حضورك في حفل حدائق الربيع!" : "Your Spring Garden pass is confirmed!"}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-bold">
                    <QrCode className="w-4 h-4 text-[#C9AE74]" />
                    <span className="tabular-nums">INV-SPRING-2027</span>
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
                      placeholder={isAr ? "مثال: عائلة آل منصور" : "e.g., Mansour Family"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#C9AE74]/35 bg-[#FBF7F1] text-[#3B392E] outline-none focus:ring-2 focus:ring-[#7E8F72]/40"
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
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#C9AE74]/35 bg-[#FBF7F1] text-[#3B392E] outline-none"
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
                        className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#C9AE74]/35 bg-[#FBF7F1] text-[#3B392E] outline-none"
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
                      placeholder={isAr ? "بارك الله لكما وبارك عليكما!" : "Wishing you endless love and sunlit days!"}
                      className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#C9AE74]/35 bg-[#FBF7F1] text-[#3B392E] outline-none focus:ring-2 focus:ring-[#7E8F72]/40"
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      background: `linear-gradient(135deg, #7E8F72 0%, ${goldAccent} 100%)`,
                    }}
                    className="w-full rounded-full py-3 text-xs font-black text-white shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    {isAr ? "تأكيد الحضور وإصدار البطاقة" : "Confirm RSVP & Issue Pass"}
                  </button>
                </form>
              )}
            </div>
          </SpringReveal>

          {/* 8. CLOSING SUNSET BANQUET VISTA */}
          <section className="relative min-h-[430px] flex flex-col justify-end overflow-hidden">
            <img
              src={SPRING_ASSETS.banquet}
              alt={isAr ? "مأدبة الغروب في حديقة الزيتون" : "Sunset Olive Garden Banquet"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2F3126] via-[#2F3126]/45 to-transparent" />
            <div className="relative z-10 p-6 text-center space-y-4 text-white">
              <SpringOliveRule color="#E8CFA0" />
              <h3 className="text-2xl font-black leading-tight">
                {isAr ? "بانتظاركم تحت أضواء الحديقة" : "Celebrating Beneath the Olive Trees"}
              </h3>
              <p className="text-xs text-white/85 max-w-[300px] mx-auto">
                {isAr ? `${hostsAr} • ${venueAr}` : `${hostsEn} • ${venueEn}`}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-[#EFCBB3] text-[#2F3126] hover:brightness-105 transition-all"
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
                INVAILIX • SPRING GARDEN WEDDING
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
                  {lightboxIdx + 1} / {SPRING_GALLERY.length}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
