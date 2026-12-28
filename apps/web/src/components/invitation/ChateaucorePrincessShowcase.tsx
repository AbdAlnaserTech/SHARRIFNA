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
  Crown,
  Cake,
  Gift,
  Sparkles,
  DoorOpen,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface ChateaucorePrincessShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  ageLabelAr?: string;
  ageLabelEn?: string;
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
  dressCodeAr?: string;
  dressCodeEn?: string;
  notesAr?: string;
  notesEn?: string;
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

interface ChateauPhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const CHATEAU_ASSETS = {
  exteriorHero: "/images/templates/chateaucore-princess/chateau-exterior-hero.webp",
  staircase: "/images/templates/chateaucore-princess/chateau-staircase.webp",
  girlPortrait: "/images/templates/chateaucore-princess/chateau-girl-portrait.webp",
  gardenWalk: "/images/templates/chateaucore-princess/chateau-garden-walk.webp",
  cakeTiara: "/images/templates/chateaucore-princess/chateau-cake-tiara.webp",
  giftBox: "/images/templates/chateaucore-princess/chateau-gift-box.webp",
  banquetTable: "/images/templates/chateaucore-princess/chateau-banquet-table.webp",
  ballroomFinale: "/images/templates/chateaucore-princess/chateau-ballroom-finale.webp",
} as const;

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

