"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  RotateCcw,
  Sun,
  Moon,
  Share2,
  Copy,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Maximize2,
  Camera,
  Users,
  Coffee,
  Sparkles,
  Award,
  Mic2,
  Compass,
  Landmark,
  ScrollText,
  Play,
  Film,
  Square,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface LeadershipMajlisShowcaseProps {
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
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  defaultPaperMode?: "ivory" | "dark";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

interface MajlisPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const MAJLIS_ASSETS = {
  palaceArrival: "/images/templates/leadership-majlis/palace-arrival.webp",
  majlisHall: "/images/templates/leadership-majlis/majlis-hall.webp",
  royalMajlis: "/images/templates/leadership-majlis/royal-majlis.webp",
  saudiHospitality: "/images/templates/leadership-majlis/saudi-hospitality.webp",
  vipLeaders: "/images/templates/leadership-majlis/vip-leaders.webp",
  executiveNetworking: "/images/templates/leadership-majlis/executive-networking.webp",
} as const;

const MAJLIS_GALLERY: MajlisPhoto[] = [
  {
    id: "majlis-palace",
    src: MAJLIS_ASSETS.palaceArrival,
    captionAr: "واجهة قصر مجلس الريادة عند الغروب",
    captionEn: "Najdi Conference Palace at Sunset",
    subAr: "استقبال رسمي بالسجاد الزمردي والعمارة النجدية المعاصرة",
    subEn: "Emerald arrival carpet framing contemporary Najdi stone arches",
  },
  {
    id: "majlis-hall",
    src: MAJLIS_ASSETS.majlisHall,
    captionAr: "القاعة الرئيسية للحوارات والمنصة",
    captionEn: "Main Najdi Plenary Auditorium",
    subAr: "أقواس هندسية مذهبة ومقاعد مخملية زمردية لكبار الضيوف",
    subEn: "Gilded lattice arches above emerald velvet VIP seating",
  },
  {
    id: "majlis-royal",
    src: MAJLIS_ASSETS.royalMajlis,
    captionAr: "المجلس الملكي المعاصر",
    captionEn: "The Contemporary Royal Majlis",
    subAr: "فضاء مهيب للقاءات المغلقة والمشاورات الاستراتيجية",
    subEn: "Serene marble-and-emerald sanctuary for private leadership councils",
  },
  {
    id: "majlis-hospitality",
    src: MAJLIS_ASSETS.saudiHospitality,
    captionAr: "أصالة الضيافة السعودية والقهوة الذهبية",
    captionEn: "Authentic Saudi Hospitality",
    subAr: "دلة القهوة المذهّبة والتمور الفاخرة وعطر العود الأصيل",
    subEn: "Engraved golden coffee dallah, fine dates, and warm oud incense",
  },
  {
    id: "majlis-leaders",
    src: MAJLIS_ASSETS.vipLeaders,
    captionAr: "منصة القيادات وصنّاع القرار",
    captionEn: "Distinguished Saudi Leaders",
    subAr: "مقاعد الصف الأول لقيادات الأعمال والقطاعات الاستراتيجية",
    subEn: "Front-row gathering of executives and visionary policy leaders",
  },
  {
    id: "majlis-networking",
    src: MAJLIS_ASSETS.executiveNetworking,
    captionAr: "حوارات الشراكة والتواصل التنفيذي",
    captionEn: "Executive Dialogue & Networking",
    subAr: "لقاءات مثمرة تجمع الخبرات السعودية والعالمية تحت المشربيات الذهبية",
    subEn: "Meaningful exchanges beneath sunlit golden mashrabiya screens",
  },
];

const MAJLIS_SWATCHES = [
  { hex: "#06211A", nameAr: "زمردي ليلي", nameEn: "Night Emerald" },
  { hex: "#0B3B2E", nameAr: "زمرد المجلس", nameEn: "Majlis Emerald" },
  { hex: "#C9A24D", nameAr: "ذهب نجدي", nameEn: "Najdi Gold" },
  { hex: "#F5EFE3", nameAr: "عاجي الحجر", nameEn: "Limestone Ivory" },
] as const;

/** Custom inline Najdi stepped-triangle battlement hairline rule (inspired by At-Turaif heritage architecture). */
function NajdiCrestRule({ color = "#C9A24D", className = "" }: { color?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 240 16"
      fill="none"
      aria-hidden="true"
      className={`w-full max-w-[200px] h-4 mx-auto ${className}`}
    >
      <path
        d="M0 12H86L96 4L104 12L112 4L120 12L128 4L136 12L144 4L154 12H240"
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <circle cx="120" cy="12" r="2" fill={color} />
    </svg>
  );
}

/** Subtle architectural corner bracket echoing carved Najdi palace geometry. */
function NajdiCornerBrackets({ color = "#C9A24D" }: { color?: string }) {
  return (
    <>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-6 h-6"
      >
        <path d="M26 2H8V8H2V26" stroke={color} strokeWidth="1.3" strokeOpacity="0.7" />
        <rect x="19" y="5" width="3" height="3" transform="rotate(45 19 5)" fill={color} fillOpacity="0.8" />
      </svg>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-6 h-6 -scale-x-100"
      >
        <path d="M26 2H8V8H2V26" stroke={color} strokeWidth="1.3" strokeOpacity="0.7" />
        <rect x="19" y="5" width="3" height="3" transform="rotate(45 19 5)" fill={color} fillOpacity="0.8" />
      </svg>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-6 h-6 -scale-y-100"
      >
        <path d="M26 2H8V8H2V26" stroke={color} strokeWidth="1.3" strokeOpacity="0.7" />
      </svg>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-6 h-6 -scale-x-100 -scale-y-100"
      >
        <path d="M26 2H8V8H2V26" stroke={color} strokeWidth="1.3" strokeOpacity="0.7" />
      </svg>
    </>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function RevealSection({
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
      { threshold: 0.1, rootMargin: "48px 0px" }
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
 * Bespoke luxury Saudi contemporary conference & executive council experience
 * dedicated exclusively to `leadership-majlis`.
 * Palette: Deep Night Emerald, Majlis Emerald, Burnished Najdi Gold & Limestone Ivory.
 * Features: Parting Najdi lattice opening gate, real scroll-linked parallax bands,
 * stepped architectural SVG frames, keynote leaders roster, hospitality protocol,
 * asymmetric 6-photo gallery with viewport Portal Lightbox, and VIP QR pass (`INV-MAJLIS-2027`).
 */
export function LeadershipMajlisShowcase({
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
  dateStrAr = "14 نوفمبر 2027",
  dateStrEn = "November 14, 2027",
  accentColor = "#C9A24D",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_leadership_majlis.mp4",
  fontFamilyCss,
  defaultPaperMode = "dark",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: LeadershipMajlisShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"ivory" | "dark">(defaultPaperMode);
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
  const [organization, setOrganization] = useState("");
  const [attendance, setAttendance] = useState<"CONFIRMED" | "DECLINED" | null>(null);
  const [guestCount, setGuestCount] = useState(1);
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
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [eventDate]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % MAJLIS_GALLERY.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + MAJLIS_GALLERY.length) % MAJLIS_GALLERY.length));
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
  const gold = accentColor || "#C9A24D";

  const surfaceBg = isIvory ? "bg-[#F5EFE3] text-[#11241E]" : "bg-[#06211A] text-[#FBF7EE]";
  const cardBg = isIvory
    ? "bg-[#FFFDF8] border-[#D4C5A8] text-[#122620]"
    : "bg-[#0B2D24] border-[#C9A24D]/35 text-[#FBF7EE]";
  const insetBg = isIvory
    ? "bg-[#F2EAE0] border-[#D9CCB2]"
    : "bg-[#07211A] border-[#C9A24D]/22";
  const mutedText = isIvory ? "text-[#4D5E57]" : "text-[#C7D3CC]";
  const goldText = isIvory ? "text-[#8C6A1D]" : "text-[#E8CE82]";

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 680);
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const shareWhatsAppUrl = () => {
    const url =
      typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/leadership-majlis";
    const msg = isAr
      ? `يتشرف ${hostsAr} بدعوتكم لحضور ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `${hostsEn} cordially invite you to ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("majlis-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleOpenFilm = () => {
    setIsPlayingFilm(true);
    setFilmReplayKey((k) => k + 1);
    window.setTimeout(() => {
      document.getElementById("majlis-film-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const programItems = isAr
    ? [
        { time: "05:30 م", title: "الوصول والضيافة السعودية", desc: "استقبال كبار الضيوف بالقهوة الذهبية والعود عند البوابة النجدية" },
        { time: "06:30 م", title: "الافتتاحية وكلمة المجلس", desc: "انطلاق الجلسة الرئيسية واستعراض رؤية التحول والريادة" },
        { time: "07:45 م", title: "حوار القادة والطاولات المستديرة", desc: "مداولات استراتيجية مغلقة مع نخبة من صنّاع القرار" },
        { time: "09:15 م", title: "العشاء الملكي وإعلان المبادرات", desc: "مأدبة احتفالية وتوقيع اتفاقيات التعاون والشراكة" },
      ]
    : [
        { time: "05:30 PM", title: "Royal Arrival & Hospitality", desc: "Golden Arabic coffee, fine dates, and oud reception at the Najdi gate" },
        { time: "06:30 PM", title: "Opening Keynote & Vision", desc: "Inaugural address framing leadership and transformation priorities" },
        { time: "07:45 PM", title: "Council Roundtables", desc: "Closed-door strategic dialogues uniting decision-makers" },
        { time: "09:15 PM", title: "Royal Banquet & Partnerships", desc: "Gala dinner and official MOU signing announcements" },
      ];

  const speakers = isAr
    ? [
        { name: "سعادة المهندس فهد السديري", role: "رئيس مجلس التحول الوطني", track: "الكلمة الافتتاحية" },
        { name: "الدكتورة نورة آل الشيخ", role: "خبيرة الاقتصاد والاستدامة", track: "آفاق الاستثمار" },
        { name: "الأستاذ طارق المنصور", role: "عضو منتدب لشراكات المستقبل", track: "قيادة الابتكار" },
      ]
    : [
        { name: "Eng. Fahad Al-Sudairi", role: "Chairman, Transformation Council", track: "Opening Keynote" },
        { name: "Dr. Noura Al-Sheikh", role: "Economic & Sustainability Advisor", track: "Investment Outlook" },
        { name: "Mr. Tariq Al-Mansour", role: "Managing Partner, Future Alliances", track: "Innovation Leadership" },
      ];

  const hospitalityItems = isAr
    ? [
        { icon: Coffee, label: "القهوة السعودية المختصة", note: "بدلة مذهّبة وتمور فاخرة" },
        { icon: Landmark, label: "مجالس الحوار الخاصة", note: "قاعات مغلقة لكبار الضيوف" },
        { icon: ScrollText, label: "بروتوكول الاستقبال VIP", note: "مرافقة فورية وتصريح QR" },
      ]
    : [
        { icon: Coffee, label: "Specialty Saudi Coffee", note: "Golden dallah & heritage dates" },
        { icon: Landmark, label: "Private Council Salons", note: "Dedicated suites for executives" },
        { icon: ScrollText, label: "VIP Arrival Protocol", note: "Curated welcome & QR pass" },
      ];

  const heroParallax = reducedMotion ? 0 : Math.min(42, scrollOffset * 0.14);
  const majlisParallax = reducedMotion ? 0 : Math.max(-24, Math.min(24, (scrollOffset - 620) * 0.08));
  const hospitalityParallax = reducedMotion ? 0 : Math.max(-22, Math.min(22, (scrollOffset - 1250) * 0.07));

  const activeLightbox = lightboxIdx !== null ? MAJLIS_GALLERY[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[404px]";

  return (
    <div
      className="w-full flex flex-col items-center space-y-4"
      data-testid="leadership-majlis-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#09271F] border border-[#C9A24D]/35 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("dark")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isIvory ? "bg-[#C9A24D] text-[#06211A] shadow-sm" : "text-[#CFD9D3] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "زمردي ملكي" : "Emerald"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("ivory")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isIvory ? "bg-[#F5EFE3] text-[#0C261E] shadow-sm" : "text-[#CFD9D3] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#C9A24D]" />
            <span>{isAr ? "عاجي الحجر" : "Ivory"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1.5 rounded-xl bg-[#0F382C] border border-[#C9A24D]/35 text-[#F0E6CF] hover:border-[#C9A24D] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#0F382C] border border-[#C9A24D]/35 text-[#F0E6CF] hover:border-[#C9A24D] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#C9A24D]" />}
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
              title={isAr ? "إعادة عرض البوابة" : "Replay gate"}
              aria-label={isAr ? "إعادة عرض البوابة" : "Replay gate"}
              className="p-1.5 rounded-xl bg-[#0F382C] border border-[#C9A24D]/35 text-[#CFD9D3] hover:text-white hover:border-[#C9A24D] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Royal Saudi Architectural Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[40px] p-2.5 bg-[#041510] shadow-[0_32px_95px_rgba(0,0,0,0.88)] border-2 transition-all duration-500`}
        style={{ borderColor: `${gold}70` }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className={`relative w-full rounded-[32px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
          {/* Top Speaker Notch */}
          <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
            <div className="w-20 h-4 bg-[#041510] rounded-full border border-white/10" />
          </div>

          {!isOpened ? (
            /* ===================================================== */
            /* ACT 1: CINEMATIC NAJDI PALACE GATE OPENING            */
            /* ===================================================== */
            <div
              data-testid="majlis-closed-cover"
              className="relative w-full aspect-[9/16] max-h-[690px] min-h-[560px] overflow-hidden cursor-pointer group"
              onClick={handleOpen}
            >
              {/* Palace Arrival Golden-Hour Background */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MAJLIS_ASSETS.palaceArrival}
                alt={isAr ? "قصر مجلس الريادة عند الغروب" : "Leadership Majlis Palace at Sunset"}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out ${
                  isOpening ? "scale-110" : "scale-100 group-hover:scale-105"
                }`}
              />

              {/* Subtle Golden Horizon Ambient Glow */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 24%, rgba(232,206,130,0.22) 0%, rgba(6,33,26,0.08) 42%, rgba(4,21,16,0.92) 92%)",
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041510] via-[#06211A]/25 to-[#06211A]/55" />

              {/* Parting Emerald-Gold Najdi Lattice Doors Overlay (sweeps apart on tap) */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-[#C9A24D]/45 transition-transform duration-700 ease-in-out ${
                  isOpening ? "translate-x-full opacity-95" : "translate-x-0 opacity-20"
                }`}
                style={{
                  background:
                    "linear-gradient(270deg, rgba(6,33,26,0.88) 0%, rgba(11,59,46,0.45) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-[#C9A24D]/45 transition-transform duration-700 ease-in-out ${
                  isOpening ? "-translate-x-full opacity-95" : "translate-x-0 opacity-20"
                }`}
                style={{
                  background:
                    "linear-gradient(90deg, rgba(6,33,26,0.88) 0%, rgba(11,59,46,0.45) 100%)",
                }}
              />

              {/* Outer Double Gold Architectural Hairline + Stepped Najdi Corners */}
              <div
                className="pointer-events-none absolute inset-3.5 rounded-[24px] border"
                style={{ borderColor: `${gold}90` }}
              />
              <NajdiCornerBrackets color={gold} />

              {/* Top Official Majlis Crest & Optional Corporate Logo */}
              <div
                className={`relative z-10 pt-10 px-6 text-center space-y-2.5 transition-all duration-500 ${
                  isOpening ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
                }`}
              >
                {customPhotoUrl && (
                  <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border border-[#C9A24D]/75 bg-white/95 p-1 shadow-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={customPhotoUrl}
                      alt={isAr ? "شعار الجهة المنظمة" : "Organization Logo"}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#06211A]/80 backdrop-blur-md border border-[#C9A24D]/65 text-[#F4E3B0] text-[10px] font-bold tracking-[0.14em] uppercase shadow-lg">
                  <Building2 className="w-3.5 h-3.5 text-[#E8CE82]" />
                  <span>{isAr ? "دعوة ملكية خاصة · مجلس الريادة" : "ROYAL EXECUTIVE INVITATION"}</span>
                </div>

                <p className="text-[11px] font-semibold text-[#F6EFE2]/95 font-arabic drop-shadow">
                  {isAr ? hostsAr : hostsEn}
                </p>
              </div>

              {/* Bottom Title & Parting-Gate Golden Seal Button */}
              <div
                className={`absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-3.5 transition-all duration-500 ${
                  isOpening ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
                }`}
              >
                <NajdiCrestRule color={gold} />

                <div className="space-y-1">
                  <p className="text-[11px] font-bold text-[#E8CE82] font-arabic tracking-wide">
                    {isAr ? titleAr : titleEn}
                  </p>
                  <h2 className="text-[28px] font-extrabold text-[#FFFFFF] font-amiri leading-tight drop-shadow-xl">
                    {isAr ? headlineAr : headlineEn}
                  </h2>
                  <p className="text-[11.5px] text-[#EDE5D6] font-semibold">
                    {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="majlis-open-gate-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpen();
                    }}
                    className="px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 shadow-[0_12px_36px_rgba(201,162,77,0.42)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, #F3DFA0 0%, ${gold} 55%, #9B7728 100%)`,
                      color: "#06211A",
                    }}
                  >
                    <Award className="w-4 h-4" />
                    <span>{isAr ? "ادخلوا مجلس الريادة" : "Enter Leadership Majlis"}</span>
                  </button>
                  <span className="text-[10px] text-[#D7DDD9]/90 font-arabic">
                    {isAr ? "هوية سعودية معاصرة بتأثيرات تمرير حية" : "Contemporary Saudi luxury with live parallax"}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* ===================================================== */
            /* ACT 2: OPENED PARALLAX NAJDI EDITORIAL EXPERIENCE     */
            /* ===================================================== */
            <div
              data-testid="majlis-opened-suite"
              onScroll={handleSuiteScroll}
              className="w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
            >
              {/* --- HERO: NAJDI PLENARY AUDITORIUM WITH PARALLAX --- */}
              <RevealSection>
                <div className="text-center space-y-3">
                  {customPhotoUrl && (
                    <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden border border-[#C9A24D]/60 bg-white/95 p-1 shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={customPhotoUrl}
                        alt={isAr ? "شعار الجهة" : "Organization Logo"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border"
                    style={{
                      borderColor: `${gold}66`,
                      backgroundColor: isIvory ? "#EAE0CE" : "rgba(201,162,77,0.14)",
                      color: isIvory ? "#7A5B14" : "#F3DFA0",
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAr ? "مجلس الريادة · القمة التنفيذية" : "ROYAL LEADERSHIP MAJLIS"}</span>
                  </div>

                  <h1 className="text-[26px] font-extrabold font-amiri leading-snug">
                    {isAr ? headlineAr : headlineEn}
                  </h1>
                  <p className={`text-xs font-medium ${mutedText}`}>
                    {isAr ? hostsAr : hostsEn}
                  </p>

                  {/* Stepped Arch Najdi Hero Container with Smooth Parallax */}
                  <div
                    className="relative mx-auto w-full max-w-[336px] aspect-[3/4] rounded-t-[130px] rounded-b-[22px] overflow-hidden border-2 shadow-[0_22px_50px_rgba(0,0,0,0.5)] mt-2 bg-[#041510]"
                    style={{ borderColor: `${gold}99` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={MAJLIS_ASSETS.majlisHall}
                      alt={isAr ? "القاعة الرئيسية لمجلس الريادة" : "Leadership Majlis Main Auditorium"}
                      style={{ transform: `translate3d(0, ${heroParallax}px, 0) scale(1.12)` }}
                      className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#041510] via-[#041510]/65 to-transparent" />
                    {/* Subtle Golden Interior Rim */}
                    <div
                      className="pointer-events-none absolute inset-2.5 rounded-t-[122px] rounded-b-[16px] border"
                      style={{ borderColor: `${gold}44` }}
                    />
                    <div className="absolute bottom-3.5 inset-x-4 text-center space-y-1.5">
                      <NajdiCrestRule color={gold} className="max-w-[140px]" />
                      <p className="text-[11.5px] font-bold text-[#F6E5B2] drop-shadow">{isAr ? dateStrAr : dateStrEn}</p>
                      <p className="text-[10px] text-[#FBF7EE] truncate max-w-[270px] mx-auto drop-shadow">
                        {isAr ? venueAr : venueEn}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={scrollToRsvp}
                      className="px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg transition hover:brightness-110 cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, #F3DFA0 0%, ${gold} 100%)`,
                        color: "#06211A",
                      }}
                    >
                      <span>{isAr ? "تأكيد الحضور الرسمي" : "Confirm Attendance"}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {heroVideoUrl && (
                      <button
                        type="button"
                        data-testid="majlis-hero-film-btn"
                        onClick={handleOpenFilm}
                        className="px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition hover:brightness-110 cursor-pointer"
                        style={{
                          borderColor: `${gold}80`,
                          color: isIvory ? "#6E5213" : "#F3DFA0",
                          backgroundColor: isIvory ? "#EAE0CE" : "rgba(201,162,77,0.12)",
                        }}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isAr ? "شاهد فيلم المجلس" : "Watch Film"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </RevealSection>

              {/* --- CINEMATIC 16:9 WIDESCREEN FILM THEATER --- */}
              {heroVideoUrl && (
                <RevealSection delayMs={30}>
                  <div
                    id="majlis-film-section"
                    data-testid="majlis-film-section"
                    className={`relative rounded-2xl border p-3.5 space-y-2.5 overflow-hidden ${cardBg}`}
                  >
                    <NajdiCornerBrackets color={gold} />
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold">
                      <Film className="w-3.5 h-3.5" style={{ color: gold }} />
                      <span className={goldText}>
                        {isAr ? "فيلم مجلس الريادة · العرض السينمائي" : "Leadership Majlis · Cinematic Film"}
                      </span>
                    </div>

                    <div
                      className="relative w-full aspect-video rounded-xl overflow-hidden border bg-[#041510] shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                      style={{ borderColor: `${gold}66` }}
                    >
                      {isPlayingFilm ? (
                        <video
                          key={filmReplayKey}
                          data-testid="majlis-film-video"
                          src={heroVideoUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={isAr ? "فيلم مجلس الريادة السينمائي" : "Leadership Majlis Cinematic Film"}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <button
                          type="button"
                          data-testid="majlis-film-poster-btn"
                          onClick={() => {
                            setIsPlayingFilm(true);
                            setFilmReplayKey((k) => k + 1);
                          }}
                          className="group relative w-full h-full block cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={MAJLIS_ASSETS.palaceArrival}
                            alt={isAr ? "تشغيل فيلم مجلس الريادة" : "Play Leadership Majlis Film"}
                            className="w-full h-full object-cover object-[50%_58%] transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#041510]/85 via-[#06211A]/25 to-[#06211A]/35" />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4">
                            <span
                              className="w-12 h-12 rounded-full flex items-center justify-center shadow-[0_10px_28px_rgba(201,162,77,0.45)] transition-transform duration-300 group-hover:scale-110"
                              style={{
                                background: `linear-gradient(135deg, #F3DFA0 0%, ${gold} 100%)`,
                                color: "#06211A",
                              }}
                            >
                              <Play className="w-5 h-5 fill-current ms-0.5" />
                            </span>
                            <span className="text-[11px] font-bold text-[#FBF7EE] drop-shadow">
                              {isAr ? "تشغيل العرض السينمائي · 10 ثوانٍ" : "Play Cinematic Film · 10s"}
                            </span>
                          </div>
                        </button>
                      )}
                    </div>

                    {isPlayingFilm ? (
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                        <button
                          type="button"
                          data-testid="majlis-film-stop-btn"
                          onClick={() => setIsPlayingFilm(false)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${insetBg}`}
                          style={{ color: isIvory ? "#5C430E" : "#F3DFA0" }}
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>{isAr ? "إيقاف الفيلم والعودة للصورة" : "Stop Film & Show Poster"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilmReplayKey((k) => k + 1)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 border transition cursor-pointer ${insetBg} ${mutedText}`}
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isAr ? "إعادة" : "Replay"}</span>
                        </button>
                      </div>
                    ) : (
                      <p className={`px-4 text-center text-[10px] leading-relaxed ${mutedText}`}>
                        {isAr
                          ? "جولة بصرية صامتة بالأبعاد السينمائية الكاملة (16:9) عبر القصر والضيافة السعودية"
                          : "Silent full-frame (16:9) visual journey through the Najdi palace and hospitality"}
                      </p>
                    )}
                  </div>
                </RevealSection>
              )}

              {/* --- OFFICIAL BLESSING & NAJDI ARCHITECTURAL PLAQUE --- */}
              <RevealSection delayMs={40}>
                <div className={`relative rounded-2xl border p-6 text-center space-y-2.5 overflow-hidden ${cardBg}`}>
                  <NajdiCornerBrackets color={gold} />
                  <div className={`text-xs font-bold font-amiri ${goldText}`}>
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </div>
                  <p className="text-lg font-extrabold font-amiri leading-relaxed">
                    «وَشَاوِرْهُمْ فِي الْأَمْرِ»
                  </p>
                  <NajdiCrestRule color={gold} className="max-w-[150px]" />
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    {isAr ? poemAr : poemEn}
                  </p>
                </div>
              </RevealSection>

              {/* --- LIVE COUNTDOWN & CALENDAR --- */}
              <RevealSection delayMs={60}>
                <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold">
                    <Clock className="w-3.5 h-3.5" style={{ color: gold }} />
                    <span className={goldText}>
                      {isAr ? "العد التنازلي لانعقاد المجلس" : "Countdown to the Majlis"}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2" dir="ltr">
                    {[
                      { v: countdown.days, lAr: "يوم", lEn: "Days" },
                      { v: countdown.hours, lAr: "ساعة", lEn: "Hrs" },
                      { v: countdown.minutes, lAr: "دقيقة", lEn: "Min" },
                      { v: countdown.seconds, lAr: "ثانية", lEn: "Sec" },
                    ].map((item) => (
                      <div key={item.lEn} className={`rounded-xl py-2.5 px-1 border ${insetBg}`}>
                        <div className="text-lg font-extrabold font-mono leading-none" style={{ color: gold }}>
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
              </RevealSection>

              {/* --- PARALLAX STORY BAND 1: THE ROYAL MAJLIS --- */}
              <RevealSection delayMs={70}>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(2)}
                  className="group relative w-full h-[250px] rounded-2xl overflow-hidden border border-[#C9A24D]/45 text-start shadow-xl cursor-pointer bg-[#041510]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MAJLIS_ASSETS.royalMajlis}
                    alt={isAr ? "المجلس الملكي المعاصر" : "The Contemporary Royal Majlis"}
                    style={{ transform: `translate3d(0, ${majlisParallax}px, 0) scale(1.18)` }}
                    className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none transition-opacity duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041510]/95 via-[#06211A]/35 to-transparent" />
                  <div className="absolute top-3 left-3 w-7 h-7 rounded-full bg-black/55 border border-[#C9A24D]/50 flex items-center justify-center opacity-80 group-hover:opacity-100 transition">
                    <Maximize2 className="w-3.5 h-3.5 text-[#F3DFA0]" />
                  </div>
                  <div className="absolute bottom-4 inset-x-4 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#E8CE82]">
                      <Compass className="w-3.5 h-3.5" />
                      <span>{isAr ? "روح المجلس السعودي" : "THE VISION OF THE MAJLIS"}</span>
                    </div>
                    <h3 className="text-base font-extrabold font-amiri text-[#FFFFFF]">
                      {isAr ? "حوار النخبة تحت الأقواس النجدية" : "Executive Dialogue Under Najdi Arches"}
                    </h3>
                    <p className="text-[10.5px] text-[#E4DFD4] leading-relaxed">
                      {isAr
                        ? "مساحة استثنائية تجمع الحكمة القيادية والاستشراف المستقبلي لبناء شراكات تدوم."
                        : "An invitation-only council uniting visionary governance and enduring partnerships."}
                    </p>
                  </div>
                </button>
              </RevealSection>

              {/* --- DISTINGUISHED SPEAKERS & LEADERS SPOTLIGHT --- */}
              <RevealSection delayMs={90}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-center">
                    <Mic2 className="w-3.5 h-3.5" style={{ color: gold }} />
                    <h3 className={`text-sm font-extrabold ${goldText}`}>
                      {isAr ? "القيادات والمتحدثون المشاركون" : "Keynote Leaders & Speakers"}
                    </h3>
                  </div>

                  {/* Feature Portrait from Saudi Leaders Front Row */}
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(4)}
                    className="group relative w-full aspect-[4/5] rounded-xl overflow-hidden border border-[#C9A24D]/40 cursor-pointer bg-[#041510]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={MAJLIS_ASSETS.vipLeaders}
                      alt={isAr ? "قيادات الأعمال في الصف الأول" : "Distinguished Saudi Business Leaders"}
                      className="w-full h-full object-cover object-[50%_58%] transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041510]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10px] text-[#F6E5B2] font-bold">
                      <span>{isAr ? "صفوة صنّاع القرار" : "Front-Row Leadership"}</span>
                      <Maximize2 className="w-3 h-3" />
                    </div>
                  </button>

                  <div className="space-y-2">
                    {speakers.map((sp, i) => (
                      <div key={i} className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border ${insetBg}`}>
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-extrabold leading-snug">{sp.name}</div>
                          <div className={`text-[9.5px] mt-0.5 ${mutedText}`}>{sp.role}</div>
                        </div>
                        <span
                          className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold border"
                          style={{
                            borderColor: `${gold}55`,
                            color: isIvory ? "#7A5B14" : "#E8CE82",
                            backgroundColor: isIvory ? "#EAE0CE" : "rgba(201,162,77,0.12)",
                          }}
                        >
                          {sp.track}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </RevealSection>

              {/* --- CONFERENCE PROGRAM TIMELINE --- */}
              <RevealSection delayMs={100}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-center">
                    <Calendar className="w-3.5 h-3.5" style={{ color: gold }} />
                    <h3 className={`text-sm font-extrabold ${goldText}`}>
                      {isAr ? "برنامج المؤتمر والفعاليات" : "Conference Program"}
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {programItems.map((row, idx) => (
                      <div key={idx} className={`flex items-start gap-3 p-2.5 rounded-xl border ${insetBg}`}>
                        <div
                          className="px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: isIvory ? "#EAE0CE" : "rgba(201,162,77,0.18)",
                            color: isIvory ? "#7A5B14" : "#F3DFA0",
                          }}
                        >
                          {row.time}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-snug">{row.title}</div>
                          <div className={`text-[10px] mt-0.5 leading-relaxed ${mutedText}`}>
                            {row.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </RevealSection>

              {/* --- PARALLAX STORY BAND 2: AUTHENTIC SAUDI HOSPITALITY --- */}
              <RevealSection delayMs={110}>
                <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(3)}
                    className="group relative w-full h-[210px] overflow-hidden block cursor-pointer bg-[#041510]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={MAJLIS_ASSETS.saudiHospitality}
                      alt={isAr ? "القهوة السعودية والضيافة الملكية" : "Saudi Hospitality Coffee Dallah"}
                      style={{ transform: `translate3d(0, ${hospitalityParallax}px, 0) scale(1.18)` }}
                      className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041510]/90 via-[#041510]/20 to-transparent" />
                    <div className="absolute bottom-3 inset-x-4 text-center space-y-0.5">
                      <span className="text-[10px] font-bold text-[#E8CE82]">
                        {isAr ? "كرم الضيافة الأصيل" : "AUTHENTIC HOSPITALITY"}
                      </span>
                      <h3 className="text-sm font-extrabold font-amiri text-[#FFFFFF]">
                        {isAr ? "أهلاً بكم على مأدبة القهوة السعودية والعود" : "Welcomed with Golden Coffee & Oud"}
                      </h3>
                    </div>
                  </button>
                  <div className="grid grid-cols-3 gap-2 p-3">
                    {hospitalityItems.map((h, i) => {
                      const Icon = h.icon;
                      return (
                        <div key={i} className={`rounded-xl border p-2 text-center space-y-1 ${insetBg}`}>
                          <Icon className="w-4 h-4 mx-auto" style={{ color: gold }} />
                          <div className="text-[9.5px] font-extrabold leading-tight">{h.label}</div>
                          <div className={`text-[8.5px] leading-tight ${mutedText}`}>{h.note}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </RevealSection>

              {/* --- CREATIVE 6-PHOTO ASYMMETRIC GALLERY (PORTAL LIGHTBOX) --- */}
              <RevealSection delayMs={120}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="majlis-photo-gallery">
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: gold }}>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{isAr ? "معرض قاعات مجلس الريادة" : "MAJLIS ARCHITECTURE GALLERY"}</span>
                    </div>
                    <h3 className="text-sm font-extrabold">
                      {isAr ? "رحلة بصرية في أرجاء القصر" : "Inside the Royal Majlis"}
                    </h3>
                  </div>

                  {/* Feature Tall Card: Executive Networking under Mashrabiya */}
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(5)}
                    data-testid="majlis-gallery-item-5"
                    className="group relative w-full aspect-[4/5] rounded-xl overflow-hidden border border-[#C9A24D]/45 cursor-pointer bg-[#041510]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={MAJLIS_ASSETS.executiveNetworking}
                      alt={isAr ? MAJLIS_GALLERY[5]!.captionAr : MAJLIS_GALLERY[5]!.captionEn}
                      loading="lazy"
                      className="w-full h-full object-cover object-[50%_62%] transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041510]/85 via-transparent to-transparent" />
                    <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/60 border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Maximize2 className="w-3 h-3 text-[#F3DFA0]" />
                    </div>
                    <div className="absolute bottom-2.5 inset-x-3 text-center">
                      <p className="text-[11px] font-bold text-[#FBF7EE]">
                        {isAr ? MAJLIS_GALLERY[5]!.captionAr : MAJLIS_GALLERY[5]!.captionEn}
                      </p>
                    </div>
                  </button>

                  {/* Balanced Mosaic Grid of Remaining 5 Photos (6th shown above — all 6 accessible!) */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {MAJLIS_GALLERY.slice(0, 4).map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        data-testid={`majlis-gallery-item-${idx}`}
                        className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#C9A24D]/40 cursor-pointer bg-[#041510]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.src}
                          alt={isAr ? photo.captionAr : photo.captionEn}
                          loading="lazy"
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          <Maximize2 className="w-3 h-3 text-[#F3DFA0]" />
                        </div>
                        <div className="absolute bottom-2 inset-x-2 text-center">
                          <p className="text-[9.5px] font-bold text-[#FBF7EE] leading-snug line-clamp-1">
                            {isAr ? photo.captionAr : photo.captionEn}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </RevealSection>

              {/* --- ROYAL EMERALD & NAJDI GOLD PALETTE --- */}
              <RevealSection delayMs={130}>
                <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                  <h3 className={`text-xs font-extrabold ${goldText}`}>
                    {isAr ? "الهوية البصرية وبروتوكول المجلس" : "Royal Majlis Identity Palette"}
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {MAJLIS_SWATCHES.map((sw) => (
                      <div key={sw.hex} className="flex flex-col items-center gap-1.5">
                        <span
                          className="w-8 h-8 rounded-full border-2 border-white/30 shadow-md"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <span className={`text-[9.5px] font-semibold ${mutedText}`}>
                          {isAr ? sw.nameAr : sw.nameEn}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </RevealSection>

              {/* --- VENUE ROUTE MAP --- */}
              <RevealSection delayMs={140}>
                <div className={isIvory ? "[&_h4]:!text-[#122620] [&_p]:!text-[#4D5E57]" : ""}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    accentColor={gold}
                    variant={isIvory ? "ivory" : "dark"}
                    locale={locale}
                  />
                </div>
              </RevealSection>

              {/* --- OFFICIAL RSVP & DIGITAL QR PASS + SHARE --- */}
              <RevealSection delayMs={150}>
                <div id="majlis-rsvp-section" className={`relative rounded-2xl border p-4 space-y-3 overflow-hidden ${cardBg}`}>
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: gold }}>
                      <Users className="w-3.5 h-3.5" />
                      <span>{isAr ? "تأكيد الحضور الرسمي" : "OFFICIAL MAJLIS RSVP"}</span>
                    </div>
                    <h3 className="text-sm font-extrabold">
                      {isAr ? "يسعدنا تشريفكم وإصدار بطاقة الدخول" : "Confirm Attendance & Issue Pass"}
                    </h3>
                  </div>

                  {attendance === "CONFIRMED" ? (
                    <div className="rounded-2xl bg-emerald-950/75 border border-[#C9A24D]/55 p-4 text-center space-y-2.5 text-emerald-50">
                      <CheckCircle2 className="w-8 h-8 text-[#E8CE82] mx-auto" />
                      <div className="text-xs font-extrabold">
                        {isAr
                          ? `تم اعتماد حضور ${guestName.trim() || "ضيفنا الكريم"} (${guestCount})`
                          : `Pass Confirmed for ${guestName.trim() || "Honored Guest"} (${guestCount})`}
                      </div>
                      {organization.trim() && (
                        <div className="text-[10.5px] text-[#E8CE82] font-semibold">
                          {organization.trim()}
                        </div>
                      )}
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5EFE3] text-[#06211A] text-[10px] font-mono font-bold shadow">
                        <QrCode className="w-4 h-4" />
                        <span>INV-MAJLIS-2027</span>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => setAttendance(null)}
                          className="text-[10px] underline text-[#E8CE82] cursor-pointer"
                        >
                          {isAr ? "تعديل البيانات" : "Edit response"}
                        </button>
                      </div>
                    </div>
                  ) : attendance === "DECLINED" ? (
                    <div className="rounded-2xl bg-[#0A261E] border border-[#C9A24D]/30 p-4 text-center space-y-2">
                      <p className="text-xs font-bold text-[#F0E6CF]">
                        {isAr ? "نقدّر اعتذاركم ونأمل الترحيب بكم في مجالسنا القادمة" : "Thank you — we hope to welcome you at our next council"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAttendance(null)}
                        className="text-[10px] underline text-[#E8CE82] cursor-pointer"
                      >
                        {isAr ? "تعديل الرد" : "Edit response"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={isAr ? "الاسم الكريم / اللقب (اختياري)" : "Full name / title (optional)"}
                        className={`w-full min-h-[40px] px-3 rounded-xl text-xs border focus:outline-none ${
                          isIvory
                            ? "bg-[#F5EFE3] border-[#D4C5A8] text-[#11241E] focus:border-[#8C6A1D]"
                            : "bg-[#06211A] border-[#C9A24D]/35 text-white focus:border-[#C9A24D]"
                        }`}
                      />
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder={isAr ? "الجهة / المؤسسة (اختياري)" : "Organization (optional)"}
                        className={`w-full min-h-[40px] px-3 rounded-xl text-xs border focus:outline-none ${
                          isIvory
                            ? "bg-[#F5EFE3] border-[#D4C5A8] text-[#11241E] focus:border-[#8C6A1D]"
                            : "bg-[#06211A] border-[#C9A24D]/35 text-white focus:border-[#C9A24D]"
                        }`}
                      />
                      <div className="flex items-center justify-between text-[11px] font-semibold px-1">
                        <span className={mutedText}>{isAr ? "عدد الضيوف" : "Guests"}</span>
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="w-7 h-7 rounded-lg border border-[#C9A24D]/45 text-xs font-bold cursor-pointer hover:bg-[#C9A24D]/15"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(4, c + 1))}
                            className="w-7 h-7 rounded-lg border border-[#C9A24D]/45 text-xs font-bold cursor-pointer hover:bg-[#C9A24D]/15"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          data-testid="majlis-rsvp-confirm-btn"
                          onClick={() => {
                            setAttendance("CONFIRMED");
                            onRsvpConfirm?.();
                          }}
                          className="min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition hover:brightness-110"
                          style={{
                            background: `linear-gradient(135deg, #F3DFA0 0%, ${gold} 100%)`,
                            color: "#06211A",
                          }}
                        >
                          {isAr ? "تأكيد الحضور" : "Confirm Seat"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendance("DECLINED")}
                          className={`min-h-[42px] rounded-xl text-xs font-bold border cursor-pointer transition ${
                            isIvory
                              ? "bg-[#ECE3D2] border-[#CFC0A3] text-[#2A3D36] hover:bg-[#E1D4BC]"
                              : "bg-[#0F382C] border-[#C9A24D]/35 text-[#D7DDD9] hover:border-[#C9A24D]"
                          }`}
                        >
                          {isAr ? "أعتذر بلطف" : "Regretfully Decline"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick Share Strip */}
                  <div className="pt-2 border-t border-[#C9A24D]/25 flex items-center justify-center gap-2">
                    <a
                      href={shareWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[38px] rounded-xl bg-emerald-900/60 border border-emerald-400/40 text-emerald-100 hover:bg-emerald-800/70 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "مشاركة واتساب" : "WhatsApp"}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className={`flex-1 min-h-[38px] rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        isIvory
                          ? "bg-[#F2EAE0] border-[#D4C5A8] text-[#11241E]"
                          : "bg-[#0F382C] border-[#C9A24D]/35 text-[#F0E6CF] hover:border-[#C9A24D]"
                      }`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" style={{ color: gold }} />}
                      <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Copied!") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                    </button>
                  </div>
                </div>
              </RevealSection>
            </div>
          )}
        </div>
      </div>

      {/* True Viewport Portal Lightbox for All 6 Majlis Photos */}
      {mounted &&
        activeLightbox &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-[#041510]/94 backdrop-blur-lg flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
          >
            <div
              className="relative max-w-sm w-full rounded-3xl overflow-hidden bg-[#0B2D24] border-2 border-[#C9A24D]/70 shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/75 border border-white/25 text-white flex items-center justify-center hover:bg-[#C9A24D] hover:text-[#06211A] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i === null ? 0 : (i - 1 + MAJLIS_GALLERY.length) % MAJLIS_GALLERY.length))
                }
                aria-label={isAr ? "الصورة السابقة" : "Previous"}
                className="absolute top-1/2 -translate-y-1/2 left-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#C9A24D] hover:text-[#06211A] transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i === null ? 0 : (i + 1) % MAJLIS_GALLERY.length))
                }
                aria-label={isAr ? "الصورة التالية" : "Next"}
                className="absolute top-1/2 -translate-y-1/2 right-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#C9A24D] hover:text-[#06211A] transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="relative w-full aspect-[9/16] max-h-[72vh] bg-[#041510] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="p-4 text-center bg-[#0B2D24] border-t border-[#C9A24D]/35 space-y-1">
                <p className="text-sm font-bold text-[#FBF7EE]">
                  {isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                </p>
                <p className="text-[11px] text-[#C7D3CC]">
                  {isAr ? activeLightbox.subAr : activeLightbox.subEn}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
