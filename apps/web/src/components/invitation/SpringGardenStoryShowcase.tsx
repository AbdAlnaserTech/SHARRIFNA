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
  ZoomIn,
  ZoomOut,
  Users,
  Heart,
  Flower2,
  Play,
  Square,
  MapPin,
  Compass,
  Droplets,
  Gem,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface SpringGardenStoryShowcaseProps {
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

interface StoryPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const STORY_ASSETS = {
  greenhouse: "/images/templates/spring-garden-story/story-greenhouse.webp",
  meadow: "/images/templates/spring-garden-story/story-meadow.webp",
  groom: "/images/templates/spring-garden-story/story-groom.webp",
  bride: "/images/templates/spring-garden-story/story-bride.webp",
  reflection: "/images/templates/spring-garden-story/story-reflection.webp",
  rings: "/images/templates/spring-garden-story/story-rings.webp",
  aerial: "/images/templates/spring-garden-story/story-aerial.webp",
} as const;

const STORY_GALLERY: StoryPhoto[] = [
  {
    id: "story-greenhouse",
    src: STORY_ASSETS.greenhouse,
    captionAr: "البيت الزجاجي وبوابة الحديقة",
    captionEn: "The Glass Conservatory Gate",
    subAr: "بداية الرحلة تحت سقف الزجاج وأشعة الصباح المنسابة بين الأشجار",
    subEn: "Where the garden journey begins beneath sunlit glass arches",
  },
  {
    id: "story-meadow",
    src: STORY_ASSETS.meadow,
    captionAr: "مرج الأزهار البرية",
    captionEn: "Sunlit Wildflower Meadow",
    subAr: "لحظة فرح عفوية بين أزهار الربيع ونسمات الغروب الذهبية",
    subEn: "Joyful laughter drifting across wildflowers in golden light",
  },
  {
    id: "story-groom",
    src: STORY_ASSETS.groom,
    captionAr: "محطة القوس الحجري",
    captionEn: "Stone Olive Archway",
    subAr: "قوس حجر عتيق تتدلى فوقه أغصان الزيتون وأشعة الشمس",
    subEn: "Ancient stone archway crowned by sunlit olive branches",
  },
  {
    id: "story-bride",
    src: STORY_ASSETS.bride,
    captionAr: "محطة جدار الورود",
    captionEn: "Climbing Rose Wall",
    subAr: "جدار حجري تكسوه الورود الخوخية والوردية المغبرة",
    subEn: "Dusty-pink and peach climbing roses trailing over warm stone",
  },
  {
    id: "story-reflection",
    src: STORY_ASSETS.reflection,
    captionAr: "بركة الماء والانعكاس",
    captionEn: "Reflecting Lily Pond",
    subAr: "خطوات هادئة عند الغروب تنعكس على صفحة الماء الساكنة",
    subEn: "Evening steps mirrored gently across still garden water",
  },
  {
    id: "story-rings",
    src: STORY_ASSETS.rings,
    captionAr: "الخواتم والوردة الندية",
    captionEn: "Rings Inside a Dewy Rose",
    subAr: "خاتم الماس واللؤلؤ يحتضنه قلب وردة خوخية بقطرات الندى",
    subEn: "Gold and pearl rings nestled inside a dewy peach garden rose",
  },
  {
    id: "story-aerial",
    src: STORY_ASSETS.aerial,
    captionAr: "مشهد الحديقة عند الغروب",
    captionEn: "Sunset Aerial Estate",
    subAr: "إطلالة جوية للمسرح الدائري والبركة والبيت الزجاجي وموائد العشاء",
    subEn: "Aerial sunset vista over the stone amphitheater and reflecting pool",
  },
];

/** Minimal antique champagne-gold & olive botanical divider (zero emojis). */
function BotanicalTrailRule({ color = "#B89A62" }: { color?: string }) {
  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className="w-full max-w-[215px] h-6 mx-auto">
      <path d="M12 12H88M152 12H228" stroke={color} strokeOpacity="0.48" strokeWidth="1" strokeLinecap="round" />
      <path d="M100 12C106 7.5 113 7.5 120 12C113 16.5 106 16.5 100 12Z" fill="#6D7F61" fillOpacity="0.65" />
      <path d="M140 12C134 7.5 127 7.5 120 12C127 16.5 134 16.5 140 12Z" fill="#6D7F61" fillOpacity="0.65" />
      <circle cx="120" cy="12" r="3.4" fill="#D8A9A8" stroke="#F8F3EC" strokeWidth="1" />
    </svg>
  );
}

