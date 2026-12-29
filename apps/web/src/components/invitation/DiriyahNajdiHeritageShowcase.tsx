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
  Compass,
  Coffee,
  Flame,
  Trees,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface DiriyahNajdiHeritageShowcaseProps {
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

interface DiriyahPhoto {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const DIRIYAH_ASSETS = {
  brideDoor: "/images/templates/diriyah-najdi/diriyah-bride-door.webp",
  mudGate: "/images/templates/diriyah-najdi/diriyah-mud-gate.webp",
  dallahRings: "/images/templates/diriyah-najdi/diriyah-dallah-rings.webp",
  majlisCoffee: "/images/templates/diriyah-najdi/diriyah-majlis-coffee.webp",
  archwayCouple: "/images/templates/diriyah-najdi/diriyah-archway-couple.webp",
  courtyardDinner: "/images/templates/diriyah-najdi/diriyah-courtyard-dinner.webp",
  aerialSunset: "/images/templates/diriyah-najdi/diriyah-aerial-sunset.webp",
} as const;

const DIRIYAH_PHOTOS: Record<string, DiriyahPhoto> = {
  bride: {
    id: "bride",
    src: DIRIYAH_ASSETS.brideDoor,
    titleAr: "إطلالة عند الباب النجدي المحفور",
    titleEn: "Beside the Carved Najdi Door",
    subAr: "تطريز نجدي عاجي وكوّات مثلثة مضاءة بالفوانيس",
    subEn: "Najdi embroidery framed by wooden carvings and lantern niches",
  },
  majlis: {
    id: "majlis",
    src: DIRIYAH_ASSETS.majlisCoffee,
    titleAr: "جلسة القهوة في الفناء الطيني",
    titleEn: "Coffee in the Mud-Brick Majlis",
    subAr: "كرم الضيافة السعودية بين البشت النجدي والنخيل",
    subEn: "Traditional hospitality amidst palm fronds & woven textiles",
  },
  dallah: {
    id: "dallah",
    src: DIRIYAH_ASSETS.dallahRings,
    titleAr: "الدلة والبخور وخواتم العهد",
    titleEn: "Dallah, Bakhoor & Wedding Rings",
    subAr: "تفاصيل الضيافة النجدية على الكتان المطرز",
    subEn: "Brass dallah, dates, incense & gold rings on Najdi linen",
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

function NajdiTriangleStrip({ color = "#C8A04A" }: { color?: string }) {
  return (
    <div
      className="h-3 w-full opacity-75"
      style={{
        backgroundImage: `linear-gradient(135deg, ${color} 25%, transparent 25%), linear-gradient(225deg, ${color} 25%, transparent 25%)`,
        backgroundPosition: "8px 0, 8px 0",
        backgroundSize: "16px 16px",
        backgroundRepeat: "repeat-x",
      }}
    />
  );
}

export function DiriyahNajdiHeritageShowcase({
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
  dateStrAr = "14 يناير 2027",
  dateStrEn = "January 14, 2027",
  timeStrAr = "07:30 مساءً",
  timeStrEn = "7:30 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_diriyah_najdi_heritage.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: DiriyahNajdiHeritageShowcaseProps) {
  const isAr = locale === "ar";
  const gold = accentColor || "#C8A04A";
  const isTablet = viewportMode === "tablet";

  const [gateOpen, setGateOpen] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [finaleView, setFinaleView] = useState<"courtyard" | "aerial">("courtyard");
  const [lightboxPhoto, setLightboxPhoto] = useState<DiriyahPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP heritage guest card state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Gentle Najdi acoustic ambient Web Audio (user-initiated)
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

      const oudScale = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = oudScale[idx % oudScale.length] ?? 293.66;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.028, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.7);
      };
      playTone();
      musicTimerRef.current = window.setInterval(playTone, 2100);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleOpenGate = () => {
    setGateOpen(true);
    window.setTimeout(() => {
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 180);
  };

  const handleReplay = () => {
    setGateOpen(false);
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
        : "https://invailix.vercel.app/templates/diriyah-najdi";
    const shareTitle = isAr ? `${headlineAr} — ليالي الدرعية` : `${headlineEn} — Diriyah Najdi Heritage`;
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
      setToast(isAr ? "تم نسخ رابط دعوة ليالي الدرعية" : "Diriyah Najdi link copied");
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
  const guestCode = `DRH-2027-${String((guestCount * 73 + guestName.length * 17) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#C8A04A]/45 bg-[#2A1C12] text-[#FAF3E6] shadow-[0_32px_95px_rgba(24,14,8,0.8)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .diriyah-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .najdi-clay-bg {
          background-image:
            radial-gradient(rgba(166,82,50,0.09) 1px, transparent 1px),
            linear-gradient(180deg, #F6ECDC 0%, #E7D6BC 100%);
          background-size: 16px 16px, 100% 100%;
        }
        .najdi-window-frame {
          border: 2px solid #C8A04A;
          box-shadow:
            inset 0 0 0 2px #4A2E1B,
            0 18px 40px rgba(0,0,0,0.45);
        }
      `}</style>

      {/* Top Najdi Heritage Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#C8A04A]/30 bg-[#3B2618]/92 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] text-[#F0D594] uppercase">
          <Trees className="h-3.5 w-3.5 text-[#7CA06E]" />
          <span>{isAr ? "ليالي الدرعية" : "DIRIYAH NAJDI"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C8A04A]/45 bg-[#523522] text-[#F0D594]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#C8A04A]/45 bg-[#523522] px-2.5 py-1 text-[10px] font-medium text-[#FAF3E6]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplay}
            aria-label={isAr ? "إعادة البوابة" : "Replay gate"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C8A04A]/45 bg-[#523522] text-[#F0D594]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full border border-[#C8A04A]/55 bg-[#4A2E1B]/95 px-4 py-2 text-center text-xs text-[#FAF3E6] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: NAJDI MUD-BRICK GATE OPENER
          ============================================================ */}
      {!gateOpen ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-end overflow-hidden bg-[#2A1C12] px-6 pb-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={DIRIYAH_ASSETS.mudGate}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={DIRIYAH_ASSETS.mudGate}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#24160D]/94 via-[#24160D]/20 to-[#24160D]/55" />

          <div className="relative z-10 w-full max-w-xs overflow-hidden rounded-2xl border-2 border-[#C8A04A]/70 bg-[#3C2617]/88 shadow-2xl backdrop-blur-sm">
            <NajdiTriangleStrip color="#C8A04A" />
            <div className="space-y-2 p-6">
              <p className="text-[10px] tracking-[0.26em] text-[#F0D594] uppercase">
                {isAr ? "بوابة الدرعية التراثية" : "NAJDI CLAY GATE"}
              </p>
              <h1 className="text-3xl font-light text-[#FAF3E6]">{displayHeadline}</h1>
              <p className="text-xs text-[#DFC7A6]">{displayDate}</p>
              <button
                type="button"
                onClick={handleOpenGate}
                className="diriyah-motion mt-4 w-full rounded-full bg-[#C8A04A] py-3 text-xs font-semibold tracking-wider text-[#2A1C12] shadow-lg transition hover:bg-[#DFBB67]"
              >
                {isAr ? "ادخل ليالي الدرعية" : "ENTER DIRIYAH"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* ============================================================
              10-SECOND AERIAL DIRIYAH FILM
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#C8A04A]/30 bg-[#1F140C] px-4 py-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.24em] text-[#F0D594] uppercase">
                <span>{isAr ? "جولة جوية · مباني الدرعية" : "AERIAL DIRIYAH FILM"}</span>
                <span>00:10</span>
              </div>
              <div className="najdi-window-frame relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-xl">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={DIRIYAH_ASSETS.aerialSunset}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#24160D]/75 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#C8A04A] px-3.5 py-1.5 text-[11px] font-semibold text-[#24160D]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C8A04A]/50 bg-[#24160D]/80 text-[#F0D594]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="rounded-full border border-[#F0D594]/40 bg-[#24160D]/80 px-3 py-1.5 text-[10px] text-[#FAF3E6]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: CLAY PLAQUE & NAJDI ARCHWAY COUPLE
              ============================================================ */}
          <section className="najdi-clay-bg border-b border-[#C8A04A]/35 px-5 py-11 text-[#3B2618]">
            <div className="mx-auto mb-5 max-w-sm overflow-hidden rounded-xl border-2 border-[#A65232]/50 bg-[#FAF3E6] text-center shadow-sm">
              <NajdiTriangleStrip color="#A65232" />
              <div className="p-5">
                <p className="text-[10px] tracking-[0.22em] text-[#A65232] uppercase">
                  {displayHosts}
                </p>
                <h2 className="mt-1.5 text-3xl font-light text-[#3B2618]">{displayHeadline}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#6E472C]">{displayPoem}</p>
              </div>
            </div>
            <div className="najdi-window-frame overflow-hidden rounded-xl">
              <img
                src={customPhotoUrl || DIRIYAH_ASSETS.archwayCouple}
                alt={displayHeadline}
                className="aspect-[3/4.3] w-full object-cover"
              />
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: CIRCULAR NAJDI MOTIF COUNTDOWN
              ============================================================ */}
          <section className="border-b border-[#C8A04A]/30 bg-[#4A2E1B] px-5 py-11 text-center">
            <div className="mx-auto max-w-xs rounded-full border-2 border-[#C8A04A] bg-[radial-gradient(circle_at_center,#6E472C_0%,#3B2415_75%)] p-6 shadow-[0_0_0_6px_rgba(200,160,74,0.16),0_20px_45px_rgba(0,0,0,0.45)]">
              <p className="text-[9px] tracking-[0.28em] text-[#F0D594] uppercase">
                {isAr ? "نقش نجدي دائري" : "NAJDI SUN WHEEL"}
              </p>
              <p className="mt-1 mb-4 text-xs text-[#DFC7A6]">{displayDate}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { val: countdown.days, label: isAr ? "يوم" : "DAYS" },
                  { val: countdown.hours, label: isAr ? "ساعة" : "HRS" },
                  { val: countdown.minutes, label: isAr ? "دقيقة" : "MIN" },
                  { val: countdown.seconds, label: isAr ? "ثانية" : "SEC" },
                ].map((u) => (
                  <div key={u.label} className="rounded-xl border border-[#C8A04A]/45 bg-[#2A1C12]/70 py-2.5">
                    <div className="text-2xl font-light text-[#F0D594] tabular-nums">
                      {mounted ? String(u.val).padStart(2, "0") : "--"}
                    </div>
                    <div className="text-[9px] tracking-[0.2em] text-[#FAF3E6]/85">{u.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: ALLEY JOURNEY (NAJDI WINDOW FRAMES)
              ============================================================ */}
          <section className="space-y-9 border-b border-[#C8A04A]/30 bg-[#2A1C12] px-5 py-12">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#F0D594] uppercase">
                {isAr ? "رحلة عبر أزقة الدرعية" : "THROUGH DIRIYAH ALLEYS"}
              </p>
              <h3 className="mt-1 text-xl font-light text-[#FAF3E6]">
                {isAr ? "نوافذ الطين والضيافة" : "Windows of Clay & Warmth"}
              </h3>
            </div>

            {[
              { photo: DIRIYAH_PHOTOS.bride!, align: "me-auto w-[90%]" },
              { photo: DIRIYAH_PHOTOS.majlis!, align: "ms-auto w-[90%]" },
            ].map((item) => (
              <div key={item.photo.id} className={item.align}>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(item.photo)}
                  className="najdi-window-frame block w-full overflow-hidden rounded-xl bg-[#3B2618] p-1.5 text-start"
                >
                  <img
                    src={item.photo.src}
                    alt={isAr ? item.photo.titleAr : item.photo.titleEn}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.3] w-full rounded-lg object-cover"
                  />
                  <div className="px-2 pt-3 pb-1">
                    <p className="text-sm font-medium text-[#F0D594]">
                      {isAr ? item.photo.titleAr : item.photo.titleEn}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#DFC7A6]/85">
                      {isAr ? item.photo.subAr : item.photo.subEn}
                    </p>
                  </div>
                </button>
              </div>
            ))}
          </section>

          {/* ============================================================
              CHAPTER 5: DALLAH, BAKHOOR, RINGS & DETAILS
              ============================================================ */}
          <section className="najdi-clay-bg border-b border-[#C8A04A]/35 px-5 py-11 text-[#3B2618]">
            <div className="overflow-hidden rounded-2xl border border-[#C8A04A]/70 bg-[#FAF3E6] shadow-md">
              <button
                type="button"
                onClick={() => setLightboxPhoto(DIRIYAH_PHOTOS.dallah!)}
                className="block w-full"
              >
                <img
                  src={DIRIYAH_ASSETS.dallahRings}
                  alt={isAr ? "الدلة والبخور وخواتم العهد" : "Dallah, bakhoor & wedding rings"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/11] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#D4BD9B] bg-[#F2E7D5] p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#A65232]" />
                    <p className="text-[10px] text-[#6E472C]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#3B2618]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#D4BD9B] bg-[#F2E7D5] p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#A65232]" />
                    <p className="text-[10px] text-[#6E472C]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#3B2618]">{displayTime}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#D4BD9B] bg-[#F2E7D5] px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#3B2618]">
                    <Coffee className="h-3.5 w-3.5 text-[#A65232]" />
                    {isAr ? "ألوان الدرعية" : "Diriyah Palette"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#6E472C", "#DFC7A6", "#C8A04A", "#3D5A38", "#A65232"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#3B2618]/25"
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
                  primaryColor="#6E472C"
                />
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 6: HERITAGE DISTRICT ALLEY MAP
              ============================================================ */}
          <section className="border-b border-[#C8A04A]/30 bg-[#322015] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.26em] text-[#F0D594] uppercase">
                {isAr ? "مسار الحي التراثي" : "HERITAGE DISTRICT TRAIL"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#FAF3E6]">{displayVenue}</h3>
              <p className="text-xs text-[#DFC7A6]">{displayCity}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#C8A04A]/55 bg-[#24160D]">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `مسار ${displayVenue}` : `Map to ${displayVenue}`}
              >
                <rect width="360" height="200" fill="#2A1B11" />
                {/* Heritage blocks */}
                <rect x="28" y="28" width="76" height="52" fill="#4A2E1B" rx="4" />
                <rect x="148" y="22" width="66" height="44" fill="#4A2E1B" rx="4" />
                <rect x="252" y="114" width="78" height="58" fill="#4A2E1B" rx="4" />
                <path
                  d="M36 168 L112 132 L180 120 L248 80 L306 52"
                  fill="none"
                  stroke="#DFC7A6"
                  strokeWidth="3"
                  strokeDasharray="6 5"
                />
                <circle cx="36" cy="168" r="5" fill="#C8A04A" />
                <circle cx="180" cy="120" r="5" fill="#3D5A38" />
                <circle cx="306" cy="52" r="16" fill="#A65232" fillOpacity="0.32" />
                <circle cx="306" cy="52" r="7" fill="#C8A04A" stroke="#FAF3E6" strokeWidth="2" />
                <text x="36" y="186" textAnchor="middle" fill="#DFC7A6" fontSize="9">{isAr ? "البوابة" : "Gate"}</text>
                <text x="180" y="138" textAnchor="middle" fill="#DFC7A6" fontSize="9">{isAr ? "المجلس" : "Majlis"}</text>
                <text x="306" y="30" textAnchor="middle" fill="#FAF3E6" fontSize="9" fontWeight="bold">{isAr ? "الفناء" : "Courtyard"}</text>
              </svg>
              <div className="flex items-center justify-between border-t border-[#C8A04A]/25 bg-[#3B2618] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#FAF3E6]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#F0D594]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C8A04A] px-3.5 py-1.5 text-[11px] font-semibold text-[#24160D]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: SEALED HERITAGE GUEST CARD RSVP
              ============================================================ */}
          <section className="najdi-clay-bg border-b border-[#C8A04A]/35 px-5 py-12 text-[#3B2618]">
            <div className="mx-auto max-w-md overflow-hidden rounded-2xl border-2 border-[#C8A04A] bg-[#FAF3E6] shadow-xl">
              <NajdiTriangleStrip color="#6E472C" />
              <div className="p-6">
                {rsvpDone ? (
                  <div className="space-y-3 py-2 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#3D5A38]" />
                    <h4 className="text-base font-semibold text-[#3B2618]">
                      {attendance === "yes"
                        ? isAr ? "حُفظت بطاقة تشريفك في ليالي الدرعية" : "Heritage Guest Card Sealed"
                        : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Your Reply"}
                    </h4>
                    <p className="text-xs text-[#6E472C]">
                      {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                    </p>
                    <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#C8A04A] bg-[#F2E7D5] px-4 py-2 font-mono text-xs text-[#3B2618]">
                      <QrCode className="h-4 w-4 text-[#A65232]" />
                      <span>{guestCode}</span>
                    </div>
                    <div className="flex justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setRsvpDone(false)}
                        className="rounded-full border border-[#6E472C]/50 px-4 py-1.5 text-[11px] text-[#6E472C]"
                      >
                        {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#6E472C] px-4 py-1.5 text-[11px] text-[#FAF3E6]"
                      >
                        {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                        {isAr ? "مشاركة" : "Share"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                    <div className="text-center">
                      <p className="text-[10px] tracking-[0.24em] text-[#A65232] uppercase">
                        {isAr ? "بطاقة ضيف تراثية مختومة" : "SEALED HERITAGE RSVP"}
                      </p>
                      <h3 className="mt-1 text-lg font-medium text-[#3B2618]">
                        {isAr ? "تأكيد التشريف في الفناء النجدي" : "Confirm Your Attendance"}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAttendance("yes")}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs transition ${
                          attendance === "yes"
                            ? "border-[#6E472C] bg-[#6E472C]/10 font-semibold text-[#3B2618]"
                            : "border-[#D4BD9B] bg-[#F2E7D5] text-[#6E472C]"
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
                            ? "border-[#6E472C] bg-[#6E472C]/10 font-semibold text-[#3B2618]"
                            : "border-[#D4BD9B] bg-[#F2E7D5] text-[#6E472C]"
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
                      className="w-full rounded-lg border border-[#D4BD9B] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#3B2618] placeholder-[#9B8269] outline-none focus:border-[#6E472C]"
                    />

                    {attendance === "yes" && (
                      <div className="flex items-center justify-between rounded-lg border border-[#D4BD9B] bg-[#F2E7D5] px-3.5 py-2">
                        <span className="flex items-center gap-1.5 text-xs text-[#3B2618]">
                          <Users className="h-3.5 w-3.5 text-[#A65232]" />
                          {isAr ? "عدد الضيوف" : "Guests"}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#6E472C] text-xs"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#6E472C] text-xs"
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
                      placeholder={isAr ? "كلمة مباركة للعروسين (اختياري)" : "A warm note for the couple (optional)"}
                      className="w-full resize-none rounded-lg border border-[#D4BD9B] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#3B2618] placeholder-[#9B8269] outline-none focus:border-[#6E472C]"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-full bg-[#6E472C] py-2.5 text-xs font-semibold text-[#FAF3E6] shadow-md"
                      >
                        {isAr ? "تأكيد التشريف" : "Confirm Card"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label={isAr ? "مشاركة" : "Share"}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6E472C]/50 bg-[#F2E7D5] text-[#3B2618]"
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
              CHAPTER 8: COURTYARD SUNSET & AERIAL FINALE
              ============================================================ */}
          <section className="bg-[#24160D] px-5 py-14 text-center">
            <div className="mb-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setFinaleView("courtyard")}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  finaleView === "courtyard"
                    ? "bg-[#C8A04A] font-semibold text-[#24160D]"
                    : "border border-[#C8A04A]/40 text-[#F0D594]"
                }`}
              >
                {isAr ? "حفل الفناء" : "Courtyard"}
              </button>
              <button
                type="button"
                onClick={() => setFinaleView("aerial")}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  finaleView === "aerial"
                    ? "bg-[#C8A04A] font-semibold text-[#24160D]"
                    : "border border-[#C8A04A]/40 text-[#F0D594]"
                }`}
              >
                {isAr ? "إطلالة الدرعية" : "Aerial View"}
              </button>
            </div>

            <div className="najdi-window-frame relative mx-auto max-w-sm overflow-hidden rounded-2xl">
              <img
                src={finaleView === "courtyard" ? DIRIYAH_ASSETS.courtyardDinner : DIRIYAH_ASSETS.aerialSunset}
                alt={displayHeadline}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#24160D]/92 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-6 space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.26em] text-[#F0D594] uppercase">
                  {finaleView === "courtyard" ? <Flame className="h-3 w-3" /> : <Compass className="h-3 w-3" />}
                  {isAr ? "ختام ليالي الدرعية" : "DIRIYAH FINALE"}
                </span>
                <h4 className="text-2xl font-light text-[#FAF3E6]">{displayHeadline}</h4>
                <p className="text-xs text-[#DFC7A6]">{displayDate}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="rounded-full bg-[#C8A04A] px-5 py-2 text-[11px] font-semibold text-[#24160D]"
                  >
                    {isAr ? "العودة إلى البوابة" : "Reopen Gate"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#C8A04A]/65 uppercase">
              INVAILIX · DIRIYAH NAJDI HERITAGE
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
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A04A]/50 bg-[#3B2618] text-[#FAF3E6]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="najdi-window-frame max-h-[90vh] max-w-md overflow-hidden rounded-xl bg-[#2A1C12]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#C8A04A]/25 p-4 text-center text-[#FAF3E6]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#DFC7A6]">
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
