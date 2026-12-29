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
  Rocket,
  Sparkles,
  Star,
  Orbit,
  Compass,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface PastelSpaceMissionShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  ageLabelAr?: string;
  ageLabelEn?: string;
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

interface SpacePhoto {
  id: string;
  src: string;
  tag: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
}

const PSM_ASSETS = {
  rocketLaunch: "/images/templates/pastel-space-mission/psm-rocket-launch.webp",
  missionCockpit: "/images/templates/pastel-space-mission/psm-mission-cockpit.webp",
  captainWindow: "/images/templates/pastel-space-mission/psm-captain-window.webp",
  explorePlanets: "/images/templates/pastel-space-mission/psm-explore-planets.webp",
  moonbaseTable: "/images/templates/pastel-space-mission/psm-moonbase-table.webp",
  spaceCake: "/images/templates/pastel-space-mission/psm-space-cake.webp",
  celebrationParty: "/images/templates/pastel-space-mission/psm-celebration-party.webp",
  captainRocket: "/images/templates/pastel-space-mission/psm-captain-rocket.webp",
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

export function PastelSpaceMissionShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
  ageLabelAr,
  ageLabelEn,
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
  accentColor = "#8A74C9",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_pastel_space_mission.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: PastelSpaceMissionShowcaseProps) {
  const isAr = locale !== "en";
  const isTablet = viewportMode === "tablet";

  const [launched, setLaunched] = useState(false);
  const [showIntroFilm, setShowIntroFilm] = useState(false);
  const [introFilmMuted, setIntroFilmMuted] = useState(true);
  const [countdownStep, setCountdownStep] = useState<string | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<SpacePhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("PSM-ASTRO-107");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(eventDate));

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const lavenderAccent = accentColor && accentColor.startsWith("#") ? accentColor : "#8A74C9";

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
      if (gainNodeRef.current) gainNodeRef.current.gain.value = 0;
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
        gain.gain.value = 0.025;
        gain.connect(ctx.destination);
        [523.25, 659.25, 783.99].forEach((freq) => {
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
        if (gainNodeRef.current) gainNodeRef.current.gain.value = 0.025;
      }
      setSoundOn(true);
    } catch {
      setSoundOn(false);
    }
  }, [soundOn]);

  const handleStartMission = () => {
    if (countdownStep) return;
    const sequence = ["3", "2", "1", isAr ? "انطلاق" : "LIFTOFF"];
    let i = 0;
    setCountdownStep(sequence[0] ?? null);
    const interval = window.setInterval(() => {
      i += 1;
      if (i < sequence.length) {
        setCountdownStep(sequence[i] ?? null);
      } else {
        window.clearInterval(interval);
        setCountdownStep(null);
        if (heroVideoUrl) {
          setShowIntroFilm(true);
        } else {
          setLaunched(true);
        }
      }
    }, 280);
  };

  const handleReplayMission = () => {
    setLaunched(false);
    setShowIntroFilm(Boolean(heroVideoUrl));
    setCountdownStep(null);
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
    setPassCode(`PSM-ASTRO-${numeric}`);
    setRsvpSubmitted(true);
    if (onRsvpConfirm) onRsvpConfirm();
  };

  // Dynamic editable variables
  const displayName = (isAr ? headlineAr : headlineEn).trim() || (isAr ? "[اسم الطفل]" : "[Child Name]");
  const displayAge = (isAr ? ageLabelAr : ageLabelEn)?.trim() || (isAr ? "[العمر]" : "[Age]");
  const displayDateAr = dateStrAr.trim() || "[التاريخ]";
  const displayDateEn = dateStrEn.trim() || "[Date]";
  const displayTimeAr = timeStrAr.trim() || "[الوقت]";
  const displayTimeEn = timeStrEn.trim() || "[Time]";
  const displayVenueAr = venueAr.trim() || "[المكان]";
  const displayVenueEn = venueEn.trim() || "[Venue]";
  const displayCity = isAr ? cityAr : cityEn;
  const displayMessage = (isAr ? poemAr : poemEn).trim() || (isAr ? "[الرسالة]" : "[Message]");

  const fullVenueQuery = [isAr ? venueAr : venueEn, displayCity].filter(Boolean).join(", ") || "Moon Base Party Venue";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullVenueQuery)}`;

  const galleryPhotos: SpacePhoto[] = [
    {
      id: "rocket",
      src: PSM_ASSETS.rocketLaunch,
      tag: "STAR-01",
      titleAr: "منصة الصاروخ",
      titleEn: "Launch Pad",
      captionAr: "صاروخ باستيل يستعد للانطلاق تحت الكواكب والنجوم",
      captionEn: "Pastel rocket ready for liftoff beneath ringed planets",
    },
    {
      id: "cockpit",
      src: PSM_ASSETS.missionCockpit,
      tag: "STAR-02",
      titleAr: "غرفة القيادة",
      titleEn: "Control Cockpit",
      captionAr: "قمرة قيادة لطيفة مزينة ببالونات النجوم",
      captionEn: "Friendly pastel spaceship bridge decorated with star balloons",
    },
    {
      id: "window",
      src: customPhotoUrl || PSM_ASSETS.captainWindow,
      tag: "STAR-03",
      titleAr: "نافذة الكابتن",
      titleEn: "Captain's Porthole",
      captionAr: "نظرة مرحة نحو الكواكب الحلقية والنجوم المتلألئة",
      captionEn: "A joyful peek out the porthole at drifting pastel planets",
    },
    {
      id: "explore",
      src: PSM_ASSETS.explorePlanets,
      tag: "STAR-04",
      titleAr: "استكشاف الكواكب",
      titleEn: "Friendly Explorers",
      captionAr: "رحلة لطيفة مع مخلوقات الفضاء اللطيفة والمبتسمة",
      captionEn: "Meeting friendly original pastel creatures on a sunny planet",
    },
    {
      id: "table",
      src: PSM_ASSETS.moonbaseTable,
      tag: "STAR-05",
      titleAr: "قاعدة القمر",
      titleEn: "Moon Base Table",
      captionAr: "مائدة الاحتفال وقوس بالونات بألوان الباستيل الناعمة",
      captionEn: "Pastel balloon arch and cozy moon-base celebration table",
    },
    {
      id: "cake",
      src: PSM_ASSETS.spaceCake,
      tag: "STAR-06",
      titleAr: "كعكة الفضاء",
      titleEn: "Space Cake",
      captionAr: "كعكة باستيل مزينة بصاروخ وكواكب وشموع مضيئة",
      captionEn: "Pastel rocket cake surrounded by tiny stars and planets",
    },
    {
      id: "party",
      src: PSM_ASSETS.celebrationParty,
      tag: "STAR-07",
      titleAr: "حفل الأصدقاء",
      titleEn: "Moon Celebration",
      captionAr: "احتفال مليء بالابتسامات والألوان حول الصاروخ",
      captionEn: "Friends cheering together around the birthday rocket cake",
    },
    {
      id: "captain",
      src: PSM_ASSETS.captainRocket,
      tag: "STAR-08",
      titleAr: "الكابتن بجانب الصاروخ",
      titleEn: "Captain & Rocket",
      captionAr: "تحية لطيفة من رائد الفضاء الصغير تحت النجوم",
      captionEn: "Little astronaut waving beside the rocket under pastel stars",
    },
  ];

  const missionSchedule = isAr
    ? [
        { time: displayTimeAr, title: "تسجيل رواد الفضاء", note: "استلام بطاقة المهمة وملصقات النجوم" },
        { time: "بعد 30 دقيقة", title: "استكشاف الكواكب والألعاب", note: "أنشطة مرحة ومسابقة الصواريخ الورقية" },
        { time: "بعد ساعة ونصف", title: "كعكة القمر والصور", note: "إطفاء الشموع والصور التذكارية بجانب الصاروخ" },
        { time: "ختام المهمة", title: "هدايا النجوم الصغيرة", note: "توزيع حقائب رواد الفضاء لكل ضيف" },
      ]
    : [
        { time: displayTimeEn, title: "Astronaut Check-In", note: "Collect mission passes and pastel star badges" },
        { time: "+30 min", title: "Planet Games & Crafts", note: "Playful station activities and paper-rocket fun" },
        { time: "+1.5 hrs", title: "Moon Cake & Wishes", note: "Candlelight wishes and photos by the pastel rocket" },
        { time: "Finale", title: "Star Goodie Bags", note: "Friendly farewell treats for every junior explorer" },
      ];

  const dir = isAr ? "rtl" : "ltr";

  return (
    <div
      dir={dir}
      style={{
        fontFamily: fontFamilyCss || (isAr ? "'Tajawal', 'Cairo', sans-serif" : "'Quicksand', 'Nunito', sans-serif"),
        background: "linear-gradient(180deg, #EAF4FC 0%, #F2ECFA 48%, #FFF7FB 100%)",
        color: "#38315A",
      }}
      className="relative w-full min-h-[680px] overflow-x-hidden select-none rounded-[28px] border-2 border-[#CBBBE8]/70 shadow-xl"
    >
      {/* Top friendly mission bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-white/85 backdrop-blur-md border-b border-[#CBBBE8]/50">
        <div className="flex items-center gap-2">
          <Rocket className="w-4 h-4" style={{ color: lavenderAccent }} />
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#564886]">
            {isAr ? "مهمة الفضاء" : "PASTEL SPACE MISSION"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#EAF4FC] border border-[#B8DFF5] text-[#38315A] hover:bg-[#B8DFF5]/50 transition-colors cursor-pointer"
            >
              {isAr ? "EN" : "AR"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleAmbientSound}
            aria-label={isAr ? "تبديل الصوت" : "Toggle sound"}
            className="p-1.5 rounded-full bg-[#F2ECFA] border border-[#CBBBE8] text-[#564886] hover:bg-[#CBBBE8]/40 cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {launched && (
            <button
              type="button"
              onClick={handleReplayMission}
              aria-label={isAr ? "إعادة الإطلاق" : "Replay launch"}
              className="p-1.5 rounded-full bg-[#FCE8A6]/50 border border-[#F2D16B] text-[#5C4917] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? "مشاركة" : "Share"}
            className="p-1.5 rounded-full bg-[#F5C6D6]/50 border border-[#EBA2BC] text-[#6B3349] cursor-pointer"
          >
            {copiedKey === "share" ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* SECTION 1 & 2: OPENING SPACE VIDEO + ROCKET LAUNCH CONTROL */}
      {!launched ? (
        <section className="relative w-full min-h-[640px] flex items-end sm:items-center justify-center overflow-hidden bg-[#DCEAF7]">
          {heroVideoUrl ? (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={PSM_ASSETS.rocketLaunch}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src={PSM_ASSETS.rocketLaunch}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}

          {/* Soft pastel veil for readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(234,244,252,0.18) 0%, rgba(203,187,232,0.22) 55%, rgba(242,236,250,0.92) 100%)",
            }}
          />

          {/* Friendly launch countdown overlay */}
          {countdownStep && (
            <div className="fixed sm:absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#F2ECFA]/90 backdrop-blur-md">
              <Rocket className="w-12 h-12 mb-3 text-[#8A74C9] animate-bounce" />
              <div className="text-6xl font-extrabold text-[#564886] tracking-wide">
                {countdownStep}
              </div>
              <p className="mt-2 text-xs font-semibold text-[#67A7D6]">
                {isAr ? "استعدوا لرحلة الفضاء!" : "Get ready for blastoff!"}
              </p>
            </div>
          )}

          {heroVideoUrl && (
            <button
              type="button"
              onClick={toggleVideoPlayback}
              aria-label={videoPlaying ? (isAr ? "إيقاف الفيديو" : "Pause video") : (isAr ? "تشغيل الفيديو" : "Play video")}
              className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#CBBBE8] text-[11px] font-bold text-[#38315A] cursor-pointer"
            >
              {videoPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{videoPlaying ? (isAr ? "إيقاف" : "Pause") : (isAr ? "تشغيل" : "Play")}</span>
            </button>
          )}

          <div className="relative z-20 w-full max-w-md mx-4 mb-8 sm:mb-0 p-6 sm:p-8 text-center bg-white/82 backdrop-blur-xl rounded-[28px] border-2 border-white shadow-[0_20px_50px_rgba(138,116,201,0.22)]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 rounded-full bg-[#FCE8A6]/70 text-[#5C4917] text-[11px] font-bold">
              <Star className="w-3.5 h-3.5" />
              <span>{isAr ? "دعوة عيد ميلاد للأطفال" : "KIDS SPACE ADVENTURE"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#38315A] leading-tight">
              {displayName}
            </h1>
            <p className="text-xs font-bold text-[#8A74C9] mt-1 tracking-wide">
              {isAr ? titleAr : titleEn}
            </p>
            <p className="text-xs text-[#5B527A] mt-3 mb-6">
              {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
            </p>

            <button
              type="button"
              onClick={handleStartMission}
              className="inline-flex items-center justify-center gap-2.5 w-full px-7 py-3.5 rounded-full text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{
                background: `linear-gradient(135deg, #67A7D6 0%, ${lavenderAccent} 55%, #E08FB0 100%)`,
              }}
            >
              <Rocket className="w-4 h-4" />
              <span>{isAr ? "ابدأ المهمة" : "Start the Mission"}</span>
            </button>
          </div>
        </section>
      ) : showIntroFilm && heroVideoUrl ? (
        <section className="relative w-full min-h-[700px] flex flex-col items-center justify-end overflow-hidden bg-[#1E1938]">
          <video
            key="psm-intro-film"
            src={heroVideoUrl}
            poster={PSM_ASSETS.rocketLaunch}
            autoPlay
            playsInline
            muted={introFilmMuted}
            onEnded={() => {
              setShowIntroFilm(false);
              setLaunched(true);
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1938]/80 via-transparent to-transparent" />
          <div className="relative z-20 w-full flex items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => setIntroFilmMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-[#CBBBE8] text-xs font-bold text-[#38315A] cursor-pointer"
            >
              {introFilmMuted ? <VolumeX className="w-3.5 h-3.5 text-[#8A74C9]" /> : <Volume2 className="w-3.5 h-3.5 text-[#8A74C9]" />}
              <span>{introFilmMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowIntroFilm(false);
                setLaunched(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold text-white shadow cursor-pointer"
              style={{ background: `linear-gradient(135deg, #67A7D6, ${lavenderAccent})` }}
            >
              <Square className="w-3 h-3 fill-current" />
              <span>{isAr ? "دخول المغامرة" : "Enter Mission"}</span>
            </button>
          </div>
        </section>
      ) : (
        <main className="relative z-10">
          {/* SECTION 4: HERO — SPACE MISSION BRIEFING */}
          <section className="px-4 sm:px-6 pt-6 pb-10">
            <div className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-5 items-center bg-white/85 rounded-[28px] p-4 sm:p-6 border-2 border-[#CBBBE8]/60 shadow-sm`}>
              <div className={`${isTablet ? "col-span-6" : ""} relative overflow-hidden rounded-[22px] border-2 border-[#B8DFF5]`}>
                <img
                  src={PSM_ASSETS.missionCockpit}
                  alt={isAr ? "غرفة القيادة" : "Space mission cockpit"}
                  className="w-full h-[300px] sm:h-[360px] object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 text-[10px] font-bold text-[#564886] shadow-sm">
                  {isAr ? "ملخص المهمة" : "MISSION BRIEFING"}
                </span>
              </div>

              <div className={`${isTablet ? "col-span-6" : ""} space-y-4`}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5C6D6]/55 text-[#6B3349] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isAr ? `نحتفل بعام ${displayAge}` : `Turning ${displayAge}`}</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#38315A] leading-tight">
                  {displayName}
                </h2>
                <p className="text-sm leading-relaxed text-[#524873] bg-[#F2ECFA]/70 rounded-2xl p-4 border border-[#CBBBE8]/50">
                  {displayMessage}
                </p>

                {/* SECTION 3: DYNAMIC EDITABLE VARIABLES */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-[#EAF4FC] border border-[#B8DFF5]">
                    <span className="block text-[10px] font-bold text-[#4A89B8]">{isAr ? "التاريخ" : "Date"}</span>
                    <span className="font-bold text-[#38315A]">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FCE8A6]/45 border border-[#F2D16B]">
                    <span className="block text-[10px] font-bold text-[#8A6D1D]">{isAr ? "الوقت" : "Time"}</span>
                    <span className="font-bold text-[#38315A]">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                  <div className="col-span-2 p-3 rounded-2xl bg-[#F5C6D6]/40 border border-[#EBA2BC]/70">
                    <span className="block text-[10px] font-bold text-[#8A3B59]">{isAr ? "المكان" : "Venue"}</span>
                    <span className="font-bold text-[#38315A]">
                      {isAr ? displayVenueAr : displayVenueEn}
                      {displayCity ? ` · ${displayCity}` : ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: FOUR REQUIRED STORY SECTIONS */}
          <section className="px-4 sm:px-6 pb-12 space-y-6">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8A74C9]">
                <Orbit className="w-4 h-4" />
                {isAr ? "محطات المغامرة" : "MISSION CHAPTERS"}
              </span>
              <h3 className="text-2xl font-extrabold text-[#38315A] mt-1">
                {isAr ? "رحلتنا إلى قاعدة القمر" : "Our Journey to the Moon Base"}
              </h3>
            </div>

            <div className={`grid ${isTablet ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
              {[
                {
                  img: PSM_ASSETS.rocketLaunch,
                  step: "01",
                  bg: "#EAF4FC",
                  border: "#B8DFF5",
                  titleAr: "انطلاق المهمة",
                  titleEn: "Mission Launch",
                  textAr: "يرتدي أصدقاؤنا خوذات الفضاء ويستعد الصاروخ للانطلاق في رحلة مليئة بالمرح والنجوم.",
                  textEn: "Buckle up! Our pastel rocket stands ready on the moon pad for an exciting birthday flight.",
                },
                {
                  img: customPhotoUrl || PSM_ASSETS.captainWindow,
                  step: "02",
                  bg: "#F2ECFA",
                  border: "#CBBBE8",
                  titleAr: "تعرّف على الكابتن",
                  titleEn: "Meet the Captain",
                  textAr: `يقود ${displayName} هذه المغامرة اللطيفة بابتسامة كبيرة نحو الكواكب الملونة.`,
                  textEn: `Captain ${displayName} is leading our friendly crew through glowing rings and twinkling stars.`,
                },
                {
                  img: PSM_ASSETS.explorePlanets,
                  step: "03",
                  bg: "#FFF4D6",
                  border: "#F2D16B",
                  titleAr: "استكشاف الكواكب",
                  titleEn: "Explore the Planets",
                  textAr: "نلتقي بأصدقاء الفضاء اللطيفين ونلعب معاً بين الفقاعات والكواكب الحلقية.",
                  textEn: "Say hello to friendly pastel space buddies while discovering playful moon-garden surprises.",
                },
                {
                  img: PSM_ASSETS.moonbaseTable,
                  step: "04",
                  bg: "#FDEAF0",
                  border: "#F5C6D6",
                  titleAr: "الاحتفال بعيد الميلاد",
                  titleEn: "Birthday Celebration",
                  textAr: "نصل إلى قاعدة القمر حيث تنتظرنا البالونات والكعكة اللذيذة والهدايا الجميلة.",
                  textEn: "Land at the pastel moon base for balloons, games, birthday cake, and lots of giggles.",
                },
              ].map((chapter) => (
                <article
                  key={chapter.step}
                  className="overflow-hidden rounded-[24px] border-2 bg-white shadow-sm"
                  style={{ borderColor: chapter.border }}
                >
                  <div className="relative h-[220px]">
                    <img
                      src={chapter.img}
                      alt={isAr ? chapter.titleAr : chapter.titleEn}
                      className="w-full h-full object-cover object-top"
                    />
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-extrabold text-[#38315A] shadow-sm"
                      style={{ backgroundColor: chapter.bg }}
                    >
                      {chapter.step}
                    </span>
                  </div>
                  <div className="p-4" style={{ backgroundColor: `${chapter.bg}66` }}>
                    <h4 className="text-lg font-extrabold text-[#38315A]">
                      {isAr ? chapter.titleAr : chapter.titleEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-[#524873] mt-1">
                      {isAr ? chapter.textAr : chapter.textEn}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* SECTION 6: COUNTDOWN — FRIENDLY MISSION-CONTROL DISPLAY */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-xl mx-auto p-6 rounded-[28px] bg-white/90 border-2 border-[#B8DFF5] text-center shadow-sm">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#67A7D6] mb-1">
                <Compass className="w-4 h-4" />
                <span>{isAr ? "لوحة التحكم" : "MISSION CONTROL"}</span>
              </div>
              <h3 className="text-2xl font-extrabold text-[#38315A] mb-5">
                {isAr ? "العد التنازلي للانطلاق" : "Countdown to Liftoff"}
              </h3>

              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  { value: timeLeft.days, label: isAr ? "يوم" : "DAYS", bg: "#EAF4FC", border: "#B8DFF5" },
                  { value: timeLeft.hours, label: isAr ? "ساعة" : "HRS", bg: "#F2ECFA", border: "#CBBBE8" },
                  { value: timeLeft.minutes, label: isAr ? "دقيقة" : "MIN", bg: "#FDEAF0", border: "#F5C6D6" },
                  { value: timeLeft.seconds, label: isAr ? "ثانية" : "SEC", bg: "#FFF4D6", border: "#F2D16B" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex flex-col items-center justify-center py-3 sm:py-4 rounded-2xl border-2"
                    style={{ backgroundColor: unit.bg, borderColor: unit.border }}
                  >
                    <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#38315A] leading-none">
                      {String(unit.value).padStart(2, "0")}
                    </span>
                    <span className="mt-1.5 text-[10px] font-bold text-[#5B527A]">{unit.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex justify-center">
                <AddToCalendar
                  title={isAr ? `${displayName} — ${titleAr}` : `${displayName} — ${titleEn}`}
                  description={displayMessage}
                  location={fullVenueQuery}
                  startDateTime={eventDate}
                  primaryColor={lavenderAccent}
                />
              </div>
            </div>
          </section>

          {/* SECTION 8: EVENT DETAILS — SPACE MISSION CARD */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-xl mx-auto p-6 rounded-[28px] bg-white/90 border-2 border-[#CBBBE8] shadow-sm">
              <h3 className="text-2xl font-extrabold text-[#38315A] text-center mb-5">
                {isAr ? "بطاقة مهمة الحفل" : "Space Mission Card"}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs">
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#EAF4FC]">
                  <Calendar className="w-4 h-4 text-[#4A89B8] shrink-0" />
                  <div>
                    <span className="block text-[10px] font-bold text-[#4A89B8]">{isAr ? "التاريخ" : "Date"}</span>
                    <span className="font-bold text-[#38315A]">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF4D6]">
                  <Clock className="w-4 h-4 text-[#9C7814] shrink-0" />
                  <div>
                    <span className="block text-[10px] font-bold text-[#9C7814]">{isAr ? "الوقت" : "Time"}</span>
                    <span className="font-bold text-[#38315A]">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5">
                {missionSchedule.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-[#F7F3FC] border border-[#CBBBE8]/50"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#38315A]">{item.title}</p>
                      <p className="text-xs text-[#5B527A] mt-0.5">{item.note}</p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-white text-[10px] font-bold text-[#8A74C9]">
                      {item.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* SECTION 10: GALLERY — PLANET, ROCKET & STAR CARDS */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-extrabold text-[#38315A]">
                {isAr ? "ألبوم المغامرة الفضائية" : "Mission Gallery"}
              </h3>
            </div>

            <div className={`grid ${isTablet ? "grid-cols-4" : "grid-cols-2"} gap-3`}>
              {galleryPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group relative overflow-hidden rounded-[22px] border-2 border-white bg-white shadow-sm cursor-pointer text-start"
                >
                  <img
                    src={photo.src}
                    alt={isAr ? photo.titleAr : photo.titleEn}
                    className="w-full h-[185px] sm:h-[220px] object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#38315A]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <span className="text-[9px] font-bold text-[#FCE8A6]">{photo.tag}</span>
                    <p className="text-xs font-bold text-white truncate">
                      {isAr ? photo.titleAr : photo.titleEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* SECTION 9: MAP — ROUTE TO THE MOON-BASE VENUE */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-xl mx-auto p-6 rounded-[28px] bg-[#EAF4FC] border-2 border-[#B8DFF5]">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-white text-[#4A89B8] shadow-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#4A89B8]">
                    {isAr ? "الطريق إلى قاعدة القمر" : "ROUTE TO THE MOON BASE"}
                  </p>
                  <h3 className="text-lg font-extrabold text-[#38315A]">
                    {isAr ? displayVenueAr : displayVenueEn}
                  </h3>
                  {displayCity && <p className="text-xs text-[#524873]">{displayCity}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 mt-4">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold text-white shadow-sm"
                  style={{ background: `linear-gradient(135deg, #67A7D6, ${lavenderAccent})` }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{isAr ? "فتح في خرائط Google" : "Open in Google Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("venue", fullVenueQuery)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-white border border-[#B8DFF5] text-[#38315A] cursor-pointer"
                >
                  {copiedKey === "venue" ? <Check className="w-3.5 h-3.5 text-[#4A89B8]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "venue" ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 7: RSVP — ASTRONAUT MISSION PASS */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-lg mx-auto p-6 sm:p-7 rounded-[28px] bg-white/95 border-2 border-[#F5C6D6] shadow-md">
              <div className="text-center mb-5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8A74C9]">
                  <Rocket className="w-3.5 h-3.5" />
                  {isAr ? "تذكرة رائد الفضاء" : "ASTRONAUT MISSION PASS"}
                </span>
                <h3 className="text-2xl font-extrabold text-[#38315A] mt-1">
                  {isAr ? "تأكيد الحضور" : "Join the Crew"}
                </h3>
              </div>

              {rsvpSubmitted ? (
                <div className="text-center py-4 space-y-4">
                  <CheckCircle2 className="w-10 h-10 mx-auto text-[#67A7D6]" />
                  <h4 className="text-xl font-extrabold text-[#38315A]">
                    {isAr ? "تم تأكيد مقعدك في الرحلة!" : "Mission Pass Confirmed!"}
                  </h4>
                  <p className="text-xs text-[#524873]">
                    {isAr
                      ? `${guestName || "صديقنا"} · ${attending === "yes" ? `عدد الحضور: ${guestCount}` : "نعتذر عن الحضور"}`
                      : `${guestName || "Friend"} · ${attending === "yes" ? `Crew of ${guestCount}` : "Unable to join"}`}
                  </p>
                  <div className="inline-flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#F2ECFA] border-2 border-dashed border-[#8A74C9]/50">
                    <QrCode className="w-16 h-16 text-[#38315A]" />
                    <span className="text-xs font-mono font-bold text-[#8A74C9]">{passCode}</span>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setRsvpSubmitted(false)}
                      className="text-xs font-bold underline underline-offset-4 text-[#67A7D6] cursor-pointer"
                    >
                      {isAr ? "تعديل البيانات" : "Update Pass"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#564886] mb-1">
                      {isAr ? "اسم الضيف" : "Guest Name"}
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "أدخل اسمك" : "Enter your name"}
                      className="w-full px-4 py-2.5 text-sm rounded-2xl bg-[#F7F3FC] border border-[#CBBBE8] text-[#38315A] focus:outline-none focus:border-[#8A74C9]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`py-2.5 text-xs font-extrabold rounded-full border-2 transition-colors cursor-pointer ${
                        attending === "yes"
                          ? "bg-[#67A7D6] text-white border-[#67A7D6]"
                          : "bg-white text-[#524873] border-[#B8DFF5]"
                      }`}
                    >
                      {isAr ? "سنحضر" : "We're Joining!"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`py-2.5 text-xs font-extrabold rounded-full border-2 transition-colors cursor-pointer ${
                        attending === "no"
                          ? "bg-[#E08FB0] text-white border-[#E08FB0]"
                          : "bg-white text-[#524873] border-[#F5C6D6]"
                      }`}
                    >
                      {isAr ? "نعتذر" : "Can't Make It"}
                    </button>
                  </div>

                  {attending === "yes" && (
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-[#564886] mb-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{isAr ? "عدد الحضور" : "Guests"}</span>
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 text-sm rounded-2xl bg-[#F7F3FC] border border-[#CBBBE8] text-[#38315A]"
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
                    <label className="block text-xs font-bold text-[#564886] mb-1">
                      {isAr ? "رسالة لطيفة (اختياري)" : "Birthday Wish (Optional)"}
                    </label>
                    <textarea
                      rows={2}
                      value={guestNote}
                      onChange={(e) => setGuestNote(e.target.value)}
                      placeholder={isAr ? "اكتب تهنئتك..." : "Write a sweet message..."}
                      className="w-full px-4 py-2.5 text-sm rounded-2xl bg-[#F7F3FC] border border-[#CBBBE8] text-[#38315A] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full text-sm font-extrabold text-white shadow-md hover:brightness-105 cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, #67A7D6 0%, ${lavenderAccent} 55%, #E08FB0 100%)`,
                    }}
                  >
                    {isAr ? "إصدار بطاقة رائد الفضاء" : "Issue Mission Pass"}
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* SECTION 11: FINAL SECTION — CHILD BESIDE ROCKET UNDER PASTEL STARS */}
          <section className="relative min-h-[390px] flex items-end justify-center overflow-hidden rounded-b-[26px]">
            <img
              src={PSM_ASSETS.captainRocket}
              alt={isAr ? "الطفل بجانب الصاروخ" : "Child beside rocket under pastel stars"}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(203,187,232,0.12) 0%, rgba(138,116,201,0.35) 55%, rgba(56,49,90,0.88) 100%)",
              }}
            />
            <div className="relative z-10 text-center px-6 py-10 max-w-md text-white">
              <p className="text-xs font-semibold text-[#FCE8A6] mb-1">
                {isAr ? hostsAr : hostsEn}
              </p>
              <h3 className="text-3xl font-extrabold mb-2">{displayName}</h3>
              <p className="text-xs text-white/90 mb-5">
                {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold bg-[#FCE8A6] text-[#38315A] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة الدعوة" : "Share Invite"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplayMission}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm border border-white/50 text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "إعادة الإطلاق" : "Replay"}</span>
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
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#38315A]/75 backdrop-blur-md p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-white rounded-[26px] border-2 border-[#CBBBE8] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/90 border border-[#CBBBE8] text-[#38315A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="w-full max-h-[68vh] object-cover"
              />
              <div className="p-4 text-center" dir={dir}>
                <p className="text-[10px] font-bold text-[#8A74C9]">{lightboxPhoto.tag}</p>
                <h4 className="text-base font-extrabold text-[#38315A]">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </h4>
                <p className="text-xs text-[#524873] mt-1">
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
