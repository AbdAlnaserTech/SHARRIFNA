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
  Compass,
  Anchor,
  Waves,
  Moon,
  Mail,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface MoonlitCoastWeddingShowcaseProps {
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

interface CoastalPhoto {
  id: string;
  src: string;
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const COAST_ASSETS = {
  ceremonyBeach: "/images/templates/moonlit-coast-wedding/coast-ceremony-beach.webp",
  brideTide: "/images/templates/moonlit-coast-wedding/coast-bride-tide.webp",
  groomPier: "/images/templates/moonlit-coast-wedding/coast-groom-pier.webp",
  coupleShore: "/images/templates/moonlit-coast-wedding/coast-couple-shore.webp",
  ringsShell: "/images/templates/moonlit-coast-wedding/coast-rings-shell.webp",
  coupleArch: "/images/templates/moonlit-coast-wedding/coast-couple-arch.webp",
  dinnerSand: "/images/templates/moonlit-coast-wedding/coast-dinner-sand.webp",
  coupleFinale: "/images/templates/moonlit-coast-wedding/coast-couple-finale.webp",
} as const;

const BEACH_JOURNEY: CoastalPhoto[] = [
  {
    id: "tide",
    src: COAST_ASSETS.brideTide,
    tagAr: "المحطة الأولى · المدّ",
    tagEn: "Station I · The Tide",
    titleAr: "هدوء الموج تحت ضوء القمر",
    titleEn: "Barefoot Where Moon Meets Tide",
    descAr: "فستان حريري عاجي وباقة بلون زجاج البحر على رمال الشاطئ الساكن.",
    descEn: "Ivory silk trailing softly along the silver moonlit surf.",
  },
  {
    id: "pier",
    src: COAST_ASSETS.groomPier,
    tagAr: "المحطة الثانية · الرصيف",
    tagEn: "Station II · The Pier",
    titleAr: "رصيف الفوانيس الخشبي",
    titleEn: "The Lantern-Lit Wooden Pier",
    descAr: "أناقة الكتان الكحلي بين نسيم البحر وانعكاس القمر على المياه.",
    descEn: "Navy linen framed by glowing coastal lanterns over open water.",
  },
  {
    id: "shore",
    src: COAST_ASSETS.coupleShore,
    tagAr: "المحطة الثالثة · الساحل",
    tagEn: "Station III · The Shore",
    titleAr: "خطوات حافية على خطّ البحر",
    titleEn: "Walking the Silver Shoreline",
    descAr: "لحظة هادئة تجمعنا معاً عند التقاء الرمل والموج تحت البدر.",
    descEn: "Hand in hand along the shimmering shoreline beneath the full moon.",
  },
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

function WaveDivider({ fill = "#081426", className = "" }: { fill?: string; className?: string }) {
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className={`w-full ${className}`} aria-hidden="true">
      <path
        d="M0,64 C180,115 360,12 580,58 C800,104 990,18 1200,62 L1200,120 L0,120 Z"
        fill={fill}
      />
    </svg>
  );
}

export function MoonlitCoastWeddingShowcase({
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
  cityAr = "جدة، ساحل البحر الأحمر",
  cityEn = "Jeddah, Red Sea Coast",
  eventDate,
  dateStrAr = "الخميس، 15 يوليو 2027 م",
  dateStrEn = "July 15, 2027",
  timeStrAr = "7:30 مساءً",
  timeStrEn = "7:30 PM",
  accentColor = "#7FB3C8",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_moonlit_coast_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: MoonlitCoastWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || COAST_ASSETS.coupleArch;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<CoastalPhoto | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [cardCode, setCardCode] = useState("SEA-2027-015");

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
      gain.gain.value = 0.022;
      gain.connect(ctx.destination);
      const freqs = [174.61, 220, 261.63, 329.63];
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

  const handleOpenShore = () => {
    if (heroVideoUrl) {
      setStage("video");
      window.setTimeout(() => {
        videoRef.current?.play().catch(() => undefined);
      }, 60);
    } else {
      setStage("opened");
    }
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
    const num = ((guestName.trim().length * 29 + guestCount * 13 + 15) % 899) + 100;
    setCardCode(`SEA-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/moonlit-coast-wedding";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--mc-seaglass": accentColor || "#7FB3C8",
    "--mc-navy": "#081426",
    "--mc-deep": "#040A14",
    "--mc-silver": "#CBD5E1",
    "--mc-sand": "#DFCBB2",
    "--mc-pearl": "#F8FAFC",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[30px] border border-[#7FB3C8]/35 bg-[#081426] text-[#F8FAFC] shadow-[0_32px_90px_rgba(2,8,20,0.85)]`}
    >
      <style>{`
        @keyframes mcTide {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-18px); }
        }
        @keyframes mcMoonShimmer {
          0%, 100% { opacity: 0.35; transform: scaleX(0.95); }
          50% { opacity: 0.8; transform: scaleX(1.06); }
        }
        @media (prefers-reduced-motion: reduce) {
          .mc-tide, .mc-shimmer { animation: none !important; }
        }
        .mc-tide { animation: mcTide 8s ease-in-out infinite; }
        .mc-shimmer { animation: mcMoonShimmer 6s ease-in-out infinite; }
      `}</style>

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1]/35 bg-[#081426]/65 text-[#CBD5E1] backdrop-blur-md transition hover:border-[#F8FAFC]"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#CBD5E1]/35 bg-[#081426]/65 px-3 text-[11px] font-medium text-[#F8FAFC] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#7FB3C8]" />
              <span>{isAr ? "إعادة الفيلم" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#CBD5E1]/35 bg-[#081426]/65 px-3 text-[11px] font-semibold tracking-wider text-[#CBD5E1] backdrop-blur-md transition hover:border-[#F8FAFC]"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* OPENING SCREEN: Moonlit Ocean Video + Wave Reveal */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#040A14] px-6 py-16 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={COAST_ASSETS.ceremonyBeach}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
          ) : (
            <img
              src={COAST_ASSETS.ceremonyBeach}
              alt={isAr ? "ساحل مقمر على ضفاف البحر" : "Moonlit coastal ceremony beach"}
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#040A14]/75 via-[#081426]/35 to-[#040A14]/90" />

          {/* Moving Moon Reflection Bar */}
          <div className="mc-shimmer pointer-events-none absolute top-44 left-1/2 h-40 w-24 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(248,250,252,0.28)_0%,transparent_70%)] blur-md" />

          <div className="relative z-10 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1]/35 bg-[#081426]/55 px-4 py-1 text-[11px] font-medium tracking-[0.22em] text-[#CBD5E1] uppercase backdrop-blur-sm">
              <Moon className="h-3.5 w-3.5 text-[#7FB3C8]" />
              <span>{isAr ? "ليلة الساحل المقمر" : "Midnight Ocean Wedding"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#F8FAFC] drop-shadow">
              {isAr ? "الساحل المقمر" : "Moonlit Coast"}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleOpenShore}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#F8FAFC]/65 bg-[#F8FAFC]/15 px-8 py-3.5 text-sm font-semibold tracking-wide text-[#F8FAFC] shadow-[0_12px_40px_rgba(4,10,20,0.75)] backdrop-blur-md transition hover:bg-[#F8FAFC] hover:text-[#081426]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isAr ? "افتح الدعوة" : "Open Invitation"}</span>
            </button>
            <p className="max-w-xs text-xs text-[#CBD5E1]">
              {isAr
                ? "رحلة هادئة على ضفاف البحر تحت ضوء القمر"
                : "A gentle shoreline reveal beneath the midnight moon"}
            </p>
          </div>

          <div className="relative z-10 space-y-1 pb-6">
            <p className="text-xl font-bold text-[#DFCBB2]">{effectiveHeadline}</p>
            <p className="text-xs tracking-widest text-[#CBD5E1]">{effectiveDateStr}</p>
          </div>

          {/* Soft Animated Wave Foreground */}
          <div className="mc-tide pointer-events-none absolute -bottom-1 left-0 z-10 w-[115%]">
            <WaveDivider fill="#081426" className="h-14 opacity-85" />
          </div>
        </section>
      )}

      {/* VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#040A14]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={COAST_ASSETS.ceremonyBeach}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#081426] via-transparent to-[#040A14]/35" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1]/40 bg-[#081426]/75 px-3.5 py-2 text-xs text-[#F8FAFC] backdrop-blur-md"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#7FB3C8]" /> : <Volume2 className="h-3.5 w-3.5 text-[#7FB3C8]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#081426]"
            >
              <Square className="h-3 w-3 fill-[#081426]" />
              <span>{isAr ? "تجاوز إلى الشاطئ" : "Enter Shoreline"}</span>
            </button>
          </div>
        </section>
      )}

      {/* OPENED COASTAL EDITORIAL */}
      {stage === "opened" && (
        <main className="bg-[#081426]">
          {/* HERO: Luxury Coastal Editorial */}
          <section className="relative px-6 pt-16 pb-10 text-center">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#7FB3C8] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <p className="mt-1.5 text-xs text-[#CBD5E1]">{effectiveHosts}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-wide text-[#F8FAFC]">
              {effectiveHeadline}
            </h2>
            <div className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#DFCBB2] to-transparent" />

            <div className="relative mx-auto mt-4 aspect-[3/4] w-full overflow-hidden rounded-[22px] border border-[#CBD5E1]/30 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <img
                src={heroPrimaryPhoto}
                alt={effectiveHeadline}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081426]/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 text-xs text-[#DFCBB2]">
                <Waves className="h-3.5 w-3.5 text-[#7FB3C8]" />
                <span>{effectiveDateStr}</span>
              </div>
            </div>

            <blockquote className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-[#CBD5E1]">
              {effectivePoem}
            </blockquote>
          </section>

          {/* STORY: Visual Journey Along the Beach */}
          <section className="relative px-5 py-10">
            <div className="mb-8 text-center">
              <p className="text-[10px] font-semibold tracking-[0.28em] text-[#7FB3C8] uppercase">
                {isAr ? "رحلة على طول الساحل" : "Along the Shoreline"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
                {isAr ? "محطات الحكاية" : "Our Coastal Journey"}
              </h3>
            </div>

            <div className="relative space-y-8 before:absolute before:inset-y-4 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-gradient-to-b before:from-transparent before:via-[#7FB3C8]/45 before:to-transparent">
              {BEACH_JOURNEY.map((stop, idx) => (
                <article
                  key={stop.id}
                  className={`relative flex ${idx % 2 === 0 ? "justify-start" : "justify-end"}`}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(stop)}
                    className="group w-[88%] overflow-hidden rounded-[22px] border border-[#CBD5E1]/25 bg-[#0C1D36] text-start shadow-[0_18px_45px_rgba(0,0,0,0.5)] transition hover:border-[#7FB3C8]/70"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden">
                      <img
                        src={stop.src}
                        alt={isAr ? stop.titleAr : stop.titleEn}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#081426] via-transparent to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <span className="inline-block rounded-full border border-[#7FB3C8]/50 bg-[#081426]/75 px-2.5 py-0.5 text-[10px] font-medium text-[#7FB3C8] backdrop-blur-sm">
                          {isAr ? stop.tagAr : stop.tagEn}
                        </span>
                        <h4 className="mt-2 text-base font-bold text-[#F8FAFC]">
                          {isAr ? stop.titleAr : stop.titleEn}
                        </h4>
                        <p className="mt-0.5 text-xs text-[#CBD5E1]">
                          {isAr ? stop.descAr : stop.descEn}
                        </p>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* COUNTDOWN: Silver Nautical Compass */}
          <section className="px-5 py-10 text-center">
            <div className="rounded-[28px] border border-[#CBD5E1]/25 bg-[radial-gradient(circle_at_center,#102542_0%,#081426_78%)] px-4 py-9">
              <div className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-[#7FB3C8] uppercase">
                <Compass className="h-4 w-4" />
                <span>{isAr ? "بوصلة الموعد الفضية" : "Nautical Countdown Compass"}</span>
              </div>

              <div className="relative mx-auto flex h-64 w-64 items-center justify-center rounded-full border-2 border-[#CBD5E1]/55 bg-[#06101E] shadow-[0_0_50px_rgba(127,179,200,0.2)]">
                <div className="absolute inset-3 rounded-full border border-dashed border-[#7FB3C8]/40" />
                <span className="absolute top-1.5 text-[10px] font-bold tracking-widest text-[#DFCBB2]">N</span>
                <span className="absolute bottom-1.5 text-[10px] font-bold tracking-widest text-[#CBD5E1]">S</span>
                <span className="absolute right-2.5 text-[10px] font-bold tracking-widest text-[#CBD5E1]">E</span>
                <span className="absolute left-2.5 text-[10px] font-bold tracking-widest text-[#CBD5E1]">W</span>

                <div className="grid grid-cols-2 gap-x-7 gap-y-4">
                  {[
                    { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                    { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hours" },
                    { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                    { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                  ].map((item) => (
                    <div key={item.l} className="flex flex-col items-center">
                      <span className="font-sans text-3xl font-bold tabular-nums text-[#F8FAFC]">
                        {String(item.v).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] tracking-widest text-[#7FB3C8] uppercase">{item.l}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <AddToCalendar
                  title={`${effectiveHeadline} — ${isAr ? titleAr : titleEn}`}
                  description={effectivePoem}
                  location={`${effectiveVenue}, ${effectiveCity}`}
                  startDateTime={eventDate}
                  primaryColor="#7FB3C8"
                />
              </div>
            </div>
          </section>

          {/* EVENT DETAILS: Moonlit Shoreline Card */}
          <section className="px-5 py-6">
            <div className="rounded-[24px] border border-[#F8FAFC]/25 bg-[#F8FAFC]/95 p-6 text-[#081426] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="border-b border-[#DFCBB2] pb-3 text-center">
                <p className="text-[10px] font-bold tracking-[0.26em] text-[#4C7F96] uppercase">
                  {isAr ? "تفاصيل الأمسية الساحلية" : "Shoreline Schedule"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#081426]">
                  {isAr ? "موعد اللقاء على الشاطئ" : "Evening by the Sea"}
                </h3>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#DFCBB2] pb-2">
                  <dt className="inline-flex items-center gap-2 text-[#4C7F96]">
                    <Calendar className="h-4 w-4" />
                    <span>{isAr ? "التاريخ" : "Date"}</span>
                  </dt>
                  <dd className="font-bold">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#DFCBB2] pb-2">
                  <dt className="inline-flex items-center gap-2 text-[#4C7F96]">
                    <Clock className="h-4 w-4" />
                    <span>{isAr ? "الوقت" : "Time"}</span>
                  </dt>
                  <dd className="font-bold">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#DFCBB2] pb-2">
                  <dt className="inline-flex items-center gap-2 text-[#4C7F96]">
                    <Anchor className="h-4 w-4" />
                    <span>{isAr ? "المكان" : "Venue"}</span>
                  </dt>
                  <dd className="text-end font-bold">{effectiveVenue}</dd>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <dt className="inline-flex items-center gap-2 text-[#4C7F96]">
                    <Waves className="h-4 w-4" />
                    <span>{isAr ? "الإطلالة" : "Attire"}</span>
                  </dt>
                  <dd className="font-semibold text-[#334155]">
                    {isAr ? "كتان ساحلي · كحلي وفضي" : "Coastal Linen · Navy & Silver"}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* GALLERY: Varied Editorial Compositions */}
          <section className="px-5 py-10">
            <div className="mb-6 text-center">
              <p className="text-[10px] font-semibold tracking-[0.26em] text-[#7FB3C8] uppercase">
                {isAr ? "ألبوم الساحل" : "Coastal Editorial"}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                {isAr ? "تفاصيل القمر والموج" : "Sea-Glass & Lantern Moments"}
              </h3>
            </div>

            <div className="space-y-4">
              {/* Wide Feature */}
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "dinner",
                    src: COAST_ASSETS.dinnerSand,
                    tagAr: "العشاء الساحلي",
                    tagEn: "Beach Dining",
                    titleAr: "مأدبة الشموع على الرمل",
                    titleEn: "Candlelit Dinner on the Sand",
                    descAr: "كؤوس زجاج البحر والشموع على وقع الموج الهادئ.",
                    descEn: "Sea-glass goblets & candlelight beside gentle waves.",
                  })
                }
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[#CBD5E1]/30"
              >
                <img
                  src={COAST_ASSETS.dinnerSand}
                  alt={isAr ? "مأدبة العشاء على الشاطئ" : "Beach candlelit dinner"}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081426]/85 via-transparent to-transparent" />
                <p className="absolute inset-x-4 bottom-3 text-start text-sm font-bold text-[#F8FAFC]">
                  {isAr ? "مأدبة الشموع على الرمل" : "Candlelit Dinner on the Sand"}
                </p>
              </button>

              {/* Offset Pair */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      id: "rings",
                      src: COAST_ASSETS.ringsShell,
                      tagAr: "التفاصيل",
                      tagEn: "Details",
                      titleAr: "الخواتم داخل المحارة",
                      titleEn: "Rings in a Scallop Shell",
                      descAr: "مع عهود مكتوبة على ورق ساحلي وزجاج بحري أزرق.",
                      descEn: "Beside deckle-edged vows and sea-glass treasures.",
                    })
                  }
                  className="group relative aspect-[3/4] overflow-hidden rounded-[18px] border border-[#DFCBB2]/40"
                >
                  <img
                    src={COAST_ASSETS.ringsShell}
                    alt={isAr ? "الخواتم في المحارة" : "Rings in scallop shell"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081426]/80 via-transparent to-transparent" />
                  <p className="absolute inset-x-2 bottom-2 text-start text-[11px] font-semibold text-[#F8FAFC]">
                    {isAr ? "الخواتم والمحارة" : "Shell & Vows"}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      id: "ceremony",
                      src: COAST_ASSETS.ceremonyBeach,
                      tagAr: "المكان",
                      tagEn: "Ceremony",
                      titleAr: "ممر الفوانيس نحو القمر",
                      titleEn: "Lantern Walkway",
                      descAr: "مقاعد خشبية ومظلة شاطئية بيضاء مواجهة للموج.",
                      descEn: "Private beach canopy beneath the full moon.",
                    })
                  }
                  className="group relative mt-5 aspect-[3/4] overflow-hidden rounded-[18px] border border-[#7FB3C8]/40"
                >
                  <img
                    src={COAST_ASSETS.ceremonyBeach}
                    alt={isAr ? "مكان الحفل على الشاطئ" : "Beach ceremony canopy"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081426]/80 via-transparent to-transparent" />
                  <p className="absolute inset-x-2 bottom-2 text-start text-[11px] font-semibold text-[#F8FAFC]">
                    {isAr ? "منصة الشاطئ" : "Shoreline Altar"}
                  </p>
                </button>
              </div>
            </div>
          </section>

          {/* MAP: Route to Private Coastal Venue */}
          <section className="px-5 py-8">
            <div className="rounded-[24px] border border-[#7FB3C8]/35 bg-[#0C1D36] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] text-[#7FB3C8] uppercase">
                    {isAr ? "الطريق إلى الشاطئ الخاص" : "Coastal Venue Chart"}
                  </p>
                  <h3 className="text-lg font-bold text-[#F8FAFC]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#CBD5E1]">{effectiveCity}</p>
                </div>
                <MapPin className="h-5 w-5 text-[#7FB3C8]" />
              </div>

              <div className="overflow-hidden rounded-xl border border-[#CBD5E1]/25 bg-[#06101E] p-2">
                <svg viewBox="0 0 360 185" className="h-44 w-full" aria-label={isAr ? "خريطة الوصول للساحل الخاص" : "Private coastal route map"}>
                  {/* Ocean vs Sand Contour */}
                  <path d="M 0 0 L 360 0 L 360 95 Q 250 72 175 102 T 0 88 Z" fill="#0B223F" />
                  <path d="M 0 88 Q 100 112 175 102 T 360 95 L 360 185 L 0 185 Z" fill="#1F242D" />
                  <path d="M 0 88 Q 100 112 175 102 T 360 95" fill="none" stroke="#7FB3C8" strokeWidth="2" opacity="0.7" />

                  {/* Dashed Route */}
                  <path d="M 48 152 Q 130 142 180 115 T 308 68" fill="none" stroke="#DFCBB2" strokeWidth="2" strokeDasharray="6 4" />
                  <circle cx="48" cy="152" r="5" fill="#DFCBB2" />
                  <circle cx="180" cy="115" r="5.5" fill="#7FB3C8" />
                  <circle cx="308" cy="68" r="6.5" fill="#F8FAFC" />

                  <text x="50" y="172" textAnchor="middle" fill="#DFCBB2" fontSize="9">
                    {isAr ? "البوابة" : "Gate"}
                  </text>
                  <text x="180" y="135" textAnchor="middle" fill="#7FB3C8" fontSize="9">
                    {isAr ? "ممر الفوانيس" : "Lantern Path"}
                  </text>
                  <text x="302" y="52" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="bold">
                    {isAr ? "منصة البحر" : "Beach Pier"}
                  </text>
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#7FB3C8] px-4 py-2.5 text-xs font-bold text-[#040A14] transition hover:bg-[#F8FAFC]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{isAr ? "اتجاهات الخريطة" : "Get Directions"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CBD5E1]/35 px-4 py-2.5 text-xs text-[#F8FAFC]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#7FB3C8]" /> : <Copy className="h-3.5 w-3.5 text-[#7FB3C8]" />}
                  <span>{copiedAddress ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: Premium Coastal Postcard */}
          <section className="px-5 py-8">
            <div className="relative overflow-hidden rounded-[22px] border border-[#DFCBB2]/60 bg-[#F7F3EC] p-6 text-[#081426] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="flex items-start justify-between border-b border-dashed border-[#DFCBB2] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.22em] text-[#4C7F96] uppercase">
                    <Mail className="h-3.5 w-3.5" />
                    <span>{isAr ? "بطاقة بريد ساحلية" : "Coastal RSVP Postcard"}</span>
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#081426]">
                    {isAr ? "تأكيد الحضور" : "Send Your Reply"}
                  </h3>
                </div>
                <div className="flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-sm border-2 border-dashed border-[#4C7F96]/60 bg-[#E6F0F4] text-[9px] font-bold text-[#4C7F96]">
                  <Anchor className="h-4 w-4" />
                  <span>2027</span>
                </div>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكريم" : "Your Full Name"}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#081426] outline-none focus:border-[#4C7F96]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                        attendance === "ATTENDING"
                          ? "border-[#081426] bg-[#081426] text-[#F8FAFC]"
                          : "border-[#CBD5E1] bg-white text-[#081426]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "يسعدني الحضور" : "Attending"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                        attendance === "DECLINED"
                          ? "border-[#7FB3C8] bg-[#7FB3C8] text-[#040A14]"
                          : "border-[#CBD5E1] bg-white text-[#475569]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر بكل ود" : "Regrets"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#081426]">
                        <Users className="h-3.5 w-3.5 text-[#4C7F96]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#CBD5E1] text-sm">-</button>
                        <span className="font-sans text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#CBD5E1] text-sm">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "رسالة صغيرة على البطاقة البريدية (اختياري)" : "Write a postcard note (optional)"}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs text-[#081426] outline-none focus:border-[#4C7F96]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#081426] py-3 text-sm font-bold text-[#F8FAFC] transition hover:bg-[#163158]"
                  >
                    {isAr ? "إرسال البطاقة البريدية" : "Stamp & Send Postcard"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#7FB3C8]/50 bg-white p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#081426]" />
                  <p className="mt-3 text-xs font-bold tracking-[0.22em] text-[#4C7F96]">{cardCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#081426]">
                    {isAr ? `وصلت بطاقتك يا ${guestName}` : `Postcard Received, ${guestName}`}
                  </h4>
                  <p className="mt-1 text-xs text-[#475569]">
                    {attendance === "ATTENDING"
                      ? isAr ? `بانتظاركم على الساحل (${guestCount} ضيوف)` : `See you by the sea (${guestCount} guests)`
                      : isAr ? "شكراً لمشاركتنا مشاعرك الطيبة" : "Thank you for your warm wishes"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#4C7F96] underline underline-offset-4"
                  >
                    {isAr ? "تعديل الرد" : "Edit Reply"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL SECTION: Couple Beside the Sea with Soft Wave Fade */}
          <section className="relative mt-4 flex min-h-[540px] flex-col justify-end overflow-hidden bg-[#040A14]">
            <img
              src={COAST_ASSETS.coupleFinale}
              alt={isAr ? "العروسان على شاطئ البحر تحت ضوء القمر" : "Couple beside the moonlit sea"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#040A14] via-[#081426]/25 to-transparent" />

            <div className="pointer-events-none absolute top-0 left-0 w-full rotate-180">
              <WaveDivider fill="#081426" className="h-12 opacity-90" />
            </div>

            <div className="relative z-10 px-6 pb-10 text-center">
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, setCopiedLink)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#F8FAFC]/50 bg-[#081426]/70 px-5 py-2 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#7FB3C8]" /> : <Share2 className="h-3.5 w-3.5 text-[#7FB3C8]" />}
                <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Link Copied") : (isAr ? "مشاركة الدعوة" : "Share Invitation")}</span>
              </button>
              <h3 className="text-2xl font-bold text-[#F8FAFC] drop-shadow">{effectiveHeadline}</h3>
              <p className="mt-1 text-xs text-[#DFCBB2]">
                {isAr ? "تحت البدر وعلى همس الموج نلقاكم" : "Beneath the moonlit tide, we await you"}
              </p>
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#CBD5E1]/75 uppercase">
                INVAILIX · MOONLIT COAST WEDDING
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
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[22px] border border-[#7FB3C8]/50 bg-[#081426]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                className="max-h-[72vh] w-full object-cover"
              />
              <div className="p-4 text-center">
                <p className="text-[11px] font-semibold text-[#7FB3C8]">
                  {isAr ? lightboxItem.tagAr : lightboxItem.tagEn}
                </p>
                <h4 className="mt-0.5 text-base font-bold text-[#F8FAFC]">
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
