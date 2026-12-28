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
  Zap,
  Building2,
  ScanLine,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface NeonCityWeddingShowcaseProps {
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

interface CityScene {
  id: string;
  code: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const NEON_ASSETS = {
  archSkyline: "/images/templates/neon-city-wedding/neon-arch-skyline.webp",
  glassElevator: "/images/templates/neon-city-wedding/neon-glass-elevator.webp",
  streetWalk: "/images/templates/neon-city-wedding/neon-street-walk.webp",
  brideSkyline: "/images/templates/neon-city-wedding/neon-bride-skyline.webp",
  groomTerrace: "/images/templates/neon-city-wedding/neon-groom-terrace.webp",
  ringsChrome: "/images/templates/neon-city-wedding/neon-rings-chrome.webp",
  dinnerRooftop: "/images/templates/neon-city-wedding/neon-dinner-rooftop.webp",
  rooftopCouple: "/images/templates/neon-city-wedding/neon-rooftop-couple.webp",
} as const;

const CITY_SCENES: CityScene[] = [
  {
    id: "walk",
    code: "01",
    src: NEON_ASSETS.streetWalk,
    titleAr: "أضواء الشارع بعد المطر",
    titleEn: "Rain-Lit Avenue Walk",
    subAr: "انعكاس الأزرق الكهربائي والماجنتا على أسفلت المدينة الليلي.",
    subEn: "Electric blue and magenta neon glistening across midnight asphalt.",
  },
  {
    id: "bride",
    code: "02",
    src: NEON_ASSETS.brideSkyline,
    titleAr: "إطلالة فوق الزجاج",
    titleEn: "Glass Skyline Silhouette",
    subAr: "قصة فستان معمارية حادة في مواجهة أفق الأبراج المضيئة.",
    subEn: "Architectural white couture framed against glittering tower reflections.",
  },
  {
    id: "groom",
    code: "03",
    src: NEON_ASSETS.groomTerrace,
    titleAr: "تراس المدينة الليلي",
    titleEn: "Midnight Terrace",
    subAr: "أسود فحمي ولمسة أزرق كهربائي وسط لمعان الكروم والزجاج.",
    subEn: "Sharp charcoal tailoring energized with electric blue collar detailing.",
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

export function NeonCityWeddingShowcase({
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
  cityAr = "الرياض، مركز الملك عبدالله المالي",
  cityEn = "Riyadh, KAFD Skyline",
  eventDate,
  dateStrAr = "السبت، 16 أكتوبر 2027 م",
  dateStrEn = "October 16, 2027",
  timeStrAr = "9:00 مساءً",
  timeStrEn = "9:00 PM",
  accentColor = "#00D4FF",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_neon_city_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: NeonCityWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || NEON_ASSETS.glassElevator;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<{ src: string; title: string; code: string } | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("NCW-2027-016");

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
      const freqs = [130.81, 196.0, 246.94, 293.66];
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

  const handleEnterNight = () => {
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
    const num = ((guestName.trim().length * 41 + guestCount * 17 + 16) % 899) + 100;
    setPassCode(`NCW-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const activeScene = CITY_SCENES[activeSceneIdx] ?? CITY_SCENES[0]!;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/neon-city-wedding";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--nc-blue": accentColor || "#00D4FF",
    "--nc-magenta": "#FF2E93",
    "--nc-bg": "#07090F",
    "--nc-chrome": "#CBD5E1",
    "--nc-white": "#F8FAFC",
    fontFamily: fontFamilyCss || "var(--font-cairo), sans-serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[20px] border border-[#00D4FF]/40 bg-[#07090F] text-[#F8FAFC] shadow-[0_0_70px_rgba(0,212,255,0.16)]`}
    >
      <style>{`
        @keyframes ncScan {
          0%, 100% { transform: translateX(-100%); opacity: 0.25; }
          50% { transform: translateX(100%); opacity: 0.9; }
        }
        @keyframes ncGlowPulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.95; }
        }
        @media (prefers-reduced-motion: reduce) {
          .nc-scan, .nc-pulse { animation: none !important; }
        }
        .nc-scan { animation: ncScan 5s ease-in-out infinite; }
        .nc-pulse { animation: ncGlowPulse 4s ease-in-out infinite; }
      `}</style>

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#00D4FF]/45 bg-[#07090F]/75 text-[#00D4FF] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#00D4FF]/45 bg-[#07090F]/75 px-3 text-[11px] font-semibold text-[#F8FAFC] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#00D4FF]" />
              <span>{isAr ? "إعادة" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-md border border-[#FF2E93]/50 bg-[#07090F]/75 px-3 text-[11px] font-bold tracking-wider text-[#F8FAFC] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#07090F] px-6 py-16 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={NEON_ASSETS.archSkyline}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          ) : (
            <img
              src={NEON_ASSETS.archSkyline}
              alt={isAr ? "قوس النيون فوق أفق المدينة" : "Neon arch overlooking night skyline"}
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#07090F]/80 via-[#07090F]/30 to-[#07090F]/95" />
          <div className="nc-scan pointer-events-none absolute top-1/3 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#00D4FF] to-transparent" />

          <div className="relative z-10 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-sm border border-[#00D4FF]/55 bg-[#07090F]/70 px-3.5 py-1 text-[10px] font-bold tracking-[0.28em] text-[#00D4FF] uppercase backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5" />
              <span>{isAr ? "ليلة نيون مستقبلية" : "SKYLINE EDITION // 2027"}</span>
            </p>
            <h1 className="text-3xl font-black tracking-wider text-[#F8FAFC] uppercase drop-shadow-[0_0_24px_rgba(0,212,255,0.45)]">
              {isAr ? "مدينة النيون" : "NEON CITY WEDDING"}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleEnterNight}
              className="inline-flex items-center gap-2.5 rounded-sm border border-[#00D4FF] bg-[#07090F]/85 px-8 py-4 text-sm font-bold tracking-[0.18em] text-[#F8FAFC] uppercase shadow-[0_0_32px_rgba(0,212,255,0.45),inset_0_0_16px_rgba(255,46,147,0.28)] backdrop-blur-md transition hover:scale-105 hover:bg-[#00D4FF] hover:text-[#07090F]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isAr ? "ادخل إلى الليل" : "Enter the Night"}</span>
            </button>
            <p className="text-xs tracking-wider text-[#CBD5E1]">
              {isAr ? "اضغط لتشغيل عرض المدينة السينمائي" : "Tap to launch the skyline cinema intro"}
            </p>
          </div>

          <div className="relative z-10 space-y-1">
            <p className="text-xl font-bold text-[#F8FAFC]">{effectiveHeadline}</p>
            <p className="font-mono text-xs tracking-widest text-[#FF2E93]">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* 2. VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#07090F]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={NEON_ASSETS.archSkyline}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-transparent to-[#07090F]/35" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#00D4FF]/50 bg-[#07090F]/80 px-3.5 py-2 text-xs text-[#F8FAFC]"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#00D4FF]" /> : <Volume2 className="h-3.5 w-3.5 text-[#00D4FF]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#00D4FF] px-4 py-2 text-xs font-bold text-[#07090F]"
            >
              <Square className="h-3 w-3 fill-[#07090F]" />
              <span>{isAr ? "تجاوز" : "Skip Intro"}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. OPENED FUTURISTIC CAMPAIGN */}
      {stage === "opened" && (
        <main className="bg-[#07090F]">
          {/* HERO: Fashion Campaign */}
          <section className="relative px-5 pt-16 pb-10">
            <div className="flex items-center justify-between border-b border-[#00D4FF]/35 pb-2 font-mono text-[10px] tracking-[0.25em] text-[#CBD5E1] uppercase">
              <span>{isAr ? titleAr : titleEn}</span>
              <span className="text-[#FF2E93]">NO. 2027</span>
            </div>

            <h2 className="mt-4 text-4xl font-black tracking-tight text-[#F8FAFC]">
              {effectiveHeadline}
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">{effectiveHosts}</p>

            <div className="relative mt-5 overflow-hidden rounded-sm border-x-2 border-[#00D4FF]/70 bg-[#0D111C] p-1.5 shadow-[0_0_45px_rgba(0,212,255,0.2)]">
              <div className="relative aspect-[3/4] overflow-hidden">
                <img
                  src={heroPrimaryPhoto}
                  alt={effectiveHeadline}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090F]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between font-mono text-[10px] text-[#00D4FF]">
                  <span>{effectiveDateStr}</span>
                  <span className="text-[#FF2E93]">{effectiveTimeStr}</span>
                </div>
              </div>
            </div>

            <blockquote className="mt-5 border-s-2 border-[#FF2E93] ps-3 text-sm leading-relaxed text-[#CBD5E1]">
              {effectivePoem}
            </blockquote>
          </section>

          {/* STORY: Cinematic City Scenes with Horizontal Light Transitions */}
          <section className="px-5 py-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-wide text-[#F8FAFC]">
                {isAr ? "مشاهد المدينة" : "City Scenes"}
              </h3>
              <div className="flex gap-1.5">
                {CITY_SCENES.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setActiveSceneIdx(idx)}
                    className={`rounded-sm border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                      idx === activeSceneIdx
                        ? "border-[#00D4FF] bg-[#00D4FF] text-[#07090F]"
                        : "border-[#CBD5E1]/30 text-[#CBD5E1]"
                    }`}
                  >
                    {sc.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-0.5 w-full bg-gradient-to-r from-[#00D4FF] via-[#FF2E93] to-transparent" />

            <button
              type="button"
              onClick={() =>
                setLightboxItem({
                  src: activeScene.src,
                  title: isAr ? activeScene.titleAr : activeScene.titleEn,
                  code: `SCENE ${activeScene.code}`,
                })
              }
              className="group relative mt-4 block aspect-[3/4] w-full overflow-hidden rounded-sm border border-[#CBD5E1]/30"
            >
              <img
                src={activeScene.src}
                alt={isAr ? activeScene.titleAr : activeScene.titleEn}
                loading="lazy"
                className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-start">
                <span className="font-mono text-[10px] font-bold text-[#00D4FF]">
                  SCENE {activeScene.code}
                </span>
                <h4 className="mt-1 text-lg font-bold text-[#F8FAFC]">
                  {isAr ? activeScene.titleAr : activeScene.titleEn}
                </h4>
                <p className="mt-0.5 text-xs text-[#CBD5E1]">
                  {isAr ? activeScene.subAr : activeScene.subEn}
                </p>
              </div>
            </button>
          </section>

          {/* COUNTDOWN: Digital City Display */}
          <section className="px-5 py-8">
            <div className="rounded-sm border border-[#00D4FF]/45 bg-[#0C101B] p-5 text-center shadow-[inset_0_0_30px_rgba(0,212,255,0.08)]">
              <div className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] text-[#00D4FF] uppercase">
                <ScanLine className="h-3.5 w-3.5" />
                <span>{isAr ? "شاشة العد التنازلي" : "LIVE COUNTDOWN BOARD"}</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { v: mounted ? timeLeft.days : 0, l: "DAYS" },
                  { v: mounted ? timeLeft.hours : 0, l: "HRS" },
                  { v: mounted ? timeLeft.minutes : 0, l: "MIN" },
                  { v: mounted ? timeLeft.seconds : 0, l: "SEC" },
                ].map((unit) => (
                  <div
                    key={unit.l}
                    className="rounded-sm border border-[#CBD5E1]/20 bg-[#07090F] py-3"
                  >
                    <span className="block font-mono text-2xl font-bold tabular-nums text-[#00D4FF]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block font-mono text-[9px] tracking-widest text-[#FF2E93]">
                      {unit.l}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <AddToCalendar
                  title={`${effectiveHeadline} — ${isAr ? titleAr : titleEn}`}
                  description={effectivePoem}
                  location={`${effectiveVenue}, ${effectiveCity}`}
                  startDateTime={eventDate}
                  primaryColor="#00D4FF"
                />
              </div>
            </div>
          </section>

          {/* EVENT DETAILS: Futuristic City Card */}
          <section className="px-5 py-6">
            <div className="relative rounded-sm border border-[#FF2E93]/45 bg-[#0D111C] p-5">
              <div className="mb-3 flex items-center gap-2 text-[#FF2E93]">
                <Building2 className="h-4 w-4" />
                <span className="font-mono text-[10px] font-bold tracking-[0.26em] uppercase">
                  {isAr ? "تفاصيل الحدث" : "EVENT DISPATCH"}
                </span>
              </div>
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-[#CBD5E1]/15 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#CBD5E1]">
                    <Calendar className="h-3.5 w-3.5 text-[#00D4FF]" />
                    <span>{isAr ? "التاريخ" : "Date"}</span>
                  </dt>
                  <dd className="font-semibold text-[#F8FAFC]">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-[#CBD5E1]/15 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#CBD5E1]">
                    <Clock className="h-3.5 w-3.5 text-[#00D4FF]" />
                    <span>{isAr ? "الوقت" : "Time"}</span>
                  </dt>
                  <dd className="font-semibold text-[#F8FAFC]">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-[#CBD5E1]">
                    <MapPin className="h-3.5 w-3.5 text-[#FF2E93]" />
                    <span>{isAr ? "البرج / القاعة" : "Rooftop"}</span>
                  </dt>
                  <dd className="text-end font-semibold text-[#F8FAFC]">{effectiveVenue}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* GALLERY: Varied Editorial Compositions */}
          <section className="px-5 py-8">
            <h3 className="mb-4 text-lg font-bold text-[#F8FAFC]">
              {isAr ? "معرض الأفق الليلي" : "Editorial Matrix"}
            </h3>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    src: NEON_ASSETS.dinnerRooftop,
                    title: isAr ? "مأدبة السطح" : "Rooftop Banquet",
                    code: "GAL-01",
                  })
                }
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-sm border border-[#00D4FF]/35"
              >
                <img
                  src={NEON_ASSETS.dinnerRooftop}
                  alt={isAr ? "مائدة العشاء فوق السطح" : "Futuristic rooftop dinner table"}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 start-3 bg-[#07090F]/80 px-2.5 py-0.5 font-mono text-[10px] text-[#00D4FF]">
                  {isAr ? "مأدبة السطح" : "SKYLINE DINING"}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: NEON_ASSETS.ringsChrome,
                      title: isAr ? "خواتم الكروم والنيون" : "Chrome Rings",
                      code: "GAL-02",
                    })
                  }
                  className="group relative aspect-square overflow-hidden rounded-sm border border-[#FF2E93]/40"
                >
                  <img
                    src={NEON_ASSETS.ringsChrome}
                    alt={isAr ? "خواتم الكروم" : "Faceted chrome wedding rings"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: NEON_ASSETS.archSkyline,
                      title: isAr ? "قوس النيون" : "Neon Arch",
                      code: "GAL-03",
                    })
                  }
                  className="group relative aspect-square overflow-hidden rounded-sm border border-[#00D4FF]/40"
                >
                  <img
                    src={NEON_ASSETS.archSkyline}
                    alt={isAr ? "قوس النيون الهندسي" : "Geometric neon rooftop arch"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </button>
              </div>
            </div>
          </section>

          {/* MAP: Neon Route Through the City */}
          <section className="px-5 py-8">
            <div className="rounded-sm border border-[#00D4FF]/40 bg-[#0C101B] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-[#00D4FF] uppercase">
                    {isAr ? "المسار المضيء" : "CITY ROUTE GRID"}
                  </p>
                  <h3 className="text-base font-bold text-[#F8FAFC]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#CBD5E1]">{effectiveCity}</p>
                </div>
                <MapPin className="h-5 w-5 text-[#FF2E93]" />
              </div>

              <div className="overflow-hidden rounded-sm border border-[#CBD5E1]/20 bg-[#07090F] p-2">
                <svg viewBox="0 0 360 175" className="h-40 w-full" aria-label={isAr ? "خريطة مسار المدينة" : "Neon city route map"}>
                  <defs>
                    <pattern id="ncGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#00D4FF" strokeWidth="0.4" opacity="0.2" />
                    </pattern>
                    <linearGradient id="ncRoute" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#00D4FF" />
                      <stop offset="100%" stopColor="#FF2E93" />
                    </linearGradient>
                  </defs>
                  <rect width="360" height="175" fill="url(#ncGrid)" />
                  <path d="M 38 140 L 120 140 L 120 82 L 245 82 L 245 48 L 316 48" fill="none" stroke="url(#ncRoute)" strokeWidth="3" />
                  <circle cx="38" cy="140" r="5" fill="#00D4FF" />
                  <circle cx="182" cy="82" r="5" fill="#CBD5E1" />
                  <circle cx="316" cy="48" r="6" fill="#FF2E93" />
                  <text x="42" y="160" fontSize="9" fill="#00D4FF">{isAr ? "المدخل" : "LOBBY"}</text>
                  <text x="182" y="68" textAnchor="middle" fontSize="9" fill="#CBD5E1">{isAr ? "المصعد الزجاجي" : "SKY LIFT"}</text>
                  <text x="310" y="34" textAnchor="middle" fontSize="9" fill="#FF2E93" fontWeight="bold">{isAr ? "السطح" : "ROOFTOP"}</text>
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#00D4FF] px-4 py-2.5 text-xs font-bold text-[#07090F]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{isAr ? "فتح في الخرائط" : "Open Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#CBD5E1]/35 px-4 py-2.5 text-xs text-[#F8FAFC]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#00D4FF]" /> : <Copy className="h-3.5 w-3.5 text-[#00D4FF]" />}
                  <span>{copiedAddress ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: Glowing Digital Invitation Pass */}
          <section className="px-5 py-8">
            <div className="rounded-sm border border-[#FF2E93]/60 bg-[#0D111C] p-6 shadow-[0_0_35px_rgba(255,46,147,0.16)]">
              <div className="border-b border-[#CBD5E1]/20 pb-3.5">
                <span className="font-mono text-[10px] font-bold tracking-[0.26em] text-[#FF2E93] uppercase">
                  {isAr ? "بطاقة الدخول الرقمية" : "DIGITAL ACCESS PASS"}
                </span>
                <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                  {isAr ? "تأكيد الحضور RSVP" : "Confirm Attendance"}
                </h3>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                    className="w-full rounded-sm border border-[#CBD5E1]/30 bg-[#07090F] px-3.5 py-2.5 text-sm text-[#F8FAFC] outline-none focus:border-[#00D4FF]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-sm border py-2.5 text-xs font-bold ${
                        attendance === "ATTENDING"
                          ? "border-[#00D4FF] bg-[#00D4FF] text-[#07090F]"
                          : "border-[#CBD5E1]/25 text-[#F8FAFC]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "حاضر" : "Attending"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-sm border py-2.5 text-xs font-bold ${
                        attendance === "DECLINED"
                          ? "border-[#FF2E93] bg-[#FF2E93] text-[#07090F]"
                          : "border-[#CBD5E1]/25 text-[#CBD5E1]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر" : "Regrets"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-sm border border-[#CBD5E1]/20 bg-[#07090F] px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1]">
                        <Users className="h-3.5 w-3.5 text-[#00D4FF]" />
                        {isAr ? "عدد الأشخاص" : "Party Size"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 border border-[#CBD5E1]/30">-</button>
                        <span className="font-mono text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 border border-[#CBD5E1]/30">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "رسالة سريعة (اختياري)" : "Message (optional)"}
                    className="w-full rounded-sm border border-[#CBD5E1]/30 bg-[#07090F] px-3.5 py-2 text-xs text-[#F8FAFC] outline-none focus:border-[#00D4FF]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-sm bg-gradient-to-r from-[#00D4FF] to-[#FF2E93] py-3 text-sm font-bold text-[#07090F] uppercase tracking-wider"
                  >
                    {isAr ? "إصدار البطاقة الرقمية" : "Activate Access Pass"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-sm border border-[#00D4FF]/50 bg-[#07090F] p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#00D4FF]" />
                  <p className="mt-2.5 font-mono text-xs font-bold tracking-[0.22em] text-[#FF2E93]">{passCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#F8FAFC]">
                    {isAr ? `تم تفعيل بطاقتك يا ${guestName}` : `Pass Active for ${guestName}`}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#00D4FF] underline underline-offset-4"
                  >
                    {isAr ? "تعديل" : "Edit Pass"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL SECTION: Rooftop Couple & Slow Neon Fade */}
          <section className="relative mt-4 flex min-h-[520px] flex-col justify-end overflow-hidden bg-[#07090F]">
            <img
              src={NEON_ASSETS.rooftopCouple}
              alt={isAr ? "العروسان فوق سطح المدينة ليلاً" : "Couple on the neon rooftop skyline"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="nc-pulse pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(0,212,255,0.28),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(255,46,147,0.28),transparent_55%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/25 to-transparent" />

            <div className="relative z-10 px-6 pb-10 text-center">
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, setCopiedLink)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-sm border border-[#00D4FF]/60 bg-[#07090F]/80 px-5 py-2 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#00D4FF]" /> : <Share2 className="h-3.5 w-3.5 text-[#00D4FF]" />}
                <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share Invite")}</span>
              </button>
              <h3 className="text-2xl font-black text-[#F8FAFC]">{effectiveHeadline}</h3>
              <p className="mt-1 font-mono text-xs text-[#00D4FF]">
                {isAr ? "فوق أضواء المدينة نلتقي" : "SEE YOU ABOVE THE SKYLINE"}
              </p>
              <p className="mt-3 font-mono text-[10px] tracking-[0.26em] text-[#CBD5E1]/75 uppercase">
                INVAILIX // NEON CITY WEDDING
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
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-sm border border-[#00D4FF]/60 bg-[#07090F]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-sm bg-black/80 text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
              <img src={lightboxItem.src} alt={lightboxItem.title} className="max-h-[72vh] w-full object-cover" />
              <div className="p-4 text-center">
                <p className="font-mono text-[10px] text-[#00D4FF]">{lightboxItem.code}</p>
                <h4 className="mt-0.5 text-base font-bold text-[#F8FAFC]">{lightboxItem.title}</h4>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
