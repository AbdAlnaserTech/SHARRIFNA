"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Award,
  Camera,
  Users,
  Play,
  Pause,
  Film,
  Briefcase,
  Globe,
  Lightbulb,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface ExecutiveSummitShowcaseProps {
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
  fontFamilyCss?: string;
  defaultPaperMode?: "ivory" | "dark";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

interface SummitPhoto {
  id: string;
  src: string;
  orientation: "portrait" | "landscape";
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const EXECUTIVE_SUMMIT_ASSETS = {
  cover: "/images/templates/executive-summit/cover.webp",
  vipNetworking: "/images/templates/executive-summit/vip-networking.webp",
  amberHall: "/images/templates/executive-summit/amber-hall.webp",
  modernLobby: "/images/templates/executive-summit/modern-lobby.webp",
  domeForum: "/images/templates/executive-summit/dome-forum.webp",
  diplomaticAssembly: "/images/templates/executive-summit/diplomatic-assembly.webp",
  film: "/videos/themes/reel_executive_summit.mp4",
} as const;

const SUMMIT_GALLERY: SummitPhoto[] = [
  {
    id: "summit-cover",
    src: EXECUTIVE_SUMMIT_ASSETS.cover,
    orientation: "portrait",
    captionAr: "القاعة الرئيسية للجلسة الافتتاحية",
    captionEn: "Main Keynote Auditorium",
    subAr: "مسرح بانورامي مجهز بأحدث أنظمة العرض والحوار التنفيذي",
    subEn: "Panoramic auditorium equipped for flagship executive dialogues",
  },
  {
    id: "summit-vip",
    src: EXECUTIVE_SUMMIT_ASSETS.vipNetworking,
    orientation: "portrait",
    captionAr: "ردهة التواصل لكبار الشخصيات",
    captionEn: "VIP Executive Networking Lounge",
    subAr: "مساحة راقية للقاءات الثنائية وبناء الشراكات الاستراتيجية",
    subEn: "Refined marble foyer designed for bilateral leadership meetings",
  },
  {
    id: "summit-amber",
    src: EXECUTIVE_SUMMIT_ASSETS.amberHall,
    orientation: "landscape",
    captionAr: "مسرح الكلمات الرئيسية",
    captionEn: "Amber Keynote Theater",
    subAr: "جلسات معمّقة يقودها أبرز صنّاع القرار والخبراء الدوليين",
    subEn: "In-depth keynotes led by global decision-makers and strategists",
  },
  {
    id: "summit-lobby",
    src: EXECUTIVE_SUMMIT_ASSETS.modernLobby,
    orientation: "landscape",
    captionAr: "البهو الزجاجي ومناطق الضيافة",
    captionEn: "Daylit Executive Atrium",
    subAr: "بيئة مشرقة للقاءات الوفود والمداولات الجانبية",
    subEn: "Sunlit gathering pavilion for delegation exchanges",
  },
  {
    id: "summit-dome",
    src: EXECUTIVE_SUMMIT_ASSETS.domeForum,
    orientation: "landscape",
    captionAr: "ساحة القبة الهندسية للمنتدى",
    captionEn: "Geometric Dome Forum",
    subAr: "طراز معماري أيقوني يحتضن المعرض المصاحب والوفود الرسمية",
    subEn: "Iconic architectural canopy hosting official delegations and exhibits",
  },
  {
    id: "summit-diplomatic",
    src: EXECUTIVE_SUMMIT_ASSETS.diplomaticAssembly,
    orientation: "landscape",
    captionAr: "قاعة الجلسات العامة والمداولات",
    captionEn: "Plenary Diplomatic Assembly",
    subAr: "مدرج رسمي لاعتماد التوصيات وإطلاق المبادرات المشتركة",
    subEn: "Formal amphitheater for resolutions and strategic initiatives",
  },
];

const EXECUTIVE_SWATCHES = [
  { hex: "#0B0E14", nameAr: "كحلي تنفيذي", nameEn: "Obsidian Navy" },
  { hex: "#D4AF37", nameAr: "ذهبي شامبانيا", nameEn: "Champagne Gold" },
  { hex: "#F4ECE0", nameAr: "عاجي راقٍ", nameEn: "Warm Ivory" },
  { hex: "#1E3A5F", nameAr: "أزرق دبلوماسي", nameEn: "Sapphire Blue" },
] as const;

function RevealBlock({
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
      { threshold: 0.12, rootMargin: "40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Bespoke luxury conference & VIP forum experience dedicated exclusively to `executive-summit`.
 * Palette: Obsidian Navy, Champagne Gold, Warm Ivory, and Deep Diplomatic Sapphire.
 */
export function ExecutiveSummitShowcase({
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
  dateStrAr = "18 أكتوبر 2027",
  dateStrEn = "October 18, 2027",
  accentColor = "#D4AF37",
  customPhotoUrl = null,
  fontFamilyCss,
  defaultPaperMode = "dark",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: ExecutiveSummitShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"ivory" | "dark">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [showFilm, setShowFilm] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  // VIP Registration state
  const [delegateName, setDelegateName] = useState("");
  const [organization, setOrganization] = useState("");
  const [attendance, setAttendance] = useState<"CONFIRMED" | "DECLINED" | null>(null);
  const [guestCount, setGuestCount] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    setMounted(true);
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
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % SUMMIT_GALLERY.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + SUMMIT_GALLERY.length) % SUMMIT_GALLERY.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx]);

  const isIvory = paperMode === "ivory";
  const gold = accentColor || "#D4AF37";

  const surfaceBg = isIvory ? "bg-[#F6F2EA] text-[#141923]" : "bg-[#0B0E14] text-[#F8FAFC]";
  const cardBg = isIvory
    ? "bg-[#FFFFFF] border-[#D5C9B4] text-[#161C27]"
    : "bg-[#121824] border-[#D4AF37]/30 text-[#F8FAFC]";
  const mutedText = isIvory ? "text-[#515B6B]" : "text-[#B8C4D4]";
  const goldText = isIvory ? "text-[#8C6B18]" : "text-[#E6C76B]";

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 520);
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
      typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/executive-summit";
    const msg = isAr
      ? `يسعدنا دعوتكم لحضور ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `You are cordially invited to ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("summit-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const strategicPillars = isAr
    ? [
        {
          icon: Lightbulb,
          title: "الابتكار والذكاء الاصطناعي",
          desc: "توظيف التقنيات المتقدمة في تطوير القطاعات الحيوية",
        },
        {
          icon: TrendingUp,
          title: "الشراكات والاستثمار",
          desc: "بناء تحالفات عابرة للحدود وفرص نمو مستدامة",
        },
        {
          icon: ShieldCheck,
          title: "الاستدامة والحوكمة",
          desc: "معايير القيادة الرشيدة وأطر التحول المؤسسي",
        },
        {
          icon: Globe,
          title: "قيادة المستقبل",
          desc: "رؤى استشرافية لصنّاع القرار والقيادات التنفيذية",
        },
      ]
    : [
        {
          icon: Lightbulb,
          title: "AI & Innovation",
          desc: "Deploying frontier technology across strategic sectors",
        },
        {
          icon: TrendingUp,
          title: "Partnerships & Capital",
          desc: "Cross-border alliances driving sustainable growth",
        },
        {
          icon: ShieldCheck,
          title: "Sustainability & Governance",
          desc: "Executive accountability and resilient transformation",
        },
        {
          icon: Globe,
          title: "Future Leadership",
          desc: "Foresight frameworks for global decision-makers",
        },
      ];

  const agendaItems = isAr
    ? [
        { time: "09:00 ص", title: "استقبال الوفود والتسجيل VIP", desc: "إصدار الشارات الرقمية وقهوة الضيافة في البهو الرئيسي" },
        { time: "10:00 ص", title: "الجلسة الافتتاحية والكلمة الرئيسية", desc: "استعراض محاور القمة ومستهدفات المرحلة القادمة" },
        { time: "12:00 م", title: "الطاولات المستديرة وتبادل الخبرات", desc: "حوارات تنفيذية مغلقة بين القادة والمستثمرين" },
        { time: "02:30 م", title: "مأدبة الغداء وتوقيع الشراكات", desc: "إعلان التوصيات الختامية ومبادرات التعاون المشترك" },
      ]
    : [
        { time: "09:00 AM", title: "VIP Delegation Arrival & Check-in", desc: "Digital QR badge activation and welcome reception" },
        { time: "10:00 AM", title: "Opening Ceremony & Keynote", desc: "Framing the summit agenda and strategic priorities" },
        { time: "12:00 PM", title: "Executive Roundtables", desc: "Closed-door panels uniting leaders and investors" },
        { time: "02:30 PM", title: "Gala Luncheon & Partnerships", desc: "Closing resolutions and MOU signing ceremony" },
      ];

  const portraitPhotos = SUMMIT_GALLERY.filter((p) => p.orientation === "portrait");
  const landscapePhotos = SUMMIT_GALLERY.filter((p) => p.orientation === "landscape");
  const activeLightbox = lightboxIdx !== null ? SUMMIT_GALLERY[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[400px]";

  return (
    <div
      className="w-full flex flex-col items-center space-y-4"
      data-testid="executive-summit-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#121824] border border-[#D4AF37]/30 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("dark")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isIvory ? "bg-[#D4AF37] text-[#0B0E14] shadow-sm" : "text-[#CBD5E1] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "ملكي داكن" : "Obsidian"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("ivory")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isIvory ? "bg-[#F4ECE0] text-[#141923] shadow-sm" : "text-[#CBD5E1] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{isAr ? "عاجي فاخر" : "Ivory"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1.5 rounded-xl bg-[#1B2434] border border-[#475569]/45 text-[#E2E8F0] hover:border-[#D4AF37] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#1B2434] border border-[#475569]/45 text-[#E2E8F0] hover:border-[#D4AF37] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />}
            <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
          </button>
          {isOpened && (
            <button
              type="button"
              onClick={() => setIsOpened(false)}
              title={isAr ? "إعادة عرض الغلاف" : "Replay cover"}
              aria-label={isAr ? "إعادة عرض الغلاف" : "Replay cover"}
              className="p-1.5 rounded-xl bg-[#1B2434] border border-[#475569]/45 text-[#CBD5E1] hover:text-white hover:border-[#D4AF37] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Executive Smartphone / Editorial Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[40px] p-2.5 bg-[#07090E] shadow-[0_30px_90px_rgba(0,0,0,0.88)] border-2 transition-all duration-500`}
        style={{ borderColor: `${gold}66` }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className={`relative w-full rounded-[32px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
          {/* Subtle Top Speaker Notch */}
          <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
            <div className="w-20 h-4 bg-[#07090E] rounded-full border border-white/10" />
          </div>

          {!isOpened ? (
            /* ===================================================== */
            /* ACT 1: SEALED EXECUTIVE SUMMIT CREDENTIALS COVER      */
            /* ===================================================== */
            <div
              data-testid="summit-closed-cover"
              className={`relative w-full aspect-[3/4] min-h-[540px] overflow-hidden cursor-pointer group transition-all duration-500 ${
                isOpening ? "scale-[1.03] opacity-0" : "scale-100 opacity-100"
              }`}
              onClick={handleOpen}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={EXECUTIVE_SUMMIT_ASSETS.cover}
                alt={isAr ? "القاعة الرئيسية لقمة النخبة للمؤتمرات" : "Executive Summit Main Auditorium"}
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-105"
              />
              {/* Deep Obsidian-Sapphire Editorial Gradient Veil */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-[#0B0E14]/45 to-[#080B12]/65" />

              {/* Double Hairline Gold Architectural Frame */}
              <div
                className="pointer-events-none absolute inset-4 rounded-[22px] border"
                style={{ borderColor: `${gold}99` }}
              />
              <div
                className="pointer-events-none absolute inset-5 rounded-[18px] border"
                style={{ borderColor: `${gold}44` }}
              />

              {/* Top Official Summit Crest + Optional Corporate Logo */}
              <div className="relative z-10 pt-10 px-6 text-center space-y-2.5">
                {customPhotoUrl && (
                  <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border border-[#D4AF37]/65 bg-white/95 p-1 shadow-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={customPhotoUrl}
                      alt={isAr ? "شعار الجهة المنظمة" : "Organization Logo"}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0B0E14]/80 backdrop-blur-md border border-[#D4AF37]/60 text-[#F3DFA0] text-[10px] font-bold tracking-[0.14em] uppercase">
                  <Building2 className="w-3.5 h-3.5 text-[#E6C76B]" />
                  <span>{isAr ? "دعوة رسمية · كبار الشخصيات VIP" : "OFFICIAL VIP SUMMIT INVITATION"}</span>
                </div>
                <p className="text-[11px] font-semibold text-[#E2E8F0]/90 font-arabic tracking-wide">
                  {isAr ? hostsAr : hostsEn}
                </p>
              </div>

              {/* Bottom Title + Interactive Executive Seal Button */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#E6C76B] font-arabic">
                    {isAr ? titleAr : titleEn}
                  </p>
                  <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#FFFFFF] font-amiri leading-tight drop-shadow-lg">
                    {isAr ? headlineAr : headlineEn}
                  </h2>
                  <p className="text-xs text-[#E2E8F0] font-semibold">
                    {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="summit-open-envelope-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpen();
                    }}
                    className="relative px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 shadow-[0_10px_30px_rgba(212,175,55,0.38)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, #F5DFB0 0%, ${gold} 55%, #A68222 100%)`,
                      color: "#0B0E14",
                    }}
                  >
                    <Award className="w-4 h-4" />
                    <span>{isAr ? "اضغطوا لفتح دعوة القمة" : "Open Summit Invitation"}</span>
                  </button>
                  <span className="text-[10px] text-[#CBD5E1]/90 font-arabic">
                    {isAr ? "معاينة رسمية تفاعلية لضيوف القمة" : "Interactive executive guest briefing"}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* ===================================================== */
            /* ACT 2: OPENED EXECUTIVE SUMMIT EDITORIAL SUITE        */
            /* ===================================================== */
            <div
              data-testid="summit-opened-suite"
              className="w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
            >
              {/* --- HERO SECTION (Calm Architectural Frame + Optional Film Toggle) --- */}
              <RevealBlock>
                <div className="text-center space-y-3">
                  {customPhotoUrl && (
                    <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden border border-[#D4AF37]/50 bg-white/95 p-1 shadow-md">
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
                      backgroundColor: isIvory ? "#EFE8DB" : "rgba(212,175,55,0.12)",
                      color: isIvory ? "#7A5B10" : "#F3DFA0",
                    }}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{isAr ? "دائرة الأعمال · قمة النخبة" : "EXECUTIVE LEADERSHIP FORUM"}</span>
                  </div>

                  <h1 className="text-2xl sm:text-[26px] font-extrabold font-amiri leading-snug">
                    {isAr ? headlineAr : headlineEn}
                  </h1>
                  <p className={`text-xs font-medium ${mutedText}`}>
                    {isAr ? hostsAr : hostsEn}
                  </p>

                  {/* Sculpted Architectural Frame (Calm Mode — Full 9:16 Cinema Film When Playing) */}
                  <div
                    className={`relative mx-auto w-full rounded-[24px] overflow-hidden border-2 shadow-2xl mt-2 bg-[#0B0E14] transition-all duration-300 ${
                      showFilm ? "max-w-[290px] aspect-[9/16]" : "max-w-[330px] aspect-[3/4]"
                    }`}
                    style={{ borderColor: `${gold}88` }}
                  >
                    {showFilm ? (
                      <video
                        src={EXECUTIVE_SUMMIT_ASSETS.film}
                        poster={EXECUTIVE_SUMMIT_ASSETS.vipNetworking}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        data-testid="summit-hero-film-video"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={EXECUTIVE_SUMMIT_ASSETS.vipNetworking}
                        alt={isAr ? "ردهة التواصل لكبار الشخصيات في القمة" : "VIP Executive Networking Foyer"}
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    {!showFilm && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B12]/90 via-[#080B12]/20 to-transparent" />
                    )}
                    <div
                      className="pointer-events-none absolute inset-2.5 rounded-[18px] border"
                      style={{ borderColor: `${gold}44` }}
                    />
                    {!showFilm && (
                      <div className="absolute bottom-3 inset-x-4 flex flex-col items-center gap-2 text-center">
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-bold text-[#F5DFB0]">{isAr ? dateStrAr : dateStrEn}</p>
                          <p className="text-[10px] text-[#F8FAFC]/90 truncate max-w-[260px]">
                            {isAr ? venueAr : venueEn}
                          </p>
                        </div>
                        <button
                          type="button"
                          data-testid="summit-film-toggle-btn"
                          onClick={() => setShowFilm(true)}
                          className="px-3.5 py-1.5 rounded-full bg-[#0B0E14]/85 hover:bg-[#0B0E14] backdrop-blur-md border border-[#D4AF37]/60 text-[10.5px] font-bold text-[#F5DFB0] inline-flex items-center gap-1.5 shadow-lg transition cursor-pointer"
                        >
                          <Film className="w-3 h-3 text-[#D4AF37]" />
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>{isAr ? "شاهد فيلم القمة" : "Watch Summit Film"}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {showFilm && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        data-testid="summit-film-toggle-btn"
                        onClick={() => setShowFilm(false)}
                        className="px-4 py-1.5 rounded-full bg-[#0B0E14] hover:bg-[#161D2B] border border-[#D4AF37]/60 text-[11px] font-bold text-[#F5DFB0] inline-flex items-center gap-1.5 shadow-md transition cursor-pointer"
                      >
                        <Pause className="w-3 h-3 text-[#D4AF37]" />
                        <span>{isAr ? "إيقاف الفيلم والعودة للصورة" : "Pause Film"}</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={scrollToRsvp}
                    className="mt-2 px-6 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg transition hover:brightness-110 cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, #F5DFB0 0%, ${gold} 100%)`,
                      color: "#0B0E14",
                    }}
                  >
                    <span>{isAr ? "تأكيد مقعد VIP" : "Confirm VIP Seat"}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </RevealBlock>

              {/* --- OFFICIAL QURANIC BLESSING & WELCOME PLAQUE --- */}
              <RevealBlock delayMs={50}>
                <div className={`rounded-2xl border p-5 text-center space-y-2.5 ${cardBg}`}>
                  <div className={`text-xs font-bold font-amiri ${goldText}`}>
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </div>
                  <p className="text-base sm:text-lg font-extrabold font-amiri leading-relaxed">
                    «وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ»
                  </p>
                  <div className="w-16 h-px mx-auto" style={{ backgroundColor: `${gold}80` }} />
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    {isAr ? poemAr : poemEn}
                  </p>
                </div>
              </RevealBlock>

              {/* --- LIVE COUNTDOWN & ADD TO CALENDAR --- */}
              <RevealBlock delayMs={80}>
                <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold">
                    <Clock className="w-3.5 h-3.5" style={{ color: gold }} />
                    <span className={goldText}>
                      {isAr ? "العد التنازلي لانطلاق القمة" : "Countdown to Opening"}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2" dir="ltr">
                    {[
                      { v: countdown.days, lAr: "يوم", lEn: "Days" },
                      { v: countdown.hours, lAr: "ساعة", lEn: "Hrs" },
                      { v: countdown.minutes, lAr: "دقيقة", lEn: "Min" },
                      { v: countdown.seconds, lAr: "ثانية", lEn: "Sec" },
                    ].map((item) => (
                      <div
                        key={item.lEn}
                        className={`rounded-xl py-2.5 px-1 border ${
                          isIvory
                            ? "bg-[#F4EFE6] border-[#D5C9B4]"
                            : "bg-[#0B0E14] border-[#D4AF37]/30"
                        }`}
                      >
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
              </RevealBlock>

              {/* --- STRATEGIC PILLARS (4 KEY SUMMIT TRACKS) --- */}
              <RevealBlock delayMs={100}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-center">
                    <Globe className="w-3.5 h-3.5" style={{ color: gold }} />
                    <h3 className={`text-sm font-extrabold ${goldText}`}>
                      {isAr ? "محاور القمة الاستراتيجية" : "Strategic Summit Pillars"}
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {strategicPillars.map((pillar, idx) => {
                      const Icon = pillar.icon;
                      return (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3 space-y-1.5 ${
                            isIvory
                              ? "bg-[#F7F3EC] border-[#DFD4C2]"
                              : "bg-[#0B0E14] border-[#D4AF37]/20"
                          }`}
                        >
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{
                              backgroundColor: isIvory ? "#EAE0CE" : "rgba(212,175,55,0.14)",
                            }}
                          >
                            <Icon className="w-3.5 h-3.5" style={{ color: isIvory ? "#7A5B10" : "#E6C76B" }} />
                          </div>
                          <h4 className="text-[11px] font-extrabold leading-snug">{pillar.title}</h4>
                          <p className={`text-[9.5px] leading-relaxed ${mutedText}`}>{pillar.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </RevealBlock>

              {/* --- EXECUTIVE AGENDA TIMELINE --- */}
              <RevealBlock delayMs={120}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-center">
                    <Calendar className="w-3.5 h-3.5" style={{ color: gold }} />
                    <h3 className={`text-sm font-extrabold ${goldText}`}>
                      {isAr ? "جدول أعمال القمة" : "Executive Agenda"}
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {agendaItems.map((row, idx) => (
                      <div
                        key={idx}
                        className={`flex items-start gap-3 p-2.5 rounded-xl border ${
                          isIvory
                            ? "bg-[#F7F3EC] border-[#DFD4C2]"
                            : "bg-[#0B0E14] border-[#D4AF37]/20"
                        }`}
                      >
                        <div
                          className="px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: isIvory ? "#EAE0CE" : "rgba(212,175,55,0.16)",
                            color: isIvory ? "#7A5B10" : "#F3DFA0",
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
              </RevealBlock>

              {/* --- RESPONSIVE 6-PHOTO SUMMIT GALLERY (PORTAL LIGHTBOX) --- */}
              <RevealBlock delayMs={140}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="summit-photo-gallery">
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: gold }}>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{isAr ? "مرافق وقاعات القمة" : "SUMMIT VENUES & HALLS"}</span>
                    </div>
                    <h3 className="text-sm font-extrabold">
                      {isAr ? "جولة مصورة داخل أروقة الملتقى" : "Inside the Summit Pavilions"}
                    </h3>
                  </div>

                  {/* Row 1: 2 Portrait Vertical Showcase Shots */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {portraitPhotos.map((photo, localIdx) => {
                      const globalIdx = SUMMIT_GALLERY.findIndex((p) => p.id === photo.id);
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIdx(globalIdx)}
                          data-testid={`summit-gallery-item-${localIdx}`}
                          className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#D4AF37]/40 cursor-pointer bg-[#0B0E14]"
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
                            <Maximize2 className="w-3 h-3 text-[#FDE68A]" />
                          </div>
                          <div className="absolute bottom-2 inset-x-2 text-center">
                            <p className="text-[10px] font-bold text-[#F8FAFC] leading-snug line-clamp-1">
                              {isAr ? photo.captionAr : photo.captionEn}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Row 2: 4 Architectural Landscape Hall Shots */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {landscapePhotos.map((photo, localIdx) => {
                      const globalIdx = SUMMIT_GALLERY.findIndex((p) => p.id === photo.id);
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIdx(globalIdx)}
                          data-testid={`summit-gallery-item-${localIdx + 2}`}
                          className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#D4AF37]/40 cursor-pointer bg-[#0B0E14]"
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
                            <Maximize2 className="w-3 h-3 text-[#FDE68A]" />
                          </div>
                          <div className="absolute bottom-2 inset-x-2 text-center">
                            <p className="text-[9.5px] font-bold text-[#F8FAFC] leading-snug line-clamp-1">
                              {isAr ? photo.captionAr : photo.captionEn}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </RevealBlock>

              {/* --- EXECUTIVE BRAND & ATTIRE PALETTE --- */}
              <RevealBlock delayMs={150}>
                <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                  <h3 className={`text-xs font-extrabold ${goldText}`}>
                    {isAr ? "بروتوكول الزي والهوية البصرية" : "Executive Dress & Palette"}
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {EXECUTIVE_SWATCHES.map((sw) => (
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
              </RevealBlock>

              {/* --- VENUE & GOOGLE MAPS ROUTE --- */}
              <RevealBlock delayMs={160}>
                <div className={isIvory ? "[&_h4]:!text-[#141923] [&_p]:!text-[#515B6B]" : ""}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    accentColor={gold}
                    variant={isIvory ? "ivory" : "dark"}
                    locale={locale}
                  />
                </div>
              </RevealBlock>

              {/* --- VIP REGISTRATION & DIGITAL QR BADGE + SHARE --- */}
              <RevealBlock delayMs={170}>
                <div id="summit-rsvp-section" className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: gold }}>
                      <Users className="w-3.5 h-3.5" />
                      <span>{isAr ? "تسجيل كبار الشخصيات VIP" : "VIP REGISTRATION & BADGE"}</span>
                    </div>
                    <h3 className="text-sm font-extrabold">
                      {isAr ? "تأكيد الحضور وإصدار الشارة الرقمية" : "Confirm Attendance & Issue QR Pass"}
                    </h3>
                  </div>

                  {attendance === "CONFIRMED" ? (
                    <div className="rounded-2xl bg-emerald-950/60 border border-emerald-500/45 p-4 text-center space-y-2.5 text-emerald-100">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <div className="text-xs font-extrabold">
                        {isAr
                          ? `تم اعتماد مقعد ${delegateName.trim() || "ضيفنا الكريم"} (${guestCount})`
                          : `VIP Pass Issued for ${delegateName.trim() || "Distinguished Guest"} (${guestCount})`}
                      </div>
                      {organization.trim() && (
                        <div className="text-[10.5px] text-emerald-200/90 font-semibold">
                          {organization.trim()}
                        </div>
                      )}
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white text-[#0B0E14] text-[10px] font-mono font-bold shadow">
                        <QrCode className="w-4 h-4" />
                        <span>INV-SUMMIT-2027</span>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => setAttendance(null)}
                          className="text-[10px] underline text-emerald-300 cursor-pointer"
                        >
                          {isAr ? "تعديل البيانات" : "Edit registration"}
                        </button>
                      </div>
                    </div>
                  ) : attendance === "DECLINED" ? (
                    <div className="rounded-2xl bg-[#1B2434] border border-[#475569]/40 p-4 text-center space-y-2">
                      <p className="text-xs font-bold text-[#E2E8F0]">
                        {isAr ? "نقدّر اعتذاركم ونأمل الترحيب بكم في القمم القادمة" : "Thank you — we look forward to welcoming you at future forums"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAttendance(null)}
                        className="text-[10px] underline text-[#E6C76B] cursor-pointer"
                      >
                        {isAr ? "تعديل الرد" : "Edit response"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={delegateName}
                        onChange={(e) => setDelegateName(e.target.value)}
                        placeholder={isAr ? "الاسم الكامل / المسمى (اختياري)" : "Full name / title (optional)"}
                        className={`w-full min-h-[40px] px-3 rounded-xl text-xs border focus:outline-none ${
                          isIvory
                            ? "bg-[#F7F3EC] border-[#D5C9B4] text-[#141923] focus:border-[#8C6B18]"
                            : "bg-[#0B0E14] border-[#475569]/55 text-white focus:border-[#D4AF37]"
                        }`}
                      />
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder={isAr ? "الجهة / الشركة (اختياري)" : "Organization / company (optional)"}
                        className={`w-full min-h-[40px] px-3 rounded-xl text-xs border focus:outline-none ${
                          isIvory
                            ? "bg-[#F7F3EC] border-[#D5C9B4] text-[#141923] focus:border-[#8C6B18]"
                            : "bg-[#0B0E14] border-[#475569]/55 text-white focus:border-[#D4AF37]"
                        }`}
                      />
                      <div className="flex items-center justify-between text-[11px] font-semibold px-1">
                        <span className={mutedText}>{isAr ? "عدد المقاعد" : "Delegates"}</span>
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="w-7 h-7 rounded-lg border border-[#D4AF37]/40 text-xs font-bold cursor-pointer hover:bg-[#D4AF37]/15"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(4, c + 1))}
                            className="w-7 h-7 rounded-lg border border-[#D4AF37]/40 text-xs font-bold cursor-pointer hover:bg-[#D4AF37]/15"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          data-testid="summit-rsvp-confirm-btn"
                          onClick={() => {
                            setAttendance("CONFIRMED");
                            onRsvpConfirm?.();
                          }}
                          className="min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition hover:brightness-110"
                          style={{
                            background: `linear-gradient(135deg, #F5DFB0 0%, ${gold} 100%)`,
                            color: "#0B0E14",
                          }}
                        >
                          {isAr ? "تأكيد الحضور VIP" : "Confirm VIP Pass"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendance("DECLINED")}
                          className={`min-h-[42px] rounded-xl text-xs font-bold border cursor-pointer transition ${
                            isIvory
                              ? "bg-[#EFE8DB] border-[#D0C1A7] text-[#3B4454] hover:bg-[#E4D9C4]"
                              : "bg-[#1B2434] border-[#475569]/55 text-[#CBD5E1] hover:border-[#D4AF37]"
                          }`}
                        >
                          {isAr ? "أعتذر عن الحضور" : "Unable to Attend"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick Share Strip */}
                  <div className="pt-2 border-t border-[#D4AF37]/20 flex items-center justify-center gap-2">
                    <a
                      href={shareWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[38px] rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-900/60 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "مشاركة واتساب" : "WhatsApp"}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className={`flex-1 min-h-[38px] rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        isIvory
                          ? "bg-[#F4EFE6] border-[#D5C9B4] text-[#141923]"
                          : "bg-[#1B2434] border-[#475569]/55 text-[#E2E8F0] hover:border-[#D4AF37]"
                      }`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" style={{ color: gold }} />}
                      <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Copied!") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                    </button>
                  </div>
                </div>
              </RevealBlock>
            </div>
          )}
        </div>
      </div>

      {/* True Viewport Portal Lightbox for Summit Venues Gallery */}
      {mounted &&
        activeLightbox &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-lg flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
          >
            <div
              className="relative max-w-lg w-full rounded-3xl overflow-hidden bg-[#121824] border-2 border-[#D4AF37]/65 shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/75 border border-white/25 text-white flex items-center justify-center hover:bg-[#D4AF37] hover:text-black transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i === null ? 0 : (i - 1 + SUMMIT_GALLERY.length) % SUMMIT_GALLERY.length))
                }
                aria-label={isAr ? "الصورة السابقة" : "Previous"}
                className="absolute top-1/2 -translate-y-1/2 left-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#D4AF37] hover:text-black transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i === null ? 0 : (i + 1) % SUMMIT_GALLERY.length))
                }
                aria-label={isAr ? "الصورة التالية" : "Next"}
                className="absolute top-1/2 -translate-y-1/2 right-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#D4AF37] hover:text-black transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div
                className={`relative w-full ${
                  activeLightbox.orientation === "portrait" ? "aspect-[3/4] max-h-[72vh]" : "aspect-[4/3] max-h-[68vh]"
                } bg-black overflow-hidden`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="p-4 text-center bg-[#121824] border-t border-[#D4AF37]/30 space-y-1">
                <p className="text-sm font-bold text-[#F8FAFC]">
                  {isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                </p>
                <p className="text-[11px] text-[#B8C4D4]">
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
