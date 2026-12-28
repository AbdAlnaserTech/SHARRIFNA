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
  Leaf,
  KeyRound,
  Sun,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface VenueStoryWeddingShowcaseProps {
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

interface VenuePhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const VENUE_ASSETS = {
  exteriorHero: "/images/templates/venue-story-wedding/venue-exterior-hero.webp",
  brideDoor: "/images/templates/venue-story-wedding/venue-bride-door.webp",
  groomDoor: "/images/templates/venue-story-wedding/venue-groom-door.webp",
  ceremonyInside: "/images/templates/venue-story-wedding/venue-ceremony-inside.webp",
  banquetTable: "/images/templates/venue-story-wedding/venue-banquet-table.webp",
  aisleWalk: "/images/templates/venue-story-wedding/venue-aisle-walk.webp",
  sketchRings: "/images/templates/venue-story-wedding/venue-sketch-rings.webp",
  coupleExterior: "/images/templates/venue-story-wedding/venue-couple-exterior.webp",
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

export function VenueStoryWeddingShowcase({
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
  cityAr = "وادي حنيفة، الرياض",
  cityEn = "Wadi Hanifah, Riyadh",
  eventDate,
  dateStrAr = "الجمعة، 29 أكتوبر 2027 م",
  dateStrEn = "October 29, 2027",
  timeStrAr = "4:30 مساءً",
  timeStrEn = "4:30 PM",
  accentColor = "#6F8068",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_venue_story_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: VenueStoryWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || VENUE_ASSETS.exteriorHero;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<VenuePhoto | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [resCode, setResCode] = useState("VSG-2027-029");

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
      const freqs = [220, 261.63, 329.63, 392];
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

  const handleExplore = () => {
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
    const num = ((guestName.trim().length * 27 + guestCount * 13 + 29) % 899) + 100;
    setResCode(`VSG-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/venue-story-wedding";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--vs-sage": accentColor || "#6F8068",
    "--vs-cream": "#F7F3EA",
    "--vs-terra": "#C7947A",
    "--vs-wood": "#6E553D",
    "--vs-brass": "#B49456",
    "--vs-canopy": "#2C3629",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[26px] border border-[#6F8068]/35 bg-[#F7F3EA] text-[#2C3629] shadow-[0_28px_75px_rgba(44,54,41,0.2)]`}
    >
      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2C3629]/20 bg-[#F7F3EA]/85 text-[#2C3629] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#2C3629]/20 bg-[#F7F3EA]/85 px-3 text-[11px] font-semibold text-[#2C3629] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#6F8068]" />
              <span>{isAr ? "إعادة" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#2C3629]/20 bg-[#F7F3EA]/85 px-3 text-[11px] font-semibold tracking-wider text-[#2C3629] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#2C3629] px-6 py-16 text-center text-[#F7F3EA]">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={VENUE_ASSETS.exteriorHero}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          ) : (
            <img
              src={VENUE_ASSETS.exteriorHero}
              alt={isAr ? "البيت الزجاجي المحاط بالأشجار" : "Glass greenhouse conservatory"}
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2C3629]/65 via-[#2C3629]/20 to-[#2C3629]/85" />

          <div className="relative z-10 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#F7F3EA]/45 bg-[#2C3629]/55 px-4 py-1 text-[10px] font-semibold tracking-[0.26em] text-[#F7F3EA] uppercase backdrop-blur-sm">
              <Leaf className="h-3.5 w-3.5 text-[#B49456]" />
              <span>{isAr ? "قصة البيت الزجاجي" : "The Glasshouse Conservatory"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide drop-shadow">
              {isAr ? "حكاية المكان" : "Venue Story Wedding"}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#F7F3EA]/80 bg-[#F7F3EA] px-8 py-3.5 text-sm font-bold text-[#2C3629] shadow-[0_14px_40px_rgba(0,0,0,0.4)] transition hover:scale-105 hover:bg-[#EFE7D8]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isAr ? "استكشف المكان" : "Explore the Venue"}</span>
            </button>
            <p className="max-w-xs text-xs text-[#F7F3EA]/90 drop-shadow">
              {isAr
                ? "ابدأ جولة سينمائية داخل الصوبة الزجاجية وسط الأشجار"
                : "Step inside our sunlit glass conservatory surrounded by trees"}
            </p>
          </div>

          <div className="relative z-10 space-y-1">
            <p className="text-xl font-bold">{effectiveHeadline}</p>
            <p className="text-xs tracking-widest text-[#E8DFCE]">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* 2. VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#2C3629]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={VENUE_ASSETS.exteriorHero}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C3629]/80 via-transparent to-[#2C3629]/25" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F3EA]/45 bg-[#2C3629]/75 px-3.5 py-2 text-xs text-[#F7F3EA] backdrop-blur-md"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#B49456]" /> : <Volume2 className="h-3.5 w-3.5 text-[#B49456]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F3EA] px-4 py-2 text-xs font-bold text-[#2C3629]"
            >
              <Square className="h-3 w-3 fill-[#2C3629]" />
              <span>{isAr ? "دخول الدعوة" : "Continue"}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. OPENED CONSERVATORY EXPERIENCE */}
      {stage === "opened" && (
        <main className="bg-[#F7F3EA]">
          {/* HERO: Venue Architecture */}
          <section className="px-5 pt-16 pb-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#6F8068] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <h2 className="mt-2 text-4xl font-bold text-[#2C3629]">{effectiveHeadline}</h2>
            <p className="mt-1 text-xs text-[#6E553D]">{effectiveHosts}</p>

            {/* Architectural Mullion Window Frame */}
            <div className="relative mx-auto mt-6 overflow-hidden rounded-t-[130px] border-2 border-[#6F8068]/50 bg-white p-2 shadow-[0_18px_45px_rgba(44,54,41,0.12)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[122px]">
                <img
                  src={heroPrimaryPhoto}
                  alt={effectiveVenue}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between px-3 pt-3 pb-1 text-[10px] font-semibold tracking-wider text-[#6F8068]">
                <span>{effectiveDateStr}</span>
                <span>{effectiveVenue}</span>
              </div>
            </div>

            <blockquote className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-[#4E5A49]">
              {effectivePoem}
            </blockquote>
          </section>

          {/* STORY CHAPTERS: 4 Distinct Layouts */}
          <section className="space-y-9 bg-[#EDE6D8] px-5 py-10">
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#6F8068] uppercase">
                {isAr ? "فصول المكان" : "Venue Chapters"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#2C3629]">
                {isAr ? "أربع لحظات تحت الزجاج" : "Four Moments Under Glass"}
              </h3>
            </div>

            {/* Chapter 1: Arrival (Left-weighted split) */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[16px] border border-[#6F8068]/25 bg-[#FAF7F2] p-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "arrival",
                    src: VENUE_ASSETS.brideDoor,
                    titleAr: "الوصول · باب البلوط الزجاجي",
                    titleEn: "Arrival · The Oak Door",
                    subAr: "بداية الدخول إلى الدفيئة المليئة بالضوء الطبيعي.",
                    subEn: "Stepping through oak-and-glass doors into botanical daylight.",
                  })
                }
                className="col-span-3 aspect-[3/4] overflow-hidden rounded-[10px]"
              >
                <img src={VENUE_ASSETS.brideDoor} alt="Arrival" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
              <div className="col-span-2 space-y-1.5 text-start">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#B49456] uppercase">
                  <KeyRound className="h-3 w-3" />
                  {isAr ? "الوصول" : "Arrival"}
                </span>
                <h4 className="text-base font-bold leading-snug text-[#2C3629]">
                  {isAr ? "باب الزجاج والخشب" : "The Oak Threshold"}
                </h4>
                <p className="text-[11px] leading-relaxed text-[#5C6658]">
                  {isAr ? "تفتح الأبواب وسط السرخس وأشعة الشمس الدافئة." : "Timber doors part to reveal sunlit ferns."}
                </p>
              </div>
            </article>

            {/* Chapter 2: The Ceremony (Full-width peak frame) */}
            <article className="overflow-hidden rounded-[18px] border border-[#6F8068]/35 bg-[#FAF7F2] p-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "ceremony",
                    src: VENUE_ASSETS.ceremonyInside,
                    titleAr: "الحفل · قلب البيت الزجاجي",
                    titleEn: "The Ceremony · Under the Glass Peak",
                    subAr: "تحت سقف الزجاج والفوانيس النحاسية المعلقة.",
                    subEn: "Beneath soaring steel rafters and suspended brass lanterns.",
                  })
                }
                className="relative block aspect-[3/4] w-full overflow-hidden rounded-[12px]"
              >
                <img src={VENUE_ASSETS.ceremonyInside} alt="Ceremony" loading="lazy" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C3629]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-start text-[#F7F3EA]">
                  <span className="text-[10px] font-bold tracking-[0.22em] text-[#E6CFA2] uppercase">
                    {isAr ? "الحفل" : "The Ceremony"}
                  </span>
                  <h4 className="mt-1 text-lg font-bold">
                    {isAr ? "تحت قبة الزجاج" : "Beneath the Glass Peak"}
                  </h4>
                </div>
              </button>
            </article>

            {/* Chapter 3: The Celebration (Right-weighted split) */}
            <article className="grid grid-cols-5 items-center gap-3 rounded-[16px] border border-[#C7947A]/40 bg-[#FAF7F2] p-3">
              <div className="col-span-2 space-y-1.5 text-start">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#C7947A] uppercase">
                  <Sun className="h-3 w-3" />
                  {isAr ? "الاحتفال" : "Celebration"}
                </span>
                <h4 className="text-base font-bold leading-snug text-[#2C3629]">
                  {isAr ? "مائدة الحديقة الخشبية" : "The Garden Table"}
                </h4>
                <p className="text-[11px] leading-relaxed text-[#5C6658]">
                  {isAr ? "كتان طبيعي وشموع نحاسية بجانب الواجهة المغطاة باللبلاب." : "Linen runners and taper candles beside ivy-draped glass."}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "celebration",
                    src: VENUE_ASSETS.banquetTable,
                    titleAr: "الاحتفال · مائدة العشاء",
                    titleEn: "The Celebration · Conservatory Table",
                    subAr: "مائدة طويلة في الهواء الطلق بجوار الصوبة.",
                    subEn: "Long timber dining beside open conservatory doors.",
                  })
                }
                className="col-span-3 aspect-[3/4] overflow-hidden rounded-[10px]"
              >
                <img src={VENUE_ASSETS.banquetTable} alt="Celebration" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </article>

            {/* Chapter 4: The Evening (Wide crop) */}
            <article className="overflow-hidden rounded-[16px] border border-[#6F8068]/30 bg-[#FAF7F2] p-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "evening",
                    src: VENUE_ASSETS.aisleWalk,
                    titleAr: "المساء · ممر الفخار والنباتات",
                    titleEn: "The Evening · Terracotta Aisle",
                    subAr: "جولة هادئة بين أواني الطين والضوء الدافئ.",
                    subEn: "Golden hour walk down the gravel conservatory path.",
                  })
                }
                className="relative block aspect-[16/11] w-full overflow-hidden rounded-[10px]"
              >
                <img src={VENUE_ASSETS.aisleWalk} alt="Evening walk" loading="lazy" className="h-full w-full object-cover object-center" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C3629]/80 via-transparent to-transparent" />
                <p className="absolute inset-x-4 bottom-3 text-start text-sm font-bold text-[#F7F3EA]">
                  {isAr ? "المساء · ممر الصوبة" : "The Evening · Sunlit Walkway"}
                </p>
              </button>
            </article>
          </section>

          {/* COUNTDOWN: Botanical Brass Plaque */}
          <section className="px-5 py-10 text-center">
            <div className="relative rounded-[14px] border-2 border-[#B49456] bg-gradient-to-b from-[#FAF5E8] to-[#EFE5CD] p-6 shadow-[0_14px_35px_rgba(44,54,41,0.12)]">
              <span className="absolute top-2.5 left-2.5 h-2 w-2 rounded-full bg-[#B49456]" />
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#B49456]" />
              <span className="absolute bottom-2.5 left-2.5 h-2 w-2 rounded-full bg-[#B49456]" />
              <span className="absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full bg-[#B49456]" />

              <p className="text-[10px] font-bold tracking-[0.28em] text-[#6E553D] uppercase">
                {isAr ? "اللوحة النحاسية للموعد" : "Botanical Brass Plaque"}
              </p>

              <div className="my-5 grid grid-cols-4 gap-2 border-y border-[#B49456]/40 py-4">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hrs" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                ].map((unit) => (
                  <div key={unit.l}>
                    <span className="block font-sans text-2xl font-bold tabular-nums text-[#2C3629]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] font-semibold tracking-wider text-[#6F8068] uppercase">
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
                primaryColor="#2C3629"
              />
            </div>
          </section>

          {/* EVENT DETAILS: Greenhouse Event Program */}
          <section className="px-5 py-6">
            <div className="rounded-[18px] border border-[#6F8068]/30 bg-white p-6">
              <div className="border-b border-[#EDE6D8] pb-3 text-center">
                <p className="text-[10px] font-bold tracking-[0.26em] text-[#6F8068] uppercase">
                  {isAr ? "برنامج البيت الزجاجي" : "Greenhouse Program"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#2C3629]">{effectiveVenue}</h3>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#DDD5C7] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#6F8068]">
                    <Calendar className="h-4 w-4" />
                    <span>{isAr ? "التاريخ" : "Date"}</span>
                  </dt>
                  <dd className="font-bold">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#DDD5C7] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#6F8068]">
                    <Clock className="h-4 w-4" />
                    <span>{isAr ? "الاستقبال" : "Arrival"}</span>
                  </dt>
                  <dd className="font-bold">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-[#6F8068]">
                    <Leaf className="h-4 w-4" />
                    <span>{isAr ? "الإطلالة" : "Attire"}</span>
                  </dt>
                  <dd className="font-semibold text-[#6E553D]">
                    {isAr ? "ألوان طبيعية · مريمي وكريمي" : "Garden Linen · Sage & Cream"}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* GALLERY: Architectural Frames */}
          <section className="px-5 py-8">
            <h3 className="mb-4 text-center text-xl font-bold text-[#2C3629]">
              {isAr ? "الرسوم والتفاصيل النباتية" : "Botanical Sketches & Portraits"}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "sketch", src: VENUE_ASSETS.sketchRings, labelAr: "رسم المكان والخواتم", labelEn: "Sketch & Rings" },
                { id: "groom", src: VENUE_ASSETS.groomDoor, labelAr: "العريس عند الباب", labelEn: "At the Timber Door" },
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
                  className="group overflow-hidden rounded-[12px] border border-[#6F8068]/35 bg-white p-1.5"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-[8px]">
                    <img src={g.src} alt={isAr ? g.labelAr : g.labelEn} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="pt-2 pb-1 text-center text-[11px] font-semibold text-[#2C3629]">
                    {isAr ? g.labelAr : g.labelEn}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* MAP: Illustrated Route to the Venue */}
          <section className="px-5 py-8">
            <div className="rounded-[20px] border border-[#6F8068]/35 bg-[#FAF7F2] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.24em] text-[#6F8068] uppercase">
                    {isAr ? "الطريق المرسوم للمكان" : "Illustrated Venue Route"}
                  </p>
                  <h3 className="text-lg font-bold text-[#2C3629]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#6E553D]">{effectiveCity}</p>
                </div>
                <MapPin className="h-5 w-5 text-[#C7947A]" />
              </div>

              <div className="overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#F1ECE1] p-2">
                <svg viewBox="0 0 360 175" className="h-40 w-full" aria-label={isAr ? "خريطة الوصول للبيت الزجاجي" : "Conservatory route map"}>
                  <path d="M 35 142 C 95 130, 118 82, 185 88 S 260 112, 315 56" fill="none" stroke="#6F8068" strokeWidth="2.5" strokeDasharray="6 4" />
                  <circle cx="35" cy="142" r="5" fill="#6E553D" />
                  <circle cx="185" cy="88" r="6" fill="#C7947A" />
                  <circle cx="315" cy="56" r="7" fill="#6F8068" />
                  <text x="42" y="162" fontSize="9" fill="#6E553D">{isAr ? "ممر الأشجار" : "Tree Drive"}</text>
                  <text x="185" y="72" textAnchor="middle" fontSize="9" fill="#6E553D" fontWeight="bold">{isAr ? "البوابة الخشبية" : "Timber Gate"}</text>
                  <text x="305" y="38" textAnchor="middle" fontSize="10" fill="#2C3629" fontWeight="bold">{isAr ? "البيت الزجاجي" : "Glasshouse"}</text>
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2C3629] px-4 py-2.5 text-xs font-bold text-[#F7F3EA]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#B49456]" />
                  <span>{isAr ? "فتح في الخرائط" : "Open Directions"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#6F8068]/45 px-4 py-2.5 text-xs font-semibold text-[#2C3629]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#6F8068]" /> : <Copy className="h-3.5 w-3.5 text-[#6F8068]" />}
                  <span>{copiedAddress ? (isAr ? "تم" : "Copied") : (isAr ? "نسخ" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: Venue Reservation Card */}
          <section className="px-5 py-8">
            <div className="rounded-[20px] border border-[#6F8068]/40 bg-white p-6 shadow-sm">
              <div className="border-b border-[#EDE6D8] pb-3.5 text-center">
                <span className="text-[10px] font-bold tracking-[0.26em] text-[#6F8068] uppercase">
                  {isAr ? "بطاقة حجز المقعد" : "Venue Reservation Card"}
                </span>
                <h3 className="mt-1 text-xl font-bold text-[#2C3629]">
                  {isAr ? "تأكيد الحضور RSVP" : "Reserve Your Seat"}
                </h3>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكريم" : "Full Name"}
                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#F7F3EA]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#6F8068]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        attendance === "ATTENDING"
                          ? "border-[#2C3629] bg-[#2C3629] text-[#F7F3EA]"
                          : "border-[#DDD5C7] text-[#2C3629]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "حاضر" : "Attending"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        attendance === "DECLINED"
                          ? "border-[#C7947A] bg-[#C7947A] text-white"
                          : "border-[#DDD5C7] text-[#6E553D]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر" : "Regrets"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#DDD5C7] bg-[#F7F3EA]/60 px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <Users className="h-3.5 w-3.5 text-[#6F8068]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#DDD5C7]">-</button>
                        <span className="font-sans text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#DDD5C7]">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "ملاحظة أو تهنئة (اختياري)" : "Note or dietary wish (optional)"}
                    className="w-full rounded-xl border border-[#DDD5C7] bg-[#F7F3EA]/60 px-3.5 py-2 text-xs outline-none focus:border-[#6F8068]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#2C3629] py-3 text-sm font-bold text-[#F7F3EA] transition hover:bg-[#3F4D3B]"
                  >
                    {isAr ? "تأكيد حجز المقعد" : "Confirm Reservation"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#6F8068]/40 bg-[#F7F3EA] p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#2C3629]" />
                  <p className="mt-2.5 text-xs font-bold tracking-[0.22em] text-[#6F8068]">{resCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#2C3629]">
                    {isAr ? `تم تأكيد حجزك يا ${guestName}` : `Reserved for ${guestName}`}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#6F8068] underline underline-offset-4"
                  >
                    {isAr ? "تعديل الحجز" : "Edit Reservation"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL SECTION: Entire Venue with Couple + Glass-Light Fade */}
          <section className="relative mt-4 flex min-h-[520px] flex-col justify-end overflow-hidden bg-[#2C3629]">
            <img
              src={VENUE_ASSETS.coupleExterior}
              alt={isAr ? "العروسان أمام البيت الزجاجي" : "Couple outside the glass greenhouse venue"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C3629] via-[#F7F3EA]/15 to-transparent" />

            <div className="relative z-10 px-6 pb-10 text-center text-[#F7F3EA]">
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, setCopiedLink)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#F7F3EA]/60 bg-[#2C3629]/70 px-5 py-2 text-xs font-semibold text-[#F7F3EA] backdrop-blur-md"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#B49456]" /> : <Share2 className="h-3.5 w-3.5 text-[#B49456]" />}
                <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share Invitation")}</span>
              </button>
              <h3 className="text-2xl font-bold drop-shadow">{effectiveHeadline}</h3>
              <p className="mt-1 text-xs text-[#E6CFA2]">
                {isAr ? "ننتظركم تحت ضوء البيت الزجاجي" : "See you inside the sunlit conservatory"}
              </p>
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#F7F3EA]/75 uppercase">
                INVAILIX · VENUE STORY WEDDING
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
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[18px] border border-[#6F8068]/50 bg-[#F7F3EA] text-[#2C3629]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#2C3629]/80 text-[#F7F3EA]"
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
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
