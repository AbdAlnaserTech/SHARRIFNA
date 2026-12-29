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
  Flower2,
  Flame,
  Droplets,
  Stamp,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface BustanFloralStoryShowcaseProps {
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

interface BustanPhoto {
  id: string;
  src: string;
  labelAr: string;
  labelEn: string;
  subAr: string;
  subEn: string;
}

const BUSTAN_ASSETS = {
  gateWax: "/images/templates/bustan-floral/bustan-gate-wax.webp",
  groomFountain: "/images/templates/bustan-floral/bustan-groom-fountain.webp",
  brideArch: "/images/templates/bustan-floral/bustan-bride-arch.webp",
  oliveCouple: "/images/templates/bustan-floral/bustan-olive-couple.webp",
  pergolaWalk: "/images/templates/bustan-floral/bustan-pergola-walk.webp",
  ringsWax: "/images/templates/bustan-floral/bustan-rings-wax.webp",
  dinnerCandles: "/images/templates/bustan-floral/bustan-dinner-candles.webp",
  sunsetTerrace: "/images/templates/bustan-floral/bustan-sunset-terrace.webp",
} as const;

const BUSTAN_ALBUM: BustanPhoto[] = [
  {
    id: "gate",
    src: BUSTAN_ASSETS.gateWax,
    labelAr: "البوابة الحديدية والختم الأحمر",
    labelEn: "The Wax-Sealed Iron Gate",
    subAr: "بداية الدخول إلى البستان القديم بين ورود العاج والقرمزي",
    subEn: "Wrought-iron estate doors sealed with crimson botanical wax",
  },
  {
    id: "bride-arch",
    src: BUSTAN_ASSETS.brideArch,
    labelAr: "العروس عند القوس الحجري",
    labelEn: "Bride Beneath the Stone Arch",
    subAr: "لحظة هادئة وسط اللبلاب والورود البرية",
    subEn: "Framed by mossy limestone and wild ivory roses",
  },
  {
    id: "groom-fountain",
    src: BUSTAN_ASSETS.groomFountain,
    labelAr: "العريس قرب النافورة",
    labelEn: "Groom by the Stone Fountain",
    subAr: "خرير الماء وضوء الشمس بين أشجار الزيتون",
    subEn: "Sunlit olive canopy beside the antique garden fountain",
  },
  {
    id: "olive-couple",
    src: BUSTAN_ASSETS.oliveCouple,
    labelAr: "تحت شجرة الزيتون العتيقة",
    labelEn: "Under the Ancient Olive Tree",
    subAr: "أكاليل الزهور العاجية تتدلى مع أشعة الغروب",
    subEn: "Cascading floral garlands glowing in golden sunbeams",
  },
  {
    id: "pergola-walk",
    src: BUSTAN_ASSETS.pergolaWalk,
    labelAr: "ممر العريشة والبتلات",
    labelEn: "The Rose Pergola Walk",
    subAr: "خطوات مشتركة فوق الحجر الدافئ وسط البتلات المتطايرة",
    subEn: "Walking hand in hand along the stone arbor path",
  },
  {
    id: "rings-wax",
    src: BUSTAN_ASSETS.ringsWax,
    labelAr: "الخواتم والختم الشمعي",
    labelEn: "Rings & Crimson Wax Seal",
    subAr: "ورق يدوي عتيق، غصن زيتون وختم نحاسي",
    subEn: "Handmade parchment, olive sprig, and brass wax stamp",
  },
  {
    id: "sunset-terrace",
    src: BUSTAN_ASSETS.sunsetTerrace,
    labelAr: "شرفة الغروب الحجرية",
    labelEn: "The Sunset Stone Terrace",
    subAr: "إطلالة البستان الكاملة قبل بدء الاحتفال",
    subEn: "Terraced olive hillside welcoming the golden hour",
  },
  {
    id: "dinner-candles",
    src: BUSTAN_ASSETS.dinnerCandles,
    labelAr: "مأدبة العشاء بالشموع",
    labelEn: "Candlelit Garden Supper",
    subAr: "طاولات خشبية دافئة تحت الأضواء المعلقة والأشجار",
    subEn: "Long timber tables glowing softly beneath evening lights",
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

export function BustanFloralStoryShowcase({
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
  cityAr = "جدة، المملكة العربية السعودية",
  cityEn = "Jeddah, Saudi Arabia",
  eventDate,
  dateStrAr = "8 مايو 2027",
  dateStrEn = "May 8, 2027",
  timeStrAr = "08:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_bustan_floral_story.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: BustanFloralStoryShowcaseProps) {
  const isAr = locale === "ar";
  const waxColor = accentColor || "#8B1E2B";
  const isTablet = viewportMode === "tablet";

  const [gateOpened, setGateOpened] = useState(false);
  const [gateSwinging, setGateSwinging] = useState(false);
  const [showVideoIntro, setShowVideoIntro] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [walkTab, setWalkTab] = useState<"olive" | "pergola">("olive");
  const [lightboxPhoto, setLightboxPhoto] = useState<BustanPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP wax-sealed letter state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSealed, setRsvpSealed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Gentle garden ambience Web Audio (user-initiated)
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

      const scale = [220.0, 261.63, 293.66, 329.63, 392.0, 329.63];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = scale[idx % scale.length] ?? 261.63;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.45);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.9);
      };
      playTone();
      musicTimerRef.current = window.setInterval(playTone, 2200);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleOpenGate = () => {
    setGateSwinging(true);
    window.setTimeout(() => {
      setGateOpened(true);
      setGateSwinging(false);
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 620);
  };

  const handleReplayGate = () => {
    setGateOpened(false);
    setShowVideoIntro(true);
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
        : "https://invailix.vercel.app/templates/bustan-floral";
    const shareTitle = isAr ? `${headlineAr} — بستان` : `${headlineEn} — Bustan Floral Story`;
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
      setShareToast(isAr ? "تم نسخ رابط دعوة البستان" : "Bustan invitation link copied");
      window.setTimeout(() => {
        setCopiedLink(false);
        setShareToast(null);
      }, 2400);
    } catch {
      setShareToast(isAr ? "انسخ الرابط من المتصفح" : "Copy link from browser");
      window.setTimeout(() => setShareToast(null), 2400);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setRsvpSealed(true);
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
  const waxPassCode = `BUS-2027-${String((guestCount * 97 + guestName.length * 13) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#B49257]/40 bg-[#1B2A1D] text-[#FBF7F0] shadow-[0_30px_90px_rgba(12,20,13,0.65)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .bustan-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .stone-grain {
          background-image:
            radial-gradient(rgba(180,146,87,0.12) 1px, transparent 1px),
            linear-gradient(180deg, #EFE7D8 0%, #E1D4BE 100%);
          background-size: 16px 16px, 100% 100%;
        }
        .wax-seal-btn {
          background: radial-gradient(circle at 32% 28%, #C33748 0%, #8B1E2B 58%, #581018 100%);
        }
      `}</style>

      {/* Top Botanical Stone Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#B49257]/25 bg-[#19261B]/90 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[11px] tracking-[0.2em] text-[#D8C7A8] uppercase">
          <Leaf className="h-3.5 w-3.5 text-[#9BB082]" />
          <span>{isAr ? "بستان الورد" : "BUSTAN GARDEN"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#B49257]/40 bg-[#243626] text-[#E6DCCB] transition hover:bg-[#334A36]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#B49257]/40 bg-[#243626] px-2.5 py-1 text-[10px] font-medium text-[#FBF7F0] transition hover:bg-[#334A36]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayGate}
            aria-label={isAr ? "إعادة البوابة" : "Replay gate"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#B49257]/40 bg-[#243626] text-[#E6DCCB] transition hover:bg-[#334A36]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {shareToast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full border border-[#B49257]/55 bg-[#1B2A1D]/95 px-4 py-2 text-center text-xs text-[#FBF7F0] shadow-xl">
          {shareToast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: WROUGHT-IRON GARDEN GATE & CRIMSON WAX SEAL OPENER
          ============================================================ */}
      {!gateOpened ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-center overflow-hidden bg-[#172318] px-6 py-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={BUSTAN_ASSETS.gateWax}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={BUSTAN_ASSETS.gateWax}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#162217]/70 via-[#162217]/25 to-[#162217]/88" />

          {/* Left wrought-iron gate door */}
          <div
            className={`bustan-motion pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-left border-e-2 border-[#B49257]/50 bg-[linear-gradient(90deg,rgba(20,30,21,0.52)_0%,rgba(28,39,28,0.22)_100%)] transition-transform duration-700 ${
              gateSwinging ? "-translate-x-full opacity-0" : "translate-x-0"
            }`}
          >
            <div className="grid h-full grid-cols-4 opacity-50">
              <div className="border-e border-[#1E241C]/80" />
              <div className="border-e border-[#1E241C]/80" />
              <div className="border-e border-[#1E241C]/80" />
              <div />
            </div>
          </div>

          {/* Right wrought-iron gate door */}
          <div
            className={`bustan-motion pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-right border-s-2 border-[#B49257]/50 bg-[linear-gradient(270deg,rgba(20,30,21,0.52)_0%,rgba(28,39,28,0.22)_100%)] transition-transform duration-700 ${
              gateSwinging ? "translate-x-full opacity-0" : "translate-x-0"
            }`}
          >
            <div className="grid h-full grid-cols-4 opacity-50">
              <div className="border-e border-[#1E241C]/80" />
              <div className="border-e border-[#1E241C]/80" />
              <div className="border-e border-[#1E241C]/80" />
              <div />
            </div>
          </div>

          {/* Gate typography */}
          <div className="relative z-10 mb-8 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DCCB]/45 bg-[#1B2A1D]/75 px-4 py-1 text-[10px] tracking-[0.25em] text-[#E6DCCB] uppercase backdrop-blur-sm">
              <Flower2 className="h-3 w-3 text-[#C94B5A]" />
              {isAr ? "بوابة البستان العتيق" : "OLD ESTATE GARDEN GATE"}
            </span>
            <h1 className="pt-2 text-3xl font-light tracking-wide text-[#FBF7F0] drop-shadow-lg">
              {displayHeadline}
            </h1>
            <p className="text-xs text-[#E6DCCB]/95">{displayDate}</p>
          </div>

          {/* Crimson Wax Seal Button */}
          <button
            type="button"
            onClick={handleOpenGate}
            style={{ backgroundColor: waxColor }}
            className={`bustan-motion wax-seal-btn group relative z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#E6DCCB]/55 text-[#FBF7F0] shadow-[0_18px_45px_rgba(0,0,0,0.65),0_0_0_7px_rgba(139,30,43,0.28)] transition-all duration-300 hover:scale-105 ${
              gateSwinging ? "scale-75 rotate-12 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <Stamp className="mb-1 h-5 w-5 text-[#F2D5D8] transition-transform duration-300 group-hover:-rotate-12" />
            <span className="text-[11px] font-semibold tracking-wider">
              {isAr ? "اكسر الختم" : "BREAK SEAL"}
            </span>
          </button>

          <p className="relative z-10 mt-8 max-w-xs text-[11px] leading-relaxed text-[#FBF7F0]/90">
            {isAr
              ? "اضغط على الختم الشمعي القرمزي لفتح البوابة الحديدية والدخول إلى البستان"
              : "Tap the crimson wax seal to swing open the iron gate into the garden"}
          </p>
        </div>
      ) : (
        <div>
          {/* ============================================================
              10-SECOND IRON GATE & WAX SEAL VIDEO OPENER
              ============================================================ */}
          {heroVideoUrl && showVideoIntro && (
            <section className="relative overflow-hidden border-b border-[#B49257]/30 bg-[#121D14]">
              <div className="relative mx-auto aspect-[9/14] w-full max-w-[430px] overflow-hidden">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={BUSTAN_ASSETS.gateWax}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B2A1D] via-transparent to-[#1B2A1D]/45" />

                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full border border-[#E6DCCB]/50 bg-[#1B2A1D]/80 px-3.5 py-2 text-[11px] font-medium text-[#FBF7F0] backdrop-blur-md"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo
                        ? isAr ? "إيقاف" : "Pause"
                        : isAr ? "تشغيل الفيديو" : "Play Film"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم أو تشغيل الصوت" : "Toggle sound"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DCCB]/40 bg-[#1B2A1D]/80 text-[#E6DCCB] backdrop-blur-md"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideoIntro(false)}
                    className="rounded-full border border-[#E6DCCB]/35 bg-[#1B2A1D]/75 px-3 py-1.5 text-[10px] text-[#FBF7F0]/90 backdrop-blur-md"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: COUPLE NAMES INSIDE THE STONE ARCH
              ============================================================ */}
          <section className="stone-grain border-b border-[#B49257]/35 px-5 py-12 text-[#263224]">
            <div className="mx-auto max-w-sm">
              {/* Limestone Arch Frame */}
              <div className="relative rounded-t-[999px] rounded-b-xl border-[6px] border-[#C9BCAA] bg-[#E8DEC9] p-2 shadow-[0_22px_55px_rgba(31,48,33,0.25),inset_0_0_0_1px_rgba(139,30,43,0.22)]">
                {/* Keystone ornament */}
                <div className="absolute -top-3 left-1/2 z-20 flex h-6 w-10 -translate-x-1/2 items-center justify-center rounded-b-md border border-[#9E8869] bg-[#DFD2BA] shadow">
                  <Leaf className="h-3.5 w-3.5 text-[#5A6B4A]" />
                </div>

                <div className="relative aspect-[3/4.2] overflow-hidden rounded-t-[999px] rounded-b-lg">
                  <img
                    src={customPhotoUrl || BUSTAN_ASSETS.sunsetTerrace}
                    alt={displayHeadline}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#19261B]/92 via-[#19261B]/25 to-transparent" />
                  <div className="absolute inset-x-4 bottom-6 text-center text-[#FBF7F0]">
                    <p className="text-[10px] tracking-[0.22em] text-[#E6DCCB]/90 uppercase">
                      {displayHosts}
                    </p>
                    <h2 className="mt-1.5 text-3xl font-light tracking-wide text-[#FBF7F0] drop-shadow">
                      {displayHeadline}
                    </h2>
                    <div className="mx-auto my-3 flex items-center justify-center gap-2">
                      <span className="h-px w-10 bg-[#B49257]" />
                      <span className="h-2 w-2 rounded-full bg-[#A52836]" />
                      <span className="h-px w-10 bg-[#B49257]" />
                    </div>
                    <p className="text-xs leading-relaxed text-[#FBF7F0]/90">{displayPoem}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: SEPARATE BRIDE & GROOM BOTANICAL PORTRAITS
              (Asymmetric organic botanical leaf frames)
              ============================================================ */}
          <section className="space-y-9 border-b border-[#B49257]/30 bg-[#1F3021] px-5 py-12">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#C8B088] uppercase">
                {isAr ? "رحلة داخل البستان" : "JOURNEY THROUGH THE ESTATE"}
              </p>
              <h3 className="mt-1 text-xl font-light text-[#FBF7F0]">
                {isAr ? "القوس الحجري والنافورة" : "Stone Arch & Fountain"}
              </h3>
            </div>

            {/* Separate Chapter: Bride by the Stone Arch */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setLightboxPhoto(BUSTAN_ALBUM[1]!)}
                className="block w-full overflow-hidden rounded-[3rem_0.75rem_3rem_0.75rem] border-2 border-[#B49257]/55 bg-[#2A3E2B] p-1.5 text-start shadow-[0_20px_45px_rgba(0,0,0,0.45)] transition hover:border-[#E6DCCB]"
              >
                <img
                  src={BUSTAN_ASSETS.brideArch}
                  alt={isAr ? "العروس عند القوس الحجري" : "Bride by the stone arch"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.2] w-full rounded-[2.6rem_0.5rem_2.6rem_0.5rem] object-cover"
                />
              </button>
              <div className="flex items-center justify-between px-1">
                <div>
                  <p className="text-sm font-medium text-[#FBF7F0]">
                    {isAr ? "الفصل الأول · العروس عند القوس" : "Chapter I · The Stone Arch"}
                  </p>
                  <p className="text-[11px] text-[#C8D1BA]">
                    {isAr ? "بين أغصان اللبلاب والورود العاجية البرية" : "Amidst ivy and wild ivory blossoms"}
                  </p>
                </div>
                <Flower2 className="h-5 w-5 shrink-0 text-[#B49257]" />
              </div>
            </div>

            {/* Separate Chapter: Groom by the Fountain */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => setLightboxPhoto(BUSTAN_ALBUM[2]!)}
                className="block w-full overflow-hidden rounded-[0.75rem_3rem_0.75rem_3rem] border-2 border-[#B49257]/55 bg-[#2A3E2B] p-1.5 text-start shadow-[0_20px_45px_rgba(0,0,0,0.45)] transition hover:border-[#E6DCCB]"
              >
                <img
                  src={BUSTAN_ASSETS.groomFountain}
                  alt={isAr ? "العريس قرب النافورة" : "Groom beside the fountain"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.2] w-full rounded-[0.5rem_2.6rem_0.5rem_2.6rem] object-cover"
                />
              </button>
              <div className="flex items-center justify-between px-1">
                <div>
                  <p className="text-sm font-medium text-[#FBF7F0]">
                    {isAr ? "الفصل الثاني · العريس قرب النافورة" : "Chapter II · The Stone Fountain"}
                  </p>
                  <p className="text-[11px] text-[#C8D1BA]">
                    {isAr ? "همس الماء وظلال شجر الزيتون العتيق" : "Whispering water beneath olive shade"}
                  </p>
                </div>
                <Droplets className="h-5 w-5 shrink-0 text-[#9BB082]" />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: INTERACTIVE WALK — OLIVE TREE & PERGOLA
              ============================================================ */}
          <section className="stone-grain border-b border-[#B49257]/35 px-5 py-11 text-[#263224]">
            <div className="mb-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setWalkTab("olive")}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  walkTab === "olive"
                    ? "bg-[#1F3021] text-[#FBF7F0] shadow"
                    : "border border-[#5A6B4A]/45 text-[#3B4B34]"
                }`}
              >
                {isAr ? "تحت شجرة الزيتون" : "Olive Canopy"}
              </button>
              <button
                type="button"
                onClick={() => setWalkTab("pergola")}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  walkTab === "pergola"
                    ? "bg-[#1F3021] text-[#FBF7F0] shadow"
                    : "border border-[#5A6B4A]/45 text-[#3B4B34]"
                }`}
              >
                {isAr ? "ممر العريشة" : "Rose Pergola"}
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxPhoto(walkTab === "olive" ? BUSTAN_ALBUM[3]! : BUSTAN_ALBUM[4]!)
              }
              className="block w-full overflow-hidden rounded-2xl border-2 border-[#B49257]/60 bg-[#FBF7F0] p-2 shadow-[0_18px_40px_rgba(31,48,33,0.18)]"
            >
              <img
                src={walkTab === "olive" ? BUSTAN_ASSETS.oliveCouple : BUSTAN_ASSETS.pergolaWalk}
                alt={walkTab === "olive" ? (isAr ? "تحت شجرة الزيتون" : "Olive tree couple") : (isAr ? "ممر العريشة" : "Pergola walk")}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full rounded-xl object-cover"
              />
              <div className="px-2 pt-3 pb-1 text-center">
                <p className="text-sm font-medium text-[#1F3021]">
                  {walkTab === "olive"
                    ? isAr ? "أكاليل الزهور وأشعة الشمس" : "Garlands & Golden Sunbeams"
                    : isAr ? "ممر البتلات والحجر الدافئ" : "Petals Along the Stone Arbor"}
                </p>
              </div>
            </button>
          </section>

          {/* ============================================================
              CHAPTER 5: STONE & OAK GARDEN PLAQUE COUNTDOWN
              ============================================================ */}
          <section className="border-b border-[#B49257]/30 bg-[#18251A] px-5 py-10">
            <div className="relative mx-auto max-w-md rounded-2xl border-2 border-[#8F764A] bg-[linear-gradient(160deg,#4A3B2B_0%,#34291E_52%,#2A2118_100%)] p-5 text-center shadow-[0_22px_50px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(230,220,203,0.22)]">
              {/* Four brass studs */}
              <span className="absolute top-3 left-3 h-2.5 w-2.5 rounded-full bg-[#C9A86A] shadow" />
              <span className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-[#C9A86A] shadow" />
              <span className="absolute bottom-3 left-3 h-2.5 w-2.5 rounded-full bg-[#C9A86A] shadow" />
              <span className="absolute bottom-3 right-3 h-2.5 w-2.5 rounded-full bg-[#C9A86A] shadow" />

              <p className="text-[10px] tracking-[0.26em] text-[#D8C196] uppercase">
                {isAr ? "لوحة الحديقة الحجرية" : "GARDEN PLAQUE COUNTDOWN"}
              </p>
              <h3 className="mt-1 mb-5 text-base font-light text-[#FBF7F0]">
                {isAr ? "نعدّ الأيام حتى لقاء البستان" : "Counting Down to the Garden"}
              </h3>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: countdown.days, label: isAr ? "يوم" : "Days" },
                  { val: countdown.hours, label: isAr ? "ساعة" : "Hours" },
                  { val: countdown.minutes, label: isAr ? "دقيقة" : "Mins" },
                  { val: countdown.seconds, label: isAr ? "ثانية" : "Secs" },
                ].map((u) => (
                  <div
                    key={u.label}
                    className="rounded-xl border border-[#B49257]/45 bg-[#EAE0CE] px-2 py-3 text-[#263224] shadow-inner"
                  >
                    <div className="text-2xl font-semibold tabular-nums">
                      {mounted ? String(u.val).padStart(2, "0") : "--"}
                    </div>
                    <div className="mt-0.5 text-[10px] font-medium text-[#5A6B4A]">{u.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: MACRO RINGS, WAX SEAL & DETAILS
              ============================================================ */}
          <section className="stone-grain border-b border-[#B49257]/35 px-5 py-11 text-[#263224]">
            <div className="overflow-hidden rounded-2xl border border-[#B49257]/60 bg-[#FBF7F0] shadow-[0_18px_40px_rgba(31,48,33,0.16)]">
              <button
                type="button"
                onClick={() => setLightboxPhoto(BUSTAN_ALBUM[5]!)}
                className="block w-full"
              >
                <img
                  src={BUSTAN_ASSETS.ringsWax}
                  alt={isAr ? "الخواتم والختم الشمعي" : "Rings and crimson wax seal"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#D4C5AA] bg-[#F5EFE4] p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#5A6B4A]" />
                    <p className="text-[10px] text-[#5A6B4A]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#1F3021]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#D4C5AA] bg-[#F5EFE4] p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#5A6B4A]" />
                    <p className="text-[10px] text-[#5A6B4A]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#1F3021]">{displayTime}</p>
                  </div>
                </div>

                {/* Botanical swatches */}
                <div className="flex items-center justify-between rounded-xl border border-[#D4C5AA] bg-[#F5EFE4] px-4 py-3">
                  <span className="text-[11px] font-medium text-[#2F3E2B]">
                    {isAr ? "ألوان البستان" : "Garden Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#1F3021", "#5A6B4A", "#E6DCCB", "#FBF7F0", "#8B1E2B"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#1F3021]/25 shadow-sm"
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
                  primaryColor="#5A6B4A"
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: STONE GARDEN PATH MAP
              ============================================================ */}
          <section className="border-b border-[#B49257]/30 bg-[#1B2A1D] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#C8B088] uppercase">
                {isAr ? "خريطة مسار البستان" : "GARDEN STONE TRAIL"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#FBF7F0]">{displayVenue}</h3>
              <p className="text-xs text-[#C8D1BA]">{displayCity}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#B49257]/50 bg-[#253626] shadow-xl">
              <svg
                viewBox="0 0 360 220"
                className="h-52 w-full"
                role="img"
                aria-label={isAr ? `مسار ${displayVenue}` : `Garden path to ${displayVenue}`}
              >
                <rect width="360" height="220" fill="#233424" />
                {/* Soft foliage circles */}
                <circle cx="52" cy="52" r="38" fill="#1B2A1D" opacity="0.7" />
                <circle cx="305" cy="48" r="44" fill="#1B2A1D" opacity="0.65" />
                <circle cx="290" cy="176" r="42" fill="#1B2A1D" opacity="0.65" />
                <circle cx="62" cy="174" r="35" fill="#1B2A1D" opacity="0.6" />
                {/* Winding garden stone trail */}
                <path
                  d="M28 190 C90 165, 95 105, 165 110 C225 114, 240 60, 325 46"
                  fill="none"
                  stroke="#E6DCCB"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.28"
                />
                <path
                  d="M28 190 C90 165, 95 105, 165 110 C225 114, 240 60, 325 46"
                  fill="none"
                  stroke="#E6DCCB"
                  strokeWidth="4"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Stepping stone stops */}
                <circle cx="48" cy="180" r="6" fill="#C8B088" />
                <circle cx="115" cy="128" r="6" fill="#9BB082" />
                <circle cx="242" cy="84" r="6" fill="#C8B088" />
                {/* Wax seal destination pin */}
                <circle cx="315" cy="48" r="22" fill="#8B1E2B" fillOpacity="0.25" />
                <circle cx="315" cy="48" r="10" fill="#8B1E2B" stroke="#FBF7F0" strokeWidth="2" />
                {/* Labels */}
                <text x="48" y="204" textAnchor="middle" fill="#E6DCCB" fontSize="9">
                  {isAr ? "البوابة" : "Gate"}
                </text>
                <text x="115" y="150" textAnchor="middle" fill="#E6DCCB" fontSize="9">
                  {isAr ? "النافورة" : "Fountain"}
                </text>
                <text x="242" y="106" textAnchor="middle" fill="#E6DCCB" fontSize="9">
                  {isAr ? "القوس" : "Arch"}
                </text>
                <text x="302" y="28" textAnchor="middle" fill="#FBF7F0" fontSize="9" fontWeight="bold">
                  {isAr ? "العشاء" : "Dinner"}
                </text>
              </svg>

              <div className="flex items-center justify-between border-t border-[#B49257]/30 bg-[#1B2A1D] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FBF7F0]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B49257]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#8B1E2B] px-3.5 py-1.5 text-[11px] font-medium text-[#FBF7F0] shadow transition hover:bg-[#A52836]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 8: CRIMSON WAX-SEALED PAPER LETTER RSVP
              ============================================================ */}
          <section className="stone-grain border-b border-[#B49257]/35 px-5 py-12 text-[#263224]">
            <div className="relative mx-auto max-w-md rounded-xl border border-[#C6B392] bg-[#FCF8F0] p-6 shadow-[0_24px_55px_rgba(31,48,33,0.2)]">
              {/* Top wax stamp emblem */}
              <div
                style={{ backgroundColor: waxColor }}
                className="wax-seal-btn mx-auto -mt-11 mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FCF8F0] text-[#FBF7F0] shadow-lg"
              >
                <Stamp className="h-6 w-6" />
              </div>

              {rsvpSealed ? (
                <div className="space-y-4 py-2 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-[#5A6B4A]" />
                  <div>
                    <h4 className="text-base font-semibold text-[#1F3021]">
                      {attendance === "yes"
                        ? isAr ? "خُتمت رسالتك بالقبول" : "Your Letter Is Sealed"
                        : isAr ? "وصلنا اعتذارك بكل ود" : "Thank You for Your Reply"}
                    </h4>
                    <p className="mt-1 text-xs text-[#5A6B4A]">
                      {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                    </p>
                  </div>
                  <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#C6B392] bg-[#F3ECDF] px-4 py-2 font-mono text-xs text-[#1F3021]">
                    <QrCode className="h-4 w-4 text-[#8B1E2B]" />
                    <span>{waxPassCode}</span>
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRsvpSealed(false)}
                      className="rounded-full border border-[#5A6B4A]/45 px-4 py-1.5 text-[11px] text-[#2F3E2B]"
                    >
                      {isAr ? "تعديل" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3021] px-4 py-1.5 text-[11px] font-medium text-[#FBF7F0]"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                      {isAr ? "مشاركة" : "Share"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <div className="text-center">
                    <p className="text-[10px] tracking-[0.24em] text-[#8B1E2B] uppercase">
                      {isAr ? "رسالة مختومة بالشمع" : "WAX-SEALED REPLY"}
                    </p>
                    <h3 className="mt-1 text-lg font-medium text-[#1F3021]">
                      {isAr ? "تأكيد الحضور إلى البستان" : "RSVP to Our Garden"}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttendance("yes")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs transition ${
                        attendance === "yes"
                          ? "border-[#8B1E2B] bg-[#8B1E2B]/10 font-medium text-[#6C1621]"
                          : "border-[#C6B392] bg-[#F6F0E4] text-[#5A6B4A]"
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
                          ? "border-[#8B1E2B] bg-[#8B1E2B]/10 font-medium text-[#6C1621]"
                          : "border-[#C6B392] bg-[#F6F0E4] text-[#5A6B4A]"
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
                    className="w-full rounded-lg border border-[#C6B392] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#1F3021] placeholder-[#8E826E] outline-none focus:border-[#5A6B4A]"
                  />

                  {attendance === "yes" && (
                    <div className="flex items-center justify-between rounded-lg border border-[#C6B392] bg-[#F6F0E4] px-3.5 py-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#2F3E2B]">
                        <Users className="h-3.5 w-3.5 text-[#5A6B4A]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#8E7D61] text-xs text-[#2F3E2B]"
                        >
                          -
                        </button>
                        <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#8E7D61] text-xs text-[#2F3E2B]"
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
                    className="w-full resize-none rounded-lg border border-[#C6B392] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#1F3021] placeholder-[#8E826E] outline-none focus:border-[#5A6B4A]"
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="wax-seal-btn flex-1 rounded-full py-2.5 text-xs font-semibold text-[#FBF7F0] shadow-md transition hover:opacity-95"
                    >
                      {isAr ? "ختم الرسالة وإرسالها" : "Seal & Send Reply"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label={isAr ? "مشاركة الدعوة" : "Share invite"}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#5A6B4A]/45 bg-[#F6F0E4] text-[#1F3021]"
                    >
                      {copiedLink ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 9: CANDLELIT GARDEN DINNER FINALE
              ============================================================ */}
          <section className="bg-[#162217] px-5 py-14 text-center">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border border-[#B49257]/55 shadow-[0_24px_65px_rgba(0,0,0,0.6)]">
              <img
                src={BUSTAN_ASSETS.dinnerCandles}
                alt={isAr ? "حفل العشاء بالشموع" : "Candlelit garden dinner"}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.2] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121B13]/92 via-[#121B13]/20 to-transparent" />
              <div className="absolute inset-x-4 bottom-6 space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DCCB]/35 bg-[#1B2A1D]/70 px-3 py-1 text-[10px] tracking-[0.22em] text-[#E6DCCB] uppercase backdrop-blur-sm">
                  <Flame className="h-3 w-3 text-[#E9B96E]" />
                  {isAr ? "عشاء تحت النجوم والشموع" : "CANDLELIT EVENING"}
                </span>
                <h4 className="text-2xl font-light text-[#FBF7F0]">{displayHeadline}</h4>
                <p className="text-xs text-[#E6DCCB]/85">{displayDate}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReplayGate}
                    className="rounded-full border border-[#E6DCCB]/55 bg-[#1B2A1D]/80 px-5 py-2 text-[11px] font-medium text-[#FBF7F0] backdrop-blur-sm transition hover:bg-[#8B1E2B]"
                  >
                    {isAr ? "إعادة فتح البوابة" : "Reopen Garden Gate"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.26em] text-[#B49257]/75 uppercase">
              INVAILIX · BUSTAN FLORAL STORY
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
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#B49257]/45 bg-[#1B2A1D]/85 text-[#FBF7F0]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="max-h-[90vh] max-w-md overflow-hidden rounded-2xl border border-[#B49257]/55 bg-[#1B2A1D]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.labelAr : lightboxPhoto.labelEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#B49257]/25 p-4 text-center text-[#FBF7F0]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPhoto.labelAr : lightboxPhoto.labelEn}
                </p>
                <p className="mt-1 text-xs text-[#C8D1BA]">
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
