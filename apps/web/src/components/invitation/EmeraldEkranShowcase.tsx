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
  LockOpen,
  Lock,
  Sparkles,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface EmeraldEkranShowcaseProps {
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

interface JewelPhoto {
  id: string;
  src: string;
  stageAr: string;
  stageEn: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const EKRAN_ASSETS = {
  boxOpen: "/images/templates/emerald-ekran/ekran-box-open.webp",
  brideVitrine: "/images/templates/emerald-ekran/ekran-bride-vitrine.webp",
  groomVelvet: "/images/templates/emerald-ekran/ekran-groom-velvet.webp",
  coupleChest: "/images/templates/emerald-ekran/ekran-couple-chest.webp",
  coupleCorridor: "/images/templates/emerald-ekran/ekran-couple-corridor.webp",
  ringsMacro: "/images/templates/emerald-ekran/ekran-rings-macro.webp",
  dinnerSalon: "/images/templates/emerald-ekran/ekran-dinner-salon.webp",
  salonFinale: "/images/templates/emerald-ekran/ekran-salon-finale.webp",
} as const;

const JEWEL_PHOTOS: Record<string, JewelPhoto> = {
  bride: {
    id: "bride",
    src: EKRAN_ASSETS.brideVitrine,
    stageAr: "خزانة 01 · العروس",
    stageEn: "VITRINE 01 · BRIDE",
    titleAr: "إطلالة الزمرد بجانب الواجهة الزجاجية",
    titleEn: "Bride Beside the Glass Vitrine",
    subAr: "تطريز ذهبي وأحجار زمرد متناغمة مع ضوء الدار",
    subEn: "Gold & emerald embroidery illuminated by gallery brass",
  },
  groom: {
    id: "groom",
    src: EKRAN_ASSETS.groomVelvet,
    stageAr: "خزانة 02 · العريس",
    stageEn: "VITRINE 02 · GROOM",
    titleAr: "مخمل الزمرد وخشب الجوز الداكن",
    titleEn: "Emerald Velvet & Dark Walnut",
    subAr: "حواف ذهبية دقيقة وبروش زمردي كلاسيكي",
    subEn: "Gold-piped deep emerald lapel with heirloom brooch",
  },
  corridor: {
    id: "corridor",
    src: EKRAN_ASSETS.coupleCorridor,
    stageAr: "خزانة 03 · الرواق",
    stageEn: "VITRINE 03 · CORRIDOR",
    titleAr: "ممر المرايا وخزائن المجوهرات",
    titleEn: "The Mirrored Vitrine Corridor",
    subAr: "انعكاسات الزجاج والذهب ترافق خطوات العروسين",
    subEn: "Warm glass reflections framing the couple's walk",
  },
  rings: {
    id: "rings",
    src: EKRAN_ASSETS.ringsMacro,
    stageAr: "القطعة الرئيسية",
    stageEn: "HERO PIECE",
    titleAr: "خاتم الزمرد المقطوع والذهب المطروق",
    titleEn: "Emerald-Cut Ring & Hammered Gold",
    subAr: "أحجار زمرد طبيعية ولؤلؤ باروكي داخل مخمل أخضر",
    subEn: "Loose emeralds, baroque pearls & white gardenia blooms",
  },
  dinner: {
    id: "dinner",
    src: EKRAN_ASSETS.dinnerSalon,
    stageAr: "الأمسية",
    stageEn: "SALON TABLE",
    titleAr: "مأدبة الشموع داخل صالون المجوهرات",
    titleEn: "Candlelit Banquet in the Salon",
    subAr: "مفرش زمردي، أطباق ذهبية وأوركيد أبيض",
    subEn: "Emerald velvet linen, gold chargers & white orchids",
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

export function EmeraldEkranShowcase({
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
  dateStrAr = "18 ديسمبر 2026",
  dateStrEn = "December 18, 2026",
  timeStrAr = "08:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_emerald_ekran_vault.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: EmeraldEkranShowcaseProps) {
  const isAr = locale === "ar";
  const gold = accentColor || "#C8A252";
  const isTablet = viewportMode === "tablet";

  const [caseOpen, setCaseOpen] = useState(false);
  const [openingAnim, setOpeningAnim] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [detailTab, setDetailTab] = useState<"rings" | "dinner">("rings");
  const [closingLid, setClosingLid] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<JewelPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP VIP jewelry box state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Crystalline ambient audio (user-initiated)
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

      const crystalNotes = [392.0, 493.88, 587.33, 659.25, 493.88, 392.0];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = crystalNotes[idx % crystalNotes.length] ?? 392.0;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.022, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      };
      playTone();
      musicTimerRef.current = window.setInterval(playTone, 2100);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleUnlockCase = () => {
    setOpeningAnim(true);
    window.setTimeout(() => {
      setCaseOpen(true);
      setOpeningAnim(false);
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 620);
  };

  const handleReplay = () => {
    setCaseOpen(false);
    setShowVideo(true);
    setIsPlayingVideo(false);
    setClosingLid(false);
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
        : "https://invailix.vercel.app/templates/emerald-ekran";
    const shareTitle = isAr ? `${headlineAr} — إكران الزمرد` : `${headlineEn} — Emerald Ekran`;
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
      setToast(isAr ? "تم نسخ رابط إكران الزمرد" : "Emerald Ekran link copied");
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
  const vipCode = `EKR-VIP-${String((guestCount * 61 + guestName.length * 19) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#C8A252]/45 bg-[#070B09] text-[#FAF7F0] shadow-[0_32px_95px_rgba(0,0,0,0.85)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .ekran-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        @keyframes goldShimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .ekran-shimmer-line {
          background: linear-gradient(90deg, rgba(200,162,82,0.15) 0%, #F0D994 50%, rgba(200,162,82,0.15) 100%);
          background-size: 200% 100%;
          animation: goldShimmer 5s linear infinite;
        }
        .emerald-cut-badge {
          clip-path: polygon(16% 0%, 84% 0%, 100% 16%, 100% 84%, 84% 100%, 16% 100%, 0% 84%, 0% 16%);
        }
        .vitrine-frame {
          border: 1px solid rgba(200,162,82,0.55);
          box-shadow:
            inset 0 0 0 1px rgba(250,247,240,0.14),
            0 22px 48px rgba(0,0,0,0.65);
        }
      `}</style>

      {/* Top Jewelry House Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#C8A252]/25 bg-[#070B09]/92 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.26em] text-[#E5CA82] uppercase">
          <Gem className="h-3.5 w-3.5" style={{ color: gold }} />
          <span>{isAr ? "إكران الزمرد" : "EMERALD EKRAN"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C8A252]/40 bg-[#09271E] text-[#E5CA82]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#C8A252]/40 bg-[#09271E] px-2.5 py-1 text-[10px] font-medium text-[#FAF7F0]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplay}
            aria-label={isAr ? "إعادة الصندوق" : "Replay box"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C8A252]/40 bg-[#09271E] text-[#E5CA82]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full border border-[#C8A252]/55 bg-[#063B2C]/95 px-4 py-2 text-center text-xs text-[#FAF7F0] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: EMERALD VELVET JEWELRY BOX OPENER
          ============================================================ */}
      {!caseOpen ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-center overflow-hidden bg-[#061812] px-6 py-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={EKRAN_ASSETS.boxOpen}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={EKRAN_ASSETS.boxOpen}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#070B09]/72 via-[#063B2C]/22 to-[#070B09]/92" />

          {/* Top & bottom lid shutters */}
          <div
            className={`ekran-motion pointer-events-none absolute inset-x-0 top-0 h-[14%] border-b border-[#C8A252]/65 bg-[#06241B]/85 transition-transform duration-700 ${
              openingAnim ? "-translate-y-full" : "translate-y-0"
            }`}
          />
          <div
            className={`ekran-motion pointer-events-none absolute inset-x-0 bottom-0 h-[14%] border-t border-[#C8A252]/65 bg-[#06241B]/85 transition-transform duration-700 ${
              openingAnim ? "translate-y-full" : "translate-y-0"
            }`}
          />

          <div className="relative z-10 mb-8 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252]/55 bg-[#070B09]/75 px-4 py-1 text-[10px] tracking-[0.26em] text-[#E5CA82] uppercase backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#C8A252]" />
              {isAr ? "دار المجوهرات الزمردية" : "HIGH JEWELRY MAISON"}
            </span>
            <h1 className="pt-2 text-3xl font-light tracking-wider text-[#FAF7F0] drop-shadow-lg">
              {displayHeadline}
            </h1>
            <p className="text-xs text-[#E5CA82]">{displayDate}</p>
          </div>

          <button
            type="button"
            onClick={handleUnlockCase}
            className={`ekran-motion group relative z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#E5CA82] bg-[radial-gradient(circle_at_30%_30%,#146A50_0%,#063B2C_62%,#041C15_100%)] text-[#FAF7F0] shadow-[0_18px_48px_rgba(0,0,0,0.8),0_0_0_6px_rgba(200,162,82,0.28)] transition-all duration-300 hover:scale-105 ${
              openingAnim ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <LockOpen className="mb-1 h-5 w-5 text-[#E5CA82] transition-transform duration-300 group-hover:-rotate-12" />
            <span className="text-[11px] font-semibold tracking-wider">
              {isAr ? "افتح الصندوق" : "UNLOCK CASE"}
            </span>
          </button>

          <p className="relative z-10 mt-8 max-w-xs text-[11px] leading-relaxed text-[#E7EDE9]/90">
            {isAr
              ? "المس القفل الذهبي لفتح صندوق الزمرد والدخول إلى صالون المجوهرات"
              : "Tap the brass clasp to open the emerald velvet keepsake box"}
          </p>
        </div>
      ) : (
        <div>
          {/* ============================================================
              10-SECOND EMERALD BOX OPENING FILM
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#C8A252]/30 bg-[#050807] px-4 py-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.26em] text-[#E5CA82] uppercase">
                <span>{isAr ? "افتتاحية صندوق الزمرد" : "VAULT FILM"}</span>
                <span>00:10</span>
              </div>
              <div className="vitrine-frame relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-xl">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={EKRAN_ASSETS.boxOpen}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B09]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#C8A252] px-3.5 py-1.5 text-[11px] font-semibold text-[#070B09]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C8A252]/50 bg-[#070B09]/80 text-[#E5CA82]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="rounded-full border border-[#E5CA82]/40 bg-[#070B09]/80 px-3 py-1.5 text-[10px] text-[#FAF7F0]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: ENGRAVED GOLD JEWELRY PLAQUE & COUPLE CHEST
              ============================================================ */}
          <section className="border-b border-[#C8A252]/30 bg-[radial-gradient(circle_at_top,#0C3E2E_0%,#070B09_75%)] px-5 py-12 text-center">
            <div className="mx-auto mb-6 max-w-sm rounded-xl border border-[#C8A252]/70 bg-[#2B1B12]/70 p-5 shadow-xl">
              <p className="text-[10px] tracking-[0.26em] text-[#E5CA82] uppercase">
                {displayHosts}
              </p>
              <h2 className="mt-2 text-3xl font-light tracking-wide text-[#FAF7F0]">
                {displayHeadline}
              </h2>
              <div className="ekran-motion ekran-shimmer-line mx-auto my-3 h-0.5 w-28" />
              <p className="text-xs leading-relaxed text-[#E7EDE9]/85">{displayPoem}</p>
            </div>
            <div className="vitrine-frame mx-auto max-w-sm overflow-hidden rounded-xl bg-[#09271E] p-1.5">
              <img
                src={customPhotoUrl || EKRAN_ASSETS.coupleChest}
                alt={displayHeadline}
                className="aspect-[3/4.3] w-full rounded-lg object-cover"
              />
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: EMERALD-CUT GEMSTONE COUNTDOWN
              ============================================================ */}
          <section className="border-b border-[#C8A252]/30 bg-[#09271E] px-5 py-11 text-center">
            <p className="text-[10px] tracking-[0.28em] text-[#E5CA82] uppercase">
              {isAr ? "قرص حجر الزمرد" : "EMERALD-CUT DIAL"}
            </p>
            <p className="mt-1 mb-6 text-xs text-[#FAF7F0]/80">{displayDate}</p>

            <div className="mx-auto grid max-w-xs grid-cols-2 gap-3.5">
              {[
                { val: countdown.days, label: isAr ? "يوم" : "DAYS" },
                { val: countdown.hours, label: isAr ? "ساعة" : "HRS" },
                { val: countdown.minutes, label: isAr ? "دقيقة" : "MIN" },
                { val: countdown.seconds, label: isAr ? "ثانية" : "SEC" },
              ].map((u) => (
                <div
                  key={u.label}
                  className="emerald-cut-badge mx-auto flex h-28 w-28 flex-col items-center justify-center bg-[linear-gradient(145deg,#13694F_0%,#063B2C_55%,#041C15_100%)] p-[2px] shadow-xl ring-1 ring-[#C8A252]/70"
                >
                  <span className="text-3xl font-light text-[#E5CA82] tabular-nums">
                    {mounted ? String(u.val).padStart(2, "0") : "--"}
                  </span>
                  <span className="mt-0.5 text-[9px] tracking-[0.24em] text-[#FAF7F0]/85">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: GLASS VITRINE STAGES (NOT A REGULAR GRID)
              ============================================================ */}
          <section className="space-y-9 border-b border-[#C8A252]/30 bg-[#0B120F] px-5 py-12">
            {[
              { photo: JEWEL_PHOTOS.bride!, align: "me-auto w-[90%]" },
              { photo: JEWEL_PHOTOS.groom!, align: "ms-auto w-[90%]" },
              { photo: JEWEL_PHOTOS.corridor!, align: "mx-auto w-full" },
            ].map((item) => (
              <div key={item.photo.id} className={item.align}>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(item.photo)}
                  className="vitrine-frame block w-full overflow-hidden rounded-xl bg-[#0D211A]/85 p-2 text-start"
                >
                  <div className="mb-2 flex items-center justify-between px-1 text-[9px] tracking-[0.24em] text-[#E5CA82] uppercase">
                    <span>{isAr ? item.photo.stageAr : item.photo.stageEn}</span>
                    <Gem className="h-3 w-3 text-[#34D399]" />
                  </div>
                  <img
                    src={item.photo.src}
                    alt={isAr ? item.photo.titleAr : item.photo.titleEn}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.3] w-full rounded-lg object-cover"
                  />
                  <p className="mt-2.5 px-1 text-sm font-medium text-[#FAF7F0]">
                    {isAr ? item.photo.titleAr : item.photo.titleEn}
                  </p>
                  <p className="px-1 pb-1 text-[11px] text-[#C8D9D1]/80">
                    {isAr ? item.photo.subAr : item.photo.subEn}
                  </p>
                </button>
              </div>
            ))}
          </section>

          {/* ============================================================
              CHAPTER 5: METALLIC SHIMMER DETAILS (RINGS / BANQUET)
              ============================================================ */}
          <section className="border-b border-[#C8A252]/30 bg-[#1B120C] px-5 py-11">
            <div className="mb-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setDetailTab("rings")}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  detailTab === "rings"
                    ? "bg-[#C8A252] font-semibold text-[#070B09]"
                    : "border border-[#C8A252]/40 text-[#E5CA82]"
                }`}
              >
                {isAr ? "الخواتم والزمرد" : "Emerald Rings"}
              </button>
              <button
                type="button"
                onClick={() => setDetailTab("dinner")}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  detailTab === "dinner"
                    ? "bg-[#C8A252] font-semibold text-[#070B09]"
                    : "border border-[#C8A252]/40 text-[#E5CA82]"
                }`}
              >
                {isAr ? "مأدبة الصالون" : "Salon Dinner"}
              </button>
            </div>

            <div className="vitrine-frame overflow-hidden rounded-2xl bg-[#09271E]">
              <button
                type="button"
                onClick={() =>
                  setLightboxPhoto(detailTab === "rings" ? JEWEL_PHOTOS.rings! : JEWEL_PHOTOS.dinner!)
                }
                className="block w-full"
              >
                <img
                  src={detailTab === "rings" ? EKRAN_ASSETS.ringsMacro : EKRAN_ASSETS.dinnerSalon}
                  alt={detailTab === "rings" ? (isAr ? "خواتم الزمرد" : "Emerald rings") : (isAr ? "مأدبة الصالون" : "Salon banquet")}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="ekran-motion ekran-shimmer-line h-0.5 w-full" />
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#C8A252]/30 bg-[#070B09]/70 p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#E5CA82]" />
                    <p className="text-[10px] text-[#C8A252]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF7F0]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#C8A252]/30 bg-[#070B09]/70 p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#E5CA82]" />
                    <p className="text-[10px] text-[#C8A252]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF7F0]">{displayTime}</p>
                  </div>
                </div>

                {/* Jewelry Palette */}
                <div className="flex items-center justify-between rounded-xl border border-[#C8A252]/30 bg-[#070B09]/70 px-4 py-3">
                  <span className="text-[11px] text-[#FAF7F0]">
                    {isAr ? "ألوان الدار" : "Maison Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#063B2C", "#070B09", "#C8A252", "#2B1B12", "#FAF7F0"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#FAF7F0]/35"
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
                  primaryColor={gold}
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: DARK GLASS & GOLD MAP
              ============================================================ */}
          <section className="border-b border-[#C8A252]/30 bg-[#070B09] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#E5CA82] uppercase">
                {isAr ? "خريطة الدار الزجاجية" : "DARK GLASS MAP"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#FAF7F0]">{displayVenue}</h3>
              <p className="text-xs text-[#C8A252]/80">{displayCity}</p>
            </div>

            <div className="vitrine-frame overflow-hidden rounded-2xl bg-[#071A14]">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `خريطة ${displayVenue}` : `Map to ${displayVenue}`}
              >
                <rect width="360" height="200" fill="#061712" />
                <g stroke="#C8A252" strokeOpacity="0.18" strokeWidth="1">
                  <path d="M0 50 H360 M0 100 H360 M0 150 H360" />
                  <path d="M72 0 V200 M144 0 V200 M216 0 V200 M288 0 V200" />
                </g>
                <path
                  d="M28 164 L118 118 L216 106 L312 58"
                  fill="none"
                  stroke="#E5CA82"
                  strokeWidth="2.5"
                />
                <polygon
                  points="312,42 324,58 312,74 300,58"
                  fill="#0D523E"
                  stroke="#E5CA82"
                  strokeWidth="2"
                />
              </svg>
              <div className="flex items-center justify-between border-t border-[#C8A252]/25 bg-[#09271E] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FAF7F0]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E5CA82]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C8A252] px-3.5 py-1.5 text-[11px] font-semibold text-[#070B09]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: VIP JEWELRY-BOX RSVP CARD
              ============================================================ */}
          <section className="border-b border-[#C8A252]/30 bg-[#09271E] px-5 py-12">
            <div className="vitrine-frame mx-auto max-w-md rounded-2xl bg-[#070B09] p-6">
              {rsvpDone ? (
                <div className="space-y-3 py-2 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#E5CA82]" />
                  <h4 className="text-base font-medium text-[#FAF7F0]">
                    {attendance === "yes"
                      ? isAr ? "بطاقتك VIP محفوظة داخل علبة الزمرد" : "Your VIP Keepsake Pass Is Ready"
                      : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Your Reply"}
                  </h4>
                  <p className="text-xs text-[#E5CA82]">
                    {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                  </p>
                  <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#C8A252]/45 bg-[#09271E] px-4 py-2 font-mono text-xs text-[#FAF7F0]">
                    <QrCode className="h-4 w-4 text-[#E5CA82]" />
                    <span>{vipCode}</span>
                  </div>
                  <div className="flex justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="rounded-full border border-[#C8A252]/45 px-4 py-1.5 text-[11px] text-[#E5CA82]"
                    >
                      {isAr ? "تعديل" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#C8A252] px-4 py-1.5 text-[11px] font-semibold text-[#070B09]"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                      {isAr ? "مشاركة" : "Share"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <div className="text-center">
                    <p className="text-[10px] tracking-[0.26em] text-[#E5CA82] uppercase">
                      {isAr ? "بطاقة VIP · علبة مجوهرات" : "VIP JEWELRY BOX RSVP"}
                    </p>
                    <h3 className="mt-1 text-lg font-light text-[#FAF7F0]">
                      {isAr ? "تأكيد حضورك في دار الزمرد" : "Confirm Your Salon Seat"}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttendance("yes")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs transition ${
                        attendance === "yes"
                          ? "border-[#E5CA82] bg-[#0D523E]/55 text-[#FAF7F0]"
                          : "border-[#C8A252]/25 bg-[#0A1813] text-[#C8D9D1]/75"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5 text-[#E5CA82]" />
                      {isAr ? "سأتشرف بالحضور" : "Attending"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("no")}
                      className={`rounded-xl border py-2.5 text-xs transition ${
                        attendance === "no"
                          ? "border-[#E5CA82] bg-[#0D523E]/55 text-[#FAF7F0]"
                          : "border-[#C8A252]/25 bg-[#0A1813] text-[#C8D9D1]/75"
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
                    className="w-full rounded-xl border border-[#C8A252]/35 bg-[#0A1813] px-3.5 py-2.5 text-xs text-[#FAF7F0] placeholder-[#C8A252]/45 outline-none focus:border-[#E5CA82]"
                  />

                  {attendance === "yes" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#C8A252]/30 bg-[#0A1813] px-3.5 py-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#FAF7F0]">
                        <Users className="h-3.5 w-3.5 text-[#E5CA82]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C8A252]/45 text-xs text-[#E5CA82]"
                        >
                          -
                        </button>
                        <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C8A252]/45 text-xs text-[#E5CA82]"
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
                    className="w-full resize-none rounded-xl border border-[#C8A252]/35 bg-[#0A1813] px-3.5 py-2 text-xs text-[#FAF7F0] placeholder-[#C8A252]/45 outline-none focus:border-[#E5CA82]"
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-[#C8A252] py-2.5 text-xs font-semibold text-[#070B09] shadow-lg"
                    >
                      {isAr ? "إصدار بطاقة VIP" : "Issue VIP Card"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label={isAr ? "مشاركة" : "Share"}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A252]/45 bg-[#0A1813] text-[#E5CA82]"
                    >
                      {copiedLink ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* ============================================================
              CHAPTER 8: CLOSING JEWELRY CASE WITH GOLDEN INNER GLOW
              ============================================================ */}
          <section className="bg-[#050807] px-5 py-14 text-center">
            <div className="vitrine-frame relative mx-auto max-w-sm overflow-hidden rounded-2xl">
              <img
                src={EKRAN_ASSETS.salonFinale}
                alt={displayHeadline}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050807]/94 via-transparent to-transparent" />

              {/* Closing velvet lid leaving golden light slit */}
              <div
                className={`ekran-motion pointer-events-none absolute inset-x-0 top-0 h-[48%] border-b-2 border-[#E5CA82]/80 bg-[#06241B]/95 shadow-[0_10px_40px_rgba(229,202,130,0.45)] transition-transform duration-1000 ${
                  closingLid ? "translate-y-0" : "-translate-y-full"
                }`}
              />
              <div
                className={`ekran-motion pointer-events-none absolute inset-x-0 bottom-0 h-[46%] border-t-2 border-[#E5CA82]/80 bg-[#06241B]/95 shadow-[0_-10px_40px_rgba(229,202,130,0.45)] transition-transform duration-1000 ${
                  closingLid ? "translate-y-0" : "translate-y-full"
                }`}
              />

              <div className="absolute inset-x-4 bottom-6 z-20 space-y-2">
                <p className="text-[10px] tracking-[0.28em] text-[#E5CA82] uppercase">
                  {isAr ? "ضوء ذهبي داخل الصندوق" : "GOLDEN LIGHT WITHIN"}
                </p>
                <h4 className="text-2xl font-light text-[#FAF7F0]">{displayHeadline}</h4>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setClosingLid((c) => !c)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5CA82]/60 bg-[#070B09]/85 px-4 py-1.5 text-[11px] text-[#FAF7F0]"
                  >
                    {closingLid ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    {closingLid
                      ? isAr ? "افتح الصندوق" : "Open Case"
                      : isAr ? "أغلق الصندوق" : "Close Case"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="rounded-full bg-[#C8A252] px-4 py-1.5 text-[11px] font-semibold text-[#070B09]"
                  >
                    {isAr ? "إعادة التجربة" : "Replay"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#C8A252]/65 uppercase">
              INVAILIX · EMERALD EKRAN
            </p>
          </section>
        </div>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/94 p-4 backdrop-blur-sm"
            onClick={() => setLightboxPhoto(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A252]/50 bg-[#09271E] text-[#FAF7F0]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="vitrine-frame max-h-[90vh] max-w-md overflow-hidden rounded-xl bg-[#070B09]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#C8A252]/25 p-4 text-center text-[#FAF7F0]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#E5CA82]">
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
