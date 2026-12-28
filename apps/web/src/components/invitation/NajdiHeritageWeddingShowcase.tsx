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
  Coffee,
  Flame,
  Landmark,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface NajdiHeritageWeddingShowcaseProps {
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

interface NajdiPhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const NAJDI_ASSETS = {
  palaceExterior: "/images/templates/najdi-heritage-wedding/najdi-palace-exterior.webp",
  brideColonnade: "/images/templates/najdi-heritage-wedding/najdi-bride-colonnade.webp",
  groomDoor: "/images/templates/najdi-heritage-wedding/najdi-groom-door.webp",
  coupleSaduArch: "/images/templates/najdi-heritage-wedding/najdi-couple-sadu-arch.webp",
  dallahRings: "/images/templates/najdi-heritage-wedding/najdi-dallah-rings.webp",
  courtyardMajlis: "/images/templates/najdi-heritage-wedding/najdi-courtyard-majlis.webp",
  banquetArches: "/images/templates/najdi-heritage-wedding/najdi-banquet-arches.webp",
  courtyardFinale: "/images/templates/najdi-heritage-wedding/najdi-courtyard-finale.webp",
} as const;

function SaduBand() {
  return (
    <div
      className="h-3 w-full"
      style={{
        backgroundImage:
          "repeating-linear-gradient(135deg,#4A2C1B 0px,#4A2C1B 8px,#C59B43 8px,#C59B43 12px,#9E724C 12px,#9E724C 20px,#F6EFE2 20px,#F6EFE2 24px)",
      }}
      aria-hidden="true"
    />
  );
}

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

export function NajdiHeritageWeddingShowcase({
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
  cityAr = "الدرعية، الرياض",
  cityEn = "Diriyah, Riyadh",
  eventDate,
  dateStrAr = "الخميس، 11 نوفمبر 2027 م",
  dateStrEn = "November 11, 2027",
  timeStrAr = "7:00 مساءً",
  timeStrEn = "7:00 PM",
  accentColor = "#C59B43",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_najdi_heritage_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: NajdiHeritageWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || NAJDI_ASSETS.palaceExterior;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<NajdiPhoto | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [cardCode, setCardCode] = useState("NJD-2027-011");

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
      const freqs = [196, 233.08, 293.66, 392];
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

  const handleOpenDoor = () => {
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
    const num = ((guestName.trim().length * 33 + guestCount * 15 + 11) % 899) + 100;
    setCardCode(`NJD-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/najdi-heritage-wedding";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--nh-gold": accentColor || "#C59B43",
    "--nh-clay": "#9E724C",
    "--nh-sand": "#DCC7A8",
    "--nh-cream": "#F6EFE2",
    "--nh-date": "#4A2C1B",
    "--nh-ink": "#1A1410",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[26px] border-2 border-[#C59B43]/50 bg-[#F6EFE2] text-[#1A1410] shadow-[0_30px_80px_rgba(26,20,16,0.3)]`}
    >
      <style>{`
        @keyframes nhLantern {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.78; }
        }
        @media (prefers-reduced-motion: reduce) {
          .nh-lantern { animation: none !important; }
        }
        .nh-lantern { animation: nhLantern 4.8s ease-in-out infinite; }
      `}</style>

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B43]/55 bg-[#1A1410]/70 text-[#C59B43] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C59B43]/55 bg-[#1A1410]/70 px-3 text-[11px] font-semibold text-[#F6EFE2] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#C59B43]" />
              <span>{isAr ? "إعادة" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#C59B43]/55 bg-[#1A1410]/70 px-3 text-[11px] font-bold tracking-wider text-[#C59B43] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN: Najdi Palace Video + Traditional Doorway Button */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#1A1410] px-6 py-16 text-center text-[#F6EFE2]">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={NAJDI_ASSETS.palaceExterior}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          ) : (
            <img
              src={NAJDI_ASSETS.palaceExterior}
              alt={isAr ? "قصر نجد التراثي" : "Najdi heritage mud-brick palace"}
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1410]/75 via-[#4A2C1B]/30 to-[#1A1410]/90" />

          <div className="relative z-10 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#C59B43]/60 bg-[#1A1410]/70 px-4 py-1 text-[10px] font-bold tracking-[0.26em] text-[#C59B43] uppercase backdrop-blur-sm">
              <Landmark className="h-3.5 w-3.5" />
              <span>{isAr ? "أصالة التراث النجدي" : "Luxury Najdi Heritage"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#F6EFE2] drop-shadow">
              {isAr ? "التراث النجدي الفاخر" : "Najdi Heritage Wedding"}
            </h1>
          </div>

          {/* Traditional Najdi Doorway Button */}
          <div className="relative z-10 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleOpenDoor}
              className="group relative flex h-44 w-32 flex-col items-center justify-center gap-2 rounded-t-[48px] rounded-b-[10px] border-2 border-[#C59B43] bg-gradient-to-b from-[#6B3E26] to-[#3B2113] shadow-[0_18px_50px_rgba(0,0,0,0.65)] transition hover:scale-105"
            >
              <span className="inset-2 pointer-events-none absolute rounded-t-[40px] rounded-b-[6px] border border-dashed border-[#C59B43]/60" />
              <Play className="h-6 w-6 fill-[#C59B43] text-[#C59B43]" />
              <span className="px-2 text-xs font-bold leading-tight text-[#F6EFE2]">
                {isAr ? "افتح الدعوة" : "Open the\nInvitation"}
              </span>
            </button>
            <p className="max-w-xs text-xs text-[#DCC7A8]">
              {isAr ? "اضغط على الباب النجدي لدخول القصر التراثي" : "Tap the carved Najdi doorway to enter the palace"}
            </p>
          </div>

          <div className="relative z-10 space-y-1">
            <p className="text-xl font-bold text-[#C59B43]">{effectiveHeadline}</p>
            <p className="text-xs tracking-widest text-[#DCC7A8]">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* 2. VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#1A1410]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={NAJDI_ASSETS.palaceExterior}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1410] via-transparent to-[#1A1410]/30" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/55 bg-[#1A1410]/80 px-3.5 py-2 text-xs text-[#F6EFE2]"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#C59B43]" /> : <Volume2 className="h-3.5 w-3.5 text-[#C59B43]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C59B43] px-4 py-2 text-xs font-bold text-[#1A1410]"
            >
              <Square className="h-3 w-3 fill-[#1A1410]" />
              <span>{isAr ? "دخول القصر" : "Enter Palace"}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. OPENED NAJDI HERITAGE EXPERIENCE */}
      {stage === "opened" && (
        <main className="bg-[#F6EFE2]">
          {/* HERO */}
          <section className="px-5 pt-16 pb-8 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#9E724C] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <h2 className="mt-2 text-4xl font-bold text-[#4A2C1B]">{effectiveHeadline}</h2>
            <p className="mt-1 text-xs text-[#7D5A3D]">{effectiveHosts}</p>

            <div className="relative mx-auto mt-5 overflow-hidden rounded-t-[110px] border-2 border-[#9E724C]/60 bg-[#DCC7A8]/35 p-2 shadow-[0_18px_45px_rgba(74,44,27,0.16)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[102px]">
                <img src={heroPrimaryPhoto} alt={effectiveVenue} className="h-full w-full object-cover" />
              </div>
              <div className="px-3 pt-3 pb-1 text-xs font-bold text-[#4A2C1B]">{effectiveDateStr}</div>
            </div>

            <blockquote className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-[#4A2C1B]/90">
              {effectivePoem}
            </blockquote>
          </section>

          <SaduBand />

          {/* STORY CHAPTERS: 4 Unique Layouts */}
          <section className="space-y-8 bg-[#EDE1CE] px-5 py-10">
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-[0.26em] text-[#9E724C] uppercase">
                {isAr ? "فصول الليلة النجدية" : "Najdi Chapters"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#4A2C1B]">
                {isAr ? "من بوابة القصر إلى الفناء" : "From Gate to Courtyard"}
              </h3>
            </div>

            {/* Chapter 1: The Arrival */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[16px] border border-[#9E724C]/35 bg-[#FBF6EE] p-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "arrival",
                    src: NAJDI_ASSETS.groomDoor,
                    titleAr: "الوصول · الباب النجدي",
                    titleEn: "The Arrival · Carved Door",
                    subAr: "استقبال العريس بالبشت الأسود والمذهب أمام الباب الخشبي.",
                    subEn: "Groom in black-and-gold bisht beside carved Najdi timber.",
                  })
                }
                className="col-span-3 aspect-[3/4] overflow-hidden rounded-[10px]"
              >
                <img src={NAJDI_ASSETS.groomDoor} alt="Arrival" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
              <div className="col-span-2 space-y-1 text-start">
                <span className="text-[10px] font-bold tracking-widest text-[#C59B43] uppercase">{isAr ? "الوصول" : "The Arrival"}</span>
                <h4 className="text-base font-bold text-[#4A2C1B]">{isAr ? "هيبة الباب النجدي" : "At the Gate"}</h4>
                <p className="text-[11px] text-[#7D5A3D]">{isAr ? "زخارف الطين والخشب ترحب بالضيوف." : "Carved timber welcomes every guest."}</p>
              </div>
            </article>

            {/* Chapter 2: The Ceremony */}
            <article className="overflow-hidden rounded-t-[90px] border-2 border-[#C59B43]/55 bg-[#FBF6EE] p-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "ceremony",
                    src: NAJDI_ASSETS.coupleSaduArch,
                    titleAr: "المراسم · قوس السدو",
                    titleEn: "The Ceremony · Sadu Arch",
                    subAr: "لحظة العهد تحت قوس طيني مزين بنسيج السدو والفوانيس.",
                    subEn: "Beneath the mud-brick arch draped with woven Sadu textiles.",
                  })
                }
                className="relative block aspect-[3/4] w-full overflow-hidden rounded-t-[82px]"
              >
                <img src={NAJDI_ASSETS.coupleSaduArch} alt="Ceremony" loading="lazy" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1410]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-start text-[#F6EFE2]">
                  <span className="text-[10px] font-bold text-[#C59B43] uppercase">{isAr ? "المراسم" : "The Ceremony"}</span>
                  <h4 className="text-lg font-bold">{isAr ? "قوس السدو والنخيل" : "Beneath the Sadu Arch"}</h4>
                </div>
              </button>
            </article>

            {/* Chapter 3: The Gathering */}
            <article className="overflow-hidden rounded-[16px] border border-[#9E724C]/40 bg-[#FBF6EE] p-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "gathering",
                    src: NAJDI_ASSETS.courtyardMajlis,
                    titleAr: "اللقاء · مجلس الفناء",
                    titleEn: "The Gathering · Courtyard Majlis",
                    subAr: "جلسات السدو بين النخيل وأضواء الفوانيس الدافئة.",
                    subEn: "Sadu-lined majlis seating surrounded by palms and lanterns.",
                  })
                }
                className="relative block aspect-[16/11] w-full overflow-hidden rounded-[10px]"
              >
                <img src={NAJDI_ASSETS.courtyardMajlis} alt="Gathering" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1410]/80 via-transparent to-transparent" />
                <p className="absolute inset-x-4 bottom-3 text-start text-sm font-bold text-[#F6EFE2]">
                  {isAr ? "اللقاء · مجلس الفناء" : "The Gathering · Courtyard Majlis"}
                </p>
              </button>
            </article>

            {/* Chapter 4: The Celebration */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[16px] border border-[#C59B43]/45 bg-[#FBF6EE] p-3">
              <div className="col-span-2 space-y-1 text-start">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9E724C] uppercase">
                  <Flame className="h-3 w-3 text-[#C59B43]" />
                  {isAr ? "الاحتفال" : "Celebration"}
                </span>
                <h4 className="text-base font-bold text-[#4A2C1B]">{isAr ? "وليمة الأقواس" : "Arched Banquet"}</h4>
                <p className="text-[11px] text-[#7D5A3D]">{isAr ? "دلال القهوة والشموع تحت الأقواس المضيئة." : "Brass dallah & candles under lit arches."}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "celebration",
                    src: NAJDI_ASSETS.banquetArches,
                    titleAr: "الاحتفال · مأدبة الأقواس",
                    titleEn: "The Celebration · Evening Banquet",
                    subAr: "مائدة فاخرة مزدانة بالورد والنحاس والتمر.",
                    subEn: "Candlelit banquet beneath arched mud-brick colonnades.",
                  })
                }
                className="col-span-3 aspect-[3/4] overflow-hidden rounded-[10px]"
              >
                <img src={NAJDI_ASSETS.banquetArches} alt="Celebration" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </article>
          </section>

          {/* COUNTDOWN: Antique Brass Najdi Clock */}
          <section className="px-5 py-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#9E724C] uppercase">
              {isAr ? "الساعة النحاسية النجدية" : "Antique Brass Najdi Clock"}
            </p>
            <div className="relative mx-auto mt-5 flex h-64 w-64 items-center justify-center rounded-full border-[5px] border-[#C59B43] bg-[#2D1A10] text-[#F6EFE2] shadow-[0_18px_45px_rgba(26,20,16,0.3)]">
              <div className="absolute inset-3 rounded-full border border-dashed border-[#C59B43]/65" />
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hrs" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                ].map((unit) => (
                  <div key={unit.l}>
                    <span className="block font-sans text-3xl font-bold tabular-nums text-[#C59B43]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] tracking-widest text-[#DCC7A8] uppercase">{unit.l}</span>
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
                primaryColor="#4A2C1B"
              />
            </div>
          </section>

          {/* EVENT DETAILS: Clay-Textured Palace Plaque */}
          <section className="px-5 py-6">
            <div className="rounded-[18px] border-2 border-[#C59B43]/60 bg-gradient-to-b from-[#9E724C] to-[#7D5636] p-6 text-[#F6EFE2] shadow-[0_16px_40px_rgba(74,44,27,0.28)]">
              <div className="border-b border-[#F6EFE2]/25 pb-3 text-center">
                <p className="text-[10px] font-bold tracking-[0.26em] text-[#F2D591] uppercase">
                  {isAr ? "لوحة القصر الطينية" : "Palace Clay Plaque"}
                </p>
                <h3 className="mt-1 text-xl font-bold">{effectiveVenue}</h3>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#F6EFE2]/25 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#F2D591]"><Calendar className="h-4 w-4" /><span>{isAr ? "التاريخ" : "Date"}</span></dt>
                  <dd className="font-bold">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#F6EFE2]/25 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#F2D591]"><Clock className="h-4 w-4" /><span>{isAr ? "الموعد" : "Time"}</span></dt>
                  <dd className="font-bold">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-[#F2D591]"><Coffee className="h-4 w-4" /><span>{isAr ? "الضيافة" : "Hospitality"}</span></dt>
                  <dd className="font-semibold">{isAr ? "قهوة سعودية وتمر وبخور" : "Arabic Coffee, Dates & Oud"}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* GALLERY: Framed Najdi Arches */}
          <section className="px-5 py-8">
            <h3 className="mb-4 text-center text-xl font-bold text-[#4A2C1B]">
              {isAr ? "أقواس التراث والتفاصيل" : "Framed Najdi Arches"}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "bride", src: NAJDI_ASSETS.brideColonnade, labelAr: "إطلالة الرواق", labelEn: "The Colonnade" },
                { id: "dallah", src: NAJDI_ASSETS.dallahRings, labelAr: "الدلة والخواتم", labelEn: "Dallah & Rings" },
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
                  className="group overflow-hidden rounded-t-[60px] rounded-b-[12px] border-2 border-[#C59B43]/55 bg-[#FBF6EE] p-1.5"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-t-[54px] rounded-b-[8px]">
                    <img src={g.src} alt={isAr ? g.labelAr : g.labelEn} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="pt-2 pb-1 text-center text-[11px] font-bold text-[#4A2C1B]">
                    {isAr ? g.labelAr : g.labelEn}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* MAP */}
          <section className="px-5 py-6">
            <div className="rounded-[20px] border border-[#9E724C]/40 bg-[#FBF6EE] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.22em] text-[#9E724C] uppercase">{isAr ? "الطريق إلى القصر" : "Route to the Palace"}</p>
                  <h3 className="text-base font-bold text-[#4A2C1B]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#7D5A3D]">{effectiveCity}</p>
                </div>
                <MapPin className="h-5 w-5 text-[#C59B43]" />
              </div>

              <div className="overflow-hidden rounded-xl border border-[#DCC7A8] bg-[#EDE1CE] p-2">
                <svg viewBox="0 0 360 165" className="h-36 w-full" aria-label={isAr ? "خريطة الوصول للقصر النجدي" : "Heritage palace route map"}>
                  <path d="M 36 135 Q 110 120 175 88 T 318 48" fill="none" stroke="#9E724C" strokeWidth="2.5" strokeDasharray="6 4" />
                  <circle cx="36" cy="135" r="5" fill="#4A2C1B" />
                  <circle cx="175" cy="88" r="6" fill="#C59B43" />
                  <circle cx="318" cy="48" r="6.5" fill="#4A2C1B" />
                  <text x="44" y="155" fontSize="9" fill="#4A2C1B">{isAr ? "النخيل" : "Palm Drive"}</text>
                  <text x="175" y="72" textAnchor="middle" fontSize="9" fill="#4A2C1B" fontWeight="bold">{isAr ? "البوابة" : "Gate"}</text>
                  <text x="310" y="34" textAnchor="middle" fontSize="9" fill="#4A2C1B" fontWeight="bold">{isAr ? "الفناء" : "Courtyard"}</text>
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4A2C1B] px-4 py-2.5 text-xs font-bold text-[#F6EFE2]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#C59B43]" />
                  <span>{isAr ? "فتح في الخرائط" : "Open Directions"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#9E724C]/50 px-4 py-2.5 text-xs font-semibold text-[#4A2C1B]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#9E724C]" /> : <Copy className="h-3.5 w-3.5 text-[#9E724C]" />}
                  <span>{copiedAddress ? (isAr ? "تم" : "Copied") : (isAr ? "نسخ" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: Heritage Card with Sadu Borders */}
          <section className="px-5 py-8">
            <div className="overflow-hidden rounded-[18px] border-2 border-[#C59B43]/60 bg-[#FBF6EE] shadow-md">
              <SaduBand />
              <div className="p-6">
                <h3 className="text-center text-xl font-bold text-[#4A2C1B]">
                  {isAr ? "تأكيد الحضور RSVP" : "Heritage RSVP"}
                </h3>
                {!rsvpSubmitted ? (
                  <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                    <input
                      required
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "الاسم الكريم" : "Full Name"}
                      className="w-full rounded-xl border border-[#DCC7A8] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9E724C]"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <button type="button" onClick={() => setAttendance("ATTENDING")} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${attendance === "ATTENDING" ? "border-[#4A2C1B] bg-[#4A2C1B] text-[#F6EFE2]" : "border-[#DCC7A8] text-[#4A2C1B]"}`}>
                        <CheckCircle2 className="h-3.5 w-3.5" /><span>{isAr ? "حاضر" : "Attending"}</span>
                      </button>
                      <button type="button" onClick={() => setAttendance("DECLINED")} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${attendance === "DECLINED" ? "border-[#9E724C] bg-[#9E724C] text-white" : "border-[#DCC7A8] text-[#7D5A3D]"}`}>
                        <Heart className="h-3.5 w-3.5" /><span>{isAr ? "أعتذر" : "Regrets"}</span>
                      </button>
                    </div>
                    {attendance === "ATTENDING" && (
                      <div className="flex items-center justify-between rounded-xl border border-[#DCC7A8] bg-white px-3.5 py-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold"><Users className="h-3.5 w-3.5 text-[#9E724C]" />{isAr ? "عدد الضيوف" : "Guests"}</span>
                        <div className="flex items-center gap-3">
                          <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#DCC7A8]">-</button>
                          <span className="font-sans text-sm font-bold">{guestCount}</span>
                          <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#DCC7A8]">+</button>
                        </div>
                      </div>
                    )}
                    <textarea rows={2} value={guestNote} onChange={(e) => setGuestNote(e.target.value)} placeholder={isAr ? "تهنئة للعروسين (اختياري)" : "Warm wishes (optional)"} className="w-full rounded-xl border border-[#DCC7A8] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#9E724C]" />
                    <button type="submit" className="w-full rounded-full bg-[#4A2C1B] py-3 text-sm font-bold text-[#F6EFE2]">{isAr ? "تأكيد الحضور" : "Confirm Attendance"}</button>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#C59B43]/50 bg-white p-5 text-center">
                    <QrCode className="h-12 w-12 text-[#4A2C1B]" />
                    <p className="mt-2.5 text-xs font-bold tracking-[0.22em] text-[#9E724C]">{cardCode}</p>
                    <h4 className="mt-1 text-base font-bold text-[#4A2C1B]">{isAr ? `حياك الله يا ${guestName}` : `Welcome, ${guestName}`}</h4>
                    <button type="button" onClick={() => setRsvpSubmitted(false)} className="mt-3 text-xs font-semibold text-[#9E724C] underline underline-offset-4">{isAr ? "تعديل الرد" : "Edit RSVP"}</button>
                  </div>
                )}
              </div>
              <SaduBand />
            </div>
          </section>

          {/* FINAL SECTION: Illuminated Courtyard & Slowly Glowing Lanterns */}
          <section className="relative mt-4 flex min-h-[520px] flex-col justify-end overflow-hidden bg-[#1A1410]">
            <img src={NAJDI_ASSETS.courtyardFinale} alt={isAr ? "العروسان في الفناء المضيء" : "Couple in the illuminated Najdi courtyard"} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="nh-lantern pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(197,155,67,0.28),transparent_50%),radial-gradient(circle_at_top_right,rgba(197,155,67,0.28),transparent_50%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1410] via-[#1A1410]/25 to-transparent" />

            <div className="relative z-10 px-6 pb-10 text-center text-[#F6EFE2]">
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, setCopiedLink)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/70 bg-[#1A1410]/75 px-5 py-2 text-xs font-semibold text-[#F6EFE2] backdrop-blur-md"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#C59B43]" /> : <Share2 className="h-3.5 w-3.5 text-[#C59B43]" />}
                <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share Invitation")}</span>
              </button>
              <h3 className="text-2xl font-bold drop-shadow">{effectiveHeadline}</h3>
              <p className="mt-1 text-xs text-[#C59B43]">{isAr ? "تحت فوانيس الفناء النجدي حياكم الله" : "Welcome to the illuminated courtyard"}</p>
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#DCC7A8]/80 uppercase">INVAILIX · NAJDI HERITAGE WEDDING</p>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxItem &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md" onClick={() => setLightboxItem(null)}>
            <div className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[18px] border border-[#C59B43]/60 bg-[#FBF6EE] text-[#4A2C1B]" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setLightboxItem(null)} aria-label="Close" className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#1A1410]/80 text-[#F6EFE2]">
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
