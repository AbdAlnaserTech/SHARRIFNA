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
  Sun,
  Mountain,
  Coffee,
  Award,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface LiwanOliveHeritageShowcaseProps {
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

interface TerracePhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const LIWAN_ASSETS = {
  brideAmphora: "/images/templates/liwan-olive/liwan-bride-amphora.webp",
  terraceCeremony: "/images/templates/liwan-olive/liwan-terrace-ceremony.webp",
  stoneBridge: "/images/templates/liwan-olive/liwan-stone-bridge.webp",
  groomAlley: "/images/templates/liwan-olive/liwan-groom-alley.webp",
  villageSunset: "/images/templates/liwan-olive/liwan-village-sunset.webp",
  rooftopDinner: "/images/templates/liwan-olive/liwan-rooftop-dinner.webp",
  ringsClay: "/images/templates/liwan-olive/liwan-rings-clay.webp",
  coupleTable: "/images/templates/liwan-olive/liwan-couple-stone-table.webp",
} as const;

const TERRACE_PHOTOS: Record<string, TerracePhoto> = {
  bride: {
    id: "bride",
    src: LIWAN_ASSETS.brideAmphora,
    titleAr: "العروس بجانب الجرار الفخارية",
    titleEn: "Bride & Terracotta Amphorae",
    subAr: "تطريز أغصان الزيتون تحت قوس الحجر الجيري الدافئ",
    subEn: "Olive-embroidered cape beside hand-thrown clay amphorae",
  },
  groom: {
    id: "groom",
    src: LIWAN_ASSETS.groomAlley,
    titleAr: "العريس في زقاق القرية الحجري",
    titleEn: "Groom in the Stone Alley",
    subAr: "كتان رملي وقميص تيراكوتا مع فوانيس النحاس العتيق",
    subEn: "Sandstone linen & terracotta shirt lit by copper lanterns",
  },
  bridge: {
    id: "bridge",
    src: LIWAN_ASSETS.stoneBridge,
    titleAr: "جسر الحجر بين تراسات الزيتون",
    titleEn: "The Olive Terrace Stone Bridge",
    subAr: "عبور هادئ عند الساعة الذهبية فوق الوديان المزروعة",
    subEn: "Crossing the ancient limestone arch at golden hour",
  },
  table: {
    id: "table",
    src: LIWAN_ASSETS.coupleTable,
    titleAr: "قهوة الصباح على طاولة الحجر",
    titleEn: "Coffee at the Limestone Table",
    subAr: "أباريق الفخار وكنكة النحاس في شرفة القرية",
    subEn: "Clay pitchers and aged copper beside olive foliage",
  },
  rings: {
    id: "rings",
    src: LIWAN_ASSETS.ringsClay,
    titleAr: "الخواتم داخل إناء الفخار",
    titleEn: "Rings in Clay & Linen",
    subAr: "غصن زيتون، طين تيراكوتا وكتان خام",
    subEn: "Hammered gold bands nestled in pottery, olive leaves & raw linen",
  },
  dinner: {
    id: "dinner",
    src: LIWAN_ASSETS.rooftopDinner,
    titleAr: "عشاء السطح عند الغروب",
    titleEn: "Sunset Rooftop Supper",
    subAr: "الأحبة حول مائدة الكتان المطلة على تلال الزيتون",
    subEn: "Gathered along linen tables overlooking golden olive hills",
  },
};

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

export function LiwanOliveHeritageShowcase({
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
  dateStrAr = "12 يونيو 2027",
  dateStrEn = "June 12, 2027",
  timeStrAr = "06:30 مساءً",
  timeStrEn = "6:30 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_liwan_olive_heritage.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: LiwanOliveHeritageShowcaseProps) {
  const isAr = locale === "ar";
  const terracotta = accentColor || "#A64B2A";
  const isTablet = viewportMode === "tablet";

  const [villageEntered, setVillageEntered] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [lightboxPhoto, setLightboxPhoto] = useState<TerracePhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP cream paper & copper seal state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpConfirmed, setRsvpConfirmed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Gentle Mediterranean ambience Web Audio (user-initiated)
  const [musicOn, setMusicOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setMounted(true);
    setCountdown(computeTimeLeft(eventDate));
    const timer = window.setInterval(() => {
      setCountdown(computeTimeLeft(eventDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventDate]);

  useEffect(() => {
    return () => {
      if (musicTimerRef.current) window.clearInterval(musicTimerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicOn) {
      if (musicTimerRef.current) {
        window.clearInterval(musicTimerRef.current);
        musicTimerRef.current = null;
      }
      setMusicOn(false);
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();

      const scale = [246.94, 293.66, 329.63, 369.99, 440.0, 329.63];
      let idx = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = scale[idx % scale.length] ?? 293.66;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.42);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.8);
      };
      playNote();
      musicTimerRef.current = window.setInterval(playNote, 2100);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleEnterVillage = () => {
    setVillageEntered(true);
    window.setTimeout(() => {
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 180);
  };

  const handleReplay = () => {
    setVillageEntered(false);
    setShowVideo(true);
    setIsPlayingVideo(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handlePlayPauseVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlayingVideo(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlayingVideo(false);
    }
  };

  const handleShare = async () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : "https://invailix.vercel.app/templates/liwan-olive";
    const shareTitle = isAr ? `${headlineAr} — ليوان الزيتون` : `${headlineEn} — Liwan Olive Heritage`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: isAr ? poemAr : poemEn, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setToast(isAr ? "تم نسخ رابط دعوة ليوان الزيتون" : "Liwan Olive Heritage link copied");
      window.setTimeout(() => {
        setCopiedLink(false);
        setToast(null);
      }, 2400);
    } catch {
      setToast(isAr ? "انسخ الرابط من المتصفح" : "Copy link from browser");
      window.setTimeout(() => setToast(null), 2400);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setRsvpConfirmed(true);
    onRsvpConfirm?.();
  };

  const displayHeadline = isAr ? headlineAr : headlineEn;
  const displayHosts = isAr ? hostsAr : hostsEn;
  const displayPoem = isAr ? poemAr : poemEn;
  const displayVenue = isAr ? venueAr : venueEn;
  const displayCity = isAr ? cityAr : cityEn;
  const displayDate = isAr ? dateStrAr : dateStrEn;
  const displayTime = isAr ? timeStrAr : timeStrEn;

  const mapQuery = encodeURIComponent(`${displayVenue}, ${displayCity}`);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const passCode = `LWN-2027-${String((guestCount * 67 + guestName.length * 17) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#9C6B43]/45 bg-[#FAF4EB] text-[#352C24] shadow-[0_30px_90px_rgba(53,44,36,0.3)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .liwan-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .sandstone-bg {
          background-image:
            radial-gradient(rgba(156,107,67,0.11) 1px, transparent 1px),
            linear-gradient(180deg, #F6EDE0 0%, #EADBC6 100%);
          background-size: 18px 18px, 100% 100%;
        }
        .copper-seal {
          background: radial-gradient(circle at 30% 28%, #D8A06E 0%, #9C6B43 58%, #6B4425 100%);
        }
      `}</style>

      {/* Top Stone-Village Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#9C6B43]/25 bg-[#FAF4EB]/90 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#6B4E35] uppercase">
          <Mountain className="h-3.5 w-3.5 text-[#A64B2A]" />
          <span>{isAr ? "ليوان الزيتون" : "LIWAN HERITAGE"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#9C6B43]/40 bg-[#EFE4D4] text-[#6B4E35] transition hover:bg-[#E2D1B9]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#9C6B43]/40 bg-[#EFE4D4] px-2.5 py-1 text-[10px] font-semibold text-[#6B4E35]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplay}
            aria-label={isAr ? "إعادة الافتتاحية" : "Replay intro"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#9C6B43]/40 bg-[#EFE4D4] text-[#6B4E35]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full bg-[#A64B2A] px-4 py-2 text-center text-xs text-[#FAF4EB] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: AERIAL STONE-VILLAGE & OLIVE TERRACES OPENER
          ============================================================ */}
      {!villageEntered ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-between overflow-hidden bg-[#2E251E] px-6 py-10 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={LIWAN_ASSETS.villageSunset}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={LIWAN_ASSETS.villageSunset}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2E251E]/65 via-transparent to-[#2E251E]/90" />

          <div className="relative z-10 space-y-2 pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D9C4]/45 bg-[#352C24]/65 px-4 py-1 text-[10px] tracking-[0.26em] text-[#F5E9D6] uppercase backdrop-blur-sm">
              <Sun className="h-3 w-3 text-[#E2975F]" />
              {isAr ? "قرية الحجر وتراسات الزيتون" : "STONE VILLAGE & OLIVE TERRACES"}
            </span>
          </div>

          {/* Contemporary Stone & Terracotta Tablet */}
          <div className="relative z-10 w-full max-w-xs rounded-2xl border border-[#E7D9C4]/45 bg-[#FAF4EB]/92 p-6 text-[#352C24] shadow-[0_24px_55px_rgba(0,0,0,0.45)] backdrop-blur-md">
            <p className="text-[10px] tracking-[0.24em] text-[#A64B2A] uppercase">
              {displayHosts}
            </p>
            <h1 className="mt-2 text-3xl font-light tracking-wide text-[#352C24]">
              {displayHeadline}
            </h1>
            <div className="mx-auto my-3 h-0.5 w-14 bg-[#C96A2E]" />
            <p className="text-xs font-medium text-[#6B725D]">{displayDate}</p>
            <button
              type="button"
              onClick={handleEnterVillage}
              style={{ backgroundColor: terracotta }}
              className="liwan-motion mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold tracking-wider text-[#FAF4EB] shadow-md transition hover:opacity-95"
            >
              {isAr ? "ادخل القرية الحجرية" : "ENTER THE VILLAGE"}
            </button>
          </div>
        </div>
      ) : (
        <div>
          {/* ============================================================
              AERIAL FILM OPENER (10s)
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#9C6B43]/30 bg-[#2C231C] px-4 py-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.24em] text-[#E7D9C4] uppercase">
                <span>{isAr ? "جولة جوية · تراسات الزيتون" : "AERIAL OVERFLIGHT"}</span>
                <span>00:10</span>
              </div>
              <div className="relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-xl border border-[#C96A2E]/45 shadow-2xl">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={LIWAN_ASSETS.villageSunset}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C231C]/75 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#FAF4EB] px-3.5 py-1.5 text-[11px] font-semibold text-[#352C24]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FAF4EB]/40 bg-[#2C231C]/75 text-[#FAF4EB]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="rounded-full border border-[#FAF4EB]/35 bg-[#2C231C]/75 px-3 py-1.5 text-[10px] text-[#FAF4EB]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: CONTEMPORARY STONE PLAQUE & TERRACE CEREMONY
              ============================================================ */}
          <section className="sandstone-bg border-b border-[#9C6B43]/30 px-5 py-11">
            <div className="mx-auto max-w-sm rounded-2xl border-2 border-[#C8B296] bg-[#FAF4EB] p-5 text-center shadow-sm">
              <p className="text-[10px] tracking-[0.24em] text-[#A64B2A] uppercase">
                {displayHosts}
              </p>
              <h2 className="mt-1.5 text-3xl font-light text-[#352C24]">{displayHeadline}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#6B725D]">{displayPoem}</p>
            </div>
            <div className="mt-5 overflow-hidden rounded-xl border border-[#C8B296] shadow-md">
              <img
                src={customPhotoUrl || LIWAN_ASSETS.terraceCeremony}
                alt={isAr ? "مراسم التراس الحجري" : "Stone terrace ceremony"}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.2] w-full object-cover"
              />
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: TERRACOTTA POTTERY DISC COUNTDOWN
              ============================================================ */}
          <section className="border-b border-[#9C6B43]/30 bg-[#8F3F22] px-5 py-10 text-center text-[#FAF4EB]">
            <p className="text-[10px] tracking-[0.28em] text-[#F2D9C2] uppercase">
              {isAr ? "قرص الفخار والتيراكوتا" : "TERRACOTTA SUNDIAL"}
            </p>
            <p className="mt-1 mb-6 text-sm font-light">{displayDate}</p>

            {/* Concentric clay disc layout */}
            <div className="mx-auto grid max-w-xs grid-cols-2 gap-3">
              {[
                { val: countdown.days, label: isAr ? "يوم" : "DAYS" },
                { val: countdown.hours, label: isAr ? "ساعة" : "HOURS" },
                { val: countdown.minutes, label: isAr ? "دقيقة" : "MINS" },
                { val: countdown.seconds, label: isAr ? "ثانية" : "SECS" },
              ].map((u) => (
                <div
                  key={u.label}
                  className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#E7C6A5]/65 bg-[#6E2D16] shadow-[inset_0_2px_10px_rgba(0,0,0,0.3)]"
                >
                  <span className="text-3xl font-light text-[#FAF4EB] tabular-nums">
                    {mounted ? String(u.val).padStart(2, "0") : "--"}
                  </span>
                  <span className="mt-0.5 text-[9px] tracking-[0.24em] text-[#F2D9C2]">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: ARCHITECTURAL TERRACE JOURNEY (ASYMMETRIC)
              ============================================================ */}
          <section className="space-y-9 border-b border-[#9C6B43]/30 bg-[#FAF4EB] px-5 py-12">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#A64B2A] uppercase">
                {isAr ? "رحلة عبر التراسات والممرات" : "ACROSS THE TERRACES"}
              </p>
              <h3 className="mt-1 text-xl font-light text-[#352C24]">
                {isAr ? "الحجر والفخار والزيتون" : "Stone, Clay & Olive"}
              </h3>
            </div>

            {/* Stepped masonry pair (NOT a symmetric grid) */}
            <div className="grid grid-cols-12 items-start gap-3">
              <div className="col-span-7">
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(TERRACE_PHOTOS.bride!)}
                  className="block w-full overflow-hidden rounded-lg border border-[#C8B296] shadow-md"
                >
                  <img
                    src={LIWAN_ASSETS.brideAmphora}
                    alt={isAr ? "العروس بجانب الجرار الفخارية" : "Bride with amphorae"}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.6] w-full object-cover"
                  />
                </button>
              </div>
              <div className="col-span-5 pt-10">
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(TERRACE_PHOTOS.groom!)}
                  className="block w-full overflow-hidden rounded-lg border border-[#C8B296] shadow-md"
                >
                  <img
                    src={LIWAN_ASSETS.groomAlley}
                    alt={isAr ? "العريس في زقاق القرية" : "Groom in stone alley"}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.3] w-full object-cover object-top"
                  />
                </button>
                <p className="mt-2 text-[10px] leading-relaxed text-[#6B725D]">
                  {isAr ? "أقواس حجرية وفوانيس النحاس العتيق." : "Warm limestone arches & copper lanterns."}
                </p>
              </div>
            </div>

            {/* Wide stone bridge crossing */}
            <button
              type="button"
              onClick={() => setLightboxPhoto(TERRACE_PHOTOS.bridge!)}
              className="block w-full overflow-hidden rounded-xl border border-[#C8B296] shadow-md"
            >
              <img
                src={LIWAN_ASSETS.stoneBridge}
                alt={isAr ? "جسر الحجر بين تراسات الزيتون" : "Stone bridge across olive terraces"}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3.2] w-full object-cover"
              />
            </button>

            {/* Coffee at the limestone table */}
            <div className="overflow-hidden rounded-xl border border-[#C8B296] bg-[#F3EAE0] p-2">
              <button
                type="button"
                onClick={() => setLightboxPhoto(TERRACE_PHOTOS.table!)}
                className="block w-full overflow-hidden rounded-lg"
              >
                <img
                  src={LIWAN_ASSETS.coupleTable}
                  alt={isAr ? "قهوة الصباح على طاولة الحجر" : "Couple at limestone coffee table"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/3.6] w-full object-cover"
                />
              </button>
              <div className="flex items-center justify-between px-2 pt-2.5 pb-1 text-xs text-[#6B4E35]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Coffee className="h-3.5 w-3.5 text-[#A64B2A]" />
                  {isAr ? "استراحة على شرفة القرية" : "Morning Coffee on the Terrace"}
                </span>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 5: POTTERY, OLIVE & LINEN DETAILS
              ============================================================ */}
          <section className="sandstone-bg border-b border-[#9C6B43]/30 px-5 py-11">
            <div className="overflow-hidden rounded-2xl border border-[#C8B296] bg-[#FAF4EB] shadow-sm">
              <button
                type="button"
                onClick={() => setLightboxPhoto(TERRACE_PHOTOS.rings!)}
                className="block w-full"
              >
                <img
                  src={LIWAN_ASSETS.ringsClay}
                  alt={isAr ? "الخواتم داخل إناء الفخار" : "Gold rings in ceramic clay bowl"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#D6C3A5] bg-[#F2E8D9] p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#A64B2A]" />
                    <p className="text-[10px] text-[#6B725D]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#352C24]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#D6C3A5] bg-[#F2E8D9] p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#A64B2A]" />
                    <p className="text-[10px] text-[#6B725D]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#352C24]">{displayTime}</p>
                  </div>
                </div>

                {/* Earthy Swatches */}
                <div className="flex items-center justify-between rounded-xl border border-[#D6C3A5] bg-[#F2E8D9] px-4 py-3">
                  <span className="text-[11px] font-medium text-[#352C24]">
                    {isAr ? "ألوان القرية" : "Village Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#A64B2A", "#C96A2E", "#6B725D", "#D6C3A5", "#FAF4EB"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#352C24]/25"
                        title={c}
                      />
                    ))}
                  </div>
                </div>

                <AddToCalendar
                  title={displayHeadline}
                  description={displayPoem}
                  location={`${displayVenue}, ${displayCity}`}
                  startDateTime={eventDate}
                  primaryColor={terracotta}
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: CONTOUR TERRACE STONE TRAIL MAP
              ============================================================ */}
          <section className="border-b border-[#9C6B43]/30 bg-[#352C24] px-5 py-10 text-[#FAF4EB]">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#E7C6A5] uppercase">
                {isAr ? "مخطط المسار بين التراسات" : "TERRACE CONTOUR MAP"}
              </p>
              <h3 className="mt-1 text-lg font-light">{displayVenue}</h3>
              <p className="text-xs text-[#D6C3A5]">{displayCity}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#9C6B43]/60 bg-[#2C241D]">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `مخطط ${displayVenue}` : `Contour map to ${displayVenue}`}
              >
                <rect width="360" height="200" fill="#2A221B" />
                {/* Topographic contour lines */}
                <g fill="none" stroke="#6B725D" strokeOpacity="0.45" strokeWidth="1.2">
                  <path d="M-10 175 Q95 140 185 155 T370 115" />
                  <path d="M-10 140 Q105 95 200 120 T370 80" />
                  <path d="M-10 95 Q115 55 215 80 T370 40" />
                </g>
                {/* Stone trail */}
                <path
                  d="M36 168 L112 132 L212 96 L306 58"
                  fill="none"
                  stroke="#D6C3A5"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                />
                <circle cx="36" cy="168" r="5" fill="#D6C3A5" />
                <circle cx="112" cy="132" r="5" fill="#6B725D" />
                <circle cx="212" cy="96" r="5" fill="#C96A2E" />
                <circle cx="306" cy="58" r="18" fill="#A64B2A" fillOpacity="0.3" />
                <circle cx="306" cy="58" r="8" fill="#C96A2E" stroke="#FAF4EB" strokeWidth="2" />
                <text x="36" y="185" textAnchor="middle" fill="#D6C3A5" fontSize="9">{isAr ? "الزقاق" : "Alley"}</text>
                <text x="112" y="150" textAnchor="middle" fill="#D6C3A5" fontSize="9">{isAr ? "الجسر" : "Bridge"}</text>
                <text x="212" y="114" textAnchor="middle" fill="#D6C3A5" fontSize="9">{isAr ? "التراس" : "Terrace"}</text>
                <text x="306" y="34" textAnchor="middle" fill="#FAF4EB" fontSize="9" fontWeight="bold">{isAr ? "السطح" : "Rooftop"}</text>
              </svg>
              <div className="flex items-center justify-between border-t border-[#9C6B43]/35 bg-[#3B3026] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FAF4EB]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E7C6A5]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#A64B2A] px-3.5 py-1.5 text-[11px] font-medium text-[#FAF4EB]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: CREAM PAPER GUEST CARD RSVP WITH COPPER SEAL
              ============================================================ */}
          <section className="sandstone-bg border-b border-[#9C6B43]/30 px-5 py-12">
            <div className="relative mx-auto max-w-md rounded-xl border border-[#C8B296] bg-[#FCF7EF] p-6 shadow-[0_20px_50px_rgba(53,44,36,0.16)]">
              <div className="copper-seal mx-auto -mt-11 mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FCF7EF] text-[#FAF4EB] shadow-lg">
                <Award className="h-6 w-6" />
              </div>

              {rsvpConfirmed ? (
                <div className="space-y-3 py-2 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-[#6B725D]" />
                  <h4 className="text-base font-semibold text-[#352C24]">
                    {attendance === "yes"
                      ? isAr ? "تم اعتماد بطاقتك بالختم النحاسي" : "Guest Card Sealed in Copper"
                      : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Your Reply"}
                  </h4>
                  <p className="text-xs text-[#6B725D]">
                    {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                  </p>
                  <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#C8B296] bg-[#F2E8D9] px-4 py-2 font-mono text-xs text-[#352C24]">
                    <QrCode className="h-4 w-4 text-[#A64B2A]" />
                    <span>{passCode}</span>
                  </div>
                  <div className="flex justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRsvpConfirmed(false)}
                      className="rounded-full border border-[#9C6B43]/50 px-4 py-1.5 text-[11px] text-[#6B4E35]"
                    >
                      {isAr ? "تعديل" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#A64B2A] px-4 py-1.5 text-[11px] font-medium text-[#FAF4EB]"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                      {isAr ? "مشاركة" : "Share"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                  <div className="text-center">
                    <p className="text-[10px] tracking-[0.24em] text-[#9C6B43] uppercase">
                      {isAr ? "بطاقة ضيف · ختم نحاسي" : "COPPER-SEALED GUEST CARD"}
                    </p>
                    <h3 className="mt-1 text-lg font-medium text-[#352C24]">
                      {isAr ? "تأكيد الحضور إلى ليوان الزيتون" : "RSVP to Liwan Heritage"}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttendance("yes")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs transition ${
                        attendance === "yes"
                          ? "border-[#A64B2A] bg-[#A64B2A]/10 font-medium text-[#8F3F22]"
                          : "border-[#C8B296] bg-[#F5EDE1] text-[#6B725D]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      {isAr ? "سأحضر" : "Attending"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("no")}
                      className={`rounded-lg border py-2 text-xs transition ${
                        attendance === "no"
                          ? "border-[#A64B2A] bg-[#A64B2A]/10 font-medium text-[#8F3F22]"
                          : "border-[#C8B296] bg-[#F5EDE1] text-[#6B725D]"
                      }`}
                    >
                      {isAr ? "أعتذر" : "Declining"}
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكريم" : "Your Full Name"}
                    className="w-full rounded-lg border border-[#C8B296] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#352C24] placeholder-[#9B8B77] outline-none focus:border-[#A64B2A]"
                  />

                  {attendance === "yes" && (
                    <div className="flex items-center justify-between rounded-lg border border-[#C8B296] bg-[#F5EDE1] px-3.5 py-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#352C24]">
                        <Users className="h-3.5 w-3.5 text-[#A64B2A]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#9C6B43] text-xs"
                        >
                          -
                        </button>
                        <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#9C6B43] text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "كلمة للعروسين (اختياري)" : "A note for the couple (optional)"}
                    className="w-full resize-none rounded-lg border border-[#C8B296] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#352C24] placeholder-[#9B8B77] outline-none focus:border-[#A64B2A]"
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="copper-seal flex-1 rounded-full py-2.5 text-xs font-semibold text-[#FAF4EB] shadow-md transition hover:opacity-95"
                    >
                      {isAr ? "اعتماد بطاقة الضيف" : "Seal Guest Card"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label={isAr ? "مشاركة" : "Share"}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9C6B43]/50 bg-[#F5EDE1] text-[#6B4E35]"
                    >
                      {copiedLink ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 8: SUNSET ROOFTOP DINNER FINALE
              ============================================================ */}
          <section className="bg-[#2E251E] px-5 py-14 text-center text-[#FAF4EB]">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border border-[#C96A2E]/45 shadow-2xl">
              <img
                src={LIWAN_ASSETS.rooftopDinner}
                alt={isAr ? "حفل العشاء فوق السطح وقت الغروب" : "Sunset rooftop dinner"}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#261E18]/92 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-6 space-y-2">
                <p className="text-[10px] tracking-[0.26em] text-[#E7C6A5] uppercase">
                  {isAr ? "ختام الأمسية · سطح الغروب" : "SUNSET ROOFTOP FINALE"}
                </p>
                <h4 className="text-2xl font-light text-[#FAF4EB]">{displayHeadline}</h4>
                <p className="text-xs text-[#E7D9C4]">{displayDate}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="rounded-full bg-[#FAF4EB] px-5 py-2 text-[11px] font-semibold text-[#352C24]"
                  >
                    {isAr ? "العودة إلى القرية" : "Back to Village"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.26em] text-[#C96A2E]/75 uppercase">
              INVAILIX · LIWAN OLIVE HERITAGE
            </p>
          </section>
        </div>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
            onClick={() => setLightboxPhoto(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C8B296]/50 bg-[#2E251E] text-[#FAF4EB]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="max-h-[90vh] max-w-md overflow-hidden rounded-2xl border border-[#C8B296]/50 bg-[#2E251E]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#9C6B43]/30 p-4 text-center text-[#FAF4EB]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#E7C6A5]">
                  {isAr ? lightboxPhoto.subAr : lightboxPhoto.subEn}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
