"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Cpu,
  Globe2,
  Rocket,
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
  Mic2,
  Users,
  Layers,
  Target,
  Zap,
  Compass,
  Radio,
  Play,
  Square,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { VenueRouteMapCard } from "./VenueRouteMapCard";

export interface FutureHorizonShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  hostsAr: string;
  hostsEn: string;
  descAr: string;
  descEn: string;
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
  defaultPaperMode?: "dark" | "silver";
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

type HorizonTrackId = "all" | "ai" | "mobility" | "alliances";

interface HorizonPhoto {
  id: string;
  src: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
  objectPos?: string;
}

const HORIZON_ASSETS = {
  pavilionArrival: "/images/templates/future-horizon/pavilion-arrival.webp",
  horizonAuditorium: "/images/templates/future-horizon/horizon-auditorium.webp",
  innovationPod: "/images/templates/future-horizon/innovation-pod.webp",
  aiRoboticsExpo: "/images/templates/future-horizon/ai-robotics-expo.webp",
  executiveLounge: "/images/templates/future-horizon/executive-lounge.webp",
} as const;

const HORIZON_GALLERY: HorizonPhoto[] = [
  {
    id: "horizon-pavilion",
    src: HORIZON_ASSETS.pavilionArrival,
    captionAr: "جناح آفاق المستقبل الزجاجي",
    captionEn: "Future Horizon Glass Pavilion",
    subAr: "عمارة انسيابية مضاءة بالأزرق الكهربائي والبنفسجي تنعكس على المسطحات المائية",
    subEn: "Sweeping glass arches illuminated in electric blue and violet above mirror pools",
    objectPos: "object-center",
  },
  {
    id: "horizon-auditorium",
    src: HORIZON_ASSETS.horizonAuditorium,
    captionAr: "القاعة الرئيسية للجلسات العالمية",
    captionEn: "Global Plenary Auditorium",
    subAr: "منصة بانورامية للرؤية الكونية ومسارات ضوئية سماوية لكبار المشاركين",
    subEn: "Panoramic digital horizon stage wrapped in sculpted cyan and violet LED ribbons",
    objectPos: "object-center",
  },
  {
    id: "horizon-pod",
    src: HORIZON_ASSETS.innovationPod,
    captionAr: "منصة كشف ابتكارات التنقل المستقبلي",
    captionEn: "Autonomous Mobility Reveal",
    subAr: "عرض حصري للمركبات الذاتية والنماذج الأولية المصقولة بالمعدن الفضي",
    subEn: "Exclusive unveil of next-generation metallic concept pods under stage beams",
    objectPos: "object-[50%_58%]",
  },
  {
    id: "horizon-robotics",
    src: HORIZON_ASSETS.aiRoboticsExpo,
    captionAr: "جناح الذكاء الاصطناعي والروبوتات",
    captionEn: "AI & Robotics Showcase",
    subAr: "تجارب تفاعلية حيّة تجمع الروبوتات البشرية ومنصات الهولوغرام الذكية",
    subEn: "Hands-on demonstrations uniting humanoid robotics with holographic consoles",
    objectPos: "object-[50%_48%]",
  },
  {
    id: "horizon-lounge",
    src: HORIZON_ASSETS.executiveLounge,
    captionAr: "ردهة القيادات والشراكات الاستراتيجية",
    captionEn: "Executive VIP Lounge",
    subAr: "لقاءات مغلقة بين صنّاع القرار والمستثمرين داخل الأتريوم الزجاجي المضيء",
    subEn: "Curated roundtables connecting global investors beneath wave-lit glass walls",
    objectPos: "object-[50%_60%]",
  },
];

const HORIZON_SWATCHES = [
  { hex: "#050814", nameAr: "أسود ليلي", nameEn: "Midnight" },
  { hex: "#2E8BFF", nameAr: "أزرق كهربائي", nameEn: "Electric Blue" },
  { hex: "#8B5CF6", nameAr: "بنفسجي كوني", nameEn: "Cosmic Violet" },
  { hex: "#38E8FF", nameAr: "سماوي مشع", nameEn: "Cyan Pulse" },
  { hex: "#DCE5F2", nameAr: "فضي معدني", nameEn: "Metallic Silver" },
] as const;

