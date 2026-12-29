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
  Sparkles,
  Cloud,
  Moon,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface LilacDreamPavilionShowcaseProps {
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

interface MistPhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const LILAC_ASSETS = {
  brideVeil: "/images/templates/lilac-lavender/lilac-bride-veil.webp",
  pavilionNight: "/images/templates/lilac-lavender/lilac-pavilion-night.webp",
  coupleWalk: "/images/templates/lilac-lavender/lilac-couple-walk.webp",
  groomSkyline: "/images/templates/lilac-lavender/lilac-groom-skyline.webp",
  ringsLavender: "/images/templates/lilac-lavender/lilac-rings-lavender.webp",
  coupleRings: "/images/templates/lilac-lavender/lilac-couple-rings-chandelier.webp",
} as const;

const MIST_PHOTOS: Record<string, MistPhoto> = {
  bride: {
    id: "bride",
    src: LILAC_ASSETS.brideVeil,
    titleAr: "إطلالة خلف الزجاج البنفسجي",
    titleEn: "Behind Frosted Lilac Glass",
    subAr: "بتلات ليلكية متناثرة وأوركيد هادئ في ضوء أبيض نقي",
    subEn: "Drifting lavender petals & soft orchid light through frosted panels",
  },
  groom: {
    id: "groom",
    src: LILAC_ASSETS.groomSkyline,
    titleAr: "فوق الضباب والأضواء المعلقة",
    titleEn: "Above the Mist & Lights",
    subAr: "شرفة زجاجية تعانق سماء الغروب البنفسجي",
    subEn: "Glass balcony suspended above twilight fog and fairy lights",
  },
  walk: {
    id: "walk",
    src: LILAC_ASSETS.coupleWalk,
    titleAr: "عبور الضباب تحت أزهار الويستيريا",
    titleEn: "Walk Beneath Suspended Wisteria",
    subAr: "انعكاسات أرضية شفافة وغيوم بنفسجية ناعمة",
    subEn: "Mirrored walkway & floating lilac cloud arrangements",
  },
  rings: {
    id: "rings",
    src: LILAC_ASSETS.ringsLavender,
    titleAr: "خواتم اللؤلؤ وأغصان الخزامى",
    titleEn: "Rings in Pearl & Lavender",
    subAr: "طبق لؤلؤي مزخرف، فضة ناعمة وشريط ساتان ليلكي",
    subEn: "Scalloped pearl dish, silver bands & fresh lavender sprigs",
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

export function LilacDreamPavilionShowcase({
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
  cityAr = "أبو ظبي، الإمارات",
  cityEn = "Abu Dhabi, UAE",
  eventDate,
  dateStrAr = "11 مايو 2027",
  dateStrEn = "May 11, 2027",
  timeStrAr = "07:30 مساءً",
  timeStrEn = "7:30 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_lilac_dream_pavilion.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: LilacDreamPavilionShowcaseProps) {
  const isAr = locale === "ar";
  const lilac = accentColor || "#B49CE0";
  const isTablet = viewportMode === "tablet";

  const [entered, setEntered] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [lightboxPhoto, setLightboxPhoto] = useState<MistPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP glass card state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Ethereal ambient Web Audio (user-initiated)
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

      const dreamNotes = [329.63, 392.0, 493.88, 587.33, 493.88, 392.0];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = dreamNotes[idx % dreamNotes.length] ?? 392.0;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 3.2);
      };
      playTone();
      musicTimerRef.current = window.setInterval(playTone, 2400);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleEnter = () => {
    setEntered(true);
    window.setTimeout(() => {
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 180);
  };

  const handleReplay = () => {
    setEntered(false);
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
        : "https://invailix.vercel.app/templates/lilac-lavender";
    const shareTitle = isAr ? `${headlineAr} — ليلك` : `${headlineEn} — Lilac Dream Pavilion`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: isAr ? poemAr : poemEn, url });
        return;
      } catch {
        // fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setToast(isAr ? "تم نسخ رابط جناح ليلك" : "Lilac Pavilion link copied");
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
  const passCode = `LLC-2027-${String((guestCount * 89 + guestName.length * 13) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#C4B0F0]/40 bg-[#101226] text-[#FAF8FF] shadow-[0_32px_95px_rgba(16,18,38,0.85)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .lilac-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .glass-lilac {
          background: linear-gradient(135deg, rgba(250,248,255,0.16) 0%, rgba(169,142,224,0.10) 100%);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(220,225,242,0.32);
        }
        .lilac-ring {
          box-shadow:
            0 0 28px rgba(180,156,224,0.38),
            inset 0 0 18px rgba(220,225,242,0.22);
        }
      `}</style>

      {/* Top Glass Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#C4B0F0]/20 bg-[#101226]/75 px-4 py-2.5 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.26em] text-[#DDD0F5] uppercase">
          <Moon className="h-3.5 w-3.5" style={{ color: lilac }} />
          <span>{isAr ? "جناح ليلك" : "LILAC PAVILION"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C4B0F0]/35 bg-[#FAF8FF]/10 text-[#DDD0F5]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#C4B0F0]/35 bg-[#FAF8FF]/10 px-2.5 py-1 text-[10px] font-medium text-[#FAF8FF]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplay}
            aria-label={isAr ? "إعادة الجناح" : "Replay intro"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C4B0F0]/35 bg-[#FAF8FF]/10 text-[#DDD0F5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="glass-lilac absolute inset-x-4 top-14 z-40 rounded-full px-4 py-2 text-center text-xs text-[#FAF8FF] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: FLOATING MISTY PAVILION OPENER
          ============================================================ */}
      {!entered ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-center overflow-hidden bg-[#101226] px-6 py-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={LILAC_ASSETS.pavilionNight}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={LILAC_ASSETS.pavilionNight}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#101226]/55 via-[#1C1F3E]/22 to-[#101226]/90" />

          <div className="glass-lilac relative z-10 w-full max-w-xs rounded-[2rem] p-7 shadow-[0_28px_70px_rgba(10,12,28,0.55)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD0F5]/35 bg-[#FAF8FF]/10 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#DDD0F5] uppercase">
              <Cloud className="h-3 w-3" />
              {isAr ? "جناح الضباب البنفسجي" : "MISTY LILAC PAVILION"}
            </span>
            <h1 className="mt-4 text-3xl font-light tracking-wide text-[#FAF8FF]">
              {displayHeadline}
            </h1>
            <p className="mt-2 text-xs text-[#DDD0F5]/90">{displayDate}</p>
            <button
              type="button"
              onClick={handleEnter}
              className="lilac-motion mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(120deg,#C4B0F0_0%,#8FA4C7_100%)] py-3 text-xs font-semibold tracking-wider text-[#101226] shadow-[0_0_28px_rgba(196,176,240,0.45)] transition hover:scale-[1.02]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isAr ? "ادخل الجناح الحالم" : "ENTER PAVILION"}
            </button>
          </div>
        </div>
      ) : (
        <div>
          {/* ============================================================
              10-SECOND PAVILION VIDEO
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#C4B0F0]/20 bg-[#0C0E20] px-4 py-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.24em] text-[#C4B0F0] uppercase">
                <span>{isAr ? "افتتاحية الجناح البنفسجي" : "PAVILION FILM"}</span>
                <span>00:10</span>
              </div>
              <div className="relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-2xl border border-[#C4B0F0]/40 shadow-[0_0_40px_rgba(169,142,224,0.22)]">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={LILAC_ASSETS.pavilionNight}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101226]/75 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#FAF8FF] px-3.5 py-1.5 text-[11px] font-semibold text-[#171936]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="glass-lilac flex h-8 w-8 items-center justify-center rounded-full text-[#FAF8FF]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="glass-lilac rounded-full px-3 py-1.5 text-[10px] text-[#FAF8FF]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: COUPLE NAMES INSIDE A FROSTED GLASS LAYER
              ============================================================ */}
          <section className="relative overflow-hidden border-b border-[#C4B0F0]/20 bg-[linear-gradient(180deg,#171936_0%,#242048_100%)] px-5 py-12">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-[2rem] border border-[#DCE1F2]/35 shadow-2xl">
              <img
                src={customPhotoUrl || LILAC_ASSETS.coupleRings}
                alt={displayHeadline}
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="glass-lilac absolute inset-x-4 bottom-4 rounded-2xl p-5 text-center">
                <p className="text-[10px] tracking-[0.22em] text-[#DDD0F5] uppercase">
                  {displayHosts}
                </p>
                <h2 className="mt-1.5 text-3xl font-light text-[#FAF8FF]">{displayHeadline}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#FAF8FF]/90">{displayPoem}</p>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: COUNTDOWN INSIDE LUMINOUS LILAC LIGHT RINGS
              ============================================================ */}
          <section className="border-b border-[#C4B0F0]/20 bg-[#101226] px-5 py-11 text-center">
            <p className="text-[10px] tracking-[0.28em] text-[#C4B0F0] uppercase">
              {isAr ? "حلقات الضوء البنفسجية" : "LUMINOUS LIGHT RINGS"}
            </p>
            <p className="mt-1 mb-6 text-xs text-[#DCE1F2]/80">{displayDate}</p>

            <div className="mx-auto grid max-w-xs grid-cols-2 gap-4">
              {[
                { val: countdown.days, label: isAr ? "يوم" : "DAYS" },
                { val: countdown.hours, label: isAr ? "ساعة" : "HRS" },
                { val: countdown.minutes, label: isAr ? "دقيقة" : "MIN" },
                { val: countdown.seconds, label: isAr ? "ثانية" : "SEC" },
              ].map((u) => (
                <div
                  key={u.label}
                  className="lilac-ring mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-full border border-[#C4B0F0]/65 bg-[radial-gradient(circle_at_center,rgba(169,142,224,0.22)_0%,rgba(16,18,38,0.85)_72%)]"
                >
                  <span className="text-3xl font-light text-[#FAF8FF] tabular-nums">
                    {mounted ? String(u.val).padStart(2, "0") : "--"}
                  </span>
                  <span className="mt-0.5 text-[9px] tracking-[0.24em] text-[#DDD0F5]">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: FLOATING TRANSLUCENT FRAMES (MIST LAYERS)
              ============================================================ */}
          <section className="space-y-9 border-b border-[#C4B0F0]/20 bg-[radial-gradient(circle_at_top,#2D2654_0%,#12142B_68%)] px-5 py-12">
            {[
              { photo: MIST_PHOTOS.bride!, offset: "me-auto w-[88%]" },
              { photo: MIST_PHOTOS.groom!, offset: "ms-auto w-[88%]" },
              { photo: MIST_PHOTOS.walk!, offset: "mx-auto w-full" },
            ].map((item) => (
              <div key={item.photo.id} className={item.offset}>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(item.photo)}
                  className="glass-lilac block w-full overflow-hidden rounded-[1.75rem] p-2 text-start shadow-[0_20px_50px_rgba(8,10,24,0.55)]"
                >
                  <img
                    src={item.photo.src}
                    alt={isAr ? item.photo.titleAr : item.photo.titleEn}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.3] w-full rounded-[1.3rem] object-cover"
                  />
                  <div className="px-2 pt-3 pb-1">
                    <p className="text-sm font-medium text-[#FAF8FF]">
                      {isAr ? item.photo.titleAr : item.photo.titleEn}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#DCE1F2]/80">
                      {isAr ? item.photo.subAr : item.photo.subEn}
                    </p>
                  </div>
                </button>
              </div>
            ))}
          </section>

          {/* ============================================================
              CHAPTER 5: PEARL DISH RINGS & EVENING DETAILS
              ============================================================ */}
          <section className="border-b border-[#C4B0F0]/20 bg-[#151832] px-5 py-11">
            <div className="glass-lilac overflow-hidden rounded-3xl">
              <button
                type="button"
                onClick={() => setLightboxPhoto(MIST_PHOTOS.rings!)}
                className="block w-full"
              >
                <img
                  src={LILAC_ASSETS.ringsLavender}
                  alt={isAr ? "خواتم اللؤلؤ وأغصان الخزامى" : "Rings in pearl and lavender"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-2xl border border-[#DCE1F2]/25 bg-[#101226]/65 p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#C4B0F0]" />
                    <p className="text-[10px] text-[#C4B0F0]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF8FF]">{displayDate}</p>
                  </div>
                  <div className="rounded-2xl border border-[#DCE1F2]/25 bg-[#101226]/65 p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#C4B0F0]" />
                    <p className="text-[10px] text-[#C4B0F0]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF8FF]">{displayTime}</p>
                  </div>
                </div>

                {/* Dream Palette */}
                <div className="flex items-center justify-between rounded-2xl border border-[#DCE1F2]/25 bg-[#101226]/65 px-4 py-3">
                  <span className="text-[11px] text-[#DCE1F2]">
                    {isAr ? "ألوان الجناح" : "Pavilion Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#B49CE0", "#8FA4C7", "#FAF8FF", "#DCE1F2", "#101226"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#FAF8FF]/35"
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
                  primaryColor={lilac}
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: GLOWING LILAC LIGHT-TRAIL MAP
              ============================================================ */}
          <section className="border-b border-[#C4B0F0]/20 bg-[#101226] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#C4B0F0] uppercase">
                {isAr ? "مسار الضوء البنفسجي" : "LILAC LIGHT TRAIL"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#FAF8FF]">{displayVenue}</h3>
              <p className="text-xs text-[#8FA4C7]">{displayCity}</p>
            </div>

            <div className="glass-lilac overflow-hidden rounded-3xl">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `مسار ${displayVenue}` : `Light trail to ${displayVenue}`}
              >
                <defs>
                  <filter id="lilacGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <radialGradient id="mistOrb" cx="78%" cy="32%" r="42%">
                    <stop offset="0%" stopColor="#C4B0F0" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#101226" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="360" height="200" fill="#131630" />
                <rect width="360" height="200" fill="url(#mistOrb)" />
                <path
                  d="M28 168 Q120 120 185 112 T310 56"
                  fill="none"
                  stroke="#DDD0F5"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  filter="url(#lilacGlow)"
                />
                <circle cx="28" cy="168" r="5" fill="#8FA4C7" />
                <circle cx="310" cy="56" r="18" fill="#B49CE0" fillOpacity="0.28" stroke="#DDD0F5" strokeWidth="1.2" />
                <circle cx="310" cy="56" r="7" fill="#FAF8FF" />
              </svg>
              <div className="flex items-center justify-between border-t border-[#DCE1F2]/20 bg-[#171936]/80 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FAF8FF]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#C4B0F0]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[linear-gradient(120deg,#C4B0F0_0%,#8FA4C7_100%)] px-3.5 py-1.5 text-[11px] font-semibold text-[#101226]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: LUMINOUS FROSTED-GLASS RSVP CARD
              ============================================================ */}
          <section className="border-b border-[#C4B0F0]/20 bg-[radial-gradient(circle_at_bottom,#2A2350_0%,#101226_72%)] px-5 py-12">
            <div className="glass-lilac mx-auto max-w-md rounded-3xl p-6 shadow-[0_0_50px_rgba(180,156,224,0.18)]">
              {rsvpDone ? (
                <div className="space-y-3 py-2 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#DDD0F5]" />
                  <h4 className="text-base font-medium text-[#FAF8FF]">
                    {attendance === "yes"
                      ? isAr ? "أُضيئت بطاقتك في جناح ليلك" : "Your Glass Pass Is Ready"
                      : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Your Reply"}
                  </h4>
                  <p className="text-xs text-[#DDD0F5]">
                    {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                  </p>
                  <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#DCE1F2]/35 bg-[#101226]/70 px-4 py-2 font-mono text-xs text-[#FAF8FF]">
                    <QrCode className="h-4 w-4 text-[#C4B0F0]" />
                    <span>{passCode}</span>
                  </div>
                  <div className="flex justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="rounded-full border border-[#DCE1F2]/40 px-4 py-1.5 text-[11px] text-[#FAF8FF]"
                    >
                      {isAr ? "تعديل" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#C4B0F0] px-4 py-1.5 text-[11px] font-semibold text-[#101226]"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                      {isAr ? "مشاركة" : "Share"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <div className="text-center">
                    <p className="text-[10px] tracking-[0.24em] text-[#DDD0F5] uppercase">
                      {isAr ? "بطاقة زجاجية مضيئة" : "LUMINOUS GLASS RSVP"}
                    </p>
                    <h3 className="mt-1 text-lg font-light text-[#FAF8FF]">
                      {isAr ? "تأكيد الحضور في جناح ليلك" : "Confirm Your Presence"}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttendance("yes")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs transition ${
                        attendance === "yes"
                          ? "border-[#DDD0F5] bg-[#C4B0F0]/25 text-[#FAF8FF]"
                          : "border-[#DCE1F2]/25 bg-[#101226]/50 text-[#DCE1F2]/75"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      {isAr ? "سأحضر" : "Attending"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("no")}
                      className={`rounded-xl border py-2.5 text-xs transition ${
                        attendance === "no"
                          ? "border-[#DDD0F5] bg-[#C4B0F0]/25 text-[#FAF8FF]"
                          : "border-[#DCE1F2]/25 bg-[#101226]/50 text-[#DCE1F2]/75"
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
                    className="w-full rounded-xl border border-[#DCE1F2]/30 bg-[#101226]/65 px-3.5 py-2.5 text-xs text-[#FAF8FF] placeholder-[#B49CE0]/60 outline-none focus:border-[#DDD0F5]"
                  />

                  {attendance === "yes" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#DCE1F2]/25 bg-[#101226]/65 px-3.5 py-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#FAF8FF]">
                        <Users className="h-3.5 w-3.5 text-[#C4B0F0]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C4B0F0]/50 text-xs"
                        >
                          -
                        </button>
                        <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C4B0F0]/50 text-xs"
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
                    className="w-full resize-none rounded-xl border border-[#DCE1F2]/30 bg-[#101226]/65 px-3.5 py-2 text-xs text-[#FAF8FF] placeholder-[#B49CE0]/60 outline-none focus:border-[#DDD0F5]"
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-[linear-gradient(120deg,#C4B0F0_0%,#8FA4C7_100%)] py-2.5 text-xs font-semibold text-[#101226] shadow-lg"
                    >
                      {isAr ? "تأكيد وإصدار البطاقة" : "Confirm Glass Pass"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label={isAr ? "مشاركة" : "Share"}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE1F2]/35 bg-[#101226]/70 text-[#DDD0F5]"
                    >
                      {copiedLink ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 8: FULL PAVILION UNDER LILAC SKY FINALE
              ============================================================ */}
          <section className="bg-[#0D0F22] px-5 py-14 text-center">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-[2rem] border border-[#C4B0F0]/45 shadow-2xl">
              <img
                src={LILAC_ASSETS.pavilionNight}
                alt={isAr ? "جناح ليلك تحت السماء البنفسجية" : "Lilac pavilion under twilight sky"}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F22]/92 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-6 space-y-2">
                <p className="text-[10px] tracking-[0.28em] text-[#DDD0F5] uppercase">
                  {isAr ? "تحت سماء الليلك والقمر" : "UNDER THE LILAC SKY"}
                </p>
                <h4 className="text-2xl font-light text-[#FAF8FF]">{displayHeadline}</h4>
                <p className="text-xs text-[#DCE1F2]/85">{displayDate}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="rounded-full bg-[#FAF8FF] px-5 py-2 text-[11px] font-semibold text-[#171936]"
                  >
                    {isAr ? "العودة إلى الجناح" : "Replay Pavilion"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#B49CE0]/65 uppercase">
              INVAILIX · LILAC DREAM PAVILION
            </p>
          </section>
        </div>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#090B18]/94 p-4 backdrop-blur-md"
            onClick={() => setLightboxPhoto(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="glass-lilac absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full text-[#FAF8FF]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="glass-lilac max-h-[90vh] max-w-md overflow-hidden rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#DCE1F2]/20 p-4 text-center text-[#FAF8FF]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#DDD0F5]">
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
