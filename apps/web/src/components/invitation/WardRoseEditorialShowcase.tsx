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
  BookOpen,
  ArrowUpRight,
  Compass,
  MailOpen,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface WardRoseEditorialShowcaseProps {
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

interface EditorialPlate {
  id: string;
  pageNo: string;
  src: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
}

const WARD_ASSETS = {
  brideCover: "/images/templates/ward-rose/ward-bride-cover.webp",
  galleryEntrance: "/images/templates/ward-rose/ward-gallery-entrance.webp",
  gallerySeated: "/images/templates/ward-rose/ward-gallery-seated.webp",
  hangingRoses: "/images/templates/ward-rose/ward-hanging-roses.webp",
  groomProfile: "/images/templates/ward-rose/ward-groom-profile.webp",
  rooftopHalo: "/images/templates/ward-rose/ward-rooftop-halo.webp",
  rooftopDinner: "/images/templates/ward-rose/ward-rooftop-dinner.webp",
} as const;

const EDITORIAL_PLATES: EditorialPlate[] = [
  {
    id: "bride-cover",
    pageNo: "01",
    src: WARD_ASSETS.brideCover,
    titleAr: "غلاف العدد · منحوتة الورد",
    titleEn: "Cover · Rose Sculpture",
    captionAr: "إطلالة تحريرية بجانب منحوتة الورد العنابية داخل المعرض",
    captionEn: "Editorial portrait beside the sculptural burgundy bloom",
  },
  {
    id: "gallery-entrance",
    pageNo: "02",
    src: WARD_ASSETS.galleryEntrance,
    titleAr: "المدخل المنحني",
    titleEn: "Curved Plaster Hall",
    captionAr: "خطوات العروسين عبر الجدران الوردية المضيئة بشمس المتوسط",
    captionEn: "Stepping through blush plaster doorways bathed in warm daylight",
  },
  {
    id: "groom-profile",
    pageNo: "03",
    src: WARD_ASSETS.groomProfile,
    titleAr: "الصفحة الشخصية · العريس",
    titleEn: "Solo Profile · The Groom",
    captionAr: "تناغم العاجي مع العنابي وظلال الجدران الطينية",
    captionEn: "Ivory tailoring set against warm terracotta shadows",
  },
  {
    id: "gallery-seated",
    pageNo: "04",
    src: WARD_ASSETS.gallerySeated,
    titleAr: "مقعد المعرض",
    titleEn: "The Gallery Bench",
    captionAr: "لحظة هدوء وسط الورود النحتية الضخمة",
    captionEn: "A quiet editorial pause among oversized sculpted roses",
  },
  {
    id: "hanging-roses",
    pageNo: "05",
    src: WARD_ASSETS.hangingRoses,
    titleAr: "الممر المعلّق",
    titleEn: "Suspended Bloom Walk",
    captionAr: "عرض فني من الورد المتدلي فوق ممر هندسي مشرق",
    captionEn: "An overhead rose installation framing a sunlit gallery corridor",
  },
  {
    id: "rooftop-dinner",
    pageNo: "06",
    src: WARD_ASSETS.rooftopDinner,
    titleAr: "عشاء السطح عند الغروب",
    titleEn: "Sunset Rooftop Table",
    captionAr: "طاولة أنيقة مطلة على المدينة والبحر مع شموع عنابية",
    captionEn: "Blush linen and burgundy tapers overlooking the coastal skyline",
  },
  {
    id: "rooftop-halo",
    pageNo: "07",
    src: WARD_ASSETS.rooftopHalo,
    titleAr: "ختام العدد · الهالة الدائرية",
    titleEn: "Finale · The Rose Halo",
    captionAr: "تحت منحوتة الورد الدائرية المعلّقة فوق أفق المدينة",
    captionEn: "Twilight portrait beneath the suspended circular rose sculpture",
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

export function WardRoseEditorialShowcase({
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
  cityAr = "الخبر، المملكة العربية السعودية",
  cityEn = "Khobar, Saudi Arabia",
  eventDate,
  dateStrAr = "15 مايو 2027",
  dateStrEn = "May 15, 2027",
  timeStrAr = "07:30 مساءً",
  timeStrEn = "7:30 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_ward_rose_editorial.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: WardRoseEditorialShowcaseProps) {
  const isAr = locale === "ar";
  const burgundy = accentColor || "#5A1826";
  const isTablet = viewportMode === "tablet";

  const [issueOpened, setIssueOpened] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [rsvpCardOpen, setRsvpCardOpen] = useState(false);
  const [lightboxPlate, setLightboxPlate] = useState<EditorialPlate | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Subtle ambient audio (user-initiated)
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

      const notes = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[idx % notes.length] ?? 349.23;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.7);
      };
      playTone();
      musicTimerRef.current = window.setInterval(playTone, 2000);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleOpenIssue = () => {
    setIssueOpened(true);
    window.setTimeout(() => {
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 150);
  };

  const handleReplayIssue = () => {
    setIssueOpened(false);
    setShowVideo(true);
    setIsPlayingVideo(false);
    setRsvpCardOpen(false);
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
        : "https://invailix.vercel.app/templates/ward-rose";
    const shareTitle = isAr ? `${headlineAr} — مجلة ورد` : `${headlineEn} — Ward Rose Editorial`;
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
      setToast(isAr ? "تم نسخ رابط العدد الفني" : "Editorial issue link copied");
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
    setRsvpDone(true);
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
  const ticketCode = `WRD-01-${String((guestCount * 83 + guestName.length * 17) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#C68E7E]/45 bg-[#FAF5F0] text-[#3A1B22] shadow-[0_30px_90px_rgba(58,27,34,0.3)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .ward-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .ward-draft-grid {
          background-image:
            linear-gradient(to right, rgba(184,111,91,0.12) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(184,111,91,0.12) 1px, transparent 1px);
          background-size: 22px 22px;
        }
      `}</style>

      {/* Top Editorial Masthead Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#C68E7E]/30 bg-[#FAF5F0]/90 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] text-[#5A1826] uppercase">
          <BookOpen className="h-3.5 w-3.5 text-[#B86F5B]" />
          <span>{isAr ? "مجلة ورد · عدد 01" : "WARD ROSE · NO. 01"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C68E7E]/45 bg-[#F2DDD9] text-[#5A1826] transition hover:bg-[#E6C2C0]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#C68E7E]/45 bg-[#F2DDD9] px-2.5 py-1 text-[10px] font-semibold text-[#5A1826] transition hover:bg-[#E6C2C0]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayIssue}
            aria-label={isAr ? "إعادة الغلاف" : "Replay cover"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C68E7E]/45 bg-[#F2DDD9] text-[#5A1826] transition hover:bg-[#E6C2C0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full bg-[#5A1826] px-4 py-2 text-center text-xs text-[#FAF5F0] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: MAGAZINE COVER OPENER (Bride Editorial Portrait)
          ============================================================ */}
      {!issueOpened ? (
        <div className="relative min-h-[700px] overflow-hidden bg-[#3E0E1A]">
          {heroVideoUrl && !customPhotoUrl ? (
            <video
              src={heroVideoUrl}
              poster={WARD_ASSETS.brideCover}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <img
              src={customPhotoUrl || WARD_ASSETS.brideCover}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#3E0E1A]/92 via-[#3E0E1A]/15 to-[#3E0E1A]/55" />

          {/* Magazine Masthead Top */}
          <div className="relative z-10 px-6 pt-7 text-center text-[#FAF5F0]">
            <p className="text-[10px] tracking-[0.38em] text-[#F2DDD9] uppercase">
              {isAr ? "إصدار خاص · معرض الورد الفني" : "SPECIAL ISSUE · ROSE GALLERY"}
            </p>
            <p className="mt-1 text-5xl font-light tracking-[0.14em] text-[#FFF8F4] drop-shadow-md">
              {isAr ? "وَرْد" : "WARD"}
            </p>
            <div className="mx-auto mt-2 flex items-center justify-center gap-3 text-[10px] tracking-[0.22em] text-[#F2DDD9]/90">
              <span>{displayDate}</span>
              <span>•</span>
              <span>{displayCity.split("،")[0]}</span>
            </div>
          </div>

          {/* Editorial Cover Headline Bottom */}
          <div className="relative z-10 mt-[320px] flex flex-col items-center px-6 pb-10 text-center text-[#FAF5F0]">
            <span className="border-b border-[#C68E7E] pb-1 text-[10px] tracking-[0.28em] text-[#F2DDD9] uppercase">
              {displayHosts}
            </span>
            <h1 className="mt-3 text-3xl font-light tracking-wide text-[#FFF8F4]">
              {displayHeadline}
            </h1>
            <button
              type="button"
              onClick={handleOpenIssue}
              className="ward-motion mt-6 inline-flex items-center gap-2 rounded-full bg-[#FAF5F0] px-7 py-3 text-xs font-semibold tracking-wider text-[#5A1826] shadow-[0_14px_35px_rgba(0,0,0,0.4)] transition hover:scale-105 hover:bg-[#F2DDD9]"
            >
              <BookOpen className="h-4 w-4" />
              {isAr ? "افتح العدد" : "OPEN ISSUE"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div>
          {/* ============================================================
              ART-GALLERY FILM SCREENING
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#C68E7E]/30 bg-[#2C0B14] px-4 py-6">
              <div className="mb-3 flex items-center justify-between text-[10px] tracking-[0.24em] text-[#F2DDD9] uppercase">
                <span>{isAr ? "عرض افتتاحي · صالة 01" : "OPENING REEL · HALL 01"}</span>
                <span>00:10</span>
              </div>
              <div className="relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-xl border border-[#C68E7E]/45 shadow-2xl">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={WARD_ASSETS.galleryEntrance}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C0B14]/75 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#FAF5F0] px-3.5 py-1.5 text-[11px] font-semibold text-[#5A1826]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FAF5F0]/40 bg-[#2C0B14]/75 text-[#FAF5F0]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="rounded-full border border-[#FAF5F0]/35 bg-[#2C0B14]/75 px-3 py-1.5 text-[10px] text-[#FAF5F0]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: EDITORIAL TITLE SPREAD + GALLERY ENTRANCE
              ============================================================ */}
          <section className="border-b border-[#C68E7E]/30 bg-[#FAF5F0] px-5 py-11">
            <div className="flex items-center justify-between border-b border-[#B86F5B]/35 pb-2 text-[10px] tracking-[0.26em] text-[#B86F5B] uppercase">
              <span>{isAr ? "افتتاحية العدد" : "EDITORIAL FEATURE"}</span>
              <span>P. 02</span>
            </div>
            <h2 className="mt-4 text-3xl font-light leading-tight text-[#5A1826]">
              {displayHeadline}
            </h2>
            <p className="mt-2 border-s-2 border-[#B86F5B] ps-3 text-xs leading-relaxed text-[#5E3A42]">
              {displayPoem}
            </p>
            <button
              type="button"
              onClick={() => setLightboxPlate(EDITORIAL_PLATES[1]!)}
              className="mt-6 block w-full overflow-hidden rounded-lg border border-[#C68E7E]/45 shadow-[0_18px_40px_rgba(90,24,38,0.14)]"
            >
              <img
                src={WARD_ASSETS.galleryEntrance}
                alt={isAr ? "المدخل المنحني للمعرض" : "Curved blush gallery entrance"}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.2] w-full object-cover"
              />
            </button>
          </section>

          {/* ============================================================
              CHAPTER 3: OVERSIZED EDITORIAL COUNTDOWN CARD
              ============================================================ */}
          <section className="border-b border-[#C68E7E]/30 bg-[#5A1826] px-5 py-10 text-[#FAF5F0]">
            <div className="flex items-center justify-between text-[10px] tracking-[0.26em] text-[#F2DDD9]/80 uppercase">
              <span>{isAr ? "موعد الافتتاح" : "SAVE THE DATE"}</span>
              <span>{displayDate}</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                { val: countdown.days, label: isAr ? "يوماً" : "DAYS" },
                { val: countdown.hours, label: isAr ? "ساعة" : "HOURS" },
                { val: countdown.minutes, label: isAr ? "دقيقة" : "MINUTES" },
                { val: countdown.seconds, label: isAr ? "ثانية" : "SECONDS" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border-b border-[#C68E7E]/45 pb-3"
                >
                  <div className="text-4xl font-light tracking-tight text-[#FFF8F4] tabular-nums">
                    {mounted ? String(item.val).padStart(2, "0") : "--"}
                  </div>
                  <div className="mt-1 text-[10px] tracking-[0.28em] text-[#E6C2C0] uppercase">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: STANDALONE GROOM PROFILE PAGE
              ============================================================ */}
          <section className="border-b border-[#C68E7E]/30 bg-[#F2DDD9] px-5 py-11 text-[#3A1B22]">
            <div className="mb-4 flex items-center justify-between border-b border-[#5A1826]/20 pb-2 text-[10px] tracking-[0.26em] text-[#5A1826] uppercase">
              <span>{isAr ? "صفحة مستقلة · العريس" : "MONOGRAPH · THE GROOM"}</span>
              <span>P. 03</span>
            </div>
            <div className="grid grid-cols-12 items-end gap-4">
              <div className="col-span-8">
                <button
                  type="button"
                  onClick={() => setLightboxPlate(EDITORIAL_PLATES[2]!)}
                  className="block w-full overflow-hidden rounded-lg border border-[#B86F5B]/45 shadow-lg"
                >
                  <img
                    src={WARD_ASSETS.groomProfile}
                    alt={isAr ? "صورة العريس التحريرية" : "Groom solo editorial portrait"}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.5] w-full object-cover object-top"
                  />
                </button>
              </div>
              <div className="col-span-4 space-y-2 pb-2">
                <span className="inline-block h-px w-8 bg-[#5A1826]" />
                <p className="text-xs font-semibold leading-snug text-[#5A1826]">
                  {isAr ? "العاجي والعنابي" : "Ivory & Burgundy"}
                </p>
                <p className="text-[10px] leading-relaxed text-[#5E3A42]">
                  {isAr
                    ? "تحت ضوء النوافذ الهندسية وظلال الطين الدافئة."
                    : "Framed by architectural light and warm terracotta plaster."}
                </p>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 5: ASYMMETRIC MAGAZINE STORY SPREADS (NOT A GRID)
              ============================================================ */}
          <section className="space-y-10 border-b border-[#C68E7E]/30 bg-[#FAF5F0] px-5 py-12">
            {/* Spread A — Seated Gallery Bench (Offset Wide) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] tracking-[0.24em] text-[#B86F5B] uppercase">
                <span>{isAr ? "قاعة الجلوس المنحنية" : "CURVED BENCH SALON"}</span>
                <span>P. 04</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPlate(EDITORIAL_PLATES[3]!)}
                className="block w-[88%] overflow-hidden rounded-lg border border-[#C68E7E]/45 shadow-md"
              >
                <img
                  src={WARD_ASSETS.gallerySeated}
                  alt={isAr ? "العروسان على مقعد المعرض" : "Couple seated on gallery bench"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.2] w-full object-cover"
                />
              </button>
              <p className="text-[11px] leading-relaxed text-[#5E3A42]">
                {isAr
                  ? "لحظة سكينة محاطة بمنحوتات الورد العملاقة على جدار الجص الوردي."
                  : "An intimate pause framed by oversized rose sculptures on blush plaster."}
              </p>
            </div>

            {/* Spread B — Suspended Bloom Walk (Opposite Offset) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] tracking-[0.24em] text-[#B86F5B] uppercase">
                <span>{isAr ? "ممر الورد المعلّق" : "SUSPENDED BLOOM CORRIDOR"}</span>
                <span>P. 05</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPlate(EDITORIAL_PLATES[4]!)}
                className="ms-auto block w-[88%] overflow-hidden rounded-lg border border-[#C68E7E]/45 shadow-md"
              >
                <img
                  src={WARD_ASSETS.hangingRoses}
                  alt={isAr ? "ممر الورد المعلّق" : "Suspended rose installation corridor"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.2] w-full object-cover"
                />
              </button>
            </div>

            {/* Spread C — Rooftop Dinner & Event Details */}
            <div className="overflow-hidden rounded-xl border border-[#C68E7E]/50 bg-[#FFFFFF] shadow-sm">
              <button
                type="button"
                onClick={() => setLightboxPlate(EDITORIAL_PLATES[5]!)}
                className="block w-full"
              >
                <img
                  src={WARD_ASSETS.rooftopDinner}
                  alt={isAr ? "عشاء السطح عند الغروب" : "Sunset rooftop banquet"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-lg border border-[#E6C2C0] bg-[#FAF5F0] p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#5A1826]" />
                    <p className="text-[10px] text-[#B86F5B]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#5A1826]">{displayDate}</p>
                  </div>
                  <div className="rounded-lg border border-[#E6C2C0] bg-[#FAF5F0] p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#5A1826]" />
                    <p className="text-[10px] text-[#B86F5B]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#5A1826]">{displayTime}</p>
                  </div>
                </div>

                {/* Editorial Palette Strip */}
                <div className="flex items-center justify-between rounded-lg border border-[#E6C2C0] bg-[#FAF5F0] px-4 py-2.5">
                  <span className="text-[11px] font-medium text-[#5A1826]">
                    {isAr ? "لوحة ألوان الأمسية" : "Evening Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#5A1826", "#B86F5B", "#E6C2C0", "#C68E7E", "#FAF5F0"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#5A1826]/20"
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
                  primaryColor={burgundy}
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: MODERN ARCHITECTURAL BLUEPRINT MAP
              ============================================================ */}
          <section className="ward-draft-grid border-b border-[#C68E7E]/30 bg-[#FAF5F0] px-5 py-10">
            <div className="mb-3 flex items-center justify-between text-[10px] tracking-[0.24em] text-[#5A1826] uppercase">
              <span>{isAr ? "مخطط معماري حديث" : "ARCHITECTURAL PLAN"}</span>
              <span className="inline-flex items-center gap-1">
                <Compass className="h-3.5 w-3.5 text-[#B86F5B]" /> N
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#5A1826]/40 bg-[#FFFFFF] shadow-sm">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `مخطط ${displayVenue}` : `Architectural plan for ${displayVenue}`}
              >
                <rect width="360" height="200" fill="#FCF9F5" />
                {/* Architectural outer wall & curved gallery partition */}
                <rect x="24" y="20" width="312" height="160" fill="none" stroke="#5A1826" strokeWidth="1.8" />
                <path d="M24 108 H138 A42 42 0 0 1 180 66 V20" fill="none" stroke="#B86F5B" strokeWidth="1.5" />
                <path d="M220 180 V120 H336" fill="none" stroke="#B86F5B" strokeWidth="1.5" />
                <circle cx="268" cy="70" r="30" fill="#E6C2C0" fillOpacity="0.45" stroke="#5A1826" strokeWidth="1.2" strokeDasharray="4 3" />
                {/* Dimension lines */}
                <line x1="24" y1="190" x2="336" y2="190" stroke="#C68E7E" strokeWidth="1" />
                <text x="180" y="198" textAnchor="middle" fill="#B86F5B" fontSize="8">SCALE 1:200 · ROOFTOP TERRACE</text>
                <text x="90" y="64" textAnchor="middle" fill="#5A1826" fontSize="9">GALLERY 01</text>
                <text x="268" y="73" textAnchor="middle" fill="#5A1826" fontSize="8" fontWeight="bold">ROSE HALO</text>
                <circle cx="268" cy="70" r="5" fill="#5A1826" />
              </svg>
              <div className="flex items-center justify-between border-t border-[#5A1826]/15 bg-[#F2DDD9] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#5A1826]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B86F5B]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#5A1826] px-3.5 py-1.5 text-[11px] font-medium text-[#FAF5F0]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: OPENABLE MINI ART-CARD RSVP
              ============================================================ */}
          <section className="border-b border-[#C68E7E]/30 bg-[#F2DDD9] px-5 py-11">
            <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-[#5A1826]/30 bg-[#FAF5F0] shadow-[0_18px_45px_rgba(90,24,38,0.14)]">
              <button
                type="button"
                onClick={() => setRsvpCardOpen((o) => !o)}
                className="flex w-full items-center justify-between bg-[#5A1826] px-5 py-4 text-[#FAF5F0]"
              >
                <div className="flex items-center gap-2.5 text-start">
                  <MailOpen className="h-5 w-5 text-[#E6C2C0]" />
                  <div>
                    <p className="text-[10px] tracking-[0.24em] text-[#E6C2C0] uppercase">
                      {isAr ? "بطاقة دعوة فنية" : "MINI ART CARD RSVP"}
                    </p>
                    <p className="text-sm font-medium">
                      {rsvpDone
                        ? isAr ? "تم تأكيد ردك بنجاح" : "RSVP Confirmed"
                        : isAr ? "افتح بطاقة تأكيد الحضور" : "Tap to Open RSVP Card"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#E6C2C0]/40 px-2.5 py-1 text-[10px]">
                  {rsvpCardOpen ? (isAr ? "طيّ" : "Fold") : isAr ? "فتح" : "Open"}
                </span>
              </button>

              {rsvpCardOpen && (
                <div className="p-5">
                  {rsvpDone ? (
                    <div className="space-y-3 text-center">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-[#5A1826]" />
                      <h4 className="text-base font-semibold text-[#5A1826]">
                        {attendance === "yes"
                          ? isAr ? "سعداء بتشريفك في معرض الورد" : "We Look Forward to Welcoming You"
                          : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Your Reply"}
                      </h4>
                      <p className="text-xs text-[#5E3A42]">
                        {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                      </p>
                      <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#C68E7E] bg-[#FFFFFF] px-4 py-2 font-mono text-xs text-[#5A1826]">
                        <QrCode className="h-4 w-4 text-[#B86F5B]" />
                        <span>{ticketCode}</span>
                      </div>
                      <div className="flex justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setRsvpDone(false)}
                          className="rounded-full border border-[#5A1826]/40 px-4 py-1.5 text-[11px] text-[#5A1826]"
                        >
                          {isAr ? "تعديل" : "Edit"}
                        </button>
                        <button
                          type="button"
                          onClick={handleShare}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#5A1826] px-4 py-1.5 text-[11px] text-[#FAF5F0]"
                        >
                          {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                          {isAr ? "مشاركة" : "Share"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setAttendance("yes")}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs transition ${
                            attendance === "yes"
                              ? "border-[#5A1826] bg-[#5A1826]/10 font-medium text-[#5A1826]"
                              : "border-[#C68E7E]/50 text-[#5E3A42]"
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
                              ? "border-[#5A1826] bg-[#5A1826]/10 font-medium text-[#5A1826]"
                              : "border-[#C68E7E]/50 text-[#5E3A42]"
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
                        placeholder={isAr ? "الاسم الكريم" : "Full Name"}
                        className="w-full rounded-lg border border-[#C68E7E]/60 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#3A1B22] placeholder-[#A48682] outline-none focus:border-[#5A1826]"
                      />

                      {attendance === "yes" && (
                        <div className="flex items-center justify-between rounded-lg border border-[#C68E7E]/45 bg-[#FFFFFF] px-3.5 py-2">
                          <span className="flex items-center gap-1.5 text-xs text-[#5A1826]">
                            <Users className="h-3.5 w-3.5 text-[#B86F5B]" />
                            {isAr ? "عدد الضيوف" : "Guests"}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C68E7E] text-xs"
                            >
                              -
                            </button>
                            <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                            <button
                              type="button"
                              onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C68E7E] text-xs"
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
                        placeholder={isAr ? "تهنئة قصيرة للعروسين (اختياري)" : "A note for the couple (optional)"}
                        className="w-full resize-none rounded-lg border border-[#C68E7E]/60 bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#3A1B22] placeholder-[#A48682] outline-none focus:border-[#5A1826]"
                      />

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="flex-1 rounded-full bg-[#5A1826] py-2.5 text-xs font-semibold text-[#FAF5F0] shadow transition hover:opacity-95"
                        >
                          {isAr ? "تأكيد الحضور" : "Confirm Attendance"}
                        </button>
                        <button
                          type="button"
                          onClick={handleShare}
                          aria-label={isAr ? "مشاركة" : "Share"}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#5A1826]/35 bg-[#FFFFFF] text-[#5A1826]"
                        >
                          {copiedLink ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 8: TWILIGHT ROOFTOP FINALE UNDER THE ROSE HALO
              ============================================================ */}
          <section className="bg-[#2C0B14] px-5 py-14 text-center text-[#FAF5F0]">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-xl border border-[#C68E7E]/50 shadow-2xl">
              <img
                src={WARD_ASSETS.rooftopHalo}
                alt={displayHeadline}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#240810]/92 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-6 space-y-2">
                <p className="text-[10px] tracking-[0.3em] text-[#E6C2C0] uppercase">
                  {isAr ? "خاتمة العدد · سطح المدينة" : "FINALE · ROOFTOP HORIZON"}
                </p>
                <h4 className="text-2xl font-light text-[#FFF8F4]">{displayHeadline}</h4>
                <p className="text-xs text-[#F2DDD9]/85">{displayDate}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReplayIssue}
                    className="rounded-full bg-[#FAF5F0] px-5 py-2 text-[11px] font-semibold text-[#5A1826] transition hover:bg-[#F2DDD9]"
                  >
                    {isAr ? "إعادة الغلاف" : "Back to Cover"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#E6C2C0]/65 uppercase">
              INVAILIX · WARD ROSE EDITORIAL
            </p>
          </section>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {mounted &&
        lightboxPlate &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
            onClick={() => setLightboxPlate(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxPlate(null)}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C68E7E]/50 bg-[#2C0B14] text-[#FAF5F0]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="max-h-[90vh] max-w-md overflow-hidden rounded-xl border border-[#C68E7E]/50 bg-[#2C0B14]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPlate.src}
                alt={isAr ? lightboxPlate.titleAr : lightboxPlate.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#C68E7E]/25 p-4 text-center text-[#FAF5F0]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPlate.titleAr : lightboxPlate.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#E6C2C0]">
                  {isAr ? lightboxPlate.captionAr : lightboxPlate.captionEn}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
