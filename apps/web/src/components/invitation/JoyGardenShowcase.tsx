"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Flower2,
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
  Heart,
  Play,
  Square,
  Leaf,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface JoyGardenShowcaseProps {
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
  defaultPaperMode?: "ivory" | "sage";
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

const GARDEN_ASSETS = {
  entrance: "/images/templates/joy-garden/garden-entrance.webp",
  panorama: "/images/templates/joy-garden/garden-panorama.webp",
  cake: "/images/templates/joy-garden/garden-cake.webp",
  guests: "/images/templates/joy-garden/garden-guests.webp",
  gifts: "/images/templates/joy-garden/floral-gifts.webp",
} as const;

const GARDEN_GALLERY: GardenPhoto[] = [
  {
    id: "joy-entrance",
    src: GARDEN_ASSETS.entrance,
    captionAr: "بوابة الحديقة المزهرة بالورود والبالونات",
    captionEn: "Blossom & Balloon Garden Entrance",
    subAr: "ممر حجري مزين بالفوانيس ولافتة ترحيب ذهبية في ضوء النهار",
    subEn: "Stone pathway lined with lanterns and a gilded welcome easel",
  },
  {
    id: "joy-panorama",
    src: GARDEN_ASSETS.panorama,
    captionAr: "إطلالة الحديقة الرئيسية والثريات",
    captionEn: "Sunlit Garden Banquet Vista",
    subAr: "طاولات باللون النعناعي الناعم وأرائك عاجية تحت أقواس الورد",
    subEn: "Mint-linen tables and ivory lounges beneath rose-covered arches",
  },
  {
    id: "joy-cake",
    src: GARDEN_ASSETS.cake,
    captionAr: "كعكة الاحتفال الوردية المزيّنة بالزهور",
    captionEn: "Blush-Pink Floral Cake",
    subAr: "ثلاث طبقات ناعمة بدرجات الوردي والخوخي وسط شموع وطاولات أنيقة",
    subEn: "Three-tier buttercream cake adorned with blush and ivory petals",
  },
  {
    id: "joy-guests",
    src: GARDEN_ASSETS.guests,
    captionAr: "أجواء البهجة واجتماع الأحبة",
    captionEn: "Joyful Daylight Gathering",
    subAr: "لحظات دافئة تجمع العائلة والأصدقاء بألوان ربيعية متناغمة",
    subEn: "Warm afternoon moments shared in harmonious pastel attire",
  },
  {
    id: "joy-gifts",
    src: GARDEN_ASSETS.gifts,
    captionAr: "تنسيقات الهدايا والزهور الطبيعية",
    captionEn: "Pastel Gifts & Peony Florals",
    subAr: "علب هدايا بأشرطة حريرية خوخية ووردية بين باقات البيوني",
    subEn: "Silk-ribboned keepsake boxes nestled among garden peonies",
  },
];

const GARDEN_SWATCHES = [
  { hex: "#F2BCC9", nameAr: "وردي ناعم", nameEn: "Soft Pink" },
  { hex: "#F3C4A4", nameAr: "خوخي دافئ", nameEn: "Peach" },
  { hex: "#A9CBB7", nameAr: "أخضر نعناعي", nameEn: "Mint Green" },
  { hex: "#FBF7F0", nameAr: "عاجي ناعم", nameEn: "Warm Ivory" },
  { hex: "#C7A66B", nameAr: "ذهب شامبانيا", nameEn: "Champagne" },
] as const;

/** Delicate botanical sprig hairline divider in light champagne gold & mint. */
function BotanicalSprigRule({ gold = "#C7A66B", mint = "#7FA992" }: { gold?: string; mint?: string }) {
  return (
    <svg
      viewBox="0 0 240 18"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[205px] h-4 mx-auto"
    >
      <path d="M0 9H90M150 9H240" stroke={gold} strokeWidth="0.9" strokeOpacity="0.65" />
      <ellipse cx="108" cy="9" rx="7" ry="3" transform="rotate(-18 108 9)" fill={mint} fillOpacity="0.65" />
      <ellipse cx="132" cy="9" rx="7" ry="3" transform="rotate(18 132 9)" fill={mint} fillOpacity="0.65" />
      <circle cx="120" cy="9" r="3" fill="#F2BCC9" stroke={gold} strokeWidth="0.9" />
    </svg>
  );
}

/** Fine rounded botanical framing corners. */
function GardenCorners({ color = "#C7A66B" }: { color?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t border-r rounded-tr-md"
        style={{ borderColor: `${color}85` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t border-l rounded-tl-md"
        style={{ borderColor: `${color}85` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 border-b border-r rounded-br-md"
        style={{ borderColor: `${color}85` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4 border-b border-l rounded-bl-md"
        style={{ borderColor: `${color}85` }}
      />
    </>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function GardenReveal({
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
 * Bespoke daylight garden celebration experience dedicated exclusively to
 * `joy-garden` (حديقة البهجة).
 * Palette: Soft Pink, Peach, Mint Green, Warm Ivory & Light Champagne Gold.
 * Includes native 9:16 click-to-play cinematic video with skip/restore control.
 */
export function JoyGardenShowcase({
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
  dateStrAr = "16 أبريل 2027",
  dateStrEn = "April 16, 2027",
  timeStrAr = "04:00 عصراً",
  timeStrEn = "04:00 PM",
  accentColor = "#C7A66B",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_joy_garden.mp4",
  fontFamilyCss,
  defaultPaperMode = "ivory",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: JoyGardenShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"ivory" | "sage">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rafRef = useRef<number | null>(null);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"CONFIRMED" | "DECLINED" | null>(null);
  const [guestCount, setGuestCount] = useState(2);
  const [copiedLink, setCopiedLink] = useState(false);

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

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % GARDEN_GALLERY.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + GARDEN_GALLERY.length) % GARDEN_GALLERY.length));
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

  const isSage = paperMode === "sage";
  const gold = accentColor || "#C7A66B";
  const mint = isSage ? "#B8DAC5" : "#5F8E75";

  const surfaceBg = isSage
    ? "bg-[#1C2A24] text-[#FBF7F0]"
    : "bg-[#FBF7F0] text-[#2B332A]";
  const cardBg = isSage
    ? "bg-[#24362E] border-[#B8DAC5]/30 text-[#FBF7F0] shadow-lg"
    : "bg-[#FFFDFB] border-[#E7DAC9] text-[#2B332A] shadow-[0_10px_28px_rgba(140,115,92,0.08)]";
  const insetBg = isSage
    ? "bg-[#18251F] border-[#C7A66B]/25"
    : "bg-[#F7F1EA] border-[#E8D7CD]";
  const mutedText = isSage ? "text-[#CBDAD0]" : "text-[#61695E]";
  const headingAccent = isSage ? "text-[#F2D5C9]" : "text-[#8A6943]";

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 640);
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
      typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/joy-garden";
    const msg = isAr
      ? `يسرّ ${hostsAr} دعوتكم لمشاركتنا البهجة في ${headlineAr} — ${dateStrAr} (${timeStrAr}) في ${venueAr}\n${url}`
      : `${hostsEn} warmly invites you to ${headlineEn} — ${dateStrEn} (${timeStrEn}) at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("joy-garden-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const gardenTimeline = isAr
    ? [
        { time: "04:00 م", title: "الاستقبال عند بوابة الورود", desc: "أهلاً بكم على ممر الفوانيس والبالونات بألوان الربيع" },
        { time: "04:45 م", title: "لحظات التصوير وأجواء الحديقة", desc: "لقاء دافئ بين الأرائك العاجية وأقواس الزهور الطبيعية" },
        { time: "05:30 م", title: "تقطيع كعكة البهجة والتهاني", desc: "احتفال عائلي رقيق حول مائدة الزهور والشموع" },
        { time: "06:30 م", title: "ضيافة المساء والهدايا التذكارية", desc: "مأدبة خفيفة وتقديم الهدايا الملفوفة بالحرير" },
      ]
    : [
        { time: "04:00 PM", title: "Blossom Arch Welcome", desc: "Arrive along the lantern-lined stone garden pathway" },
        { time: "04:45 PM", title: "Garden Lounging & Portraits", desc: "Afternoon mingling across mint tables and ivory sofas" },
        { time: "05:30 PM", title: "Cake Ceremony & Wishes", desc: "Gathering around the three-tier blush-pink floral cake" },
        { time: "06:30 PM", title: "Refreshments & Keepsakes", desc: "Garden tea dining and silk-ribboned favor boxes" },
      ];

  const heroParallax = reducedMotion ? 0 : Math.min(34, scrollOffset * 0.12);
  const guestsParallax = reducedMotion ? 0 : Math.max(-18, Math.min(18, (scrollOffset - 980) * 0.06));

  const activeLightbox = lightboxIdx !== null ? GARDEN_GALLERY[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[404px]";

  return (
    <div
      className="w-full min-w-0 flex flex-col items-center space-y-4"
      data-testid="joy-garden-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#232D27] border border-[#C7A66B]/35 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("ivory")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isSage ? "bg-[#FBF7F0] text-[#2B332A] shadow-sm" : "text-[#CFDCD3] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#C7A66B]" />
            <span>{isAr ? "عاجي نهاري" : "Daylight"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("sage")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isSage ? "bg-[#A9CBB7] text-[#18251F] shadow-sm" : "text-[#CFDCD3] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "نعناعي هادئ" : "Sage"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              data-testid="joy-locale-toggle"
              className="px-2.5 py-1.5 rounded-xl bg-[#2E3C34] border border-[#C7A66B]/35 text-[#FBF7F0] hover:border-[#F2BCC9] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#2E3C34] border border-[#C7A66B]/35 text-[#FBF7F0] hover:border-[#F2BCC9] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-[#F3C4A4]" />}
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
              title={isAr ? "إعادة عرض البوابة" : "Replay entrance"}
              aria-label={isAr ? "إعادة عرض البوابة" : "Replay entrance"}
              className="p-1.5 rounded-xl bg-[#2E3C34] border border-[#C7A66B]/35 text-[#CFDCD3] hover:text-white hover:border-[#F2BCC9] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Pastel Champagne & Mint Botanical Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[38px] p-[2px] shadow-[0_30px_85px_rgba(0,0,0,0.65)] transition-all duration-500`}
        style={{
          background: "linear-gradient(155deg, #F2BCC9 0%, #F3C4A4 38%, #A9CBB7 72%, #C7A66B 100%)",
        }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="rounded-[36px] p-2 bg-[#232D27]">
          <div className={`relative w-full rounded-[29px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
            {/* Top Speaker Notch */}
            <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
              <div className="w-20 h-4 bg-[#232D27] rounded-full border border-white/15" />
            </div>

            {!isOpened ? (
              /* ===================================================== */
              /* ACT 1: BLOSSOM ARCH GARDEN ENTRANCE                   */
              /* ===================================================== */
              <div
                data-testid="joy-closed-cover"
                className="relative w-full aspect-[9/16] max-h-[690px] min-h-[560px] overflow-hidden cursor-pointer group"
                onClick={handleOpen}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={GARDEN_ASSETS.entrance}
                  alt={isAr ? "بوابة حديقة البهجة المزهرة" : "Joy Garden Blossom Entrance"}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out ${
                    isOpening ? "scale-110" : "scale-100 group-hover:scale-105"
                  }`}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#242C24]/92 via-[#242C24]/15 to-[#242C24]/45" />

                {/* Parting Ivory Silk Curtains */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-[#F2BCC9]/60 transition-transform duration-700 ease-in-out ${
                    isOpening ? "translate-x-full opacity-95" : "translate-x-0 opacity-15"
                  }`}
                  style={{
                    background: "linear-gradient(270deg, rgba(251,247,240,0.92) 0%, rgba(242,188,201,0.35) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-[#A9CBB7]/60 transition-transform duration-700 ease-in-out ${
                    isOpening ? "-translate-x-full opacity-95" : "translate-x-0 opacity-15"
                  }`}
                  style={{
                    background: "linear-gradient(90deg, rgba(251,247,240,0.92) 0%, rgba(169,203,183,0.35) 100%)",
                  }}
                />

                <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#FBF7F0]/65" />
                <GardenCorners color="#FBF7F0" />

                {/* Top Official Badge */}
                <div
                  className={`relative z-10 pt-10 px-6 text-center space-y-2 transition-all duration-500 ${
                    isOpening ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  {customPhotoUrl && (
                    <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border-2 border-white bg-white/95 p-1 shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={customPhotoUrl}
                        alt={isAr ? "شعار المناسبة" : "Event Emblem"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FBF7F0]/90 backdrop-blur-md border border-[#C7A66B]/60 text-[#4A5347] text-[10px] font-bold tracking-[0.12em] uppercase shadow">
                    <Flower2 className="w-3.5 h-3.5 text-[#D88296]" />
                    <span>{isAr ? "احتفال حديقة نهاري" : "DAYLIGHT GARDEN CELEBRATION"}</span>
                  </div>

                  <p className="text-[11px] font-bold text-[#FFFDFB] drop-shadow">
                    {isAr ? hostsAr : hostsEn}
                  </p>
                </div>

                {/* Bottom Title & Enter Button */}
                <div
                  className={`absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-3 transition-all duration-500 ${
                    isOpening ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  <BotanicalSprigRule gold="#E8CFA0" mint="#B7D6C4" />

                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-[#F9DCE3] tracking-wide">
                      {isAr ? titleAr : titleEn}
                    </p>
                    <h2 className="text-[28px] font-extrabold text-white font-amiri leading-tight drop-shadow-lg">
                      {isAr ? headlineAr : headlineEn}
                    </h2>
                    <p className="text-[11.5px] text-[#FBF7F0] font-medium">
                      {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="joy-open-gate-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpen();
                      }}
                      className="px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 text-[#2B332A] shadow-[0_10px_28px_rgba(242,188,201,0.5)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                      style={{
                        background: "linear-gradient(135deg, #FBF7F0 0%, #F2BCC9 55%, #F3C4A4 100%)",
                      }}
                    >
                      <Sparkles className="w-4 h-4 text-[#A96274]" />
                      <span>{isAr ? "افتحوا دعوة الحديقة" : "Open Garden Invitation"}</span>
                    </button>
                    <span className="text-[10px] text-[#FBF7F0]/90">
                      {isAr ? "وردي ناعم · خوخي · نعناعي · عاجي" : "Soft pink · peach · mint · ivory"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* ===================================================== */
              /* ACT 2: OPENED DAYLIGHT GARDEN EXPERIENCE              */
              /* ===================================================== */
              <div
                data-testid="joy-opened-suite"
                onScroll={handleSuiteScroll}
                className="relative w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
              >
                {/* --- HERO: SUNLIT GARDEN PANORAMA (OR 9:16 FILM) --- */}
                <GardenReveal>
                  <div className="text-center space-y-3">
                    {customPhotoUrl && (
                      <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden border border-[#C7A66B]/60 bg-white p-1 shadow-sm">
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
                        borderColor: isSage ? "rgba(184,218,197,0.45)" : "#E7C5CE",
                        backgroundColor: isSage ? "rgba(242,188,201,0.12)" : "#FCEEF2",
                        color: isSage ? "#F7DCE2" : "#9E586B",
                      }}
                    >
                      <Flower2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "حديقة البهجة · احتفال نهاري" : "JOY GARDEN CELEBRATION"}</span>
                    </div>

                    <h1 className="text-[26px] font-extrabold font-amiri leading-snug">
                      {isAr ? headlineAr : headlineEn}
                    </h1>
                    <p className={`text-xs font-medium ${mutedText}`}>
                      {isAr ? hostsAr : hostsEn}
                    </p>

                    <div
                      className={`relative mx-auto w-full overflow-hidden border-2 shadow-[0_18px_42px_rgba(88,72,58,0.18)] mt-2 bg-[#1F2721] transition-all duration-300 ${
                        isPlayingFilm && heroVideoUrl
                          ? "max-w-[292px] aspect-[9/16] rounded-[24px]"
                          : "max-w-[336px] aspect-[3/4] rounded-t-[130px] rounded-b-[22px]"
                      }`}
                      style={{ borderColor: `${gold}99` }}
                    >
                      {isPlayingFilm && heroVideoUrl ? (
                        <video
                          key={filmReplayKey}
                          data-testid="joy-hero-video"
                          src={heroVideoUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={isAr ? "فيلم حديقة البهجة" : "Joy Garden Celebration Film"}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={GARDEN_ASSETS.panorama}
                            alt={isAr ? "إطلالة حديقة البهجة" : "Joy Garden Panorama"}
                            style={{ transform: `translate3d(0, ${heroParallax}px, 0) scale(1.12)` }}
                            className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#242D25]/92 via-[#242D25]/45 to-transparent" />
                          <div className="absolute bottom-3.5 inset-x-4 text-center space-y-1">
                            <BotanicalSprigRule gold="#E8CFA0" mint="#B7D6C4" />
                            <p className="text-[11.5px] font-bold text-[#FBF7F0] drop-shadow">
                              {isAr ? dateStrAr : dateStrEn} · {isAr ? timeStrAr : timeStrEn}
                            </p>
                            <p className="text-[10px] text-[#E6ECE5] truncate max-w-[265px] mx-auto">
                              {isAr ? venueAr : venueEn}
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {isPlayingFilm && heroVideoUrl && (
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          data-testid="joy-film-stop-btn"
                          onClick={() => setIsPlayingFilm(false)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border cursor-pointer ${insetBg} ${headingAccent}`}
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>{isAr ? "تجاوز الفيلم والعودة للحديقة" : "Skip Film & Show Photo"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilmReplayKey((k) => k + 1)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 border cursor-pointer ${insetBg} ${mutedText}`}
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isAr ? "إعادة" : "Replay"}</span>
                        </button>
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={scrollToRsvp}
                        className="px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#2B332A] shadow-md transition hover:brightness-105 cursor-pointer"
                        style={{
                          background: "linear-gradient(135deg, #F2BCC9 0%, #F3C4A4 100%)",
                        }}
                      >
                        <span>{isAr ? "تأكيد الحضور" : "Confirm RSVP"}</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      {heroVideoUrl && !isPlayingFilm && (
                        <button
                          type="button"
                          data-testid="joy-hero-film-btn"
                          onClick={() => {
                            setIsPlayingFilm(true);
                            setFilmReplayKey((k) => k + 1);
                          }}
                          className="px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition hover:brightness-95"
                          style={{
                            borderColor: isSage ? "rgba(184,218,197,0.5)" : "#A9CBB7",
                            color: isSage ? "#DDF0E4" : "#3E6B53",
                            backgroundColor: isSage ? "rgba(169,203,183,0.16)" : "#EDF5F0",
                          }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? "شاهد فيلم الحديقة" : "Watch Garden Film"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </GardenReveal>

                {/* --- WARM WELCOME MESSAGE --- */}
                <GardenReveal delayMs={40}>
                  <div className={`relative rounded-2xl border p-5 text-center space-y-2.5 overflow-hidden ${cardBg}`}>
                    <GardenCorners color={gold} />
                    <Leaf className="w-4 h-4 mx-auto" style={{ color: mint }} />
                    <p className={`text-sm font-bold font-amiri ${headingAccent}`}>
                      {isAr ? "أهلاً بكم في حديقة الفرح والبهجة" : "Welcome to Our Garden Celebration"}
                    </p>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>
                      {isAr ? poemAr : poemEn}
                    </p>
                    <BotanicalSprigRule gold={gold} mint={mint} />
                  </div>
                </GardenReveal>

                {/* --- LIVE COUNTDOWN & CALENDAR --- */}
                <GardenReveal delayMs={60}>
                  <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                    <div className={`flex items-center justify-center gap-1.5 text-[11px] font-bold ${headingAccent}`}>
                      <Clock className="w-3.5 h-3.5" style={{ color: gold }} />
                      <span>{isAr ? "العد التنازلي ليوم الاحتفال" : "Countdown to the Garden Party"}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2" dir="ltr">
                      {[
                        { v: countdown.days, lAr: "يوم", lEn: "Days" },
                        { v: countdown.hours, lAr: "ساعة", lEn: "Hrs" },
                        { v: countdown.minutes, lAr: "دقيقة", lEn: "Min" },
                        { v: countdown.seconds, lAr: "ثانية", lEn: "Sec" },
                      ].map((item) => (
                        <div key={item.lEn} className={`rounded-xl py-2.5 px-1 border ${insetBg}`}>
                          <div
                            className="text-lg font-extrabold font-mono leading-none tabular-nums"
                            style={{ color: isSage ? "#F2BCC9" : "#9E586B" }}
                          >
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
                </GardenReveal>

                {/* --- CELEBRATION SECTION: CAKE & TIMELINE --- */}
                <GardenReveal delayMs={70}>
                  <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(2)}
                      className="group relative w-full h-[235px] overflow-hidden block cursor-pointer bg-[#232D27]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={GARDEN_ASSETS.cake}
                        alt={isAr ? "كعكة الاحتفال الوردية" : "Blush Floral Celebration Cake"}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#242D25]/90 via-transparent to-transparent" />
                      <div className="absolute bottom-3 inset-x-4 text-center">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F9DCE3]">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{isAr ? "فقرات اليوم الجميل" : "GARDEN TIMELINE"}</span>
                        </span>
                        <h3 className="text-base font-extrabold font-amiri text-white">
                          {isAr ? "برنامج احتفال الحديقة" : "Celebration Moments"}
                        </h3>
                      </div>
                    </button>

                    <div className="p-4 space-y-2.5">
                      {gardenTimeline.map((row, idx) => (
                        <div key={idx} className={`flex items-start gap-3 p-2.5 rounded-xl border ${insetBg}`}>
                          <span
                            className="px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0"
                            style={{
                              backgroundColor: isSage ? "rgba(242,188,201,0.18)" : "#FCEEF2",
                              color: isSage ? "#F7DCE2" : "#9E586B",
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
                </GardenReveal>

                {/* --- ATMOSPHERE SECTION: GUESTS WITH PARALLAX --- */}
                <GardenReveal delayMs={80}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(3)}
                    className="group relative w-full h-[245px] rounded-2xl overflow-hidden border border-[#C7A66B]/45 block cursor-pointer bg-[#232D27]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={GARDEN_ASSETS.guests}
                      alt={isAr ? "أجواء البهجة والضيوف" : "Joyful Garden Guests"}
                      style={{ transform: `translate3d(0, ${guestsParallax}px, 0) scale(1.16)` }}
                      className="w-full h-full object-cover object-[50%_58%] will-change-transform motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#242D25]/90 via-transparent to-transparent" />
                    <div className="absolute bottom-3.5 inset-x-4 text-center space-y-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F7DFCF]">
                        <Heart className="w-3.5 h-3.5" />
                        <span>{isAr ? "أجواء الألفة والفرح" : "WARM ATMOSPHERE"}</span>
                      </span>
                      <h3 className="text-base font-extrabold font-amiri text-white">
                        {isAr ? "معاً نصنع أجمل الذكريات" : "Moments Shared Together"}
                      </h3>
                    </div>
                  </button>
                </GardenReveal>

                {/* --- FLORAL GIFTS & PASTEL PALETTE --- */}
                <GardenReveal delayMs={90}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                    <div className="text-center space-y-1">
                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${headingAccent}`}>
                        <Gift className="w-3.5 h-3.5" style={{ color: gold }} />
                        <span>{isAr ? "الزهور والهدايا ولوحة الألوان" : "FLORALS & COLOR PALETTE"}</span>
                      </div>
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "أزياء الحفل المقترحة" : "Suggested Garden Attire"}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxIdx(4)}
                      className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#E7DAC9] cursor-pointer block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={GARDEN_ASSETS.gifts}
                        alt={isAr ? "الزهور والهدايا" : "Pastel Gifts & Flowers"}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      {GARDEN_SWATCHES.map((sw) => (
                        <div key={sw.hex} className="flex flex-col items-center gap-1">
                          <span
                            className="w-7 h-7 rounded-full border border-[#D8CFC2] shadow-sm"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <span className={`text-[8.5px] font-semibold ${mutedText}`}>
                            {isAr ? sw.nameAr : sw.nameEn}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </GardenReveal>

                {/* --- GARDEN GALLERY (PORTAL LIGHTBOX) --- */}
                <GardenReveal delayMs={100}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="joy-photo-gallery">
                    <div className="text-center space-y-1">
                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${headingAccent}`}>
                        <Camera className="w-3.5 h-3.5" style={{ color: gold }} />
                        <span>{isAr ? "ألبوم حديقة البهجة" : "GARDEN GALLERY"}</span>
                      </div>
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "لمحات من أجواء الحديقة" : "Inside Joy Garden"}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {GARDEN_GALLERY.slice(0, 4).map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIdx(idx)}
                          data-testid={`joy-gallery-item-${idx}`}
                          className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#C7A66B]/40 cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={isAr ? photo.captionAr : photo.captionEn}
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/55 border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Maximize2 className="w-3 h-3 text-white" />
                          </div>
                          <p className="absolute bottom-2 inset-x-2 text-center text-[9.5px] font-bold text-white line-clamp-1">
                            {isAr ? photo.captionAr : photo.captionEn}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </GardenReveal>

                {/* --- VENUE & MAP --- */}
                <GardenReveal delayMs={110}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    locale={locale}
                    variant={isSage ? "dark" : "ivory"}
                    accentColor={gold}
                  />
                </GardenReveal>

                {/* --- RSVP PASS --- */}
                <GardenReveal delayMs={120}>
                  <div
                    id="joy-garden-rsvp-section"
                    data-testid="joy-rsvp-section"
                    className={`relative rounded-2xl border p-4 space-y-3 overflow-hidden ${cardBg}`}
                  >
                    <GardenCorners color={gold} />
                    <div className="text-center space-y-1">
                      <h3 className={`text-sm font-extrabold ${headingAccent}`}>
                        {isAr ? "تأكيد الحضور" : "RSVP Confirmation"}
                      </h3>
                      <p className={`text-[10.5px] ${mutedText}`}>
                        {isAr
                          ? "يسعدنا حضوركم لمشاركتنا هذه اللحظة الجميلة"
                          : "Please confirm attendance to reserve your garden seats"}
                      </p>
                    </div>

                    {attendance ? (
                      <div
                        data-testid="joy-rsvp-pass"
                        className={`rounded-xl border p-4 text-center space-y-3 ${insetBg}`}
                      >
                        <CheckCircle2
                          className="w-8 h-8 mx-auto"
                          style={{ color: attendance === "CONFIRMED" ? mint : "#D88296" }}
                        />
                        <div className="space-y-0.5">
                          <div className="text-sm font-extrabold">
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? "تم تأكيد حضوركم بكل بهجة"
                                : "Attendance Confirmed"
                              : isAr
                              ? "نقدّر اعتذاركم ونشكركم على الرد"
                              : "Response Recorded"}
                          </div>
                          <div className={`text-[11px] ${mutedText}`}>
                            {guestName.trim() || (isAr ? "ضيفنا العزيز" : "Dear Guest")}
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? ` · ${guestCount} ${guestCount === 1 ? "ضيف" : "ضيوف"}`
                                : ` · ${guestCount} ${guestCount === 1 ? "guest" : "guests"}`
                              : ""}
                          </div>
                        </div>
                        {attendance === "CONFIRMED" && (
                          <div className="inline-flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border border-[#C7A66B]/45 bg-[#FFFDFB] text-[#2B332A]">
                            <QrCode className="w-12 h-12 text-[#5F8E75]" />
                            <span className="text-[10px] font-mono font-bold" dir="ltr">
                              INV-GARDEN-2027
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
                          placeholder={isAr ? "الاسم الكريم" : "Your Name"}
                          className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#F2BCC9]/70 ${insetBg}`}
                        />
                        <div className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${insetBg}`}>
                          <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                            <Users className="w-3.5 h-3.5" />
                            <span>{isAr ? "عدد الضيوف" : "Guests"}</span>
                          </span>
                          <select
                            value={guestCount}
                            onChange={(e) => setGuestCount(Number(e.target.value))}
                            aria-label={isAr ? "عدد الضيوف" : "Guest count"}
                            className="bg-transparent font-bold focus:outline-none cursor-pointer"
                          >
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                              <option key={n} value={n} className="bg-white text-[#2B332A]">
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="joy-rsvp-confirm-btn"
                            onClick={() => {
                              setAttendance("CONFIRMED");
                              onRsvpConfirm?.();
                            }}
                            className="py-2.5 px-3 rounded-xl text-xs font-extrabold text-[#2B332A] shadow-sm hover:brightness-105 transition cursor-pointer"
                            style={{
                              background: "linear-gradient(135deg, #F2BCC9 0%, #F3C4A4 100%)",
                            }}
                          >
                            {isAr ? "سأحضر بكل سرور" : "Accept"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAttendance("DECLINED")}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${insetBg}`}
                          >
                            {isAr ? "أعتذر عن الحضور" : "Decline"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </GardenReveal>

                {/* --- CLOSING PANORAMIC GARDEN VISTA --- */}
                <GardenReveal delayMs={130}>
                  <div className="relative w-full h-[195px] rounded-2xl overflow-hidden border border-[#C7A66B]/45">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={GARDEN_ASSETS.panorama}
                      alt={isAr ? "حديقة البهجة" : "Joy Garden"}
                      className="w-full h-full object-cover object-[50%_70%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#242D25]/92 via-[#242D25]/35 to-transparent" />
                    <div className="absolute bottom-4 inset-x-4 text-center space-y-1">
                      <BotanicalSprigRule gold="#E8CFA0" mint="#B7D6C4" />
                      <h3 className="text-base font-extrabold font-amiri text-white">
                        {isAr ? "بوجودكم تزهر الحديقة فرحاً" : "With You, Our Garden Blooms"}
                      </h3>
                      <p className="text-[10.5px] text-[#F2EEE8]">
                        {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                      </p>
                    </div>
                  </div>
                </GardenReveal>

                {/* --- SHARE BAR --- */}
                <GardenReveal delayMs={140}>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className={`px-4 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${cardBg}`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" style={{ color: gold }} />}
                      <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Link Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                    </button>
                    <a
                      href={shareWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#2B332A] transition hover:brightness-105"
                      style={{
                        background: "linear-gradient(135deg, #F2BCC9 0%, #F3C4A4 100%)",
                      }}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "مشاركة عبر واتساب" : "Share on WhatsApp"}</span>
                    </a>
                  </div>
                </GardenReveal>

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
            className="fixed inset-0 z-[120] bg-[#1A211C]/92 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-[#C7A66B]/45 bg-[#FBF7F0] text-[#2B332A] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              dir={isAr ? "rtl" : "ltr"}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 left-3 z-20 w-9 h-9 rounded-full bg-black/65 border border-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-[3/4] max-h-[72vh] w-full bg-[#242D25]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + GARDEN_GALLERY.length) % GARDEN_GALLERY.length)}
                  aria-label={isAr ? "السابق" : "Previous"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % GARDEN_GALLERY.length)}
                  aria-label={isAr ? "التالي" : "Next"}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 text-center space-y-1 border-t border-[#E7DAC9]">
                <p className="text-sm font-extrabold">
                  {isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                </p>
                <p className="text-xs text-[#61695E]">
                  {isAr ? activeLightbox.subAr : activeLightbox.subEn}
                </p>
                <p className="text-[10px] font-mono text-[#8A6943] pt-1" dir="ltr">
                  {lightboxIdx + 1} / {GARDEN_GALLERY.length}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