/** Illustrated hand-drawn garden walkway map SVG (unique to this template). */
function GardenPathIllustration({ isAr }: { isAr: boolean }) {
  const stops = [
    { x: 46, y: 158, num: "1", ar: "البوابة الزجاجية", en: "Conservatory" },
    { x: 118, y: 108, num: "2", ar: "قوس الزيتون", en: "Olive Arch" },
    { x: 204, y: 128, num: "3", ar: "بركة الماء", en: "Lily Pond" },
    { x: 274, y: 60, num: "4", ar: "منصة الغروب", en: "Amphitheater" },
  ];
  return (
    <svg
      viewBox="0 0 320 200"
      className="w-full h-auto rounded-2xl border border-[#B89A62]/35 bg-[#F2EDE3]"
      role="img"
      aria-label={isAr ? "خريطة مرسومة لمسار الحديقة" : "Hand-drawn garden walkway map"}
    >
      {/* Subtle meadow patches */}
      <ellipse cx="64" cy="54" rx="46" ry="26" fill="#6D7F61" fillOpacity="0.14" />
      <ellipse cx="268" cy="154" rx="48" ry="28" fill="#6D7F61" fillOpacity="0.16" />
      <ellipse cx="185" cy="48" rx="36" ry="20" fill="#D8A9A8" fillOpacity="0.18" />
      {/* Reflecting pond */}
      <rect x="176" y="138" width="60" height="22" rx="11" fill="#8EA8B5" fillOpacity="0.38" stroke="#6D7F61" strokeOpacity="0.3" />
      {/* Dashed hand-drawn winding path */}
      <path
        d="M46 158 C 72 138, 86 112, 118 108 C 154 104, 170 132, 204 128 C 238 124, 246 84, 274 60"
        fill="none"
        stroke="#B89A62"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      {/* Stop pins */}
      {stops.map((s) => (
        <g key={s.num}>
          <circle cx={s.x} cy={s.y} r="12" fill="#46543D" stroke="#F8F3EC" strokeWidth="2" />
          <text
            x={s.x}
            y={s.y + 4}
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#F8F3EC"
          >
            {s.num}
          </text>
          <text
            x={s.x}
            y={s.y + 26}
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#3A4032"
          >
            {isAr ? s.ar : s.en}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Smooth reveal honoring prefers-reduced-motion. */
function StoryReveal({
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
 * Bespoke interactive garden-journey wedding invitation dedicated exclusively
 * to `spring-garden-story` (حدائق الربيع التفاعلية).
 * Architecture is intentionally distinct from standard Hero->Grid->Meta layouts:
 * Conservatory Gate + Video -> Floral Arch Centerpiece -> Sequential Botanical Stations
 * -> Water Reflection Interlude -> Cinematic Zoom Ring Macro -> Garden Plaque Countdown
 * -> Hand-Drawn Garden Map -> Wooden Clipboard Paper RSVP -> Sunset Aerial Finale.
 */
export function SpringGardenStoryShowcase({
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
  dateStrAr = "7 مايو 2027",
  dateStrEn = "May 7, 2027",
  timeStrAr = "05:30 مساءً",
  timeStrEn = "05:30 PM",
  accentColor = "#B89A62",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_spring_garden_story.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: SpringGardenStoryShowcaseProps) {
  const isAr = locale === "ar";
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [activeStation, setActiveStation] = useState<0 | 1>(0);
  const [isZoomedRings, setIsZoomedRings] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [wishText, setWishText] = useState("");
  const [attending, setAttending] = useState<"yes" | "maybe" | "no">("yes");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isTablet = viewportMode === "tablet";
  const goldAccent = accentColor || "#B89A62";
  const hasVideo = Boolean(heroVideoUrl);
  const activeLightboxPhoto = lightboxIdx !== null ? STORY_GALLERY[lightboxIdx] : undefined;

  useEffect(() => {
    setMounted(true);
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

  const handleOpenGate = useCallback(() => {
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
    setLightboxIdx((i) => (i === null ? null : (i - 1 + STORY_GALLERY.length) % STORY_GALLERY.length));
  }, []);
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i === null ? null : (i + 1) % STORY_GALLERY.length));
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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/spring-garden-story";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const handleWhatsAppShare = useCallback(() => {
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/spring-garden-story";
    const text = isAr
      ? `ندعوكم لرحلة حب في ${titleAr} — ${headlineAr} | ${dateStrAr} في ${venueAr}\n${url}`
      : `Join our interactive garden wedding story — ${headlineEn} | ${dateStrEn} at ${venueEn}\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }, [isAr, titleAr, headlineAr, headlineEn, dateStrAr, dateStrEn, venueAr, venueEn]);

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
      data-testid="spring-garden-story-showcase"
      className={`relative w-full mx-auto overflow-hidden rounded-[2rem] border border-[#B89A62]/40 bg-[#F8F3EC] text-[#353A2E] shadow-2xl shadow-[#46543D]/20 ${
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
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold bg-[#F8F3EC]/90 border border-[#6D7F61]/45 text-[#3F4D36] backdrop-blur-md hover:bg-white transition-colors"
              aria-label={isAr ? "إعادة بوابة الحديقة" : "Replay gate"}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-bold bg-[#F8F3EC]/90 border border-[#B89A62]/50 text-[#46543D] backdrop-blur-md hover:bg-white transition-colors"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* ================================================================
          OPENING CHAPTER: CONSERVATORY GARDEN GATE + VIDEO OPENER
      ================================================================ */}
      {!isOpened ? (
        <div
          className={`relative w-full min-h-[680px] flex flex-col justify-end overflow-hidden transition-all duration-500 ${
            isOpening ? "opacity-0 scale-[1.03]" : "opacity-100 scale-100"
          }`}
        >
          {isPlayingFilm && hasVideo ? (
            <video
              key={filmReplayKey}
              src={heroVideoUrl || undefined}
              poster={STORY_ASSETS.greenhouse}
              autoPlay
              playsInline
              controls
              onEnded={() => setIsPlayingFilm(false)}
              className="absolute inset-0 w-full h-full object-cover bg-black z-20"
            />
          ) : (
            <img
              src={customPhotoUrl || STORY_ASSETS.greenhouse}
              alt={isAr ? "البيت الزجاجي وبوابة الحديقة" : "The Glass Conservatory Gate"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#242B20]/90 via-[#242B20]/30 to-[#242B20]/15" />

          <div className="relative z-30 p-6 sm:p-8 text-center space-y-4 text-[#F8F3EC]">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#E8CFA0]/55 bg-[#2F3A2A]/70 text-[11px] font-bold backdrop-blur-sm">
              <Flower2 className="w-3.5 h-3.5 text-[#E8CFA0]" />
              <span>{isAr ? "رحلة في حدائق الربيع" : "An Interactive Garden Journey"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              {isAr ? headlineAr : headlineEn}
            </h1>

            <p className="text-xs sm:text-sm max-w-[310px] mx-auto leading-relaxed text-[#E9E4D8]">
              {isAr ? `${dateStrAr} • ${venueAr}` : `${dateStrEn} • ${venueEn}`}
            </p>

            <BotanicalTrailRule color="#E8CFA0" />

            <div className="flex flex-col items-center gap-2.5 pt-1">
              {hasVideo && (
                <button
                  type="button"
                  onClick={handleToggleFilm}
                  className="w-full max-w-[265px] rounded-full px-5 py-2.5 text-xs font-bold border border-white/45 bg-black/45 text-white backdrop-blur-md hover:bg-black/65 transition-colors flex items-center justify-center gap-2"
                >
                  {isPlayingFilm ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {isPlayingFilm
                      ? isAr ? "تخطي الفيديو" : "Skip Film"
                      : isAr ? "شاهد فيلم البوابة" : "Play Opening Film"}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenGate}
                style={{
                  background: `linear-gradient(135deg, #6D7F61 0%, ${goldAccent} 100%)`,
                }}
                className="w-full max-w-[265px] rounded-full px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-black/30 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? "ابدأ الرحلة داخل الحديقة" : "Enter the Garden Story"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================
           OPENED GARDEN JOURNEY — 8 DISTINCT CHAPTERS
        ================================================================ */
        <div className="space-y-0">
          {/* CHAPTER 1: FLORAL ARCH MAIN CENTERPIECE */}
          <section className="px-5 pt-14 pb-6 text-center space-y-4">
            <div className="space-y-2">
              <span className="inline-block text-[10px] font-bold tracking-[0.22em] uppercase text-[#6D7F61]">
                {isAr ? "الفصل الأول • مرج الأزهار" : "Chapter I • The Meadow"}
              </span>
              <h2 className="text-3xl font-black tracking-tight text-[#2E3428]">
                {isAr ? headlineAr : headlineEn}
              </h2>
              <p className="text-xs sm:text-sm max-w-[330px] mx-auto leading-relaxed text-[#5C6050]">
                {isAr ? poemAr : poemEn}
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[335px] p-1.5 rounded-t-[999px] rounded-b-[2rem] border border-[#B89A62]/50 bg-[#FFFDF9] shadow-xl shadow-[#6D7F61]/15">
              <button
                type="button"
                onClick={() => setLightboxIdx(1)}
                className="relative block w-full aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.65rem]"
              >
                <img
                  src={customPhotoUrl || STORY_ASSETS.meadow}
                  alt={isAr ? "مرج الأزهار البرية" : "Sunlit Wildflower Meadow"}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700 motion-reduce:transform-none"
                />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-[#6D7F61]">
              <span>{isAr ? hostsAr : hostsEn}</span>
            </div>
          </section>

          {/* CHAPTER 2: SEQUENTIAL STORY STATIONS (DISTINCT BOTANICAL FRAMES) */}
          <StoryReveal className="px-5 py-6 space-y-5 bg-[#F1ECE2]/70 border-y border-[#B89A62]/20">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89A62]">
                {isAr ? "الفصل الثاني • محطات القصة" : "Chapter II • Story Stations"}
              </span>
              <h3 className="text-xl font-black text-[#2E3428]">
                {isAr ? "رحلة بين الحجر والورود" : "Walk Through Stone & Roses"}
              </h3>
            </div>

            <div className="flex items-center justify-center gap-2">
              {[
                { id: 0 as const, labelAr: "قوس الزيتون", labelEn: "Olive Arch" },
                { id: 1 as const, labelAr: "جدار الورود", labelEn: "Rose Wall" },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStation(st.id)}
                  className={`rounded-full px-4 py-1.5 text-[11px] font-bold border transition-all ${
                    activeStation === st.id
                      ? "bg-[#46543D] border-[#46543D] text-[#F8F3EC] shadow-sm"
                      : "bg-[#F8F3EC] border-[#B89A62]/40 text-[#46543D]"
                  }`}
                >
                  {isAr ? st.labelAr : st.labelEn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5">
              {/* Station A: Organic asymmetric leaf frame */}
              <div
                onClick={() => setActiveStation(0)}
                className={`flex items-center gap-4 p-3 rounded-3xl transition-all cursor-pointer ${
                  activeStation === 0 ? "bg-white/90 border border-[#6D7F61]/40 shadow-sm" : "opacity-75"
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx(2);
                  }}
                  className="shrink-0 w-32 aspect-[3/4] overflow-hidden rounded-tl-[3.25rem] rounded-br-[3.25rem] rounded-tr-xl rounded-bl-xl border-2 border-[#6D7F61]/35 shadow-md"
                >
                  <img
                    src={STORY_ASSETS.groom}
                    alt={isAr ? "محطة القوس الحجري" : "Stone Olive Archway"}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
                <div className="space-y-1.5 text-start">
                  <div className="text-[10px] font-bold text-[#6D7F61]">01</div>
                  <div className="text-sm font-black text-[#2E3428]">
                    {isAr ? "تحت قوس الزيتون" : "Beneath the Olive Arch"}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#5C6050]">
                    {isAr
                      ? "قوس حجري عتيق تظلله أغصان الزيتون، حيث تبدأ أولى خطوات الحكاية."
                      : "An ancient stone archway shaded by olive boughs where our walk begins."}
                  </p>
                </div>
              </div>

              {/* Station B: Soft botanical oval capsule frame */}
              <div
                onClick={() => setActiveStation(1)}
                className={`flex flex-row-reverse items-center gap-4 p-3 rounded-3xl transition-all cursor-pointer ${
                  activeStation === 1 ? "bg-white/90 border border-[#D8A9A8]/65 shadow-sm" : "opacity-75"
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx(3);
                  }}
                  className="shrink-0 w-32 aspect-[3/4] overflow-hidden rounded-[999px] border-2 border-[#D8A9A8]/70 shadow-md"
                >
                  <img
                    src={STORY_ASSETS.bride}
                    alt={isAr ? "محطة جدار الورود" : "Climbing Rose Wall"}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
                <div className="space-y-1.5 text-start">
                  <div className="text-[10px] font-bold text-[#B07A7A]">02</div>
                  <div className="text-sm font-black text-[#2E3428]">
                    {isAr ? "عند جدار الورود" : "By the Rose Wall"}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#5C6050]">
                    {isAr
                      ? "ورود خوخية ووردية مغبرة تتسلق الحجر الدافئ مع نسمات الربيع."
                      : "Dusty-pink and peach roses climbing warm stone in the spring breeze."}
                  </p>
                </div>
              </div>
            </div>
          </StoryReveal>

          {/* CHAPTER 3: WATER & REFLECTION TRANSITIONAL INTERLUDE */}
          <StoryReveal className="relative min-h-[340px] flex flex-col justify-end overflow-hidden">
            <img
              src={STORY_ASSETS.reflection}
              alt={isAr ? "بركة الماء والانعكاس" : "Reflecting Lily Pond"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#242B20]/90 via-[#242B20]/30 to-transparent" />
            <div className="relative z-10 p-6 text-center text-[#F8F3EC] space-y-2">
              <Droplets className="w-4 h-4 mx-auto text-[#E8CFA0]" />
              <p className="text-sm sm:text-base font-bold leading-relaxed max-w-[300px] mx-auto">
                {isAr
                  ? "«وكما ينعكس الغروب على صفحة الماء، تتلاقى الأرواح بسكينة ومحبة.»"
                  : "As sunset mirrors softly on still water, two hearts find calm forever."}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIdx(4)}
                className="text-[10px] uppercase tracking-[0.2em] text-[#E8CFA0] underline font-semibold"
              >
                {isAr ? "عرض المشهد كاملاً" : "View full reflection"}
              </button>
            </div>
          </StoryReveal>

          {/* CHAPTER 4: CINEMATIC ZOOM RINGS & DETAILS */}
          <StoryReveal className="px-5 py-7 space-y-4 text-center">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89A62]">
                <Gem className="w-3.5 h-3.5" />
                <span>{isAr ? "الفصل الرابع • تفاصيل قريبة" : "Chapter IV • Macro Details"}</span>
              </span>
              <h3 className="text-xl font-black text-[#2E3428]">
                {isAr ? "الخواتم داخل الوردة الندية" : "Rings Inside a Dewy Rose"}
              </h3>
            </div>

            <div className="relative mx-auto max-w-[340px] rounded-3xl overflow-hidden border border-[#B89A62]/45 shadow-lg">
              <div className="aspect-[4/5] max-h-[360px] w-full overflow-hidden bg-[#2E3428]">
                <img
                  src={STORY_ASSETS.rings}
                  alt={isAr ? "الخواتم والوردة الندية" : "Rings Inside a Dewy Rose"}
                  className={`w-full h-full object-cover transition-transform duration-700 ease-out motion-reduce:transform-none ${
                    isZoomedRings ? "scale-150 object-center" : "scale-100 object-center"
                  }`}
                />
              </div>
              <button
                type="button"
                onClick={() => setIsZoomedRings((z) => !z)}
                className="absolute bottom-3 inset-x-0 mx-auto w-fit inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold bg-[#2E3428]/80 text-[#F8F3EC] border border-[#E8CFA0]/50 backdrop-blur-md hover:bg-[#2E3428] transition-colors"
              >
                {isZoomedRings ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>
                  {isZoomedRings
                    ? isAr ? "إرجاع العرض" : "Reset Zoom"
                    : isAr ? "تكبير سينمائي للخواتم" : "Cinematic Zoom"}
                </span>
              </button>
            </div>
          </StoryReveal>

          {/* CHAPTER 5: GARDEN PLAQUE COUNTDOWN */}
          <StoryReveal className="px-5 pb-7">
            <div className="relative rounded-3xl border-2 border-[#6D7F61]/45 bg-[#3D4B36] text-[#F8F3EC] p-6 space-y-4 shadow-lg">
              {/* Four delicate brass corner pins */}
              <span aria-hidden="true" className="absolute top-3 start-3 w-2 h-2 rounded-full bg-[#E8CFA0]" />
              <span aria-hidden="true" className="absolute top-3 end-3 w-2 h-2 rounded-full bg-[#E8CFA0]" />
              <span aria-hidden="true" className="absolute bottom-3 start-3 w-2 h-2 rounded-full bg-[#E8CFA0]" />
              <span aria-hidden="true" className="absolute bottom-3 end-3 w-2 h-2 rounded-full bg-[#E8CFA0]" />

              <div className="text-center space-y-1">
                <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#E8CFA0]">
                  {isAr ? "لوحة الحديقة • العدّ التنازلي" : "Garden Plaque • Countdown"}
                </span>
                <div className="flex items-center justify-center gap-3 text-xs text-[#E4DFD3] pt-0.5">
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#E8CFA0]" />{isAr ? dateStrAr : dateStrEn}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#E8CFA0]" />{isAr ? timeStrAr : timeStrEn}</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { value: timeLeft.days, labelAr: "يوم", labelEn: "Days" },
                  { value: timeLeft.hours, labelAr: "ساعة", labelEn: "Hours" },
                  { value: timeLeft.minutes, labelAr: "دقيقة", labelEn: "Min" },
                  { value: timeLeft.seconds, labelAr: "ثانية", labelEn: "Sec" },
                ].map((item) => (
                  <div key={item.labelEn} className="rounded-2xl py-2.5 px-1 bg-[#2E3929] border border-[#E8CFA0]/30">
                    <div className="text-xl font-black tabular-nums leading-none text-[#F8F3EC]">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-semibold mt-1 text-[#D4CFC2]">
                      {isAr ? item.labelAr : item.labelEn}
                    </div>
                  </div>
                ))}
              </div>

              <AddToCalendar
                title={isAr ? headlineAr : headlineEn}
                description={isAr ? poemAr : poemEn}
                location={`${isAr ? venueAr : venueEn} — ${isAr ? cityAr : cityEn}`}
                startDateTime={eventDate}
                primaryColor="#E8CFA0"
              />
            </div>
          </StoryReveal>

          {/* CHAPTER 6: HAND-DRAWN GARDEN PATH MAP */}
          <StoryReveal className="px-5 pb-7 space-y-3">
            <div className="text-center space-y-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#6D7F61]">
                <Compass className="w-3.5 h-3.5" />
                <span>{isAr ? "مسار الحديقة" : "Garden Trail Map"}</span>
              </span>
              <h3 className="text-xl font-black text-[#2E3428]">{isAr ? venueAr : venueEn}</h3>
              <p className="text-xs text-[#5C6050] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#B89A62]" />
                <span>{isAr ? cityAr : cityEn}</span>
              </p>
            </div>
            <GardenPathIllustration isAr={isAr} />
            <VenueRouteMapCard
              venueName={isAr ? venueAr : venueEn}
              cityName={isAr ? cityAr : cityEn}
              locale={isAr ? "ar" : "en"}
              variant="ivory"
              accentColor={goldAccent}
            />
          </StoryReveal>

          {/* CHAPTER 7: WOODEN CLIPBOARD PAPER RSVP */}
          <StoryReveal className="px-5 pb-8">
            <div className="relative rounded-[1.8rem] bg-[#7A5B40] p-3 pt-7 shadow-xl border border-[#5B422D]">
              {/* Metal clip at top */}
              <div
                aria-hidden="true"
                className="absolute top-2 inset-x-0 mx-auto w-24 h-5 rounded-full bg-gradient-to-b from-[#E8CFA0] to-[#B89A62] shadow-md border border-[#8F703C]"
              />
              <div className="rounded-2xl bg-[#FFFDF9] p-5 space-y-4 border border-[#DFD5C5] -rotate-[0.4deg] motion-reduce:rotate-0 shadow-inner">
                <div className="text-center space-y-1">
                  <Heart className="w-4 h-4 mx-auto text-[#D8A9A8]" />
                  <h3 className="text-xl font-black text-[#2E3428]">
                    {isAr ? "بطاقة تأكيد الحضور" : "Paper RSVP Card"}
                  </h3>
                  <p className="text-[11px] text-[#6A6758]">
                    {isAr ? "يسعدنا تسجيل حضوركم في رحلة حدائق الربيع" : "Kindly sign our garden guestbook"}
                  </p>
                </div>

                {rsvpSubmitted ? (
                  <div className="rounded-xl border border-[#6D7F61]/45 bg-[#EFF2EC] p-4 text-center space-y-2.5 text-[#35442D]">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-[#6D7F61]" />
                    <div className="text-sm font-black">
                      {isAr ? "تم تأكيد حضورك في حدائق الربيع التفاعلية!" : "Your Spring Garden Story pass is confirmed!"}
                    </div>
                    <div className="flex items-center justify-center gap-2 text-xs font-bold">
                      <QrCode className="w-4 h-4 text-[#B89A62]" />
                      <span className="tabular-nums">INV-STORY-2027</span>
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
                        className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#D4C7B2] bg-[#FAF6F0] text-[#353A2E] outline-none focus:ring-2 focus:ring-[#6D7F61]/35"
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
                          className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#D4C7B2] bg-[#FAF6F0] text-[#353A2E] outline-none"
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold">{isAr ? "الحضور" : "Status"}</label>
                        <select
                          value={attending}
                          onChange={(e) => setAttending(e.target.value as "yes" | "maybe" | "no")}
                          className="w-full rounded-xl px-3 py-2.5 text-xs border border-[#D4C7B2] bg-[#FAF6F0] text-[#353A2E] outline-none"
                        >
                          <option value="yes">{isAr ? "سأحضر بكل سرور" : "Joyfully attending"}</option>
                          <option value="maybe">{isAr ? "ربما" : "Maybe"}</option>
                          <option value="no">{isAr ? "أعتذر" : "Unable to attend"}</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold">{isAr ? "رسالة في دفتر الحديقة (اختياري)" : "Guestbook note (optional)"}</label>
                      <input
                        type="text"
                        value={wishText}
                        onChange={(e) => setWishText(e.target.value)}
                        placeholder={isAr ? "بارك الله لكما وبارك عليكما!" : "Wishing you endless joy together!"}
                        className="w-full rounded-xl px-3.5 py-2.5 text-xs border border-[#D4C7B2] bg-[#FAF6F0] text-[#353A2E] outline-none focus:ring-2 focus:ring-[#6D7F61]/35"
                      />
                    </div>
                    <button
                      type="submit"
                      style={{
                        background: `linear-gradient(135deg, #46543D 0%, ${goldAccent} 100%)`,
                      }}
                      className="w-full rounded-full py-3 text-xs font-black text-white shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
                    >
                      {isAr ? "تثبيت تأكيد الحضور" : "Pin RSVP Confirmation"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </StoryReveal>

          {/* CHAPTER 8: SUNSET AERIAL ESTATE FINALE */}
          <section className="relative min-h-[440px] flex flex-col justify-end overflow-hidden">
            <img
              src={STORY_ASSETS.aerial}
              alt={isAr ? "مشهد الحديقة عند الغروب" : "Sunset Aerial Estate"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#242B20] via-[#242B20]/45 to-transparent" />
            <div className="relative z-10 p-6 text-center space-y-4 text-[#F8F3EC]">
              <BotanicalTrailRule color="#E8CFA0" />
              <h3 className="text-2xl font-black leading-tight">
                {isAr ? "إلى اللقاء عند منصة الغروب" : "Meet Us at the Sunset Amphitheater"}
              </h3>
              <p className="text-xs text-white/85 max-w-[300px] mx-auto">
                {isAr ? `${hostsAr} • ${venueAr}` : `${hostsEn} • ${venueEn}`}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold bg-[#E8CFA0] text-[#242B20] hover:brightness-105 transition-all"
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
                INVAILIX • SPRING GARDEN STORY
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
            className="fixed inset-0 z-[120] bg-[#1C211A]/92 backdrop-blur-md flex items-center justify-center p-4"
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
                  {lightboxIdx + 1} / {STORY_GALLERY.length}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
