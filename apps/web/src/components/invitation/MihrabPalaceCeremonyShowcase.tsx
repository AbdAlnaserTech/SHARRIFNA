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
  Landmark,
  Sparkles,
  Ticket,
  KeyRound,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface MihrabPalaceCeremonyShowcaseProps {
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

interface PalacePhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const MIHRAB_ASSETS = {
  brideDome: "/images/templates/palace-gates/mihrab-bride-dome.webp",
  doorsClosed: "/images/templates/palace-gates/mihrab-doors-closed.webp",
  groomMashrabiya: "/images/templates/palace-gates/mihrab-groom-mashrabiya.webp",
  doorsOpening: "/images/templates/palace-gates/mihrab-doors-opening.webp",
  hallCouple: "/images/templates/palace-gates/mihrab-hall-couple.webp",
  ringsBox: "/images/templates/palace-gates/mihrab-rings-box.webp",
  banquetHall: "/images/templates/palace-gates/mihrab-banquet-hall.webp",
  grandFinale: "/images/templates/palace-gates/mihrab-grand-finale.webp",
} as const;

const PALACE_PHOTOS: Record<string, PalacePhoto> = {
  brideDome: {
    id: "bride-dome",
    src: MIHRAB_ASSETS.brideDome,
    titleAr: "العروس تحت قبة المحراب",
    titleEn: "Bride Beneath the Mihrab Dome",
    subAr: "رخام زمردي ونقوش إسلامية مذهّبة تحت الثريا الكبرى",
    subEn: "Emerald marble arches and gilded geometric dome lighting",
  },
  groomMashrabiya: {
    id: "groom-mashrabiya",
    src: MIHRAB_ASSETS.groomMashrabiya,
    titleAr: "العريس بجانب المشربية",
    titleEn: "Groom Beside the Mashrabiya",
    subAr: "ضوء يتسلل عبر الزخارف الهندسية الذهبية الدقيقة",
    subEn: "Golden daylight filtering through carved geometric latticework",
  },
  hallCouple: {
    id: "hall-couple",
    src: MIHRAB_ASSETS.hallCouple,
    titleAr: "رواق الأقواس والثريات",
    titleEn: "Gallery of Pointed Arches",
    subAr: "لقاء ملكي تحت صف من الأقواس المذهّبة المتتالية",
    subEn: "Beneath repeating gilded arches and crystal chandeliers",
  },
  ringsBox: {
    id: "rings-box",
    src: MIHRAB_ASSETS.ringsBox,
    titleAr: "صندوق الخواتم الملكي",
    titleEn: "Royal Filigree Ring Box",
    subAr: "مخمل كحلي، ذهب عتيق، لآلئ وورود بيضاء على الرخام الداكن",
    subEn: "Midnight-navy velvet, antique gold filigree, pearls & white roses",
  },
  banquetHall: {
    id: "banquet-hall",
    src: MIHRAB_ASSETS.banquetHall,
    titleAr: "قاعة المأدبة الكبرى",
    titleEn: "The Grand Banquet Hall",
    subAr: "كراسٍ كحلية مخملية وشمعدانات ذهبية وسط جدران المشربية",
    subEn: "Midnight-navy seating & golden candelabras within mashrabiya halls",
  },
  grandFinale: {
    id: "grand-finale",
    src: MIHRAB_ASSETS.grandFinale,
    titleAr: "قلب قاعة المحراب",
    titleEn: "Heart of the Mihrab Hall",
    subAr: "انعكاس الضوء الملكي على الرخام الداكن تحت الثريات",
    subEn: "Illuminated mihrab reflection across dark polished marble",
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

export function MihrabPalaceCeremonyShowcase({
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
  cityAr = "الدوحة، قطر",
  cityEn = "Doha, Qatar",
  eventDate,
  dateStrAr = "20 نوفمبر 2026",
  dateStrEn = "November 20, 2026",
  timeStrAr = "08:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_palace_gates_mihrab.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: MihrabPalaceCeremonyShowcaseProps) {
  const isAr = locale === "ar";
  const gold = accentColor || "#D4AF37";
  const isTablet = viewportMode === "tablet";

  const [doorsOpen, setDoorsOpen] = useState(false);
  const [doorsSwinging, setDoorsSwinging] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [detailTab, setDetailTab] = useState<"rings" | "banquet">("rings");
  const [lightboxPhoto, setLightboxPhoto] = useState<PalacePhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP royal attendance ticket state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpIssued, setRsvpIssued] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Subtle royal harp ambience (user-initiated)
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

      // Hijaz-inspired gentle royal interval
      const notes = [293.66, 311.13, 369.99, 392.0, 440.0, 369.99];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[idx % notes.length] ?? 293.66;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.028, now + 0.45);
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

  const handleOpenDoors = () => {
    setDoorsSwinging(true);
    window.setTimeout(() => {
      setDoorsOpen(true);
      setDoorsSwinging(false);
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 680);
  };

  const handleReplayDoors = () => {
    setDoorsOpen(false);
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
        : "https://invailix.vercel.app/templates/palace-gates";
    const shareTitle = isAr ? `${headlineAr} — محراب القصر` : `${headlineEn} — Mihrab Palace Ceremony`;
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
      setToast(isAr ? "تم نسخ رابط دعوة محراب القصر" : "Mihrab Palace link copied");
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
    setRsvpIssued(true);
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
  const ticketCode = `MHR-2027-${String((guestCount * 79 + guestName.length * 11) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#D4AF37]/45 bg-[#0B1526] text-[#FAF6EC] shadow-[0_32px_95px_rgba(4,9,18,0.85)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .mihrab-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .mashrabiya-border {
          border: 2px solid #D4AF37;
          box-shadow:
            inset 0 0 0 2px #0B1526,
            inset 0 0 0 4px rgba(212,175,55,0.45),
            0 20px 45px rgba(0,0,0,0.6);
        }
        .islamic-tile-bg {
          background-image:
            radial-gradient(rgba(212,175,55,0.12) 1px, transparent 1px),
            radial-gradient(rgba(12,38,32,0.5) 1px, transparent 1px);
          background-size: 20px 20px;
          background-position: 0 0, 10px 10px;
        }
      `}</style>

      {/* Top Royal Palace Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#D4AF37]/25 bg-[#0B1526]/92 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.24em] text-[#F0D57C] uppercase">
          <Landmark className="h-3.5 w-3.5" style={{ color: gold }} />
          <span>{isAr ? "محراب القصر" : "MIHRAB PALACE"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#10203A] text-[#F0D57C]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#D4AF37]/40 bg-[#10203A] px-2.5 py-1 text-[10px] font-medium text-[#FAF6EC]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayDoors}
            aria-label={isAr ? "إعادة الأبواب" : "Replay doors"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#10203A] text-[#F0D57C]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full border border-[#D4AF37]/55 bg-[#0C2620]/95 px-4 py-2 text-center text-xs text-[#FAF6EC] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: CLOSED GILDED PALACE DOORS OPENER
          ============================================================ */}
      {!doorsOpen ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-center overflow-hidden bg-[#091220] px-6 py-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={MIHRAB_ASSETS.doorsClosed}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={MIHRAB_ASSETS.doorsClosed}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#091220]/72 via-[#091220]/20 to-[#091220]/90" />

          {/* Left & Right Swinging Gilded Doors */}
          <div
            className={`mihrab-motion pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-left border-e-2 border-[#D4AF37]/80 bg-[linear-gradient(90deg,rgba(11,21,38,0.45)_0%,rgba(212,175,55,0.16)_100%)] transition-transform duration-700 ${
              doorsSwinging ? "-translate-x-full opacity-0" : "translate-x-0"
            }`}
          />
          <div
            className={`mihrab-motion pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-right border-s-2 border-[#D4AF37]/80 bg-[linear-gradient(270deg,rgba(11,21,38,0.45)_0%,rgba(212,175,55,0.16)_100%)] transition-transform duration-700 ${
              doorsSwinging ? "translate-x-full opacity-0" : "translate-x-0"
            }`}
          />

          <div className="relative z-10 mb-8 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/55 bg-[#0B1526]/75 px-4 py-1 text-[10px] tracking-[0.26em] text-[#F0D57C] uppercase backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#D4AF37]" />
              {isAr ? "بوابة قاعة المحراب الملكية" : "ROYAL MIHRAB GATES"}
            </span>
            <h1 className="pt-2 text-3xl font-light tracking-wide text-[#FAF6EC] drop-shadow-lg">
              {displayHeadline}
            </h1>
            <p className="text-xs text-[#F0D57C]">{displayDate}</p>
          </div>

          <button
            type="button"
            onClick={handleOpenDoors}
            className={`mihrab-motion group relative z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#F0D57C] bg-[radial-gradient(circle_at_30%_30%,#1B4D3E_0%,#0B2620_65%,#061511_100%)] text-[#FAF6EC] shadow-[0_18px_48px_rgba(0,0,0,0.8),0_0_0_6px_rgba(212,175,55,0.28)] transition-all duration-300 hover:scale-105 ${
              doorsSwinging ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <KeyRound className="mb-1 h-5 w-5 text-[#F0D57C] transition-transform duration-300 group-hover:rotate-12" />
            <span className="text-[11px] font-semibold tracking-wider">
              {isAr ? "افتح الأبواب" : "OPEN GATES"}
            </span>
          </button>

          <p className="relative z-10 mt-8 max-w-xs text-[11px] leading-relaxed text-[#E7DEC8]/90">
            {isAr
              ? "اضغط لفتح أبواب القصر المذهّبة والدخول إلى قاعة المحراب الرخامية"
              : "Touch to open the gilded doors and enter the marble mihrab hall"}
          </p>
        </div>
      ) : (
        <div>
          {/* ============================================================
              10-SECOND PALACE DOORS FILM
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#D4AF37]/30 bg-[#070E1A] px-4 py-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.26em] text-[#F0D57C] uppercase">
                <span>{isAr ? "افتتاحية الأبواب الملكية" : "PALACE DOORS FILM"}</span>
                <span>00:10</span>
              </div>
              <div className="mashrabiya-border relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-xl">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={MIHRAB_ASSETS.doorsClosed}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1526]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-3.5 py-1.5 text-[11px] font-semibold text-[#0B1526]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#0B1526]/80 text-[#F0D57C]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="rounded-full border border-[#F0D57C]/40 bg-[#0B1526]/80 px-3 py-1.5 text-[10px] text-[#FAF6EC]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: COUPLE NAMES INSIDE A GEOMETRIC MIHRAB ARCH
              ============================================================ */}
          <section className="islamic-tile-bg border-b border-[#D4AF37]/30 bg-[#0C2620] px-5 py-12 text-center">
            <div className="mx-auto max-w-sm rounded-t-[999px] rounded-b-2xl border-[3px] border-[#D4AF37] bg-[#0B1526] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[3/4.3] overflow-hidden rounded-t-[999px] rounded-b-xl">
                <img
                  src={customPhotoUrl || MIHRAB_ASSETS.doorsOpening}
                  alt={displayHeadline}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1526]/92 via-[#0B1526]/20 to-transparent" />
                <div className="absolute inset-x-4 bottom-6 space-y-1.5">
                  <p className="text-[10px] tracking-[0.24em] text-[#F0D57C] uppercase">
                    {displayHosts}
                  </p>
                  <h2 className="text-3xl font-light text-[#FAF6EC] drop-shadow">
                    {displayHeadline}
                  </h2>
                  <div className="mx-auto my-2 flex items-center justify-center gap-2">
                    <span className="h-px w-10 bg-[#D4AF37]" />
                    <span className="h-2 w-2 rotate-45 bg-[#D4AF37]" />
                    <span className="h-px w-10 bg-[#D4AF37]" />
                  </div>
                  <p className="text-xs leading-relaxed text-[#FAF6EC]/90">{displayPoem}</p>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: ORNATE GOLDEN DISC COUNTDOWN
              ============================================================ */}
          <section className="border-b border-[#D4AF37]/30 bg-[#0B1526] px-5 py-10 text-center">
            <div className="mx-auto max-w-xs rounded-full border-2 border-[#D4AF37] bg-[radial-gradient(circle_at_center,#102442_0%,#091220_75%)] p-6 shadow-[0_0_0_6px_rgba(212,175,55,0.14),0_20px_45px_rgba(0,0,0,0.65)]">
              <p className="text-[9px] tracking-[0.28em] text-[#F0D57C] uppercase">
                {isAr ? "القرص الذهبي" : "GOLDEN MEDALLION"}
              </p>
              <p className="mt-1 mb-4 text-xs text-[#E7DEC8]">{displayDate}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { val: countdown.days, label: isAr ? "يوم" : "DAYS" },
                  { val: countdown.hours, label: isAr ? "ساعة" : "HRS" },
                  { val: countdown.minutes, label: isAr ? "دقيقة" : "MIN" },
                  { val: countdown.seconds, label: isAr ? "ثانية" : "SEC" },
                ].map((u) => (
                  <div key={u.label} className="rounded-xl border border-[#D4AF37]/35 bg-[#0C2620]/65 py-2.5">
                    <div className="text-2xl font-light text-[#F0D57C] tabular-nums">
                      {mounted ? String(u.val).padStart(2, "0") : "--"}
                    </div>
                    <div className="text-[9px] tracking-[0.2em] text-[#FAF6EC]/80">{u.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: MASHRABIYA-FRAMED PALACE HALLS
              ============================================================ */}
          <section className="space-y-9 border-b border-[#D4AF37]/30 bg-[#0A1D18] px-5 py-12">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#F0D57C] uppercase">
                {isAr ? "قاعات القصر والمشربيات" : "PALACE HALLS"}
              </p>
              <h3 className="mt-1 text-xl font-light text-[#FAF6EC]">
                {isAr ? "دخول ملكي عبر الرخام والذهب" : "Through Marble & Gold"}
              </h3>
            </div>

            {[
              {
                photo: PALACE_PHOTOS.brideDome!,
                align: "start",
              },
              {
                photo: PALACE_PHOTOS.groomMashrabiya!,
                align: "end",
              },
              {
                photo: PALACE_PHOTOS.hallCouple!,
                align: "center",
              },
            ].map((item) => (
              <div
                key={item.photo.id}
                className={`${item.align === "end" ? "ms-auto max-w-[90%]" : item.align === "start" ? "max-w-[90%]" : "mx-auto max-w-full"}`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(item.photo)}
                  className="mashrabiya-border block w-full overflow-hidden rounded-xl bg-[#0B1526] p-1.5"
                >
                  <img
                    src={item.photo.src}
                    alt={isAr ? item.photo.titleAr : item.photo.titleEn}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.3] w-full rounded-lg object-cover"
                  />
                </button>
                <p className="mt-2.5 text-sm font-medium text-[#F0D57C]">
                  {isAr ? item.photo.titleAr : item.photo.titleEn}
                </p>
                <p className="text-[11px] text-[#DCE4E0]/80">
                  {isAr ? item.photo.subAr : item.photo.subEn}
                </p>
              </div>
            ))}
          </section>

          {/* ============================================================
              CHAPTER 5: ROYAL DETAILS (RINGS BOX & BANQUET SWITCH)
              ============================================================ */}
          <section className="border-b border-[#D4AF37]/30 bg-[#0B1526] px-5 py-11">
            <div className="mb-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setDetailTab("rings")}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  detailTab === "rings"
                    ? "bg-[#D4AF37] font-semibold text-[#0B1526]"
                    : "border border-[#D4AF37]/40 text-[#F0D57C]"
                }`}
              >
                {isAr ? "صندوق الخواتم" : "Ring Box"}
              </button>
              <button
                type="button"
                onClick={() => setDetailTab("banquet")}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  detailTab === "banquet"
                    ? "bg-[#D4AF37] font-semibold text-[#0B1526]"
                    : "border border-[#D4AF37]/40 text-[#F0D57C]"
                }`}
              >
                {isAr ? "قاعة المأدبة" : "Banquet Hall"}
              </button>
            </div>

            <div className="mashrabiya-border overflow-hidden rounded-2xl bg-[#10203A]">
              <button
                type="button"
                onClick={() =>
                  setLightboxPhoto(detailTab === "rings" ? PALACE_PHOTOS.ringsBox! : PALACE_PHOTOS.banquetHall!)
                }
                className="block w-full"
              >
                <img
                  src={detailTab === "rings" ? MIHRAB_ASSETS.ringsBox : MIHRAB_ASSETS.banquetHall}
                  alt={detailTab === "rings" ? (isAr ? "صندوق الخواتم" : "Ring box") : (isAr ? "قاعة المأدبة" : "Banquet hall")}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0B1526] p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#F0D57C]" />
                    <p className="text-[10px] text-[#D4AF37]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF6EC]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0B1526] p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#F0D57C]" />
                    <p className="text-[10px] text-[#D4AF37]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#FAF6EC]">{displayTime}</p>
                  </div>
                </div>

                {/* Palace Palette */}
                <div className="flex items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B1526] px-4 py-3">
                  <span className="text-[11px] text-[#E7DEC8]">
                    {isAr ? "ألوان القصر الملكي" : "Palace Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#D4AF37", "#0B1526", "#0C2620", "#FAF6EC"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#FAF6EC]/35"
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
              CHAPTER 6: PALACE FLOORPLAN MAP WITH GOLDEN AXIS
              ============================================================ */}
          <section className="border-b border-[#D4AF37]/30 bg-[#091220] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#F0D57C] uppercase">
                {isAr ? "مخطط القصر والمسار الذهبي" : "PALACE PLAN & GOLDEN AXIS"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#FAF6EC]">{displayVenue}</h3>
              <p className="text-xs text-[#D4AF37]/80">{displayCity}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-[#0B1526]">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `مخطط ${displayVenue}` : `Palace plan for ${displayVenue}`}
              >
                <rect width="360" height="200" fill="#0A1424" />
                <rect x="28" y="20" width="304" height="160" fill="none" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="1.5" />
                {/* Symmetrical rooms */}
                <rect x="44" y="36" width="84" height="58" fill="#0C2620" stroke="#D4AF37" strokeOpacity="0.5" />
                <rect x="232" y="36" width="84" height="58" fill="#0C2620" stroke="#D4AF37" strokeOpacity="0.5" />
                {/* Central Mihrab Dome */}
                <circle cx="180" cy="64" r="30" fill="#0C2620" stroke="#D4AF37" strokeWidth="1.8" />
                {/* Golden ceremonial axis */}
                <line x1="180" y1="176" x2="180" y2="64" stroke="#F0D57C" strokeWidth="3" strokeDasharray="6 5" />
                <circle cx="180" cy="176" r="5" fill="#D4AF37" />
                <circle cx="180" cy="64" r="8" fill="#F0D57C" stroke="#0B1526" strokeWidth="2" />
                <text x="180" y="192" textAnchor="middle" fill="#D4AF37" fontSize="9">{isAr ? "البوابة" : "GATES"}</text>
                <text x="86" y="68" textAnchor="middle" fill="#FAF6EC" fontSize="8">{isAr ? "الرواق" : "GALLERY"}</text>
                <text x="274" y="68" textAnchor="middle" fill="#FAF6EC" fontSize="8">{isAr ? "المأدبة" : "BANQUET"}</text>
                <text x="180" y="29" textAnchor="middle" fill="#F0D57C" fontSize="8" fontWeight="bold">{isAr ? "المحراب" : "MIHRAB"}</text>
              </svg>
              <div className="flex items-center justify-between border-t border-[#D4AF37]/25 bg-[#0F1E36] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FAF6EC]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#F0D57C]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D4AF37] px-3.5 py-1.5 text-[11px] font-semibold text-[#0B1526]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: ROYAL ATTENDANCE TICKET RSVP
              ============================================================ */}
          <section className="islamic-tile-bg border-b border-[#D4AF37]/30 bg-[#0C2620] px-5 py-12">
            <div className="mashrabiya-border mx-auto max-w-md overflow-hidden rounded-2xl bg-[#0B1526]">
              <div className="flex items-center justify-between border-b border-dashed border-[#D4AF37]/45 bg-[#10203A] px-5 py-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.24em] text-[#F0D57C] uppercase">
                  <Ticket className="h-3.5 w-3.5" />
                  {isAr ? "تذكرة حضور ملكية" : "ROYAL COMMAND TICKET"}
                </span>
                <span className="font-mono text-[10px] text-[#F0D57C]">{ticketCode}</span>
              </div>

              <div className="p-5">
                {rsvpIssued ? (
                  <div className="space-y-4 py-2 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#F0D57C]" />
                    <h4 className="text-base font-medium text-[#FAF6EC]">
                      {attendance === "yes"
                        ? isAr ? "صدرت تذكرتك الملكية لدخول قاعة المحراب" : "Your Royal Ticket Is Issued"
                        : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Your Reply"}
                    </h4>
                    <p className="text-xs text-[#F0D57C]">
                      {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                    </p>
                    <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/45 bg-[#0C2620] px-4 py-2 font-mono text-xs text-[#FAF6EC]">
                      <QrCode className="h-4 w-4 text-[#F0D57C]" />
                      <span>{ticketCode}</span>
                    </div>
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpIssued(false)}
                        className="rounded-full border border-[#D4AF37]/45 px-4 py-1.5 text-[11px] text-[#F0D57C]"
                      >
                        {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-4 py-1.5 text-[11px] font-semibold text-[#0B1526]"
                      >
                        {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                        {isAr ? "مشاركة" : "Share"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <div className="text-center">
                      <h3 className="text-lg font-light text-[#FAF6EC]">
                        {isAr ? "تأكيد التشريف في قاعة المحراب" : "Confirm Royal Attendance"}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAttendance("yes")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs transition ${
                          attendance === "yes"
                            ? "border-[#F0D57C] bg-[#D4AF37]/20 text-[#FAF6EC]"
                            : "border-[#D4AF37]/25 bg-[#08101E] text-[#DCE4E0]/75"
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5 text-[#F0D57C]" />
                        {isAr ? "سأتشرف بالحضور" : "Attending"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendance("no")}
                        className={`rounded-xl border py-2.5 text-xs transition ${
                          attendance === "no"
                            ? "border-[#F0D57C] bg-[#D4AF37]/20 text-[#FAF6EC]"
                            : "border-[#D4AF37]/25 bg-[#08101E] text-[#DCE4E0]/75"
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
                      className="w-full rounded-xl border border-[#D4AF37]/35 bg-[#08101E] px-3.5 py-2.5 text-xs text-[#FAF6EC] placeholder-[#D4AF37]/45 outline-none focus:border-[#F0D57C]"
                    />

                    {attendance === "yes" && (
                      <div className="flex items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#08101E] px-3.5 py-2">
                        <span className="flex items-center gap-1.5 text-xs text-[#FAF6EC]">
                          <Users className="h-3.5 w-3.5 text-[#F0D57C]" />
                          {isAr ? "عدد الضيوف" : "Guests"}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AF37]/45 text-xs text-[#F0D57C]"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AF37]/45 text-xs text-[#F0D57C]"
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
                      placeholder={isAr ? "تهنئة ملكية للعروسين (اختياري)" : "A warm blessing for the couple (optional)"}
                      className="w-full resize-none rounded-xl border border-[#D4AF37]/35 bg-[#08101E] px-3.5 py-2 text-xs text-[#FAF6EC] placeholder-[#D4AF37]/45 outline-none focus:border-[#F0D57C]"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-full bg-[#D4AF37] py-2.5 text-xs font-semibold text-[#0B1526] shadow-lg transition hover:bg-[#E7C660]"
                      >
                        {isAr ? "إصدار التذكرة الملكية" : "Issue Royal Ticket"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label={isAr ? "مشاركة" : "Share"}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/45 bg-[#08101E] text-[#F0D57C]"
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
              CHAPTER 8: GRAND ILLUMINATED MIHRAB FINALE
              ============================================================ */}
          <section className="bg-[#0B1526] px-5 py-14 text-center">
            <div className="mashrabiya-border relative mx-auto max-w-sm overflow-hidden rounded-2xl">
              <img
                src={MIHRAB_ASSETS.grandFinale}
                alt={displayHeadline}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#091220]/94 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-6 space-y-2">
                <p className="text-[10px] tracking-[0.28em] text-[#F0D57C] uppercase">
                  {isAr ? "تحت قبة المحراب والثريات" : "BENEATH THE MIHRAB DOME"}
                </p>
                <h4 className="text-2xl font-light text-[#FAF6EC]">{displayHeadline}</h4>
                <p className="text-xs text-[#E7DEC8]">{displayDate}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReplayDoors}
                    className="rounded-full bg-[#D4AF37] px-5 py-2 text-[11px] font-semibold text-[#0B1526]"
                  >
                    {isAr ? "إعادة فتح الأبواب" : "Reopen Palace Gates"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#D4AF37]/65 uppercase">
              INVAILIX · MIHRAB PALACE CEREMONY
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
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#0B1526] text-[#FAF6EC]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="mashrabiya-border max-h-[90vh] max-w-md overflow-hidden rounded-xl bg-[#0B1526]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#D4AF37]/25 p-4 text-center text-[#FAF6EC]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#F0D57C]">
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
