"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  RotateCcw,
  Copy,
  Check,
  Share2,
  X,
  Users,
  Heart,
  Play,
  Square,
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
  Ticket,
  Sparkles,
  Drama,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface CrimsonOperaCurtainsShowcaseProps {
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

interface OperaScene {
  id: string;
  src: string;
  actAr: string;
  actEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const OPERA_ASSETS = {
  curtainsClosed: "/images/templates/crimson-opera-curtains/opera-curtains-closed.webp",
  coupleCurtains: "/images/templates/crimson-opera-curtains/opera-couple-curtains.webp",
  brideSpotlight: "/images/templates/crimson-opera-curtains/opera-bride-spotlight.webp",
  groomBox: "/images/templates/crimson-opera-curtains/opera-groom-box.webp",
  coupleAisle: "/images/templates/crimson-opera-curtains/opera-couple-aisle.webp",
  ringsBinoculars: "/images/templates/crimson-opera-curtains/opera-rings-binoculars.webp",
  banquetHall: "/images/templates/crimson-opera-curtains/opera-banquet-hall.webp",
  stageFinale: "/images/templates/crimson-opera-curtains/opera-stage-finale.webp",
} as const;

const OPERA_ACTS: OperaScene[] = [
  {
    id: "act-1",
    src: OPERA_ASSETS.brideSpotlight,
    actAr: "الفصل الأول",
    actEn: "Act I",
    titleAr: "إشراقة الضوء على المسرح",
    titleEn: "The First Spotlight",
    descAr: "لحظة سكون تتلألأ فيها الثريا الكريستالية وتسلّط الأضواء على بداية الحكاية.",
    descEn: "Beneath the crystal chandelier, a single golden beam illuminates the opening verse.",
  },
  {
    id: "act-2",
    src: OPERA_ASSETS.groomBox,
    actAr: "الفصل الثاني",
    actEn: "Act II",
    titleAr: "المقصورة الملكية",
    titleEn: "The Royal Opera Box",
    descAr: "أناقة المخمل العنابي وإطلالة شرفية على قاعة الأوبرا المذهّبة.",
    descEn: "Burgundy velvet tailoring overlooking gilded balconies and warm candle sconces.",
  },
  {
    id: "act-3",
    src: OPERA_ASSETS.coupleAisle,
    actAr: "الفصل الثالث",
    actEn: "Act III",
    titleAr: "مسير العروسين بين المقاعد",
    titleEn: "The Grand Processional",
    descAr: "خطوات واثقة فوق السجادة القرمزية وسط تصفيق القلوب وترقب اللحظة.",
    descEn: "Hand in hand down the crimson aisle through rows of plush theater velvet.",
  },
];

const OPERA_GALLERY: OperaScene[] = [
  {
    id: "gal-rings",
    src: OPERA_ASSETS.ringsBinoculars,
    actAr: "التفاصيل",
    actEn: "Details",
    titleAr: "خواتم العهد ومنظار الأوبرا",
    titleEn: "Rings & Brass Opera Glasses",
    descAr: "على وسادة مخملية قرمزية بجوار التذكرة المذهبة وبتلات الورد.",
    descEn: "Set on crimson velvet beside a gilded ticket stub and taper candle.",
  },
  {
    id: "gal-banquet",
    src: OPERA_ASSETS.banquetHall,
    actAr: "المأدبة",
    actEn: "The Banquet",
    titleAr: "حفل العشاء داخل قاعة الأوبرا",
    titleEn: "Grand Auditorium Banquet",
    descAr: "موائد ملكية مزيّنة بالورد الأحمر والشموع تحت قباب الأوبرا.",
    descEn: "Candlelit burgundy dining beneath towering chandeliers and gilded tiers.",
  },
  ...OPERA_ACTS,
  {
    id: "gal-curtains",
    src: OPERA_ASSETS.coupleCurtains,
    actAr: "البوستر الرئيسي",
    actEn: "Opening Frame",
    titleAr: "خلف الستائر القرمزية",
    titleEn: "Framed by Crimson Velvet",
    descAr: "إطار كلاسيكي يجمع العروسين وسط إضاءة ذهبية خلفية.",
    descEn: "The couple meeting center stage framed by parted velvet drapes.",
  },
];

const DRESS_SWATCHES = [
  { hex: "#5C0710", ar: "قرمزي داكن", en: "Deep Crimson" },
  { hex: "#2A060B", ar: "عنابي ليلي", en: "Dark Burgundy" },
  { hex: "#C9A463", ar: "ذهب معتّق", en: "Antique Gold" },
  { hex: "#140A0B", ar: "مخمل أسود", en: "Black Velvet" },
  { hex: "#FAF3EA", ar: "عاجي ملكي", en: "Ivory" },
];

function computeTimeLeft(targetIso: string) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function CrimsonOperaCurtainsShowcase({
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
  dateStrAr = "الجمعة، 21 مايو 2027 م",
  dateStrEn = "May 21, 2027",
  timeStrAr = "8:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor = "#C9A463",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_crimson_opera_curtains.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: CrimsonOperaCurtainsShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || OPERA_ASSETS.coupleCurtains;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [curtainsParted, setCurtainsParted] = useState(false);
  const [finaleClosed, setFinaleClosed] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<OperaScene | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [seatSection, setSeatSection] = useState<"ORCHESTRA" | "ROYAL_BOX">("ORCHESTRA");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [ticketCode, setTicketCode] = useState("OPR-2027-108");

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    setMounted(true);
    setTimeLeft(computeTimeLeft(eventDate));
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(eventDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventDate]);

  const stopAudio = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore stopped oscillator
      }
    });
    oscNodesRef.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAudioPlaying(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (audioPlaying) {
      stopAudio();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0.024;
      gain.connect(ctx.destination);
      const freqs = [196, 246.94, 293.66, 392];
      oscNodesRef.current = freqs.map((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = freq;
        osc.connect(gain);
        osc.start();
        return osc;
      });
      setAudioPlaying(true);
    } catch {
      setAudioPlaying(false);
    }
  }, [audioPlaying, stopAudio]);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  const handleOpenCurtains = () => {
    setCurtainsParted(true);
    window.setTimeout(() => {
      if (heroVideoUrl) {
        setStage("video");
        window.setTimeout(() => {
          videoRef.current?.play().catch(() => undefined);
        }, 60);
      } else {
        setStage("opened");
      }
    }, 520);
  };

  const handleReplay = () => {
    setStage("video");
    window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => undefined);
      }
    }, 60);
  };

  const handleCopy = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2200);
    } catch {
      setter(false);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = ((guestName.trim().length * 31 + guestCount * 17 + 108) % 899) + 100;
    setTicketCode(`OPR-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/crimson-opera-curtains";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--co-gold": accentColor || "#C9A463",
    "--co-crimson": "#5C0710",
    "--co-burgundy": "#2A060B",
    "--co-velvet": "#0E0406",
    "--co-ivory": "#FAF3EA",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[28px] border border-[#C9A463]/40 bg-[#0E0406] text-[#FAF3EA] shadow-[0_32px_90px_rgba(0,0,0,0.85)]`}
    >
      <style>{`
        @keyframes coSpotSweep {
          0%, 100% { opacity: 0.45; transform: rotate(-6deg); }
          50% { opacity: 0.85; transform: rotate(6deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .co-spot { animation: none !important; }
          .co-curtain { transition: none !important; }
        }
        .co-spot { animation: coSpotSweep 7s ease-in-out infinite; }
      `}</style>

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الموسيقى" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A463]/45 bg-[#0E0406]/75 text-[#C9A463] backdrop-blur-md transition hover:border-[#FAF3EA]"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C9A463]/45 bg-[#0E0406]/75 px-3 text-[11px] font-semibold text-[#FAF3EA] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#C9A463]" />
              <span>{isAr ? "إعادة العرض" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#C9A463]/45 bg-[#0E0406]/75 px-3 text-[11px] font-semibold tracking-wider text-[#C9A463] backdrop-blur-md transition hover:border-[#FAF3EA]"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN: Closed Crimson Curtains over Stage Video */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#0E0406] px-6 py-16 text-center">
          {/* Background Stage Video Preview */}
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={OPERA_ASSETS.curtainsClosed}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
          ) : (
            <img
              src={OPERA_ASSETS.curtainsClosed}
              alt={isAr ? "ستائر الأوبرا القرمزية" : "Crimson opera curtains"}
              className="absolute inset-0 h-full w-full object-cover opacity-65"
            />
          )}

          {/* Left & Right Velvet Curtain Panels */}
          <div
            className={`co-curtain pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 border-r-2 border-[#C9A463]/65 bg-[repeating-linear-gradient(90deg,#3E050B_0px,#5C0710_18px,#2A0307_34px)] shadow-[14px_0_38px_rgba(0,0,0,0.85)] transition-transform duration-700 ${
              curtainsParted ? "-translate-x-full" : "translate-x-0"
            }`}
          />
          <div
            className={`co-curtain pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2 border-l-2 border-[#C9A463]/65 bg-[repeating-linear-gradient(90deg,#2A0307_0px,#5C0710_18px,#3E050B_34px)] shadow-[-14px_0_38px_rgba(0,0,0,0.85)] transition-transform duration-700 ${
              curtainsParted ? "translate-x-full" : "translate-x-0"
            }`}
          />
          {/* Top Valance */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 border-b-2 border-[#C9A463]/70 bg-gradient-to-b from-[#2A0307] to-[#5C0710] shadow-lg" />
          {/* Golden Spotlight Cone */}
          <div className="co-spot pointer-events-none absolute -top-10 left-1/2 z-20 h-96 w-56 -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(201,164,99,0.38)_0%,transparent_72%)]" />

          <div className="relative z-30 mt-8 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#C9A463]/50 bg-[#0E0406]/75 px-4 py-1 text-[11px] font-semibold tracking-[0.22em] text-[#C9A463] uppercase backdrop-blur-sm">
              <Drama className="h-3.5 w-3.5" />
              <span>{isAr ? "عرض خاص لليلة العمر" : "Grand Opera Premiere"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#FAF3EA] drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
              {isAr ? "ستائر الأوبرا القرمزية" : "Crimson Opera Curtains"}
            </h1>
          </div>

          <div className="relative z-30 flex flex-col items-center gap-5">
            <button
              type="button"
              onClick={handleOpenCurtains}
              className="group inline-flex items-center gap-2.5 rounded-full border-2 border-[#C9A463] bg-gradient-to-b from-[#7A0D19] to-[#42040B] px-8 py-4 text-sm font-bold tracking-wide text-[#FAF3EA] shadow-[0_12px_40px_rgba(0,0,0,0.85)] transition hover:scale-105 hover:bg-[#C9A463] hover:text-[#0E0406]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isAr ? "افتح الدعوة" : "Open the Invitation"}</span>
            </button>
            <p className="max-w-xs text-xs text-[#FAF3EA]/85 drop-shadow">
              {isAr
                ? "تنفرج الستائر المخملية لتبدأ الأمسية المسرحية الكبرى"
                : "Part the crimson velvet curtains to begin the evening premiere"}
            </p>
          </div>

          <div className="relative z-30 space-y-1">
            <p className="text-xl font-bold text-[#C9A463]">{effectiveHeadline}</p>
            <p className="text-xs tracking-widest text-[#FAF3EA]/80">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* 2. CINEMATIC VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#0E0406]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={OPERA_ASSETS.curtainsClosed}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E0406] via-transparent to-[#0E0406]/35" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A463]/50 bg-[#0E0406]/80 px-3.5 py-2 text-xs text-[#FAF3EA] backdrop-blur-md"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#C9A463]" /> : <Volume2 className="h-3.5 w-3.5 text-[#C9A463]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A463] px-4 py-2 text-xs font-bold text-[#0E0406] transition hover:bg-[#FAF3EA]"
            >
              <Square className="h-3 w-3 fill-[#0E0406]" />
              <span>{isAr ? "ادخل القاعة" : "Enter Stage"}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. OPENED THEATRICAL EXPERIENCE */}
      {stage === "opened" && (
        <main className="bg-[#0E0406]">
          {/* HERO: Grand Opera Poster */}
          <section className="relative overflow-hidden border-b border-[#C9A463]/30 px-5 pt-16 pb-10 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,#5C0710_0%,transparent_72%)] opacity-80" />

            <div className="relative mx-auto rounded-[20px] border-2 border-[#C9A463]/65 bg-[#160508] p-3 shadow-[0_22px_60px_rgba(0,0,0,0.75)]">
              <div className="border border-[#C9A463]/40 px-4 pt-5 pb-6">
                <p className="text-[10px] font-semibold tracking-[0.28em] text-[#C9A463] uppercase">
                  {isAr ? titleAr : titleEn}
                </p>
                <p className="mt-1 text-xs text-[#FAF3EA]/75">{effectiveHosts}</p>

                <h2 className="mt-3 text-4xl font-bold leading-tight tracking-wide text-[#FAF3EA]">
                  {effectiveHeadline}
                </h2>

                <div className="relative mx-auto mt-5 aspect-[3/4] w-full overflow-hidden rounded-t-[120px] rounded-b-[12px] border-2 border-[#C9A463]/60">
                  <img
                    src={heroPrimaryPhoto}
                    alt={effectiveHeadline}
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0406]/75 via-transparent to-transparent" />
                  <p className="absolute inset-x-3 bottom-3 text-xs font-semibold tracking-widest text-[#C9A463] uppercase">
                    {effectiveDateStr}
                  </p>
                </div>

                <blockquote className="mt-5 text-sm leading-relaxed text-[#FAF3EA]/90">
                  {effectivePoem}
                </blockquote>
              </div>
            </div>
          </section>

          {/* STORY: Act I, Act II, Act III */}
          <section className="px-5 py-10">
            <div className="mb-8 text-center">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.26em] text-[#C9A463] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isAr ? "فصول الأمسية" : "Three Theatrical Acts"}</span>
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#FAF3EA]">
                {isAr ? "حكاية على خشبة الأوبرا" : "A Story on Stage"}
              </h3>
            </div>

            <div className="space-y-8">
              {OPERA_ACTS.map((scene) => (
                <article
                  key={scene.id}
                  className="overflow-hidden rounded-[22px] border border-[#C9A463]/45 bg-[#1B0609] shadow-[0_18px_45px_rgba(0,0,0,0.6)]"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(scene)}
                    className="group relative block aspect-[3/4] w-full overflow-hidden"
                  >
                    <img
                      src={scene.src}
                      alt={isAr ? scene.titleAr : scene.titleEn}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E0406] via-[#0E0406]/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-start">
                      <span className="inline-block rounded-sm border border-[#C9A463]/70 bg-[#5C0710]/90 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.2em] text-[#FAF3EA] uppercase">
                        {isAr ? scene.actAr : scene.actEn}
                      </span>
                      <h4 className="mt-2 text-lg font-bold text-[#FAF3EA]">
                        {isAr ? scene.titleAr : scene.titleEn}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#FAF3EA]/80">
                        {isAr ? scene.descAr : scene.descEn}
                      </p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* COUNTDOWN: Showtime Ticket Stub */}
          <section className="px-5 py-8">
            <div className="relative overflow-hidden rounded-[18px] border-2 border-[#C9A463]/65 bg-gradient-to-br from-[#2B060B] via-[#1B0508] to-[#0E0406] p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
              <span className="pointer-events-none absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full border border-[#C9A463]/65 bg-[#0E0406]" />
              <span className="pointer-events-none absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full border border-[#C9A463]/65 bg-[#0E0406]" />

              <p className="text-[10px] font-bold tracking-[0.3em] text-[#C9A463] uppercase">
                {isAr ? "موعد رفع الستارة" : "Showtime Countdown"}
              </p>
              <div className="my-5 grid grid-cols-4 gap-2 border-y border-dashed border-[#C9A463]/45 py-5">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hrs" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                ].map((unit) => (
                  <div key={unit.l} className="flex flex-col items-center">
                    <span className="font-sans text-2xl font-bold tabular-nums text-[#FAF3EA]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[10px] tracking-widest text-[#C9A463] uppercase">
                      {unit.l}
                    </span>
                  </div>
                ))}
              </div>
              <AddToCalendar
                title={`${effectiveHeadline} — ${isAr ? titleAr : titleEn}`}
                description={effectivePoem}
                location={`${effectiveVenue}, ${effectiveCity}`}
                startDateTime={eventDate}
                primaryColor="#C9A463"
              />
            </div>
          </section>

          {/* EVENT DETAILS: Theater Program & Dress Code */}
          <section className="px-5 py-8">
            <div className="rounded-[22px] border border-[#C9A463]/45 bg-[#170508] p-6">
              <div className="border-b border-[#C9A463]/30 pb-4 text-center">
                <p className="text-[10px] font-semibold tracking-[0.28em] text-[#C9A463] uppercase">
                  {isAr ? "برنامج الأمسية" : "Evening Program"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#FAF3EA]">
                  {isAr ? "تفاصيل العرض" : "Performance Details"}
                </h3>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#C9A463]/20 pb-2.5">
                  <dt className="inline-flex items-center gap-2 text-[#C9A463]">
                    <Calendar className="h-4 w-4" />
                    <span>{isAr ? "التاريخ" : "Date"}</span>
                  </dt>
                  <dd className="font-semibold text-[#FAF3EA]">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#C9A463]/20 pb-2.5">
                  <dt className="inline-flex items-center gap-2 text-[#C9A463]">
                    <Clock className="h-4 w-4" />
                    <span>{isAr ? "رفع الستارة" : "Curtain Time"}</span>
                  </dt>
                  <dd className="font-semibold text-[#FAF3EA]">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <dt className="inline-flex items-center gap-2 text-[#C9A463]">
                    <MapPin className="h-4 w-4" />
                    <span>{isAr ? "دار الأوبرا" : "Venue"}</span>
                  </dt>
                  <dd className="text-end font-semibold text-[#FAF3EA]">{effectiveVenue}</dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-[#C9A463]/30 pt-4 text-center">
                <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C9A463] uppercase">
                  {isAr ? "لوحة ألوان الملابس (Black Tie)" : "Dress Code Palette (Black Tie)"}
                </p>
                <div className="mt-3 flex items-center justify-center gap-3">
                  {DRESS_SWATCHES.map((sw) => (
                    <div key={sw.hex} className="flex flex-col items-center gap-1">
                      <span
                        style={{ backgroundColor: sw.hex }}
                        className="h-7 w-7 rounded-full border border-[#C9A463]/60 shadow-inner"
                      />
                      <span className="text-[9px] text-[#FAF3EA]/70">{isAr ? sw.ar : sw.en}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* LOCATION: Theater Seating Map & Route Card */}
          <section className="px-5 py-8">
            <div className="rounded-[22px] border border-[#C9A463]/45 bg-[#170508] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C9A463] uppercase">
                    {isAr ? "مخطط القاعة والمسار" : "Theater Seating & Route"}
                  </p>
                  <h3 className="text-lg font-bold text-[#FAF3EA]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#FAF3EA]/70">{effectiveCity}</p>
                </div>
                <MapPin className="h-5 w-5 text-[#C9A463]" />
              </div>

              <div className="overflow-hidden rounded-xl border border-[#C9A463]/35 bg-[#0E0406] p-3">
                <svg viewBox="0 0 360 190" className="h-44 w-full" aria-label={isAr ? "مخطط مقاعد دار الأوبرا" : "Opera theater seating map"}>
                  {/* Main Stage Arc */}
                  <rect x="65" y="14" width="230" height="32" rx="6" fill="#5C0710" stroke="#C9A463" strokeWidth="1.5" />
                  <text x="180" y="34" textAnchor="middle" fill="#FAF3EA" fontSize="11" fontWeight="bold">
                    {isAr ? "خشبة المسرح" : "MAIN STAGE"}
                  </text>

                  {/* Orchestra Seating Arcs */}
                  <path d="M 70 86 Q 180 56 290 86" fill="none" stroke="#C9A463" strokeWidth="4" strokeDasharray="10 6" opacity="0.7" />
                  <path d="M 55 112 Q 180 78 305 112" fill="none" stroke="#9A1B2B" strokeWidth="5" strokeDasharray="10 6" opacity="0.85" />
                  <path d="M 42 138 Q 180 100 318 138" fill="none" stroke="#5C0710" strokeWidth="5" strokeDasharray="10 6" />

                  {/* Royal Side Boxes */}
                  <rect x="16" y="66" width="20" height="68" rx="4" fill="#2A060B" stroke="#C9A463" strokeWidth="1" />
                  <rect x="324" y="66" width="20" height="68" rx="4" fill="#2A060B" stroke="#C9A463" strokeWidth="1" />

                  {/* Gold Entrance Route */}
                  <path d="M 180 178 L 180 52" stroke="#C9A463" strokeWidth="1.6" strokeDasharray="4 4" />
                  <circle cx="180" cy="176" r="5" fill="#C9A463" />
                  <text x="180" y="164" textAnchor="middle" fill="#C9A463" fontSize="9">
                    {isAr ? "المدخل الملكي" : "GRAND FOYER"}
                  </text>
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C9A463] px-4 py-2.5 text-xs font-bold text-[#0E0406] transition hover:bg-[#FAF3EA]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{isAr ? "فتح في الخرائط" : "Open Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C9A463]/50 px-4 py-2.5 text-xs text-[#FAF3EA]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#C9A463]" /> : <Copy className="h-3.5 w-3.5 text-[#C9A463]" />}
                  <span>{copiedAddress ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* GALLERY: Stage-Frame Presentation */}
          <section className="px-5 py-8">
            <div className="mb-5 text-center">
              <p className="text-[10px] font-semibold tracking-[0.26em] text-[#C9A463] uppercase">
                {isAr ? "ألبوم العرض" : "Stage Frame Gallery"}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#FAF3EA]">
                {isAr ? "لقطات من وراء الكواليس" : "Moments from the Opera"}
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {OPERA_GALLERY.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group relative aspect-[3/4] overflow-hidden rounded-[14px] border border-[#C9A463]/45 bg-[#1B0609] p-1"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[10px]">
                    <img
                      src={item.src}
                      alt={isAr ? item.titleAr : item.titleEn}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E0406]/85 via-transparent to-transparent" />
                    <p className="absolute inset-x-2 bottom-2 text-start text-[11px] font-semibold text-[#FAF3EA]">
                      {isAr ? item.titleAr : item.titleEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* RSVP: Premium Opera Admission Ticket */}
          <section className="px-5 py-8">
            <div className="relative overflow-hidden rounded-[22px] border-2 border-[#C9A463]/65 bg-gradient-to-b from-[#2B060B] to-[#0E0406] p-6">
              <div className="flex items-center justify-between border-b border-dashed border-[#C9A463]/45 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.24em] text-[#C9A463] uppercase">
                    <Ticket className="h-3.5 w-3.5" />
                    <span>{isAr ? "تذكرة دخول الأوبرا" : "Opera Admission Ticket"}</span>
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#FAF3EA]">
                    {isAr ? "احجز مقعدك RSVP" : "Reserve Your Seat"}
                  </h3>
                </div>
                <Drama className="h-8 w-8 text-[#C9A463]" />
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-4">
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكامل للضيف" : "Guest Full Name"}
                    className="w-full rounded-xl border border-[#C9A463]/40 bg-[#0E0406]/80 px-3.5 py-2.5 text-sm text-[#FAF3EA] placeholder-[#FAF3EA]/45 outline-none focus:border-[#C9A463]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                        attendance === "ATTENDING"
                          ? "border-[#C9A463] bg-[#C9A463] text-[#0E0406]"
                          : "border-[#C9A463]/35 bg-[#0E0406]/60 text-[#FAF3EA]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "حاضر" : "Attending"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                        attendance === "DECLINED"
                          ? "border-[#9A1B2B] bg-[#9A1B2B] text-[#FAF3EA]"
                          : "border-[#C9A463]/35 bg-[#0E0406]/60 text-[#FAF3EA]/80"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر" : "Regrets"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSeatSection("ORCHESTRA")}
                        className={`rounded-xl border py-2 text-[11px] font-semibold ${
                          seatSection === "ORCHESTRA"
                            ? "border-[#C9A463] bg-[#5C0710] text-[#FAF3EA]"
                            : "border-[#C9A463]/25 bg-[#0E0406]/60 text-[#FAF3EA]/70"
                        }`}
                      >
                        {isAr ? "صفوف الصالة" : "Orchestra"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeatSection("ROYAL_BOX")}
                        className={`rounded-xl border py-2 text-[11px] font-semibold ${
                          seatSection === "ROYAL_BOX"
                            ? "border-[#C9A463] bg-[#5C0710] text-[#FAF3EA]"
                            : "border-[#C9A463]/25 bg-[#0E0406]/60 text-[#FAF3EA]/70"
                        }`}
                      >
                        {isAr ? "المقصورة الملكية" : "Royal Box"}
                      </button>
                    </div>
                  )}

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#C9A463]/30 bg-[#0E0406]/60 px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#FAF3EA]">
                        <Users className="h-3.5 w-3.5 text-[#C9A463]" />
                        {isAr ? "عدد التذاكر" : "Tickets"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#C9A463]/45 text-[#C9A463]">-</button>
                        <span className="font-sans text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#C9A463]/45 text-[#C9A463]">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "تهنئة أو ملاحظة (اختياري)" : "Message or note (optional)"}
                    className="w-full rounded-xl border border-[#C9A463]/35 bg-[#0E0406]/80 px-3.5 py-2 text-xs text-[#FAF3EA] placeholder-[#FAF3EA]/45 outline-none focus:border-[#C9A463]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#C9A463] py-3 text-sm font-bold text-[#0E0406] transition hover:bg-[#FAF3EA]"
                  >
                    {isAr ? "إصدار تذكرة الحضور" : "Issue Opera Ticket"}
                  </button>
                </form>
              ) : (
                <div className="mt-5 flex flex-col items-center rounded-2xl border border-[#C9A463]/45 bg-[#0E0406]/85 p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#C9A463]" />
                  <p className="mt-3 text-xs font-semibold tracking-[0.25em] text-[#C9A463]">{ticketCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#FAF3EA]">
                    {isAr ? `تم تأكيد تذكرتك يا ${guestName}` : `Ticket Issued for ${guestName}`}
                  </h4>
                  <p className="mt-1 text-xs text-[#FAF3EA]/75">
                    {attendance === "ATTENDING"
                      ? isAr
                        ? `${seatSection === "ROYAL_BOX" ? "المقصورة الملكية" : "صفوف الصالة"} • ${guestCount} مقاعد`
                        : `${seatSection === "ROYAL_BOX" ? "Royal Box" : "Orchestra"} • ${guestCount} seats`
                      : isAr
                      ? "شكراً لمشاركتنا مشاعرك الطيبة"
                      : "Thank you for sending your wishes"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-4 text-xs font-semibold text-[#C9A463] underline underline-offset-4"
                  >
                    {isAr ? "تعديل الحجز" : "Modify Ticket"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL SECTION: Closing Crimson Curtains */}
          <section className="relative mt-4 flex min-h-[540px] flex-col justify-end overflow-hidden bg-[#0E0406]">
            <img
              src={OPERA_ASSETS.stageFinale}
              alt={isAr ? "العروسان في منتصف خشبة المسرح" : "Couple centered on the opera stage"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0406] via-[#0E0406]/25 to-transparent" />

            {/* Closing Curtain Panels */}
            <div
              className={`co-curtain pointer-events-none absolute inset-y-0 left-0 z-10 border-r border-[#C9A463]/55 bg-[repeating-linear-gradient(90deg,#3E050B_0px,#5C0710_14px,#2A0307_28px)] transition-all duration-1000 ${
                finaleClosed ? "w-1/2 opacity-95" : "w-[14%] opacity-85"
              }`}
            />
            <div
              className={`co-curtain pointer-events-none absolute inset-y-0 right-0 z-10 border-l border-[#C9A463]/55 bg-[repeating-linear-gradient(90deg,#2A0307_0px,#5C0710_14px,#3E050B_28px)] transition-all duration-1000 ${
                finaleClosed ? "w-1/2 opacity-95" : "w-[14%] opacity-85"
              }`}
            />

            <div className="relative z-20 px-6 pb-10 text-center">
              <div className="mb-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFinaleClosed((v) => !v)}
                  className="rounded-full border border-[#C9A463]/60 bg-[#0E0406]/80 px-4 py-1.5 text-[11px] font-semibold text-[#C9A463] backdrop-blur-md"
                >
                  {finaleClosed
                    ? isAr ? "فتح الستارة الختامية" : "Open Final Curtain"
                    : isAr ? "إسدال الستارة" : "Close Curtain"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(shareUrl, setCopiedLink)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A463] px-4 py-1.5 text-[11px] font-bold text-[#0E0406]"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                  <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة" : "Share")}</span>
                </button>
              </div>
              <h3 className="text-2xl font-bold text-[#FAF3EA] drop-shadow">{effectiveHeadline}</h3>
              <p className="mt-1 text-xs text-[#C9A463]">
                {isAr ? "شكراً لمشاركتنا ليلة العمر على مسرح الأوبرا" : "Thank you for sharing our curtain call"}
              </p>
              <p className="mt-3 text-[10px] tracking-[0.25em] text-[#FAF3EA]/65 uppercase">
                INVAILIX · CRIMSON OPERA CURTAINS
              </p>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[22px] border border-[#C9A463]/60 bg-[#0E0406]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-[#FAF3EA]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                className="max-h-[72vh] w-full object-cover"
              />
              <div className="p-4 text-center">
                <p className="text-[11px] font-semibold text-[#C9A463]">
                  {isAr ? lightboxItem.actAr : lightboxItem.actEn}
                </p>
                <h4 className="mt-0.5 text-base font-bold text-[#FAF3EA]">
                  {isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                </h4>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
