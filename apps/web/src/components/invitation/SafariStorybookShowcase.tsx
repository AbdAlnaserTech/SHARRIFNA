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
  BookOpen,
  Compass,
  Leaf,
  Trees,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface SafariStorybookShowcaseProps {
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

interface StorybookPhoto {
  id: string;
  src: string;
  chapter: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
}

const SSB_ASSETS = {
  bookCover: "/images/templates/safari-storybook/ssb-book-cover.webp",
  popupBook: "/images/templates/safari-storybook/ssb-popup-book.webp",
  safariPath: "/images/templates/safari-storybook/ssb-safari-path.webp",
  safariJeep: "/images/templates/safari-storybook/ssb-safari-jeep.webp",
  meetAnimals: "/images/templates/safari-storybook/ssb-meet-animals.webp",
  birthdayCamp: "/images/templates/safari-storybook/ssb-birthday-camp.webp",
  safariCake: "/images/templates/safari-storybook/ssb-safari-cake.webp",
  campFinale: "/images/templates/safari-storybook/ssb-camp-finale.webp",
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

export function SafariStorybookShowcase({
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
  accentColor = "#6F8668",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_safari_storybook.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: SafariStorybookShowcaseProps) {
  const isAr = locale !== "en";
  const isTablet = viewportMode === "tablet";

  const [bookOpen, setBookOpen] = useState(false);
  const [showIntroFilm, setShowIntroFilm] = useState(false);
  const [introFilmMuted, setIntroFilmMuted] = useState(true);
  const [turningPage, setTurningPage] = useState(false);
  const [closingBook, setClosingBook] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<StorybookPhoto | null>(null);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("SSB-CAMP-204");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(eventDate));

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const sageAccent = accentColor && accentColor.startsWith("#") ? accentColor : "#6F8668";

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
        [293.66, 369.99, 440.0].forEach((freq) => {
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

  const handleOpenBook = () => {
    if (turningPage) return;
    setTurningPage(true);
    window.setTimeout(() => {
      setTurningPage(false);
      if (heroVideoUrl) {
        setShowIntroFilm(true);
      } else {
        setBookOpen(true);
      }
    }, 620);
  };

  const handleCloseBook = () => {
    if (closingBook) return;
    setClosingBook(true);
    window.setTimeout(() => {
      setBookOpen(false);
      setShowIntroFilm(false);
      setClosingBook(false);
      setVideoPlaying(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    }, 620);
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
    setPassCode(`SSB-CAMP-${numeric}`);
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

  const fullVenueQuery = [isAr ? venueAr : venueEn, displayCity].filter(Boolean).join(", ") || "Safari Camp Venue";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullVenueQuery)}`;

  const galleryPhotos: StorybookPhoto[] = [
    {
      id: "cover",
      src: SSB_ASSETS.bookCover,
      chapter: "CH 00",
      titleAr: "غلاف الحكاية",
      titleEn: "Storybook Cover",
      captionAr: "كتاب سفاري فاخر مزين بأوراق الشجر والذهب الدافئ",
      captionEn: "Cloth-bound sage green storybook embossed with botanical paths",
    },
    {
      id: "popup",
      src: SSB_ASSETS.popupBook,
      chapter: "CH 01",
      titleAr: "بداية القصة",
      titleEn: "The Story Begins",
      captionAr: "صفحات مفتوحة تنبض بالأشجار والحيوانات اللطيفة",
      captionEn: "Pop-up pages opening into a sunlit savanna landscape",
    },
    {
      id: "path",
      src: customPhotoUrl || SSB_ASSETS.safariPath,
      chapter: "CH 02",
      titleAr: "مسار السفاري",
      titleEn: "The Safari Path",
      captionAr: "مستكشفنا الصغير يلوّح بين الزرافة والفيل الصديق",
      captionEn: "Our young explorer waving along the gentle garden trail",
    },
    {
      id: "jeep",
      src: SSB_ASSETS.safariJeep,
      chapter: "CH 03",
      titleAr: "سيارة المغامرة",
      titleEn: "Adventure Ride",
      captionAr: "رحلة مرحة في طريق الغابة برفقة الأصدقاء",
      captionEn: "A joyful ride down the sunny path beside smiling animals",
    },
    {
      id: "animals",
      src: SSB_ASSETS.meetAnimals,
      chapter: "CH 04",
      titleAr: "لقاء الحيوانات",
      titleEn: "Meet the Animals",
      captionAr: "الأسد والفيل والزرافة والقرد في انتظار الأصدقاء",
      captionEn: "Friendly lion, elephant, giraffe, and monkey greeting everyone",
    },
    {
      id: "camp",
      src: SSB_ASSETS.birthdayCamp,
      chapter: "CH 05",
      titleAr: "مخيم عيد الميلاد",
      titleEn: "Birthday Camp",
      captionAr: "خيمة دافئة وفوانيس مضيئة وطاولة احتفال وسط الطبيعة",
      captionEn: "Cozy canvas tent with lanterns, balloons, and picnic seating",
    },
    {
      id: "cake",
      src: SSB_ASSETS.safariCake,
      chapter: "CH 06",
      titleAr: "كعكة السفاري",
      titleEn: "Safari Cake",
      captionAr: "كعكة كريمية مزينة بأوراق خضراء وحيوانات لطيفة",
      captionEn: "Cream and sage cake topped with friendly storybook animals",
    },
    {
      id: "finale",
      src: SSB_ASSETS.campFinale,
      chapter: "CH 07",
      titleAr: "الاحتفال الختامي",
      titleEn: "Camp Celebration",
      captionAr: "الأطفال والحيوانات اللطيفة يحتفلون معاً في المخيم",
      captionEn: "Friends and friendly animals celebrating around the birthday cake",
    },
  ];

  const adventureSchedule = isAr
    ? [
        { time: displayTimeAr, title: "الترحيب في مخيم السفاري", note: "استلام قبعات الاستكشاف وبطاقة المغامرة" },
        { time: "بعد 30 دقيقة", title: "البحث عن الحيوانات اللطيفة", note: "لعبة تفاعلية بسيطة ومسار القصص" },
        { time: "بعد ساعة ونصف", title: "كعكة المخيم والأغاني", note: "إطفاء الشموع والصور التذكارية" },
        { time: "قبل الإغلاق", title: "هدايا المستكشفين الصغار", note: "توزيع تذكارات القصة على جميع الضيوف" },
      ]
    : [
        { time: displayTimeEn, title: "Camp Welcome", note: "Explorer hats, trail stickers, and warm greetings" },
        { time: "+30 min", title: "Storybook Trail Hunt", note: "Gentle animal-spotting game and crafts" },
        { time: "+1.5 hrs", title: "Camp Cake & Songs", note: "Candlelight wishes and group keepsake photos" },
        { time: "Closing Page", title: "Explorer Favors", note: "Take-home safari story treats for every guest" },
      ];

  const dir = isAr ? "rtl" : "ltr";

  return (
    <div
      dir={dir}
      style={{
        fontFamily: fontFamilyCss || (isAr ? "'Tajawal', 'Cairo', sans-serif" : "'Lora', Georgia, serif"),
        backgroundColor: "#FAF5EB",
        backgroundImage:
          "radial-gradient(rgba(111,134,104,0.08) 1px, transparent 1px), linear-gradient(180deg, #FAF5EB 0%, #F2E8D6 100%)",
        backgroundSize: "24px 24px, 100% 100%",
        color: "#4D3A2C",
      }}
      className="relative w-full min-h-[680px] overflow-x-hidden select-none rounded-[26px] border-2 border-[#6F8668]/45 shadow-xl"
    >
      {/* Top storybook binding bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-[#FAF5EB]/92 backdrop-blur-md border-b border-[#D8C9AE]">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4" style={{ color: sageAccent }} />
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#4E6249]">
            {isAr ? "حكاية السفاري" : "SAFARI STORYBOOK"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#EDE3D1] border border-[#C9B796] text-[#4D3A2C] cursor-pointer"
            >
              {isAr ? "EN" : "AR"}
            </button>
          )}
          <button
            type="button"
            onClick={toggleAmbientSound}
            aria-label={isAr ? "تبديل الصوت" : "Toggle sound"}
            className="p-1.5 rounded-full bg-[#EDE3D1] border border-[#C9B796] text-[#4E6249] cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {bookOpen && (
            <button
              type="button"
              onClick={handleCloseBook}
              aria-label={isAr ? "إغلاق الكتاب" : "Close storybook"}
              className="p-1.5 rounded-full bg-[#EDE3D1] border border-[#C9B796] text-[#C67048] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? "مشاركة" : "Share"}
            className="p-1.5 rounded-full bg-[#EDE3D1] border border-[#C9B796] text-[#4D3A2C] cursor-pointer"
          >
            {copiedKey === "share" ? <Check className="w-3.5 h-3.5 text-[#4E6249]" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* SECTION 1 & 2: OPENING STORYBOOK VIDEO + PAGE-TURN BUTTON */}
      {!bookOpen ? (
        <section className="relative w-full min-h-[640px] flex items-end sm:items-center justify-center overflow-hidden bg-[#E6D9C2]">
          {heroVideoUrl ? (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={SSB_ASSETS.bookCover}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src={SSB_ASSETS.bookCover}
              alt={isAr ? titleAr : titleEn}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(77,58,44,0.12) 0%, rgba(77,58,44,0.28) 55%, rgba(250,245,235,0.92) 100%)",
            }}
          />

          {/* Page turn transition sheet */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-30 bg-[#FAF5EB] origin-left transition-transform duration-700 ease-in-out ${
              turningPage ? "scale-x-100 opacity-95" : "scale-x-0 opacity-0"
            }`}
          />

          {heroVideoUrl && (
            <button
              type="button"
              onClick={toggleVideoPlayback}
              aria-label={videoPlaying ? (isAr ? "إيقاف الفيديو" : "Pause video") : (isAr ? "تشغيل الفيديو" : "Play video")}
              className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF5EB]/90 backdrop-blur-md border border-[#C9B796] text-[11px] font-bold text-[#4D3A2C] cursor-pointer"
            >
              {videoPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{videoPlaying ? (isAr ? "إيقاف" : "Pause") : (isAr ? "تشغيل" : "Play")}</span>
            </button>
          )}

          <div className="relative z-20 w-full max-w-md mx-4 mb-8 sm:mb-0 p-6 sm:p-8 text-center bg-[#FAF5EB]/92 backdrop-blur-md rounded-2xl border-2 border-[#6F8668]/50 shadow-[0_20px_50px_rgba(77,58,44,0.2)]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 rounded-full bg-[#D6AC52]/30 border border-[#D6AC52]/60 text-[#6B4E16] text-[11px] font-bold">
              <Leaf className="w-3.5 h-3.5" />
              <span>{isAr ? "مغامرة كتاب القصص" : "SAFARI STORYBOOK ADVENTURE"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#4D3A2C] leading-tight">
              {displayName}
            </h1>
            <p className="text-xs font-bold text-[#6F8668] mt-1 tracking-wide">
              {isAr ? titleAr : titleEn}
            </p>
            <p className="text-xs text-[#6E5644] mt-3 mb-6">
              {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
            </p>

            <button
              type="button"
              onClick={handleOpenBook}
              className="inline-flex items-center justify-center gap-2.5 w-full px-7 py-3.5 rounded-xl text-sm font-bold text-[#FAF5EB] shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${sageAccent} 0%, #4E6249 60%, #C67048 100%)`,
              }}
            >
              <BookOpen className="w-4 h-4" />
              <span>{isAr ? "افتح كتاب القصة" : "Open the Storybook"}</span>
            </button>
          </div>
        </section>
      ) : showIntroFilm && heroVideoUrl ? (
        <section className="relative w-full min-h-[700px] flex flex-col items-center justify-end overflow-hidden bg-[#3B2C20]">
          <video
            key="ssb-intro-film"
            src={heroVideoUrl}
            poster={SSB_ASSETS.bookCover}
            autoPlay
            playsInline
            muted={introFilmMuted}
            onEnded={() => {
              setShowIntroFilm(false);
              setBookOpen(true);
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B2C20]/80 via-transparent to-transparent" />
          <div className="relative z-20 w-full flex items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => setIntroFilmMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF5EB]/92 border border-[#C9B796] text-xs font-bold text-[#4D3A2C] cursor-pointer"
            >
              {introFilmMuted ? <VolumeX className="w-3.5 h-3.5 text-[#6F8668]" /> : <Volume2 className="w-3.5 h-3.5 text-[#6F8668]" />}
              <span>{introFilmMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowIntroFilm(false);
                setBookOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#FAF5EB] shadow cursor-pointer"
              style={{ background: `linear-gradient(135deg, ${sageAccent}, #C67048)` }}
            >
              <Square className="w-3 h-3 fill-current" />
              <span>{isAr ? "اقرأ الحكاية" : "Enter Storybook"}</span>
            </button>
          </div>
        </section>
      ) : (
        <main
          className={`relative z-10 transition-all duration-500 ${
            closingBook ? "opacity-0 scale-95" : "opacity-100 scale-100"
          }`}
        >
          {/* SECTION 4: HERO — PREMIUM STORYBOOK COVER SPREAD */}
          <section className="px-4 sm:px-6 pt-6 pb-10">
            <div className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-5 items-center bg-[#FAF5EB] rounded-2xl p-4 sm:p-6 border-2 border-[#C9B796] shadow-sm`}>
              <div className={`${isTablet ? "col-span-6" : ""} relative overflow-hidden rounded-xl border-2 border-[#6F8668]/40`}>
                <img
                  src={SSB_ASSETS.popupBook}
                  alt={isAr ? "كتاب القصة المفتوح" : "Open safari pop-up storybook"}
                  className="w-full h-[300px] sm:h-[360px] object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#FAF5EB]/92 border border-[#C9B796] text-[10px] font-bold text-[#4E6249]">
                  {isAr ? "صفحة الغلاف" : "EDITION COVER"}
                </span>
              </div>

              <div className={`${isTablet ? "col-span-6" : ""} space-y-4`}>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C67048]/15 border border-[#C67048]/40 text-[#964927] text-xs font-bold">
                  <Trees className="w-3.5 h-3.5" />
                  <span>{isAr ? `الفصل رقم ${displayAge}` : `Turning ${displayAge}`}</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold text-[#4D3A2C] leading-tight">
                  {displayName}
                </h2>
                <p className="text-sm leading-relaxed text-[#5C4636] p-4 rounded-xl bg-[#EDE3D1]/70 border-s-4 border-[#6F8668]">
                  {displayMessage}
                </p>

                {/* SECTION 3: DYNAMIC EDITABLE VARIABLES */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#EDE3D1]/80 border border-[#D8C9AE]">
                    <span className="block text-[10px] font-bold text-[#4E6249]">{isAr ? "التاريخ" : "Date"}</span>
                    <span className="font-bold text-[#4D3A2C]">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#D6AC52]/20 border border-[#D6AC52]/50">
                    <span className="block text-[10px] font-bold text-[#7A5915]">{isAr ? "الوقت" : "Time"}</span>
                    <span className="font-bold text-[#4D3A2C]">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                  <div className="col-span-2 p-3 rounded-xl bg-[#C67048]/12 border border-[#C67048]/35">
                    <span className="block text-[10px] font-bold text-[#964927]">{isAr ? "المكان" : "Venue"}</span>
                    <span className="font-bold text-[#4D3A2C]">
                      {isAr ? displayVenueAr : displayVenueEn}
                      {displayCity ? ` · ${displayCity}` : ""}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: FOUR REQUIRED STORY CHAPTERS */}
          <section className="px-4 sm:px-6 pb-12 space-y-6">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6F8668]">
                <Leaf className="w-4 h-4" />
                {isAr ? "فصول الحكاية" : "STORY CHAPTERS"}
              </span>
              <h3 className="text-2xl font-bold text-[#4D3A2C] mt-1">
                {isAr ? "مغامرتنا في عالم السفاري" : "Our Magical Safari Adventure"}
              </h3>
            </div>

            <div className={`grid ${isTablet ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
              {[
                {
                  img: SSB_ASSETS.bookCover,
                  chapter: "I",
                  titleAr: "تبدأ الحكاية",
                  titleEn: "The Story Begins",
                  textAr: "يُفتح كتاب القصص الأخضر لتبدأ رحلة جميلة مليئة بالضحك والمفاجآت اللطيفة.",
                  textEn: "Turn the first embossed page to enter a sunlit world of gentle wonder.",
                  tint: "#EDE3D1",
                },
                {
                  img: customPhotoUrl || SSB_ASSETS.safariPath,
                  chapter: "II",
                  titleAr: "مسار السفاري",
                  titleEn: "The Safari Path",
                  textAr: `يمضي ${displayName} في الممر الترابي الدافئ وسط أوراق الغابة وأشعة الشمس.`,
                  textEn: `${displayName} leads the cheerful trail through soft leaves and warm light.`,
                  tint: "#E3ECE0",
                },
                {
                  img: SSB_ASSETS.meetAnimals,
                  chapter: "III",
                  titleAr: "لقاء الحيوانات",
                  titleEn: "Meet the Animals",
                  textAr: "يستقبلنا الأسد المبتسم والفيل والزرافة والقرد في أجواء مليئة بالمحبة.",
                  textEn: "Smiling original lion, elephant, giraffe, and monkey friends wave hello.",
                  tint: "#F4E8CA",
                },
                {
                  img: SSB_ASSETS.birthdayCamp,
                  chapter: "IV",
                  titleAr: "مخيم عيد الميلاد",
                  titleEn: "Birthday Camp",
                  textAr: "نصل إلى خيمة الاحتفال المضيئة بالفوانيس حول الكعكة والبالونات الدافئة.",
                  textEn: "Gather inside the lantern-lit tent for cake, games, and birthday cheer.",
                  tint: "#F3E1D6",
                },
              ].map((ch) => (
                <article
                  key={ch.chapter}
                  className="overflow-hidden rounded-2xl border-2 border-[#D8C9AE] bg-[#FAF5EB] shadow-sm"
                >
                  <div className="relative h-[225px]">
                    <img
                      src={ch.img}
                      alt={isAr ? ch.titleAr : ch.titleEn}
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-full bg-[#FAF5EB]/95 border border-[#C67048]/60 text-xs font-bold text-[#964927]">
                      {ch.chapter}
                    </span>
                  </div>
                  <div className="p-4" style={{ backgroundColor: ch.tint }}>
                    <h4 className="text-lg font-bold text-[#4D3A2C]">
                      {isAr ? ch.titleAr : ch.titleEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-[#5C4636] mt-1">
                      {isAr ? ch.textAr : ch.textEn}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* SECTION 6: COUNTDOWN — SAFARI COMPASS */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-[#FAF5EB] border-2 border-[#D6AC52]/70 text-center shadow-sm">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#964927] mb-1">
                <Compass className="w-4 h-4" />
                <span>{isAr ? "بوصلة المغامرة" : "SAFARI COMPASS"}</span>
              </div>
              <h3 className="text-2xl font-bold text-[#4D3A2C] mb-5">
                {isAr ? "كم تبقّى لبداية الرحلة؟" : "Time Until Camp Opens"}
              </h3>

              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  { value: timeLeft.days, label: isAr ? "يوم" : "DAYS" },
                  { value: timeLeft.hours, label: isAr ? "ساعة" : "HRS" },
                  { value: timeLeft.minutes, label: isAr ? "دقيقة" : "MIN" },
                  { value: timeLeft.seconds, label: isAr ? "ثانية" : "SEC" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex flex-col items-center justify-center rounded-full aspect-square bg-[#EDE3D1] border-2 border-[#6F8668]/55 shadow-inner"
                  >
                    <span className="text-xl sm:text-3xl font-bold tabular-nums text-[#4D3A2C] leading-none">
                      {String(unit.value).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[9px] font-bold text-[#4E6249]">{unit.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex justify-center">
                <AddToCalendar
                  title={isAr ? `${displayName} — ${titleAr}` : `${displayName} — ${titleEn}`}
                  description={displayMessage}
                  location={fullVenueQuery}
                  startDateTime={eventDate}
                  primaryColor={sageAccent}
                />
              </div>
            </div>
          </section>

          {/* SECTION 8: EVENT DETAILS — STORYBOOK PAGE */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-[#FAF5EB] border-2 border-[#C9B796] shadow-sm">
              <h3 className="text-2xl font-bold text-[#4D3A2C] text-center mb-5 pb-3 border-b border-dashed border-[#C9B796]">
                {isAr ? "صفحة تفاصيل المخيم" : "Storybook Event Page"}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#E3ECE0]">
                  <Calendar className="w-4 h-4 text-[#4E6249] shrink-0" />
                  <div>
                    <span className="block text-[10px] font-bold text-[#4E6249]">{isAr ? "التاريخ" : "Date"}</span>
                    <span className="font-bold text-[#4D3A2C]">{isAr ? displayDateAr : displayDateEn}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F4E8CA]">
                  <Clock className="w-4 h-4 text-[#7A5915] shrink-0" />
                  <div>
                    <span className="block text-[10px] font-bold text-[#7A5915]">{isAr ? "الوقت" : "Time"}</span>
                    <span className="font-bold text-[#4D3A2C]">{isAr ? displayTimeAr : displayTimeEn}</span>
                  </div>
                </div>
              </div>

              <ul className="space-y-2.5">
                {adventureSchedule.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#EDE3D1]/65 border border-[#D8C9AE]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#4D3A2C]">{item.title}</p>
                      <p className="text-xs text-[#6E5644] mt-0.5">{item.note}</p>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold text-[#964927]">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* SECTION 10: GALLERY — PAGE-TURN & CHAPTER CARDS */}
          <section className="px-4 sm:px-6 pb-12">
            <h3 className="text-2xl font-bold text-[#4D3A2C] text-center mb-6">
              {isAr ? "صفحات من المغامرة" : "Illustrated Gallery"}
            </h3>

            <div className={`grid ${isTablet ? "grid-cols-4" : "grid-cols-2"} gap-3`}>
              {galleryPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group relative overflow-hidden rounded-xl border-2 border-[#D8C9AE] bg-[#FAF5EB] shadow-sm cursor-pointer text-start"
                >
                  <img
                    src={photo.src}
                    alt={isAr ? photo.titleAr : photo.titleEn}
                    className="w-full h-[185px] sm:h-[220px] object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#4D3A2C]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <span className="text-[9px] font-bold text-[#F3D58D]">{photo.chapter}</span>
                    <p className="text-xs font-bold text-[#FAF5EB] truncate">
                      {isAr ? photo.titleAr : photo.titleEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* SECTION 9: MAP — ILLUSTRATED ROUTE TO SAFARI CAMP */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-[#E3ECE0] border-2 border-[#6F8668]/45">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#FAF5EB] text-[#4E6249] border border-[#6F8668]/30">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#4E6249]">
                    {isAr ? "خريطة الوصول إلى المخيم" : "ROUTE TO SAFARI CAMP"}
                  </p>
                  <h3 className="text-lg font-bold text-[#4D3A2C]">
                    {isAr ? displayVenueAr : displayVenueEn}
                  </h3>
                  {displayCity && <p className="text-xs text-[#5C4636]">{displayCity}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 mt-4">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-[#FAF5EB]"
                  style={{ background: `linear-gradient(135deg, ${sageAccent}, #4E6249)` }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{isAr ? "فتح في خرائط Google" : "Open in Google Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("venue", fullVenueQuery)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FAF5EB] border border-[#6F8668]/45 text-[#4D3A2C] cursor-pointer"
                >
                  {copiedKey === "venue" ? <Check className="w-3.5 h-3.5 text-[#4E6249]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "venue" ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 7: RSVP — EXPLORER INVITATION CARD */}
          <section className="px-4 sm:px-6 pb-12">
            <div className="max-w-lg mx-auto p-6 sm:p-7 rounded-2xl bg-[#FAF5EB] border-2 border-[#C67048]/55 shadow-md">
              <div className="text-center mb-5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#964927]">
                  <Compass className="w-3.5 h-3.5" />
                  {isAr ? "بطاقة المستكشف الصغير" : "EXPLORER INVITATION CARD"}
                </span>
                <h3 className="text-2xl font-bold text-[#4D3A2C] mt-1">
                  {isAr ? "تأكيد الحضور إلى المخيم" : "Reserve Your Camp Spot"}
                </h3>
              </div>

              {rsvpSubmitted ? (
                <div className="text-center py-4 space-y-4">
                  <CheckCircle2 className="w-10 h-10 mx-auto text-[#6F8668]" />
                  <h4 className="text-xl font-bold text-[#4D3A2C]">
                    {isAr ? "أهلاً بك في فريق الاستكشاف!" : "You're On the Trail!"}
                  </h4>
                  <p className="text-xs text-[#6E5644]">
                    {isAr
                      ? `${guestName || "صديقنا"} · ${attending === "yes" ? `عدد الحضور: ${guestCount}` : "نعتذر عن الحضور"}`
                      : `${guestName || "Explorer"} · ${attending === "yes" ? `Party of ${guestCount}` : "Unable to join"}`}
                  </p>
                  <div className="inline-flex flex-col items-center gap-2 p-4 rounded-xl bg-[#EDE3D1] border-2 border-dashed border-[#6F8668]/50">
                    <QrCode className="w-16 h-16 text-[#4D3A2C]" />
                    <span className="text-xs font-mono font-bold text-[#4E6249]">{passCode}</span>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setRsvpSubmitted(false)}
                      className="text-xs font-bold underline underline-offset-4 text-[#C67048] cursor-pointer"
                    >
                      {isAr ? "تعديل البيانات" : "Edit Card"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4D3A2C] mb-1">
                      {isAr ? "اسم الضيف" : "Guest Name"}
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "أدخل اسمك" : "Enter your name"}
                      className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#EDE3D1]/60 border border-[#C9B796] text-[#4D3A2C] focus:outline-none focus:border-[#6F8668]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`py-2.5 text-xs font-bold rounded-xl border-2 cursor-pointer ${
                        attending === "yes"
                          ? "bg-[#6F8668] text-[#FAF5EB] border-[#6F8668]"
                          : "bg-[#FAF5EB] text-[#4D3A2C] border-[#C9B796]"
                      }`}
                    >
                      {isAr ? "سنحضر" : "Joining Camp"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`py-2.5 text-xs font-bold rounded-xl border-2 cursor-pointer ${
                        attending === "no"
                          ? "bg-[#C67048] text-[#FAF5EB] border-[#C67048]"
                          : "bg-[#FAF5EB] text-[#4D3A2C] border-[#C9B796]"
                      }`}
                    >
                      {isAr ? "نعتذر" : "Can't Attend"}
                    </button>
                  </div>

                  {attending === "yes" && (
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-bold text-[#4D3A2C] mb-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{isAr ? "عدد الحضور" : "Guests"}</span>
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#EDE3D1]/60 border border-[#C9B796] text-[#4D3A2C]"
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
                    <label className="block text-xs font-bold text-[#4D3A2C] mb-1">
                      {isAr ? "رسالة لطيفة (اختياري)" : "Note (Optional)"}
                    </label>
                    <textarea
                      rows={2}
                      value={guestNote}
                      onChange={(e) => setGuestNote(e.target.value)}
                      placeholder={isAr ? "اكتب تهنئتك..." : "Write a birthday wish..."}
                      className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#EDE3D1]/60 border border-[#C9B796] text-[#4D3A2C] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl text-sm font-bold text-[#FAF5EB] shadow-md hover:brightness-105 cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${sageAccent} 0%, #4E6249 60%, #C67048 100%)`,
                    }}
                  >
                    {isAr ? "تأكيد حضور المخيم" : "Confirm Explorer Card"}
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* SECTION 11: FINAL SECTION — CAMP CELEBRATION & BOOK-CLOSING */}
          <section className="relative min-h-[390px] flex items-end justify-center overflow-hidden rounded-b-[24px]">
            <img
              src={SSB_ASSETS.campFinale}
              alt={isAr ? "احتفال مخيم السفاري" : "Safari camp finale"}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(77,58,44,0.12) 0%, rgba(77,58,44,0.38) 55%, rgba(77,58,44,0.92) 100%)",
              }}
            />
            <div className="relative z-10 text-center px-6 py-10 max-w-md text-[#FAF5EB]">
              <p className="text-xs font-semibold text-[#F3D58D] mb-1">
                {isAr ? hostsAr : hostsEn}
              </p>
              <h3 className="text-3xl font-bold mb-2">{displayName}</h3>
              <p className="text-xs text-[#FAF5EB]/90 mb-5">
                {isAr ? `${displayDateAr} · ${displayVenueAr}` : `${displayDateEn} · ${displayVenueEn}`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D6AC52] text-[#4D3A2C] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة الدعوة" : "Share Invite"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseBook}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FAF5EB]/20 backdrop-blur-sm border border-[#FAF5EB]/50 text-[#FAF5EB] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isAr ? "أغلق الكتاب" : "Close the Book"}</span>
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
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#4D3A2C]/80 backdrop-blur-md p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-[#FAF5EB] rounded-2xl border-2 border-[#C9B796] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-[#FAF5EB]/95 border border-[#C9B796] text-[#4D3A2C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="w-full max-h-[68vh] object-cover"
              />
              <div className="p-4 text-center" dir={dir}>
                <p className="text-[10px] font-bold text-[#964927]">{lightboxPhoto.chapter}</p>
                <h4 className="text-base font-bold text-[#4D3A2C]">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </h4>
                <p className="text-xs text-[#6E5644] mt-1">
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
