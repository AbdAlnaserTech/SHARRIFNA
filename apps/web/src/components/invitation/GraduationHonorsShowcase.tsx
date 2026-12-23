"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  GraduationCap,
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
  Sparkles,
  Users,
  Play,
  Pause,
  Film,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface GraduationHonorsShowcaseProps {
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

interface GraduationPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
}

const GRADUATION_HONORS_ASSETS = {
  cover: "/images/templates/graduation-honors/cover.webp",
  capsToss: "/images/templates/graduation-honors/caps-toss.webp",
  graduateHer: "/images/templates/graduation-honors/graduate-her.webp",
  graduateHim: "/images/templates/graduation-honors/graduate-him.webp",
  film: "/videos/themes/reel_graduation_honors.mp4",
} as const;

const GRADUATION_ALBUM: GraduationPhoto[] = [
  {
    id: "grad-cover",
    src: GRADUATION_HONORS_ASSETS.cover,
    captionAr: "قبعة الشرف ووثيقة التخرج",
    captionEn: "The Velvet Cap & Ribboned Diploma",
    subAr: "تتويج أعوام من الجد والمثابرة",
    subEn: "Crowning years of dedication and rigor",
  },
  {
    id: "grad-toss",
    src: GRADUATION_HONORS_ASSETS.capsToss,
    captionAr: "لحظة التحليق والفرح الجماعي",
    captionEn: "The Celebratory Cap Toss",
    subAr: "فرحة الدفعة أمام الصرح الجامعي",
    subEn: "Class triumph before the neoclassical hall",
  },
  {
    id: "grad-her",
    src: GRADUATION_HONORS_ASSETS.graduateHer,
    captionAr: "بإطلالة وشاح الشرف الذهبي",
    captionEn: "In the Golden Honors Stole",
    subAr: "اعتزاز بالإنجاز تحت الأقواس التاريخية",
    subEn: "Poised beneath sunlit cloister arches",
  },
  {
    id: "grad-him",
    src: GRADUATION_HONORS_ASSETS.graduateHim,
    captionAr: "وقفة فخر ليوم التتويج",
    captionEn: "A Moment of Academic Pride",
    subAr: "أجواء أكاديمية فاخرة بالأسود والذهب",
    subEn: "Timeless black velvet and champagne gold",
  },
];