export function ChateaucorePrincessShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
  ageLabelAr,
  ageLabelEn,
  hostsAr,
  hostsEn,
  poemAr,
  poemEn,
  venueAr,
  venueEn,
  cityAr = "",
  cityEn = "",
  eventDate,
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  dressCodeAr = "ألوان الباستيل الوردية والعاجية",
  dressCodeEn = "Dusty Rose, Ivory & Soft Gold",
  notesAr = "أهلاً بجميع الصديقات والعائلة الكريمة لقضاء أمسية ميلاد ساحرة.",
  notesEn = "Family and dear friends are warmly welcomed for tea, cake, and celebration.",
  accentColor = "#C89AA2",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_chateaucore_princess.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: ChateaucorePrincessShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveAge = isAr ? ageLabelAr : ageLabelEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const effectiveDressCode = isAr ? dressCodeAr : dressCodeEn;
  const effectiveNotes = isAr ? notesAr : notesEn;
  const heroPrimaryPhoto = customPhotoUrl || CHATEAU_ASSETS.exteriorHero;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [finaleDoorsClosed, setFinaleDoorsClosed] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<ChateauPhoto | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("CHP-2027-001");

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
      gain.gain.value = 0.018;
      gain.connect(ctx.destination);
      const freqs = [293.66, 369.99, 440, 587.33];
      oscNodesRef.current = freqs.map((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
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

  const handleOpenDoors = () => {
    setDoorsOpen(true);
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
    const num = ((guestName.trim().length * 37 + guestCount * 19 + 7) % 899) + 100;
    setPassCode(`CHP-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : "https://invailix.vercel.app/templates/chateaucore-princess";
  const mapsQuery = encodeURIComponent([effectiveVenue, effectiveCity].filter(Boolean).join(", "));
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--cp-rose": accentColor || "#C89AA2",
    "--cp-ivory": "#FAF6F0",
    "--cp-gold": "#C29B59",
    "--cp-mauve": "#9E7C88",
    "--cp-beige": "#E8DDD0",
    "--cp-ink": "#3A262B",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[28px] border border-[#C29B59]/45 bg-[#FAF6F0] text-[#3A262B] shadow-[0_30px_80px_rgba(58,38,43,0.18)]`}
    >
      <style>{`
        @keyframes cpTwinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.85); }
          50% { opacity: 0.9; transform: scale(1.15); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cp-sparkle { animation: none !important; }
          .cp-door { transition: none !important; }
        }
        .cp-sparkle { animation: cpTwinkle 3.8s ease-in-out infinite; }
      `}</style>

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الموسيقى" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C29B59]/45 bg-[#FAF6F0]/85 text-[#3A262B] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C29B59]/45 bg-[#FAF6F0]/85 px-3 text-[11px] font-semibold text-[#3A262B] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#C29B59]" />
              <span>{isAr ? "إعادة الفيلم" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#C29B59]/45 bg-[#FAF6F0]/85 px-3 text-[11px] font-bold tracking-wider text-[#3A262B] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN: Closed Château Doors over Video */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#E8DDD0] px-6 py-16 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={CHATEAU_ASSETS.exteriorHero}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          ) : (
            <img
              src={CHATEAU_ASSETS.exteriorHero}
              alt={isAr ? "مدخل القصر الفرنسي" : "Fairytale château entrance"}
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
          )}

          {/* Twin Parting Château Doors */}
          <div
            className={`cp-door pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 border-r-2 border-[#C29B59]/75 bg-[#F2E9DF]/72 backdrop-blur-[2px] transition-transform duration-700 ${
              doorsOpen ? "-translate-x-full" : "translate-x-0"
            }`}
          />
          <div
            className={`cp-door pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2 border-l-2 border-[#C29B59]/75 bg-[#F2E9DF]/72 backdrop-blur-[2px] transition-transform duration-700 ${
              doorsOpen ? "translate-x-full" : "translate-x-0"
            }`}
          />

          <div className="relative z-20 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#C29B59]/55 bg-[#FAF6F0]/88 px-4 py-1 text-[10px] font-bold tracking-[0.24em] text-[#9E7C88] uppercase backdrop-blur-sm">
              <Crown className="h-3.5 w-3.5 text-[#C29B59]" />
              <span>{isAr ? "حفل ميلاد في القصر" : "Royal Château Birthday"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#3A262B] drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]">
              {isAr ? titleAr : titleEn}
            </h1>
          </div>

          <div className="relative z-20 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleOpenDoors}
              className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#C29B59] bg-[#FAF6F0] px-8 py-4 text-sm font-bold text-[#3A262B] shadow-[0_14px_40px_rgba(58,38,43,0.22)] transition hover:scale-105 hover:bg-[#C89AA2] hover:text-white"
            >
              <DoorOpen className="h-4 w-4 text-[#C29B59]" />
              <span>{isAr ? "افتح الدعوة" : "Open the Invitation"}</span>
            </button>
            <p className="rounded-full bg-[#FAF6F0]/80 px-4 py-1 text-xs font-medium text-[#6C4F57] backdrop-blur-sm">
              {isAr ? "تنفتح أبواب القصر لبدء حكاية الميلاد" : "Open the château doors to enter the birthday story"}
            </p>
          </div>

          <div className="relative z-20 rounded-2xl border border-[#C29B59]/40 bg-[#FAF6F0]/88 px-6 py-3 backdrop-blur-md">
            <p className="text-lg font-bold text-[#3A262B]">{effectiveHeadline}</p>
            {effectiveAge && <p className="text-xs font-semibold text-[#9E7C88]">{effectiveAge}</p>}
            {effectiveDateStr && <p className="mt-0.5 text-[11px] text-[#6C4F57]">{effectiveDateStr}</p>}
          </div>
        </section>
      )}

      {/* VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#3A262B]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={CHATEAU_ASSETS.exteriorHero}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#3A262B]/80 via-transparent to-[#3A262B]/25" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF6F0]/45 bg-[#3A262B]/75 px-3.5 py-2 text-xs text-[#FAF6F0] backdrop-blur-md"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#E8CFA1]" /> : <Volume2 className="h-3.5 w-3.5 text-[#E8CFA1]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#3A262B]"
            >
              <Square className="h-3 w-3 fill-[#3A262B]" />
              <span>{isAr ? "دخول الحفل" : "Enter Celebration"}</span>
            </button>
          </div>
        </section>
      )}

      {/* OPENED CHATEAUCORE BIRTHDAY EXPERIENCE */}
      {stage === "opened" && (
        <main className="bg-[#FAF6F0]">
          {/* 2. HERO: Strongest Château Image with Clean Editorial Negative Space */}
          <section className="px-5 pt-16 pb-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#9E7C88] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <h2 className="mt-2 text-4xl font-bold text-[#3A262B]">{effectiveHeadline}</h2>
            {effectiveAge && (
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#C29B59]/45 bg-[#F2E9DF] px-3.5 py-0.5 text-xs font-semibold text-[#9E7C88]">
                <Sparkles className="h-3 w-3 text-[#C29B59]" />
                <span>{effectiveAge}</span>
              </p>
            )}
            <p className="mt-2 text-xs text-[#6C4F57]">{effectiveHosts}</p>

            <div className="relative mx-auto mt-6 overflow-hidden rounded-t-[130px] rounded-b-[18px] border-2 border-[#C29B59]/55 bg-white p-2 shadow-[0_18px_45px_rgba(58,38,43,0.12)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[122px] rounded-b-[12px]">
                <img
                  src={heroPrimaryPhoto}
                  alt={effectiveHeadline}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-1 text-[11px] font-semibold text-[#6C4F57]">
                <span>{effectiveDateStr}</span>
                <span className="text-[#C29B59]">{effectiveVenue}</span>
              </div>
            </div>

            <blockquote className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-[#6C4F57]">
              {effectivePoem}
            </blockquote>
          </section>

          {/* 3. INTERACTIVE STORY: 4 Distinct Chapters */}
          <section className="space-y-8 bg-[#F2E9DF] px-5 py-10">
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#9E7C88] uppercase">
                {isAr ? "حكاية الميلاد الملكية" : "Fairytale Chapters"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#3A262B]">
                {isAr ? "فصول اليوم الساحر" : "Four Moments in the Château"}
              </h3>
            </div>

            {/* Chapter 1: The Château (Wide Arched Staircase) */}
            <article className="overflow-hidden rounded-t-[100px] rounded-b-[18px] border border-[#C29B59]/45 bg-[#FAF6F0] p-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "chateau",
                    src: CHATEAU_ASSETS.staircase,
                    titleAr: "القصر · الدرج الملكي",
                    titleEn: "The Château · Grand Staircase",
                    subAr: "درج حجري مزيّن بالورد الوردي والشرائط والشموع.",
                    subEn: "Sweeping limestone staircase draped in dusty-rose ribbons and candles.",
                  })
                }
                className="relative block aspect-[3/4] w-full overflow-hidden rounded-t-[92px] rounded-b-[12px]"
              >
                <img src={CHATEAU_ASSETS.staircase} alt="The Château" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3A262B]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-start text-[#FAF6F0]">
                  <span className="text-[10px] font-bold tracking-[0.22em] text-[#F2D5B8] uppercase">
                    {isAr ? "الفصل الأول · القصر" : "Chapter I · The Château"}
                  </span>
                  <h4 className="mt-1 text-lg font-bold">{isAr ? "الدرج الملكي المضيء" : "The Candlelit Staircase"}</h4>
                </div>
              </button>
            </article>

            {/* Chapter 2: The Birthday Girl (Left-weighted Split) */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[20px] border border-[#C89AA2]/45 bg-white p-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "girl",
                    src: CHATEAU_ASSETS.girlPortrait,
                    titleAr: "أميرة اليوم",
                    titleEn: "The Birthday Girl",
                    subAr: "إطلالة بالتاج اللؤلؤي وفستان الدانتيل الوردي.",
                    subEn: "Pearl tiara and dusty-rose lace beside tall French windows.",
                  })
                }
                className="col-span-3 aspect-[3/4] overflow-hidden rounded-[14px]"
              >
                <img src={CHATEAU_ASSETS.girlPortrait} alt="The Birthday Girl" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
              <div className="col-span-2 space-y-1.5 text-start">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#C29B59] uppercase">
                  <Crown className="h-3 w-3" />
                  {isAr ? "أميرة اليوم" : "Birthday Girl"}
                </span>
                <h4 className="text-base font-bold leading-snug text-[#3A262B]">{effectiveHeadline}</h4>
                <p className="text-[11px] leading-relaxed text-[#6C4F57]">
                  {isAr ? "تاج لؤلؤي وابتسامة تملأ أروقة القصر بالبهجة." : "A royal smile filled with fairytale joy."}
                </p>
              </div>
            </article>

            {/* Chapter 3: The Celebration (Right-weighted Split) */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[20px] border border-[#C29B59]/40 bg-white p-3">
              <div className="col-span-2 space-y-1.5 text-start">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#9E7C88] uppercase">
                  <Sparkles className="h-3 w-3 text-[#C29B59]" />
                  {isAr ? "الاحتفال" : "Celebration"}
                </span>
                <h4 className="text-base font-bold leading-snug text-[#3A262B]">
                  {isAr ? "ممشى الورود والشرائط" : "Rose Garden Walk"}
                </h4>
                <p className="text-[11px] leading-relaxed text-[#6C4F57]">
                  {isAr ? "أوقات مرحة وسط شرائط الورد ونسمات الحديقة." : "Floating ribbons and sunlit garden roses."}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "celebration",
                    src: CHATEAU_ASSETS.gardenWalk,
                    titleAr: "الاحتفال · ممشى الورود",
                    titleEn: "The Celebration · Garden Ribbons",
                    subAr: "بين شرائط الساتان الوردية وأقواس الزهور.",
                    subEn: "Walking among rose pergolas and drifting satin ribbons.",
                  })
                }
                className="col-span-3 aspect-[3/4] overflow-hidden rounded-[14px]"
              >
                <img src={CHATEAU_ASSETS.gardenWalk} alt="The Celebration" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
            </article>

            {/* Chapter 4: The Birthday Cake (Centered Jewel Frame) */}
            <article className="overflow-hidden rounded-[22px] border-2 border-[#C29B59]/55 bg-white p-3 text-center">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "cake",
                    src: CHATEAU_ASSETS.cakeTiara,
                    titleAr: "كعكة الميلاد والتاج الذهبي",
                    titleEn: "The Birthday Cake & Tiara",
                    subAr: "طبقات عاجية مزدانة بالورد الوردي وأوراق الذهب.",
                    subEn: "Two-tier ivory cake crowned with dusty-rose blooms and gold leaf.",
                  })
                }
                className="block w-full overflow-hidden rounded-[16px]"
              >
                <div className="relative aspect-[4/4] w-full overflow-hidden rounded-[16px]">
                  <img src={CHATEAU_ASSETS.cakeTiara} alt="The Birthday Cake" loading="lazy" className="h-full w-full object-cover" />
                </div>
              </button>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-[#9E7C88]">
                <Cake className="h-4 w-4 text-[#C29B59]" />
                <span>{isAr ? "الفصل الرابع · كعكة الميلاد" : "Chapter IV · The Birthday Cake"}</span>
              </div>
            </article>
          </section>

          {/* 4. COUNTDOWN: Antique-Gold Royal Clock */}
          <section className="px-5 py-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#9E7C88] uppercase">
              {isAr ? "ساعة القصر الذهبية" : "Antique-Gold Royal Clock"}
            </p>
            <div className="relative mx-auto mt-5 flex h-64 w-64 items-center justify-center rounded-full border-[6px] border-[#C29B59] bg-[radial-gradient(circle_at_30%_30%,#FFFFFF_0%,#FAF6F0_65%,#E8DDD0_100%)] shadow-[0_18px_45px_rgba(58,38,43,0.16)]">
              <div className="absolute inset-3 rounded-full border border-dashed border-[#C29B59]/70" />
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hrs" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                ].map((unit) => (
                  <div key={unit.l}>
                    <span className="block font-sans text-3xl font-bold tabular-nums text-[#3A262B]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] font-semibold tracking-widest text-[#9E7C88] uppercase">{unit.l}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <AddToCalendar
                title={`${effectiveHeadline} — ${isAr ? titleAr : titleEn}`}
                description={effectivePoem}
                location={[effectiveVenue, effectiveCity].filter(Boolean).join(", ")}
                startDateTime={eventDate}
                primaryColor="#3A262B"
              />
            </div>
          </section>

          {/* 6. EVENT DETAILS: Luxury Palace Program */}
          <section className="px-5 py-6">
            <div className="rounded-[22px] border border-[#C29B59]/45 bg-white p-6 shadow-sm">
              <div className="border-b border-[#E8DDD0] pb-3 text-center">
                <p className="text-[10px] font-bold tracking-[0.26em] text-[#9E7C88] uppercase">
                  {isAr ? "برنامج حفل القصر" : "Luxury Palace Program"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#3A262B]">{effectiveVenue}</h3>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#E8DDD0] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#9E7C88]"><Calendar className="h-4 w-4 text-[#C29B59]" /><span>{isAr ? "التاريخ" : "Date"}</span></dt>
                  <dd className="font-bold">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#E8DDD0] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#9E7C88]"><Clock className="h-4 w-4 text-[#C29B59]" /><span>{isAr ? "الوقت" : "Time"}</span></dt>
                  <dd className="font-bold">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#E8DDD0] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#9E7C88]"><Crown className="h-4 w-4 text-[#C29B59]" /><span>{isAr ? "الأزياء" : "Dress Code"}</span></dt>
                  <dd className="text-end font-semibold text-[#6C4F57]">{effectiveDressCode}</dd>
                </div>
              </dl>
              {effectiveNotes && (
                <p className="mt-4 rounded-xl bg-[#FAF6F0] p-3 text-center text-xs leading-relaxed text-[#6C4F57]">
                  {effectiveNotes}
                </p>
              )}
            </div>
          </section>

          {/* 8. GALLERY: Gift Box & Ballroom Scenes */}
          <section className="px-5 py-8">
            <h3 className="mb-4 text-center text-xl font-bold text-[#3A262B]">
              {isAr ? "لحظات الهدايا والمائدة" : "Gifts & Ballroom Details"}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: "gift",
                  src: CHATEAU_ASSETS.giftBox,
                  labelAr: "صندوق الهدايا المضيء",
                  labelEn: "Opening the Gift Box",
                },
                {
                  id: "banquet",
                  src: CHATEAU_ASSETS.banquetTable,
                  labelAr: "مائدة الحفل الملكية",
                  labelEn: "The Tea & Cake Table",
                },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      id: g.id,
                      src: g.src,
                      titleAr: g.labelAr,
                      titleEn: g.labelEn,
                      subAr: "",
                      subEn: "",
                    })
                  }
                  className="group overflow-hidden rounded-[18px] border border-[#C29B59]/45 bg-white p-1.5 shadow-sm"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-[12px]">
                    <img src={g.src} alt={isAr ? g.labelAr : g.labelEn} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="flex items-center justify-center gap-1 pt-2 pb-1 text-[11px] font-bold text-[#3A262B]">
                    <Gift className="h-3 w-3 text-[#C29B59]" />
                    <span>{isAr ? g.labelAr : g.labelEn}</span>
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* 7. MAP: Real Functional Château Route Card */}
          <section className="px-5 py-6">
            <div className="rounded-[22px] border border-[#C29B59]/45 bg-[#F2E9DF] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.24em] text-[#9E7C88] uppercase">
                    {isAr ? "بطاقة الوصول إلى القصر" : "Château Route Card"}
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold text-[#3A262B]">{effectiveVenue}</h3>
                  {effectiveCity && <p className="text-xs text-[#6C4F57]">{effectiveCity}</p>}
                </div>
                <MapPin className="h-5 w-5 shrink-0 text-[#C29B59]" />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3A262B] px-4 py-3 text-xs font-bold text-[#FAF6F0] transition hover:bg-[#53383F]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#E8CFA1]" />
                  <span>{isAr ? "فتح الموقع في خرائط Google" : "Navigate on Google Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy([effectiveVenue, effectiveCity].filter(Boolean).join(", "), setCopiedAddress)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3A262B]/25 bg-white px-4 py-3 text-xs font-semibold text-[#3A262B]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#C29B59]" /> : <Copy className="h-3.5 w-3.5 text-[#C29B59]" />}
                  <span>{copiedAddress ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 5. RSVP: Royal Invitation Response Card */}
          <section className="px-5 py-8">
            <div className="rounded-[24px] border-2 border-[#C89AA2]/65 bg-white p-6 shadow-md">
              <div className="border-b border-[#E8DDD0] pb-3.5 text-center">
                <span className="text-[10px] font-bold tracking-[0.26em] text-[#9E7C88] uppercase">
                  {isAr ? "بطاقة الرد الملكية" : "Royal Response Card"}
                </span>
                <h3 className="mt-1 text-xl font-bold text-[#3A262B]">
                  {isAr ? "تأكيد الحضور RSVP" : "Kindly Reply"}
                </h3>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكريم" : "Guest Full Name"}
                    className="w-full rounded-xl border border-[#E8DDD0] bg-[#FAF6F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#C89AA2]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        attendance === "ATTENDING"
                          ? "border-[#C89AA2] bg-[#C89AA2] text-white"
                          : "border-[#E8DDD0] bg-[#FAF6F0] text-[#3A262B]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "سنحضر بكل سرور" : "Joyfully Accepts"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        attendance === "DECLINED"
                          ? "border-[#9E7C88] bg-[#9E7C88] text-white"
                          : "border-[#E8DDD0] bg-[#FAF6F0] text-[#6C4F57]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "نعتذر بكل حب" : "Sends Love"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#E8DDD0] bg-[#FAF6F0] px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <Users className="h-3.5 w-3.5 text-[#C29B59]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#C89AA2] bg-white">-</button>
                        <span className="font-sans text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(10, c + 1))} className="h-7 w-7 rounded-full border border-[#C89AA2] bg-white">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "رسالة ميلاد جميلة أو ملاحظة (اختياري)" : "Birthday wish or note (optional)"}
                    className="w-full rounded-xl border border-[#E8DDD0] bg-[#FAF6F0] px-3.5 py-2 text-xs outline-none focus:border-[#C89AA2]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#3A262B] py-3 text-sm font-bold text-[#FAF6F0] transition hover:bg-[#53383F]"
                  >
                    {isAr ? "تأكيد الحضور" : "Send Royal Reply"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#C29B59]/45 bg-[#FAF6F0] p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#3A262B]" />
                  <p className="mt-2.5 text-xs font-bold tracking-[0.22em] text-[#9E7C88]">{passCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#3A262B]">
                    {isAr ? `تم استلام ردك يا ${guestName}` : `Reply Received, ${guestName}`}
                  </h4>
                  <p className="mt-1 text-xs text-[#6C4F57]">
                    {attendance === "ATTENDING"
                      ? isAr ? `بانتظاركم في الحفل (${guestCount} ضيوف)` : `We can't wait to celebrate (${guestCount} guests)`
                      : isAr ? "شكراً لمشاعركم الطيبة" : "Thank you for sending your wishes"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#C29B59] underline underline-offset-4"
                  >
                    {isAr ? "تعديل الرد" : "Edit Reply"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 9. FINAL SECTION: Ballroom Finale + Golden Sparkles + Closing Doors */}
          <section className="relative mt-4 flex min-h-[540px] flex-col justify-end overflow-hidden bg-[#3A262B]">
            <img
              src={CHATEAU_ASSETS.ballroomFinale}
              alt={isAr ? "أميرة اليوم داخل قاعة الاحتفال" : "Birthday girl inside the fairytale ballroom"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#3A262B]/90 via-[#3A262B]/20 to-transparent" />

            {/* Soft Golden Sparkles */}
            <span className="cp-sparkle pointer-events-none absolute top-14 left-10 h-2 w-2 rounded-full bg-[#F7DF9C] shadow-[0_0_12px_#F7DF9C]" />
            <span className="cp-sparkle pointer-events-none absolute top-28 right-12 h-2.5 w-2.5 rounded-full bg-[#F7DF9C] shadow-[0_0_14px_#F7DF9C] [animation-delay:1.1s]" />
            <span className="cp-sparkle pointer-events-none absolute top-44 left-1/2 h-1.5 w-1.5 rounded-full bg-[#FFFFFF] shadow-[0_0_10px_#F7DF9C] [animation-delay:2.2s]" />

            {/* Gentle Closing Château Doors */}
            <div
              className={`cp-door pointer-events-none absolute inset-y-0 left-0 z-10 border-r border-[#C29B59]/60 bg-[#F2E9DF]/85 transition-all duration-1000 ${
                finaleDoorsClosed ? "w-1/2 opacity-95" : "w-0 opacity-0"
              }`}
            />
            <div
              className={`cp-door pointer-events-none absolute inset-y-0 right-0 z-10 border-l border-[#C29B59]/60 bg-[#F2E9DF]/85 transition-all duration-1000 ${
                finaleDoorsClosed ? "w-1/2 opacity-95" : "w-0 opacity-0"
              }`}
            />

            <div className="relative z-20 px-6 pb-10 text-center text-[#FAF6F0]">
              <div className="mb-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFinaleDoorsClosed((v) => !v)}
                  className="rounded-full border border-[#E8CFA1]/70 bg-[#3A262B]/75 px-4 py-2 text-[11px] font-semibold text-[#FAF6F0] backdrop-blur-md"
                >
                  {finaleDoorsClosed
                    ? isAr ? "فتح أبواب القصر" : "Open Doors"
                    : isAr ? "إغلاق الأبواب بلطف" : "Close Doors"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(shareUrl, setCopiedLink)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-4 py-2 text-[11px] font-bold text-[#3A262B]"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-[#C29B59]" /> : <Share2 className="h-3.5 w-3.5 text-[#C29B59]" />}
                  <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة" : "Share")}</span>
                </button>
              </div>
              <h3 className="text-2xl font-bold drop-shadow">{effectiveHeadline}</h3>
              {effectiveAge && <p className="mt-1 text-xs text-[#F2D5B8]">{effectiveAge}</p>}
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#FAF6F0]/75 uppercase">
                INVAILIX · CHATEAUCORE PRINCESS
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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[22px] border border-[#C29B59]/55 bg-[#FAF6F0] text-[#3A262B]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#3A262B]/85 text-[#FAF6F0]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                className="max-h-[72vh] w-full object-cover"
              />
              <div className="p-4 text-center">
                <h4 className="text-base font-bold">{isAr ? lightboxItem.titleAr : lightboxItem.titleEn}</h4>
                {lightboxItem.subAr && (
                  <p className="mt-1 text-xs text-[#6C4F57]">{isAr ? lightboxItem.subAr : lightboxItem.subEn}</p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
