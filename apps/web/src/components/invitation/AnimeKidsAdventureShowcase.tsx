"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Star,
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
  Compass,
  Play,
  Square,
  Cake,
  Map as MapIcon,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface AnimeKidsAdventureShowcaseProps {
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
  defaultPaperMode?: "sky" | "night";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

type QuestStopId = "games" | "cake" | "gifts";

interface AdventurePhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const ANIME_ASSETS = {
  entrance: "/images/templates/anime-kids-adventure/adventure-entrance.webp",
  islands: "/images/templates/anime-kids-adventure/floating-islands.webp",
  castle: "/images/templates/anime-kids-adventure/castle-horizon.webp",
  party: "/images/templates/anime-kids-adventure/party-celebration.webp",
  cake: "/images/templates/anime-kids-adventure/cake-and-gifts.webp",
} as const;

const ANIME_GALLERY: AdventurePhoto[] = [
  {
    id: "adv-entrance",
    src: ANIME_ASSETS.entrance,
    captionAr: "بوابة الغابة السحرية والبالونات",
    captionEn: "Magical Forest Archway",
    subAr: "استقبال الأصدقاء تحت قوس الأشجار وفوانيس النجوم المتلألئة",
    subEn: "Welcoming adventurers beneath glowing star lanterns and balloons",
  },
  {
    id: "adv-party",
    src: ANIME_ASSETS.party,
    captionAr: "أبطال المغامرة وأجواء الفرح",
    captionEn: "Joyful Party Explorers",
    subAr: "شرائط ملونة وضحكات ورفاق المغامرة الأوفياء تحت السماء الصافية",
    subEn: "Colorful ribbons, confetti, and loyal fantasy companions celebrating",
  },
  {
    id: "adv-cake",
    src: ANIME_ASSETS.cake,
    captionAr: "كعكة قوس قزح والهدايا",
    captionEn: "Rainbow Cake & Gifts",
    subAr: "مائدة الاحتفال المضيئة بالشموع والحلويات وصناديق المفاجآت",
    subEn: "Festive table glowing with candles, cupcakes, and wrapped treasures",
  },
  {
    id: "adv-islands",
    src: ANIME_ASSETS.islands,
    captionAr: "جزر السماء وأقواس قزح",
    captionEn: "Floating Rainbow Islands",
    subAr: "عالم خيالي معلق بين الغيوم والشلالات والجسور المعلقة",
    subEn: "Whimsical floating islands bridged across waterfalls and rainbows",
  },
  {
    id: "adv-castle",
    src: ANIME_ASSETS.castle,
    captionAr: "قلعة الأفق والألعاب النارية",
    captionEn: "Sunset Castle Horizon",
    subAr: "إطلالة الختام الساحرة على القلعة والمناطيد الملونة في السماء",
    subEn: "Panoramic sunset finale glowing with fireworks and hot-air balloons",
  },
];

const ANIME_SWATCHES = [
  { hex: "#38BDF8", nameAr: "أزرق سماوي", nameEn: "Sky Blue" },
  { hex: "#FACC15", nameAr: "أصفر مشرق", nameEn: "Sunny Yellow" },
  { hex: "#FB923C", nameAr: "برتقالي مرجاني", nameEn: "Coral" },
  { hex: "#F472B6", nameAr: "وردي مرح", nameEn: "Pink" },
  { hex: "#A78BFA", nameAr: "بنفسجي لافندر", nameEn: "Lavender" },
] as const;

/** Playful rainbow-arc divider with a central twinkling star. */
function StarlightRainbowRule() {
  return (
    <svg
      viewBox="0 0 240 20"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[205px] h-5 mx-auto"
    >
      <path d="M10 14C60 6 180 6 230 14" stroke="url(#anime-rainbow-grad)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="120" cy="7" r="3.2" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1" />
      <circle cx="72" cy="10" r="1.8" fill="#38BDF8" />
      <circle cx="168" cy="10" r="1.8" fill="#F472B6" />
      <defs>
        <linearGradient id="anime-rainbow-grad" x1="10" y1="0" x2="230" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="28%" stopColor="#A78BFA" />
          <stop offset="52%" stopColor="#FACC15" />
          <stop offset="76%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#F472B6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function AdventureReveal({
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
 * Original anime fantasy kids adventure invitation dedicated exclusively to
 * `anime-kids-adventure` (مغامرة الأطفال الأنمي).
 * Original characters only (no copyrighted IP). Includes 9:16 video opener with skip toggle.
 */
export function AnimeKidsAdventureShowcase({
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
  dateStrAr = "21 مايو 2027",
  dateStrEn = "May 21, 2027",
  timeStrAr = "04:30 عصراً",
  timeStrEn = "04:30 PM",
  accentColor = "#38BDF8",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_anime_kids_adventure.mp4",
  fontFamilyCss,
  defaultPaperMode = "sky",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: AnimeKidsAdventureShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"sky" | "night">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [activeQuest, setActiveQuest] = useState<QuestStopId>("games");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rafRef = useRef<number | null>(null);

  // RSVP state
  const [childName, setChildName] = useState("");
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
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % ANIME_GALLERY.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + ANIME_GALLERY.length) % ANIME_GALLERY.length));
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

  const isNight = paperMode === "night";
  const sky = accentColor || "#38BDF8";

  const surfaceBg = isNight
    ? "bg-[#1C1836] text-[#F8FAFC]"
    : "bg-[#EEF7FF] text-[#1F2F4C]";
  const cardBg = isNight
    ? "bg-[#27224A] border-[#A78BFA]/35 text-[#F8FAFC] shadow-lg"
    : "bg-white border-[#CBE2FA] text-[#1F2F4C] shadow-[0_10px_28px_rgba(56,189,248,0.12)]";
  const insetBg = isNight
    ? "bg-[#1A1633] border-[#38BDF8]/25"
    : "bg-[#F4F9FF] border-[#D6E8FC]";
  const mutedText = isNight ? "text-[#C9C5E8]" : "text-[#51627E]";
  const accentText = isNight ? "text-[#7DD3FC]" : "text-[#0284C7]";

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 620);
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
        : "https://invailix.vercel.app/templates/anime-kids-adventure";
    const msg = isAr
      ? `يسعد ${hostsAr} بدعوتكم لمغامرة ${headlineAr} — ${dateStrAr} (${timeStrAr}) في ${venueAr}\n${url}`
      : `${hostsEn} invites young explorers to ${headlineEn} — ${dateStrEn} (${timeStrEn}) at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("anime-adv-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const quests: Record<QuestStopId, { labelAr: string; labelEn: string; titleAr: string; titleEn: string; descAr: string; descEn: string; color: string }> = {
    games: {
      labelAr: "جزيرة الألعاب",
      labelEn: "Games Isle",
      titleAr: "مسابقات البالونات والبحث عن النجوم",
      titleEn: "Balloon Relay & Star Hunt",
      descAr: "ألعاب جماعية مشوقة مع جوائز فورية وضحكات لا تتوقف لكل الأصدقاء الصغار.",
      descEn: "Lively group challenges with instant star badges and joyful surprises for every kid.",
      color: "#38BDF8",
    },
    cake: {
      labelAr: "قلعة الكعكة",
      labelEn: "Cake Castle",
      titleAr: "لحظة كعكة قوس قزح والأمنيات",
      titleEn: "Rainbow Cake & Wishes",
      descAr: "تجمّع سحري حول الكعكة المضيئة بالشموع وتقطيع الحلويات والتقاط أجمل الصور.",
      descEn: "Gather around the glowing rainbow cake to sing, make a wish, and capture bright memories.",
      color: "#F472B6",
    },
    gifts: {
      labelAr: "غابة الهدايا",
      labelEn: "Gift Grove",
      titleAr: "توزيع حقائب المغامرة التذكارية",
      titleEn: "Explorer Treasure Bags",
      descAr: "كل طفل يغادر بحقيبة هدايا ملونة وشارة نجمية خاصة بمغامرتنا الجميلة.",
      descEn: "Every young guest departs with a colorful keepsake box and official explorer crest.",
      color: "#FB923C",
    },
  };

  const partySchedule = isAr
    ? [
        { time: "04:30 م", title: "دخول بوابة الغابة السحرية", desc: "استقبال الأبطال وتوزيع شارات المغامرة" },
        { time: "05:00 م", title: "ألعاب ومسابقات جزر السماء", desc: "تحديات مرحة مع بالونات وملصقات لامعة" },
        { time: "06:00 م", title: "حفل كعكة قوس قزح والأمنيات", desc: "إطفاء الشموع والاحتفال الجماعي السعيد" },
        { time: "06:45 م", title: "الهدايا والتصوير الختامي", desc: "لقطات تذكارية وحقائب المفاجآت لكل ضيف" },
      ]
    : [
        { time: "04:30 PM", title: "Forest Arch Arrival", desc: "Welcome explorers and hand out glowing star badges" },
        { time: "05:00 PM", title: "Sky Island Games", desc: "Playful balloon challenges and colorful stickers" },
        { time: "06:00 PM", title: "Rainbow Cake Ceremony", desc: "Blow out the candles and sing together" },
        { time: "06:45 PM", title: "Portraits & Treasure Bags", desc: "Group photos and take-home gift boxes" },
      ];

  const heroParallax = reducedMotion ? 0 : Math.min(34, scrollOffset * 0.12);
  const castleParallax = reducedMotion ? 0 : Math.max(-18, Math.min(18, (scrollOffset - 1350) * 0.06));
  const activeQuestInfo = quests[activeQuest];
  const activeLightbox = lightboxIdx !== null ? ANIME_GALLERY[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[404px]";

  return (
    <div
      className="w-full min-w-0 flex flex-col items-center space-y-4"
      data-testid="anime-kids-adventure-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#1B223C] border border-[#38BDF8]/35 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("sky")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isNight ? "bg-[#38BDF8] text-[#0F172A] shadow-sm" : "text-[#CBD5E1] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>{isAr ? "سماء النهار" : "Sky Day"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("night")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isNight ? "bg-[#A78BFA] text-[#171333] shadow-sm" : "text-[#CBD5E1] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "ليلة النجوم" : "Starlight"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              data-testid="anime-locale-toggle"
              className="px-2.5 py-1.5 rounded-xl bg-[#273157] border border-[#FACC15]/40 text-white hover:border-[#FACC15] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#273157] border border-[#38BDF8]/40 text-white hover:border-[#38BDF8] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-[#FACC15]" />}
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
              className="p-1.5 rounded-xl bg-[#273157] border border-[#38BDF8]/40 text-[#CBD5E1] hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Playful Sky-to-Lavender Gradient Device Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[38px] p-[2.5px] shadow-[0_28px_85px_rgba(0,0,0,0.68)] transition-all duration-500`}
        style={{
          background: "linear-gradient(145deg, #38BDF8 0%, #FACC15 32%, #FB923C 62%, #F472B6 82%, #A78BFA 100%)",
        }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="rounded-[35px] p-2 bg-[#1B223C]">
          <div className={`relative w-full rounded-[28px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
            {/* Top Sensor Bar */}
            <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
              <div className="w-20 h-4 bg-[#1B223C] rounded-full border border-white/15" />
            </div>

            {!isOpened ? (
              /* ===================================================== */
              /* ACT 1: MAGICAL FOREST ARCHWAY ENTRANCE                */
              /* ===================================================== */
              <div
                data-testid="anime-closed-cover"
                className="relative w-full aspect-[9/16] max-h-[690px] min-h-[560px] overflow-hidden cursor-pointer group"
                onClick={handleOpen}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ANIME_ASSETS.entrance}
                  alt={isAr ? "بوابة مغامرة الأطفال الأنمي" : "Anime Kids Adventure Entrance"}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out ${
                    isOpening ? "scale-110" : "scale-100 group-hover:scale-105"
                  }`}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E2346]/92 via-[#1E2346]/15 to-[#38BDF8]/25" />

                {/* Parting Pastel Cloud Curtains */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 transition-transform duration-700 ease-in-out ${
                    isOpening ? "translate-x-full opacity-95" : "translate-x-0 opacity-15"
                  }`}
                  style={{
                    background: "linear-gradient(270deg, rgba(238,247,255,0.92) 0%, rgba(167,139,250,0.28) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 transition-transform duration-700 ease-in-out ${
                    isOpening ? "-translate-x-full opacity-95" : "translate-x-0 opacity-15"
                  }`}
                  style={{
                    background: "linear-gradient(90deg, rgba(238,247,255,0.92) 0%, rgba(56,189,248,0.28) 100%)",
                  }}
                />

                {/* Top Badge */}
                <div
                  className={`relative z-10 pt-10 px-6 text-center space-y-2 transition-all duration-500 ${
                    isOpening ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  {customPhotoUrl && (
                    <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#FACC15] bg-white p-1 shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={customPhotoUrl}
                        alt={isAr ? "شعار الحفل" : "Party Emblem"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/92 backdrop-blur-md border border-[#FACC15] text-[#1F2F4C] text-[10px] font-extrabold shadow-md">
                    <Star className="w-3.5 h-3.5 text-[#FB923C] fill-[#FACC15]" />
                    <span>{isAr ? "مغامرة أنمي خيالية للأطفال" : "ORIGINAL ANIME ADVENTURE"}</span>
                  </div>

                  <p className="text-[11px] font-bold text-white drop-shadow">
                    {isAr ? hostsAr : hostsEn}
                  </p>
                </div>

                {/* Bottom Title & Button */}
                <div
                  className={`absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-3 transition-all duration-500 ${
                    isOpening ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  <StarlightRainbowRule />
                  <div className="space-y-1">
                    <p className="text-[11px] font-extrabold text-[#FDE047] drop-shadow">
                      {isAr ? titleAr : titleEn}
                    </p>
                    <h2 className="text-[28px] font-extrabold text-white leading-tight drop-shadow-xl">
                      {isAr ? headlineAr : headlineEn}
                    </h2>
                    <p className="text-[11.5px] text-[#EAF4FF] font-semibold">
                      {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="anime-open-gate-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpen();
                      }}
                      className="px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 text-[#1E2346] shadow-[0_10px_28px_rgba(250,204,21,0.5)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                      style={{
                        background: "linear-gradient(135deg, #FDE047 0%, #FB923C 58%, #F472B6 100%)",
                      }}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isAr ? "ابدأوا المغامرة!" : "Start the Adventure!"}</span>
                    </button>
                    <span className="text-[10px] text-white/90">
                      {isAr ? "شخصيات أصلية · فيلم متحرك · ألعاب" : "Original characters · video · quests"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* ===================================================== */
              /* ACT 2: OPENED ANIME FANTASY ADVENTURE                 */
              /* ===================================================== */
              <div
                data-testid="anime-opened-suite"
                onScroll={handleSuiteScroll}
                className="relative w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
              >
                {/* --- HERO: ORIGINAL CHARACTERS (OR 9:16 FILM) --- */}
                <AdventureReveal>
                  <div className="text-center space-y-3">
                    {customPhotoUrl && (
                      <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden border-2 border-[#FACC15] bg-white p-1 shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPhotoUrl}
                          alt={isAr ? "شعار الحفل" : "Party Emblem"}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold border"
                      style={{
                        borderColor: isNight ? "rgba(250,204,21,0.45)" : "#BAE6FD",
                        backgroundColor: isNight ? "rgba(167,139,250,0.2)" : "#E0F2FE",
                        color: isNight ? "#FDE047" : "#0369A1",
                      }}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{isAr ? "مغامرة الأطفال الأنمي" : "ANIME KIDS ADVENTURE"}</span>
                    </div>

                    <h1 className="text-[24px] font-extrabold leading-snug">
                      {isAr ? headlineAr : headlineEn}
                    </h1>
                    <p className={`text-xs font-semibold ${mutedText}`}>
                      {isAr ? hostsAr : hostsEn}
                    </p>

                    <div
                      className={`relative mx-auto w-full overflow-hidden border-2 shadow-[0_18px_42px_rgba(56,189,248,0.25)] mt-2 bg-[#1E2346] transition-all duration-300 ${
                        isPlayingFilm && heroVideoUrl
                          ? "max-w-[292px] aspect-[9/16] rounded-[24px]"
                          : "max-w-[336px] aspect-[3/4] rounded-[28px]"
                      }`}
                      style={{ borderColor: isNight ? "#A78BFA" : sky }}
                    >
                      {isPlayingFilm && heroVideoUrl ? (
                        <video
                          key={filmReplayKey}
                          data-testid="anime-hero-video"
                          src={heroVideoUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={isAr ? "فيلم مغامرة الأطفال الأنمي" : "Anime Kids Adventure Film"}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ANIME_ASSETS.party}
                            alt={isAr ? "أبطال مغامرة الأطفال الأنمي" : "Original Anime Explorers"}
                            style={{ transform: `translate3d(0, ${heroParallax}px, 0) scale(1.1)` }}
                            className="w-full h-full object-cover object-[50%_62%] will-change-transform motion-reduce:transform-none"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#1E2346]/92 via-[#1E2346]/45 to-transparent" />
                          <div className="absolute bottom-3.5 inset-x-4 text-center space-y-1">
                            <StarlightRainbowRule />
                            <p className="text-[11.5px] font-bold text-[#FDE047] drop-shadow">
                              {isAr ? dateStrAr : dateStrEn} · {isAr ? timeStrAr : timeStrEn}
                            </p>
                            <p className="text-[10px] text-white truncate max-w-[265px] mx-auto">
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
                          data-testid="anime-film-stop-btn"
                          onClick={() => setIsPlayingFilm(false)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border cursor-pointer ${insetBg} ${accentText}`}
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>{isAr ? "تجاوز الفيلم والعودة للدعوة" : "Skip Film"}</span>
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
                        className="px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#1E2346] shadow-md transition hover:brightness-105 cursor-pointer"
                        style={{
                          background: "linear-gradient(135deg, #FDE047 0%, #FB923C 100%)",
                        }}
                      >
                        <span>{isAr ? "تأكيد حضور البطل" : "Confirm Explorer"}</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      {heroVideoUrl && !isPlayingFilm && (
                        <button
                          type="button"
                          data-testid="anime-hero-film-btn"
                          onClick={() => {
                            setIsPlayingFilm(true);
                            setFilmReplayKey((k) => k + 1);
                          }}
                          className="px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer"
                          style={{
                            borderColor: isNight ? "#7DD3FC" : "#38BDF8",
                            color: isNight ? "#E0F2FE" : "#0369A1",
                            backgroundColor: isNight ? "rgba(56,189,248,0.18)" : "#E0F2FE",
                          }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? "شاهد فيلم المغامرة" : "Watch Adventure"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </AdventureReveal>

                {/* --- INVITATION STORY --- */}
                <AdventureReveal delayMs={40}>
                  <div className={`rounded-2xl border p-4 text-center space-y-2 ${cardBg}`}>
                    <Sparkles className="w-4 h-4 mx-auto text-[#FB923C]" />
                    <p className={`text-xs leading-relaxed font-medium ${mutedText}`}>
                      {isAr ? poemAr : poemEn}
                    </p>
                    <StarlightRainbowRule />
                  </div>
                </AdventureReveal>

                {/* --- COUNTDOWN --- */}
                <AdventureReveal delayMs={50}>
                  <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                    <div className={`flex items-center justify-center gap-1.5 text-[11px] font-extrabold ${accentText}`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{isAr ? "العد التنازلي لانطلاق المغامرة" : "Countdown to Adventure"}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2" dir="ltr">
                      {[
                        { v: countdown.days, lAr: "يوم", lEn: "Days", c: "#38BDF8" },
                        { v: countdown.hours, lAr: "ساعة", lEn: "Hrs", c: "#A78BFA" },
                        { v: countdown.minutes, lAr: "دقيقة", lEn: "Min", c: "#F472B6" },
                        { v: countdown.seconds, lAr: "ثانية", lEn: "Sec", c: "#FB923C" },
                      ].map((item) => (
                        <div key={item.lEn} className={`rounded-xl py-2.5 px-1 border ${insetBg}`}>
                          <div className="text-lg font-extrabold font-mono leading-none tabular-nums" style={{ color: item.c }}>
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
                        primaryColor="#38BDF8"
                      />
                    </div>
                  </div>
                </AdventureReveal>

                {/* --- CAKE & GIFTS CELEBRATION SECTION --- */}
                <AdventureReveal delayMs={65}>
                  <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(2)}
                      className="group relative w-full h-[235px] overflow-hidden block cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ANIME_ASSETS.cake}
                        alt={isAr ? "كعكة قوس قزح والهدايا" : "Rainbow Cake & Gifts"}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1E2346]/90 via-transparent to-transparent" />
                      <div className="absolute bottom-3 inset-x-4 text-center">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#FDE047]">
                          <Cake className="w-3.5 h-3.5" />
                          <span>{isAr ? "برنامج الحفل والاحتفال" : "PARTY SCHEDULE"}</span>
                        </span>
                        <h3 className="text-base font-extrabold text-white">
                          {isAr ? "كعكة قوس قزح والفقرات المرحة" : "Cake, Gifts & Fun"}
                        </h3>
                      </div>
                    </button>

                    <div className="p-4 space-y-2">
                      {partySchedule.map((row, idx) => (
                        <div key={idx} className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${insetBg}`}>
                          <span
                            className="px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0 text-[#1E2346]"
                            style={{ backgroundColor: idx % 2 === 0 ? "#BAE6FD" : "#FBCFE8" }}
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
                </AdventureReveal>

                {/* --- INTERACTIVE ADVENTURE WORLD SECTION --- */}
                <AdventureReveal delayMs={80}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="anime-world-section">
                    <div className={`flex items-center justify-center gap-1.5 text-center ${accentText}`}>
                      <MapIcon className="w-3.5 h-3.5" />
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "استكشف محطات عالم المغامرة" : "Interactive Adventure Map"}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxIdx(3)}
                      className="group relative w-full h-[215px] rounded-xl overflow-hidden border border-[#A78BFA]/45 cursor-pointer block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ANIME_ASSETS.islands}
                        alt={isAr ? "جزر السماء وأقواس قزح" : "Floating Rainbow Islands"}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </button>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(Object.keys(quests) as QuestStopId[]).map((qid) => {
                        const active = activeQuest === qid;
                        return (
                          <button
                            key={qid}
                            type="button"
                            data-testid={`anime-quest-${qid}`}
                            onClick={() => setActiveQuest(qid)}
                            className={`px-2 py-2 rounded-xl text-[10px] font-extrabold border transition cursor-pointer ${
                              active ? "text-[#1E2346] border-transparent shadow-sm" : `${insetBg} ${mutedText}`
                            }`}
                            style={active ? { backgroundColor: quests[qid].color } : undefined}
                          >
                            {isAr ? quests[qid].labelAr : quests[qid].labelEn}
                          </button>
                        );
                      })}
                    </div>

                    <div className={`rounded-xl border p-3 text-center space-y-1 ${insetBg}`}>
                      <Compass className="w-4 h-4 mx-auto" style={{ color: activeQuestInfo.color }} />
                      <div className="text-xs font-extrabold">
                        {isAr ? activeQuestInfo.titleAr : activeQuestInfo.titleEn}
                      </div>
                      <p className={`text-[10.5px] leading-relaxed ${mutedText}`}>
                        {isAr ? activeQuestInfo.descAr : activeQuestInfo.descEn}
                      </p>
                    </div>
                  </div>
                </AdventureReveal>

                {/* --- GALLERY & PALETTE --- */}
                <AdventureReveal delayMs={95}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="anime-photo-gallery">
                    <div className="text-center space-y-1">
                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${accentText}`}>
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isAr ? "ألبوم المغامرة الخيالية" : "ADVENTURE GALLERY"}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {ANIME_GALLERY.slice(0, 4).map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIdx(idx)}
                          data-testid={`anime-gallery-item-${idx}`}
                          className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#38BDF8]/40 cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={isAr ? photo.captionAr : photo.captionEn}
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#1E2346]/85 via-transparent to-transparent" />
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/55 border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Maximize2 className="w-3 h-3 text-white" />
                          </div>
                          <p className="absolute bottom-2 inset-x-2 text-center text-[9.5px] font-bold text-white line-clamp-1">
                            {isAr ? photo.captionAr : photo.captionEn}
                          </p>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {ANIME_SWATCHES.map((sw) => (
                        <div key={sw.hex} className="flex flex-col items-center gap-1">
                          <span className="w-6 h-6 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: sw.hex }} />
                          <span className={`text-[8.5px] font-semibold ${mutedText}`}>{isAr ? sw.nameAr : sw.nameEn}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </AdventureReveal>

                {/* --- VENUE & MAP --- */}
                <AdventureReveal delayMs={105}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    locale={locale}
                    variant={isNight ? "dark" : "ivory"}
                    accentColor="#38BDF8"
                  />
                </AdventureReveal>

                {/* --- RSVP EXPLORER PASS --- */}
                <AdventureReveal delayMs={115}>
                  <div
                    id="anime-adv-rsvp-section"
                    data-testid="anime-rsvp-section"
                    className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}
                  >
                    <div className="text-center space-y-1">
                      <h3 className={`text-sm font-extrabold ${accentText}`}>
                        {isAr ? "تأكيد حضور البطل الصغير" : "Explorer RSVP Pass"}
                      </h3>
                      <p className={`text-[10.5px] ${mutedText}`}>
                        {isAr ? "أكّد الحضور لتحصل على بطاقة المغامرة الخاصة بك" : "Confirm seats to unlock your official explorer badge"}
                      </p>
                    </div>

                    {attendance ? (
                      <div
                        data-testid="anime-rsvp-pass"
                        className={`rounded-xl border p-4 text-center space-y-3 ${insetBg}`}
                      >
                        <CheckCircle2
                          className="w-8 h-8 mx-auto"
                          style={{ color: attendance === "CONFIRMED" ? "#38BDF8" : "#F472B6" }}
                        />
                        <div className="space-y-0.5">
                          <div className="text-sm font-extrabold">
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? "تم تأكيد انضمامك للمغامرة!"
                                : "You Are on the Quest!"
                              : isAr
                              ? "سنفتقدك في هذه المغامرة!"
                              : "Response Recorded"}
                          </div>
                          <div className={`text-[11px] ${mutedText}`}>
                            {childName.trim() || (isAr ? "بطلنا الصغير" : "Young Explorer")}
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? ` · ${guestCount} ${guestCount === 1 ? "مقعد" : "مقاعد"}`
                                : ` · ${guestCount} ${guestCount === 1 ? "seat" : "seats"}`
                              : ""}
                          </div>
                        </div>
                        {attendance === "CONFIRMED" && (
                          <div className="inline-flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border border-[#38BDF8]/50 bg-white text-[#1F2F4C]">
                            <QrCode className="w-12 h-12 text-[#0284C7]" />
                            <span className="text-[10px] font-mono font-bold" dir="ltr">
                              INV-ADV-2027
                            </span>
                          </div>
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={() => setAttendance(null)}
                            className={`text-[11px] font-bold underline cursor-pointer ${mutedText}`}
                          >
                            {isAr ? "تعديل البيانات" : "Edit response"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={childName}
                          onChange={(e) => setChildName(e.target.value)}
                          placeholder={isAr ? "اسم البطل / الضيف" : "Explorer's Name"}
                          className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/60 ${insetBg}`}
                        />
                        <div className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${insetBg}`}>
                          <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                            <Users className="w-3.5 h-3.5" />
                            <span>{isAr ? "عدد الحضور" : "Guests"}</span>
                          </span>
                          <select
                            value={guestCount}
                            onChange={(e) => setGuestCount(Number(e.target.value))}
                            aria-label={isAr ? "عدد الحضور" : "Guest count"}
                            className="bg-transparent font-bold focus:outline-none cursor-pointer"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n} className="bg-white text-[#1F2F4C]">
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="anime-rsvp-confirm-btn"
                            onClick={() => {
                              setAttendance("CONFIRMED");
                              onRsvpConfirm?.();
                            }}
                            className="py-2.5 px-3 rounded-xl text-xs font-extrabold text-[#1E2346] shadow-sm hover:brightness-105 transition cursor-pointer"
                            style={{ background: "linear-gradient(135deg, #FDE047 0%, #FB923C 100%)" }}
                          >
                            {isAr ? "نعم، سنحضر!" : "Count Us In!"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAttendance("DECLINED")}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${insetBg}`}
                          >
                            {isAr ? "نعتذر عن الحضور" : "Decline"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </AdventureReveal>

                {/* --- CLOSING SUNSET CASTLE VISTA --- */}
                <AdventureReveal delayMs={125}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(4)}
                    className="group relative w-full h-[215px] rounded-2xl overflow-hidden border-2 border-[#A78BFA]/55 block cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ANIME_ASSETS.castle}
                      alt={isAr ? "قلعة الأفق والألعاب النارية" : "Sunset Castle Horizon"}
                      style={{ transform: `translate3d(0, ${castleParallax}px, 0) scale(1.14)` }}
                      className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E2346]/92 via-[#1E2346]/30 to-transparent" />
                    <div className="absolute bottom-4 inset-x-4 text-center space-y-1">
                      <StarlightRainbowRule />
                      <h3 className="text-base font-extrabold text-white">
                        {isAr ? "بانتظاركم عند قلعة الأحلام!" : "See You at the Castle!"}
                      </h3>
                      <p className="text-[10.5px] text-[#EAF4FF]">
                        {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                      </p>
                    </div>
                  </button>
                </AdventureReveal>

                {/* --- SHARE BAR --- */}
                <AdventureReveal delayMs={135}>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className={`px-4 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${cardBg}`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-[#38BDF8]" />}
                      <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Link Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                    </button>
                    <a
                      href={shareWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#1E2346] transition hover:brightness-105"
                      style={{ background: "linear-gradient(135deg, #38BDF8 0%, #A78BFA 100%)" }}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "مشاركة عبر واتساب" : "Share on WhatsApp"}</span>
                    </a>
                  </div>
                </AdventureReveal>

                <div className={`text-center text-[10px] pt-2 pb-1 flex items-center justify-center gap-1 ${mutedText}`}>
                  <Gift className="w-3 h-3 text-[#F472B6]" />
                  <span>{isAr ? "مصممة حصرياً عبر منصة إنفايليكس · INVAILIX" : "Crafted exclusively on INVAILIX"}</span>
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
            className="fixed inset-0 z-[120] bg-[#161933]/92 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-[#38BDF8]/50 bg-[#1E2346] text-white shadow-2xl"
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

              <div className="relative aspect-[3/4] max-h-[72vh] w-full bg-[#161933]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + ANIME_GALLERY.length) % ANIME_GALLERY.length)}
                  aria-label={isAr ? "السابق" : "Previous"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % ANIME_GALLERY.length)}
                  aria-label={isAr ? "التالي" : "Next"}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 text-center space-y-1 border-t border-white/15">
                <p className="text-sm font-extrabold">{isAr ? activeLightbox.captionAr : activeLightbox.captionEn}</p>
                <p className="text-xs text-[#C9D6EA]">{isAr ? activeLightbox.subAr : activeLightbox.subEn}</p>
                <p className="text-[10px] font-mono text-[#FDE047] pt-1" dir="ltr">
                  {lightboxIdx + 1} / {ANIME_GALLERY.length}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
