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
  ArrowUp,
  Building2,
  Layers,
  Radio,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface RooftopAfterDarkShowcaseProps {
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

interface UrbanPhoto {
  id: string;
  src: string;
  level: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
}

const RAD_ASSETS = {
  streetTower: "/images/templates/rooftop-after-dark/rad-street-tower.webp",
  glassElevator: "/images/templates/rooftop-after-dark/rad-glass-elevator.webp",
  portraitHero: "/images/templates/rooftop-after-dark/rad-portrait-hero.webp",
  rooftopWalk: "/images/templates/rooftop-after-dark/rad-rooftop-walk.webp",
  terraceLounge: "/images/templates/rooftop-after-dark/rad-terrace-lounge.webp",
  marqueeAge: "/images/templates/rooftop-after-dark/rad-marquee-age.webp",
  cakeDetails: "/images/templates/rooftop-after-dark/rad-cake-details.webp",
  partyFinale: "/images/templates/rooftop-after-dark/rad-party-finale.webp",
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

const ELEVATOR_FLOORS = ["G", "08", "16", "24", "32", "PH"];

export function RooftopAfterDarkShowcase({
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
  accentColor = "#1E90FF",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_rooftop_after_dark.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: RooftopAfterDarkShowcaseProps) {
  const isAr = locale !== "en";
  const isTablet = viewportMode === "tablet";

  const [onRooftop, setOnRooftop] = useState(false);
  const [showIntroFilm, setShowIntroFilm] = useState(false);
  const [introFilmMuted, setIntroFilmMuted] = useState(true);
  const [ascending, setAscending] = useState(false);
  const [floorIdx, setFloorIdx] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<UrbanPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("RAD-PH-409");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(eventDate));

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const blueAccent = accentColor && accentColor.startsWith("#") ? accentColor : "#1E90FF";
  const orangeAccent = "#E86A2C";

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
        [130.81, 196.0, 246.94].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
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

  const handleGoToRooftop = () => {
    if (ascending) return;
    setAscending(true);
    setFloorIdx(0);
    let step = 0;
    const interval = window.setInterval(() => {
      step += 1;
      if (step < ELEVATOR_FLOORS.length) {
        setFloorIdx(step);
      } else {
        window.clearInterval(interval);
        setAscending(false);
        if (heroVideoUrl) {
          setShowIntroFilm(true);
        } else {
          setOnRooftop(true);
        }
      }
    }, 150);
  };

  const handleReplayElevator = () => {
    setOnRooftop(false);
    setShowIntroFilm(Boolean(heroVideoUrl));
    setAscending(false);
    setFloorIdx(0);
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
    setPassCode(`RAD-PH-${numeric}`);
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
    (isAr ? "سمارت كاجوال عصري / ألوان داكنة" : "Modern Urban Smart Casual");

  const fullVenueQuery = [isAr ? venueAr : venueEn, displayCity].filter(Boolean).join(", ") || "Rooftop Lounge";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullVenueQuery)}`;

  const galleryPhotos: UrbanPhoto[] = [
    {
      id: "street",
      src: RAD_ASSETS.streetTower,
      level: "L00 · ST",
      titleAr: "نقطة البداية",
      titleEn: "Street Level",
      captionAr: "انعكاسات الطريق المبلل أسفل البرج المضيء",
      captionEn: "Wet-street reflections beneath the glowing blue-and-orange tower",
    },
    {
      id: "elevator",
      src: RAD_ASSETS.glassElevator,
      level: "L24 · UP",
      titleAr: "المصعد البانورامي",
      titleEn: "Glass Elevator",
      captionAr: "صعود مباشر عبر واجهة زجاجية مطلة على أفق المدينة",
      captionEn: "Panoramic glass ascent overlooking the illuminated skyline",
    },
    {
      id: "portrait",
      src: customPhotoUrl || RAD_ASSETS.portraitHero,
      level: "PH · 01",
      titleAr: "واجهة الحملة",
      titleEn: "Skyline Campaign",
      captionAr: "إطلالة عصرية على الشرفة الزجاجية فوق أضواء المدينة",
      captionEn: "Urban editorial portrait along the chrome-and-glass terrace",
    },
    {
      id: "walk",
      src: RAD_ASSETS.rooftopWalk,
      level: "PH · 02",
      titleAr: "على سطح المدينة",
      titleEn: "After Dark Walk",
      captionAr: "انعكاسات الأزرق الكهربائي والبرتقالي الدافئ على السطح",
      captionEn: "Electric blue and burnt orange reflections across the wet deck",
    },
    {
      id: "terrace",
      src: RAD_ASSETS.terraceLounge,
      level: "PH · 03",
      titleAr: "صالة الشرفة",
      titleEn: "The Terrace Lounge",
      captionAr: "مقاعد حديثة ومواقد نار وسط خطوط إضاءة معمارية",
      captionEn: "Modern seating, glowing fire pits, and linear LED architecture",
    },
    {
      id: "marquee",
      src: RAD_ASSETS.marqueeAge,
      level: "PH · 04",
      titleAr: "رقم المحطة",
      titleEn: "Neon Milestone",
      captionAr: "إضاءة نيون برتقالية دافئة توثّق عاماً جديداً",
      captionEn: "Warm burnt-orange neon marquee celebrating the milestone year",
    },
    {
      id: "cake",
      src: RAD_ASSETS.cakeDetails,
      level: "PH · 05",
      titleAr: "التفاصيل والكعكة",
      titleEn: "Cake & Details",
      captionAr: "تصميم عصري بالأسود والأزرق والبرتقالي أمام الأبراج",
      captionEn: "Brushed blue and orange cake framed against the night towers",
    },
    {
      id: "finale",
      src: RAD_ASSETS.partyFinale,
      level: "PH · 06",
      titleAr: "سهرة الختام",
      titleEn: "Rooftop After Dark",
      captionAr: "أصدقاء وأضواء سماء المدينة تحت إضاءة السطح",
      captionEn: "Skyline celebration under glowing electric-blue and amber lines",
    },
  ];

  const scheduleItems = isAr
    ? [
        { time: displayTimeAr, floor: "G → PH", title: "الوصول والمصعد الزجاجي", note: "التحقق من بطاقة الدخول الرقمية عند المدخل الأرضي" },
        { time: "بعد 40 دقيقة", floor: "PH", title: "جولة الشرفة والإضاءة", note: "استقبال وموسيقى عصرية أمام أفق المدينة" },
        { time: "بعد ساعتين", floor: "PH", title: "لحظة الكعكة والصور", note: "إضاءة الشموع على التراس المطل على الأبراج" },
        { time: "آخر الليل", floor: "PH", title: "سهرة الأفق المفتوح", note: "جلسات حرة قرب مواقد النار والأجواء الهادئة" },
      ]
    : [
        { time: displayTimeEn, floor: "G → PH", title: "Lobby & Glass Lift", note: "Digital pass scan at the ground tower entrance" },
        { time: "+40 min", floor: "PH", title: "Terrace Welcome", note: "Skyline drinks and curated urban soundtrack" },
        { time: "+2 hrs", floor: "PH", title: "Cake & City Portraits", note: "Candlelight moment framed by the downtown skyline" },
        { time: "Late Night", floor: "PH", title: "Open-Air Finale", note: "Fireside lounge sessions under electric-blue lighting" },
      ];

  const dir = isAr ? "rtl" : "ltr";

  return (
    <div
      dir={dir}
      style={{
        fontFamily: fontFamilyCss || (isAr ? "'Tajawal', 'Cairo', sans-serif" : "'Inter', 'Helvetica Neue', sans-serif"),
        backgroundColor: "#0B0D11",
        color: "#F5F3EE",
      }}
      className="relative w-full min-h-[680px] overflow-x-hidden select-none rounded-[24px] border border-[#C5CDD8]/20 shadow-2xl"
    >
      {/* Top chrome HUD bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-[#0B0D11]/88 backdrop-blur-md border-b border-[#C5CDD8]/15">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{
              backgroundColor: onRooftop ? orangeAccent : blueAccent,
              boxShadow: `0 0 10px ${onRooftop ? orangeAccent : blueAccent}`,
            }}
          />
          <span className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#C5CDD8]">
            {onRooftop ? "PH · ROOFTOP" : `LVL ${ELEVATOR_FLOORS[floorIdx]}`}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider rounded border border-[#C5CDD8]/25 text-[#F5F3EE] hover:border-[#1E90FF] transition-colors cursor-pointer"
            >
              {isAr ? "EN" : "AR"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleAmbientSound}
            aria-label={isAr ? "تبديل الصوت" : "Toggle ambient sound"}
            className="p-1.5 rounded border border-[#C5CDD8]/25 text-[#C5CDD8] hover:border-[#1E90FF] transition-colors cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {onRooftop && (
            <button
              type="button"
              onClick={handleReplayElevator}
              aria-label={isAr ? "إعادة المصعد" : "Replay elevator"}
              className="p-1.5 rounded border border-[#C5CDD8]/25 text-[#C5CDD8] hover:border-[#E86A2C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? "مشاركة الدعوة" : "Share invitation"}
            className="p-1.5 rounded border border-[#C5CDD8]/25 text-[#C5CDD8] hover:border-[#1E90FF] transition-colors cursor-pointer"
          >
            {copiedKey === "share" ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* SECTION 1 & 2: OPENING CITY VIDEO + ELEVATOR TRANSITION */}
      {!onRooftop ? (
        <section className="relative w-full min-h-[640px] flex items-end sm:items-center justify-center overflow-hidden bg-[#0B0D11]">
          {heroVideoUrl ? (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={RAD_ASSETS.streetTower}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
            />
          ) : (
            <img
              src={RAD_ASSETS.streetTower}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
            />
          )}

          {/* Electric blue + burnt orange atmospheric wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,13,17,0.45) 0%, rgba(30,144,255,0.14) 45%, rgba(232,106,44,0.22) 78%, rgba(11,13,17,0.96) 100%)",
            }}
          />

          {/* Vertical elevator shutter animation */}
          {ascending && (
            <div className="fixed sm:absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0B0D11]/92 backdrop-blur-md">
              <div className="text-[11px] font-mono tracking-[0.3em] uppercase text-[#C5CDD8] mb-2">
                {isAr ? "جاري الصعود إلى السطح" : "ASCENDING TO ROOFTOP"}
              </div>
              <div
                className="text-7xl font-mono font-bold tracking-widest transition-all"
                style={{
                  color: floorIdx === ELEVATOR_FLOORS.length - 1 ? orangeAccent : blueAccent,
                  textShadow: `0 0 28px ${floorIdx === ELEVATOR_FLOORS.length - 1 ? orangeAccent : blueAccent}`,
                }}
              >
                {ELEVATOR_FLOORS[floorIdx]}
              </div>
              <div className="mt-5 w-48 h-1 bg-[#C5CDD8]/20 overflow-hidden rounded-full">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${((floorIdx + 1) / ELEVATOR_FLOORS.length) * 100}%`,
                    background: `linear-gradient(90deg, ${blueAccent}, ${orangeAccent})`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Video Play/Pause button */}
          {heroVideoUrl && (
            <button
              type="button"
              onClick={toggleVideoPlayback}
              aria-label={videoPlaying ? (isAr ? "إيقاف الفيديو" : "Pause video") : (isAr ? "تشغيل الفيديو" : "Play video")}
              className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0B0D11]/75 backdrop-blur-md border border-[#C5CDD8]/25 text-[11px] font-mono text-[#F5F3EE] hover:border-[#1E90FF] transition-colors cursor-pointer"
            >
              {videoPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{videoPlaying ? (isAr ? "إيقاف" : "PAUSE") : (isAr ? "تشغيل" : "PLAY")}</span>
            </button>
          )}

          {/* Entrance card */}
          <div className="relative z-20 w-full max-w-md mx-4 mb-8 sm:mb-0 p-6 sm:p-8 bg-[#0B0D11]/70 backdrop-blur-xl border border-[#C5CDD8]/25 shadow-[0_24px_80px_rgba(0,0,0,0.7)]">
            <div className="h-[2px] w-full mb-5" style={{ background: `linear-gradient(90deg, ${blueAccent}, ${orangeAccent})` }} />

            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-[#C5CDD8] mb-3">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#1E90FF]" />
                {isAr ? "أفق المدينة" : "URBAN ROOFTOP"}
              </span>
              <span style={{ color: orangeAccent }}>PH · LVL 38</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3EE] leading-tight">
              {displayName}
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#38BDF8] mt-1.5">
              {isAr ? titleAr : titleEn}
            </p>
            <p className="text-xs text-[#F5F3EE]/80 mt-3 mb-6">
              {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
            </p>

            <button
              type="button"
              onClick={handleGoToRooftop}
              className="group relative flex items-center justify-center gap-2.5 w-full px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#0B0D11] transition-all duration-300 hover:brightness-110 active:scale-[0.98] cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${blueAccent} 0%, #60A5FA 45%, ${orangeAccent} 100%)`,
                boxShadow: "0 0 28px rgba(30,144,255,0.35), 0 0 20px rgba(232,106,44,0.2)",
              }}
            >
              <ArrowUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
              <span>{isAr ? "اصعد إلى السطح" : "Go to the Rooftop"}</span>
            </button>
          </div>
        </section>
      ) : showIntroFilm && heroVideoUrl ? (
        <section className="relative w-full min-h-[700px] flex flex-col items-center justify-end overflow-hidden bg-[#0B0D11]">
          <video
            key="rad-intro-film"
            src={heroVideoUrl}
            poster={RAD_ASSETS.streetTower}
            autoPlay
            playsInline
            muted={introFilmMuted}
            onEnded={() => {
              setShowIntroFilm(false);
              setOnRooftop(true);
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D11]/85 via-transparent to-[#0B0D11]/25" />
          <div className="relative z-20 w-full flex items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => setIntroFilmMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#0B0D11]/80 border border-[#C5CDD8]/35 text-xs font-mono text-[#F5F3EE] backdrop-blur-md cursor-pointer"
            >
              {introFilmMuted ? <VolumeX className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Volume2 className="w-3.5 h-3.5 text-[#38BDF8]" />}
              <span>{introFilmMuted ? (isAr ? "تشغيل الصوت" : "UNMUTE") : (isAr ? "كتم" : "MUTE")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowIntroFilm(false);
                setOnRooftop(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-mono font-bold text-[#0B0D11] cursor-pointer"
              style={{ background: `linear-gradient(135deg, ${blueAccent}, ${orangeAccent})` }}
            >
              <Square className="w-3 h-3 fill-current" />
              <span>{isAr ? "دخول السطح" : "SKIP INTRO"}</span>
            </button>
          </div>
        </section>
      ) : (
        <main className="relative z-10">
          {/* SECTION 4: HERO — MODERN URBAN CAMPAIGN */}
          <section className="relative overflow-hidden border-b border-[#C5CDD8]/15">
            <div className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"}`}>
              <div className={`relative ${isTablet ? "col-span-7 min-h-[540px]" : "min-h-[450px]"}`}>
                <img
                  src={customPhotoUrl || RAD_ASSETS.portraitHero}
                  alt={displayName}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(11,13,17,0.12) 0%, rgba(11,13,17,0.35) 60%, rgba(11,13,17,0.96) 100%)",
                  }}
                />
                <div className="absolute top-4 left-4 px-2.5 py-1 bg-[#0B0D11]/80 border border-[#1E90FF]/60 font-mono text-[10px] tracking-[0.2em] text-[#38BDF8]">
                  PH · AFTER DARK
                </div>
                <div className="absolute bottom-6 left-5 right-5">
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] mb-1" style={{ color: orangeAccent }}>
                    {isAr ? "أمسية السطح • إصدار حضري" : "SKYLINE EDITION • BIRTHDAY"}
                  </p>
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F3EE] leading-[1.06]">
                    {displayName}
                  </h2>
                </div>
              </div>

              <div className={`${isTablet ? "col-span-5" : ""} flex flex-col justify-between p-6 sm:p-8 bg-[#0E121A] border-t ${isTablet ? "border-t-0 border-l" : ""} border-[#C5CDD8]/15`}>
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C5CDD8]">
                      {isAr ? "محطة العمر" : "MILESTONE"}
                    </span>
                    <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase border border-[#E86A2C]/50 text-[#FF9966]">
                      {displayDressCode}
                    </span>
                  </div>

                  <div
                    className="text-6xl sm:text-7xl font-mono font-bold leading-none mb-4"
                    style={{
                      background: `linear-gradient(135deg, ${blueAccent}, ${orangeAccent})`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {displayAge}
                  </div>

                  <p className="text-sm leading-relaxed text-[#F5F3EE]/85 ps-3.5 border-s-2" style={{ borderColor: blueAccent }}>
                    {displayMessage}
                  </p>
                </div>

                {/* SECTION 3: DYNAMIC EDITABLE VARIABLES */}
                <div className="grid grid-cols-2 gap-3 pt-5 mt-6 border-t border-[#C5CDD8]/15 text-xs">
                  <div>
                    <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-[#38BDF8] mb-0.5">
                      {isAr ? "التاريخ" : "Date"}
                    </span>
                    <span className="font-medium text-[#F5F3EE]">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-[#FF9966] mb-0.5">
                      {isAr ? "الوقت" : "Time"}
                    </span>
                    <span className="font-medium text-[#F5F3EE]">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-[#C5CDD8] mb-0.5">
                      {isAr ? "المكان" : "Venue"}
                    </span>
                    <span className="font-medium text-[#F5F3EE]">
                      {isAr ? displayVenueAr : displayVenueEn}
                      {displayCity ? ` · ${displayCity}` : ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: STORY — FROM THE STREET TO THE ROOFTOP */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5CDD8]/15 bg-[#0B0D11]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#38BDF8]">
                  {isAr ? "مسار الصعود" : "VERTICAL JOURNEY"}
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#F5F3EE] mt-0.5">
                  {isAr ? "من الشارع إلى السطح" : "Street to Skyline"}
                </h3>
              </div>
              <Layers className="w-5 h-5 text-[#E86A2C]" />
            </div>

            <div className="space-y-8">
              {/* Stop 1: Street */}
              <article className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-4 items-center`}>
                <div className={`${isTablet ? "col-span-6" : ""} relative overflow-hidden border border-[#1E90FF]/35`}>
                  <img
                    src={RAD_ASSETS.streetTower}
                    alt={isAr ? "الطريق المبلل والبرج" : "Street level tower"}
                    className="w-full h-[270px] sm:h-[320px] object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#0B0D11]/85 font-mono text-[10px] text-[#38BDF8]">
                    L00 · STREET
                  </span>
                </div>
                <div className={`${isTablet ? "col-span-6" : ""} space-y-2`}>
                  <h4 className="text-xl font-semibold text-[#F5F3EE]">
                    {isAr ? "بداية الأمسية في قلب المدينة" : "Down at Street Level"}
                  </h4>
                  <p className="text-sm text-[#F5F3EE]/75 leading-relaxed">
                    {isAr
                      ? "بين انعكاسات الأضواء على الشوارع المبللة، ترتفع الواجهة الزجاجية لتقودك إلى عالم مختلف تماماً فوق صخب المدينة."
                      : "Above the rain-slicked reflections and neon glow of downtown, the tower opens straight to a sky-high gathering."}
                  </p>
                </div>
              </article>

              {/* Stop 2: Elevator */}
              <article className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-4 items-center`}>
                <div className={`${isTablet ? "col-span-6 order-1" : "order-2"} space-y-2`}>
                  <h4 className="text-xl font-semibold text-[#F5F3EE]">
                    {isAr ? "المصعد البانورامي" : "The Glass Ascent"}
                  </h4>
                  <p className="text-sm text-[#F5F3EE]/75 leading-relaxed">
                    {isAr
                      ? "رحلة سريعة عبر الجدار الزجاجي تكشف لك أفق المدينة المتلألئ قبل أن تُفتح أبواب السطح."
                      : "A cinematic vertical ride through glass and steel as the skyline expands behind you."}
                  </p>
                </div>
                <div className={`${isTablet ? "col-span-6 order-2" : "order-1"} relative overflow-hidden border border-[#E86A2C]/40`}>
                  <img
                    src={RAD_ASSETS.glassElevator}
                    alt={isAr ? "المصعد الزجاجي" : "Glass elevator"}
                    className="w-full h-[270px] sm:h-[320px] object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#0B0D11]/85 font-mono text-[10px] text-[#FF9966]">
                    L24 · LIFT
                  </span>
                </div>
              </article>

              {/* Stop 3: Rooftop */}
              <article className="grid grid-cols-2 gap-3">
                <div className="relative overflow-hidden border border-[#C5CDD8]/25">
                  <img
                    src={RAD_ASSETS.rooftopWalk}
                    alt={isAr ? "جولة السطح" : "Rooftop deck walk"}
                    className="w-full h-[220px] sm:h-[280px] object-cover object-top"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0B0D11]/80 font-mono text-[9px] text-[#38BDF8]">
                    PH · DECK
                  </span>
                </div>
                <div className="relative overflow-hidden border border-[#C5CDD8]/25">
                  <img
                    src={RAD_ASSETS.marqueeAge}
                    alt={isAr ? "رقم النيون" : "Neon age marquee"}
                    className="w-full h-[220px] sm:h-[280px] object-cover object-top"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0B0D11]/80 font-mono text-[9px] text-[#FF9966]">
                    PH · {displayAge}
                  </span>
                </div>
              </article>
            </div>
          </section>

          {/* SECTION 6: COUNTDOWN — FUTURISTIC LED CITY DISPLAY */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5CDD8]/15 bg-[#0E121A]">
            <div className="max-w-xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.26em] uppercase text-[#38BDF8] mb-2">
                <Radio className="w-3.5 h-3.5" />
                <span>{isAr ? "شاشة المدينة الرقمية" : "LED SKYLINE DISPLAY"}</span>
              </div>
              <h3 className="text-2xl font-bold text-[#F5F3EE] mb-6">
                {isAr ? "العد التنازلي للصعود" : "Countdown to Takeoff"}
              </h3>

              <div className="p-4 sm:p-6 bg-[#07090D] border border-[#1E90FF]/40 shadow-[0_0_40px_rgba(30,144,255,0.12)]">
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { value: timeLeft.days, label: isAr ? "يوم" : "DAYS", color: blueAccent },
                    { value: timeLeft.hours, label: isAr ? "ساعة" : "HRS", color: "#38BDF8" },
                    { value: timeLeft.minutes, label: isAr ? "دقيقة" : "MIN", color: orangeAccent },
                    { value: timeLeft.seconds, label: isAr ? "ثانية" : "SEC", color: "#FF9966" },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="flex flex-col items-center justify-center py-3 sm:py-4 bg-[#0B0D11] border border-[#C5CDD8]/15"
                    >
                      <span
                        className="text-2xl sm:text-4xl font-mono font-bold tabular-nums leading-none"
                        style={{
                          color: unit.color,
                          textShadow: `0 0 18px ${unit.color}88`,
                        }}
                      >
                        {String(unit.value).padStart(2, "0")}
                      </span>
                      <span className="mt-2 text-[9px] font-mono tracking-[0.2em] text-[#C5CDD8]">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div
                  className="h-[2px] w-full mt-4"
                  style={{ background: `linear-gradient(90deg, ${blueAccent}, transparent 50%, ${orangeAccent})` }}
                />
              </div>

              <div className="mt-6 flex justify-center">
                <AddToCalendar
                  title={isAr ? `${displayName} — ${titleAr}` : `${displayName} — ${titleEn}`}
                  description={displayMessage}
                  location={fullVenueQuery}
                  startDateTime={eventDate}
                  primaryColor={blueAccent}
                />
              </div>
            </div>
          </section>

          {/* SECTION 8: EVENT DETAILS — MODERN CITY EVENT CARD */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5CDD8]/15 bg-[#0B0D11]">
            <div className="max-w-xl mx-auto p-6 sm:p-7 bg-[#121620] border border-[#C5CDD8]/20">
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#C5CDD8]/15">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#FF9966]">
                    {isAr ? "بطاقة الفعالية" : "CITY EVENT CARD"}
                  </p>
                  <h3 className="text-2xl font-bold text-[#F5F3EE] mt-0.5">
                    {isAr ? "برنامج السطح" : "Rooftop Program"}
                  </h3>
                </div>
                <span className="px-2.5 py-1 bg-[#0B0D11] border border-[#1E90FF]/40 font-mono text-[10px] text-[#38BDF8]">
                  {displayAge}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs">
                <div className="flex items-start gap-2.5 p-3 bg-[#0B0D11] border border-[#C5CDD8]/15">
                  <Calendar className="w-4 h-4 mt-0.5 text-[#1E90FF] shrink-0" />
                  <div>
                    <span className="block text-[9px] font-mono uppercase text-[#C5CDD8]">{isAr ? "التاريخ" : "Date"}</span>
                    <span className="font-medium text-[#F5F3EE]">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 bg-[#0B0D11] border border-[#C5CDD8]/15">
                  <Clock className="w-4 h-4 mt-0.5 text-[#E86A2C] shrink-0" />
                  <div>
                    <span className="block text-[9px] font-mono uppercase text-[#C5CDD8]">{isAr ? "الوقت" : "Time"}</span>
                    <span className="font-medium text-[#F5F3EE]">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                </div>
              </div>

              <ul className="space-y-3">
                {scheduleItems.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start justify-between gap-3 p-3 bg-[#0B0D11]/70 border-s-2"
                    style={{ borderColor: idx % 2 === 0 ? blueAccent : orangeAccent }}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F5F3EE]">{item.title}</p>
                      <p className="text-xs text-[#F5F3EE]/65 mt-0.5">{item.note}</p>
                    </div>
                    <div className="text-end shrink-0">
                      <span className="block font-mono text-[11px] text-[#38BDF8]">{item.time}</span>
                      <span className="block font-mono text-[9px] text-[#FF9966]">{item.floor}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* SECTION 10: GALLERY — VARIED URBAN COMPOSITIONS */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5CDD8]/15 bg-[#0E121A]/70">
            <div className="text-center mb-8">
              <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#38BDF8]">
                {isAr ? "معرض المدينة" : "URBAN GALLERY"}
              </p>
              <h3 className="text-2xl font-bold text-[#F5F3EE] mt-1">
                {isAr ? "لقطات من السطح" : "After Dark Archive"}
              </h3>
            </div>

            <div className={`grid ${isTablet ? "grid-cols-4" : "grid-cols-2"} gap-3`}>
              {galleryPhotos.map((photo, index) => {
                const spanWide = isTablet && (index === 2 || index === 4);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className={`group relative overflow-hidden border border-[#C5CDD8]/20 bg-[#0B0D11] text-start cursor-pointer ${
                      spanWide ? "col-span-2" : ""
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={isAr ? photo.titleAr : photo.titleEn}
                      className="w-full h-[200px] sm:h-[245px] object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11]/90 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5">
                      <span className="font-mono text-[9px] text-[#38BDF8]">{photo.level}</span>
                      <p className="text-xs font-semibold text-[#F5F3EE] truncate">
                        {isAr ? photo.titleAr : photo.titleEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 9: MAP — ROUTE TO THE VENUE */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5CDD8]/15 bg-[#0B0D11]">
            <div className="max-w-xl mx-auto p-6 bg-[#121620] border border-[#1E90FF]/35">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-[#0B0D11] border border-[#1E90FF]/45 text-[#38BDF8]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#FF9966]">
                    {isAr ? "موقع السطح" : "ROOFTOP DIRECTIONS"}
                  </p>
                  <h3 className="text-lg font-bold text-[#F5F3EE] mt-0.5">
                    {isAr ? displayVenueAr : displayVenueEn}
                  </h3>
                  {displayCity && <p className="text-xs text-[#C5CDD8]">{displayCity}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 mt-5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#0B0D11] hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${blueAccent}, ${orangeAccent})`,
                  }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{isAr ? "الاتجاهات عبر Google Maps" : "Google Maps Route"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("venue", fullVenueQuery)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono border border-[#C5CDD8]/30 text-[#F5F3EE] hover:border-[#1E90FF] cursor-pointer"
                >
                  {copiedKey === "venue" ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "venue" ? (isAr ? "تم النسخ" : "COPIED") : (isAr ? "نسخ العنوان" : "COPY")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 7: RSVP — DIGITAL ROOFTOP ACCESS PASS */}
          <section className="px-5 sm:px-8 py-12 border-b border-[#C5CDD8]/15 bg-gradient-to-b from-[#0B0D11] to-[#0E121A]">
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-6">
                <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#38BDF8]">
                  {isAr ? "بطاقة الدخول الرقمية" : "DIGITAL ACCESS PASS"}
                </p>
                <h3 className="text-2xl font-bold text-[#F5F3EE] mt-1">
                  {isAr ? "احجز مكانك على السطح" : "Confirm Rooftop Access"}
                </h3>
              </div>

              <div className="relative p-6 bg-[#121620] border border-[#C5CDD8]/25 shadow-2xl">
                <div className="h-[3px] w-full absolute top-0 left-0 right-0" style={{ background: `linear-gradient(90deg, ${blueAccent}, ${orangeAccent})` }} />

                {rsvpSubmitted ? (
                  <div className="text-center py-4 space-y-4">
                    <CheckCircle2 className="w-10 h-10 mx-auto text-[#38BDF8]" />
                    <h4 className="text-xl font-bold text-[#F5F3EE]">
                      {isAr ? "تم تفعيل بطاقة السطح بنجاح" : "Rooftop Pass Activated"}
                    </h4>
                    <p className="text-xs text-[#C5CDD8]">
                      {isAr
                        ? `${guestName || "ضيفنا"} • ${attending === "yes" ? `عدد الضيوف: ${guestCount}` : "نأسف لعدم الحضور"}`
                        : `${guestName || "Guest"} • ${attending === "yes" ? `Party of ${guestCount}` : "Unable to attend"}`}
                    </p>
                    <div className="inline-flex flex-col items-center gap-2 p-4 bg-[#0B0D11] border border-dashed border-[#1E90FF]/50">
                      <QrCode className="w-16 h-16 text-[#F5F3EE]" />
                      <span className="font-mono text-xs tracking-[0.22em] text-[#FF9966]">
                        {passCode}
                      </span>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => setRsvpSubmitted(false)}
                        className="text-xs font-mono underline underline-offset-4 text-[#38BDF8] hover:text-[#F5F3EE] cursor-pointer"
                      >
                        {isAr ? "تعديل البيانات" : "Edit Response"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4 pt-2">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#C5CDD8] mb-1.5">
                        {isAr ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={isAr ? "أدخل اسمك" : "Enter your name"}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D11] border border-[#C5CDD8]/25 text-[#F5F3EE] placeholder:text-[#C5CDD8]/40 focus:outline-none focus:border-[#1E90FF]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setAttending("yes")}
                        className={`py-2.5 text-xs font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                          attending === "yes"
                            ? "bg-[#1E90FF] text-[#0B0D11] border-[#1E90FF]"
                            : "bg-[#0B0D11] text-[#C5CDD8] border-[#C5CDD8]/25"
                        }`}
                      >
                        {isAr ? "سأحضر" : "Going"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttending("no")}
                        className={`py-2.5 text-xs font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                          attending === "no"
                            ? "bg-[#E86A2C] text-[#0B0D11] border-[#E86A2C]"
                            : "bg-[#0B0D11] text-[#C5CDD8] border-[#C5CDD8]/25"
                        }`}
                      >
                        {isAr ? "أعتذر" : "Can't Make It"}
                      </button>
                    </div>

                    {attending === "yes" && (
                      <div>
                        <label className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#C5CDD8] mb-1.5">
                          <Users className="w-3.5 h-3.5" />
                          <span>{isAr ? "عدد الضيوف" : "Guests"}</span>
                        </label>
                        <select
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D11] border border-[#C5CDD8]/25 text-[#F5F3EE] focus:outline-none focus:border-[#1E90FF]"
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
                      <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[#C5CDD8] mb-1.5">
                        {isAr ? "رسالة (اختياري)" : "Message (Optional)"}
                      </label>
                      <textarea
                        rows={2}
                        value={guestNote}
                        onChange={(e) => setGuestNote(e.target.value)}
                        placeholder={isAr ? "اترك تهنئتك..." : "Leave a birthday note..."}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D11] border border-[#C5CDD8]/25 text-[#F5F3EE] placeholder:text-[#C5CDD8]/40 focus:outline-none focus:border-[#1E90FF] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#0B0D11] hover:brightness-110 active:scale-[0.99] cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, ${blueAccent} 0%, #60A5FA 45%, ${orangeAccent} 100%)`,
                      }}
                    >
                      {isAr ? "تأكيد وإصدار بطاقة السطح" : "Issue Rooftop Pass"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 11: FINAL SECTION — SKYLINE & BLUE-ORANGE FADE */}
          <section className="relative min-h-[380px] flex items-end justify-center overflow-hidden">
            <img
              src={RAD_ASSETS.partyFinale}
              alt={isAr ? "أجواء الختام على السطح" : "Rooftop skyline finale"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(11,13,17,0.35) 0%, rgba(30,144,255,0.28) 48%, rgba(232,106,44,0.32) 78%, rgba(11,13,17,0.96) 100%)",
              }}
            />
            <div className="relative z-10 text-center px-6 py-12 max-w-md">
              <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#F5F3EE]/85 mb-2">
                {isAr ? hostsAr : hostsEn}
              </p>
              <h3 className="text-3xl font-bold text-[#F5F3EE] mb-2">{displayName}</h3>
              <p className="text-xs text-[#F5F3EE]/85 mb-6">
                {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#0B0D11] cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${blueAccent}, ${orangeAccent})`,
                  }}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة" : "Share"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplayElevator}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono border border-[#F5F3EE]/35 bg-[#0B0D11]/65 text-[#F5F3EE] hover:border-[#38BDF8] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "إعادة المصعد" : "Replay"}</span>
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
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B0D11]/92 backdrop-blur-md p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-[#121620] border border-[#1E90FF]/45 overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-10 p-1.5 rounded bg-[#0B0D11]/85 border border-[#C5CDD8]/30 text-[#F5F3EE] hover:border-[#E86A2C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="w-full max-h-[68vh] object-cover"
              />
              <div className="p-4 text-center" dir={dir}>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#38BDF8]">{lightboxPhoto.level}</p>
                <h4 className="text-base font-bold text-[#F5F3EE]">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </h4>
                <p className="text-xs text-[#C5CDD8] mt-1">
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
