"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Navigation,
  Share2,
  Copy,
  Check,
  QrCode,
  CheckCircle2,
  Users,
  X,
  Sparkles,
  Ticket,
  Film,
  Crop,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface WinterOperaGalaShowcaseProps {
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
  videoClips?: string[];
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

type EventKind = "GALA" | "WEDDING" | "BIRTHDAY" | "ANNIVERSARY" | "GRADUATION";
type CropFocus = "center" | "top" | "bottom";

interface PersonalizationState {
  eventType: EventKind;
  guestOfHonor: string;
  brideName: string;
  groomName: string;
  age: string;
  hosts: string;
  date: string;
  time: string;
  timezone: string;
  venue: string;
  mapUrl: string;
  welcomeMessage: string;
  congratsMessage: string;
  closingMessage: string;
  coverImage: string | null;
  coverCrop: CropFocus;
  storyImage: string | null;
  storyCrop: CropFocus;
  galleryImages: Array<{ id: string; src: string; caption: string; crop: CropFocus }>;
}

const STORAGE_KEY = "invailix:winter-opera-gala:v1";

const WOG_ASSETS = {
  palaceSnow: "/images/templates/winter-opera-gala/wog-palace-snow.webp",
  palaceStairs: "/images/templates/winter-opera-gala/wog-palace-stairs.webp",
  crimsonCurtains: "/images/templates/winter-opera-gala/wog-crimson-curtains.webp",
  grandStaircase: "/images/templates/winter-opera-gala/wog-grand-staircase.webp",
  crystalBallroom: "/images/templates/winter-opera-gala/wog-crystal-ballroom.webp",
  operaBallerina: "/images/templates/winter-opera-gala/wog-opera-ballerina.webp",
  grandBanquet: "/images/templates/winter-opera-gala/wog-grand-banquet.webp",
  defaultVideo01: "/videos/themes/reel_winter_opera_gala_01.mp4",
} as const;

const SNOWFLAKES = [
  { left: "6%", delay: "0s", duration: "11s", size: 3 },
  { left: "14%", delay: "2.2s", duration: "14s", size: 2.5 },
  { left: "24%", delay: "1.1s", duration: "12s", size: 3.5 },
  { left: "34%", delay: "3.4s", duration: "15s", size: 2 },
  { left: "44%", delay: "0.7s", duration: "13s", size: 3 },
  { left: "54%", delay: "4.1s", duration: "12.5s", size: 2.5 },
  { left: "64%", delay: "1.8s", duration: "14.5s", size: 3.5 },
  { left: "73%", delay: "2.9s", duration: "11.5s", size: 2.5 },
  { left: "82%", delay: "0.4s", duration: "13.5s", size: 3 },
  { left: "92%", delay: "3.7s", duration: "12s", size: 2 },
];

const DEFAULT_TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Africa/Cairo",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "UTC",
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

function cropObjectPosition(crop: CropFocus): string {
  if (crop === "top") return "object-top";
  if (crop === "bottom") return "object-bottom";
  return "object-center";
}

function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function GoldCorner({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={`pointer-events-none absolute w-6 h-6 ${className}`}
      fill="none"
    >
      <path d="M2 30V2H30" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 30V7H30" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.65" />
      <circle cx="7" cy="7" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function WinterOperaGalaShowcase({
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
  cityAr = "",
  cityEn = "",
  eventDate,
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  accentColor = "#C9A45C",
  customPhotoUrl = null,
  heroVideoUrl = WOG_ASSETS.defaultVideo01,
  videoClips,
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
}: WinterOperaGalaShowcaseProps) {
  const isAr = locale !== "en";
  const scopedStorageKey = `${STORAGE_KEY}:${storageScope}`;
  const isTablet = viewportMode === "tablet";
  const gold = accentColor && accentColor.startsWith("#") ? accentColor : "#C9A45C";

  // Seamless multi-clip video sequence (supports 1 to 3 clips)
  const initialClips = useMemo(() => {
    const provided = (videoClips || []).filter(Boolean);
    if (provided.length > 0) return provided;
    return [heroVideoUrl || WOG_ASSETS.defaultVideo01];
  }, [videoClips, heroVideoUrl]);

  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const activeClips = useMemo(
    () => (customVideoUrl ? [customVideoUrl] : initialClips),
    [customVideoUrl, initialClips]
  );

  const [clipIndex, setClipIndex] = useState(0);
  const [introPlaying, setIntroPlaying] = useState(true);
  const [introMuted, setIntroMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  // Curtains state
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [showIntroFilm, setShowIntroFilm] = useState(false);
  const [curtainsAnimating, setCurtainsAnimating] = useState(false);
  const [finaleClosed, setFinaleClosed] = useState(false);

  // Customizer drawer state
  const [showEditor, setShowEditor] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string; crop: CropFocus } | null>(null);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [ticketCode, setTicketCode] = useState("WOG-BOX-108");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const defaultDatePart = eventDate.split("T")[0] || "2027-12-20";
  const defaultTimePart = eventDate.split("T")[1]?.slice(0, 5) || "20:00";

  const [settings, setSettings] = useState<PersonalizationState>({
    eventType: "GALA",
    guestOfHonor: "",
    brideName: "",
    groomName: "",
    age: "",
    hosts: "",
    date: defaultDatePart,
    time: defaultTimePart,
    timezone: "Asia/Riyadh",
    venue: "",
    mapUrl: "",
    welcomeMessage: "",
    congratsMessage: "",
    closingMessage: "",
    coverImage: null,
    coverCrop: "center",
    storyImage: null,
    storyCrop: "center",
    galleryImages: [],
  });

  // Load persisted personalization from localStorage (scoped per customer event/invitation)
  useEffect(() => {
    setMounted(true);
    if (disableLocalDraftOverwrite) return;
    try {
      const raw = window.localStorage.getItem(scopedStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersonalizationState>;
        setSettings((prev) => ({
          ...prev,
          ...parsed,
          galleryImages: Array.isArray(parsed.galleryImages) ? parsed.galleryImages : [],
        }));
      }
    } catch {
      // Ignore storage access errors
    }
  }, [scopedStorageKey, disableLocalDraftOverwrite]);

  // Save personalization changes to localStorage
  const persistSettings = useCallback((next: PersonalizationState) => {
    setSettings(next);
    if (disableLocalDraftOverwrite) return;
    try {
      window.localStorage.setItem(scopedStorageKey, JSON.stringify(next));
    } catch {
      setUploadError(
        isAr
          ? "تعذر حفظ الصورة محلياً بسبب امتلاء مساحة التخزين."
          : "Could not persist media locally (storage quota exceeded)."
      );
    }
  }, [isAr, scopedStorageKey, disableLocalDraftOverwrite]);

  const effectiveEventIso = useMemo(() => {
    const d = settings.date || defaultDatePart;
    const t = settings.time || defaultTimePart;
    return `${d}T${t}:00`;
  }, [settings.date, settings.time, defaultDatePart, defaultTimePart]);

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(effectiveEventIso));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(effectiveEventIso));
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(effectiveEventIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [effectiveEventIso]);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(customVideoUrl);
      }
    };
  }, [customVideoUrl]);

  const handleVideoEnded = () => {
    if (activeClips.length > 1) {
      setClipIndex((idx) => (idx + 1) % activeClips.length);
    } else if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const togglePlayPause = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => setVideoFailed(true));
      setIntroPlaying(true);
    } else {
      el.pause();
      setIntroPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIntroMuted(el.muted);
  };

  const handleReplayIntro = () => {
    setClipIndex(0);
    setVideoFailed(false);
    setIntroPlaying(true);
    setCurtainsOpen(false);
    setShowIntroFilm(true);
    setFinaleClosed(false);
    window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    }, 120);
  };

  const handleOpenCurtains = () => {
    if (curtainsAnimating) return;
    setCurtainsAnimating(true);
    setFinaleClosed(false);
    window.setTimeout(() => {
      setCurtainsAnimating(false);
      if (!videoFailed) {
        setClipIndex(0);
        setShowIntroFilm(true);
      } else {
        setCurtainsOpen(true);
      }
    }, 780);
  };

  const handleSkipStraightToInvitation = () => {
    setShowIntroFilm(false);
    setCurtainsAnimating(false);
    setCurtainsOpen(true);
  };

  const handleToggleImageUpload = (
    target: "cover" | "story" | "gallery",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(null);
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      setUploadError(
        isAr
          ? "صيغة غير مدعومة. اختر صورة JPG أو PNG أو WebP."
          : "Unsupported image format. Choose JPG, PNG, or WebP."
      );
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setUploadError(
        isAr
          ? "حجم الصورة يتجاوز 4 ميجابايت."
          : "Image size exceeds the 4 MB limit."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      if (target === "cover") {
        persistSettings({ ...settings, coverImage: reader.result });
      } else if (target === "story") {
        persistSettings({ ...settings, storyImage: reader.result });
      } else {
        const nextGallery = [
          ...settings.galleryImages,
          {
            id: `img-${Date.now()}`,
            src: reader.result,
            caption: isAr ? "لقطة مضافة" : "Custom Moment",
            crop: "center" as CropFocus,
          },
        ];
        persistSettings({ ...settings, galleryImages: nextGallery });
      }
    };
    reader.onerror = () => {
      setUploadError(isAr ? "تعذر قراءة الصورة." : "Could not read image.");
    };
    reader.readAsDataURL(file);
  };

  const handleCustomVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith("video/")) {
      setUploadError(isAr ? "يرجى اختيار ملف فيديو صالح (MP4 / WebM)." : "Please select a valid video file (MP4 / WebM).");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setUploadError(isAr ? "حجم الفيديو يتجاوز 30 ميجابايت." : "Video file exceeds the 30 MB preview limit.");
      return;
    }
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    setCustomVideoUrl(objectUrl);
    setClipIndex(0);
    setVideoFailed(false);
    setIntroPlaying(true);
  };

  const handleResetAllMedia = () => {
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(null);
    persistSettings({
      ...settings,
      coverImage: null,
      storyImage: null,
      galleryImages: [],
    });
  };

  const handleCopy = (key: string, value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShare = () => {
    const title = isAr ? titleAr : titleEn;
    const text = isAr
      ? `${displayMainTitle} — ${displayDateLabel} · ${displayVenue}`
      : `${displayMainTitle} — ${displayDateLabel} · ${displayVenue}`;
    if (navigator.share) {
      navigator.share({ title, text, url: window.location.href }).catch(() => handleCopy("share", window.location.href));
    } else {
      handleCopy("share", window.location.href);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = String(100 + Math.floor(Math.random() * 899));
    setTicketCode(`WOG-BOX-${numeric}`);
    setRsvpSubmitted(true);
    if (onRsvpConfirm) onRsvpConfirm();
  };

  // Resolved dynamic values
  const displayMainTitle = useMemo(() => {
    if (settings.eventType === "WEDDING" && (settings.brideName.trim() || settings.groomName.trim())) {
      const a = settings.brideName.trim() || (isAr ? "[اسم العروس]" : "[Bride]");
      const b = settings.groomName.trim() || (isAr ? "[اسم العريس]" : "[Groom]");
      return `${a} & ${b}`;
    }
    if (settings.guestOfHonor.trim()) return settings.guestOfHonor.trim();
    return (isAr ? headlineAr : headlineEn).trim() || (isAr ? titleAr : titleEn);
  }, [settings.eventType, settings.brideName, settings.groomName, settings.guestOfHonor, headlineAr, headlineEn, titleAr, titleEn, isAr]);

  const displayHosts = settings.hosts.trim() || (isAr ? hostsAr : hostsEn);
  const displayWelcome = settings.welcomeMessage.trim() || (isAr ? poemAr : poemEn);
  const displayCongrats =
    settings.congratsMessage.trim() ||
    (isAr
      ? "نتشرّف بدعوتكم لمشاركتنا هذه الليلة الاستثنائية في رحاب القصر الملكي."
      : "We are deeply honored to welcome you for an extraordinary winter evening at the Royal Opera Palace.");
  const displayClosing =
    settings.closingMessage.trim() ||
    (isAr
      ? "حضوركم يضفي على ليلتنا بهاءً لا يُنسى — نلقاكم تحت ثريات الأوبرا."
      : "Your presence brings timeless radiance to our evening beneath the crystal chandeliers.");

  const displayVenue = settings.venue.trim() || (isAr ? venueAr : venueEn);
  const displayCity = isAr ? cityAr : cityEn;
  const fullVenueQuery = [displayVenue, displayCity].filter(Boolean).join(", ") || "Royal Opera Palace";
  const mapsUrl = isValidHttpUrl(settings.mapUrl)
    ? settings.mapUrl.trim()
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullVenueQuery)}`;

  const displayDateLabel = useMemo(() => {
    try {
      const d = new Date(effectiveEventIso);
      if (Number.isNaN(d.getTime())) return isAr ? dateStrAr : dateStrEn;
      return d.toLocaleDateString(isAr ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: settings.timezone || "UTC",
      });
    } catch {
      return isAr ? dateStrAr : dateStrEn;
    }
  }, [effectiveEventIso, isAr, settings.timezone, dateStrAr, dateStrEn]);

  const displayTimeLabel = useMemo(() => {
    if (!settings.time) return isAr ? timeStrAr : timeStrEn;
    const [hhRaw = "20", mm = "00"] = settings.time.split(":");
    const hh = Number(hhRaw);
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    if (isAr) return `${String(h12).padStart(2, "0")}:${mm} ${hh >= 12 ? "مساءً" : "صباحاً"}`;
    return `${String(h12).padStart(2, "0")}:${mm} ${hh >= 12 ? "PM" : "AM"}`;
  }, [settings.time, isAr, timeStrAr, timeStrEn]);

  const resolvedCover = settings.coverImage || WOG_ASSETS.palaceSnow;
  const resolvedStory = settings.storyImage || customPhotoUrl || WOG_ASSETS.grandBanquet;

  const eventTypeLabel: Record<EventKind, { ar: string; en: string }> = {
    GALA: { ar: "حفل ملكي", en: "Royal Gala" },
    WEDDING: { ar: "حفل زفاف", en: "Royal Wedding" },
    BIRTHDAY: { ar: "عيد ميلاد", en: "Birthday Gala" },
    ANNIVERSARY: { ar: "ذكرى سنوية", en: "Anniversary" },
    GRADUATION: { ar: "حفل تخرج", en: "Graduation Honors" },
  };

  const programActs = isAr
    ? [
        { act: "الفصل الأول", title: "الوصول الملكي", note: "استقبال الضيوف بالعربات والفوانيس في الساحة الثلجية", time: displayTimeLabel },
        { act: "الفصل الثاني", title: "افتتاحية الستائر", note: "دخول القاعة الرئيسية تحت ثريات الكريستال والموسيقى الحية", time: "بعد 30 دقيقة" },
        { act: "الفصل الثالث", title: "الاحتفال والعشاء الملكي", note: "مأدبة فاخرة وكلمات تهنئة وتوثيق الذكريات", time: "بعد ساعة" },
        { act: "الفصل الختامي", title: "إسدال الستار", note: "وداع الضيوف تحت تساقط الثلج الهادئ", time: "ختام الأمسية" },
      ]
    : [
        { act: "ACT I", title: "The Grand Arrival", note: "Lantern-lit courtyard reception in the falling snow", time: displayTimeLabel },
        { act: "ACT II", title: "Raising of the Curtains", note: "Entrance beneath crystal chandeliers and chamber music", time: "+30 min" },
        { act: "ACT III", title: "The Royal Banquet", note: "Candlelit dining, congratulations, and keepsake portraits", time: "+1 hr" },
        { act: "FINALE", title: "Curtain Call", note: "Farewell beneath the softly illuminated palace exterior", time: "Closing" },
      ];

  const dir = isAr ? "rtl" : "ltr";

  return (
    <div
      dir={dir}
      style={{
        fontFamily: fontFamilyCss || (isAr ? "'Amiri', 'Tajawal', serif" : "'Cormorant Garamond', Georgia, serif"),
        backgroundColor: "#0A0D16",
        color: "#F6EFE4",
      }}
      className="relative w-full min-h-[680px] overflow-x-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-2xl"
    >
      {/* Inline keyframes for gentle snowfall */}
      <style>{`
        @keyframes wogSnowFall {
          0% { transform: translateY(-10%) translateX(0px); opacity: 0; }
          15% { opacity: 0.85; }
          85% { opacity: 0.65; }
          100% { transform: translateY(110vh) translateX(18px); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .wog-snowflake { animation: none !important; opacity: 0.25 !important; }
        }
      `}</style>

      {/* Top royal opera toolbar */}
      <div className="sticky top-0 z-40 flex items-center justify-between px-4 py-2.5 bg-[#0A0D16]/88 backdrop-blur-md border-b border-[#C9A45C]/25">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rotate-45" style={{ backgroundColor: gold }} />
          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5C989]">
            {isAr ? "إنفايليكس • ليلة الأوبرا" : "INVAILIX • OPERA GALA"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            data-testid="wog-toggle-editor"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold rounded-full border border-[#C9A45C]/45 bg-[#5C0D1B]/50 text-[#F6EFE4] hover:bg-[#5C0D1B]/80 cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>{isAr ? "تخصيص" : "Customize"}</span>
          </button>
          {onToggleLocale && (
            <button
              type="button"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="px-2.5 py-1 text-[10px] font-semibold rounded-full border border-[#C9A45C]/35 text-[#F6EFE4] hover:bg-[#C9A45C]/15 cursor-pointer"
            >
              {isAr ? "EN" : "AR"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayIntro}
            aria-label={isAr ? "إعادة العرض" : "Replay intro"}
            className="p-1.5 rounded-full border border-[#C9A45C]/35 text-[#E5C989] hover:bg-[#C9A45C]/15 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? "مشاركة" : "Share"}
            className="p-1.5 rounded-full border border-[#C9A45C]/35 text-[#E5C989] hover:bg-[#C9A45C]/15 cursor-pointer"
          >
            {copiedKey === "share" ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Live Personalization & Media Drawer (persists in localStorage) */}
      {showEditor && (
        <section className="relative z-30 p-5 bg-[#120A0E] border-b border-[#C9A45C]/35 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#E5C989]">
              {isAr ? "تخصيص الدعوة والوسائط (يُحفظ تلقائياً)" : "Customize Invitation & Media (Auto-saved)"}
            </h4>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="p-1 text-[#E5C989]/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#E5C989]/85">{isAr ? "نوع المناسبة" : "Event Type"}</span>
              <select
                value={settings.eventType}
                onChange={(e) => persistSettings({ ...settings, eventType: e.target.value as EventKind })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              >
                {(Object.keys(eventTypeLabel) as EventKind[]).map((k) => (
                  <option key={k} value={k}>
                    {isAr ? eventTypeLabel[k].ar : eventTypeLabel[k].en}
                  </option>
                ))}
              </select>
            </label>

            {settings.eventType === "WEDDING" ? (
              <>
                <label className="space-y-1">
                  <span className="text-[#E5C989]/85">{isAr ? "اسم العروس" : "Bride Name"}</span>
                  <input
                    type="text"
                    value={settings.brideName}
                    onChange={(e) => persistSettings({ ...settings, brideName: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#E5C989]/85">{isAr ? "اسم العريس" : "Groom Name"}</span>
                  <input
                    type="text"
                    value={settings.groomName}
                    onChange={(e) => persistSettings({ ...settings, groomName: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
                  />
                </label>
              </>
            ) : (
              <label className="space-y-1">
                <span className="text-[#E5C989]/85">{isAr ? "ضيف الشرف" : "Guest of Honor"}</span>
                <input
                  type="text"
                  value={settings.guestOfHonor}
                  onChange={(e) => persistSettings({ ...settings, guestOfHonor: e.target.value })}
                  placeholder={isAr ? "[الاسم]" : "[Name]"}
                  className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
                />
              </label>
            )}

            {settings.eventType === "BIRTHDAY" && (
              <label className="space-y-1">
                <span className="text-[#E5C989]/85">{isAr ? "العمر" : "Age"}</span>
                <input
                  type="text"
                  value={settings.age}
                  onChange={(e) => persistSettings({ ...settings, age: e.target.value })}
                  placeholder={isAr ? "[العمر]" : "[Age]"}
                  className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
                />
              </label>
            )}

            <label className="space-y-1">
              <span className="text-[#E5C989]/85">{isAr ? "أسماء المضيفين" : "Host Names"}</span>
              <input
                type="text"
                value={settings.hosts}
                onChange={(e) => persistSettings({ ...settings, hosts: e.target.value })}
                placeholder={isAr ? hostsAr : hostsEn}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              />
            </label>

            <label className="space-y-1">
              <span className="text-[#E5C989]/85">{isAr ? "التاريخ" : "Date"}</span>
              <input
                type="date"
                value={settings.date}
                onChange={(e) => persistSettings({ ...settings, date: e.target.value })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              />
            </label>

            <label className="space-y-1">
              <span className="text-[#E5C989]/85">{isAr ? "الوقت" : "Time"}</span>
              <input
                type="time"
                value={settings.time}
                onChange={(e) => persistSettings({ ...settings, time: e.target.value })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              />
            </label>

            <label className="space-y-1">
              <span className="text-[#E5C989]/85">{isAr ? "المنطقة الزمنية" : "Timezone"}</span>
              <select
                value={settings.timezone}
                onChange={(e) => persistSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              >
                {DEFAULT_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[#E5C989]/85">{isAr ? "المكان" : "Venue"}</span>
              <input
                type="text"
                value={settings.venue}
                onChange={(e) => persistSettings({ ...settings, venue: e.target.value })}
                placeholder={isAr ? venueAr : venueEn}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#E5C989]/85">{isAr ? "رابط الخريطة (Google Maps URL)" : "Map URL"}</span>
              <input
                type="url"
                value={settings.mapUrl}
                onChange={(e) => persistSettings({ ...settings, mapUrl: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#E5C989]/85">{isAr ? "رسالة الترحيب" : "Welcome Message"}</span>
              <textarea
                rows={2}
                value={settings.welcomeMessage}
                onChange={(e) => persistSettings({ ...settings, welcomeMessage: e.target.value })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg resize-none"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#E5C989]/85">{isAr ? "رسالة التهنئة" : "Congratulations Message"}</span>
              <textarea
                rows={2}
                value={settings.congratsMessage}
                onChange={(e) => persistSettings({ ...settings, congratsMessage: e.target.value })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg resize-none"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#E5C989]/85">{isAr ? "رسالة الختام" : "Closing Message"}</span>
              <textarea
                rows={2}
                value={settings.closingMessage}
                onChange={(e) => persistSettings({ ...settings, closingMessage: e.target.value })}
                className="w-full px-3 py-2 bg-[#0A0D16] border border-[#C9A45C]/35 text-[#F6EFE4] rounded-lg resize-none"
              />
            </label>
          </div>

          {/* Media Upload Controls (Cover, Story, Gallery, Custom Video) */}
          <div className="pt-3 border-t border-[#C9A45C]/25 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C9A45C]/45 bg-[#0A0D16] text-[#E5C989] cursor-pointer hover:bg-[#5C0D1B]/40">
                <Upload className="w-3.5 h-3.5" />
                <span>{isAr ? "استبدال الغلاف" : "Replace Cover"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleToggleImageUpload("cover", e)} />
              </label>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C9A45C]/45 bg-[#0A0D16] text-[#E5C989] cursor-pointer hover:bg-[#5C0D1B]/40">
                <Upload className="w-3.5 h-3.5" />
                <span>{isAr ? "استبدال صورة القصة" : "Replace Story Image"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleToggleImageUpload("story", e)} />
              </label>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C9A45C]/45 bg-[#0A0D16] text-[#E5C989] cursor-pointer hover:bg-[#5C0D1B]/40">
                <Upload className="w-3.5 h-3.5" />
                <span>{isAr ? "إضافة للمعرض" : "Add Gallery Photo"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleToggleImageUpload("gallery", e)} />
              </label>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C9A45C]/45 bg-[#0A0D16] text-[#DCE5F2] cursor-pointer hover:bg-[#5C0D1B]/40">
                <Film className="w-3.5 h-3.5" />
                <span>{isAr ? "رفع فيديو مخصص" : "Custom Video"}</span>
                <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={handleCustomVideoUpload} />
              </label>

              <button
                type="button"
                onClick={handleResetAllMedia}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-400/40 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAr ? "استعادة الوسائط الأصلية" : "Reset Media"}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#DCE5F2]/80">
              <span className="inline-flex items-center gap-1">
                <Crop className="w-3.5 h-3.5 text-[#C9A45C]" />
                {isAr ? "قص الغلاف:" : "Cover crop:"}
              </span>
              {(["top", "center", "bottom"] as CropFocus[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => persistSettings({ ...settings, coverCrop: c })}
                  className={`px-2 py-0.5 rounded border cursor-pointer ${
                    settings.coverCrop === c
                      ? "border-[#C9A45C] bg-[#C9A45C]/25 text-[#E5C989]"
                      : "border-[#C9A45C]/25 text-[#DCE5F2]/70"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {uploadError && (
              <p role="alert" className="text-[11px] text-rose-300">
                {uploadError}
              </p>
            )}
          </div>
        </section>
      )}

      {/* SECTION 1 & 2: CINEMATIC INTRO + INTERACTIVE CRIMSON VELVET CURTAINS */}
      {!curtainsOpen ? (
        <section className="relative w-full min-h-[650px] flex items-center justify-center overflow-hidden bg-[#0A0D16]">
          {/* Multi-clip video sequence with static fallback */}
          {!videoFailed ? (
            <video
              ref={videoRef}
              key={`${activeClips[clipIndex]}-${clipIndex}`}
              src={activeClips[clipIndex]}
              poster={resolvedCover}
              autoPlay
              muted={introMuted}
              playsInline
              onEnded={handleVideoEnded}
              onError={() => setVideoFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover ${cropObjectPosition(settings.coverCrop)}`}
            />
          ) : (
            <img
              src={resolvedCover}
              alt={isAr ? titleAr : titleEn}
              className={`absolute inset-0 w-full h-full object-cover ${cropObjectPosition(settings.coverCrop)}`}
            />
          )}

          {/* Subtle royal night gradient */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 44%, rgba(92,13,27,0.22) 0%, rgba(10,13,22,0.72) 68%, rgba(10,13,22,0.94) 100%)",
            }}
          />

          {/* Gentle snowfall particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
            {SNOWFLAKES.map((flake, i) => (
              <span
                key={i}
                className="wog-snowflake absolute rounded-full bg-[#DCE5F2]"
                style={{
                  left: flake.left,
                  top: "-8px",
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  opacity: 0.75,
                  animation: `wogSnowFall ${flake.duration} linear ${flake.delay} infinite`,
                }}
              />
            ))}
          </div>

          {/* Interactive crimson velvet parting curtains */}
          <div
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1/2 z-20 transition-transform duration-[760ms] motion-reduce:transition-none ease-in-out ${
              curtainsAnimating ? "-translate-x-full" : "translate-x-0"
            }`}
            style={{
              background:
                "repeating-linear-gradient(90deg, #3D0712 0px, #5C0D1B 18px, #2B040B 36px, #4F0A17 54px)",
              boxShadow: "inset -18px 0 36px rgba(0,0,0,0.65)",
              opacity: curtainsAnimating ? 0.96 : 0.32,
              borderRight: `2px solid ${gold}`,
            }}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-y-0 right-0 w-1/2 z-20 transition-transform duration-[760ms] motion-reduce:transition-none ease-in-out ${
              curtainsAnimating ? "translate-x-full" : "translate-x-0"
            }`}
            style={{
              background:
                "repeating-linear-gradient(90deg, #4F0A17 0px, #2B040B 18px, #5C0D1B 36px, #3D0712 54px)",
              boxShadow: "inset 18px 0 36px rgba(0,0,0,0.65)",
              opacity: curtainsAnimating ? 0.96 : 0.32,
              borderLeft: `2px solid ${gold}`,
            }}
          />

          {/* Video playback controls (play, pause, mute, replay, skip) */}
          <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={introPlaying ? (isAr ? "إيقاف" : "Pause") : (isAr ? "تشغيل" : "Play")}
                className="p-2 rounded-full bg-[#0A0D16]/75 backdrop-blur-md border border-[#C9A45C]/40 text-[#F6EFE4] hover:border-[#C9A45C] cursor-pointer"
              >
                {introPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={introMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم الصوت" : "Mute")}
                className="p-2 rounded-full bg-[#0A0D16]/75 backdrop-blur-md border border-[#C9A45C]/40 text-[#F6EFE4] hover:border-[#C9A45C] cursor-pointer"
              >
                {introMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={handleReplayIntro}
                aria-label={isAr ? "إعادة التشغيل" : "Replay"}
                className="p-2 rounded-full bg-[#0A0D16]/75 backdrop-blur-md border border-[#C9A45C]/40 text-[#F6EFE4] hover:border-[#C9A45C] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSkipStraightToInvitation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0A0D16]/75 backdrop-blur-md border border-[#C9A45C]/40 text-[11px] text-[#E5C989] hover:border-[#C9A45C] cursor-pointer"
            >
              <span>{isAr ? "تخطي" : "Skip"}</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Royal Title Reveal Plaque */}
          <div className="relative z-30 max-w-md w-full mx-4 p-7 sm:p-9 text-center bg-[#0A0D16]/70 backdrop-blur-md border border-[#C9A45C]/50 shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
            <GoldCorner className="top-2 left-2 text-[#C9A45C]" />
            <GoldCorner className="top-2 right-2 rotate-90 text-[#C9A45C]" />
            <GoldCorner className="bottom-2 right-2 rotate-180 text-[#C9A45C]" />
            <GoldCorner className="bottom-2 left-2 -rotate-90 text-[#C9A45C]" />

            <p className="text-[10px] tracking-[0.28em] uppercase text-[#E5C989] mb-2">
              {isAr ? eventTypeLabel[settings.eventType].ar : eventTypeLabel[settings.eventType].en}
            </p>
            <h1
              className="text-3xl sm:text-4xl font-semibold text-[#F6EFE4] leading-tight"
              style={{ textShadow: "0 0 24px rgba(201,164,92,0.45)" }}
            >
              {displayMainTitle}
            </h1>
            <p className="text-xs tracking-[0.2em] uppercase text-[#E5C989]/90 mt-2">
              {isAr ? titleAr : titleEn}
            </p>
            {settings.eventType === "BIRTHDAY" && settings.age && (
              <p className="text-xs text-[#DCE5F2] mt-1">{settings.age}</p>
            )}
            <p className="text-xs text-[#F6EFE4]/80 mt-3 mb-6">
              {displayDateLabel} · {displayVenue}
            </p>

            <button
              type="button"
              onClick={handleOpenCurtains}
              className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#0A0D16] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{
                background: `linear-gradient(135deg, #E5C989 0%, ${gold} 55%, #8F6D2E 100%)`,
                boxShadow: "0 0 30px rgba(201,164,92,0.4)",
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAr ? "افتح الدعوة" : "Open the Invitation"}</span>
            </button>
          </div>
        </section>
      ) : showIntroFilm && !videoFailed ? (
        <section className="relative w-full min-h-[700px] flex flex-col items-center justify-end overflow-hidden bg-[#0A0D16]">
          <video
            key={`wog-stage-${activeClips[clipIndex]}-${clipIndex}`}
            src={activeClips[clipIndex]}
            poster={resolvedCover}
            autoPlay
            playsInline
            muted={introMuted}
            onEnded={() => {
              if (clipIndex + 1 < activeClips.length) {
                setClipIndex((i) => i + 1);
              } else {
                setShowIntroFilm(false);
                setCurtainsOpen(true);
              }
            }}
            onError={() => {
              setShowIntroFilm(false);
              setCurtainsOpen(true);
            }}
            className={`absolute inset-0 w-full h-full object-cover ${cropObjectPosition(settings.coverCrop)}`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D16]/85 via-transparent to-[#0A0D16]/25" />
          <div className="relative z-20 w-full flex items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => setIntroMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0A0D16]/80 border border-[#C9A45C]/45 text-xs text-[#F6EFE4] backdrop-blur-md cursor-pointer"
            >
              {introMuted ? <VolumeX className="w-3.5 h-3.5 text-[#E5C989]" /> : <Volume2 className="w-3.5 h-3.5 text-[#E5C989]" />}
              <span>{introMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>
            <button
              type="button"
              onClick={handleSkipStraightToInvitation}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#0A0D16] cursor-pointer"
              style={{ background: `linear-gradient(135deg, #E5C989, ${gold})` }}
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{isAr ? "دخول قاعة الأوبرا" : "Enter Opera Gala"}</span>
            </button>
          </div>
        </section>
      ) : (
        <main className="relative z-10">
          {/* CHAPTER 1: THE GRAND ARRIVAL */}
          <section className="relative min-h-[460px] sm:min-h-[520px] flex items-end overflow-hidden border-b border-[#C9A45C]/30">
            <img
              src={resolvedCover}
              alt={isAr ? "الوصول الملكي" : "The Grand Arrival"}
              className={`absolute inset-0 w-full h-full object-cover ${cropObjectPosition(settings.coverCrop)}`}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {SNOWFLAKES.slice(0, 6).map((flake, i) => (
                <span
                  key={i}
                  className="wog-snowflake absolute rounded-full bg-[#DCE5F2]"
                  style={{
                    left: flake.left,
                    top: "-8px",
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    animation: `wogSnowFall ${flake.duration} linear ${flake.delay} infinite`,
                  }}
                />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10,13,22,0.18) 0%, rgba(10,13,22,0.45) 55%, rgba(10,13,22,0.96) 100%)",
              }}
            />
            <div className="relative z-10 w-full px-6 py-10 max-w-2xl">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#E5C989] mb-2">
                {isAr ? "الفصل الأول • الوصول الملكي" : "CHAPTER I • THE GRAND ARRIVAL"}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-semibold text-[#F6EFE4] leading-tight"
                style={{ textShadow: "0 0 26px rgba(201,164,92,0.35)" }}
              >
                {displayMainTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#DCE5F2] mt-2">
                {displayDateLabel} · {displayTimeLabel} · {displayVenue}
              </p>
            </div>
          </section>

          {/* CHAPTER 2: THE ROYAL INVITATION */}
          <section className="px-5 sm:px-8 py-14 bg-[#12080C] border-b border-[#C9A45C]/30">
            <div className="relative max-w-xl mx-auto p-7 sm:p-10 text-center bg-[#F6EFE4] text-[#2B1218] shadow-2xl border-2 border-[#C9A45C]">
              <GoldCorner className="top-2 left-2 text-[#9B7532]" />
              <GoldCorner className="top-2 right-2 rotate-90 text-[#9B7532]" />
              <GoldCorner className="bottom-2 right-2 rotate-180 text-[#9B7532]" />
              <GoldCorner className="bottom-2 left-2 -rotate-90 text-[#9B7532]" />

              <p className="text-[10px] tracking-[0.28em] uppercase text-[#7A182B] mb-2">
                {isAr ? "الفصل الثاني • الدعوة الملكية" : "CHAPTER II • THE ROYAL INVITATION"}
              </p>
              <p className="text-xs text-[#5A3E36] mb-3">{displayHosts}</p>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#2B1218] mb-4">
                {displayMainTitle}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#43252C]">
                {displayWelcome}
              </p>
              <div className="my-5 flex items-center justify-center gap-3">
                <span className="h-px w-12 bg-[#C9A45C]" />
                <Sparkles className="w-3.5 h-3.5 text-[#9B7532]" />
                <span className="h-px w-12 bg-[#C9A45C]" />
              </div>
              <p className="text-xs text-[#5A3E36]">{displayCongrats}</p>
            </div>
          </section>

          {/* CHAPTER 3: THE CELEBRATION */}
          <section className="px-5 sm:px-8 py-14 bg-[#0A0D16] border-b border-[#C9A45C]/30">
            <div className={`grid ${isTablet ? "grid-cols-12" : "grid-cols-1"} gap-6 items-center max-w-4xl mx-auto`}>
              <div className={`${isTablet ? "col-span-7" : ""} relative overflow-hidden border border-[#C9A45C]/45`}>
                <img
                  src={resolvedStory}
                  alt={isAr ? "قاعة الاحتفال الملكية" : "The Celebration Hall"}
                  className={`w-full h-[360px] sm:h-[440px] object-cover ${cropObjectPosition(settings.storyCrop)}`}
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#0A0D16]/80 border border-[#C9A45C]/40 text-[10px] tracking-[0.2em] text-[#E5C989]">
                  {isAr ? "الفصل الثالث" : "ACT III"}
                </span>
              </div>
              <div className={`${isTablet ? "col-span-5" : ""} space-y-4`}>
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#E5C989]">
                  {isAr ? "الفصل الثالث • الاحتفال" : "CHAPTER III • THE CELEBRATION"}
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-[#F6EFE4]">
                  {isAr ? "قاعة الشموع والثريات" : "Candlelit Opera Banquet"}
                </h3>
                <p className="text-sm leading-relaxed text-[#F6EFE4]/80">
                  {displayCongrats}
                </p>
                <div className="pt-3 border-t border-[#C9A45C]/25 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#E5C989]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{displayDateLabel}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#E5C989]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{displayTimeLabel} ({settings.timezone})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Curated Royal Opera Gallery (All 7 exclusive template photos) */}
            <div className="max-w-4xl mx-auto mt-12">
              <div className="text-center mb-5">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#E5C989]">
                  {isAr ? "معرض القصر الملكي" : "ROYAL PALACE ARCHIVE"}
                </p>
                <h4 className="text-xl font-semibold text-[#F6EFE4] mt-1">
                  {isAr ? "مشاهد من ليلة الأوبرا" : "Scenes From the Opera"}
                </h4>
              </div>
              <div className={`grid ${isTablet ? "grid-cols-4" : "grid-cols-2"} gap-3`}>
                {[
                  { src: WOG_ASSETS.crimsonCurtains, caption: isAr ? "ستائر الأوبرا القرمزية" : "Crimson Opera Curtains", crop: "center" as CropFocus },
                  { src: WOG_ASSETS.palaceStairs, caption: isAr ? "سلم القصر تحت الثلج" : "Snowy Palace Steps", crop: "center" as CropFocus },
                  { src: WOG_ASSETS.grandStaircase, caption: isAr ? "الدرج الملكي الكبير" : "The Grand Staircase", crop: "top" as CropFocus },
                  { src: WOG_ASSETS.crystalBallroom, caption: isAr ? "قاعة الكريستال والثريات" : "Crystal Ballroom", crop: "center" as CropFocus },
                  { src: WOG_ASSETS.operaBallerina, caption: isAr ? "عرض الباليه الملكي" : "Royal Stage Performance", crop: "top" as CropFocus },
                  { src: WOG_ASSETS.grandBanquet, caption: isAr ? "مأدبة الشموع والذهب" : "Candlelit Banquet Hall", crop: "center" as CropFocus },
                  { src: WOG_ASSETS.palaceSnow, caption: isAr ? "وصول العربة الملكية" : "Royal Carriage Arrival", crop: "center" as CropFocus },
                ].map((scene, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightbox(scene)}
                    className={`group relative overflow-hidden border border-[#C9A45C]/35 text-start cursor-pointer ${
                      isTablet && idx === 3 ? "col-span-2" : ""
                    }`}
                  >
                    <img
                      src={scene.src}
                      alt={scene.caption}
                      className={`w-full h-[185px] sm:h-[225px] object-cover transition-transform duration-500 group-hover:scale-105 ${cropObjectPosition(scene.crop)}`}
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A0D16]/85 via-transparent to-transparent" />
                    <span className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-medium text-[#F6EFE4] truncate">
                      {scene.caption}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Custom Gallery Uploaded by User */}
            {settings.galleryImages.length > 0 && (
              <div className="max-w-4xl mx-auto mt-10">
                <h4 className="text-center text-xs tracking-[0.24em] uppercase text-[#E5C989] mb-4">
                  {isAr ? "معرض الصور المخصصة" : "Custom Gallery"}
                </h4>
                <div className={`grid ${isTablet ? "grid-cols-3" : "grid-cols-2"} gap-3`}>
                  {settings.galleryImages.map((item) => (
                    <div key={item.id} className="relative overflow-hidden border border-[#C9A45C]/35 group">
                      <button
                        type="button"
                        onClick={() => setLightbox({ src: item.src, caption: item.caption, crop: item.crop })}
                        className="w-full block cursor-pointer"
                      >
                        <img
                          src={item.src}
                          alt={item.caption}
                          className={`w-full h-[180px] object-cover ${cropObjectPosition(item.crop)}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          persistSettings({
                            ...settings,
                            galleryImages: settings.galleryImages.filter((g) => g.id !== item.id),
                          })
                        }
                        aria-label={isAr ? "حذف الصورة" : "Remove photo"}
                        className="absolute top-2 right-2 p-1 rounded-full bg-[#0A0D16]/85 border border-rose-400/50 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* COUNTDOWN: ANTIQUE-GOLD OPERA CLOCK */}
          <section className="px-5 sm:px-8 py-14 bg-gradient-to-b from-[#1A080D] to-[#0A0D16] border-b border-[#C9A45C]/30">
            <div className="max-w-xl mx-auto text-center">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#E5C989] mb-2">
                {isAr ? "ساعة الأوبرا الذهبية" : "ANTIQUE-GOLD OPERA CLOCK"}
              </p>
              <h3 className="text-2xl font-semibold text-[#F6EFE4] mb-6">
                {isAr ? "العد التنازلي لرفع الستار" : "Until the Curtain Rises"}
              </h3>

              <div className="grid grid-cols-4 gap-2 sm:gap-4 p-5 bg-[#0A0D16]/90 border border-[#C9A45C]/50 rounded-2xl">
                {[
                  { value: timeLeft.days, label: isAr ? "يوم" : "DAYS" },
                  { value: timeLeft.hours, label: isAr ? "ساعة" : "HRS" },
                  { value: timeLeft.minutes, label: isAr ? "دقيقة" : "MIN" },
                  { value: timeLeft.seconds, label: isAr ? "ثانية" : "SEC" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex flex-col items-center justify-center rounded-full aspect-square border border-[#C9A45C]/55 bg-[#120A0E]"
                  >
                    <span className="text-xl sm:text-3xl font-semibold tabular-nums leading-none" style={{ color: gold }}>
                      {String(unit.value).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[9px] tracking-[0.18em] text-[#F6EFE4]/75">{unit.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-center">
                <AddToCalendar
                  title={isAr ? `${displayMainTitle} — ${titleAr}` : `${displayMainTitle} — ${titleEn}`}
                  description={displayWelcome}
                  location={fullVenueQuery}
                  startDateTime={effectiveEventIso}
                  primaryColor={gold}
                />
              </div>
            </div>
          </section>

          {/* THEATRICAL PROGRAM */}
          <section className="px-5 sm:px-8 py-14 bg-[#0A0D16] border-b border-[#C9A45C]/30">
            <div className="relative max-w-xl mx-auto p-6 sm:p-8 bg-[#120A0E] border border-[#C9A45C]/40">
              <GoldCorner className="top-2 left-2 text-[#C9A45C]" />
              <GoldCorner className="top-2 right-2 rotate-90 text-[#C9A45C]" />
              <GoldCorner className="bottom-2 right-2 rotate-180 text-[#C9A45C]" />
              <GoldCorner className="bottom-2 left-2 -rotate-90 text-[#C9A45C]" />

              <h3 className="text-2xl font-semibold text-center text-[#F6EFE4] mb-6">
                {isAr ? "البرنامج المسرحي" : "Theatrical Program"}
              </h3>
              <ul className="space-y-4">
                {programActs.map((item, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-4 pb-3 border-b border-[#C9A45C]/20 last:border-b-0">
                    <div>
                      <span className="text-[10px] tracking-[0.2em] text-[#E5C989]">{item.act}</span>
                      <p className="text-sm font-semibold text-[#F6EFE4]">{item.title}</p>
                      <p className="text-xs text-[#F6EFE4]/70 mt-0.5">{item.note}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#E5C989]">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* MAP & SHARING */}
          <section className="px-5 sm:px-8 py-12 bg-[#12080C] border-b border-[#C9A45C]/30">
            <div className="max-w-xl mx-auto p-6 bg-[#0A0D16]/85 border border-[#C9A45C]/40">
              <div className="flex items-start gap-3">
                <div className="p-2.5 border border-[#C9A45C]/45 text-[#E5C989]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5C989]">
                    {isAr ? "الموقع والاتجاهات" : "PALACE LOCATION"}
                  </p>
                  <h3 className="text-lg font-semibold text-[#F6EFE4]">{displayVenue}</h3>
                  {displayCity && <p className="text-xs text-[#DCE5F2]/80">{displayCity}</p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 mt-5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0D16]"
                  style={{ background: `linear-gradient(135deg, #E5C989, ${gold})` }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{isAr ? "فتح الخريطة" : "Open Maps"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("venue", fullVenueQuery)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs border border-[#C9A45C]/40 text-[#F6EFE4] cursor-pointer"
                >
                  {copiedKey === "venue" ? <Check className="w-3.5 h-3.5 text-[#E5C989]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "venue" ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: LUXURY THEATRE ADMISSION TICKET */}
          <section className="px-5 sm:px-8 py-14 bg-[#0A0D16] border-b border-[#C9A45C]/30">
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-6">
                <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.26em] uppercase text-[#E5C989]">
                  <Ticket className="w-3.5 h-3.5" />
                  {isAr ? "تذكرة دخول المسرح" : "THEATRE ADMISSION TICKET"}
                </span>
                <h3 className="text-2xl font-semibold text-[#F6EFE4] mt-1">
                  {isAr ? "تأكيد الحضور" : "Reserve Your Box Seat"}
                </h3>
              </div>

              <div className="relative p-6 sm:p-7 bg-[#1A080D] border-2 border-dashed border-[#C9A45C]/55 shadow-2xl">
                {rsvpSubmitted ? (
                  <div className="text-center py-4 space-y-4">
                    <CheckCircle2 className="w-10 h-10 mx-auto text-[#E5C989]" />
                    <h4 className="text-xl font-semibold text-[#F6EFE4]">
                      {isAr ? "تم تأكيد تذكرتك الملكية!" : "Admission Ticket Confirmed"}
                    </h4>
                    <p className="text-xs text-[#F6EFE4]/80">
                      {isAr
                        ? `${guestName || "ضيفنا الكريم"} · ${attending === "yes" ? `عدد المقاعد: ${guestCount}` : "نعتذر عن الحضور"}`
                        : `${guestName || "Honored Guest"} · ${attending === "yes" ? `Seats: ${guestCount}` : "Unable to attend"}`}
                    </p>
                    <div className="inline-flex flex-col items-center gap-2 p-4 bg-[#0A0D16] border border-[#C9A45C]/50">
                      <QrCode className="w-16 h-16 text-[#E5C989]" />
                      <span className="text-xs font-mono tracking-[0.22em] text-[#E5C989]">{ticketCode}</span>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => setRsvpSubmitted(false)}
                        className="text-xs underline underline-offset-4 text-[#E5C989] cursor-pointer"
                      >
                        {isAr ? "تعديل التذكرة" : "Update Ticket"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#E5C989] mb-1">
                        {isAr ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={isAr ? "أدخل اسمك" : "Enter your name"}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0A0D16] border border-[#C9A45C]/40 text-[#F6EFE4]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setAttending("yes")}
                        className={`py-2.5 text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
                          attending === "yes"
                            ? "bg-[#C9A45C] text-[#0A0D16] border-[#C9A45C]"
                            : "bg-[#0A0D16] text-[#F6EFE4] border-[#C9A45C]/35"
                        }`}
                      >
                        {isAr ? "سأحضر" : "Attending"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttending("no")}
                        className={`py-2.5 text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
                          attending === "no"
                            ? "bg-[#C9A45C] text-[#0A0D16] border-[#C9A45C]"
                            : "bg-[#0A0D16] text-[#F6EFE4] border-[#C9A45C]/35"
                        }`}
                      >
                        {isAr ? "أعتذر" : "Unable"}
                      </button>
                    </div>
                    {attending === "yes" && (
                      <div>
                        <label className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#E5C989] mb-1">
                          <Users className="w-3.5 h-3.5" />
                          <span>{isAr ? "عدد المقاعد" : "Seats"}</span>
                        </label>
                        <select
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#0A0D16] border border-[#C9A45C]/40 text-[#F6EFE4]"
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
                      <label className="block text-[11px] uppercase tracking-wider text-[#E5C989] mb-1">
                        {isAr ? "رسالة (اختياري)" : "Note (Optional)"}
                      </label>
                      <textarea
                        rows={2}
                        value={guestNote}
                        onChange={(e) => setGuestNote(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0A0D16] border border-[#C9A45C]/40 text-[#F6EFE4] resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#0A0D16] cursor-pointer"
                      style={{ background: `linear-gradient(135deg, #E5C989 0%, ${gold} 55%, #8F6D2E 100%)` }}
                    >
                      {isAr ? "إصدار تذكرة الحضور" : "Confirm Admission Ticket"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* CHAPTER 4: FINAL ACT — SNOWFALL & CURTAIN-CLOSING ANIMATION */}
          <section className="relative min-h-[400px] flex items-end justify-center overflow-hidden rounded-b-[24px]">
            <img
              src={WOG_ASSETS.palaceSnow}
              alt={isAr ? "الفصل الختامي" : "The Final Act"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {SNOWFLAKES.map((flake, i) => (
                <span
                  key={i}
                  className="wog-snowflake absolute rounded-full bg-[#DCE5F2]"
                  style={{
                    left: flake.left,
                    top: "-8px",
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    animation: `wogSnowFall ${flake.duration} linear ${flake.delay} infinite`,
                  }}
                />
              ))}
            </div>
            {/* Closing velvet curtains */}
            <div
              aria-hidden="true"
              className={`absolute inset-y-0 left-0 w-1/2 z-20 transition-transform duration-[900ms] motion-reduce:transition-none ease-in-out ${
                finaleClosed ? "translate-x-0" : "-translate-x-full"
              }`}
              style={{
                background:
                  "repeating-linear-gradient(90deg, #3D0712 0px, #5C0D1B 18px, #2B040B 36px, #4F0A17 54px)",
                borderRight: `2px solid ${gold}`,
              }}
            />
            <div
              aria-hidden="true"
              className={`absolute inset-y-0 right-0 w-1/2 z-20 transition-transform duration-[900ms] motion-reduce:transition-none ease-in-out ${
                finaleClosed ? "translate-x-0" : "translate-x-full"
              }`}
              style={{
                background:
                  "repeating-linear-gradient(90deg, #4F0A17 0px, #2B040B 18px, #5C0D1B 36px, #3D0712 54px)",
                borderLeft: `2px solid ${gold}`,
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10,13,22,0.22) 0%, rgba(10,13,22,0.52) 55%, rgba(10,13,22,0.95) 100%)",
              }}
            />
            <div className="relative z-30 text-center px-6 py-12 max-w-md">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#E5C989] mb-2">
                {isAr ? "الفصل الختامي • إسدال الستار" : "THE FINAL ACT"}
              </p>
              <h3 className="text-3xl font-semibold text-[#F6EFE4] mb-2">{displayMainTitle}</h3>
              <p className="text-xs leading-relaxed text-[#F6EFE4]/85 mb-6">{displayClosing}</p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFinaleClosed((v) => !v)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0A0D16] cursor-pointer"
                  style={{ background: `linear-gradient(135deg, #E5C989, ${gold})` }}
                >
                  <span>{finaleClosed ? (isAr ? "إعادة فتح الستار" : "Raise Curtains") : (isAr ? "إسدال الستار" : "Close Curtains")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs border border-[#C9A45C]/55 bg-[#0A0D16]/75 text-[#E5C989] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "مشاركة" : "Share"}</span>
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightbox &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0A0D16]/92 backdrop-blur-md p-4"
          >
            <div onClick={(e) => e.stopPropagation()} className="relative max-w-md w-full bg-[#120A0E] border border-[#C9A45C]/45 overflow-hidden">
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-[#0A0D16]/85 border border-[#C9A45C]/40 text-[#F6EFE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img src={lightbox.src} alt={lightbox.caption} className={`w-full max-h-[70vh] object-cover ${cropObjectPosition(lightbox.crop)}`} />
              <p className="p-3 text-center text-xs text-[#E5C989]" dir={dir}>
                {lightbox.caption}
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
