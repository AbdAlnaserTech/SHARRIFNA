"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  RotateCcw,
  Copy,
  Check,
  Share2,
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  Heart,
  Play,
  Square,
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
  Scissors,
  Gem,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface SilkRibbonAtelierShowcaseProps {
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

interface AtelierFrame {
  id: string;
  src: string;
  chapterAr: string;
  chapterEn: string;
  captionAr: string;
  captionEn: string;
  subAr: string;
  subEn: string;
  tiltClass: string;
}

const SILK_ASSETS = {
  brideCloseup: "/images/templates/silk-ribbon/atelier-bride-closeup.webp",
  groomVelvet: "/images/templates/silk-ribbon/atelier-groom-velvet.webp",
  ribbonTable: "/images/templates/silk-ribbon/atelier-ribbon-table.webp",
  brideCurtains: "/images/templates/silk-ribbon/atelier-bride-curtains.webp",
  chandelierCouple: "/images/templates/silk-ribbon/atelier-chandelier-couple.webp",
  ringsPearls: "/images/templates/silk-ribbon/atelier-rings-pearls.webp",
  spiralCouple: "/images/templates/silk-ribbon/atelier-spiral-couple.webp",
  silkCorridor: "/images/templates/silk-ribbon/atelier-silk-corridor.webp",
} as const;

const DRAPE_FRAMES: AtelierFrame[] = [
  {
    id: "bride-curtains",
    src: SILK_ASSETS.brideCurtains,
    chapterAr: "لوحة 01",
    chapterEn: "Plate 01",
    captionAr: "إطلالة الأتيلييه بين ستائر الحرير",
    captionEn: "Between Parted Ivory Silks",
    subAr: "عاجي مطوي بدقة الضوء وتفاصيل الخياطة الراقية",
    subEn: "Soft ivory folds sculpted by warm atelier light",
    tiltClass: "-rotate-1",
  },
  {
    id: "ribbon-table",
    src: SILK_ASSETS.ribbonTable,
    chapterAr: "لوحة 02",
    chapterEn: "Plate 02",
    captionAr: "طاولة القص وشريط الشامبانيا",
    captionEn: "The Cutting Table & Ribbon",
    subAr: "لآلئ منتقاة، بكرات خيوط ذهبية وشريط حريري ناعم",
    subEn: "Selected pearls, gold thread spool, and champagne satin",
    tiltClass: "rotate-1",
  },
  {
    id: "rings-pearls",
    src: SILK_ASSETS.ringsPearls,
    chapterAr: "لوحة 03",
    chapterEn: "Plate 03",
    captionAr: "خواتم العهد وسط اللؤلؤ والشموع",
    captionEn: "Rings in Pearl & Candlelight",
    subAr: "مقص نحاسي وأزهار بيضاء تروي تفاصيل المساء",
    subEn: "Brass shears, white blooms, and warm taper glow",
    tiltClass: "-rotate-1",
  },
  {
    id: "chandelier-couple",
    src: SILK_ASSETS.chandelierCouple,
    chapterAr: "لوحة 04",
    chapterEn: "Plate 04",
    captionAr: "تحت ثريا الحرير المنسدلة",
    captionEn: "Beneath the Silk Chandelier",
    subAr: "لحظة اللقاء وسط أعمدة القماش العاجي",
    subEn: "Framed beneath cascading layers of luminous ivory silk",
    tiltClass: "rotate-1",
  },
  {
    id: "silk-corridor",
    src: SILK_ASSETS.silkCorridor,
    chapterAr: "لوحة 05",
    chapterEn: "Plate 05",
    captionAr: "ممر الحرير المضيء",
    captionEn: "The Draped Silk Corridor",
    subAr: "خطوات مشتركة عبر أروقة القماش الدافئ",
    subEn: "Walking hand in hand through suspended ivory drapes",
    tiltClass: "-rotate-1",
  },
  {
    id: "spiral-couple",
    src: SILK_ASSETS.spiralCouple,
    chapterAr: "لوحة 06",
    chapterEn: "Plate 06",
    captionAr: "دوامة الحرير واللؤلؤ",
    captionEn: "Concentric Silk Embrace",
    subAr: "أشواط من الساتان العاجي والشامبانيا تلتف حول العروسين",
    subEn: "Spiraling waves of champagne satin framing the couple",
    tiltClass: "rotate-1",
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

export function SilkRibbonAtelierShowcase({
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
  dateStrAr = "29 مايو 2027",
  dateStrEn = "May 29, 2027",
  timeStrAr = "07:30 مساءً",
  timeStrEn = "7:30 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_silk_ribbon_atelier.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: SilkRibbonAtelierShowcaseProps) {
  const isAr = locale === "ar";
  const accent = accentColor || "#C8A878";
  const isTablet = viewportMode === "tablet";

  const [isOpened, setIsOpened] = useState(false);
  const [ribbonAnimating, setRibbonAnimating] = useState(false);
  const [showVideoIntro, setShowVideoIntro] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [closingClosed, setClosingClosed] = useState(false);

  // Countdown (hydration-safe: deterministic zeros on SSR)
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP atelier pass state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Ambient Atelier Audio (gentle Web Audio chord shimmer, user-initiated)
  const [musicOn, setMusicOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicIntervalRef = useRef<number | null>(null);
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
      if (musicIntervalRef.current) window.clearInterval(musicIntervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicOn) {
      if (musicIntervalRef.current) {
        window.clearInterval(musicIntervalRef.current);
        musicIntervalRef.current = null;
      }
      setMusicOn(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") void ctx.resume();

      const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0];
      let step = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length] ?? 261.63;
        step += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      };
      playNote();
      musicIntervalRef.current = window.setInterval(playNote, 1800);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleUntieRibbon = () => {
    setRibbonAnimating(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setRibbonAnimating(false);
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 520);
  };

  const handleReplayIntro = () => {
    setIsOpened(false);
    setShowVideoIntro(true);
    setIsPlayingVideo(false);
    setClosingClosed(false);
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
    const url = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/silk-ribbon";
    const shareTitle = isAr ? `${headlineAr} — شريط الحرير` : `${headlineEn} — Silk Ribbon Atelier`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: isAr ? poemAr : poemEn, url });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setShareToast(isAr ? "تم نسخ رابط الدعوة الحريرية" : "Atelier invitation link copied");
      window.setTimeout(() => {
        setCopiedLink(false);
        setShareToast(null);
      }, 2400);
    } catch {
      setShareToast(isAr ? "تعذر النسخ، يمكنك نسخ الرابط من المتصفح" : "Copy link from browser address bar");
      window.setTimeout(() => setShareToast(null), 2400);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const mapQuery = encodeURIComponent(`${isAr ? venueAr : venueEn}, ${isAr ? cityAr : cityEn}`);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const primaryCoupleSrc = customPhotoUrl || SILK_ASSETS.chandelierCouple;
  const activeFrame = DRAPE_FRAMES[activeFrameIdx] ?? DRAPE_FRAMES[0]!;
  const lightboxFrame = lightboxIndex !== null ? DRAPE_FRAMES[lightboxIndex] ?? null : null;

  const displayHeadline = isAr ? headlineAr : headlineEn;
  const displayHosts = isAr ? hostsAr : hostsEn;
  const displayPoem = isAr ? poemAr : poemEn;
  const displayVenue = isAr ? venueAr : venueEn;
  const displayCity = isAr ? cityAr : cityEn;
  const displayDate = isAr ? dateStrAr : dateStrEn;
  const displayTime = isAr ? timeStrAr : timeStrEn;

  const ribbonPassCode = `SLK-2027-${String((guestCount * 107 + guestName.length * 19) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#C8A878]/35 bg-[#141210] text-[#FAF6F0] shadow-[0_30px_90px_rgba(0,0,0,0.65)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .silk-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        @keyframes silkSheen {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .silk-ribbon-band {
          background: linear-gradient(120deg, #B89362 0%, #E7D2AC 28%, #C8A878 52%, #F3E4C9 76%, #A88454 100%);
          background-size: 220% 220%;
          animation: silkSheen 8s ease-in-out infinite;
        }
        .silk-pleat-left {
          background: linear-gradient(90deg, #161311 0%, #2B241E 40%, #E6D3B3 82%, #FAF6F0 100%);
        }
        .silk-pleat-right {
          background: linear-gradient(270deg, #161311 0%, #2B241E 40%, #E6D3B3 82%, #FAF6F0 100%);
        }
      `}</style>

      {/* Top Subtle Atelier Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#C8A878]/20 bg-[#141210]/85 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[11px] tracking-[0.22em] text-[#DFC498] uppercase">
          <Scissors className="h-3.5 w-3.5" style={{ color: accent }} />
          <span>{isAr ? "أتيلييه الحرير" : "SILK ATELIER"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle ambient music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C8A878]/35 bg-[#1E1A16] text-[#DFC498] transition hover:bg-[#C8A878]/20"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#C8A878]/35 bg-[#1E1A16] px-2.5 py-1 text-[10px] font-medium text-[#FAF6F0] transition hover:bg-[#C8A878]/20"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayIntro}
            aria-label={isAr ? "إعادة الافتتاحية" : "Replay intro"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C8A878]/35 bg-[#1E1A16] text-[#DFC498] transition hover:bg-[#C8A878]/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Share toast */}
      {shareToast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full border border-[#C8A878]/50 bg-[#1B1815]/95 px-4 py-2 text-center text-xs text-[#FAF6F0] shadow-xl">
          {shareToast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: MOVING SILK RIBBON OPENER OVER ATELIER BACKDROP
          ============================================================ */}
      {!isOpened ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-center overflow-hidden bg-[#141210] px-6 py-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={SILK_ASSETS.silkCorridor}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
          ) : (
            <img
              src={SILK_ASSETS.silkCorridor}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#141210]/80 via-[#141210]/45 to-[#141210]/90" />

          {/* Vertical crossing satin ribbon */}
          <div
            className={`silk-motion silk-ribbon-band pointer-events-none absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 opacity-90 shadow-[0_0_24px_rgba(0,0,0,0.55)] transition-transform duration-500 ${
              ribbonAnimating ? "-translate-y-full opacity-0" : ""
            }`}
          />

          {/* Left parting silk ribbon panel */}
          <div
            className={`silk-motion silk-ribbon-band pointer-events-none absolute top-1/2 left-0 h-11 w-[52%] -translate-y-1/2 shadow-[0_10px_30px_rgba(0,0,0,0.6)] transition-transform duration-500 ${
              ribbonAnimating ? "-translate-x-full" : "translate-x-0"
            }`}
          />
          {/* Right parting silk ribbon panel */}
          <div
            className={`silk-motion silk-ribbon-band pointer-events-none absolute top-1/2 right-0 h-11 w-[52%] -translate-y-1/2 shadow-[0_10px_30px_rgba(0,0,0,0.6)] transition-transform duration-500 ${
              ribbonAnimating ? "translate-x-full" : "translate-x-0"
            }`}
          />

          {/* Atelier header badge */}
          <div className="relative z-10 mb-6 flex flex-col items-center gap-2">
            <span className="rounded-full border border-[#DFC498]/45 bg-[#141210]/70 px-4 py-1 text-[10px] tracking-[0.28em] text-[#DFC498] uppercase backdrop-blur-sm">
              {isAr ? "دعوة زفاف خاصة · إصدار الأتيلييه" : "COUTURE ATELIER EDITION"}
            </span>
            <h1 className="mt-2 text-2xl font-light tracking-wide text-[#FAF6F0] drop-shadow-lg sm:text-3xl">
              {displayHeadline}
            </h1>
            <p className="text-xs text-[#E7D2AC]/90">{displayDate}</p>
          </div>

          {/* Center Pearl Clasp Button */}
          <button
            type="button"
            onClick={handleUntieRibbon}
            className={`silk-motion group relative z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#FAF6F0]/80 bg-[radial-gradient(circle_at_35%_30%,#FFFDF9_0%,#EBDCC4_55%,#B89362_100%)] text-[#1D1916] shadow-[0_18px_45px_rgba(0,0,0,0.65),0_0_0_6px_rgba(200,168,120,0.28)] transition-all duration-300 hover:scale-105 ${
              ribbonAnimating ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <Gem className="mb-1 h-5 w-5 text-[#6D512D] transition-transform duration-300 group-hover:rotate-12" />
            <span className="text-[11px] font-semibold tracking-wider">
              {isAr ? "افتح الشريط" : "UNTIE"}
            </span>
          </button>

          <p className="relative z-10 mt-8 max-w-xs text-[11px] leading-relaxed text-[#FAF6F0]/85">
            {isAr
              ? "المس اللؤلؤة لينفتح الشريط الحريري ويكشف عن فيلم الأتيلييه وقصة العروسين"
              : "Touch the pearl clasp to untie the silk ribbon and reveal the atelier film"}
          </p>
        </div>
      ) : (
        <div className="space-y-0">
          {/* ============================================================
              CINEMA VIDEO OPENER (inside sleek vertical atelier frame)
              ============================================================ */}
          {heroVideoUrl && showVideoIntro && (
            <section className="relative overflow-hidden border-b border-[#C8A878]/25 bg-[#0E0C0A]">
              <div className="relative mx-auto aspect-[9/14] w-full max-w-[430px] overflow-hidden">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={SILK_ASSETS.silkCorridor}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141210] via-transparent to-[#141210]/45" />

                {/* Top video ribbon accent */}
                <div className="absolute inset-x-0 top-0 h-1 silk-ribbon-band opacity-80" />

                {/* Controls overlay */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full border border-[#DFC498]/55 bg-[#141210]/75 px-3.5 py-2 text-[11px] font-medium text-[#FAF6F0] backdrop-blur-md transition hover:bg-[#C8A878]/30"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo
                        ? isAr ? "إيقاف" : "Pause"
                        : isAr ? "تشغيل الفيلم" : "Play Film"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم أو تشغيل صوت الفيديو" : "Toggle video sound"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFC498]/40 bg-[#141210]/75 text-[#DFC498] backdrop-blur-md"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideoIntro(false)}
                    className="rounded-full border border-[#FAF6F0]/30 bg-[#141210]/70 px-3 py-1.5 text-[10px] text-[#FAF6F0]/90 backdrop-blur-md transition hover:border-[#DFC498]"
                  >
                    {isAr ? "تخطي الفيلم" : "Skip Film"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: COUPLE NAMES INSIDE A DRAPED SILK FRAME
              ============================================================ */}
          <section className="relative overflow-hidden border-b border-[#C8A878]/25 bg-[#FAF6F0] px-5 py-12 text-[#1D1916]">
            {/* Left & Right sculptural silk pleats */}
            <div className="silk-pleat-left pointer-events-none absolute inset-y-0 left-0 w-7 opacity-45" />
            <div className="silk-pleat-right pointer-events-none absolute inset-y-0 right-0 w-7 opacity-45" />

            <div className="relative mx-auto max-w-sm">
              {/* Draped Silk Frame */}
              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-2xl border-2 border-[#C8A878]/70 bg-[#141210] p-2 shadow-[0_24px_60px_rgba(20,18,16,0.22)]">
                {/* Corner pearl pins */}
                <span className="absolute bottom-3 left-3 z-20 h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#FFFDF9,#C8A878)] shadow" />
                <span className="absolute right-3 bottom-3 z-20 h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#FFFDF9,#C8A878)] shadow" />

                <div className="relative aspect-[3/4.2] w-full overflow-hidden rounded-t-[999px] rounded-b-xl">
                  <img
                    src={primaryCoupleSrc}
                    alt={displayHeadline}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-6 text-center text-[#FAF6F0]">
                    <p className="mb-1 text-[10px] tracking-[0.26em] text-[#DFC498] uppercase">
                      {displayHosts}
                    </p>
                    <h2 className="text-3xl font-light tracking-wide text-[#FFFDF9] drop-shadow">
                      {displayHeadline}
                    </h2>
                    <div className="mx-auto my-3 h-px w-24 silk-ribbon-band" />
                    <p className="text-xs leading-relaxed text-[#FAF6F0]/90">{displayPoem}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: FOLDED SILK RIBBON COUNTDOWN
              ============================================================ */}
          <section className="relative border-b border-[#C8A878]/25 bg-[#191613] px-5 py-10 text-center">
            <p className="mb-1 text-[10px] tracking-[0.28em] text-[#DFC498] uppercase">
              {isAr ? "العد التنازلي داخل شريط مطوي" : "FOLDED RIBBON COUNTDOWN"}
            </p>
            <h3 className="mb-6 text-lg font-light text-[#FAF6F0]">
              {isAr ? "تفصلنا لحظات عن ليلة الحرير" : "Moments Until Our Silk Evening"}
            </h3>

            {/* Continuous satin backing strip */}
            <div className="relative mx-auto max-w-md rounded-xl border border-[#DFC498]/35 bg-[#231F1A] p-3 shadow-inner">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: countdown.days, label: isAr ? "يوم" : "Days" },
                  { val: countdown.hours, label: isAr ? "ساعة" : "Hours" },
                  { val: countdown.minutes, label: isAr ? "دقيقة" : "Mins" },
                  { val: countdown.seconds, label: isAr ? "ثانية" : "Secs" },
                ].map((item, idx) => (
                  <div
                    key={item.label}
                    className={`silk-motion relative overflow-hidden rounded-lg px-2 py-3.5 text-[#1A1613] shadow-[0_8px_18px_rgba(0,0,0,0.4)] ${
                      idx % 2 === 0
                        ? "bg-[linear-gradient(155deg,#FAF2E4_0%,#DEC296_52%,#B6905E_100%)]"
                        : "bg-[linear-gradient(205deg,#FFF9EE_0%,#D6B582_55%,#AC8552_100%)]"
                    }`}
                  >
                    {/* Fold shadow crease */}
                    <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#141210]/15" />
                    <div className="relative text-2xl font-semibold tabular-nums">
                      {mounted ? String(item.val).padStart(2, "0") : "--"}
                    </div>
                    <div className="relative mt-0.5 text-[10px] font-medium tracking-wider uppercase opacity-80">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: STORY CHAPTERS INSIDE SILK CORRIDORS
              ============================================================ */}
          <section className="relative border-b border-[#C8A878]/25 bg-[#141210] px-5 py-12">
            <div className="mb-8 text-center">
              <p className="text-[10px] tracking-[0.28em] text-[#DFC498] uppercase">
                {isAr ? "فصول داخل ممرات الحرير" : "CHAPTERS OF SILK"}
              </p>
              <h3 className="mt-1 text-xl font-light text-[#FAF6F0]">
                {isAr ? "حكاية نُسجت بالضوء واللؤلؤ" : "A Story Tailored in Light"}
              </h3>
            </div>

            <div className="relative space-y-10 before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-gradient-to-b before:from-transparent before:via-[#C8A878]/45 before:to-transparent">
              {[
                {
                  src: SILK_ASSETS.brideCloseup,
                  num: "01",
                  titleAr: "إطلالة الأورجانزا",
                  titleEn: "The Organza Veil",
                  descAr: "بين ستائر الأتيلييه البيضاء، نُسجت ملامح الحلم الأول بإضاءة ذهبية دافئة.",
                  descEn: "Amidst sheer ivory drapes, the first whisper of our evening takes shape.",
                  align: "start" as const,
                },
                {
                  src: SILK_ASSETS.groomVelvet,
                  num: "02",
                  titleAr: "وقار المخمل الأسود",
                  titleEn: "Tailored in Shadow",
                  descAr: "تباين أنيق بين المخمل الفحمي وخيوط الشمس المذهّبة في قلب الأتيلييه.",
                  descEn: "Charcoal velvet meets a single golden beam across the couture salon.",
                  align: "end" as const,
                },
                {
                  src: SILK_ASSETS.silkCorridor,
                  num: "03",
                  titleAr: "العبور معاً",
                  titleEn: "Through the Corridor",
                  descAr: "خطوات هادئة عبر ممر الحرير المنسدل نحو بداية فصلنا الجديد معاً.",
                  descEn: "Hand in hand beneath draped silk arches toward our shared forever.",
                  align: "start" as const,
                },
              ].map((chapter) => (
                <div
                  key={chapter.num}
                  className={`relative grid grid-cols-12 items-center gap-4 ${
                    chapter.align === "end" ? "text-end" : "text-start"
                  }`}
                >
                  <div className={`col-span-6 ${chapter.align === "end" ? "order-2" : "order-1"}`}>
                    <div className="overflow-hidden rounded-2xl border border-[#DFC498]/40 bg-[#1D1A17] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
                      <img
                        src={chapter.src}
                        alt={isAr ? chapter.titleAr : chapter.titleEn}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[3/4.2] w-full rounded-xl object-cover"
                      />
                    </div>
                  </div>
                  <div className={`col-span-6 ${chapter.align === "end" ? "order-1" : "order-2"}`}>
                    <span className="inline-block border-b border-[#C8A878]/60 pb-1 text-[10px] tracking-[0.26em] text-[#DFC498]">
                      {isAr ? `فصل ${chapter.num}` : `CH. ${chapter.num}`}
                    </span>
                    <h4 className="mt-2.5 text-base font-medium text-[#FAF6F0]">
                      {isAr ? chapter.titleAr : chapter.titleEn}
                    </h4>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#E7D8C0]/80">
                      {isAr ? chapter.descAr : chapter.descEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 5: MOVING FABRIC-DRAPE FRAMES (NOT A REGULAR GRID)
              ============================================================ */}
          <section className="relative overflow-hidden border-b border-[#C8A878]/25 bg-[#F7F1E7] px-5 py-12 text-[#1D1916]">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-[10px] tracking-[0.24em] text-[#8A6D43] uppercase">
                  {isAr ? "إطارات قماشية متحركة" : "MOVING DRAPE PLATES"}
                </p>
                <h3 className="mt-1 text-xl font-light text-[#1D1916]">
                  {isAr ? "لوحات من الأتيلييه" : "Lookbook of Moments"}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveFrameIdx((i) => (i - 1 + DRAPE_FRAMES.length) % DRAPE_FRAMES.length)
                  }
                  aria-label={isAr ? "اللوحة السابقة" : "Previous plate"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C8A878]/60 bg-[#FFFDF9] text-[#6E542E] transition hover:bg-[#C8A878]/20"
                >
                  {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFrameIdx((i) => (i + 1) % DRAPE_FRAMES.length)}
                  aria-label={isAr ? "اللوحة التالية" : "Next plate"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C8A878]/60 bg-[#FFFDF9] text-[#6E542E] transition hover:bg-[#C8A878]/20"
                >
                  {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Active tilted silk fabric frame */}
            <button
              type="button"
              onClick={() => setLightboxIndex(activeFrameIdx)}
              className={`silk-motion group relative mx-auto block w-full max-w-[330px] cursor-pointer rounded-2xl border border-[#C8A878]/65 bg-[#FFFDF9] p-3 text-start shadow-[0_24px_55px_rgba(20,18,16,0.2)] transition-transform duration-500 hover:rotate-0 ${activeFrame.tiltClass}`}
            >
              {/* Top silk ribbon hanger tag */}
              <div className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 silk-ribbon-band rounded-sm shadow-md" />
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src={activeFrame.src}
                  alt={isAr ? activeFrame.captionAr : activeFrame.captionEn}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute top-3 end-3 rounded-full bg-[#141210]/75 px-2.5 py-1 text-[10px] tracking-wider text-[#DFC498] backdrop-blur-sm">
                  {isAr ? activeFrame.chapterAr : activeFrame.chapterEn}
                </div>
              </div>
              <div className="mt-3 px-1">
                <p className="text-sm font-medium text-[#1D1916]">
                  {isAr ? activeFrame.captionAr : activeFrame.captionEn}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6B5A42]">
                  {isAr ? activeFrame.subAr : activeFrame.subEn}
                </p>
              </div>
            </button>

            {/* Silk swatch selector strip */}
            <div className="mt-6 flex items-center justify-center gap-2 overflow-x-auto pb-1">
              {DRAPE_FRAMES.map((frame, idx) => (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setActiveFrameIdx(idx)}
                  className={`silk-motion relative h-14 w-10 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    idx === activeFrameIdx
                      ? "scale-105 border-[#9A7745] shadow-md"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={frame.src}
                    alt={isAr ? frame.captionAr : frame.captionEn}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: ATELIER DETAILS & DRESS CODE
              ============================================================ */}
          <section className="border-b border-[#C8A878]/25 bg-[#1A1714] px-5 py-10">
            <div className="overflow-hidden rounded-2xl border border-[#DFC498]/35 bg-[#221E1A]">
              <img
                src={SILK_ASSETS.ringsPearls}
                alt={isAr ? "تفاصيل الزفاف" : "Wedding Details"}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#C8A878]/25 bg-[#171411] p-3">
                    <Calendar className="mx-auto mb-1.5 h-4 w-4 text-[#DFC498]" />
                    <p className="text-[10px] text-[#DFC498]/80">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF6F0]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#C8A878]/25 bg-[#171411] p-3">
                    <Clock className="mx-auto mb-1.5 h-4 w-4 text-[#DFC498]" />
                    <p className="text-[10px] text-[#DFC498]/80">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF6F0]">{displayTime}</p>
                  </div>
                </div>

                {/* Dress code swatches */}
                <div className="flex items-center justify-between rounded-xl border border-[#C8A878]/25 bg-[#171411] px-4 py-3">
                  <span className="text-[11px] text-[#E7D8C0]">
                    {isAr ? "ألوان الأتيلييه المقترحة" : "Atelier Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#FAF6F0", "#DFC498", "#B89362", "#3A342E", "#141210"].map((sw) => (
                      <span
                        key={sw}
                        style={{ backgroundColor: sw }}
                        className="h-5 w-5 rounded-full border border-[#FAF6F0]/35 shadow-sm"
                        title={sw}
                      />
                    ))}
                  </div>
                </div>

                <AddToCalendar
                  title={displayHeadline}
                  description={displayPoem}
                  location={`${displayVenue}, ${displayCity}`}
                  startDateTime={eventDate}
                  primaryColor={accent}
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: DARK MAP WITH GOLDEN LINES
              ============================================================ */}
          <section className="border-b border-[#C8A878]/25 bg-[#100E0C] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.28em] text-[#DFC498] uppercase">
                {isAr ? "خريطة الأتيلييه الذهبية" : "GOLDEN ATELIER MAP"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#FAF6F0]">{displayVenue}</h3>
              <p className="text-xs text-[#DFC498]/75">{displayCity}</p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[#C8A878]/45 bg-[#0C0B09] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              {/* Custom Dark Architectural Map with Golden Lines */}
              <svg
                viewBox="0 0 360 220"
                className="h-52 w-full"
                role="img"
                aria-label={isAr ? `خريطة ${displayVenue}` : `Map to ${displayVenue}`}
              >
                <defs>
                  <radialGradient id="silkMapGlow" cx="50%" cy="50%" r="45%">
                    <stop offset="0%" stopColor="#DFC498" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#0C0B09" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="360" height="220" fill="#0C0B09" />
                <rect width="360" height="220" fill="url(#silkMapGlow)" />
                {/* Subtle golden street grid */}
                <g stroke="#C8A878" strokeOpacity="0.22" strokeWidth="1" fill="none">
                  <path d="M0 44 H360 M0 88 H360 M0 132 H360 M0 176 H360" />
                  <path d="M60 0 V220 M120 0 V220 M180 0 V220 M240 0 V220 M300 0 V220" />
                </g>
                {/* Golden avenue curves */}
                <g stroke="#DFC498" strokeOpacity="0.6" strokeWidth="1.8" fill="none">
                  <path d="M-10 170 Q95 140 180 110 T370 46" />
                  <path d="M40 -10 Q110 85 180 110 T320 230" strokeDasharray="5 4" strokeOpacity="0.45" />
                </g>
                {/* Center venue marker */}
                <circle cx="180" cy="110" r="26" fill="#C8A878" fillOpacity="0.14" stroke="#DFC498" strokeOpacity="0.5" />
                <circle cx="180" cy="110" r="10" fill="#DFC498" />
                <circle cx="180" cy="110" r="4" fill="#141210" />
              </svg>

              <div className="flex items-center justify-between border-t border-[#C8A878]/25 bg-[#15120F] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FAF6F0]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#DFC498]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full silk-ribbon-band px-3.5 py-1.5 text-[11px] font-semibold text-[#171310] shadow transition hover:opacity-90"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 8: LUXURY ATELIER ENTRY PASS RSVP
              ============================================================ */}
          <section className="border-b border-[#C8A878]/25 bg-[#141210] px-5 py-12">
            <div className="relative overflow-hidden rounded-2xl border border-[#DFC498]/50 bg-[#1B1815] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
              {/* Top embossed ticket strip */}
              <div className="flex items-center justify-between border-b border-dashed border-[#DFC498]/35 bg-[#231F1A] px-5 py-3">
                <div className="flex items-center gap-2 text-[10px] tracking-[0.26em] text-[#DFC498] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isAr ? "بطاقة دخول الأتيلييه" : "ATELIER ENTRY PASS"}</span>
                </div>
                <span className="font-mono text-[10px] text-[#DFC498]/80">{ribbonPassCode}</span>
              </div>

              <div className="p-5">
                {rsvpSubmitted ? (
                  <div className="space-y-4 py-3 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#DFC498]/60 bg-[#DFC498]/15 text-[#DFC498]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-medium text-[#FAF6F0]">
                        {attendance === "yes"
                          ? isAr ? "تم اعتماد بطاقة دخولك الفاخرة" : "Your Atelier Pass Is Confirmed"
                          : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Letting Us Know"}
                      </h4>
                      <p className="mt-1 text-xs text-[#DFC498]/85">
                        {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                      </p>
                    </div>
                    <div className="mx-auto inline-flex items-center gap-2 rounded-xl border border-[#DFC498]/35 bg-[#12100E] px-4 py-2.5 text-xs text-[#FAF6F0]">
                      <QrCode className="h-5 w-5 text-[#DFC498]" />
                      <span className="font-mono tracking-widest">{ribbonPassCode}</span>
                    </div>
                    <div className="flex justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setRsvpSubmitted(false)}
                        className="rounded-full border border-[#C8A878]/35 px-4 py-1.5 text-[11px] text-[#DFC498] transition hover:bg-[#C8A878]/15"
                      >
                        {isAr ? "تعديل الرد" : "Edit Response"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex items-center gap-1.5 rounded-full silk-ribbon-band px-4 py-1.5 text-[11px] font-semibold text-[#181410]"
                      >
                        {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                        {isAr ? "مشاركة الدعوة" : "Share Invite"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <div className="text-center">
                      <h3 className="text-lg font-light text-[#FAF6F0]">
                        {isAr ? "تأكيد حضورك في الأمسية" : "Confirm Your Attendance"}
                      </h3>
                      <p className="mt-1 text-[11px] text-[#E7D8C0]/75">
                        {isAr ? "سجّل اسمك لإصدار بطاقة الدخول المذهّبة" : "Enter your name to issue your couture pass"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAttendance("yes")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs transition ${
                          attendance === "yes"
                            ? "border-[#DFC498] bg-[#DFC498]/15 text-[#FAF6F0]"
                            : "border-[#C8A878]/25 bg-[#141210] text-[#E7D8C0]/70"
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5 text-[#DFC498]" />
                        {isAr ? "سأتشرف بالحضور" : "Joyfully Accept"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendance("no")}
                        className={`rounded-xl border py-2.5 text-xs transition ${
                          attendance === "no"
                            ? "border-[#DFC498] bg-[#DFC498]/15 text-[#FAF6F0]"
                            : "border-[#C8A878]/25 bg-[#141210] text-[#E7D8C0]/70"
                        }`}
                      >
                        {isAr ? "أعتذر عن الحضور" : "Regretfully Decline"}
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "الاسم الكريم" : "Your Full Name"}
                      className="w-full rounded-xl border border-[#C8A878]/30 bg-[#12100E] px-3.5 py-2.5 text-xs text-[#FAF6F0] placeholder-[#C8A878]/45 outline-none focus:border-[#DFC498]"
                    />

                    {attendance === "yes" && (
                      <div className="flex items-center justify-between rounded-xl border border-[#C8A878]/25 bg-[#12100E] px-3.5 py-2">
                        <span className="flex items-center gap-1.5 text-xs text-[#E7D8C0]">
                          <Users className="h-3.5 w-3.5 text-[#DFC498]" />
                          {isAr ? "عدد الضيوف" : "Guests"}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C8A878]/40 text-xs text-[#DFC498]"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-semibold text-[#FAF6F0]">
                            {guestCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C8A878]/40 text-xs text-[#DFC498]"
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
                      placeholder={isAr ? "كلمة أو تهنئة للعروسين (اختياري)" : "A warm note for the couple (optional)"}
                      className="w-full resize-none rounded-xl border border-[#C8A878]/30 bg-[#12100E] px-3.5 py-2 text-xs text-[#FAF6F0] placeholder-[#C8A878]/45 outline-none focus:border-[#DFC498]"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-full silk-ribbon-band py-2.5 text-xs font-semibold text-[#171310] shadow-lg transition hover:opacity-95"
                      >
                        {isAr ? "إصدار بطاقة الدخول" : "Issue Atelier Pass"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label={isAr ? "مشاركة الدعوة" : "Share invite"}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC498]/45 bg-[#12100E] text-[#DFC498] transition hover:bg-[#DFC498]/15"
                      >
                        {copiedLink ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 9: CLOSING SILK RIBBON CURTAIN WITH COUPLE REVEAL
              ============================================================ */}
          <section className="relative overflow-hidden bg-[#141210] px-5 py-14 text-center">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border border-[#DFC498]/45 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <img
                src={SILK_ASSETS.spiralCouple}
                alt={displayHeadline}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/20 to-transparent" />

              {/* Left & Right closing silk ribbons */}
              <div
                className={`silk-motion silk-ribbon-band pointer-events-none absolute top-1/2 left-0 h-10 w-[51%] -translate-y-1/2 opacity-90 shadow-lg transition-transform duration-700 ${
                  closingClosed ? "translate-x-0" : "-translate-x-full"
                }`}
              />
              <div
                className={`silk-motion silk-ribbon-band pointer-events-none absolute top-1/2 right-0 h-10 w-[51%] -translate-y-1/2 opacity-90 shadow-lg transition-transform duration-700 ${
                  closingClosed ? "translate-x-0" : "translate-x-full"
                }`}
              />

              <div className="absolute inset-x-4 bottom-6 space-y-2 text-[#FAF6F0]">
                <p className="text-[10px] tracking-[0.28em] text-[#DFC498] uppercase">
                  {isAr ? "ننتظركم بكل شوق" : "WITH LOVE & HONOR"}
                </p>
                <h4 className="text-2xl font-light tracking-wide">{displayHeadline}</h4>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setClosingClosed((c) => !c)}
                    className="rounded-full border border-[#DFC498]/60 bg-[#141210]/80 px-4 py-1.5 text-[11px] text-[#FAF6F0] backdrop-blur-sm transition hover:bg-[#DFC498]/25"
                  >
                    {closingClosed
                      ? isAr ? "إظهار العروسين" : "Part the Ribbon"
                      : isAr ? "إغلاق الشريط الحريري" : "Close the Ribbon"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplayIntro}
                    className="rounded-full silk-ribbon-band px-4 py-1.5 text-[11px] font-semibold text-[#171310]"
                  >
                    {isAr ? "إعادة التجربة" : "Replay"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#DFC498]/60 uppercase">
              INVAILIX · SILK RIBBON ATELIER
            </p>
          </section>
        </div>
      )}

      {/* Fullscreen Lightbox Portal */}
      {mounted &&
        lightboxFrame !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC498]/40 bg-[#141210]/80 text-[#FAF6F0]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="relative max-h-[90vh] max-w-md overflow-hidden rounded-2xl border border-[#DFC498]/50 bg-[#141210]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxFrame.src}
                alt={isAr ? lightboxFrame.captionAr : lightboxFrame.captionEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#DFC498]/25 p-4 text-center text-[#FAF6F0]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxFrame.captionAr : lightboxFrame.captionEn}
                </p>
                <p className="mt-1 text-xs text-[#DFC498]/80">
                  {isAr ? lightboxFrame.subAr : lightboxFrame.subEn}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
