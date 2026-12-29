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
  Crown,
  Ticket,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface VelvetAtelierNoirShowcaseProps {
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

interface NoirFrame {
  id: string;
  src: string;
  actAr: string;
  actEn: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const VELVET_ASSETS = {
  brideMirror: "/images/templates/velvet-atelier/velvet-bride-mirror.webp",
  salonCurtains: "/images/templates/velvet-atelier/velvet-salon-curtains.webp",
  coupleHall: "/images/templates/velvet-atelier/velvet-couple-hall.webp",
  groomLounge: "/images/templates/velvet-atelier/velvet-groom-lounge.webp",
  groomPortrait: "/images/templates/velvet-atelier/velvet-groom-portrait.webp",
  brideCloseup: "/images/templates/velvet-atelier/velvet-bride-closeup.webp",
  ballroomDance: "/images/templates/velvet-atelier/velvet-ballroom-dance.webp",
  ringsCandles: "/images/templates/velvet-atelier/velvet-rings-candles.webp",
} as const;

const NOIR_FRAMES: Record<string, NoirFrame> = {
  mirror: {
    id: "mirror",
    src: VELVET_ASSETS.brideMirror,
    actAr: "الفصل الأول",
    actEn: "ACT I",
    titleAr: "العروس بجانب المرآة المذهّبة",
    titleEn: "Bride Beside the Gilded Mirror",
    subAr: "تطريز عاجي ولمسات مخمل عنابي تحت ضوء الشموع",
    subEn: "Ivory lace & burgundy velvet accents illuminated by sconces",
  },
  groomLounge: {
    id: "groom-lounge",
    src: VELVET_ASSETS.groomLounge,
    actAr: "الفصل الثاني",
    actEn: "ACT II",
    titleAr: "العريس في صالون المخمل",
    titleEn: "The Velvet Lounge",
    subAr: "وقار الليل وأناقة البدلة العنابية بين الخشب الداكن والنحاس",
    subEn: "Burgundy velvet tailoring in a warmly lit private lounge",
  },
  groomPortrait: {
    id: "groom-portrait",
    src: VELVET_ASSETS.groomPortrait,
    actAr: "الفصل الثاني",
    actEn: "ACT II",
    titleAr: "إطلالة العريس المقربة",
    titleEn: "Groom Portrait Study",
    subAr: "إطار باروكي ذهبي وخلفية مخملية عميقة",
    subEn: "Ornate gold molding against deep burgundy velvet",
  },
  brideCloseup: {
    id: "bride-closeup",
    src: VELVET_ASSETS.brideCloseup,
    actAr: "الفصل الثالث",
    actEn: "ACT III",
    titleAr: "تفاصيل الكوتور والباقة الداكنة",
    titleEn: "Couture Detail & Plum Bouquet",
    subAr: "ياقة مخملية عنابية وأزهار برقوقية بلمسة ذهبية",
    subEn: "Burgundy velvet collar and dark plum botanicals",
  },
  rings: {
    id: "rings",
    src: VELVET_ASSETS.ringsCandles,
    actAr: "التفاصيل",
    actEn: "DETAILS",
    titleAr: "الخواتم على المخمل والشموع",
    titleEn: "Rings on Velvet & Candlelight",
    subAr: "ذهب عتيق فوق حرير أسود ومخمل عنابي",
    subEn: "Antique gold bands draped over crimson velvet and black silk",
  },
  ballroom: {
    id: "ballroom",
    src: VELVET_ASSETS.ballroomDance,
    actAr: "الختام",
    actEn: "FINALE",
    titleAr: "الرقصة الأولى تحت الثريات",
    titleEn: "First Dance Under Crystal Chandeliers",
    subAr: "حفلة الزفاف داخل قاعة المخمل العنابي والموائد المضاءة",
    subEn: "Grand theatrical reception lit by chandeliers and candelabras",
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

export function VelvetAtelierNoirShowcase({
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
  dateStrAr = "22 مايو 2027",
  dateStrEn = "May 22, 2027",
  timeStrAr = "08:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor,
  customPhotoUrl,
  heroVideoUrl = "/videos/themes/reel_velvet_atelier_noir.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: VelvetAtelierNoirShowcaseProps) {
  const isAr = locale === "ar";
  const gold = accentColor || "#C9A45C";
  const isTablet = viewportMode === "tablet";

  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [curtainsMoving, setCurtainsMoving] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [groomView, setGroomView] = useState<"lounge" | "portrait">("lounge");
  const [closingCurtainsClosed, setClosingCurtainsClosed] = useState(false);
  const [lightboxFrame, setLightboxFrame] = useState<NoirFrame | null>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP salon admission ticket state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [guestNote, setGuestNote] = useState("");
  const [rsvpIssued, setRsvpIssued] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Subtle nocturnal audio (user-initiated)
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

      const minorNotes = [220.0, 261.63, 329.63, 293.66, 246.94, 220.0];
      let idx = 0;
      const playTone = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = minorNotes[idx % minorNotes.length] ?? 220.0;
        idx += 1;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.028, now + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 3.0);
      };
      playTone();
      musicTimerRef.current = window.setInterval(playTone, 2300);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handlePartCurtains = () => {
    setCurtainsMoving(true);
    window.setTimeout(() => {
      setCurtainsOpen(true);
      setCurtainsMoving(false);
      if (heroVideoUrl && videoRef.current) {
        videoRef.current.play().then(() => setIsPlayingVideo(true)).catch(() => {});
      }
    }, 680);
  };

  const handleReplayShow = () => {
    setCurtainsOpen(false);
    setShowVideo(true);
    setIsPlayingVideo(false);
    setClosingCurtainsClosed(false);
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
        : "https://invailix.vercel.app/templates/velvet-atelier";
    const shareTitle = isAr ? `${headlineAr} — مخمل أتيلييه` : `${headlineEn} — Velvet Atelier Noir`;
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
      setToast(isAr ? "تم نسخ رابط تذكرة الصالون" : "Salon invitation link copied");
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
  const ticketCode = `NOIR-VIP-${String((guestCount * 71 + guestName.length * 23) % 900 + 100)}`;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: fontFamilyCss || "var(--font-ibm-arabic), Georgia, serif" }}
      className={`relative mx-auto w-full overflow-hidden rounded-[2rem] border border-[#C9A45C]/45 bg-[#0B0709] text-[#F6EFE4] shadow-[0_35px_100px_rgba(0,0,0,0.85)] transition-all duration-500 ${
        isTablet ? "max-w-[760px]" : "max-w-[430px]"
      }`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .noir-motion { animation: none !important; transition-duration: 0.01ms !important; }
        }
        .velvet-curtain-left {
          background: repeating-linear-gradient(
            90deg,
            #26050D 0px,
            #4D0F1D 14px,
            #330812 28px,
            #5B1424 42px
          );
        }
        .velvet-curtain-right {
          background: repeating-linear-gradient(
            270deg,
            #26050D 0px,
            #4D0F1D 14px,
            #330812 28px,
            #5B1424 42px
          );
        }
        .gold-heavy-frame {
          border: 3px solid #C9A45C;
          box-shadow:
            inset 0 0 0 2px #1A0D12,
            inset 0 0 0 4px rgba(201,164,92,0.55),
            0 24px 55px rgba(0,0,0,0.75);
        }
      `}</style>

      {/* Top Nocturnal Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#C9A45C]/25 bg-[#0D080A]/90 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.26em] text-[#E3C88B] uppercase">
          <Crown className="h-3.5 w-3.5" style={{ color: gold }} />
          <span>{isAr ? "مخمل أتيلييه · نوار" : "VELVET ATELIER NOIR"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isAr ? "تشغيل أو إيقاف الموسيقى" : "Toggle music"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C9A45C]/40 bg-[#1B0B11] text-[#E3C88B] transition hover:bg-[#3A101E]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="rounded-full border border-[#C9A45C]/40 bg-[#1B0B11] px-2.5 py-1 text-[10px] font-medium text-[#F6EFE4] transition hover:bg-[#3A101E]"
            >
              {isAr ? "EN" : "عربي"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayShow}
            aria-label={isAr ? "إعادة الستائر" : "Replay curtains"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C9A45C]/40 bg-[#1B0B11] text-[#E3C88B] transition hover:bg-[#3A101E]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="absolute inset-x-4 top-14 z-40 rounded-full border border-[#C9A45C]/55 bg-[#260710]/95 px-4 py-2 text-center text-xs text-[#F6EFE4] shadow-xl">
          {toast}
        </div>
      )}

      {/* ============================================================
          CHAPTER 1: PARTING BURGUNDY VELVET CURTAINS OPENER
          ============================================================ */}
      {!curtainsOpen ? (
        <div className="relative flex min-h-[700px] flex-col items-center justify-center overflow-hidden bg-[#0B0709] px-6 py-12 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={VELVET_ASSETS.salonCurtains}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          ) : (
            <img
              src={VELVET_ASSETS.salonCurtains}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0709]/65 via-[#1C060D]/30 to-[#0B0709]/92" />

          {/* Theatrical Velvet Curtains */}
          <div
            className={`noir-motion velvet-curtain-left pointer-events-none absolute inset-y-0 left-0 w-[51%] border-e-2 border-[#C9A45C]/70 opacity-85 shadow-[12px_0_40px_rgba(0,0,0,0.85)] transition-transform duration-700 ${
              curtainsMoving ? "-translate-x-full" : "translate-x-0"
            }`}
          />
          <div
            className={`noir-motion velvet-curtain-right pointer-events-none absolute inset-y-0 right-0 w-[51%] border-s-2 border-[#C9A45C]/70 opacity-85 shadow-[-12px_0_40px_rgba(0,0,0,0.85)] transition-transform duration-700 ${
              curtainsMoving ? "translate-x-full" : "translate-x-0"
            }`}
          />

          <div className="relative z-10 mb-8 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/55 bg-[#0B0709]/75 px-4 py-1 text-[10px] tracking-[0.28em] text-[#E3C88B] uppercase backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#C9A45C]" />
              {isAr ? "عرض مسرحي خاص · دار المخمل" : "NOIR COUTURE HOUSE"}
            </span>
            <h1 className="pt-2 text-3xl font-light tracking-wider text-[#F6EFE4] drop-shadow-lg">
              {displayHeadline}
            </h1>
            <p className="text-xs tracking-widest text-[#E3C88B]">{displayDate}</p>
          </div>

          <button
            type="button"
            onClick={handlePartCurtains}
            className={`noir-motion group relative z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#E3C88B] bg-[radial-gradient(circle_at_30%_30%,#6E162B_0%,#3B0814_62%,#1A0308_100%)] text-[#F6EFE4] shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_0_6px_rgba(201,164,92,0.28)] transition-all duration-300 hover:scale-105 ${
              curtainsMoving ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          >
            <Crown className="mb-1 h-5 w-5 text-[#E3C88B] transition-transform duration-300 group-hover:scale-110" />
            <span className="text-[11px] font-semibold tracking-wider">
              {isAr ? "افتح الستار" : "ENTER SALON"}
            </span>
          </button>

          <p className="relative z-10 mt-8 max-w-xs text-[11px] leading-relaxed text-[#E9DDD0]/85">
            {isAr
              ? "اضغط لفتح الستائر المخملية العنابية والدخول إلى صالون العروسين"
              : "Tap to part the burgundy velvet curtains into the nocturnal salon"}
          </p>
        </div>
      ) : (
        <div>
          {/* ============================================================
              10-SECOND SALON FILM SCREENING
              ============================================================ */}
          {heroVideoUrl && showVideo && (
            <section className="border-b border-[#C9A45C]/30 bg-[#080506] px-4 py-5">
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.26em] text-[#E3C88B] uppercase">
                <span>{isAr ? "الافتتاحية السينمائية" : "OPENING PROLOGUE"}</span>
                <span>00:10</span>
              </div>
              <div className="gold-heavy-frame relative mx-auto aspect-[9/14] w-full max-w-[390px] overflow-hidden rounded-xl">
                <video
                  ref={videoRef}
                  src={heroVideoUrl}
                  poster={VELVET_ASSETS.salonCurtains}
                  autoPlay
                  muted={videoMuted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlayingVideo(true)}
                  onPause={() => setIsPlayingVideo(false)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0709]/80 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayPauseVideo}
                      className="flex items-center gap-1.5 rounded-full bg-[#C9A45C] px-3.5 py-1.5 text-[11px] font-semibold text-[#13080B]"
                    >
                      {isPlayingVideo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlayingVideo ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={isAr ? "كتم الصوت" : "Toggle mute"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A45C]/50 bg-[#0B0709]/80 text-[#E3C88B]"
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVideo(false)}
                    className="rounded-full border border-[#E3C88B]/40 bg-[#0B0709]/80 px-3 py-1.5 text-[10px] text-[#F6EFE4]"
                  >
                    {isAr ? "تخطي" : "Skip"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================
              CHAPTER 2: COUTURE RUNWAY SHOW TITLE & COUPLE HALL
              ============================================================ */}
          <section className="border-b border-[#C9A45C]/30 bg-[radial-gradient(circle_at_top,#2B0B15_0%,#0E070A_70%)] px-5 py-12 text-center">
            <p className="text-[10px] tracking-[0.32em] text-[#C9A45C] uppercase">
              {displayHosts}
            </p>
            <h2 className="mt-2 text-3xl font-light tracking-widest text-[#F6EFE4]">
              {displayHeadline}
            </h2>
            <div className="mx-auto my-3 h-px w-28 bg-gradient-to-r from-transparent via-[#C9A45C] to-transparent" />
            <p className="mx-auto mb-7 max-w-xs text-xs leading-relaxed text-[#E3D4C0]/85">
              {displayPoem}
            </p>

            <div className="gold-heavy-frame mx-auto max-w-sm overflow-hidden rounded-xl bg-[#13090C] p-1.5">
              <img
                src={customPhotoUrl || VELVET_ASSETS.coupleHall}
                alt={displayHeadline}
                className="aspect-[3/4.3] w-full rounded-lg object-cover"
              />
            </div>
          </section>

          {/* ============================================================
              CHAPTER 3: THEATRICAL PLAYBILL COUNTDOWN CARD
              ============================================================ */}
          <section className="border-b border-[#C9A45C]/30 bg-[#1A080E] px-5 py-10">
            <div className="gold-heavy-frame mx-auto max-w-md rounded-xl bg-[#260912] p-5 text-center">
              <p className="text-[10px] tracking-[0.3em] text-[#E3C88B] uppercase">
                {isAr ? "بطاقة موعد العرض" : "SHOWTIME PLAYBILL"}
              </p>
              <p className="mt-1 mb-5 text-sm font-light text-[#F6EFE4]">{displayDate}</p>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: countdown.days, label: isAr ? "يوم" : "DAYS" },
                  { val: countdown.hours, label: isAr ? "ساعة" : "HRS" },
                  { val: countdown.minutes, label: isAr ? "دقيقة" : "MIN" },
                  { val: countdown.seconds, label: isAr ? "ثانية" : "SEC" },
                ].map((u) => (
                  <div
                    key={u.label}
                    className="rounded-lg border border-[#C9A45C]/55 bg-[#0D0508] py-3 text-[#F6EFE4]"
                  >
                    <div className="text-2xl font-light text-[#E3C88B] tabular-nums">
                      {mounted ? String(u.val).padStart(2, "0") : "--"}
                    </div>
                    <div className="mt-0.5 text-[9px] tracking-[0.2em] text-[#C9A45C]/80">
                      {u.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 4: THEATRICAL ACTS (UNEVEN HEAVY GOLD FRAMES)
              ============================================================ */}
          <section className="space-y-11 border-b border-[#C9A45C]/30 bg-[#0D0709] px-5 py-12">
            {/* Act I — Bride beside ornate mirror */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] tracking-[0.28em] text-[#E3C88B] uppercase">
                <span>{isAr ? "الفصل الأول · المرآة الذهبية" : "ACT I · GILDED MIRROR"}</span>
                <span>01</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxFrame(NOIR_FRAMES.mirror!)}
                className="gold-heavy-frame block w-full overflow-hidden rounded-xl bg-[#160A0F] p-1.5"
              >
                <img
                  src={VELVET_ASSETS.brideMirror}
                  alt={isAr ? "العروس بجانب المرآة المذهّبة" : "Bride beside gilded mirror"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.3] w-full rounded-lg object-cover"
                />
              </button>
            </div>

            {/* Act II — Groom Dark Dossier Card (toggle lounge / portrait) */}
            <div className="rounded-2xl border border-[#C9A45C]/45 bg-[#200B14] p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] tracking-[0.26em] text-[#E3C88B] uppercase">
                  {isAr ? "الفصل الثاني · العريس" : "ACT II · THE GROOM"}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setGroomView("lounge")}
                    className={`rounded-full px-3 py-1 text-[10px] transition ${
                      groomView === "lounge"
                        ? "bg-[#C9A45C] font-semibold text-[#13080B]"
                        : "border border-[#C9A45C]/40 text-[#E3C88B]"
                    }`}
                  >
                    {isAr ? "الصالون" : "Lounge"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroomView("portrait")}
                    className={`rounded-full px-3 py-1 text-[10px] transition ${
                      groomView === "portrait"
                        ? "bg-[#C9A45C] font-semibold text-[#13080B]"
                        : "border border-[#C9A45C]/40 text-[#E3C88B]"
                    }`}
                  >
                    {isAr ? "بورتريه" : "Portrait"}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxFrame(
                    groomView === "lounge" ? NOIR_FRAMES.groomLounge! : NOIR_FRAMES.groomPortrait!
                  )
                }
                className="gold-heavy-frame block w-full overflow-hidden rounded-xl"
              >
                <img
                  src={groomView === "lounge" ? VELVET_ASSETS.groomLounge : VELVET_ASSETS.groomPortrait}
                  alt={isAr ? "صورة العريس" : "Groom portrait"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4.2] w-full object-cover object-top"
                />
              </button>
            </div>

            {/* Act III — Offset Bride Couture Close-up */}
            <div className="grid grid-cols-12 items-center gap-4">
              <div className="col-span-7">
                <button
                  type="button"
                  onClick={() => setLightboxFrame(NOIR_FRAMES.brideCloseup!)}
                  className="gold-heavy-frame block w-full overflow-hidden rounded-xl"
                >
                  <img
                    src={VELVET_ASSETS.brideCloseup}
                    alt={isAr ? "تفاصيل فستان العروس" : "Bride couture close-up"}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4.3] w-full object-cover object-top"
                  />
                </button>
              </div>
              <div className="col-span-5 space-y-2">
                <span className="text-[10px] tracking-[0.26em] text-[#C9A45C] uppercase">
                  {isAr ? "الفصل الثالث" : "ACT III"}
                </span>
                <p className="text-sm font-medium text-[#F6EFE4]">
                  {isAr ? "مخمل وبرقوق" : "Velvet & Plum"}
                </p>
                <p className="text-[11px] leading-relaxed text-[#D8C7B2]/80">
                  {isAr
                    ? "إطلالة كلاسيكية داكنة بتفاصيل ذهبية ناعمة تحت أضواء الصالون."
                    : "Nocturnal couture detailing illuminated by warm chandelier glow."}
                </p>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 5: RINGS, CANDLES & EVENING DETAILS
              ============================================================ */}
          <section className="border-b border-[#C9A45C]/30 bg-[#14080C] px-5 py-10">
            <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/45 bg-[#1D0B12]">
              <button
                type="button"
                onClick={() => setLightboxFrame(NOIR_FRAMES.rings!)}
                className="block w-full"
              >
                <img
                  src={VELVET_ASSETS.ringsCandles}
                  alt={isAr ? "الخواتم على المخمل والشموع" : "Rings on velvet and candles"}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </button>
              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-[#C9A45C]/30 bg-[#100609] p-3">
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#E3C88B]" />
                    <p className="text-[10px] text-[#C9A45C]">{isAr ? "التاريخ" : "Date"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#F6EFE4]">{displayDate}</p>
                  </div>
                  <div className="rounded-xl border border-[#C9A45C]/30 bg-[#100609] p-3">
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#E3C88B]" />
                    <p className="text-[10px] text-[#C9A45C]">{isAr ? "الوقت" : "Time"}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#F6EFE4]">{displayTime}</p>
                  </div>
                </div>

                {/* Velvet Palette */}
                <div className="flex items-center justify-between rounded-xl border border-[#C9A45C]/30 bg-[#100609] px-4 py-3">
                  <span className="text-[11px] text-[#E9DDD0]">
                    {isAr ? "ألوان الصالون" : "Salon Dress Code"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {["#3E0B16", "#0B0709", "#C9A45C", "#28111F", "#F6EFE4"].map((c) => (
                      <span
                        key={c}
                        style={{ backgroundColor: c }}
                        className="h-5 w-5 rounded-full border border-[#F6EFE4]/30"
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
              CHAPTER 6: DARK OBSIDIAN MAP WITH GLOWING GOLDEN LINE
              ============================================================ */}
          <section className="border-b border-[#C9A45C]/30 bg-[#090507] px-5 py-10">
            <div className="mb-4 text-center">
              <p className="text-[10px] tracking-[0.28em] text-[#C9A45C] uppercase">
                {isAr ? "خريطة الصالون الليلية" : "NOIR SALON MAP"}
              </p>
              <h3 className="mt-1 text-lg font-light text-[#F6EFE4]">{displayVenue}</h3>
              <p className="text-xs text-[#C9A45C]/80">{displayCity}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/50 bg-[#0D070A] shadow-2xl">
              <svg
                viewBox="0 0 360 200"
                className="h-48 w-full"
                role="img"
                aria-label={isAr ? `خريطة ${displayVenue}` : `Map to ${displayVenue}`}
              >
                <defs>
                  <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <rect width="360" height="200" fill="#0B0609" />
                <g stroke="#28111F" strokeWidth="1.2">
                  <path d="M0 40 H360 M0 80 H360 M0 120 H360 M0 160 H360" />
                  <path d="M60 0 V200 M120 0 V200 M180 0 V200 M240 0 V200 M300 0 V200" />
                </g>
                {/* Glowing golden route line */}
                <path
                  d="M24 168 C90 155, 118 96, 184 102 C240 106, 260 64, 316 54"
                  fill="none"
                  stroke="#E3C88B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#goldGlow)"
                />
                <circle cx="24" cy="168" r="5" fill="#C9A45C" />
                <circle cx="316" cy="54" r="20" fill="#591020" fillOpacity="0.6" stroke="#C9A45C" strokeWidth="1.5" />
                <circle cx="316" cy="54" r="7" fill="#E3C88B" />
              </svg>

              <div className="flex items-center justify-between border-t border-[#C9A45C]/25 bg-[#17090F] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#F6EFE4]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E3C88B]" />
                  <span className="line-clamp-1">{displayVenue}</span>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C9A45C] px-3.5 py-1.5 text-[11px] font-semibold text-[#13080B]"
                >
                  <Navigation className="h-3 w-3" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
              </div>
            </div>
          </section>

          {/* ============================================================
              CHAPTER 7: VIP SALON ADMISSION TICKET RSVP
              ============================================================ */}
          <section className="border-b border-[#C9A45C]/30 bg-[#13070B] px-5 py-12">
            <div className="gold-heavy-frame relative mx-auto max-w-md overflow-hidden rounded-2xl bg-[#200912]">
              <div className="flex items-center justify-between border-b border-dashed border-[#C9A45C]/45 bg-[#2E0B18] px-5 py-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.26em] text-[#E3C88B] uppercase">
                  <Ticket className="h-3.5 w-3.5" />
                  {isAr ? "تذكرة دخول الصالون" : "SALON ADMISSION"}
                </span>
                <span className="font-mono text-[10px] text-[#E3C88B]/85">{ticketCode}</span>
              </div>

              <div className="p-5">
                {rsvpIssued ? (
                  <div className="space-y-4 py-2 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#E3C88B]" />
                    <div>
                      <h4 className="text-base font-medium text-[#F6EFE4]">
                        {attendance === "yes"
                          ? isAr ? "صدرت تذكرتك لدخول صالون المخمل" : "Your VIP Salon Ticket Is Issued"
                          : isAr ? "شكراً لإبلاغنا باعتذارك" : "Thank You for Letting Us Know"}
                      </h4>
                      <p className="mt-1 text-xs text-[#E3C88B]">
                        {guestName} {attendance === "yes" ? `· ${guestCount} ${isAr ? "ضيوف" : "Guests"}` : ""}
                      </p>
                    </div>
                    <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-[#C9A45C]/45 bg-[#0D0508] px-4 py-2 font-mono text-xs text-[#F6EFE4]">
                      <QrCode className="h-4 w-4 text-[#E3C88B]" />
                      <span>{ticketCode}</span>
                    </div>
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpIssued(false)}
                        className="rounded-full border border-[#C9A45C]/45 px-4 py-1.5 text-[11px] text-[#E3C88B]"
                      >
                        {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A45C] px-4 py-1.5 text-[11px] font-semibold text-[#13080B]"
                      >
                        {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                        {isAr ? "مشاركة" : "Share"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <div className="text-center">
                      <h3 className="text-lg font-light text-[#F6EFE4]">
                        {isAr ? "تأكيد الحضور في العرض الليلي" : "Confirm Your Salon Seat"}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAttendance("yes")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs transition ${
                          attendance === "yes"
                            ? "border-[#E3C88B] bg-[#C9A45C]/20 text-[#F6EFE4]"
                            : "border-[#C9A45C]/25 bg-[#12060A] text-[#D8C7B2]/75"
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5 text-[#E3C88B]" />
                        {isAr ? "سأتشرف بالحضور" : "Attending"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendance("no")}
                        className={`rounded-xl border py-2.5 text-xs transition ${
                          attendance === "no"
                            ? "border-[#E3C88B] bg-[#C9A45C]/20 text-[#F6EFE4]"
                            : "border-[#C9A45C]/25 bg-[#12060A] text-[#D8C7B2]/75"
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
                      className="w-full rounded-xl border border-[#C9A45C]/35 bg-[#0D0508] px-3.5 py-2.5 text-xs text-[#F6EFE4] placeholder-[#C9A45C]/45 outline-none focus:border-[#E3C88B]"
                    />

                    {attendance === "yes" && (
                      <div className="flex items-center justify-between rounded-xl border border-[#C9A45C]/30 bg-[#0D0508] px-3.5 py-2">
                        <span className="flex items-center gap-1.5 text-xs text-[#E9DDD0]">
                          <Users className="h-3.5 w-3.5 text-[#E3C88B]" />
                          {isAr ? "عدد الضيوف" : "Guests"}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C9A45C]/45 text-xs text-[#E3C88B]"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-semibold">{guestCount}</span>
                          <button
                            type="button"
                            onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C9A45C]/45 text-xs text-[#E3C88B]"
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
                      placeholder={isAr ? "رسالة أو تهنئة للعروسين (اختياري)" : "A note for the couple (optional)"}
                      className="w-full resize-none rounded-xl border border-[#C9A45C]/35 bg-[#0D0508] px-3.5 py-2 text-xs text-[#F6EFE4] placeholder-[#C9A45C]/45 outline-none focus:border-[#E3C88B]"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-full bg-[#C9A45C] py-2.5 text-xs font-semibold text-[#13080B] shadow-lg transition hover:bg-[#DFC07D]"
                      >
                        {isAr ? "إصدار التذكرة" : "Issue VIP Ticket"}
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label={isAr ? "مشاركة" : "Share"}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/50 bg-[#0D0508] text-[#E3C88B]"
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
              CHAPTER 8: GRAND BALLROOM FINALE WITH CLOSING CURTAINS
              ============================================================ */}
          <section className="bg-[#0B0709] px-5 py-14 text-center">
            <div className="gold-heavy-frame relative mx-auto max-w-sm overflow-hidden rounded-2xl">
              <img
                src={VELVET_ASSETS.ballroomDance}
                alt={isAr ? "حفلة الزفاف تحت الثريات" : "Wedding ballroom finale"}
                loading="lazy"
                decoding="async"
                className="aspect-[3/4.3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0709]/92 via-transparent to-transparent" />

              {/* Interactive Closing Velvet Curtains */}
              <div
                className={`noir-motion velvet-curtain-left pointer-events-none absolute inset-y-0 left-0 w-[51%] border-e border-[#C9A45C]/65 transition-transform duration-1000 ${
                  closingCurtainsClosed ? "translate-x-0" : "-translate-x-full"
                }`}
              />
              <div
                className={`noir-motion velvet-curtain-right pointer-events-none absolute inset-y-0 right-0 w-[51%] border-s border-[#C9A45C]/65 transition-transform duration-1000 ${
                  closingCurtainsClosed ? "translate-x-0" : "translate-x-full"
                }`}
              />

              <div className="absolute inset-x-4 bottom-6 z-20 space-y-2">
                <p className="text-[10px] tracking-[0.28em] text-[#E3C88B] uppercase">
                  {isAr ? "الختام · تحت الثريات" : "GRAND FINALE"}
                </p>
                <h4 className="text-2xl font-light text-[#F6EFE4]">{displayHeadline}</h4>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setClosingCurtainsClosed((c) => !c)}
                    className="rounded-full border border-[#E3C88B]/60 bg-[#0B0709]/80 px-4 py-1.5 text-[11px] text-[#F6EFE4] backdrop-blur-sm"
                  >
                    {closingCurtainsClosed
                      ? isAr ? "افتح الستائر" : "Open Curtains"
                      : isAr ? "أغلق الستائر" : "Close Curtains"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplayShow}
                    className="rounded-full bg-[#C9A45C] px-4 py-1.5 text-[11px] font-semibold text-[#13080B]"
                  >
                    {isAr ? "إعادة العرض" : "Replay"}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-[#C9A45C]/65 uppercase">
              INVAILIX · VELVET ATELIER NOIR
            </p>
          </section>
        </div>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxFrame &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/94 p-4 backdrop-blur-sm"
            onClick={() => setLightboxFrame(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxFrame(null)}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/50 bg-[#1B0B11] text-[#F6EFE4]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="gold-heavy-frame max-h-[90vh] max-w-md overflow-hidden rounded-xl bg-[#16080E]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxFrame.src}
                alt={isAr ? lightboxFrame.titleAr : lightboxFrame.titleEn}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="border-t border-[#C9A45C]/25 p-4 text-center text-[#F6EFE4]">
                <p className="text-sm font-medium">
                  {isAr ? lightboxFrame.titleAr : lightboxFrame.titleEn}
                </p>
                <p className="mt-1 text-xs text-[#E3C88B]">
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
