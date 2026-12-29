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
  Play,
  Square,
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Watch,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface MidnightBlackTieShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  ageLabelAr?: string;
  ageLabelEn?: string;
  dressCodeAr?: string;
  dressCodeEn?: string;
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

interface LoungePhoto {
  id: string;
  src: string;
  code: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
}

const MBT_ASSETS = {
  entranceDoors: "/images/templates/midnight-black-tie/mbt-entrance-doors.webp",
  portraitBar: "/images/templates/midnight-black-tie/mbt-portrait-bar.webp",
  corridorWalk: "/images/templates/midnight-black-tie/mbt-corridor-walk.webp",
  marqueeAge: "/images/templates/midnight-black-tie/mbt-marquee-age.webp",
  loungeInterior: "/images/templates/midnight-black-tie/mbt-lounge-interior.webp",
  flatlayChronograph: "/images/templates/midnight-black-tie/mbt-flatlay-chronograph.webp",
  cakeDeco: "/images/templates/midnight-black-tie/mbt-cake-deco.webp",
  toastFinale: "/images/templates/midnight-black-tie/mbt-toast-finale.webp",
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

function DecoCorner({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      className={`pointer-events-none absolute w-5 h-5 ${className}`}
      fill="none"
    >
      <path d="M1 27V1H27" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 27V5H27" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.6" />
    </svg>
  );
}

export function MidnightBlackTieShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
  ageLabelAr,
  ageLabelEn,
  dressCodeAr,
  dressCodeEn,
  hostsAr,
  hostsEn,
  poemAr,
  poemEn,
  venueAr,
  venueEn,
  cityAr = "",
  cityEn = "",
  eventDate,
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  accentColor = "#C5A25D",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_midnight_black_tie.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: MidnightBlackTieShowcaseProps) {
  const isAr = locale !== "en";
  const isTablet = viewportMode === "tablet";

  const [entered, setEntered] = useState(false);
  const [showIntroFilm, setShowIntroFilm] = useState(false);
  const [introFilmMuted, setIntroFilmMuted] = useState(true);
  const [doorsOpening, setDoorsOpening] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<LoungePhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("MBT-2027-408");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(eventDate));

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const resolvedGold = accentColor && accentColor.startsWith("#") ? accentColor : "#C5A25D";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setTimeLeft(computeTimeLeft(eventDate));
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(eventDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventDate]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleAmbientSound = useCallback(() => {
    if (soundOn) {
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.value = 0;
      }
      setSoundOn(false);
      return;
    }
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        const ctx = new AudioCtor();
        const gain = ctx.createGain();
        gain.gain.value = 0.03;
        gain.connect(ctx.destination);
        [110, 164.81, 220, 261.63].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = freq;
          osc.connect(gain);
          osc.start();
        });
        audioCtxRef.current = ctx;
        gainNodeRef.current = gain;
      } else {
        audioCtxRef.current.resume().catch(() => {});
        if (gainNodeRef.current) {
          gainNodeRef.current.gain.value = 0.03;
        }
      }
      setSoundOn(true);
    } catch {
      setSoundOn(false);
    }
  }, [soundOn]);

  const handleEnterClub = () => {
    setDoorsOpening(true);
    window.setTimeout(() => {
      setDoorsOpening(false);
      if (heroVideoUrl) {
        setShowIntroFilm(true);
      } else {
        setEntered(true);
      }
    }, 680);
  };

  const handleReplayEntrance = () => {
    setEntered(false);
    setShowIntroFilm(Boolean(heroVideoUrl));
    setDoorsOpening(false);
    setVideoPlaying(true);
    window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    }, 100);
  };

  const toggleVideoPlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  };

  const handleCopy = (key: string, value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShare = () => {
    const shareTitle = isAr ? titleAr : titleEn;
    const shareText = isAr
      ? `${headlineAr} — ${displayDateAr} في ${displayVenueAr}`
      : `${headlineEn} — ${displayDateEn} at ${displayVenueEn}`;
    if (navigator.share) {
      navigator
        .share({ title: shareTitle, text: shareText, url: window.location.href })
        .catch(() => handleCopy("share", window.location.href));
    } else {
      handleCopy("share", window.location.href);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = String(100 + Math.floor(Math.random() * 899));
    setPassCode(`MBT-2027-${numeric}`);
    setRsvpSubmitted(true);
    if (onRsvpConfirm) onRsvpConfirm();
  };

  // Dynamic editable display values with explicit variable placeholders
  const displayName = (isAr ? headlineAr : headlineEn).trim() || (isAr ? "[اسم صاحب الميلاد]" : "[Birthday Name]");
  const displayAge = (isAr ? ageLabelAr : ageLabelEn)?.trim() || (isAr ? "[العمر]" : "[Age]");
  const displayDateAr = dateStrAr.trim() || "[التاريخ]";
  const displayDateEn = dateStrEn.trim() || "[Date]";
  const displayTimeAr = timeStrAr.trim() || "[الوقت]";
  const displayTimeEn = timeStrEn.trim() || "[Time]";
  const displayVenueAr = venueAr.trim() || "[المكان]";
  const displayVenueEn = venueEn.trim() || "[Venue]";
  const displayCity = isAr ? cityAr : cityEn;
  const displayMessage = (isAr ? poemAr : poemEn).trim() || (isAr ? "[الرسالة]" : "[Message]");
  const displayDressCode =
    (isAr ? dressCodeAr : dressCodeEn)?.trim() ||
    (isAr ? "زي رسمي داكن • بلاك تاي" : "Black Tie Formal");

  const fullVenueQuery = [isAr ? venueAr : venueEn, displayCity].filter(Boolean).join(", ") || "Private Club Lounge";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullVenueQuery)}`;

  const galleryPhotos: LoungePhoto[] = [
    {
      id: "entrance",
      src: MBT_ASSETS.entranceDoors,
      code: "01",
      titleAr: "بوابة النادي الخاص",
      titleEn: "Private Club Doors",
      captionAr: "مدخل أسود مطفي بإطارات نحاسية وفوانيس دافئة",
      captionEn: "Matte black doors framed in antique brass and warm lanterns",
    },
    {
      id: "portrait",
      src: customPhotoUrl || MBT_ASSETS.portraitBar,
      code: "02",
      titleAr: "الواجهة التحريرية",
      titleEn: "The Campaign Portrait",
      captionAr: "إطلالة رسمية أنيقة عند ركن اللاونج الخشبي",
      captionEn: "Tailored black-tie portrait at the walnut and brass bar",
    },
    {
      id: "corridor",
      src: MBT_ASSETS.corridorWalk,
      code: "03",
      titleAr: "ممر الوصول",
      titleEn: "The Arrival Corridor",
      captionAr: "إضاءة هندسية ذهبية تقود إلى صالة الاستقبال",
      captionEn: "Architectural gold light lines leading to the main lounge",
    },
    {
      id: "marquee",
      src: MBT_ASSETS.marqueeAge,
      code: "04",
      titleAr: "عام جديد من الإنجاز",
      titleEn: "Milestone Edition",
      captionAr: "إضاءة معدنية دافئة تبرز لحظة الاحتفال",
      captionEn: "Warm antique-gold marquee celebrating a defining chapter",
    },
    {
      id: "lounge",
      src: MBT_ASSETS.loungeInterior,
      code: "05",
      titleAr: "الصالون الرئيسي",
      titleEn: "The Private Salon",
      captionAr: "مقاعد جلدية داكنة وإضاءة شموع أنيقة",
      captionEn: "Tufted leather booths, amber candlelight, and Art Deco glass",
    },
    {
      id: "flatlay",
      src: MBT_ASSETS.flatlayChronograph,
      code: "06",
      titleAr: "تفاصيل الأناقة",
      titleEn: "Signature Details",
      captionAr: "ساعة كرونوغراف ذهبية وختم شمعي أسود",
      captionEn: "Gold chronograph, black-and-gold cufflinks, and wax-sealed invite",
    },
    {
      id: "cake",
      src: MBT_ASSETS.cakeDeco,
      code: "07",
      titleAr: "كعكة الأرت ديكو",
      titleEn: "Art Deco Centerpiece",
      captionAr: "ثلاث طبقات سوداء مطفية بخطوط هندسية ذهبية",
      captionEn: "Three-tier matte black cake accented with antique gold geometry",
    },
    {
      id: "toast",
      src: MBT_ASSETS.toastFinale,
      code: "08",
      titleAr: "ختام الأمسية",
      titleEn: "The Evening Toast",
      captionAr: "أجواء احتفاء راقية تحت ثريات النحاس الدافئة",
      captionEn: "A warm final toast beneath geometric brass chandeliers",
    },
  ];

  const programItems = isAr
    ? [
        { time: displayTimeAr, title: "الاستقبال عند البوابة", note: "الدخول عبر البوابة الرئيسية وتوثيق بطاقات VIP" },
        { time: "بعد 45 دقيقة", title: "كلمة الترحيب والضيافة", note: "مقبلات فاخرة وموسيقى جاز هادئة في الصالون" },
        { time: "بعد ساعتين", title: "لحظة الكعكة والنخب", note: "تقديم كعكة الأرت ديكو والصور التذكارية" },
        { time: "حتى منتصف الليل", title: "سهرة اللاونج الخاصة", note: "أمسية خاصة تحت الإضاءة الذهبية" },
      ]
    : [
        { time: displayTimeEn, title: "Private Door Arrival", note: "Reception at the black-and-gold doors with VIP check-in" },
        { time: "+45 min", title: "Welcome & Lounge Service", note: "Curated hospitality paired with live acoustic jazz" },
        { time: "+2 hrs", title: "Cake & Evening Toast", note: "Art Deco centerpiece moment and portrait session" },
        { time: "Until Midnight", title: "After-Hours Salon", note: "An intimate closing gathering under warm brass light" },
      ];

  const dir = isAr ? "rtl" : "ltr";

  return (
    <div
      dir={dir}
      style={{
        fontFamily: fontFamilyCss || (isAr ? "'Tajawal', 'Cairo', sans-serif" : "'Cormorant Garamond', Georgia, serif"),
        backgroundColor: "#0B0B0D",
        color: "#F4F2ED",
      }}
      className="relative w-full min-h-[680px] overflow-x-hidden select-none rounded-[26px] border border-[#C5A25D]/30 shadow-2xl"
    >
      {/* Subtle geometric background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(${resolvedGold} 1px, transparent 1px), linear-gradient(90deg, ${resolvedGold} 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top utility bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-[#0B0B0D]/85 backdrop-blur-md border-b border-[#C5A25D]/20">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rotate-45"
            style={{ backgroundColor: resolvedGold }}
          />
          <span className="text-[11px] tracking-[0.2em] uppercase font-medium text-[#DFC285]">
            {isAr ? "نادي ميدنايت الخاص" : "MIDNIGHT PRIVATE CLUB"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-full border border-[#C5A25D]/35 text-[#F4F2ED] hover:bg-[#C5A25D]/15 transition-colors cursor-pointer"
            >
              {isAr ? "EN" : "AR"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleAmbientSound}
            aria-label={isAr ? "تبديل الصوت" : "Toggle ambient sound"}
            className="p-1.5 rounded-full border border-[#C5A25D]/30 text-[#DFC285] hover:bg-[#C5A25D]/15 transition-colors cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {entered && (
            <button
              type="button"
              onClick={handleReplayEntrance}
              aria-label={isAr ? "إعادة عرض الافتتاحية" : "Replay entrance"}
              className="p-1.5 rounded-full border border-[#C5A25D]/30 text-[#DFC285] hover:bg-[#C5A25D]/15 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? "مشاركة الدعوة" : "Share invitation"}
            className="p-1.5 rounded-full border border-[#C5A25D]/30 text-[#DFC285] hover:bg-[#C5A25D]/15 transition-colors cursor-pointer"
          >
            {copiedKey === "share" ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* SECTION 1 & 2: OPENING SCREEN WITH VIDEO & PRIVATE-CLUB DOORS */}
      {!entered ? (
        <section className="relative w-full min-h-[640px] flex items-center justify-center overflow-hidden bg-[#0B0B0D]">
          {/* Video backdrop */}
          {heroVideoUrl ? (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={MBT_ASSETS.entranceDoors}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
            />
          ) : (
            <img
              src={MBT_ASSETS.entranceDoors}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
            />
          )}

          {/* Dark matte vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(13,21,38,0.22) 0%, rgba(11,11,13,0.78) 68%, rgba(11,11,13,0.96) 100%)",
            }}
          />

          {/* Parting double doors animation */}
          <div
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1/2 bg-[#0B0B0D]/90 border-r border-[#C5A25D]/40 transition-transform duration-700 ease-in-out z-10 ${
              doorsOpening ? "-translate-x-full" : "translate-x-0 opacity-0"
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-y-0 right-0 w-1/2 bg-[#0B0B0D]/90 border-l border-[#C5A25D]/40 transition-transform duration-700 ease-in-out z-10 ${
              doorsOpening ? "translate-x-full" : "translate-x-0 opacity-0"
            }`}
          />

          {/* Play/pause control */}
          {heroVideoUrl && (
            <button
              type="button"
              onClick={toggleVideoPlayback}
              aria-label={videoPlaying ? (isAr ? "إيقاف الفيديو" : "Pause video") : (isAr ? "تشغيل الفيديو" : "Play video")}
              className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B0B0D]/70 backdrop-blur-md border border-[#C5A25D]/35 text-[11px] text-[#F4F2ED] hover:border-[#C5A25D] transition-colors cursor-pointer"
            >
              {videoPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{videoPlaying ? (isAr ? "إيقاف" : "Pause") : (isAr ? "تشغيل" : "Play")}</span>
            </button>
          )}

          {/* Entrance plaque */}
          <div className="relative z-20 max-w-md w-full mx-4 p-7 sm:p-9 text-center bg-[#0D1526]/65 backdrop-blur-md border border-[#C5A25D]/45 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
            <DecoCorner className="top-2 left-2 text-[#C5A25D]" />
            <DecoCorner className="top-2 right-2 rotate-90 text-[#C5A25D]" />
            <DecoCorner className="bottom-2 right-2 rotate-180 text-[#C5A25D]" />
            <DecoCorner className="bottom-2 left-2 -rotate-90 text-[#C5A25D]" />

            <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 border border-[#C5A25D]/40 bg-[#0B0B0D]/60 text-[10px] tracking-[0.26em] uppercase text-[#DFC285]">
              <KeyRound className="w-3 h-3" />
              <span>{isAr ? "دعوة دخول خاصة" : "PRIVATE MEMBERS INVITE"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-semibold tracking-wide text-[#F4F2ED] leading-tight">
              {displayName}
            </h1>
            <div className="flex items-center justify-center gap-3 my-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C5A25D]" />
              <span className="text-xs tracking-[0.24em] uppercase text-[#DFC285]">
                {isAr ? titleAr : titleEn}
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C5A25D]" />
            </div>

            <p className="text-xs text-[#F4F2ED]/80 mb-6 tracking-wide">
              {isAr ? `${displayDateAr} • ${displayVenueAr}` : `${displayDateEn} • ${displayVenueEn}`}
            </p>

            <button
              type="button"
              onClick={handleEnterClub}
              className="group relative inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#0B0B0D] transition-all duration-300 cursor-pointer hover:brightness-110 active:scale-[0.98]"
              style={{
                background: `linear-gradient(135deg, #DFC285 0%, ${resolvedGold} 55%, #9B7938 100%)`,
                boxShadow: "0 0 28px rgba(197,162,93,0.38)",
              }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isAr ? "دخول الاحتفال" : "Enter the Celebration"}</span>
            </button>
          </div>
        </section>
      ) : showIntroFilm && heroVideoUrl ? (
        <section className="relative w-full min-h-[700px] flex flex-col items-center justify-end overflow-hidden bg-[#0B0B0D]">
          <video
            key="mbt-intro-film"
            src={heroVideoUrl}
            poster={MBT_ASSETS.entranceDoors}
            autoPlay
            playsInline
            muted={introFilmMuted}
            onEnded={() => {
              setShowIntroFilm(false);
              setEntered(true);
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/85 via-transparent to-[#0B0B0D]/25" />
          <div className="relative z-20 w-full flex items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => setIntroFilmMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B0B0D]/80 border border-[#C5A25D]/45 text-xs text-[#F4F2ED] backdrop-blur-md cursor-pointer"
            >
              {introFilmMuted ? <VolumeX className="w-3.5 h-3.5 text-[#DFC285]" /> : <Volume2 className="w-3.5 h-3.5 text-[#DFC285]" />}
              <span>{introFilmMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowIntroFilm(false);
                setEntered(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#0B0B0D] cursor-pointer"
              style={{ background: `linear-gradient(135deg, #DFC285, ${resolvedGold})` }}
            >
              <Square className="w-3 h-3 fill-current" />
              <span>{isAr ? "دخول الدعوة" : "Skip Intro"}</span>
            </button>
          </div>
        </section>
      ) : (
        <main className="relative z-10">
          {/* SECTION 4: HERO — LUXURY MEN'S FASHION CAMPAIGN */}
          <section className="relative overflow-hidden border-b border-[#C5A25D]/20">
            <div className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} items-stretch`}>
              <div className={`relative ${isTablet ? "col-span-7 min-h-[540px]" : "min-h-[460px]"}`}>
                <img
                  src={customPhotoUrl || MBT_ASSETS.portraitBar}
                  alt={displayName}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/25 to-transparent"
                />
                <div className="absolute bottom-6 left-5 right-5">
                  <p className="text-[10px] tracking-[0.28em] uppercase text-[#DFC285] mb-1.5">
                    {isAr ? "حملة بلاك تاي • إصدار خاص" : "BLACK TIE CAMPAIGN • SPECIAL EDITION"}
                  </p>
                  <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F4F2ED] leading-[1.08]">
                    {displayName}
                  </h2>
                </div>
              </div>

              <div
                className={`${isTablet ? "col-span-5" : ""} flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-b from-[#0D1526] to-[#0B0B0D] border-t ${isTablet ? "border-t-0 border-l" : ""} border-[#C5A25D]/20`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[10px] tracking-[0.24em] uppercase text-[#C5A25D]">
                      {isAr ? "بمناسبة عام" : "CELEBRATING"}
                    </span>
                    <span className="px-2.5 py-0.5 text-[10px] tracking-[0.18em] uppercase border border-[#C5A25D]/40 text-[#DFC285]">
                      {displayDressCode}
                    </span>
                  </div>

                  <div
                    className="text-6xl sm:text-7xl font-light tracking-tight leading-none mb-4"
                    style={{ color: resolvedGold }}
                  >
                    {displayAge}
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#F4F2ED]/85 mb-6 border-s-2 border-[#C5A25D]/60 ps-4">
                    {displayMessage}
                  </p>
                </div>

                {/* SECTION 3: EDITABLE VARIABLES SUMMARY STRIP */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#C5A25D]/20 text-xs">
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.2em] text-[#C5A25D]/80 mb-0.5">
                      {isAr ? "التاريخ" : "Date"}
                    </span>
                    <span className="text-[#F4F2ED] font-medium">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.2em] text-[#C5A25D]/80 mb-0.5">
                      {isAr ? "الوقت" : "Time"}
                    </span>
                    <span className="text-[#F4F2ED] font-medium">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[9px] uppercase tracking-[0.2em] text-[#C5A25D]/80 mb-0.5">
                      {isAr ? "المكان" : "Venue"}
                    </span>
                    <span className="text-[#F4F2ED] font-medium">
                      {isAr ? displayVenueAr : displayVenueEn}
                      {displayCity ? ` · ${displayCity}` : ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: STORY — THE BIRTHDAY JOURNEY THROUGH THE LOUNGE */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5A25D]/20 bg-[#0B0B0D]">
            <div className="text-center mb-10">
              <span className="text-[10px] tracking-[0.28em] uppercase text-[#C5A25D]">
                {isAr ? "رحلة الأمسية" : "THE EVENING JOURNEY"}
              </span>
              <h3 className="text-2xl sm:text-3xl font-semibold text-[#F4F2ED] mt-1">
                {isAr ? "ثلاثة فصول داخل النادي الخاص" : "Three Chapters Inside the Lounge"}
              </h3>
            </div>

            <div className="space-y-10">
              {/* Chapter I: The Arrival */}
              <article className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-5 items-center`}>
                <div className={`${isTablet ? "col-span-7" : ""} relative overflow-hidden border border-[#C5A25D]/30 bg-[#1D2026]`}>
                  <img
                    src={MBT_ASSETS.corridorWalk}
                    alt={isAr ? "ممر الوصول" : "The Arrival Corridor"}
                    className="w-full h-[300px] sm:h-[360px] object-cover object-center"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#0B0B0D]/80 border border-[#C5A25D]/40 text-[10px] tracking-[0.2em] text-[#DFC285]">
                    I
                  </span>
                </div>
                <div className={`${isTablet ? "col-span-5" : ""} space-y-2`}>
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[#C5A25D]">
                    {isAr ? "الفصل الأول • الوصول" : "CHAPTER I • THE ARRIVAL"}
                  </p>
                  <h4 className="text-xl font-semibold text-[#F4F2ED]">
                    {isAr ? "خلف البوابات النحاسية" : "Beyond the Brass Doors"}
                  </h4>
                  <p className="text-sm leading-relaxed text-[#F4F2ED]/75">
                    {isAr
                      ? "خطوة واحدة تفصل صخب المدينة عن هدوء صالون خاص أُعد بعناية على أنغام الموسيقى الكلاسيكية وإضاءة الذهب المعتّق."
                      : "One step separates the city rush from a private lounge defined by architectural gold lighting, deep navy velvet, and timeless tailoring."}
                  </p>
                </div>
              </article>

              {/* Chapter II: The Milestone */}
              <article className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-5 items-center`}>
                <div className={`${isTablet ? "col-span-5 order-1" : "order-2"} space-y-2`}>
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[#C5A25D]">
                    {isAr ? "الفصل الثاني • المحطة" : "CHAPTER II • THE MILESTONE"}
                  </p>
                  <h4 className="text-xl font-semibold text-[#F4F2ED]">
                    {isAr ? `الاحتفاء بعام ${displayAge}` : `Marking ${displayAge}`}
                  </h4>
                  <p className="text-sm leading-relaxed text-[#F4F2ED]/75">
                    {isAr
                      ? "أمسية نحتفي فيها بالمحطات المضيئة والرفقة الصادقة، مع لحظة خاصة لتوثيق هذه الذكرى."
                      : "An evening dedicated to remarkable milestones, enduring company, and the beginning of an ambitious new chapter."}
                  </p>
                </div>
                <div className={`${isTablet ? "col-span-7 order-2" : "order-1"} relative overflow-hidden border border-[#C5A25D]/30 bg-[#1D2026]`}>
                  <img
                    src={MBT_ASSETS.marqueeAge}
                    alt={isAr ? "لحظة الاحتفال" : "Milestone celebration"}
                    className="w-full h-[300px] sm:h-[360px] object-cover object-top"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#0B0B0D]/80 border border-[#C5A25D]/40 text-[10px] tracking-[0.2em] text-[#DFC285]">
                    II
                  </span>
                </div>
              </article>

              {/* Chapter III: The Salon & Craft */}
              <article className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-2"} gap-3`}>
                <div className={`${isTablet ? "col-span-7" : "col-span-1"} relative overflow-hidden border border-[#C5A25D]/30`}>
                  <img
                    src={MBT_ASSETS.flatlayChronograph}
                    alt={isAr ? "تفاصيل الكرونوغراف" : "Chronograph and cufflinks"}
                    className="w-full h-[220px] sm:h-[290px] object-cover"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0B0B0D]/80 text-[9px] tracking-[0.18em] uppercase text-[#DFC285]">
                    {isAr ? "التفاصيل" : "THE CRAFT"}
                  </span>
                </div>
                <div className={`${isTablet ? "col-span-5" : "col-span-1"} relative overflow-hidden border border-[#C5A25D]/30`}>
                  <img
                    src={MBT_ASSETS.cakeDeco}
                    alt={isAr ? "كعكة الأرت ديكو" : "Art Deco cake"}
                    className="w-full h-[220px] sm:h-[290px] object-cover"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0B0B0D]/80 text-[9px] tracking-[0.18em] uppercase text-[#DFC285]">
                    {isAr ? "الكعكة" : "CENTERPIECE"}
                  </span>
                </div>
              </article>
            </div>
          </section>

          {/* SECTION 6: COUNTDOWN — PREMIUM GOLD CHRONOGRAPH */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5A25D]/20 bg-gradient-to-b from-[#0D1526] to-[#0B0B0D]">
            <div className="max-w-xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.26em] uppercase text-[#DFC285] mb-2">
                <Watch className="w-3.5 h-3.5" />
                <span>{isAr ? "العد التنازلي" : "CHRONOGRAPH COUNTDOWN"}</span>
              </div>
              <h3 className="text-2xl font-semibold text-[#F4F2ED] mb-6">
                {isAr ? "الوقت المتبقي لليلة البلاك تاي" : "Until the Black-Tie Evening"}
              </h3>

              {/* Outer brushed-gold dial frame */}
              <div className="relative p-5 sm:p-6 bg-[#0B0B0D] border-2 border-[#C5A25D]/50 rounded-2xl shadow-[inset_0_0_40px_rgba(197,162,93,0.12)]">
                <DecoCorner className="top-1.5 left-1.5 text-[#C5A25D]" />
                <DecoCorner className="top-1.5 right-1.5 rotate-90 text-[#C5A25D]" />
                <DecoCorner className="bottom-1.5 right-1.5 rotate-180 text-[#C5A25D]" />
                <DecoCorner className="bottom-1.5 left-1.5 -rotate-90 text-[#C5A25D]" />

                <div className="grid grid-cols-4 gap-2 sm:gap-4">
                  {[
                    { value: timeLeft.days, label: isAr ? "يوم" : "DAYS" },
                    { value: timeLeft.hours, label: isAr ? "ساعة" : "HRS" },
                    { value: timeLeft.minutes, label: isAr ? "دقيقة" : "MIN" },
                    { value: timeLeft.seconds, label: isAr ? "ثانية" : "SEC" },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="flex flex-col items-center justify-center py-3 sm:py-4 px-1 rounded-full aspect-square border border-[#C5A25D]/45 bg-[#1D2026]/80"
                      style={{
                        boxShadow: "inset 0 0 18px rgba(0,0,0,0.65)",
                      }}
                    >
                      <span
                        className="text-xl sm:text-3xl font-semibold tabular-nums leading-none"
                        style={{ color: resolvedGold }}
                      >
                        {String(unit.value).padStart(2, "0")}
                      </span>
                      <span className="mt-1.5 text-[9px] tracking-[0.18em] text-[#F4F2ED]/70">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <AddToCalendar
                  title={isAr ? `${displayName} — ${titleAr}` : `${displayName} — ${titleEn}`}
                  description={displayMessage}
                  location={fullVenueQuery}
                  startDateTime={eventDate}
                  primaryColor={resolvedGold}
                />
              </div>
            </div>
          </section>

          {/* SECTION 8: EVENT DETAILS — PRIVATE-CLUB PROGRAM CARD */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5A25D]/20 bg-[#0B0B0D]">
            <div className="max-w-xl mx-auto p-6 sm:p-8 bg-[#12141A] border border-[#C5A25D]/35 relative">
              <DecoCorner className="top-2 left-2 text-[#C5A25D]" />
              <DecoCorner className="top-2 right-2 rotate-90 text-[#C5A25D]" />
              <DecoCorner className="bottom-2 right-2 rotate-180 text-[#C5A25D]" />
              <DecoCorner className="bottom-2 left-2 -rotate-90 text-[#C5A25D]" />

              <div className="text-center mb-6">
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#C5A25D]">
                  {isAr ? "بطاقة البرنامج" : "PROGRAM CARD"}
                </p>
                <h3 className="text-2xl font-semibold text-[#F4F2ED] mt-1">
                  {isAr ? "تفاصيل الأمسية" : "Evening Itinerary"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 pb-6 border-b border-[#C5A25D]/20 text-xs">
                <div className="flex items-start gap-2.5 p-3 bg-[#0B0B0D]/70 border border-[#C5A25D]/20">
                  <Calendar className="w-4 h-4 mt-0.5 text-[#C5A25D] shrink-0" />
                  <div>
                    <div className="text-[10px] text-[#DFC285] uppercase tracking-wider">{isAr ? "التاريخ" : "Date"}</div>
                    <div className="text-[#F4F2ED] font-medium">{isAr ? displayDateAr : displayDateEn}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 bg-[#0B0B0D]/70 border border-[#C5A25D]/20">
                  <Clock className="w-4 h-4 mt-0.5 text-[#C5A25D] shrink-0" />
                  <div>
                    <div className="text-[10px] text-[#DFC285] uppercase tracking-wider">{isAr ? "الوقت" : "Time"}</div>
                    <div className="text-[#F4F2ED] font-medium">{isAr ? displayTimeAr : displayTimeEn}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 bg-[#0B0B0D]/70 border border-[#C5A25D]/20 sm:col-span-2">
                  <Sparkles className="w-4 h-4 mt-0.5 text-[#C5A25D] shrink-0" />
                  <div>
                    <div className="text-[10px] text-[#DFC285] uppercase tracking-wider">{isAr ? "قواعد اللبس" : "Dress Code"}</div>
                    <div className="text-[#F4F2ED] font-medium">{displayDressCode}</div>
                  </div>
                </div>
              </div>

              <ul className="space-y-3.5">
                {programItems.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start justify-between gap-4 pb-3 border-b border-[#C5A25D]/15 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F4F2ED]">{item.title}</p>
                      <p className="text-xs text-[#F4F2ED]/65 mt-0.5">{item.note}</p>
                    </div>
                    <span className="shrink-0 text-[11px] font-medium text-[#DFC285] tracking-wide">
                      {item.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* SECTION 10: GALLERY — EDITORIAL LOUNGE LAYOUTS */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5A25D]/20 bg-[#0D1526]/40">
            <div className="text-center mb-8">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#C5A25D]">
                {isAr ? "ألبوم اللاونج" : "LOUNGE LOOKBOOK"}
              </p>
              <h3 className="text-2xl font-semibold text-[#F4F2ED] mt-1">
                {isAr ? "لقطات مختارة" : "Editorial Gallery"}
              </h3>
            </div>

            <div className={`grid ${isTablet ? "grid-cols-4" : "grid-cols-2"} gap-3`}>
              {galleryPhotos.map((photo, index) => {
                const isWide = index === 0 || index === 4;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className={`group relative overflow-hidden border border-[#C5A25D]/25 bg-[#12141A] text-start cursor-pointer ${
                      isWide && isTablet ? "col-span-2" : ""
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={isAr ? photo.titleAr : photo.titleEn}
                      className="w-full h-[210px] sm:h-[250px] object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/90 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <span className="text-[9px] tracking-[0.2em] text-[#DFC285]">{photo.code}</span>
                      <p className="text-xs font-medium text-[#F4F2ED] truncate">
                        {isAr ? photo.titleAr : photo.titleEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 9: MAP — ROUTE TO THE VENUE */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5A25D]/20 bg-[#0B0B0D]">
            <div className="max-w-xl mx-auto p-6 bg-[#0D1526]/70 border border-[#C5A25D]/35">
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2.5 border border-[#C5A25D]/40 bg-[#0B0B0D] text-[#C5A25D]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[#C5A25D]">
                    {isAr ? "مسار الوصول" : "ROUTE TO THE VENUE"}
                  </p>
                  <h3 className="text-lg font-semibold text-[#F4F2ED] mt-0.5">
                    {isAr ? displayVenueAr : displayVenueEn}
                  </h3>
                  {displayCity && <p className="text-xs text-[#F4F2ED]/70">{displayCity}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 mt-5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0D] transition-all hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, #DFC285 0%, ${resolvedGold} 100%)`,
                  }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{isAr ? "فتح في خرائط Google" : "Open in Google Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("venue", fullVenueQuery)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#C5A25D]/40 text-[#F4F2ED] hover:bg-[#C5A25D]/15 transition-colors cursor-pointer"
                >
                  {copiedKey === "venue" ? <Check className="w-3.5 h-3.5 text-[#DFC285]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "venue" ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 7: RSVP — VIP BLACK-AND-GOLD ACCESS PASS */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5A25D]/20 bg-gradient-to-b from-[#0B0B0D] to-[#0D1526]">
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-6">
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#C5A25D]">
                  {isAr ? "تأكيد الحضور" : "VIP ACCESS PASS"}
                </p>
                <h3 className="text-2xl font-semibold text-[#F4F2ED] mt-1">
                  {isAr ? "إصدار بطاقة الدخول الخاصة" : "Claim Your Evening Pass"}
                </h3>
              </div>

              <div className="relative p-6 sm:p-7 bg-[#12141A] border border-[#C5A25D]/50 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
                <DecoCorner className="top-2 left-2 text-[#C5A25D]" />
                <DecoCorner className="top-2 right-2 rotate-90 text-[#C5A25D]" />
                <DecoCorner className="bottom-2 right-2 rotate-180 text-[#C5A25D]" />
                <DecoCorner className="bottom-2 left-2 -rotate-90 text-[#C5A25D]" />

                {rsvpSubmitted ? (
                  <div className="text-center py-4 space-y-4">
                    <CheckCircle2 className="w-10 h-10 mx-auto text-[#C5A25D]" />
                    <h4 className="text-xl font-semibold text-[#F4F2ED]">
                      {isAr ? "تم تأكيد بطاقة VIP بنجاح" : "VIP Access Pass Confirmed"}
                    </h4>
                    <p className="text-xs text-[#F4F2ED]/75">
                      {isAr
                        ? `${guestName || "ضيفنا الكريم"} • ${attending === "yes" ? `عدد الحضور: ${guestCount}` : "نأسف لعدم التمكن من الحضور"}`
                        : `${guestName || "Honored Guest"} • ${attending === "yes" ? `Party of ${guestCount}` : "Regretfully declining"}`}
                    </p>
                    <div className="inline-flex flex-col items-center gap-2 p-4 bg-[#0B0B0D] border border-dashed border-[#C5A25D]/50">
                      <QrCode className="w-16 h-16 text-[#DFC285]" />
                      <span className="text-[11px] font-mono tracking-[0.22em] text-[#DFC285]">
                        {passCode}
                      </span>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => setRsvpSubmitted(false)}
                        className="text-xs underline underline-offset-4 text-[#DFC285] hover:text-[#F4F2ED] cursor-pointer"
                      >
                        {isAr ? "تعديل البيانات" : "Update Response"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[11px] tracking-[0.16em] uppercase text-[#DFC285] mb-1.5">
                        {isAr ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={isAr ? "أدخل اسمك هنا" : "Enter your name"}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0B0B0D] border border-[#C5A25D]/35 text-[#F4F2ED] placeholder:text-[#F4F2ED]/35 focus:outline-none focus:border-[#C5A25D]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setAttending("yes")}
                        className={`py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                          attending === "yes"
                            ? "bg-[#C5A25D] text-[#0B0B0D] border-[#C5A25D]"
                            : "bg-[#0B0B0D] text-[#F4F2ED]/80 border-[#C5A25D]/30 hover:border-[#C5A25D]"
                        }`}
                      >
                        {isAr ? "سأحضر" : "Attending"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttending("no")}
                        className={`py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                          attending === "no"
                            ? "bg-[#C5A25D] text-[#0B0B0D] border-[#C5A25D]"
                            : "bg-[#0B0B0D] text-[#F4F2ED]/80 border-[#C5A25D]/30 hover:border-[#C5A25D]"
                        }`}
                      >
                        {isAr ? "أعتذر" : "Unable"}
                      </button>
                    </div>

                    {attending === "yes" && (
                      <div>
                        <label className="flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-[#DFC285] mb-1.5">
                          <Users className="w-3.5 h-3.5" />
                          <span>{isAr ? "عدد الضيوف" : "Guests"}</span>
                        </label>
                        <select
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#0B0B0D] border border-[#C5A25D]/35 text-[#F4F2ED] focus:outline-none focus:border-[#C5A25D]"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] tracking-[0.16em] uppercase text-[#DFC285] mb-1.5">
                        {isAr ? "رسالة أو تهنئة (اختياري)" : "Note / Wishes (Optional)"}
                      </label>
                      <textarea
                        rows={2}
                        value={guestNote}
                        onChange={(e) => setGuestNote(e.target.value)}
                        placeholder={isAr ? "اكتب تهنئتك هنا..." : "Write a brief note..."}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0B0B0D] border border-[#C5A25D]/35 text-[#F4F2ED] placeholder:text-[#F4F2ED]/35 focus:outline-none focus:border-[#C5A25D] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#0B0B0D] transition-all hover:brightness-110 active:scale-[0.99] cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, #DFC285 0%, ${resolvedGold} 55%, #9B7938 100%)`,
                      }}
                    >
                      {isAr ? "تأكيد وإصدار البطاقة" : "Confirm & Issue Pass"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 11: FINAL SECTION — GOLD LIGHT FADE INSIDE THE LOUNGE */}
          <section className="relative min-h-[380px] flex items-end justify-center overflow-hidden">
            <img
              src={MBT_ASSETS.toastFinale}
              alt={isAr ? "ختام الأمسية" : "Evening Toast Finale"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(11,11,13,0.45) 0%, rgba(197,162,93,0.18) 52%, rgba(11,11,13,0.96) 100%)",
              }}
            />
            <div className="relative z-10 text-center px-6 py-12 max-w-md">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#DFC285] mb-2">
                {isAr ? hostsAr : hostsEn}
              </p>
              <h3 className="text-3xl font-semibold text-[#F4F2ED] mb-2">{displayName}</h3>
              <p className="text-xs text-[#F4F2ED]/80 mb-6">
                {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] border border-[#C5A25D]/60 bg-[#0B0B0D]/75 text-[#DFC285] hover:bg-[#C5A25D]/20 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة الدعوة" : "Share Invite"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplayEntrance}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F4F2ED]/25 bg-[#0B0B0D]/65 text-[#F4F2ED] hover:border-[#C5A25D]/50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "إعادة العرض" : "Replay"}</span>
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B0B0D]/92 backdrop-blur-md p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-[#12141A] border border-[#C5A25D]/45 overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-[#0B0B0D]/80 border border-[#C5A25D]/40 text-[#F4F2ED] hover:border-[#C5A25D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="w-full max-h-[68vh] object-cover"
              />
              <div className="p-4 text-center" dir={dir}>
                <p className="text-[10px] tracking-[0.22em] text-[#DFC285]">{lightboxPhoto.code}</p>
                <h4 className="text-base font-semibold text-[#F4F2ED]">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </h4>
                <p className="text-xs text-[#F4F2ED]/70 mt-1">
                  {isAr ? lightboxPhoto.captionAr : lightboxPhoto.captionEn}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
