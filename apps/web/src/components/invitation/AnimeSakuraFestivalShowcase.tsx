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
  Gift,
  Flower2,
  Lamp,
  Play,
  Square,
  Cake,
  Map as MapIcon,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface CustomScheduleItem {
  time: string;
  title: string;
  sub: string;
}

export interface AnimeSakuraFestivalShowcaseProps {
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
  customSchedule?: CustomScheduleItem[];
  fontFamilyCss?: string;
  defaultPaperMode?: "sakura" | "moonlight";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

type FestivalStopId = "lanterns" | "cake" | "wishes";

interface SakuraPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const SAKURA_ASSETS = {
  entrance: "/images/templates/anime-sakura-festival/sakura-entrance.webp",
  characters: "/images/templates/anime-sakura-festival/sakura-characters.webp",
  cake: "/images/templates/anime-sakura-festival/sakura-cake.webp",
  bridge: "/images/templates/anime-sakura-festival/sakura-bridge.webp",
  tree: "/images/templates/anime-sakura-festival/sakura-tree.webp",
  village: "/images/templates/anime-sakura-festival/sakura-village.webp",
} as const;

const SAKURA_GALLERY: SakuraPhoto[] = [
  {
    id: "sakura-entrance",
    src: SAKURA_ASSETS.entrance,
    captionAr: "بوابة الساكورا والفوانيس",
    captionEn: "Sakura Torii Gate",
    subAr: "مدخل المهرجان المضاء بهلال الليل والفوانيس الملونة وأزهار الكرز",
    subEn: "Festival entrance beneath glowing lanterns, crescent moon, and blossoms",
  },
  {
    id: "sakura-characters",
    src: SAKURA_ASSETS.characters,
    captionAr: "أصدقاء المهرجان والبالونات",
    captionEn: "Festival Friends & Balloons",
    subAr: "أجواء البهجة والضحكات وبتلات الساكورا المتناثرة في شارع الاحتفال",
    subEn: "Joyful celebration amid drifting sakura petals and festival balloons",
  },
  {
    id: "sakura-cake",
    src: SAKURA_ASSETS.cake,
    captionAr: "كعكة الساكورا والهدايا",
    captionEn: "Sakura Cake & Gifts",
    subAr: "مائدة من ثلاث طبقات مزينة بالورود والحلويات والهدايا تحت الفوانيس",
    subEn: "Three-tier sakura cake, sweets, and wrapped gifts under the pergola",
  },
  {
    id: "sakura-bridge",
    src: SAKURA_ASSETS.bridge,
    captionAr: "الجسر الأحمر وقناة الأضواء",
    captionEn: "Red Bridge & Lantern Canal",
    subAr: "مسيرة الفوانيس المضيئة فوق القناة الهادئة نحو قلب القرية",
    subEn: "Crossing the glowing wooden bridge over reflections of paper lanterns",
  },
  {
    id: "sakura-tree",
    src: SAKURA_ASSETS.tree,
    captionAr: "شجرة الساكورا الكبرى",
    captionEn: "Giant Lantern Sakura Tree",
    subAr: "تجمع الأصدقاء والرفاق تحت الفوانيس المعلقة وأزهار الربيع المتفتحة",
    subEn: "Gathering beneath the luminous blossom canopy and hanging lanterns",
  },
  {
    id: "sakura-village",
    src: SAKURA_ASSETS.village,
    captionAr: "إطلالة قرية الساكورا تحت القمر",
    captionEn: "Moonlight Sakura Village",
    subAr: "مشهد بانورامي ساحر للقرية المضيئة والمسرح والفوانيس الطائرة",
    subEn: "Wide moonlight vista overlooking the festival stage and sky lanterns",
  },
];

const SAKURA_SWATCHES = [
  { hex: "#F9A8C9", nameAr: "وردي الساكورا", nameEn: "Sakura Pink" },
  { hex: "#7DD3FC", nameAr: "أزرق سماوي", nameEn: "Sky Blue" },
  { hex: "#C4B5FD", nameAr: "لافندر ناعم", nameEn: "Soft Lavender" },
  { hex: "#E6C073", nameAr: "ذهبي دافئ", nameEn: "Warm Gold" },
  { hex: "#A7E3C6", nameAr: "أخضر نعناعي", nameEn: "Mint Green" },
] as const;

/** Delicate 5-petal sakura divider with warm gold & sky-blue accents. */
function SakuraBlossomRule() {
  return (
    <svg
      viewBox="0 0 240 24"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[220px] h-6 mx-auto"
    >
      <path
        d="M12 12H92M148 12H228"
        stroke="url(#sakura-rule-grad)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <g transform="translate(120 12)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="0"
            cy="-5.2"
            rx="2.6"
            ry="4.2"
            fill="#F9A8C9"
            fillOpacity="0.92"
            stroke="#FFF9FC"
            strokeWidth="0.6"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r="2.2" fill="#E6C073" />
      </g>
      <circle cx="96" cy="12" r="2" fill="#C4B5FD" />
      <circle cx="144" cy="12" r="2" fill="#7DD3FC" />
      <defs>
        <linearGradient id="sakura-rule-grad" x1="12" y1="12" x2="228" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.2" />
          <stop offset="30%" stopColor="#F9A8C9" />
          <stop offset="50%" stopColor="#E6C073" />
          <stop offset="70%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#A7E3C6" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function SakuraReveal({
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
 * Original anime fantasy sakura festival invitation dedicated exclusively to
 * `anime-sakura-festival` (مهرجان الساكورا الأنمي).
 * Original characters only (no copyrighted IP). Includes optional heroVideoUrl
 * play/skip slot ready for a festival opener video when supplied.
 */
export function AnimeSakuraFestivalShowcase({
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
  dateStrAr = "9 أبريل 2027",
  dateStrEn = "April 9, 2027",
  timeStrAr = "05:00 مساءً",
  timeStrEn = "05:00 PM",
  accentColor = "#F9A8C9",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_anime_sakura_festival.mp4",
  customSchedule,
  fontFamilyCss,
  defaultPaperMode = "sakura",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: AnimeSakuraFestivalShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"sakura" | "moonlight">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [activeStop, setActiveStop] = useState<FestivalStopId>("lanterns");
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isMoon = paperMode === "moonlight";
  const isTablet = viewportMode === "tablet";
  const hasVideo = Boolean(heroVideoUrl);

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
    if (containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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
    setLightboxIdx((i) => (i === null ? null : (i - 1 + SAKURA_GALLERY.length) % SAKURA_GALLERY.length));
  }, []);
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i + 1) % SAKURA_GALLERY.length));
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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/anime-sakura-festival";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const handleWhatsAppShare = useCallback(() => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/anime-sakura-festival";
    const text = isAr
      ? `ندعوكم لحضور ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `You are invited to ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }, [isAr, headlineAr, headlineEn, dateStrAr, dateStrEn, venueAr, venueEn]);

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const primaryAccent = accentColor || "#F9A8C9";
  const shellBg = isMoon
    ? "bg-[#1A162D] text-[#FFF9FC]"
    : "bg-[#FFF9FC] text-[#35263D]";
  const cardSurface = isMoon
    ? "bg-[#241E3D]/85 border-[#C4B5FD]/25 text-[#FFF9FC]"
    : "bg-white/90 border-[#F9A8C9]/35 text-[#35263D]";
  const mutedText = isMoon ? "text-[#E2D9F3]/80" : "text-[#6D5675]";
  const badgeSurface = isMoon
    ? "bg-[#F9A8C9]/15 border-[#F9A8C9]/40 text-[#FCE7F3]"
    : "bg-[#FFF0F6] border-[#F9A8C9]/55 text-[#9D3B68]";