/** Sleek fiber-optic wave divider echoing futuristic horizon architecture. */
function HorizonWaveRule({ accent = "#38E8FF" }: { accent?: string }) {
  return (
    <svg
      viewBox="0 0 240 16"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[210px] h-4 mx-auto"
    >
      <path
        d="M0 10C48 10 68 2 120 2C172 2 192 10 240 10"
        stroke="url(#horizon-wave-grad)"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <circle cx="120" cy="2" r="2.2" fill={accent} />
      <circle cx="76" cy="5.5" r="1.3" fill="#8B5CF6" />
      <circle cx="164" cy="5.5" r="1.3" fill="#2E8BFF" />
      <defs>
        <linearGradient id="horizon-wave-grad" x1="0" y1="0" x2="240" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2E8BFF" stopOpacity="0" />
          <stop offset="30%" stopColor="#2E8BFF" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#38E8FF" stopOpacity="1" />
          <stop offset="70%" stopColor="#8B5CF6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Precision chamfered HUD corner brackets in brushed silver & electric cyan. */
function ApertureCorners({ cyan = "#38E8FF" }: { cyan?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t border-r rounded-tr-[6px]"
        style={{ borderColor: `${cyan}95` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t border-l rounded-tl-[6px]"
        style={{ borderColor: "rgba(139,92,246,0.85)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 border-b border-r rounded-br-[6px]"
        style={{ borderColor: "rgba(139,92,246,0.75)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4 border-b border-l rounded-bl-[6px]"
        style={{ borderColor: `${cyan}85` }}
      />
    </>
  );
}

/** Smooth scroll-reveal container honoring prefers-reduced-motion. */
function HorizonReveal({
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
 * Bespoke futuristic technology & innovation summit invitation experience
 * dedicated exclusively to `future-horizon`.
 * Palette: Deep Navy/Midnight, Electric Blue, Luminous Cyan, Cosmic Violet & Metallic Silver.
 * Zero video embedded (prepared as a future phase).
 */
export function FutureHorizonShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
  hostsAr,
  hostsEn,
  descAr,
  descEn,
  venueAr,
  venueEn,
  cityAr = "الرياض، المملكة العربية السعودية",
  cityEn = "Riyadh, Saudi Arabia",
  eventDate,
  dateStrAr = "8 ديسمبر 2027",
  dateStrEn = "December 8, 2027",
  timeStrAr = "09:00 صباحاً — 08:30 مساءً",
  timeStrEn = "09:00 AM — 08:30 PM",
  accentColor = "#2E8BFF",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_future_horizon.mp4",
  fontFamilyCss,
  defaultPaperMode = "dark",
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: FutureHorizonShowcaseProps) {
  const isAr = locale === "ar";
  const [paperMode, setPaperMode] = useState<"dark" | "silver">(defaultPaperMode);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmReplayKey, setFilmReplayKey] = useState(0);
  const [activeTrack, setActiveTrack] = useState<HorizonTrackId>("all");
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
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % HORIZON_GALLERY.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + HORIZON_GALLERY.length) % HORIZON_GALLERY.length));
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

  const isSilver = paperMode === "silver";
  const primaryBlue = accentColor || "#2E8BFF";
  const cyan = isSilver ? "#0284C7" : "#38E8FF";
  const violet = isSilver ? "#6D28D9" : "#8B5CF6";

  const surfaceBg = isSilver
    ? "bg-[#EEF3FA] text-[#0D1528]"
    : "bg-[#050814] text-[#F2F6FC]";
  const cardBg = isSilver
    ? "bg-white/90 border-[#C5D3E8] text-[#0F172A] shadow-sm"
    : "bg-[#0B1226]/90 border-[#38E8FF]/22 text-[#F2F6FC] shadow-[0_12px_36px_rgba(3,7,18,0.6)]";
  const insetBg = isSilver
    ? "bg-[#F4F7FC] border-[#D6E0EE]"
    : "bg-[#080E1E] border-[#2E8BFF]/22";
  const mutedText = isSilver ? "text-[#475569]" : "text-[#A7B6D0]";
  const cyanText = isSilver ? "text-[#0369A1]" : "text-[#67E8F9]";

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
      // Ignore clipboard permission errors
    }
  };

  const shareWhatsAppUrl = () => {
    const url =
      typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/future-horizon";
    const msg = isAr
      ? `يدعوكم ${hostsAr} لحضور ${headlineAr} — ${dateStrAr} (${timeStrAr}) في ${venueAr}\n${url}`
      : `${hostsEn} invites you to ${headlineEn} — ${dateStrEn} (${timeStrEn}) at ${venueEn}\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const scrollToRsvp = () => {
    document.getElementById("horizon-rsvp-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const objectives = isAr
    ? [
        { icon: Cpu, title: "الذكاء التطبيقي", desc: "نماذج عملية للتحول الذكي في المدن والخدمات." },
        { icon: Rocket, title: "تنقل الغد", desc: "إطلاق أحدث منظومات النقل الذاتي والمستدام." },
        { icon: Globe2, title: "تحالفات عابرة للحدود", desc: "ربط المؤسسات والمبتكرين بصناديق الاستثمار." },
      ]
    : [
        { icon: Cpu, title: "Applied Intelligence", desc: "Real-world AI models scaling cities and industries." },
        { icon: Rocket, title: "Future Mobility", desc: "Unveiling autonomous, clean-energy transport." },
        { icon: Globe2, title: "Global Alliances", desc: "Connecting founders directly with capital partners." },
      ];

  const tracks: { id: HorizonTrackId; labelAr: string; labelEn: string }[] = [
    { id: "all", labelAr: "الكل", labelEn: "All" },
    { id: "ai", labelAr: "الذكاء الاصطناعي", labelEn: "AI & Robotics" },
    { id: "mobility", labelAr: "التنقل المستقبلي", labelEn: "Mobility" },
    { id: "alliances", labelAr: "الشراكات", labelEn: "Alliances" },
  ];

  const agenda = isAr
    ? [
        { time: "09:00 ص", track: "alliances" as const, room: "الأتريوم الزجاجي", title: "التسجيل الذكي واستقبال الوفود", desc: "تفعيل الشارات الرقمية ولقاء ترحيبي بالقيادات العالمية." },
        { time: "10:30 ص", track: "ai" as const, room: "القاعة الرئيسية", title: "الكلمة الافتتاحية: اقتصاد الذكاء", desc: "رؤية شاملة لتكامل الروبوتات البشرية مع البنية التحتية الوطنية." },
        { time: "01:15 م", track: "mobility" as const, room: "منصة الابتكار", title: "إطلاق نموذج التنقل الذاتي", desc: "عرض مباشر للجيل القادم من المركبات المستقبلية وتجارب التشغيل." },
        { time: "04:00 م", track: "alliances" as const, room: "ردهة القيادات", title: "طاولات الاستثمار واتفاقيات الأفق", desc: "جلسات مغلقة لإعلان التحالفات البحثية والمشاريع المشتركة." },
      ]
    : [
        { time: "09:00 AM", track: "alliances" as const, room: "Glass Atrium", title: "Smart Check-In & Arrival", desc: "Digital badge activation and welcome briefing for global delegates." },
        { time: "10:30 AM", track: "ai" as const, room: "Main Auditorium", title: "Opening Keynote: AI Economies", desc: "Deploying humanoid robotics and cognitive systems across national scale." },
        { time: "01:15 PM", track: "mobility" as const, room: "Innovation Stage", title: "Autonomous Mobility Reveal", desc: "Live unveil of next-generation concept pods and clean transit pilots." },
        { time: "04:00 PM", track: "alliances" as const, room: "Executive Lounge", title: "Capital & Partnership Summits", desc: "Closed roundtables announcing cross-border R&D and venture alliances." },
      ];

  const filteredAgenda = activeTrack === "all" ? agenda : agenda.filter((row) => row.track === activeTrack);

  const speakers = isAr
    ? [
        { initials: "ر.م", name: "د. راكان المطيري", role: "رئيس مختبر أنظمة الذكاء المتقدمة", tag: "الذكاء الاصطناعي" },
        { initials: "ل.ك", name: "إيلينا كوفاكس", role: "نائبة الرئيس لتقنيات الروبوتات الأوروبية", tag: "الروبوتات" },
        { initials: "ف.ش", name: "م. فيصل الشهري", role: "قائد برامج التنقل المستقبلي", tag: "التنقل الذكي" },
        { initials: "م.ح", name: "أ. مريم الحربي", role: "شريكة عامة في صندوق تقنيات المستقبل", tag: "الاستثمار" },
      ]
    : [
        { initials: "RM", name: "Dr. Rakan Al-Mutairi", role: "Director, Advanced AI Systems Lab", tag: "AI Systems" },
        { initials: "EK", name: "Elena Kovacs", role: "VP of European Humanoid Robotics", tag: "Robotics" },
        { initials: "FS", name: "Eng. Faisal Al-Shehri", role: "Lead Architect, Autonomous Mobility", tag: "Mobility" },
        { initials: "MH", name: "Mariam Al-Harbi", role: "General Partner, DeepTech Ventures", tag: "Investment" },
      ];

  const heroParallax = reducedMotion ? 0 : Math.min(38, scrollOffset * 0.13);
  const podParallax = reducedMotion ? 0 : Math.max(-22, Math.min(22, (scrollOffset - 680) * 0.08));
  const roboParallax = reducedMotion ? 0 : Math.max(-22, Math.min(22, (scrollOffset - 1350) * 0.08));

  const activeLightbox = lightboxIdx !== null ? HORIZON_GALLERY[lightboxIdx] : null;
  const frameWidthClass = viewportMode === "tablet" ? "max-w-[560px]" : "max-w-[404px]";

  return (
    <div
      className="w-full min-w-0 flex flex-col items-center space-y-4"
      data-testid="future-horizon-showcase"
      style={fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined}
    >
      {/* Top Compact Controls Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#080E1E] border border-[#38E8FF]/25 rounded-2xl px-3 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperMode("dark")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              !isSilver
                ? "text-[#050814] shadow-sm"
                : "text-[#B6C5DE] hover:text-white"
            }`}
            style={
              !isSilver
                ? { background: `linear-gradient(135deg, #38E8FF 0%, ${primaryBlue} 100%)` }
                : undefined
            }
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{isAr ? "كحلي كوني" : "Cosmic"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperMode("silver")}
            className={`px-2.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              isSilver
                ? "bg-[#E8EFF8] text-[#0D1528] shadow-sm"
                : "text-[#B6C5DE] hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-[#2E8BFF]" />
            <span>{isAr ? "فضي مشرق" : "Silver"}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              data-testid="horizon-locale-toggle"
              className="px-2.5 py-1.5 rounded-xl bg-[#0F1933] border border-[#38E8FF]/30 text-[#E6EFFC] hover:border-[#38E8FF] font-bold transition cursor-pointer"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label={isAr ? "نسخ رابط الدعوة" : "Copy invitation link"}
            className="px-2.5 py-1.5 rounded-xl bg-[#0F1933] border border-[#38E8FF]/30 text-[#E6EFFC] hover:border-[#38E8FF] inline-flex items-center gap-1 font-bold transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-cyan-300" /> : <Copy className="w-3.5 h-3.5 text-[#38E8FF]" />}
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
              title={isAr ? "إعادة عرض البوابة" : "Replay aperture"}
              aria-label={isAr ? "إعادة عرض البوابة" : "Replay aperture"}
              className="p-1.5 rounded-xl bg-[#0F1933] border border-[#38E8FF]/30 text-[#B6C5DE] hover:text-white hover:border-[#38E8FF] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Futuristic Chamfered Titanium Device Frame */}
      <div
        className={`w-full ${frameWidthClass} rounded-[38px] p-[2px] shadow-[0_32px_95px_rgba(0,0,0,0.9)] transition-all duration-500`}
        style={{
          background: `linear-gradient(155deg, ${cyan}88 0%, #8B5CF666 48%, rgba(220,229,242,0.5) 100%)`,
        }}
        dir={isAr ? "rtl" : "ltr"}
      >
        <div className="rounded-[36px] p-2 bg-[#040712]">
          <div className={`relative w-full rounded-[29px] overflow-hidden ${surfaceBg} transition-colors duration-500`}>
            {/* Top Sensor Bar */}
            <div className="pointer-events-none sticky top-2 z-40 flex justify-center h-0">
              <div className="w-20 h-4 bg-[#040712] rounded-full border border-[#38E8FF]/25" />
            </div>

            {!isOpened ? (
              /* ===================================================== */
              /* ACT 1: OPTICAL APERTURE GATE OPENING                  */
              /* ===================================================== */
              <div
                data-testid="horizon-closed-cover"
                className="relative w-full aspect-[9/16] max-h-[690px] min-h-[560px] overflow-hidden cursor-pointer group"
                onClick={handleOpen}
              >
                {/* Night Glass Pavilion Reflecting Cyan & Violet */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HORIZON_ASSETS.pavilionArrival}
                  alt={isAr ? "جناح آفاق المستقبل ليلاً" : "Future Horizon Glass Pavilion at Night"}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out ${
                    isOpening ? "scale-110" : "scale-100 group-hover:scale-105"
                  }`}
                />

                {/* Restrained 3D Radial Horizon Glows */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 20% 25%, rgba(56,232,255,0.22) 0%, transparent 45%), radial-gradient(circle at 82% 38%, rgba(139,92,246,0.26) 0%, transparent 48%)",
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/25 to-[#050814]/65" />

                {/* Twin Frosted Glass Shutter Panels (part horizontally on tap) */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-[#38E8FF]/45 backdrop-blur-[2px] transition-transform duration-700 ease-in-out ${
                    isOpening ? "translate-x-full opacity-95" : "translate-x-0 opacity-20"
                  }`}
                  style={{
                    background: "linear-gradient(270deg, rgba(5,8,20,0.92) 0%, rgba(46,139,255,0.18) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-[#8B5CF6]/45 backdrop-blur-[2px] transition-transform duration-700 ease-in-out ${
                    isOpening ? "-translate-x-full opacity-95" : "translate-x-0 opacity-20"
                  }`}
                  style={{
                    background: "linear-gradient(90deg, rgba(5,8,20,0.92) 0%, rgba(139,92,246,0.18) 100%)",
                  }}
                />

                {/* Outer Metallic Rim + Aperture HUD Brackets */}
                <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#DCE5F2]/25" />
                <ApertureCorners cyan="#38E8FF" />

                {/* Top Official Badge & Custom Logo */}
                <div
                  className={`relative z-10 pt-10 px-6 text-center space-y-2.5 transition-all duration-500 ${
                    isOpening ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  {customPhotoUrl && (
                    <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border border-[#38E8FF]/65 bg-white/95 p-1 shadow-[0_0_24px_rgba(56,232,255,0.3)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={customPhotoUrl}
                        alt={isAr ? "شعار الجهة المنظمة" : "Organizer Logo"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#050814]/80 backdrop-blur-md border border-[#38E8FF]/55 text-[#B5F3FF] text-[10px] font-bold tracking-[0.14em] uppercase shadow-lg">
                    <Radio className="w-3.5 h-3.5 text-[#38E8FF]" />
                    <span>{isAr ? "قمة المستقبل والابتكار" : "FUTURE INNOVATION SUMMIT"}</span>
                  </div>

                  <p className="text-[11px] font-semibold text-[#DCE5F2]/95 drop-shadow">
                    {isAr ? hostsAr : hostsEn}
                  </p>
                </div>

                {/* Bottom Title & Luminous Enter Button */}
                <div
                  className={`absolute inset-x-0 bottom-0 z-10 p-6 pb-8 text-center space-y-3.5 transition-all duration-500 ${
                    isOpening ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
                  }`}
                >
                  <HorizonWaveRule accent="#38E8FF" />

                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-[#7CEBFF] tracking-wide">
                      {isAr ? titleAr : titleEn}
                    </p>
                    <h2 className="text-[28px] font-extrabold text-white leading-tight drop-shadow-xl">
                      {isAr ? headlineAr : headlineEn}
                    </h2>
                    <p className="text-[11.5px] text-[#DCE5F2] font-medium">
                      {isAr ? `${dateStrAr} · ${venueAr}` : `${dateStrEn} · ${venueEn}`}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="horizon-open-gate-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpen();
                      }}
                      className="px-7 py-3 rounded-full font-extrabold text-xs inline-flex items-center gap-2 text-[#050814] shadow-[0_10px_32px_rgba(46,139,255,0.48)] hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, #67E8F9 0%, ${primaryBlue} 55%, #8B5CF6 100%)`,
                      }}
                    >
                      <Zap className="w-4 h-4" />
                      <span>{isAr ? "استكشف آفاق المستقبل" : "Enter Future Horizon"}</span>
                    </button>
                    <span className="text-[10px] text-[#B8C7E0]/90">
                      {isAr ? "تجربة تفاعلية ثلاثية الأبعاد بإضاءة سينمائية" : "Interactive spatial summit experience"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* ===================================================== */
              /* ACT 2: OPENED FUTURISTIC EDITORIAL EXPERIENCE         */
              /* ===================================================== */
              <div
                data-testid="horizon-opened-suite"
                onScroll={handleSuiteScroll}
                className="relative w-full max-h-[680px] overflow-y-auto px-4 pt-8 pb-12 space-y-6 scroll-smooth"
              >
                {/* Ambient Restrained Top Aurora */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 inset-x-0 h-56 blur-3xl opacity-35"
                  style={{
                    background: `radial-gradient(ellipse at 35% 30%, ${primaryBlue}, transparent 60%), radial-gradient(ellipse at 70% 40%, ${violet}, transparent 60%)`,
                  }}
                />

                {/* --- HERO: PANORAMIC FUTURISTIC AUDITORIUM WITH PARALLAX --- */}
                <HorizonReveal>
                  <div className="relative text-center space-y-3">
                    {customPhotoUrl && (
                      <div className="mx-auto w-12 h-12 rounded-xl overflow-hidden border border-[#38E8FF]/60 bg-white/95 p-1 shadow-md">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPhotoUrl}
                          alt={isAr ? "شعار الجهة" : "Organizer Logo"}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border"
                      style={{
                        borderColor: `${cyan}60`,
                        backgroundColor: isSilver ? "rgba(46,139,255,0.1)" : "rgba(56,232,255,0.1)",
                        color: isSilver ? "#0369A1" : "#67E8F9",
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isAr ? "آفاق المستقبل · القمة الدولية" : "FUTURE HORIZON · GLOBAL SUMMIT"}</span>
                    </div>

                    <h1 className="text-[24px] font-extrabold leading-snug tracking-tight">
                      {isAr ? headlineAr : headlineEn}
                    </h1>
                    <p className={`text-xs font-medium ${mutedText}`}>
                      {isAr ? hostsAr : hostsEn}
                    </p>

                    {/* Chamfered Glass-Visor Auditorium Hero (calm 3:4 photo, full 9:16 when playing film) */}
                    <div
                      className={`relative mx-auto w-full rounded-[26px] overflow-hidden border shadow-[0_20px_50px_rgba(4,9,24,0.65)] mt-2 bg-[#050814] transition-all duration-300 ${
                        isPlayingFilm && heroVideoUrl
                          ? "max-w-[292px] aspect-[9/16]"
                          : "max-w-[336px] aspect-[3/4]"
                      }`}
                      style={{ borderColor: `${cyan}66` }}
                    >
                      {isPlayingFilm && heroVideoUrl ? (
                        <video
                          key={filmReplayKey}
                          data-testid="horizon-hero-video"
                          src={heroVideoUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          aria-label={isAr ? "فيلم قمة آفاق المستقبل" : "Future Horizon Summit Film"}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={HORIZON_ASSETS.horizonAuditorium}
                            alt={isAr ? "القاعة الرئيسية لآفاق المستقبل" : "Future Horizon Main Auditorium"}
                            style={{ transform: `translate3d(0, ${heroParallax}px, 0) scale(1.12)` }}
                            className="w-full h-full object-cover object-center will-change-transform motion-reduce:transform-none"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#050814] via-[#050814]/70 to-transparent" />
                          <ApertureCorners cyan="#38E8FF" />
                          <div className="absolute bottom-4 inset-x-4 text-center space-y-1">
                            <HorizonWaveRule accent="#38E8FF" />
                            <p className="text-[11.5px] font-bold text-[#7CEBFF] drop-shadow">
                              {isAr ? dateStrAr : dateStrEn}
                            </p>
                            <p className="text-[10px] text-[#E2ECFB] font-medium">
                              {isAr ? timeStrAr : timeStrEn}
                            </p>
                            <p className="text-[10px] text-[#CBD8EC] truncate max-w-[260px] mx-auto">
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
                          data-testid="horizon-film-stop-btn"
                          onClick={() => setIsPlayingFilm(false)}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${insetBg} ${cyanText}`}
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>{isAr ? "إيقاف الفيلم والعودة للصورة" : "Stop Film & Show Photo"}</span>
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
                    )}

                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={scrollToRsvp}
                        className="px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#050814] shadow-[0_8px_28px_rgba(46,139,255,0.4)] transition hover:brightness-110 cursor-pointer"
                        style={{
                          background: `linear-gradient(135deg, #67E8F9 0%, ${primaryBlue} 55%, #8B5CF6 100%)`,
                        }}
                      >
                        <span>{isAr ? "تأكيد الحضور وإصدار الشارة" : "Confirm RSVP & Pass"}</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      {heroVideoUrl && !isPlayingFilm && (
                        <button
                          type="button"
                          data-testid="horizon-hero-film-btn"
                          onClick={() => {
                            setIsPlayingFilm(true);
                            setFilmReplayKey((k) => k + 1);
                          }}
                          className="px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition hover:brightness-110 cursor-pointer"
                          style={{
                            borderColor: `${cyan}66`,
                            color: isSilver ? "#0369A1" : "#7CEBFF",
                            backgroundColor: isSilver ? "rgba(46,139,255,0.1)" : "rgba(56,232,255,0.1)",
                          }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? "شاهد فيلم القمة" : "Watch Summit Film"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- MISSION & 3 STRATEGIC OBJECTIVES --- */}
                <HorizonReveal delayMs={40}>
                  <div className={`relative rounded-2xl border p-4 sm:p-5 space-y-3.5 overflow-hidden ${cardBg}`}>
                    <ApertureCorners cyan={cyan} />
                    <div className="text-center space-y-1.5">
                      <div className={`inline-flex items-center gap-1.5 text-[10.5px] font-bold ${cyanText}`}>
                        <Target className="w-3.5 h-3.5" />
                        <span>{isAr ? "عن المؤتمر وأهدافه" : "MISSION & OBJECTIVES"}</span>
                      </div>
                      <p className={`text-xs leading-relaxed ${mutedText}`}>
                        {isAr ? descAr : descEn}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {objectives.map((obj, idx) => {
                        const Icon = obj.icon;
                        return (
                          <div key={idx} className={`rounded-xl border p-2.5 text-center space-y-1 ${insetBg}`}>
                            <div
                              className="w-7 h-7 mx-auto rounded-lg flex items-center justify-center border"
                              style={{
                                borderColor: `${cyan}45`,
                                background: isSilver ? "rgba(46,139,255,0.08)" : "rgba(56,232,255,0.1)",
                              }}
                            >
                              <Icon className="w-3.5 h-3.5" style={{ color: cyan }} />
                            </div>
                            <div className="text-[10.5px] font-extrabold">{obj.title}</div>
                            <div className={`text-[9.5px] leading-snug ${mutedText}`}>{obj.desc}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- LIVE COUNTDOWN & CALENDAR --- */}
                <HorizonReveal delayMs={60}>
                  <div className={`rounded-2xl border p-4 text-center space-y-3 ${cardBg}`}>
                    <div className={`flex items-center justify-center gap-1.5 text-[11px] font-bold ${cyanText}`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{isAr ? "العد التنازلي لانطلاق القمة" : "Countdown to Launch"}</span>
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
                            style={{ color: cyan }}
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
                        description={isAr ? descAr : descEn}
                        location={isAr ? `${venueAr} — ${cityAr}` : `${venueEn} — ${cityEn}`}
                        startDateTime={eventDate}
                        primaryColor={primaryBlue}
                      />
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- PARALLAX BAND 1: AUTONOMOUS MOBILITY POD --- */}
                <HorizonReveal delayMs={70}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(2)}
                    className="group relative w-full h-[240px] rounded-2xl overflow-hidden border border-[#38E8FF]/35 text-start shadow-xl cursor-pointer bg-[#050814]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={HORIZON_ASSETS.innovationPod}
                      alt={isAr ? "منصة كشف التنقل المستقبلي" : "Autonomous Mobility Concept Reveal"}
                      style={{ transform: `translate3d(0, ${podParallax}px, 0) scale(1.18)` }}
                      className="w-full h-full object-cover object-[50%_58%] will-change-transform motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/35 to-transparent" />
                    <div className="absolute top-3 left-3 w-7 h-7 rounded-full bg-black/55 border border-[#38E8FF]/50 flex items-center justify-center opacity-85 group-hover:opacity-100 transition">
                      <Maximize2 className="w-3.5 h-3.5 text-[#67E8F9]" />
                    </div>
                    <div className="absolute bottom-4 inset-x-4 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#67E8F9]">
                        <Compass className="w-3.5 h-3.5" />
                        <span>{isAr ? "العرض الرئيسي الأول" : "GLOBAL PREMIERE"}</span>
                      </div>
                      <h3 className="text-base font-extrabold text-white">
                        {isAr ? "كشف منظومات التنقل الذاتي" : "Next-Gen Mobility Unveil"}
                      </h3>
                      <p className="text-[10.5px] text-[#D7E3F5] leading-relaxed">
                        {isAr
                          ? "تصاميم معدنية مصقولة وإضاءة سينمائية توثق الجيل القادم من وسائل النقل الذكية."
                          : "Brushed metallic prototypes lit by electric cyan and violet stage choreography."}
                      </p>
                    </div>
                  </button>
                </HorizonReveal>

                {/* --- INTERACTIVE TRACK-FILTERED AGENDA --- */}
                <HorizonReveal delayMs={80}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                    <div className={`flex items-center justify-center gap-1.5 text-center ${cyanText}`}>
                      <Calendar className="w-3.5 h-3.5" />
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "جدول الفعاليات والجلسات" : "Summit Agenda & Tracks"}
                      </h3>
                    </div>

                    {/* Track Filter Pills */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {tracks.map((tr) => {
                        const active = activeTrack === tr.id;
                        return (
                          <button
                            key={tr.id}
                            type="button"
                            data-testid={`horizon-track-${tr.id}`}
                            onClick={() => setActiveTrack(tr.id)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                              active
                                ? "text-[#050814] border-transparent shadow-sm"
                                : `${insetBg} ${mutedText} hover:border-[#38E8FF]/50`
                            }`}
                            style={
                              active
                                ? { background: `linear-gradient(135deg, #67E8F9 0%, ${primaryBlue} 100%)` }
                                : undefined
                            }
                          >
                            {isAr ? tr.labelAr : tr.labelEn}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2">
                      {filteredAgenda.map((row, idx) => (
                        <div key={`${row.track}-${idx}`} className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${insetBg}`}>
                          <div className="shrink-0 text-center space-y-1">
                            <div
                              className="px-2 py-1 rounded-lg text-[9.5px] font-extrabold whitespace-nowrap"
                              style={{
                                backgroundColor: isSilver ? "rgba(46,139,255,0.12)" : "rgba(56,232,255,0.14)",
                                color: isSilver ? "#0369A1" : "#67E8F9",
                              }}
                            >
                              {row.time}
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold leading-snug">{row.title}</span>
                              <span className={`text-[9px] font-semibold shrink-0 ${mutedText}`}>{row.room}</span>
                            </div>
                            <div className={`text-[10px] mt-0.5 leading-relaxed ${mutedText}`}>
                              {row.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- KEYNOTE SPEAKERS & GUESTS --- */}
                <HorizonReveal delayMs={90}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
                    <div className={`flex items-center justify-center gap-1.5 text-center ${cyanText}`}>
                      <Mic2 className="w-3.5 h-3.5" />
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "المتحدثون والضيوف البارزون" : "Keynote Speakers & Guests"}
                      </h3>
                    </div>

                    <div className="space-y-2">
                      {speakers.map((sp, i) => (
                        <div key={i} className={`flex items-center gap-2.5 p-2.5 rounded-xl border ${insetBg}`}>
                          <div
                            className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-[10px] font-extrabold border"
                            style={{
                              borderColor: `${violet}66`,
                              background: isSilver
                                ? "linear-gradient(135deg, #DBEAFE 0%, #EDE9FE 100%)"
                                : "linear-gradient(135deg, rgba(46,139,255,0.22) 0%, rgba(139,92,246,0.28) 100%)",
                              color: isSilver ? "#1E3A8A" : "#E0ECFF",
                            }}
                          >
                            {sp.initials}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11.5px] font-extrabold leading-snug truncate">{sp.name}</div>
                            <div className={`text-[9.5px] mt-0.5 truncate ${mutedText}`}>{sp.role}</div>
                          </div>
                          <span
                            className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold border"
                            style={{
                              borderColor: `${cyan}45`,
                              color: isSilver ? "#0369A1" : "#7CEBFF",
                              backgroundColor: isSilver ? "rgba(46,139,255,0.08)" : "rgba(56,232,255,0.1)",
                            }}
                          >
                            {sp.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- PARALLAX BAND 2: AI & ROBOTICS PAVILION --- */}
                <HorizonReveal delayMs={100}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(3)}
                    className="group relative w-full h-[230px] rounded-2xl overflow-hidden border border-[#8B5CF6]/40 text-start shadow-xl cursor-pointer bg-[#050814]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={HORIZON_ASSETS.aiRoboticsExpo}
                      alt={isAr ? "جناح الذكاء الاصطناعي والروبوتات" : "AI & Robotics Exhibition Pavilion"}
                      style={{ transform: `translate3d(0, ${roboParallax}px, 0) scale(1.18)` }}
                      className="w-full h-full object-cover object-[50%_45%] will-change-transform motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/30 to-transparent" />
                    <div className="absolute bottom-4 inset-x-4 space-y-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#C4B5FD]">
                        <Layers className="w-3.5 h-3.5" />
                        <span>{isAr ? "منطقة التجارب الحية" : "INTERACTIVE LAB"}</span>
                      </span>
                      <h3 className="text-base font-extrabold text-white">
                        {isAr ? "مختبر الروبوتات والواجهات الهولوغرامية" : "Robotics & Holographic Expo"}
                      </h3>
                    </div>
                  </button>
                </HorizonReveal>

                {/* --- BENTO 5-PHOTO GALLERY (PORTAL LIGHTBOX) --- */}
                <HorizonReveal delayMs={110}>
                  <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`} data-testid="horizon-photo-gallery">
                    <div className="text-center space-y-1">
                      <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${cyanText}`}>
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isAr ? "معرض فضاءات آفاق المستقبل" : "FUTURE HORIZON GALLERY"}</span>
                      </div>
                      <h3 className="text-sm font-extrabold">
                        {isAr ? "جولة بصرية في أرجاء القمة" : "Inside the Pavilion"}
                      </h3>
                    </div>

                    {/* Featured Tall Card: VIP Glass Lounge */}
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(4)}
                      data-testid="horizon-gallery-item-4"
                      className="group relative w-full aspect-[4/5] rounded-xl overflow-hidden border border-[#38E8FF]/35 cursor-pointer bg-[#050814]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={HORIZON_ASSETS.executiveLounge}
                        alt={isAr ? HORIZON_GALLERY[4]!.captionAr : HORIZON_GALLERY[4]!.captionEn}
                        loading="lazy"
                        className="w-full h-full object-cover object-[50%_60%] transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/88 via-transparent to-transparent" />
                      <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/60 border border-[#38E8FF]/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <Maximize2 className="w-3 h-3 text-[#67E8F9]" />
                      </div>
                      <div className="absolute bottom-2.5 inset-x-3 text-center">
                        <p className="text-[11px] font-bold text-white">
                          {isAr ? HORIZON_GALLERY[4]!.captionAr : HORIZON_GALLERY[4]!.captionEn}
                        </p>
                      </div>
                    </button>

                    {/* Balanced 2x2 Mosaic for Remaining 4 Photos (all 5 accessible!) */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {HORIZON_GALLERY.slice(0, 4).map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setLightboxIdx(idx)}
                          data-testid={`horizon-gallery-item-${idx}`}
                          className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#2E8BFF]/35 cursor-pointer bg-[#050814]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={isAr ? photo.captionAr : photo.captionEn}
                            loading="lazy"
                            className={`w-full h-full object-cover ${photo.objectPos || "object-center"} transition-transform duration-500 group-hover:scale-105`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/88 via-transparent to-transparent" />
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Maximize2 className="w-3 h-3 text-[#67E8F9]" />
                          </div>
                          <div className="absolute bottom-2 inset-x-2 text-center">
                            <p className="text-[9.5px] font-bold text-white leading-snug line-clamp-1">
                              {isAr ? photo.captionAr : photo.captionEn}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- VISUAL IDENTITY PALETTE --- */}
                <HorizonReveal delayMs={120}>
                  <div className={`rounded-2xl border p-4 text-center space-y-2.5 ${cardBg}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${cyanText}`}>
                      {isAr ? "الهوية البصرية المستقبلية" : "FUTURE PALETTE"}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      {HORIZON_SWATCHES.map((sw) => (
                        <div key={sw.hex} className="flex flex-col items-center gap-1">
                          <span
                            className="w-7 h-7 rounded-full border border-white/30 shadow-inner"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <span className={`text-[8.5px] font-semibold ${mutedText}`}>
                            {isAr ? sw.nameAr : sw.nameEn}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </HorizonReveal>

                {/* --- VENUE & INTERACTIVE MAP --- */}
                <HorizonReveal delayMs={130}>
                  <VenueRouteMapCard
                    venueName={isAr ? venueAr : venueEn}
                    cityName={isAr ? cityAr : cityEn}
                    locale={locale}
                    variant={isSilver ? "ivory" : "dark"}
                    accentColor={primaryBlue}
                  />
                </HorizonReveal>

                {/* --- RSVP & HOLOGRAPHIC DIGITAL PASS --- */}
                <HorizonReveal delayMs={140}>
                  <div
                    id="horizon-rsvp-section"
                    data-testid="horizon-rsvp-section"
                    className={`relative rounded-2xl border p-4 space-y-3 overflow-hidden ${cardBg}`}
                  >
                    <ApertureCorners cyan={cyan} />
                    <div className="text-center space-y-1">
                      <h3 className={`text-sm font-extrabold ${cyanText}`}>
                        {isAr ? "تأكيد الحضور وإصدار الشارة الذكية" : "RSVP & Digital Summit Pass"}
                      </h3>
                      <p className={`text-[10.5px] ${mutedText}`}>
                        {isAr
                          ? "سجّل بياناتك للحصول الفوري على شارة الدخول الرقمية"
                          : "Confirm attendance to issue your holographic QR pass"}
                      </p>
                    </div>

                    {attendance ? (
                      <div
                        data-testid="horizon-rsvp-pass"
                        className={`rounded-xl border p-4 text-center space-y-3 ${insetBg}`}
                      >
                        <CheckCircle2
                          className="w-8 h-8 mx-auto"
                          style={{ color: attendance === "CONFIRMED" ? cyan : violet }}
                        />
                        <div className="space-y-0.5">
                          <div className="text-sm font-extrabold">
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? "تم تأكيد مقعدك بنجاح"
                                : "Seat Confirmed"
                              : isAr
                              ? "تم تسجيل اعتذارك شاكرين"
                              : "Response Recorded"}
                          </div>
                          <div className={`text-[11px] ${mutedText}`}>
                            {guestName.trim() || (isAr ? "ضيف شرف القمة" : "Distinguished Guest")}
                            {organization.trim() ? ` · ${organization.trim()}` : ""}
                            {attendance === "CONFIRMED"
                              ? isAr
                                ? ` · ${guestCount} ${guestCount === 1 ? "مقعد" : "مقاعد"}`
                                : ` · ${guestCount} ${guestCount === 1 ? "seat" : "seats"}`
                              : ""}
                          </div>
                        </div>
                        {attendance === "CONFIRMED" && (
                          <div className="inline-flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border border-[#38E8FF]/40 bg-[#050814]">
                            <QrCode className="w-12 h-12 text-[#67E8F9]" />
                            <span className="text-[10px] font-mono font-bold text-[#DCE5F2]" dir="ltr">
                              INV-HORIZON-2027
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
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                          className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#38E8FF]/50 ${insetBg}`}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={organization}
                            onChange={(e) => setOrganization(e.target.value)}
                            placeholder={isAr ? "الجهة / الشركة" : "Organization"}
                            className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#38E8FF]/50 ${insetBg}`}
                          />
                          <div className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${insetBg}`}>
                            <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                              <Users className="w-3.5 h-3.5" />
                              <span>{isAr ? "المرافقون" : "Seats"}</span>
                            </span>
                            <select
                              value={guestCount}
                              onChange={(e) => setGuestCount(Number(e.target.value))}
                              aria-label={isAr ? "عدد المقاعد" : "Guest count"}
                              className="bg-transparent font-bold focus:outline-none cursor-pointer"
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n} className="bg-[#0B1226] text-white">
                                  {n}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="horizon-rsvp-confirm-btn"
                            onClick={() => {
                              setAttendance("CONFIRMED");
                              onRsvpConfirm?.();
                            }}
                            className="py-2.5 px-3 rounded-xl text-xs font-extrabold text-[#050814] shadow-md hover:brightness-110 transition cursor-pointer"
                            style={{
                              background: `linear-gradient(135deg, #67E8F9 0%, ${primaryBlue} 60%, #8B5CF6 100%)`,
                            }}
                          >
                            {isAr ? "تأكيد الحضور" : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAttendance("DECLINED")}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold border hover:border-[#8B5CF6]/60 transition cursor-pointer ${insetBg}`}
                          >
                            {isAr ? "أعتذر عن الحضور" : "Decline"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </HorizonReveal>

                {/* --- SHARE INVITATION BAR --- */}
                <HorizonReveal delayMs={150}>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className={`px-4 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${cardBg}`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" style={{ color: cyan }} />}
                      <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Link Copied") : isAr ? "نسخ الرابط" : "Copy Link"}</span>
                    </button>
                    <a
                      href={shareWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 text-[#050814] transition hover:brightness-110"
                      style={{
                        background: `linear-gradient(135deg, #67E8F9 0%, ${primaryBlue} 100%)`,
                      }}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "مشاركة عبر واتساب" : "Share on WhatsApp"}</span>
                    </a>
                  </div>
                </HorizonReveal>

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
            className="fixed inset-0 z-[120] bg-[#040712]/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-[#38E8FF]/45 bg-[#080E1E] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              dir={isAr ? "rtl" : "ltr"}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 left-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:border-[#38E8FF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-[3/4] max-h-[72vh] w-full bg-[#050814]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeLightbox.src}
                  alt={isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + HORIZON_GALLERY.length) % HORIZON_GALLERY.length)
                  }
                  aria-label={isAr ? "السابق" : "Previous"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 border border-[#38E8FF]/40 text-white flex items-center justify-center hover:border-[#38E8FF] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % HORIZON_GALLERY.length)}
                  aria-label={isAr ? "التالي" : "Next"}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 border border-[#38E8FF]/40 text-white flex items-center justify-center hover:border-[#38E8FF] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 text-center space-y-1 border-t border-[#38E8FF]/20">
                <p className="text-sm font-extrabold text-white">
                  {isAr ? activeLightbox.captionAr : activeLightbox.captionEn}
                </p>
                <p className="text-xs text-[#A7B6D0]">
                  {isAr ? activeLightbox.subAr : activeLightbox.subEn}
                </p>
                <p className="text-[10px] font-mono text-[#67E8F9] pt-1" dir="ltr">
                  {lightboxIdx + 1} / {HORIZON_GALLERY.length}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
