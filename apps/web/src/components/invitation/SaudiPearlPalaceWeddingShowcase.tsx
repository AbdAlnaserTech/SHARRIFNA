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
  Gem,
  Sparkles,
  Crown,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface SaudiPearlPalaceWeddingShowcaseProps {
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

interface PearlPhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
}

const SPP_ASSETS = {
  ballroomHall: "/images/templates/saudi-pearl-palace-wedding/spp-ballroom-hall.webp",
  bridePearl: "/images/templates/saudi-pearl-palace-wedding/spp-bride-pearl.webp",
  groomColumn: "/images/templates/saudi-pearl-palace-wedding/spp-groom-column.webp",
  coupleFloralArch: "/images/templates/saudi-pearl-palace-wedding/spp-couple-floral-arch.webp",
  ringsMotherPearl: "/images/templates/saudi-pearl-palace-wedding/spp-rings-mother-pearl.webp",
  banquetCrystal: "/images/templates/saudi-pearl-palace-wedding/spp-banquet-crystal.webp",
  coupleCorridor: "/images/templates/saudi-pearl-palace-wedding/spp-couple-corridor.webp",
  ballroomFinale: "/images/templates/saudi-pearl-palace-wedding/spp-ballroom-finale.webp",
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

export function SaudiPearlPalaceWeddingShowcase({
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
  dateStrAr = "الجمعة، 26 نوفمبر 2027 م",
  dateStrEn = "November 26, 2027",
  timeStrAr = "8:30 مساءً",
  timeStrEn = "8:30 PM",
  accentColor = "#C8AE74",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_saudi_pearl_palace_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: SaudiPearlPalaceWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || SPP_ASSETS.ballroomHall;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<PearlPhoto | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [cardCode, setCardCode] = useState("SPP-2027-026");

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
      gain.gain.value = 0.02;
      gain.connect(ctx.destination);
      const freqs = [261.63, 329.63, 392, 493.88];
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

  const handleOpenPearl = () => {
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
    const num = ((guestName.trim().length * 29 + guestCount * 17 + 26) % 899) + 100;
    setCardCode(`SPP-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/saudi-pearl-palace-wedding";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--spp-gold": accentColor || "#C8AE74",
    "--spp-emerald": "#0F3D31",
    "--spp-pearl": "#FCFAF6",
    "--spp-ivory": "#F4EFE6",
    "--spp-beige": "#E4D9C7",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[28px] border border-[#C8AE74]/50 bg-[#FCFAF6] text-[#0F3D31] shadow-[0_30px_85px_rgba(15,61,49,0.2)]`}
    >
      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0F3D31]/20 bg-[#FCFAF6]/85 text-[#0F3D31] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#0F3D31]/20 bg-[#FCFAF6]/85 px-3 text-[11px] font-semibold text-[#0F3D31] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#C8AE74]" />
              <span>{isAr ? "إعادة" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#0F3D31]/20 bg-[#FCFAF6]/85 px-3 text-[11px] font-bold tracking-wider text-[#0F3D31] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN: Pearl Entrance Reveal */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#F4EFE6] px-6 py-16 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={SPP_ASSETS.ballroomHall}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          ) : (
            <img
              src={SPP_ASSETS.ballroomHall}
              alt={isAr ? "قاعة قصر اللؤلؤ الملكية" : "Saudi pearl palace ballroom"}
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D31]/55 via-[#FCFAF6]/20 to-[#0F3D31]/75" />

          <div className="relative z-10 mt-6 space-y-2 text-[#FCFAF6]">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#FCFAF6]/55 bg-[#0F3D31]/55 px-4 py-1 text-[10px] font-semibold tracking-[0.26em] uppercase backdrop-blur-sm">
              <Crown className="h-3.5 w-3.5 text-[#E8D4A2]" />
              <span>{isAr ? "قصر اللؤلؤ السعودي" : "Royal Pearl Palace"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide drop-shadow">
              {isAr ? "قصر اللؤلؤ الملكي" : "Saudi Pearl Palace"}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleOpenPearl}
              className="group relative flex h-36 w-36 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-[#C8AE74] bg-[radial-gradient(circle_at_30%_30%,#FFFFFF_0%,#F6F1E6_55%,#DECFA9_100%)] text-[#0F3D31] shadow-[0_18px_50px_rgba(15,61,49,0.35)] transition hover:scale-105"
            >
              <Play className="h-6 w-6 fill-[#0F3D31]" />
              <span className="text-xs font-bold leading-tight">
                {isAr ? "افتح الدعوة" : "Open the\nInvitation"}
              </span>
            </button>
            <p className="rounded-full bg-[#0F3D31]/65 px-4 py-1 text-xs text-[#FCFAF6] backdrop-blur-sm">
              {isAr ? "بريق اللؤلؤ والكريستال يرحب بكم" : "Enter through the pearl palace doors"}
            </p>
          </div>

          <div className="relative z-10 space-y-1 text-[#FCFAF6]">
            <p className="text-xl font-bold">{effectiveHeadline}</p>
            <p className="text-xs tracking-widest text-[#E8D4A2]">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* 2. VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#0F3D31]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={SPP_ASSETS.ballroomHall}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D31]/80 via-transparent to-[#0F3D31]/25" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FCFAF6]/45 bg-[#0F3D31]/75 px-3.5 py-2 text-xs text-[#FCFAF6]"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#E8D4A2]" /> : <Volume2 className="h-3.5 w-3.5 text-[#E8D4A2]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FCFAF6] px-4 py-2 text-xs font-bold text-[#0F3D31]"
            >
              <Square className="h-3 w-3 fill-[#0F3D31]" />
              <span>{isAr ? "دخول القاعة" : "Enter Palace"}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. OPENED ROYAL PEARL PALACE */}
      {stage === "opened" && (
        <main className="bg-[#FCFAF6]">
          {/* HERO */}
          <section className="px-5 pt-16 pb-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#C8AE74] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <h2 className="mt-2 text-4xl font-bold text-[#0F3D31]">{effectiveHeadline}</h2>
            <p className="mt-1 text-xs text-[#5B6E68]">{effectiveHosts}</p>

            <div className="relative mx-auto mt-6 rounded-[24px] border-2 border-[#C8AE74]/60 bg-white p-2.5 shadow-[0_20px_50px_rgba(15,61,49,0.12)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[18px]">
                <img src={heroPrimaryPhoto} alt={effectiveVenue} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between px-3 pt-3 pb-1 text-[11px] font-semibold text-[#0F3D31]">
                <span>{effectiveDateStr}</span>
                <span className="text-[#C8AE74]">{effectiveVenue}</span>
              </div>
            </div>

            <blockquote className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-[#3E524B]">
              {effectivePoem}
            </blockquote>
          </section>

          {/* STORY CHAPTERS: 4 Distinct Compositions */}
          <section className="space-y-8 bg-[#F4EFE6] px-5 py-10">
            <div className="text-center">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.28em] text-[#0F3D31] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#C8AE74]" />
                <span>{isAr ? "فصول الليلة الملكية" : "Royal Chapters"}</span>
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#0F3D31]">
                {isAr ? "قصة اللؤلؤ والكريستال" : "A Story in Pearl & Crystal"}
              </h3>
            </div>

            {/* Chapter 1: The Beginning */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[18px] border border-[#C8AE74]/40 bg-white p-3">
              <button type="button" onClick={() => setLightboxItem({ id: "beg", src: SPP_ASSETS.bridePearl, titleAr: "البداية · إشراقة اللؤلؤ", titleEn: "The Beginning · Pearl Glow" })} className="col-span-3 aspect-[3/4] overflow-hidden rounded-[12px]">
                <img src={SPP_ASSETS.bridePearl} alt="Beginning" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
              <div className="col-span-2 space-y-1 text-start">
                <span className="text-[10px] font-bold tracking-widest text-[#C8AE74] uppercase">{isAr ? "البداية" : "The Beginning"}</span>
                <h4 className="text-base font-bold text-[#0F3D31]">{isAr ? "بريق الصدف" : "Mother-of-Pearl"}</h4>
                <p className="text-[11px] text-[#5B6E68]">{isAr ? "تطريز لؤلؤي ناعم في أروقة القصر." : "Pearl couture bathed in palace sunlight."}</p>
              </div>
            </article>

            {/* Chapter 2: The Ceremony */}
            <article className="overflow-hidden rounded-[22px] border-2 border-[#C8AE74]/55 bg-white p-2">
              <button type="button" onClick={() => setLightboxItem({ id: "cer", src: SPP_ASSETS.coupleFloralArch, titleAr: "المراسم · قوس الزهور واللؤلؤ", titleEn: "The Ceremony · Pearl Floral Arch" })} className="relative block aspect-[3/4] w-full overflow-hidden rounded-[16px]">
                <img src={SPP_ASSETS.coupleFloralArch} alt="Ceremony" loading="lazy" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D31]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-start text-[#FCFAF6]">
                  <span className="text-[10px] font-bold text-[#E8D4A2] uppercase">{isAr ? "المراسم" : "The Ceremony"}</span>
                  <h4 className="text-lg font-bold">{isAr ? "تحت قوس الورد واللؤلؤ" : "Beneath the Floral Arch"}</h4>
                </div>
              </button>
            </article>

            {/* Chapter 3: The Gathering */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[18px] border border-[#0F3D31]/20 bg-white p-3">
              <div className="col-span-2 space-y-1 text-start">
                <span className="text-[10px] font-bold tracking-widest text-[#0F3D31] uppercase">{isAr ? "اللقاء" : "The Gathering"}</span>
                <h4 className="text-base font-bold text-[#0F3D31]">{isAr ? "وقفة الأعمدة" : "Marble Columns"}</h4>
                <p className="text-[11px] text-[#5B6E68]">{isAr ? "بشت ملكي مذهب وسط الرخام العاجي." : "Black-and-gold bisht beside carved marble."}</p>
              </div>
              <button type="button" onClick={() => setLightboxItem({ id: "gat", src: SPP_ASSETS.groomColumn, titleAr: "اللقاء · أعمدة الرخام", titleEn: "The Gathering · Marble Hall" })} className="col-span-3 aspect-[3/4] overflow-hidden rounded-[12px]">
                <img src={SPP_ASSETS.groomColumn} alt="Gathering" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
            </article>

            {/* Chapter 4: The Celebration */}
            <article className="overflow-hidden rounded-[18px] border border-[#C8AE74]/45 bg-white p-2">
              <button type="button" onClick={() => setLightboxItem({ id: "cel", src: SPP_ASSETS.banquetCrystal, titleAr: "الاحتفال · مأدبة الكريستال", titleEn: "The Celebration · Crystal Banquet" })} className="relative block aspect-[16/11] w-full overflow-hidden rounded-[12px]">
                <img src={SPP_ASSETS.banquetCrystal} alt="Celebration" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D31]/80 via-transparent to-transparent" />
                <p className="absolute inset-x-4 bottom-3 text-start text-sm font-bold text-[#FCFAF6]">
                  {isAr ? "الاحتفال · مائدة الكريستال" : "The Celebration · Pearl Banquet"}
                </p>
              </button>
            </article>
          </section>

          {/* COUNTDOWN: Luxury Pearl & Gold Clock */}
          <section className="px-5 py-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#C8AE74] uppercase">
              {isAr ? "ساعة اللؤلؤ والذهب" : "Pearl & Gold Clock"}
            </p>
            <div className="relative mx-auto mt-5 flex h-64 w-64 items-center justify-center rounded-full border-[5px] border-[#C8AE74] bg-[radial-gradient(circle_at_30%_30%,#FFFFFF_0%,#F6F2EA_65%,#E4DAC6_100%)] shadow-[0_18px_45px_rgba(15,61,49,0.16)]">
              <div className="absolute inset-3 rounded-full border border-dashed border-[#0F3D31]/30" />
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hrs" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                ].map((unit) => (
                  <div key={unit.l}>
                    <span className="block font-sans text-3xl font-bold tabular-nums text-[#0F3D31]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] font-semibold tracking-widest text-[#C8AE74] uppercase">{unit.l}</span>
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
                primaryColor="#0F3D31"
              />
            </div>
          </section>

          {/* EVENT DETAILS: Formal Palace Program Card */}
          <section className="px-5 py-6">
            <div className="rounded-[20px] border border-[#0F3D31]/20 bg-[#0F3D31] p-6 text-[#FCFAF6] shadow-[0_16px_45px_rgba(15,61,49,0.28)]">
              <div className="border-b border-[#C8AE74]/40 pb-3 text-center">
                <p className="text-[10px] font-bold tracking-[0.26em] text-[#E8D4A2] uppercase">
                  {isAr ? "برنامج القصر الملكي" : "Royal Palace Program"}
                </p>
                <h3 className="mt-1 text-xl font-bold">{effectiveVenue}</h3>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#FCFAF6]/20 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#E8D4A2]"><Calendar className="h-4 w-4" /><span>{isAr ? "التاريخ" : "Date"}</span></dt>
                  <dd className="font-bold">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#FCFAF6]/20 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#E8D4A2]"><Clock className="h-4 w-4" /><span>{isAr ? "الاستقبال" : "Time"}</span></dt>
                  <dd className="font-bold">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-[#E8D4A2]"><Gem className="h-4 w-4" /><span>{isAr ? "الإطلالة" : "Attire"}</span></dt>
                  <dd className="font-semibold">{isAr ? "رسمي · لؤلؤي وزمردي" : "Formal · Pearl & Emerald"}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* GALLERY: Pearl Frames & Crystal Highlights */}
          <section className="px-5 py-8">
            <h3 className="mb-4 text-center text-xl font-bold text-[#0F3D31]">
              {isAr ? "إطارات اللؤلؤ والكريستال" : "Pearl & Crystal Gallery"}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "corridor", src: SPP_ASSETS.coupleCorridor, labelAr: "رواق القصر", labelEn: "Palace Corridor" },
                { id: "rings", src: SPP_ASSETS.ringsMotherPearl, labelAr: "الخواتم والصدف", labelEn: "Mother-of-Pearl" },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setLightboxItem({ id: g.id, src: g.src, titleAr: g.labelAr, titleEn: g.labelEn })}
                  className="group overflow-hidden rounded-[18px] border-2 border-[#C8AE74]/50 bg-white p-1.5 shadow-sm"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-[12px]">
                    <img src={g.src} alt={isAr ? g.labelAr : g.labelEn} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="pt-2 pb-1 text-center text-[11px] font-bold text-[#0F3D31]">
                    {isAr ? g.labelAr : g.labelEn}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* MAP */}
          <section className="px-5 py-6">
            <div className="rounded-[20px] border border-[#C8AE74]/45 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.22em] text-[#C8AE74] uppercase">{isAr ? "الطريق إلى القصر" : "Route to the Palace"}</p>
                  <h3 className="text-base font-bold text-[#0F3D31]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#5B6E68]">{effectiveCity}</p>
                </div>
                <MapPin className="h-5 w-5 text-[#0F3D31]" />
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E4D9C7] bg-[#F4EFE6] p-2">
                <svg viewBox="0 0 360 165" className="h-36 w-full" aria-label={isAr ? "خريطة الوصول لقصر اللؤلؤ" : "Pearl palace route map"}>
                  <path d="M 38 135 Q 112 125 180 86 T 316 48" fill="none" stroke="#0F3D31" strokeWidth="2.4" strokeDasharray="6 4" />
                  <circle cx="38" cy="135" r="5" fill="#C8AE74" />
                  <circle cx="180" cy="86" r="6" fill="#0F3D31" />
                  <circle cx="316" cy="48" r="6.5" fill="#C8AE74" />
                  <text x="44" y="155" fontSize="9" fill="#0F3D31">{isAr ? "البوابة" : "Gate"}</text>
                  <text x="180" y="70" textAnchor="middle" fontSize="9" fill="#0F3D31" fontWeight="bold">{isAr ? "البهو" : "Foyer"}</text>
                  <text x="308" y="34" textAnchor="middle" fontSize="9" fill="#0F3D31" fontWeight="bold">{isAr ? "القاعة" : "Ballroom"}</text>
                </svg>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F3D31] px-4 py-2.5 text-xs font-bold text-[#FCFAF6]">
                  <Navigation className="h-3.5 w-3.5 text-[#E8D4A2]" /><span>{isAr ? "فتح الخرائط" : "Open Directions"}</span>
                </a>
                <button type="button" onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)} className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D31]/25 px-4 py-2.5 text-xs font-semibold text-[#0F3D31]">
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#C8AE74]" /> : <Copy className="h-3.5 w-3.5 text-[#C8AE74]" />}<span>{copiedAddress ? (isAr ? "تم" : "Copied") : (isAr ? "نسخ" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: Mother-of-Pearl Royal Card */}
          <section className="px-5 py-8">
            <div className="rounded-[22px] border-2 border-[#C8AE74]/60 bg-[linear-gradient(135deg,#FFFFFF_0%,#F6F2EA_48%,#EAF0EE_100%)] p-6 shadow-md">
              <div className="border-b border-[#C8AE74]/35 pb-3.5 text-center">
                <span className="text-[10px] font-bold tracking-[0.26em] text-[#C8AE74] uppercase">
                  {isAr ? "بطاقة عرق اللؤلؤ الملكية" : "Mother-of-Pearl RSVP"}
                </span>
                <h3 className="mt-1 text-xl font-bold text-[#0F3D31]">
                  {isAr ? "تأكيد الحضور RSVP" : "Royal Attendance"}
                </h3>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                  <input required type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={isAr ? "الاسم الكريم" : "Full Name"} className="w-full rounded-xl border border-[#C8AE74]/45 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D31]" />
                  <div className="grid grid-cols-2 gap-2.5">
                    <button type="button" onClick={() => setAttendance("ATTENDING")} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${attendance === "ATTENDING" ? "border-[#0F3D31] bg-[#0F3D31] text-[#FCFAF6]" : "border-[#C8AE74]/40 bg-white text-[#0F3D31]"}`}>
                      <CheckCircle2 className="h-3.5 w-3.5" /><span>{isAr ? "يشرفني الحضور" : "Attending"}</span>
                    </button>
                    <button type="button" onClick={() => setAttendance("DECLINED")} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${attendance === "DECLINED" ? "border-[#C8AE74] bg-[#C8AE74] text-[#0F3D31]" : "border-[#C8AE74]/40 bg-white text-[#5B6E68]"}`}>
                      <Heart className="h-3.5 w-3.5" /><span>{isAr ? "أعتذر بكل ود" : "Regrets"}</span>
                    </button>
                  </div>
                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#C8AE74]/40 bg-white px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold"><Users className="h-3.5 w-3.5 text-[#0F3D31]" />{isAr ? "عدد الضيوف" : "Guests"}</span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#C8AE74]/50">-</button>
                        <span className="font-sans text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#C8AE74]/50">+</button>
                      </div>
                    </div>
                  )}
                  <textarea rows={2} value={guestNote} onChange={(e) => setGuestNote(e.target.value)} placeholder={isAr ? "كلمة تهنئة (اختياري)" : "Message (optional)"} className="w-full rounded-xl border border-[#C8AE74]/40 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#0F3D31]" />
                  <button type="submit" className="w-full rounded-full bg-[#0F3D31] py-3 text-sm font-bold text-[#FCFAF6]">{isAr ? "تأكيد وإصدار البطاقة" : "Confirm Royal RSVP"}</button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#C8AE74]/50 bg-white p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#0F3D31]" />
                  <p className="mt-2.5 text-xs font-bold tracking-[0.22em] text-[#C8AE74]">{cardCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#0F3D31]">{isAr ? `تشرفنا يا ${guestName}` : `Confirmed for ${guestName}`}</h4>
                  <button type="button" onClick={() => setRsvpSubmitted(false)} className="mt-3 text-xs font-semibold text-[#C8AE74] underline underline-offset-4">{isAr ? "تعديل الرد" : "Edit Reply"}</button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL SECTION: Ballroom Couple + Soft Pearl-Light Fade */}
          <section className="relative mt-4 flex min-h-[520px] flex-col justify-end overflow-hidden bg-[#FCFAF6]">
            <img src={SPP_ASSETS.ballroomFinale} alt={isAr ? "العروسان في قاعة اللؤلؤ" : "Couple inside the pearl palace ballroom"} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D31]/90 via-[#FCFAF6]/15 to-transparent" />

            <div className="relative z-10 px-6 pb-10 text-center text-[#FCFAF6]">
              <button type="button" onClick={() => handleCopy(shareUrl, setCopiedLink)} className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#FCFAF6]/65 bg-[#0F3D31]/65 px-5 py-2 text-xs font-semibold text-[#FCFAF6] backdrop-blur-md">
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#E8D4A2]" /> : <Share2 className="h-3.5 w-3.5 text-[#E8D4A2]" />}<span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share Invitation")}</span>
              </button>
              <h3 className="text-2xl font-bold drop-shadow">{effectiveHeadline}</h3>
              <p className="mt-1 text-xs text-[#E8D4A2]">{isAr ? "تزدان القاعة بنور اللؤلؤ وتشريفكم" : "Illuminated in pearl light and your presence"}</p>
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#FCFAF6]/75 uppercase">INVAILIX · SAUDI PEARL PALACE WEDDING</p>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxItem &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md" onClick={() => setLightboxItem(null)}>
            <div className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[22px] border border-[#C8AE74]/60 bg-[#FCFAF6] text-[#0F3D31]" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setLightboxItem(null)} aria-label="Close" className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#0F3D31]/85 text-[#FCFAF6]">
                <X className="h-4 w-4" />
              </button>
              <img src={lightboxItem.src} alt={isAr ? lightboxItem.titleAr : lightboxItem.titleEn} className="max-h-[72vh] w-full object-cover" />
              <div className="p-4 text-center">
                <h4 className="text-base font-bold">{isAr ? lightboxItem.titleAr : lightboxItem.titleEn}</h4>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