const ACADEMIC_SWATCHES = [
  { hex: "#11100E", nameAr: "أسود مخملي", nameEn: "Black Velvet" },
  { hex: "#C9A463", nameAr: "ذهبي شامبانيا", nameEn: "Champagne Gold" },
  { hex: "#F4ECE0", nameAr: "عاجي دافئ", nameEn: "Warm Ivory" },
  { hex: "#B9A589", nameAr: "حجر رملي", nameEn: "Arch Sandstone" },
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
 * Bespoke luxury graduation invitation experience dedicated exclusively to `graduation-honors`.
 * Palette: Obsidian Black Velvet, Champagne Gold, Warm Ivory, and Sandstone Arches.
 */
export function GraduationHonorsShowcase({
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
  dateStrAr = "10 يونيو 2027",
  dateStrEn = "June 10, 2027",
  accentColor = "#C9A463",
  customPhotoUrl = null,
  fontFamilyCss,
  defaultPaperMode = "dark",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: GraduationHonorsShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"ivory" | "dark">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [portraitMode, setPortraitMode] = useState<"her" | "him" | "both">("both");
  const [showFilm, setShowFilm] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [guestName, setGuestName] = useState("");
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
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % GRADUATION_ALBUM.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + GRADUATION_ALBUM.length) % GRADUATION_ALBUM.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx]);

  const isIvory = paperMode === "ivory";
  const gold = accentColor || "#C9A463";

  const surfaceBg = isIvory ? "bg-[#F7F1E7] text-[#1D1915]" : "bg-[#0D0B09] text-[#FBF7F0]";
  const cardBg = isIvory
    ? "bg-[#FFFDF9] border-[#D8C7AE] text-[#211C17]"
    : "bg-[#15120F] border-[#C9A463]/35 text-[#FBF7F0]";
  const mutedText = isIvory ? "text-[#635342]" : "text-[#CFC6B8]";
  const goldText = isIvory ? "text-[#8B6830]" : "text-[#DFC086]";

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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/graduation-honors";
    const msg = isAr
      ? `يسعدنا دعوتكم لحضور ${headlineAr} — ${dateStrAr} في ${venueAr}\n${url}`
      : `You are cordially invited to ${headlineEn} — ${dateStrEn} at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("grad-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const timelineItems = isAr
    ? [
        { time: "06:30 م", title: "استقبال الضيوف والخريجين", desc: "الترحيب وتقديم القهوة السعودية في البهو الرئيسي" },
        { time: "07:30 م", title: "مسيرة الشرف والكلمة الافتتاحية", desc: "دخول الخريجين بأوشحة التميز وإلقاء كلمة الدفعة" },
        { time: "08:30 م", title: "تسليم الشهادات والتكريم", desc: "منح الوثائق الرسمية وتكريم أصحاب مراتب الشرف" },
        { time: "09:30 م", title: "الصور التذكارية ومأدبة العشاء", desc: "لحظات توثيق الفرحة وتناول العشاء الاحتفالي" },
      ]
    : [
        { time: "06:30 PM", title: "Graduates & Guest Reception", desc: "Warm welcome and refreshments in the grand foyer" },
        { time: "07:30 PM", title: "Honors Procession & Opening", desc: "Ceremonial march in black velvet gowns and gold stoles" },
        { time: "08:30 PM", title: "Diploma Presentation & Honors", desc: "Conferral of degrees and academic distinction awards" },
        { time: "09:30 PM", title: "Portraits & Gala Dinner", desc: "Commemorative photos followed by the celebratory banquet" },
      ];

  const heroImage = customPhotoUrl || GRADUATION_HONORS_ASSETS.capsToss;
  const activeLightbox = lightboxIdx !== null ? GRADUATION_ALBUM[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[540px]" : "max-w-[400px]";

  return (
    <div
      className="w-full flex flex-col items-center space-y-4"
      data-testid="graduation-honors-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#161311] border border-[#C9A463]/30 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("dark")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isIvory ? "bg-[#C9A463] text-[#0D0B09] shadow-sm" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "ملكي داكن" : "Obsidian"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("ivory")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isIvory ? "bg-[#F4ECE0] text-[#211C17] shadow-sm" : "text-[#D4D0CD] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#C9A463]" />
            <span>{isAr ? "عاجي فاخر" : "Ivory"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1.5 rounded-xl bg-[#252322] border border-[#5A5759]/40 text-[#E6DDD0] hover:border-[#C9A463] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#252322] border border-[#5A5759]/40 text-[#E6DDD0] hover:border-[#C9A463] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#C9A463]" />}
            <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
          </button>
          {isOpened && (
            <button
              type="button"
              onClick={() => setIsOpened(false)}
              title={isAr ? "إعادة عرض الغلاف" : "Replay cover"}
              aria-label={isAr ? "إعادة عرض الغلاف" : "Replay cover"}
              className="p-1.5 rounded-xl bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-white hover:border-[#C9A463] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Luxury Smartphone / Editorial Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[40px] p-2.5 bg-[#080706] shadow-[0_30px_90px_rgba(0,0,0,0.85)] border-2 transition-all duration-500`}
        style={{ borderColor: `${gold}66` }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className={`relative w-full rounded-[32px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
          {/* Subtle Top Speaker Notch */}
          <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
            <div className="w-20 h-4 bg-[#080706] rounded-full border border-white/10" />
          </div>

          {!isOpened ? (
            /* ===================================================== */
            /* ACT 1: SEALED ACADEMIC HONORS ENVELOPE COVER          */
            /* ===================================================== */
            <div
              data-testid="grad-closed-cover"
              className={`relative w-full aspect-[3/4] min-h-[540px] overflow-hidden cursor-pointer group transition-all duration-500 ${
                isOpening ? "scale-[1.03] opacity-0" : "scale-100 opacity-100"
              }`}
              onClick={handleOpen}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={GRADUATION_HONORS_ASSETS.cover}
                alt={isAr ? "قبعة التخرج المخملية ووثيقة الشرف" : "Black velvet graduation cap and ribboned diploma"}
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-105"
              />
              {/* Editorial Obsidian Velvet Gradient Veil */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0907] via-[#0B0907]/35 to-[#0B0907]/55" />

              {/* Hairline Gold Academic Frame */}
              <div
                className="pointer-events-none absolute inset-4 rounded-[24px] border"
                style={{ borderColor: `${gold}99` }}
              />
              <div
                className="pointer-events-none absolute inset-5 rounded-[20px] border"
                style={{ borderColor: `${gold}44` }}
              />

              {/* Top Academic Crest Monogram */}
              <div className="relative z-10 pt-10 px-6 text-center space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0D0B09]/70 backdrop-blur-md border border-[#C9A463]/55 text-[#E8CFA0] text-[10px] font-bold tracking-[0.14em] uppercase">
                  <GraduationCap className="w-3.5 h-3.5 text-[#DFC086]" />
                  <span>{isAr ? "دعوة تخرج ومرتبة شرف" : "HONORS COMMENCEMENT"}</span>
                </div>
                <p className="text-[11px] font-semibold text-[#EFE6D7]/90 font-arabic tracking-wide">
                  {isAr ? hostsAr : hostsEn}
                </p>
              </div>

              {/* Bottom Title + Interactive Gold Wax Seal Button */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#DFC086] font-arabic">
                    {isAr ? titleAr : titleEn}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] font-amiri leading-tight drop-shadow-lg">
                    {isAr ? headlineAr : headlineEn}
                  </h2>
                  <p className="text-xs text-[#E8DFD1] font-semibold">
                    {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="grad-open-envelope-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpen();
                    }}
                    className="relative px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 shadow-[0_10px_30px_rgba(201,164,99,0.4)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, #E8CFA0 0%, ${gold} 55%, #A68243 100%)`,
                      color: "#0D0B09",
                    }}
                  >
                    <Award className="w-4 h-4" />
                    <span>{isAr ? "اضغطوا لفتح دعوة التخرج" : "Open Honors Invitation"}</span>
                  </button>
                  <span className="text-[10px] text-[#CFC6B8]/90 font-arabic">
                    {isAr ? "معاينة تفاعلية فاخرة بهاتف الضيف" : "Interactive luxury guest experience"}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* ===================================================== */
            /* ACT 2: OPENED CINEMATIC EDITORIAL GRADUATION SUITE    */
            /* ===================================================== */
            <div
              data-testid="grad-opened-suite"
              className="w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
            >
              {/* --- HERO ARCH (Caps Toss Celebration) --- */}
              <RevealBlock>
                <div className="text-center space-y-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border"
                    style={{
                      borderColor: `${gold}66`,
                      backgroundColor: isIvory ? "#EFE6D7" : "rgba(201,164,99,0.12)",
                      color: isIvory ? "#7E5D28" : "#E8CFA0",
                    }}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{isAr ? "مراسم التخرج والتكريم" : "CLASS HONORS CEREMONY"}</span>
                  </div>

                  <h1 className="text-2xl sm:text-[26px] font-extrabold font-amiri leading-snug">
                    {isAr ? headlineAr : headlineEn}
                  </h1>
                  <p className={`text-xs font-medium ${mutedText}`}>
                    {isAr ? hostsAr : hostsEn}
                  </p>

                  {/* Sculpted Arched Editorial Photo / Optional Real-Motion Film */}
                  <div
                    className="relative mx-auto w-full max-w-[330px] aspect-[3/4] rounded-t-[165px] rounded-b-[24px] overflow-hidden border-2 shadow-2xl mt-2 bg-[#0B0907]"
                    style={{ borderColor: `${gold}99` }}
                  >
                    {showFilm ? (
                      <video
                        src={GRADUATION_HONORS_ASSETS.film}
                        poster={heroImage}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        data-testid="grad-hero-film-video"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={heroImage}
                        alt={isAr ? headlineAr : headlineEn}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0907]/90 via-[#0B0907]/20 to-transparent" />
                    <div
                      className="pointer-events-none absolute inset-2 rounded-t-[155px] rounded-b-[18px] border"
                      style={{ borderColor: `${gold}44` }}
                    />
                    <div className="absolute bottom-3 inset-x-4 flex flex-col items-center gap-2 text-center">
                      {!showFilm && (
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-bold text-[#F3E2BA]">{isAr ? dateStrAr : dateStrEn}</p>
                          <p className="text-[10px] text-[#FBF7F0]/90 truncate max-w-[260px]">{isAr ? venueAr : venueEn}</p>
                        </div>
                      )}
                      <button
                        type="button"
                        data-testid="grad-film-toggle-btn"
                        onClick={() => setShowFilm((prev) => !prev)}
                        className="px-3.5 py-1.5 rounded-full bg-[#0D0B09]/80 hover:bg-[#0D0B09] backdrop-blur-md border border-[#C9A463]/60 text-[10.5px] font-bold text-[#F3E2BA] inline-flex items-center gap-1.5 shadow-lg transition cursor-pointer"
                      >
                        {showFilm ? (
                          <>
                            <Pause className="w-3 h-3 text-[#C9A463]" />
                            <span>{isAr ? "إيقاف الفيلم" : "Pause Film"}</span>
                          </>
                        ) : (
                          <>
                            <Film className="w-3 h-3 text-[#C9A463]" />
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>{isAr ? "شاهد فيلم التخرج" : "Watch Film"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={scrollToRsvp}
                    className="mt-2 px-6 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg transition hover:brightness-110 cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, #E8CFA0 0%, ${gold} 100%)`,
                      color: "#0D0B09",
                    }}
                  >
                    <span>{isAr ? "تأكيد الحضور" : "Confirm Attendance"}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </RevealBlock>

              {/* --- QURANIC BLESSING PLAQUE --- */}
              <RevealBlock delayMs={60}>
                <div className={`rounded-2xl border p-5 text-center space-y-2.5 ${cardBg}`}>
                  <div className={`text-xs font-bold font-amiri ${goldText}`}>
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </div>
                  <p className="text-base sm:text-lg font-extrabold font-amiri leading-relaxed">
                    «وَقُل رَّبِّ زِدْنِي عِلْمًا»
                  </p>
                  <div className="w-16 h-px mx-auto" style={{ backgroundColor: `${gold}80` }} />
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    {isAr ? poemAr : poemEn}
                  </p>
                </div>
              </RevealBlock>

              {/* --- LIVE COUNTDOWN & ADD TO CALENDAR --- */}
              <RevealBlock delayMs={90}>
                <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold">
                    <Clock className="w-3.5 h-3.5" style={{ color: gold }} />
                    <span className={goldText}>
                      {isAr ? "العد التنازلي ليوم التتويج" : "Countdown to Ceremony"}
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
                            ? "bg-[#F5EEE2] border-[#D8C7AE]"
                            : "bg-[#0D0B09] border-[#C9A463]/30"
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

              {/* --- GRADUATE PORTRAIT SPOTLIGHT (Toggleable Her / Him / Both) --- */}
              <RevealBlock delayMs={110}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" style={{ color: gold }} />
                      <h3 className="text-xs font-extrabold">
                        {isAr ? "إطلالة التتويج" : "Honors Portraits"}
                      </h3>
                    </div>
                    <div className="inline-flex rounded-full bg-black/20 border border-[#C9A463]/30 p-0.5 text-[10px] font-bold">
                      {[
                        { id: "both" as const, ar: "الاثنان", en: "Both" },
                        { id: "her" as const, ar: "خريجة", en: "Her" },
                        { id: "him" as const, ar: "خريج", en: "Him" },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPortraitMode(opt.id)}
                          className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                            portraitMode === opt.id
                              ? "bg-[#C9A463] text-[#0D0B09]"
                              : `${mutedText} hover:text-white`
                          }`}
                        >
                          {isAr ? opt.ar : opt.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={`grid gap-2.5 ${portraitMode === "both" ? "grid-cols-2" : "grid-cols-1"}`}>
                    {(portraitMode === "both" || portraitMode === "her") && (
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(2)}
                        className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A463]/40 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={GRADUATION_HONORS_ASSETS.graduateHer}
                          alt={isAr ? "خريجة بوشاح الشرف الذهبي" : "Female graduate in gold stole"}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent text-center">
                          <span className="text-[10px] font-bold text-[#F7ECD7]">
                            {isAr ? "وشاح التميز" : "Honors Stole"}
                          </span>
                        </div>
                      </button>
                    )}
                    {(portraitMode === "both" || portraitMode === "him") && (
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(3)}
                        className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A463]/40 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={GRADUATION_HONORS_ASSETS.graduateHim}
                          alt={isAr ? "خريج بوشاح الشرف الذهبي" : "Male graduate in gold stole"}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent text-center">
                          <span className="text-[10px] font-bold text-[#F7ECD7]">
                            {isAr ? "يوم التتويج" : "Commencement"}
                          </span>
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              </RevealBlock>

              {/* --- CEREMONIAL PROGRAM TIMELINE --- */}
              <RevealBlock delayMs={120}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="flex items-center justify-center gap-1.5 text-center">
                    <Calendar className="w-3.5 h-3.5" style={{ color: gold }} />
                    <h3 className={`text-sm font-extrabold ${goldText}`}>
                      {isAr ? "برنامج حفل التخرج والتكريم" : "Ceremony Program"}
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {timelineItems.map((row, idx) => (
                      <div
                        key={idx}
                        className={`flex items-start gap-3 p-2.5 rounded-xl border ${
                          isIvory
                            ? "bg-[#F7F1E7] border-[#E0D1B9]"
                            : "bg-[#0D0B09] border-[#C9A463]/20"
                        }`}
                      >
                        <div
                          className="px-2 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: isIvory ? "#E9DCC8" : "rgba(201,164,99,0.16)",
                            color: isIvory ? "#735421" : "#E8CFA0",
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

              {/* --- RESPONSIVE 4-PHOTO HONORS ALBUM (PORTAL LIGHTBOX) --- */}
              <RevealBlock delayMs={140}>
                <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="grad-photo-album">
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: gold }}>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{isAr ? "معرض صور التخرج" : "HONORS GALLERY"}</span>
                    </div>
                    <h3 className="text-sm font-extrabold">
                      {isAr ? "ألبوم مسيرة التخرج والتميز" : "Moments of Achievement"}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {GRADUATION_ALBUM.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        data-testid={`grad-album-item-${idx}`}
                        className="group relative aspect-[3/4] rounded-t-[60px] rounded-b-xl overflow-hidden border border-[#C9A463]/45 cursor-pointer bg-[#0B0907]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.src}
                          alt={isAr ? photo.captionAr : photo.captionEn}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/60 border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          <Maximize2 className="w-3 h-3 text-[#FDE68A]" />
                        </div>
                        <div className="absolute bottom-2 inset-x-2 text-center">
                          <p className="text-[10px] font-bold text-[#FBF7F0] leading-snug line-clamp-1">
                            {isAr ? photo.captionAr : photo.captionEn}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </RevealBlock>

              {/* --- ACADEMIC DRESS CODE PALETTE --- */}
              <RevealBlock delayMs={150}>
                <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                  <h3 className={`text-xs font-extrabold ${goldText}`}>
                    {isAr ? "بروتوكول الأناقة والألوان المعتمدة" : "Academic Dress Palette"}
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {ACADEMIC_SWATCHES.map((sw) => (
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
                <div className={isIvory ? "[&_h4]:!text-[#2B2118] [&_p]:!text-[#5E4E3E]" : ""}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    accentColor={gold}
                    variant={isIvory ? "ivory" : "dark"}
                    locale={locale}
                  />
                </div>
              </RevealBlock>

              {/* --- RSVP & DIGITAL PASS + SHARE --- */}
              <RevealBlock delayMs={170}>
                <div id="grad-rsvp-section" className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold" style={{ color: gold }}>
                      <Users className="w-3.5 h-3.5" />
                      <span>{isAr ? "تأكيد الحضور الرسمي" : "OFFICIAL RSVP"}</span>
                    </div>
                    <h3 className="text-sm font-extrabold">
                      {isAr ? "يسعدنا تشريفكم في يوم التتويج" : "Will You Join Our Celebration?"}
                    </h3>
                  </div>

                  {attendance === "CONFIRMED" ? (
                    <div className="rounded-2xl bg-emerald-950/60 border border-emerald-500/45 p-4 text-center space-y-2.5 text-emerald-100">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <div className="text-xs font-extrabold">
                        {isAr
                          ? `تم تأكيد حضور ${guestName.trim() || "ضيفنا الكريم"} (${guestCount})`
                          : `Attendance Confirmed for ${guestName.trim() || "Honored Guest"} (${guestCount})`}
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white text-[#11100E] text-[10px] font-mono font-bold shadow">
                        <QrCode className="w-4 h-4" />
                        <span>INV-GRAD-2027</span>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => setAttendance(null)}
                          className="text-[10px] underline text-emerald-300 cursor-pointer"
                        >
                          {isAr ? "تعديل الرد" : "Edit response"}
                        </button>
                      </div>
                    </div>
                  ) : attendance === "DECLINED" ? (
                    <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/40 p-4 text-center space-y-2">
                      <p className="text-xs font-bold text-[#EAE3D9]">
                        {isAr ? "نقدّر تواصلكم وأطيب أمنياتكم" : "Thank you for your warm wishes"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAttendance(null)}
                        className="text-[10px] underline text-[#C9A463] cursor-pointer"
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
                        placeholder={isAr ? "الاسم الكريم (اختياري)" : "Your name (optional)"}
                        className={`w-full min-h-[40px] px-3 rounded-xl text-xs border focus:outline-none ${
                          isIvory
                            ? "bg-[#F7F1E7] border-[#D8C7AE] text-[#211C17] focus:border-[#8B6830]"
                            : "bg-[#0D0B09] border-[#5A5759]/50 text-white focus:border-[#C9A463]"
                        }`}
                      />
                      <div className="flex items-center justify-between text-[11px] font-semibold px-1">
                        <span className={mutedText}>{isAr ? "عدد الحضور" : "Guests"}</span>
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="w-7 h-7 rounded-lg border border-[#C9A463]/40 text-xs font-bold cursor-pointer hover:bg-[#C9A463]/15"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(6, c + 1))}
                            className="w-7 h-7 rounded-lg border border-[#C9A463]/40 text-xs font-bold cursor-pointer hover:bg-[#C9A463]/15"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          data-testid="grad-rsvp-confirm-btn"
                          onClick={() => {
                            setAttendance("CONFIRMED");
                            onRsvpConfirm?.();
                          }}
                          className="min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition hover:brightness-110"
                          style={{
                            background: `linear-gradient(135deg, #E8CFA0 0%, ${gold} 100%)`,
                            color: "#0D0B09",
                          }}
                        >
                          {isAr ? "سأتشرف بالحضور" : "Joyfully Accept"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendance("DECLINED")}
                          className={`min-h-[42px] rounded-xl text-xs font-bold border cursor-pointer transition ${
                            isIvory
                              ? "bg-[#EFE6D7] border-[#D0BEA2] text-[#4E3F30] hover:bg-[#E5D7C0]"
                              : "bg-[#1B1917] border-[#5A5759]/50 text-[#D4D0CD] hover:border-[#C9A463]"
                          }`}
                        >
                          {isAr ? "أعتذر بلطف" : "Regretfully Decline"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick Share Strip */}
                  <div className="pt-2 border-t border-[#C9A463]/20 flex items-center justify-center gap-2">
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
                          ? "bg-[#F5EEE2] border-[#D8C7AE] text-[#3B2E22]"
                          : "bg-[#1B1917] border-[#5A5759]/50 text-[#E6DDD0] hover:border-[#C9A463]"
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

      {/* True Viewport Portal Lightbox for Honours Album */}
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
              className="relative max-w-md w-full rounded-3xl overflow-hidden bg-[#15120F] border-2 border-[#C9A463]/65 shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/75 border border-white/25 text-white flex items-center justify-center hover:bg-[#C9A463] hover:text-black transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i === null ? 0 : (i - 1 + GRADUATION_ALBUM.length) % GRADUATION_ALBUM.length))
                }
                aria-label={isAr ? "الصورة السابقة" : "Previous"}
                className="absolute top-1/2 -translate-y-1/2 left-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#C9A463] hover:text-black transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i === null ? 0 : (i + 1) % GRADUATION_ALBUM.length))
                }
                aria-label={isAr ? "الصورة التالية" : "Next"}
                className="absolute top-1/2 -translate-y-1/2 right-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#C9A463] hover:text-black transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="relative w-full aspect-[3/4] max-h-[74vh] bg-black overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="p-4 text-center bg-[#15120F] border-t border-[#C9A463]/30 space-y-1">
                <p className="text-sm font-bold text-[#FBF7F0]">
                  {isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                </p>
                <p className="text-[11px] text-[#CFC6B8]">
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