  const festivalStops: Array<{
    id: FestivalStopId;
    titleAr: string;
    titleEn: string;
    timeAr: string;
    timeEn: string;
    descAr: string;
    descEn: string;
    accent: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "lanterns",
      titleAr: "موكب الفوانيس والجسر",
      titleEn: "Lantern Parade & Bridge",
      timeAr: "05:30 مساءً",
      timeEn: "05:30 PM",
      descAr: "نبدأ جولتنا عبر الجسر الأحمر المضيء فوق القناة مع توزيع الفوانيس الملونة والتقاط الصور التذكارية بين أزهار الكرز.",
      descEn: "Begin across the illuminated red bridge over the lantern canal with keepsake lights and photos beneath blooming sakura.",
      accent: "#7DD3FC",
      icon: <Lamp className="w-4 h-4" />,
    },
    {
      id: "cake",
      titleAr: "كعكة الساكورا والحلويات",
      titleEn: "Sakura Cake & Tea Table",
      timeAr: "06:45 مساءً",
      timeEn: "06:45 PM",
      descAr: "لحظة تقطيع كعكة المهرجان المكونة من ثلاث طبقات مع الحلويات الوردية والهدايا الصغيرة لجميع الضيوف الصغار.",
      descEn: "Cutting the three-tier sakura blossom cake alongside pastel confections and wrapped treats for every young guest.",
      accent: "#F9A8C9",
      icon: <Cake className="w-4 h-4" />,
    },
    {
      id: "wishes",
      titleAr: "إطلاق الأمنيات تحت القمر",
      titleEn: "Moonlight Wishes Finale",
      timeAr: "08:00 مساءً",
      timeEn: "08:00 PM",
      descAr: "نختم الأمسية بكتابة الأمنيات الجميلة ومشاهدة أضواء القرية تتلألأ تحت القمر الكامل وأغاني الربيع الهادئة.",
      descEn: "Close the evening by sharing heartfelt wishes beneath the glowing canopy and panoramic moonlight village skyline.",
      accent: "#E6C073",
      icon: <Flower2 className="w-4 h-4" />,
    },
  ];

  const activeStopData = festivalStops.find((s) => s.id === activeStop) ?? festivalStops[0]!;
  const activeLightboxPhoto = lightboxIdx !== null ? SAKURA_GALLERY[lightboxIdx] : undefined;

  const defaultScheduleRows = [
    {
      timeAr: "05:00 م",
      timeEn: "05:00 PM",
      titleAr: "الاستقبال عند بوابة الساكورا",
      titleEn: "Welcome at the Sakura Gate",
      subAr: "صور فورية وتوزيع أكاليل الأزهار والفوانيس الورقية",
      subEn: "Instant portraits, blossom crowns, and paper lanterns",
    },
    {
      timeAr: "05:45 م",
      timeEn: "05:45 PM",
      titleAr: "مغامرة الجسر والألعاب الخيالية",
      titleEn: "Bridge Walk & Fantasy Games",
      subAr: "محطات تلوين وصنع بطاقات الأنمي وألعاب جماعية لطيفة",
      subEn: "Craft stations, anime keepsake cards, and joyful group games",
    },
    {
      timeAr: "06:45 م",
      timeEn: "06:45 PM",
      titleAr: "مراسم كعكة الساكورا والهدايا",
      titleEn: "Sakura Cake & Gift Moment",
      subAr: "تقطيع الكعكة الوردية وتقديم الهدايا التذكارية",
      subEn: "Three-tier cake ceremony and keepsake gift boxes",
    },
    {
      timeAr: "08:00 م",
      timeEn: "08:00 PM",
      titleAr: "أمسية شجرة الفوانيس والختام",
      titleEn: "Lantern Tree & Closing Vista",
      subAr: "أجواء موسيقية هادئة وصورة جماعية تحت القمر",
      subEn: "Gentle melodies and group portrait beneath the moonlit sky",
    },
  ];

  const scheduleRows =
    customSchedule && customSchedule.some((s) => s.title.trim() || s.time.trim() || s.sub.trim())
      ? customSchedule
          .filter((s) => s.title.trim() || s.time.trim() || s.sub.trim())
          .map((s) => ({
            timeAr: s.time.trim() || "05:00 م",
            timeEn: s.time.trim() || "05:00 PM",
            titleAr: s.title.trim() || (isAr ? "فقرة الحفل" : "Event Session"),
            titleEn: s.title.trim() || "Event Session",
            subAr: s.sub.trim(),
            subEn: s.sub.trim(),
          }))
      : defaultScheduleRows;

  const effectiveFont = fontFamilyCss || "inherit";

  return (
    <div
      ref={containerRef}
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: effectiveFont }}
      className={`relative w-full mx-auto overflow-hidden rounded-[2rem] border shadow-2xl transition-colors duration-500 ${
        isTablet ? "max-w-[740px]" : "max-w-[440px]"
      } ${shellBg} ${isMoon ? "border-[#C4B5FD]/30 shadow-[#120E22]/70" : "border-[#F9A8C9]/45 shadow-[#E9B8CE]/35"}`}
    >
      {/* Floating top utility bar */}
      <div className="absolute top-3 inset-x-3 z-40 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setPaperMode((m) => (m === "sakura" ? "moonlight" : "sakura"))}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold border backdrop-blur-md transition-colors ${
              isMoon
                ? "bg-[#241E3D]/80 border-[#C4B5FD]/40 text-[#FFF9FC] hover:bg-[#312854]"
                : "bg-white/85 border-[#F9A8C9]/55 text-[#5D2A49] hover:bg-white"
            }`}
            aria-label={isAr ? "تبديل الإضاءة" : "Toggle atmosphere"}
          >
            {isMoon ? <Sun className="w-3.5 h-3.5 text-[#E6C073]" /> : <Moon className="w-3.5 h-3.5 text-[#8B5CF6]" />}
            <span>{isMoon ? (isAr ? "نهار الساكورا" : "Sakura Day") : isAr ? "ليلة الفوانيس" : "Moonlight"}</span>
          </button>
          {isOpened && (
            <button
              type="button"
              onClick={handleReplay}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold border backdrop-blur-md transition-colors ${
                isMoon
                  ? "bg-[#241E3D]/80 border-[#C4B5FD]/35 text-[#FDE68A]"
                  : "bg-white/85 border-[#E6C073]/55 text-[#7A5418]"
              }`}
              aria-label={isAr ? "إعادة البوابة" : "Replay gate"}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className={`pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-bold border backdrop-blur-md transition-colors ${
            isMoon
              ? "bg-[#241E3D]/80 border-[#7DD3FC]/40 text-[#E0F2FE] hover:bg-[#312854]"
              : "bg-white/85 border-[#7DD3FC]/55 text-[#1E5670] hover:bg-white"
          }`}
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* ================================================================
          STAGE 1: SAKURA TORII ENTRANCE COVER
      ================================================================ */}
      {!isOpened ? (
        <div
          className={`relative w-full min-h-[660px] flex flex-col justify-end overflow-hidden transition-all duration-500 ${
            isOpening ? "opacity-0 scale-[1.03]" : "opacity-100 scale-100"
          }`}
        >
          <img
            src={customPhotoUrl || SAKURA_ASSETS.entrance}
            alt={isAr ? "بوابة مهرجان الساكورا" : "Sakura Festival Entrance Gate"}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className={`absolute inset-0 ${
              isMoon
                ? "bg-gradient-to-t from-[#1A162D] via-[#1A162D]/50 to-[#1A162D]/30"
                : "bg-gradient-to-t from-[#FFF9FC] via-[#FFF9FC]/40 to-[#35263D]/25"
            }`}
          />

          {/* Soft pastel corner glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 20% 18%, rgba(249,168,201,0.28), transparent 44%), radial-gradient(circle at 82% 22%, rgba(125,211,252,0.26), transparent 42%)",
            }}
          />

          <div className="relative z-10 p-6 sm:p-8 text-center space-y-4">
            <div className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-[11px] font-bold tracking-wide backdrop-blur-sm ${badgeSurface}`}>
              <Sparkles className="w-3.5 h-3.5" style={{ color: primaryAccent }} />
              <span>{isAr ? "INVAILIX • مهرجان الساكورا الأنمي" : "INVAILIX • Anime Sakura Festival"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight drop-shadow-sm">
              {isAr ? headlineAr : headlineEn}
            </h1>

            <p className={`text-xs sm:text-sm max-w-[320px] mx-auto leading-relaxed font-medium ${mutedText}`}>
              {isAr ? `${dateStrAr} • ${venueAr}` : `${dateStrEn} • ${venueEn}`}
            </p>

            <SakuraBlossomRule />

            <div className="pt-2 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={handleOpenInvitation}
                style={{
                  background: `linear-gradient(135deg, ${primaryAccent} 0%, #C4B5FD 55%, #7DD3FC 100%)`,
                }}
                className="w-full max-w-[270px] rounded-full px-6 py-3.5 text-sm font-black text-[#2B1B33] shadow-lg shadow-[#F9A8C9]/45 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Flower2 className="w-4 h-4" />
                <span>{isAr ? "افتح بوابة المهرجان" : "Open Festival Gate"}</span>
              </button>
              <span className={`text-[11px] font-medium ${mutedText}`}>
                {isAr ? "نسخة فنية أصلية • ألوان الربيع والفوانيس" : "Original anime art • Pastel spring lanterns"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================
           STAGE 2: FULL INVITATION SUITE
        ================================================================ */
        <div className="space-y-0">
          {/* 1. HERO SECTION — Arched Sakura Frame + Optional Video Slot */}
          <section className="px-5 pt-14 pb-4 text-center space-y-4">
            <div className="space-y-2.5">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${badgeSurface}`}>
                <Sparkles className="w-3 h-3" />
                <span>{isAr ? titleAr : titleEn}</span>
              </div>
              <h2 className="text-3xl font-black leading-tight tracking-tight">
                {isAr ? headlineAr : headlineEn}
              </h2>
              <p className={`text-xs sm:text-sm font-medium max-w-[340px] mx-auto leading-relaxed ${mutedText}`}>
                {isAr ? poemAr : poemEn}
              </p>
              <div className="flex items-center justify-center gap-2 pt-0.5">
                {SAKURA_SWATCHES.map((sw) => (
                  <span
                    key={sw.hex}
                    title={isAr ? sw.nameAr : sw.nameEn}
                    style={{ backgroundColor: sw.hex }}
                    className="w-4 h-4 rounded-full border-2 border-white/85 shadow-sm"
                  />
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[340px] p-1.5 rounded-t-[999px] rounded-b-[2rem] border border-[#F9A8C9]/55 bg-white/85 shadow-lg shadow-[#F9A8C9]/20">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.65rem] bg-[#1A162D]">
                {isPlayingFilm && hasVideo ? (
                  <video
                    key={filmReplayKey}
                    ref={videoRef}
                    src={heroVideoUrl || undefined}
                    poster={SAKURA_ASSETS.characters}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setIsPlayingFilm(false)}
                    className="absolute inset-0 w-full h-full object-cover bg-black z-20"
                  />
                ) : (
                  <img
                    src={customPhotoUrl || SAKURA_ASSETS.characters}
                    alt={isAr ? "شخصيات مهرجان الساكورا" : "Anime Sakura Festival Characters"}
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
                    className="absolute bottom-3 inset-x-0 mx-auto w-fit z-30 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-black/65 text-white border border-white/30 backdrop-blur-md hover:bg-black/85 transition-colors shadow-md"
                  >
                    {isPlayingFilm ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {isPlayingFilm
                        ? isAr ? "تخطي الفيديو" : "Skip Video"
                        : isAr ? "تشغيل فيديو الافتتاح" : "Play Opening Film"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-0.5 flex justify-center">
              <ChevronDown className={`w-5 h-5 animate-bounce motion-reduce:animate-none ${mutedText}`} />
            </div>
          </section>

          {/* 2. EVENT META & LIVE COUNTDOWN */}
          <SakuraReveal className="px-5 py-6">
            <div className={`rounded-3xl border p-5 space-y-4 backdrop-blur-sm ${cardSurface}`}>
              <div className="text-center space-y-1">
                <p className={`text-[11px] font-bold tracking-wider uppercase ${mutedText}`}>
                  {isAr ? "موعد المهرجان" : "Festival Countdown"}
                </p>
                <p className="text-sm font-extrabold">{isAr ? hostsAr : hostsEn}</p>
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
                    className={`rounded-2xl py-2.5 px-1 border ${
                      isMoon
                        ? "bg-[#1A162D]/80 border-[#C4B5FD]/25"
                        : "bg-[#FFF0F6]/85 border-[#F9A8C9]/35"
                    }`}
                  >
                    <div className="text-xl font-black tabular-nums leading-none">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className={`text-[10px] font-semibold mt-1 ${mutedText}`}>
                      {isAr ? item.labelAr : item.labelEn}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                <div className={`rounded-2xl p-3 border flex items-start gap-2 ${isMoon ? "bg-[#1A162D]/60 border-[#7DD3FC]/25" : "bg-[#F0F9FF] border-[#7DD3FC]/35"}`}>
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5 text-[#38BDF8]" />
                  <div>
                    <div className={`text-[10px] font-semibold ${mutedText}`}>{isAr ? "التاريخ" : "Date"}</div>
                    <div className="font-bold mt-0.5">{isAr ? dateStrAr : dateStrEn}</div>
                  </div>
                </div>
                <div className={`rounded-2xl p-3 border flex items-start gap-2 ${isMoon ? "bg-[#1A162D]/60 border-[#E6C073]/25" : "bg-[#FFFBEB] border-[#E6C073]/40"}`}>
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#D4A03E]" />
                  <div>
                    <div className={`text-[10px] font-semibold ${mutedText}`}>{isAr ? "الوقت" : "Time"}</div>
                    <div className="font-bold mt-0.5">{isAr ? timeStrAr : timeStrEn}</div>
                  </div>
                </div>
              </div>

              <AddToCalendar
                title={isAr ? headlineAr : headlineEn}
                description={isAr ? poemAr : poemEn}
                location={`${isAr ? venueAr : venueEn} — ${isAr ? cityAr : cityEn}`}
                startDateTime={eventDate}
                primaryColor={primaryAccent}
              />
            </div>
          </SakuraReveal>

          {/* 3. CAKE & CELEBRATION TIMELINE */}
          <SakuraReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${badgeSurface}`}>
                <Cake className="w-3.5 h-3.5" />
                <span>{isAr ? "ركن الاحتفال والكعكة" : "Cake & Celebration"}</span>
              </div>
              <h3 className="text-xl font-black">{isAr ? "برنامج الأمسية الوردية" : "Spring Evening Program"}</h3>
            </div>

            <div className={`rounded-3xl overflow-hidden border ${cardSurface}`}>
              <button
                type="button"
                onClick={() => setLightboxIdx(2)}
                className="relative block w-full aspect-[4/5] max-h-[380px] overflow-hidden group text-start"
              >
                <img
                  src={SAKURA_ASSETS.cake}
                  alt={isAr ? "كعكة الساكورا والهدايا" : "Sakura Cake and Gifts"}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent text-white flex items-end justify-between gap-2">
                  <div>
                    <div className="text-sm font-black">{isAr ? "كعكة الساكورا والهدايا" : "Sakura Cake & Gifts"}</div>
                    <div className="text-[11px] text-white/85">{isAr ? "اضغط للتكبير" : "Tap to enlarge"}</div>
                  </div>
                  <Maximize2 className="w-4 h-4 shrink-0 text-white/90" />
                </div>
              </button>

              <div className="p-4 space-y-3">
                {scheduleRows.map((row, idx) => (
                  <div
                    key={row.timeEn}
                    className={`flex items-start gap-3 ${
                      idx !== scheduleRows.length - 1
                        ? isMoon ? "pb-3 border-b border-white/10" : "pb-3 border-b border-[#F9A8C9]/25"
                        : ""
                    }`}
                  >
                    <span
                      className={`shrink-0 rounded-xl px-2.5 py-1 text-[10px] font-black tabular-nums border ${
                        isMoon
                          ? "bg-[#F9A8C9]/15 border-[#F9A8C9]/35 text-[#FCE7F3]"
                          : "bg-[#FFF0F6] border-[#F9A8C9]/45 text-[#9D3B68]"
                      }`}
                    >
                      {isAr ? row.timeAr : row.timeEn}
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-xs font-extrabold">{isAr ? row.titleAr : row.titleEn}</div>
                      <div className={`text-[11px] leading-relaxed ${mutedText}`}>{isAr ? row.subAr : row.subEn}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SakuraReveal>

          {/* 4. INTERACTIVE BRIDGE & LANTERN ADVENTURE */}
          <SakuraReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${badgeSurface}`}>
                <Lamp className="w-3.5 h-3.5" />
                <span>{isAr ? "رحلة القرية والفوانيس" : "Lantern Village Quest"}</span>
              </div>
              <h3 className="text-xl font-black">{isAr ? "محطات المغامرة التفاعلية" : "Interactive Festival Stops"}</h3>
            </div>

            <div className={`rounded-3xl overflow-hidden border ${cardSurface}`}>
              <button
                type="button"
                onClick={() => setLightboxIdx(3)}
                className="relative block w-full aspect-[4/5] max-h-[340px] overflow-hidden group text-start"
              >
                <img
                  src={SAKURA_ASSETS.bridge}
                  alt={isAr ? "الجسر الأحمر وقناة الفوانيس" : "Red Bridge & Lantern Canal"}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent text-white flex items-end justify-between">
                  <span className="text-xs font-extrabold">{isAr ? "الجسر الأحمر وقناة الأضواء" : "Red Bridge & Lantern Canal"}</span>
                  <Maximize2 className="w-4 h-4 text-white/90" />
                </div>
              </button>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {festivalStops.map((stop) => {
                    const active = stop.id === activeStop;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => setActiveStop(stop.id)}
                        style={active ? { borderColor: stop.accent } : undefined}
                        className={`rounded-2xl px-2 py-2.5 text-[11px] font-bold border transition-all flex flex-col items-center gap-1 ${
                          active
                            ? isMoon
                              ? "bg-[#312854] text-white shadow-sm"
                              : "bg-[#FFF0F6] text-[#5D2A49] shadow-sm"
                            : isMoon
                              ? "bg-[#1A162D]/50 border-white/10 text-white/70"
                              : "bg-white/70 border-[#F9A8C9]/25 text-[#6D5675]"
                        }`}
                      >
                        <span style={{ color: stop.accent }}>{stop.icon}</span>
                        <span className="line-clamp-1">{isAr ? stop.timeAr : stop.timeEn}</span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`rounded-2xl p-3.5 border space-y-1 ${
                    isMoon ? "bg-[#1A162D]/70 border-[#C4B5FD]/25" : "bg-[#FFF9FC] border-[#F9A8C9]/35"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black">{isAr ? activeStopData.titleAr : activeStopData.titleEn}</span>
                    <span className={`text-[10px] font-bold ${mutedText}`}>
                      {isAr ? activeStopData.timeAr : activeStopData.timeEn}
                    </span>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${mutedText}`}>
                    {isAr ? activeStopData.descAr : activeStopData.descEn}
                  </p>
                </div>
              </div>
            </div>
          </SakuraReveal>

          {/* 5. GIANT SAKURA TREE ATMOSPHERE & 6-PHOTO GALLERY */}
          <SakuraReveal className="px-5 pb-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${badgeSurface}`}>
                <Camera className="w-3.5 h-3.5" />
                <span>{isAr ? "أجواء المهرجان والمعرض" : "Atmosphere & Gallery"}</span>
              </div>
              <h3 className="text-xl font-black">{isAr ? "تحت شجرة الساكورا المضيئة" : "Under the Glowing Sakura Tree"}</h3>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(4)}
              className={`relative block w-full aspect-[4/5] max-h-[360px] rounded-3xl overflow-hidden border group text-start ${cardSurface}`}
            >
              <img
                src={SAKURA_ASSETS.tree}
                alt={isAr ? "شجرة الساكورا والفوانيس" : "Giant Lantern Sakura Tree"}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transform-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent text-white flex items-end justify-between">
                <div>
                  <div className="text-sm font-black">{isAr ? "شجرة الساكورا الكبرى" : "Giant Lantern Sakura Tree"}</div>
                  <div className="text-[11px] text-white/85">{isAr ? "6 صور حصرية — اضغط للتصفح" : "6 original scenes — tap to browse"}</div>
                </div>
                <Maximize2 className="w-4 h-4 text-white/90" />
              </div>
            </button>

            <div className="grid grid-cols-3 gap-2">
              {SAKURA_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`relative aspect-[3/4] rounded-2xl overflow-hidden border group ${
                    isMoon ? "border-[#C4B5FD]/25" : "border-[#F9A8C9]/35"
                  }`}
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
          </SakuraReveal>

          {/* 6. VENUE MAP */}
          <SakuraReveal className="px-5 pb-6 space-y-3">
            <div className="text-center space-y-1">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${badgeSurface}`}>
                <MapIcon className="w-3.5 h-3.5" />
                <span>{isAr ? "موقع الحفل" : "Venue & Directions"}</span>
              </div>
              <h3 className="text-xl font-black">{isAr ? venueAr : venueEn}</h3>
              <p className={`text-xs ${mutedText}`}>{isAr ? cityAr : cityEn}</p>
            </div>
            <VenueRouteMapCard
              venueName={isAr ? venueAr : venueEn}
              cityName={isAr ? cityAr : cityEn}
              locale={isAr ? "ar" : "en"}
              variant={isMoon ? "dark" : "ivory"}
              accentColor={primaryAccent}
            />
          </SakuraReveal>

          {/* 7. RSVP PASS */}
          <SakuraReveal className="px-5 pb-6">
            <div className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
              <div className="text-center space-y-1">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${badgeSurface}`}>
                  <Gift className="w-3.5 h-3.5" />
                  <span>{isAr ? "تأكيد الحضور" : "RSVP Pass"}</span>
                </div>
                <h3 className="text-xl font-black">{isAr ? "احجز مكانك في المهرجان" : "Reserve Your Festival Pass"}</h3>
              </div>

              {rsvpSubmitted ? (
                <div
                  className={`rounded-2xl border p-4 text-center space-y-3 ${
                    isMoon ? "bg-[#1A162D]/80 border-[#A7E3C6]/45" : "bg-[#ECFDF5] border-[#A7E3C6]/75 text-[#14532D]"
                  }`}
                >
                  <CheckCircle2 className="w-8 h-8 mx-auto text-[#10B981]" />
                  <div className="text-sm font-black">
                    {isAr ? "تم تأكيد حضورك في مهرجان الساكورا!" : "Your Sakura Festival pass is confirmed!"}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-bold">
                    <QrCode className="w-4 h-4" />
                    <span className="tabular-nums">INV-SAKURA-2027</span>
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
                    <label className="text-[11px] font-bold">{isAr ? "اسم الضيف أو العائلة" : "Guest / Family Name"}</label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "مثال: عائلة سارة" : "e.g., Hana's Family"}
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs border outline-none focus:ring-2 focus:ring-[#F9A8C9]/50 ${
                        isMoon ? "bg-[#1A162D] border-[#C4B5FD]/30 text-white" : "bg-white border-[#F9A8C9]/45 text-[#35263D]"
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{isAr ? "عدد الحضور" : "Guests"}</span>
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className={`w-full rounded-xl px-3 py-2.5 text-xs border outline-none ${
                          isMoon ? "bg-[#1A162D] border-[#C4B5FD]/30 text-white" : "bg-white border-[#F9A8C9]/45 text-[#35263D]"
                        }`}
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold">{isAr ? "حالة الحضور" : "Status"}</label>
                      <select
                        value={attending}
                        onChange={(e) => setAttending(e.target.value as "yes" | "maybe" | "no")}
                        className={`w-full rounded-xl px-3 py-2.5 text-xs border outline-none ${
                          isMoon ? "bg-[#1A162D] border-[#C4B5FD]/30 text-white" : "bg-white border-[#F9A8C9]/45 text-[#35263D]"
                        }`}
                      >
                        <option value="yes">{isAr ? "سأحضر بكل سرور" : "Joyfully attending"}</option>
                        <option value="maybe">{isAr ? "ربما" : "Maybe"}</option>
                        <option value="no">{isAr ? "أعتذر" : "Unable to attend"}</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">{isAr ? "أمنية للمهرجان (اختياري)" : "Wish note (optional)"}</label>
                    <input
                      type="text"
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      placeholder={isAr ? "أجمل الأمنيات بيوم مليء بالفرح!" : "Wishing you a magical sakura day!"}
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs border outline-none focus:ring-2 focus:ring-[#F9A8C9]/50 ${
                        isMoon ? "bg-[#1A162D] border-[#C4B5FD]/30 text-white" : "bg-white border-[#F9A8C9]/45 text-[#35263D]"
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    style={{
                      background: `linear-gradient(135deg, ${primaryAccent} 0%, #C4B5FD 55%, #7DD3FC 100%)`,
                    }}
                    className="w-full rounded-full py-3 text-xs font-black text-[#2B1B33] shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    {isAr ? "تأكيد الحضور وإصدار البطاقة" : "Confirm RSVP & Issue Pass"}
                  </button>
                </form>
              )}
            </div>
          </SakuraReveal>

          {/* 8. CLOSING WIDE MOONLIGHT SAKURA VILLAGE VISTA */}
          <section className="relative min-h-[420px] flex flex-col justify-end overflow-hidden">
            <img
              src={SAKURA_ASSETS.village}
              alt={isAr ? "إطلالة قرية الساكورا تحت القمر" : "Moonlight Sakura Village Vista"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A162D] via-[#1A162D]/45 to-transparent" />

            <div className="relative z-10 p-6 text-center space-y-4 text-white">
              <SakuraBlossomRule />
              <h3 className="text-2xl font-black leading-tight">
                {isAr ? "بانتظاركم تحت قمر الساكورا" : "See You Beneath the Sakura Moon"}
              </h3>
              <p className="text-xs text-white/85 max-w-[300px] mx-auto">
                {isAr ? `${hostsAr} • ${venueAr}` : `${hostsEn} • ${venueEn}`}
              </p>

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-[#A7E3C6] text-[#113A2A] hover:brightness-105 transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة واتساب" : "WhatsApp"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-white/15 border border-white/30 text-white backdrop-blur-md hover:bg-white/25 transition-all"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#A7E3C6]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                </button>
              </div>

              <div className="pt-2 text-[10px] tracking-[0.2em] uppercase text-white/60 font-semibold">
                INVAILIX • ANIME SAKURA FESTIVAL
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Portal Lightbox */}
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
                  {lightboxIdx + 1} / {SAKURA_GALLERY.length}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
