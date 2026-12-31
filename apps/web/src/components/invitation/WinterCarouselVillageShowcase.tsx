"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipForward,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Calendar,
  Clock,
  MapPin,
  Navigation,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Users,
  X,
  Mail,
  Crop,
  Film,
  QrCode,
  Snowflake,
  Compass,
  Shirt,
  Info,
  Globe,
  Maximize2,
  Plus,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface WinterCarouselVillageShowcaseProps {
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
  mapUrl?: string | null;
  eventDate: string;
  dateStrAr?: string;
  dateStrEn?: string;
  timeStrAr?: string;
  timeStrEn?: string;
  timezone?: string;
  guestNameProp?: string | null;
  birthdayNameProp?: string | null;
  ageLabelAr?: string | null;
  ageLabelEn?: string | null;
  brideNameProp?: string | null;
  groomNameProp?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  dressCodeAr?: string | null;
  dressCodeEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

type WcvOccasionType =
  | "WINTER_GATHERING"
  | "BIRTHDAY"
  | "FAMILY"
  | "ANNIVERSARY"
  | "DINNER"
  | "ENGAGEMENT"
  | "SPECIAL";

type CropFocus = "center" | "top" | "bottom";

type SceneMediaKey =
  | "snowGlobe"
  | "carousel"
  | "village"
  | "balcony"
  | "clockTower"
  | "envelope"
  | "street"
  | "finale";

interface GalleryWindowItem {
  id: string;
  src: string;
  caption: string;
  crop: CropFocus;
}

interface WcvPersonalization {
  eventType: WcvOccasionType;
  eventTitle: string;
  hostName: string;
  guestName: string;
  birthdayName: string;
  age: string;
  brideName: string;
  groomName: string;
  welcomeMessage: string;
  invitationMessage: string;
  congratsMessage: string;
  closingMessage: string;
  date: string;
  time: string;
  timezone: string;
  venue: string;
  address: string;
  mapUrl: string;
  dressCode: string;
  instructions: string;
  personalPhoto: string | null;
  sceneOverrides: Partial<Record<SceneMediaKey, string>>;
  sceneCrops: Partial<Record<SceneMediaKey, CropFocus>>;
  galleryWindows: GalleryWindowItem[];
}

const WCV_BASE_KEY = "invailix:winter-carousel-village:v1";

const WCV_ASSETS: Record<SceneMediaKey, string> & { defaultVideo: string } = {
  snowGlobe: "/images/templates/winter-carousel-village/snow-globe.webp",
  carousel: "/images/templates/winter-carousel-village/golden-carousel.webp",
  village: "/images/templates/winter-carousel-village/winter-village.webp",
  balcony: "/images/templates/winter-carousel-village/cozy-balcony.webp",
  clockTower: "/images/templates/winter-carousel-village/clock-tower.webp",
  envelope: "/images/templates/winter-carousel-village/golden-envelope.webp",
  street: "/images/templates/winter-carousel-village/festive-street.webp",
  finale: "/images/templates/winter-carousel-village/grand-finale.webp",
  defaultVideo: "/videos/themes/reel_winter_carousel_village.mp4",
};

const OCCASION_OPTIONS: Array<{ id: WcvOccasionType; ar: string; en: string }> = [
  { id: "WINTER_GATHERING", ar: "تجمّع شتوي", en: "Winter Gathering" },
  { id: "BIRTHDAY", ar: "عيد ميلاد", en: "Birthday" },
  { id: "FAMILY", ar: "احتفال عائلي", en: "Family Celebration" },
  { id: "ANNIVERSARY", ar: "ذكرى سنوية", en: "Anniversary" },
  { id: "DINNER", ar: "عشاء خاص", en: "Private Dinner" },
  { id: "ENGAGEMENT", ar: "خطوبة", en: "Engagement" },
  { id: "SPECIAL", ar: "مناسبة خاصة", en: "Special Celebration" },
];

const SCENE_LABELS: Array<{ key: SceneMediaKey; ar: string; en: string }> = [
  { key: "snowGlobe", ar: "غلاف كرة الثلج", en: "Snow Globe Cover" },
  { key: "carousel", ar: "الدوّامة الذهبية", en: "Golden Carousel" },
  { key: "village", ar: "القرية الشتوية", en: "Winter Village" },
  { key: "balcony", ar: "الشرفة الدافئة", en: "Cozy Balcony" },
  { key: "clockTower", ar: "برج الساعة", en: "Clock Tower" },
  { key: "envelope", ar: "الظرف الذهبي", en: "Golden Envelope" },
  { key: "street", ar: "الشارع الاحتفالي", en: "Festive Street" },
  { key: "finale", ar: "المشهد الختامي", en: "Grand Finale" },
];

// Deterministic SSR-safe snowflake positions (zero Math.random for hydration parity)
const SNOWFLAKES = [
  { id: 1, left: 6, size: 4, dur: 9.5, delay: 0.2, op: 0.75 },
  { id: 2, left: 14, size: 3, dur: 11.2, delay: 2.1, op: 0.55 },
  { id: 3, left: 23, size: 5, dur: 10.1, delay: 1.0, op: 0.8 },
  { id: 4, left: 32, size: 2.5, dur: 13.0, delay: 3.4, op: 0.5 },
  { id: 5, left: 41, size: 4, dur: 8.9, delay: 0.7, op: 0.7 },
  { id: 6, left: 49, size: 3, dur: 12.1, delay: 4.1, op: 0.6 },
  { id: 7, left: 58, size: 5, dur: 9.8, delay: 1.7, op: 0.75 },
  { id: 8, left: 66, size: 2.5, dur: 11.6, delay: 2.8, op: 0.45 },
  { id: 9, left: 74, size: 4, dur: 10.6, delay: 0.4, op: 0.72 },
  { id: 10, left: 82, size: 3, dur: 12.8, delay: 3.1, op: 0.58 },
  { id: 11, left: 90, size: 4.5, dur: 9.3, delay: 1.4, op: 0.7 },
  { id: 12, left: 96, size: 2.5, dur: 13.5, delay: 2.5, op: 0.48 },
] as const;

const TIMEZONE_OPTIONS = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Amman",
  "Asia/Beirut",
  "Africa/Cairo",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "UTC",
] as const;

function parseTargetUtcMs(datePart: string, timePart: string, timezone: string): number {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : "2027-12-18";
  const safeTime = /^\d{2}:\d{2}/.test(timePart) ? timePart.slice(0, 5) : "20:00";
  const [y, m, d] = safeDate.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  const approxUtc = Date.UTC(y || 2027, (m || 12) - 1, d || 18, hh || 20, mm || 0, 0);

  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone || "Asia/Riyadh",
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const parts = Object.fromEntries(
      fmt.formatToParts(new Date(approxUtc)).map((p) => [p.type, p.value])
    );
    const tzWallAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour === "24" ? "00" : parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );
    const offsetMs = tzWallAsUtc - approxUtc;
    return approxUtc - offsetMs;
  } catch {
    return approxUtc;
  }
}

function cropToObjectPos(crop?: CropFocus): string {
  if (crop === "top") return "center top";
  if (crop === "bottom") return "center bottom";
  return "center center";
}

function readFileAsDataUrl(file: File, maxBytes = 4 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(new Error("FILE_TOO_LARGE"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("READ_FAILED"));
    };
    reader.onerror = () => reject(new Error("READ_FAILED"));
    reader.readAsDataURL(file);
  });
}

function SnowfallLayer({ light = false }: { light?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10 motion-reduce:hidden"
    >
      {SNOWFLAKES.map((f) => (
        <span
          key={f.id}
          className="wcv-snowflake absolute -top-4 rounded-full bg-[#F5F7FA]"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: light ? f.op * 0.55 : f.op,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            boxShadow: "0 0 6px rgba(245,247,250,0.85)",
          }}
        />
      ))}
    </div>
  );
}

export function WinterCarouselVillageShowcase({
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
  mapUrl = null,
  eventDate,
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  timezone = "Asia/Riyadh",
  guestNameProp = null,
  birthdayNameProp = null,
  ageLabelAr = null,
  ageLabelEn = null,
  brideNameProp = null,
  groomNameProp = null,
  closingMessageAr = null,
  closingMessageEn = null,
  dressCodeAr = null,
  dressCodeEn = null,
  notesAr = null,
  notesEn = null,
  accentColor = "#E8B86D",
  customPhotoUrl = null,
  heroVideoUrl = WCV_ASSETS.defaultVideo,
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
}: WinterCarouselVillageShowcaseProps) {
  const isAr = locale !== "en";
  const scopedKey = `${WCV_BASE_KEY}:${storageScope}`;
  const isTablet = viewportMode === "tablet";

  const [stage, setStage] = useState<"globe" | "video" | "journey">("globe");
  const [globeGlowing, setGlobeGlowing] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpAttending, setRsvpAttending] = useState<"yes" | "no">("yes");
  const [rsvpGuestName, setRsvpGuestName] = useState(guestNameProp || "");
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpNote, setRsvpNote] = useState("");
  const [passCode, setPassCode] = useState("WCV-2027-088");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<GalleryWindowItem | null>(null);
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoObjUrlRef = useRef<string | null>(null);

  const defaultDatePart = useMemo(() => {
    const raw = (eventDate || "").split("T")[0] || "";
    return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : "2027-12-18";
  }, [eventDate]);

  const defaultTimePart = useMemo(() => {
    const raw = (eventDate || "").split("T")[1]?.slice(0, 5);
    return raw && /^\d{2}:\d{2}$/.test(raw) ? raw : "20:00";
  }, [eventDate]);

  const createDefaultGallery = useCallback(
    (): GalleryWindowItem[] => [
      {
        id: "win-carousel",
        src: WCV_ASSETS.carousel,
        caption: isAr ? "الدوّامة الذهبية المضيئة" : "The Golden Carousel",
        crop: "center",
      },
      {
        id: "win-village",
        src: WCV_ASSETS.village,
        caption: isAr ? "بانوراما القرية الثلجية" : "Winter Village Panorama",
        crop: "center",
      },
      {
        id: "win-balcony",
        src: WCV_ASSETS.balcony,
        caption: isAr ? "شرفة الكاكاو والفانوس الدافئ" : "Cozy Lantern Balcony",
        crop: "center",
      },
      {
        id: "win-clock",
        src: WCV_ASSETS.clockTower,
        caption: isAr ? "برج الساعة العتيق" : "Antique Clock Tower",
        crop: "top",
      },
      {
        id: "win-street",
        src: WCV_ASSETS.street,
        caption: isAr ? "الشارع الاحتفالي المزيّن" : "Illuminated Festive Street",
        crop: "center",
      },
      {
        id: "win-finale",
        src: WCV_ASSETS.finale,
        caption: isAr ? "سماء الألب والثلوج" : "Alpine Starlit Finale",
        crop: "center",
      },
    ],
    [isAr]
  );

  const [settings, setSettings] = useState<WcvPersonalization>(() => ({
    eventType: "WINTER_GATHERING",
    eventTitle: "",
    hostName: "",
    guestName: "",
    birthdayName: "",
    age: "",
    brideName: "",
    groomName: "",
    welcomeMessage: "",
    invitationMessage: "",
    congratsMessage: "",
    closingMessage: "",
    date: defaultDatePart,
    time: defaultTimePart,
    timezone: timezone || "Asia/Riyadh",
    venue: "",
    address: "",
    mapUrl: mapUrl || "",
    dressCode: "",
    instructions: "",
    personalPhoto: null,
    sceneOverrides: {},
    sceneCrops: {},
    galleryWindows: createDefaultGallery(),
  }));

  useEffect(() => {
    setMounted(true);
    if (disableLocalDraftOverwrite) return;
    try {
      const raw = window.localStorage.getItem(scopedKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WcvPersonalization>;
        setSettings((prev) => ({
          ...prev,
          ...parsed,
          sceneOverrides: parsed.sceneOverrides || {},
          sceneCrops: parsed.sceneCrops || {},
          galleryWindows:
            Array.isArray(parsed.galleryWindows) && parsed.galleryWindows.length > 0
              ? parsed.galleryWindows
              : prev.galleryWindows,
        }));
      }
    } catch {
      // Ignore storage access errors
    }
  }, [scopedKey, disableLocalDraftOverwrite]);

  useEffect(() => {
    return () => {
      if (videoObjUrlRef.current) {
        URL.revokeObjectURL(videoObjUrlRef.current);
      }
    };
  }, []);

  const persistSettings = useCallback(
    (next: WcvPersonalization) => {
      setSettings(next);
      if (disableLocalDraftOverwrite) return;
      try {
        window.localStorage.setItem(scopedKey, JSON.stringify(next));
      } catch {
        setUploadError(
          isAr
            ? "تعذر الحفظ المحلي بسبب امتلاء المساحة — جرّب صورة أصغر حجماً."
            : "Could not save locally (storage quota exceeded). Try a smaller image."
        );
      }
    },
    [scopedKey, disableLocalDraftOverwrite, isAr]
  );

  // Sync video play/pause when entering video stage
  useEffect(() => {
    if (stage !== "video" || videoFailed) return;
    const el = videoRef.current;
    if (!el) return;
    el.muted = videoMuted;
    if (videoPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [stage, videoPlaying, videoMuted, videoFailed]);

  const effectiveVideoSrc = customVideoUrl || heroVideoUrl || WCV_ASSETS.defaultVideo;

  const handleOpenGlobe = useCallback(() => {
    setGlobeGlowing(true);
    setVideoFailed(false);
    setVideoPlaying(true);
    window.setTimeout(() => {
      setStage("video");
    }, 520);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setStage("journey");
    if (videoRef.current) videoRef.current.pause();
  }, []);

  const handleReplayIntro = useCallback(() => {
    setGlobeGlowing(false);
    setStage("globe");
  }, []);

  const getSceneImage = (key: SceneMediaKey) => settings.sceneOverrides[key] || WCV_ASSETS[key];
  const getSceneCrop = (key: SceneMediaKey) => cropToObjectPos(settings.sceneCrops[key]);

  // Derived dynamic display copy (strictly honors customer edits first)
  const displayTitle =
    settings.eventTitle.trim() ||
    (isAr ? headlineAr || titleAr : headlineEn || titleEn);
  const displayHost = settings.hostName.trim() || (isAr ? hostsAr : hostsEn);
  const displayGuest = settings.guestName.trim() || guestNameProp || "";
  const displayBirthdayName = settings.birthdayName.trim() || birthdayNameProp || "";
  const displayAge = settings.age.trim() || (isAr ? ageLabelAr : ageLabelEn) || "";
  const displayBride = settings.brideName.trim() || brideNameProp || "";
  const displayGroom = settings.groomName.trim() || groomNameProp || "";
  const displayCouple =
    displayGroom && displayBride
      ? `${displayGroom} & ${displayBride}`
      : displayGroom || displayBride || "";
  const displayWelcome =
    settings.welcomeMessage.trim() ||
    (isAr
      ? "أهلاً بكم في ليلةٍ دافئة تتلألأ فيها الأضواء وتتساقط الثلوج بهدوء فوق القرية."
      : "Welcome to a warm winter evening where golden lanterns glow beneath gently falling snow.");
  const displayInvitationMsg =
    settings.invitationMessage.trim() || (isAr ? poemAr : poemEn);
  const displayCongrats = settings.congratsMessage.trim();
  const displayClosing =
    settings.closingMessage.trim() ||
    (isAr ? closingMessageAr : closingMessageEn) ||
    (isAr
      ? "حضوركم هو أجمل ما يضيء ليلتنا في قرية الثلج والدوّامة الذهبية."
      : "Your presence is the brightest light of our winter evening.");
  const displayVenue = settings.venue.trim() || (isAr ? venueAr : venueEn);
  const displayAddress =
    settings.address.trim() || (isAr ? cityAr : cityEn);
  const displayDressCode =
    settings.dressCode.trim() || (isAr ? dressCodeAr : dressCodeEn) || "";
  const displayInstructions =
    settings.instructions.trim() || (isAr ? notesAr : notesEn) || "";
  const displayPersonalPhoto = settings.personalPhoto || customPhotoUrl || null;

  const effectiveTimezone = settings.timezone || timezone || "Asia/Riyadh";
  const effectiveMapUrl = useMemo(() => {
    const raw = (settings.mapUrl || mapUrl || "").trim();
    if (raw && /^https?:\/\//i.test(raw)) return raw;
    const q = encodeURIComponent(`${displayVenue} ${displayAddress}`.trim() || "Riyadh");
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }, [settings.mapUrl, mapUrl, displayVenue, displayAddress]);

  const effectiveDateStr = useMemo(() => {
    const d = settings.date || defaultDatePart;
    if (d === defaultDatePart && (isAr ? dateStrAr : dateStrEn)) {
      return isAr ? dateStrAr : dateStrEn;
    }
    const ms = parseTargetUtcMs(d, settings.time || defaultTimePart, effectiveTimezone);
    try {
      return new Date(ms).toLocaleDateString(isAr ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: effectiveTimezone,
      });
    } catch {
      return d;
    }
  }, [settings.date, settings.time, defaultDatePart, defaultTimePart, dateStrAr, dateStrEn, effectiveTimezone, isAr]);

  const effectiveTimeStr = useMemo(() => {
    const t = settings.time || defaultTimePart;
    if (t === defaultTimePart && (isAr ? timeStrAr : timeStrEn)) {
      return isAr ? timeStrAr : timeStrEn;
    }
    const ms = parseTargetUtcMs(settings.date || defaultDatePart, t, effectiveTimezone);
    try {
      return new Date(ms).toLocaleTimeString(isAr ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: effectiveTimezone,
      });
    } catch {
      return t;
    }
  }, [settings.date, settings.time, defaultDatePart, defaultTimePart, timeStrAr, timeStrEn, effectiveTimezone, isAr]);

  // Real timezone-aware Countdown for antique golden clock tower
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const targetMs = parseTargetUtcMs(
      settings.date || defaultDatePart,
      settings.time || defaultTimePart,
      effectiveTimezone
    );
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [settings.date, settings.time, defaultDatePart, defaultTimePart, effectiveTimezone]);

  const showBirthdayFields = settings.eventType === "BIRTHDAY";
  const showCoupleFields =
    settings.eventType === "ENGAGEMENT" || settings.eventType === "ANNIVERSARY";

  const titleFontStyle: React.CSSProperties = {
    fontFamily: isAr
      ? fontFamilyCss || "var(--font-aref-ruqaa), serif"
      : "var(--font-cormorant), serif",
  };
  const bodyFontStyle: React.CSSProperties = {
    fontFamily: isAr ? "var(--font-tajawal), sans-serif" : "var(--font-inter), sans-serif",
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: displayTitle, text: displayWelcome, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy(url, "share");
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameLen = (rsvpGuestName || displayGuest || "G").length;
    setPassCode(`WCV-${String(2027).slice(-2)}-${String(100 + nameLen * 17 + rsvpCount).slice(-3)}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const handleSceneImageUpload = async (key: SceneMediaKey, file: File | null) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      persistSettings({
        ...settings,
        sceneOverrides: { ...settings.sceneOverrides, [key]: dataUrl },
      });
    } catch {
      setUploadError(isAr ? "الحد الأقصى للصورة 4 ميجابايت." : "Max image size is 4 MB.");
    }
  };

  const handlePersonalPhotoUpload = async (file: File | null) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      persistSettings({ ...settings, personalPhoto: dataUrl });
    } catch {
      setUploadError(isAr ? "الحد الأقصى للصورة 4 ميجابايت." : "Max image size is 4 MB.");
    }
  };

  const handleAddGalleryWindow = async (file: File | null) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const next: GalleryWindowItem = {
        id: `win-custom-${settings.galleryWindows.length + 1}-${file.size}`,
        src: dataUrl,
        caption: isAr ? "نافذة ذكرى مخصصة" : "Custom Memory Window",
        crop: "center",
      };
      persistSettings({
        ...settings,
        galleryWindows: [...settings.galleryWindows, next],
      });
    } catch {
      setUploadError(isAr ? "الحد الأقصى للصورة 4 ميجابايت." : "Max image size is 4 MB.");
    }
  };

  const moveGalleryItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= settings.galleryWindows.length) return;
    const copy = [...settings.galleryWindows];
    const tmp = copy[idx]!;
    copy[idx] = copy[target]!;
    copy[target] = tmp;
    persistSettings({ ...settings, galleryWindows: copy });
  };

  const removeGalleryItem = (id: string) => {
    persistSettings({
      ...settings,
      galleryWindows: settings.galleryWindows.filter((g) => g.id !== id),
    });
  };

  const handleCustomVideoUpload = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setUploadError(isAr ? "يرجى اختيار ملف فيديو بصيغة MP4 أو WebM." : "Please pick an MP4 or WebM video.");
      return;
    }
    if (videoObjUrlRef.current) URL.revokeObjectURL(videoObjUrlRef.current);
    const url = URL.createObjectURL(file);
    videoObjUrlRef.current = url;
    setCustomVideoUrl(url);
    setVideoFailed(false);
    setUploadError(null);
  };

  const handleRestoreDefaults = () => {
    if (videoObjUrlRef.current) {
      URL.revokeObjectURL(videoObjUrlRef.current);
      videoObjUrlRef.current = null;
    }
    setCustomVideoUrl(null);
    setVideoFailed(false);
    persistSettings({
      ...settings,
      personalPhoto: null,
      sceneOverrides: {},
      sceneCrops: {},
      galleryWindows: createDefaultGallery(),
    });
  };

  const clockSecAngle = (timeLeft.seconds % 60) * 6;
  const clockMinAngle = (timeLeft.minutes % 60) * 6 + timeLeft.seconds * 0.1;
  const clockHrAngle = (timeLeft.hours % 12) * 30 + timeLeft.minutes * 0.5;

  const containerWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";
  const calendarDateIso = new Date(
    parseTargetUtcMs(settings.date || defaultDatePart, settings.time || defaultTimePart, effectiveTimezone)
  ).toISOString();

  return (
    <div
      data-testid="winter-carousel-village-showcase"
      dir={isAr ? "rtl" : "ltr"}
      style={bodyFontStyle}
      className={`w-full ${containerWidth} mx-auto rounded-[28px] overflow-hidden border border-[#E8B86D]/40 bg-[#0E1B2E] text-[#F5F7FA] shadow-[0_28px_80px_rgba(4,9,18,0.85)] relative`}
    >
      {/* Scoped animations (respects prefers-reduced-motion) */}
      <style>{`
        @keyframes wcvFall {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 0; }
          12% { opacity: 0.9; }
          88% { opacity: 0.75; }
          100% { transform: translate3d(18px, 680px, 0) rotate(360deg); opacity: 0; }
        }
        @keyframes wcvCrystalPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 36px rgba(232,184,109,0.28), inset 0 0 28px rgba(245,247,250,0.22); }
          50% { transform: scale(1.03); box-shadow: 0 0 64px rgba(232,184,109,0.58), inset 0 0 42px rgba(245,247,250,0.38); }
        }
        @keyframes wcvSheen {
          0% { transform: translateX(-140%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        @keyframes wcvSealConfirm {
          0% { transform: scale(0.7); opacity: 0; }
          70% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .wcv-snowflake { animation-name: wcvFall; animation-timing-function: linear; animation-iteration-count: infinite; }
        .wcv-globe-pulse { animation: wcvCrystalPulse 3.6s ease-in-out infinite; }
        .wcv-sheen { animation: wcvSheen 4.8s ease-in-out infinite; }
        .wcv-confirm-pop { animation: wcvSealConfirm 0.65s cubic-bezier(0.22,1,0.36,1) forwards; }
        @media (prefers-reduced-motion: reduce) {
          .wcv-snowflake, .wcv-globe-pulse, .wcv-sheen, .wcv-confirm-pop { animation: none !important; }
        }
      `}</style>

      {/* Top Floating Control Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0E1B2E]/90 backdrop-blur-md border-b border-[#E8B86D]/25">
        <div className="flex items-center gap-1.5 min-w-0">
          <Snowflake className="w-4 h-4 text-[#E8B86D] shrink-0" />
          <span className="text-[11px] font-bold text-[#F5F7FA] truncate">
            {isAr ? "قرية الثلج والدوّامة" : "Winter Carousel Village"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="wcv-open-editor-btn"
            onClick={() => setShowEditor(true)}
            className="min-h-[34px] px-2.5 rounded-full bg-[#1F3A3D] hover:bg-[#294D51] border border-[#E8B86D]/50 text-[10.5px] font-bold text-[#E8B86D] inline-flex items-center gap-1 cursor-pointer transition"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>{isAr ? "تخصيص" : "Customize"}</span>
          </button>
          {onToggleLocale && (
            <button
              type="button"
              data-testid="wcv-lang-toggle-btn"
              onClick={() => onToggleLocale(isAr ? "en" : "ar")}
              className="min-h-[34px] px-2.5 rounded-full bg-[#13243B] hover:bg-[#1B314E] border border-[#F5F7FA]/25 text-[10.5px] font-bold text-[#F5F7FA] inline-flex items-center gap-1 cursor-pointer transition"
            >
              <Globe className="w-3 h-3 text-[#E8B86D]" />
              <span>{isAr ? "EN" : "ع"}</span>
            </button>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* OPENING STAGE: INTERACTIVE CRYSTAL SNOW GLOBE                    */}
      {/* ================================================================ */}
      {stage === "globe" && (
        <section
          data-testid="wcv-snow-globe-opening"
          className="relative min-h-[680px] flex flex-col items-center justify-between px-5 py-8 text-center overflow-hidden bg-[#0E1B2E]"
        >
          {/* Ambient Snow Globe Backdrop */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getSceneImage("snowGlobe")}
            alt={isAr ? "كرة الثلج الكريستالية" : "Crystal Snow Globe"}
            className="absolute inset-0 w-full h-full object-cover opacity-35 blur-[2px] scale-105"
            style={{ objectPosition: getSceneCrop("snowGlobe") }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1B2E]/90 via-[#0E1B2E]/55 to-[#0E1B2E]/95" />
          <SnowfallLayer />

          {/* Header Eyebrow */}
          <div className="relative z-20 space-y-2 pt-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1F3A3D]/80 border border-[#E8B86D]/50 text-[11px] font-bold text-[#E8B86D] tracking-wide">
              <Sparkles className="w-3 h-3" />
              <span>{isAr ? "دعوة شتوية سينمائية" : "A Cinematic Winter Invitation"}</span>
            </span>
            {displayGuest && (
              <p className="text-xs font-semibold text-[#F5F7FA]/90">
                {isAr ? `مرحباً ${displayGuest}` : `Welcome, ${displayGuest}`}
              </p>
            )}
          </div>

          {/* Interactive Crystal Snow Globe Sphere */}
          <button
            type="button"
            data-testid="wcv-snow-globe-tap"
            onClick={handleOpenGlobe}
            aria-label={isAr ? "المس كرة الثلج لفتح الدعوة" : "Tap snow globe to open invitation"}
            className={`relative z-20 group w-[260px] h-[260px] sm:w-[290px] sm:h-[290px] rounded-full p-2.5 border-2 border-[#E8B86D]/75 cursor-pointer transition-all duration-700 wcv-globe-pulse ${
              globeGlowing ? "scale-110 brightness-125 shadow-[0_0_95px_rgba(232,184,109,0.9)]" : ""
            }`}
            style={{
              background:
                "radial-gradient(circle at 30% 25%, rgba(245,247,250,0.42), rgba(232,184,109,0.12) 45%, rgba(14,27,46,0.9) 100%)",
            }}
          >
            <div className="relative w-full h-full rounded-full overflow-hidden border border-[#F5F7FA]/55 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getSceneImage("snowGlobe")}
                alt={isAr ? "قرية الثلج داخل الكرة الكريستالية" : "Snow globe village"}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: getSceneCrop("snowGlobe") }}
              />
              {/* Specular crystal reflection sweep */}
              <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#F5F7FA]/35 to-transparent wcv-sheen" />
              <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/40" />
            </div>
            {/* Decorative gold ring halo */}
            <div className="pointer-events-none -inset-2 absolute rounded-full border border-dashed border-[#E8B86D]/45" />
          </button>

          {/* Invitation Line & Open Button */}
          <div className="relative z-20 space-y-4 max-w-sm pb-2">
            <h1
              style={titleFontStyle}
              className="text-3xl sm:text-4xl font-bold leading-snug text-[#F5F7FA] drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)]"
            >
              {isAr
                ? "لمسة واحدة تأخذك إلى عالم من السحر"
                : "One touch takes you into a world of wonder"}
            </h1>
            <p className="text-xs text-[#E8B86D] font-medium">
              {displayTitle}
            </p>
            <button
              type="button"
              data-testid="wcv-open-invitation-btn"
              onClick={handleOpenGlobe}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#E8B86D] via-[#F2D399] to-[#D4A04D] text-[#0E1B2E] font-extrabold text-sm shadow-[0_12px_36px_rgba(232,184,109,0.42)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAr ? "افتح الدعوة" : "Open Invitation"}</span>
            </button>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* VIDEO TRANSITION STAGE: SNOW GLOBE → GOLDEN CAROUSEL VILLAGE     */}
      {/* ================================================================ */}
      {stage === "video" && (
        <section
          data-testid="wcv-video-stage"
          className="relative min-h-[680px] flex flex-col items-center justify-center bg-[#08101C] overflow-hidden"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={effectiveVideoSrc}
              poster={getSceneImage("snowGlobe")}
              autoPlay
              playsInline
              muted={videoMuted}
              onEnded={() => setStage("journey")}
              onError={() => setVideoFailed(true)}
              className="w-full aspect-[9/16] max-h-[760px] object-cover"
            />
          ) : (
            <div className="relative w-full aspect-[9/16] max-h-[760px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getSceneImage("carousel")}
                alt={displayTitle}
                className="w-full h-full object-cover"
              />
              <SnowfallLayer />
            </div>
          )}

          {/* Subtle gradient overlay for crisp controls */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1B2E]/90 via-transparent to-[#0E1B2E]/50" />

          {/* Top video controls */}
          <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-20">
            <span className="px-3 py-1 rounded-full bg-[#0E1B2E]/80 border border-[#E8B86D]/50 text-[10px] font-bold text-[#E8B86D] inline-flex items-center gap-1.5">
              <Film className="w-3 h-3" />
              <span>{isAr ? "رحلة إلى قرية الثلج" : "Entering the Village"}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={videoPlaying ? "Pause video" : "Play video"}
                onClick={() => setVideoPlaying((p) => !p)}
                className="w-9 h-9 rounded-full bg-[#0E1B2E]/85 border border-[#E8B86D]/45 text-[#F5F7FA] flex items-center justify-center cursor-pointer"
              >
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                aria-label={videoMuted ? "Unmute video" : "Mute video"}
                onClick={() => setVideoMuted((m) => !m)}
                className="w-9 h-9 rounded-full bg-[#0E1B2E]/85 border border-[#E8B86D]/45 text-[#F5F7FA] flex items-center justify-center cursor-pointer"
              >
                {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Bottom skip/enter controls */}
          <div className="absolute bottom-5 inset-x-4 flex items-center gap-2 z-20">
            <button
              type="button"
              data-testid="wcv-skip-video-btn"
              onClick={handleSkipIntro}
              className="flex-1 py-3 px-4 rounded-full bg-gradient-to-r from-[#E8B86D] to-[#D4A04D] text-[#0E1B2E] font-extrabold text-xs shadow-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{isAr ? "تخطي والدخول إلى الدعوة" : "Skip to Invitation"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  videoRef.current.play().catch(() => {});
                }
                setVideoPlaying(true);
              }}
              className="py-3 px-3.5 rounded-full bg-[#0E1B2E]/85 border border-[#E8B86D]/45 text-[#F5F7FA] text-xs font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E8B86D]" />
            </button>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* FULL 7-SCENE CINEMATIC VILLAGE JOURNEY                           */}
      {/* ================================================================ */}
      {stage === "journey" && (
        <div data-testid="wcv-journey" className="relative bg-[#0E1B2E]">
          {/* Replay Intro Floating Pill */}
          <div className="px-4 py-2.5 bg-[#0A1422] border-b border-[#E8B86D]/20 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#E8B86D] font-bold truncate">
              {OCCASION_OPTIONS.find((o) => o.id === settings.eventType)?.[isAr ? "ar" : "en"]}
            </span>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="inline-flex items-center gap-1 text-[#F5F7FA]/85 hover:text-[#E8B86D] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? "إعادة كرة الثلج والفيديو" : "Replay Intro"}</span>
            </button>
          </div>

          {/* SCENE 1 — THE GOLDEN CAROUSEL */}
          <section
            data-testid="wcv-scene-carousel"
            className="relative min-h-[540px] flex flex-col justify-end overflow-hidden border-b border-[#E8B86D]/25"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getSceneImage("carousel")}
              alt={isAr ? "الدوّامة الذهبية" : "The Golden Carousel"}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ objectPosition: getSceneCrop("carousel") }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B2E] via-[#0E1B2E]/40 to-[#0E1B2E]/25" />
            <SnowfallLayer light />

            <div className="relative z-20 p-6 sm:p-8 text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1B2E]/75 border border-[#E8B86D]/50 text-[10px] font-bold text-[#E8B86D]">
                <span>01</span>
                <span>•</span>
                <span>{isAr ? "الدوّامة الذهبية" : "The Golden Carousel"}</span>
              </div>

              {displayGuest && (
                <p className="text-xs font-bold text-[#F5F7FA]/90">
                  {isAr ? `دعوة خاصة إلى: ${displayGuest}` : `Specially for: ${displayGuest}`}
                </p>
              )}

              <h1
                data-testid="wcv-display-title"
                style={{ ...titleFontStyle, color: accentColor }}
                className="text-4xl sm:text-5xl font-bold leading-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] break-words"
              >
                {displayTitle}
              </h1>

              {showCoupleFields && displayCouple && (
                <p
                  style={titleFontStyle}
                  className="text-2xl sm:text-3xl font-bold text-[#F5F7FA] break-words"
                >
                  {displayCouple}
                </p>
              )}

              {showBirthdayFields && (displayBirthdayName || displayAge) && (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1F3A3D]/85 border border-[#E8B86D]/55 text-xs font-bold text-[#F5F7FA]">
                  {displayBirthdayName && <span>{displayBirthdayName}</span>}
                  {displayBirthdayName && displayAge && <span className="text-[#E8B86D]">•</span>}
                  {displayAge && (
                    <span className="text-[#E8B86D]">
                      {isAr ? `العمر: ${displayAge}` : `Age ${displayAge}`}
                    </span>
                  )}
                </div>
              )}

              {displayHost && (
                <p className="text-xs sm:text-sm text-[#F5F7FA]/90 font-medium pt-1">
                  {displayHost}
                </p>
              )}
            </div>
          </section>

          {/* SCENE 2 — THE WINTER VILLAGE */}
          <section
            data-testid="wcv-scene-village"
            className="relative px-5 py-10 bg-gradient-to-b from-[#0E1B2E] to-[#132338] border-b border-[#E8B86D]/20"
          >
            <div className="rounded-3xl overflow-hidden border border-[#E8B86D]/35 shadow-2xl bg-[#101F33]">
              <div className="relative h-64 sm:h-80 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getSceneImage("village")}
                  alt={isAr ? "القرية الشتوية" : "The Winter Village"}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: getSceneCrop("village") }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101F33] via-transparent to-transparent" />
                <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-[#0E1B2E]/80 border border-[#E8B86D]/45 text-[10px] font-bold text-[#E8B86D]">
                  {isAr ? "02 • القرية الشتوية" : "02 • The Winter Village"}
                </span>
              </div>
              <div className="p-6 text-center space-y-3">
                <h2 style={titleFontStyle} className="text-2xl sm:text-3xl font-bold text-[#E8B86D]">
                  {isAr ? "أهلاً بكم في قريتنا المضيئة" : "Welcome to Our Glowing Village"}
                </h2>
                <p className="text-sm text-[#F5F7FA]/90 leading-relaxed whitespace-pre-line break-words">
                  {displayWelcome}
                </p>
                {displayCongrats && (
                  <p className="text-xs font-bold text-[#E8B86D] bg-[#1F3A3D]/55 border border-[#E8B86D]/30 rounded-xl px-4 py-2">
                    {displayCongrats}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* SCENE 3 — THE COZY BALCONY */}
          <section
            data-testid="wcv-scene-balcony"
            className="relative px-5 py-10 bg-[#1F3A3D]/35 border-b border-[#E8B86D]/20"
          >
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <span className="text-[10px] font-bold text-[#E8B86D] tracking-widest uppercase">
                  {isAr ? "03 • الشرفة الدافئة" : "03 • The Cozy Balcony"}
                </span>
                <h2 style={titleFontStyle} className="text-2xl sm:text-3xl font-bold text-[#F5F7FA]">
                  {isAr ? "رسالة من القلب" : "A Note from the Heart"}
                </h2>
              </div>

              <div className="relative rounded-3xl overflow-hidden border border-[#E8B86D]/40 bg-[#0E1B2E]/90 shadow-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 items-stretch">
                  <div className="relative h-60 sm:h-auto min-h-[240px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getSceneImage("balcony")}
                      alt={isAr ? "الشرفة الدافئة" : "Cozy Balcony"}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: getSceneCrop("balcony") }}
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-center gap-4 text-center sm:text-start">
                    {displayPersonalPhoto && (
                      <div className="mx-auto sm:mx-0 w-20 h-20 rounded-full overflow-hidden border-2 border-[#E8B86D] shadow-lg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={displayPersonalPhoto}
                          alt={displayTitle}
                          data-testid="wcv-custom-photo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-sm text-[#F5F7FA] leading-relaxed whitespace-pre-line break-words">
                      {displayInvitationMsg}
                    </p>
                    {displayDressCode && (
                      <div className="flex items-start gap-2 text-xs text-[#E8B86D] bg-[#1F3A3D]/60 border border-[#E8B86D]/30 rounded-xl p-2.5">
                        <Shirt className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{displayDressCode}</span>
                      </div>
                    )}
                    {displayInstructions && (
                      <div className="flex items-start gap-2 text-xs text-[#F5F7FA]/85 bg-[#13243B] border border-[#F5F7FA]/15 rounded-xl p-2.5">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E8B86D]" />
                        <span>{displayInstructions}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SCENE 4 — THE CLOCK TOWER (ANTIQUE GOLDEN CLOCKWORK COUNTDOWN) */}
          <section
            data-testid="wcv-scene-clock-tower"
            className="relative px-5 py-12 overflow-hidden border-b border-[#E8B86D]/25"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getSceneImage("clockTower")}
              alt={isAr ? "برج الساعة العتيق" : "Antique Clock Tower"}
              className="absolute inset-0 w-full h-full object-cover opacity-30"
              style={{ objectPosition: getSceneCrop("clockTower") }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0E1B2E]/90 via-[#0E1B2E]/75 to-[#0E1B2E]/95" />

            <div className="relative z-10 text-center space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F3A3D]/80 border border-[#E8B86D]/50 text-[10px] font-bold text-[#E8B86D]">
                <Clock className="w-3 h-3" />
                <span>{isAr ? "04 • برج الساعة الذهبي" : "04 • The Clock Tower"}</span>
              </span>

              <h2 style={titleFontStyle} className="text-2xl sm:text-3xl font-bold text-[#F5F7FA]">
                {isAr ? "نقترب من لحظة اللقاء" : "Counting Down to Our Moment"}
              </h2>

              {/* Antique Golden SVG Clock Dial */}
              <div className="mx-auto w-32 h-32 relative flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_0_24px_rgba(232,184,109,0.35)]">
                  <circle cx="60" cy="60" r="54" fill="#0B1626" fillOpacity="0.92" stroke="#E8B86D" strokeWidth="2.5" />
                  <circle cx="60" cy="60" r="46" fill="none" stroke="#E8B86D" strokeWidth="0.9" strokeDasharray="2 4" strokeOpacity="0.7" />
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <line
                      key={deg}
                      x1="60"
                      y1="12"
                      x2="60"
                      y2={deg % 90 === 0 ? "21" : "16"}
                      stroke="#E8B86D"
                      strokeWidth={deg % 90 === 0 ? "2.4" : "1.2"}
                      transform={`rotate(${deg} 60 60)`}
                    />
                  ))}
                  <line x1="60" y1="60" x2="60" y2="32" stroke="#F5F7FA" strokeWidth="3" strokeLinecap="round" transform={`rotate(${clockHrAngle} 60 60)`} />
                  <line x1="60" y1="60" x2="60" y2="22" stroke="#E8B86D" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${clockMinAngle} 60 60)`} />
                  <line x1="60" y1="64" x2="60" y2="17" stroke="#F5F7FA" strokeWidth="1" strokeLinecap="round" transform={`rotate(${clockSecAngle} 60 60)`} />
                  <circle cx="60" cy="60" r="3.8" fill="#E8B86D" />
                </svg>
              </div>

              {/* Countdown Readout Grid */}
              <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto" data-testid="wcv-countdown-grid">
                {[
                  { v: timeLeft.days, ar: "يوم", en: "Days" },
                  { v: timeLeft.hours, ar: "ساعة", en: "Hours" },
                  { v: timeLeft.minutes, ar: "دقيقة", en: "Min" },
                  { v: timeLeft.seconds, ar: "ثانية", en: "Sec" },
                ].map((unit) => (
                  <div
                    key={unit.en}
                    className="rounded-2xl bg-[#13243B]/90 border border-[#E8B86D]/45 py-3 px-1 shadow-inner"
                  >
                    <div className="text-xl sm:text-2xl font-black text-[#E8B86D] font-mono tabular-nums">
                      {String(unit.v).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-bold text-[#F5F7FA]/80 mt-0.5">
                      {isAr ? unit.ar : unit.en}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-[#F5F7FA]/75 font-mono" dir="ltr">
                {effectiveDateStr} · {effectiveTimeStr} ({effectiveTimezone})
              </p>
            </div>
          </section>

          {/* SCENE 5 — THE GOLDEN ENVELOPE (EVENT DETAILS & SEALED RSVP) */}
          <section
            data-testid="wcv-scene-envelope"
            className="relative px-5 py-10 bg-gradient-to-b from-[#0E1B2E] to-[#13243B] border-b border-[#E8B86D]/25 space-y-5"
          >
            <div className="text-center space-y-1">
              <span className="text-[10px] font-bold text-[#E8B86D]">
                {isAr ? "05 • الظرف الذهبي وتأكيد الحضور" : "05 • The Golden Envelope & RSVP"}
              </span>
              <h2 style={titleFontStyle} className="text-2xl sm:text-3xl font-bold text-[#F5F7FA]">
                {isAr ? "تفاصيل الأمسية وتأكيد الحضور" : "Event Details & RSVP"}
              </h2>
            </div>

            {/* Event details card */}
            <div className="rounded-3xl bg-[#F5F7FA] text-[#0E1B2E] p-5 border-2 border-[#E8B86D] shadow-2xl space-y-3">
              <div className="flex items-center gap-2.5 text-xs font-bold">
                <Calendar className="w-4 h-4 text-[#9B6F2B] shrink-0" />
                <span>{effectiveDateStr}</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-bold">
                <Clock className="w-4 h-4 text-[#9B6F2B] shrink-0" />
                <span>{effectiveTimeStr} ({effectiveTimezone})</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs font-bold">
                <MapPin className="w-4 h-4 text-[#9B6F2B] shrink-0 mt-0.5" />
                <span>
                  {displayVenue}
                  {displayAddress ? ` — ${displayAddress}` : ""}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E8B86D]/40 flex justify-center">
                <AddToCalendar
                  title={displayTitle}
                  description={displayInvitationMsg}
                  location={`${displayVenue} ${displayAddress}`.trim()}
                  startDateTime={calendarDateIso}
                />
              </div>
            </div>

            {/* Sealed Winter Envelope RSVP */}
            {!envelopeOpened && !rsvpSubmitted ? (
              <button
                type="button"
                data-testid="wcv-break-wax-seal-btn"
                onClick={() => setEnvelopeOpened(true)}
                className="group relative w-full rounded-3xl overflow-hidden border border-[#E8B86D]/55 shadow-2xl cursor-pointer text-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getSceneImage("envelope")}
                  alt={isAr ? "ظرف شمعي ذهبي" : "Wax-sealed envelope"}
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-700"
                  style={{ objectPosition: getSceneCrop("envelope") }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B2E]/90 via-[#0E1B2E]/35 to-transparent flex flex-col items-center justify-end p-5 gap-2">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#E8B86D] to-[#D4A04D] text-[#0E1B2E] text-xs font-extrabold shadow-lg">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{isAr ? "افتح الظرف لتأكيد حضورك" : "Open Sealed Envelope to RSVP"}</span>
                  </span>
                </div>
              </button>
            ) : rsvpSubmitted ? (
              <div
                data-testid="wcv-rsvp-confirmed"
                className="wcv-confirm-pop rounded-3xl bg-gradient-to-br from-[#1F3A3D] to-[#0E1B2E] border-2 border-[#E8B86D] p-6 text-center space-y-3 shadow-2xl"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-[#E8B86D]/20 border border-[#E8B86D] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-[#E8B86D]" />
                </div>
                <h3 style={titleFontStyle} className="text-2xl font-bold text-[#E8B86D]">
                  {rsvpAttending === "yes"
                    ? isAr
                      ? "تم تأكيد حضوركم بكل سرور"
                      : "Your Attendance Is Confirmed"
                    : isAr
                    ? "تم استلام ردكم مع أطيب التحيات"
                    : "Response Received with Warm Regards"}
                </h3>
                <p className="text-xs text-[#F5F7FA]/90">
                  {rsvpGuestName || displayGuest || (isAr ? "ضيفنا الكريم" : "Honored Guest")}
                  {rsvpAttending === "yes"
                    ? isAr
                      ? ` · عدد الضيوف: ${rsvpCount}`
                      : ` · Guests: ${rsvpCount}`
                    : ""}
                </p>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0B1626] border border-[#E8B86D]/45 font-mono text-xs text-[#E8B86D]">
                  <QrCode className="w-4 h-4" />
                  <span>{passCode}</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="text-[11px] underline text-[#F5F7FA]/75 hover:text-[#E8B86D] cursor-pointer"
                  >
                    {isAr ? "تعديل الرد" : "Edit Response"}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleRsvpSubmit}
                data-testid="wcv-rsvp-form"
                className="rounded-3xl bg-[#102036] border border-[#E8B86D]/50 p-5 space-y-3.5 shadow-2xl"
              >
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRsvpAttending("yes")}
                    className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      rsvpAttending === "yes"
                        ? "bg-[#E8B86D] text-[#0E1B2E] border-[#E8B86D]"
                        : "bg-[#0E1B2E] text-[#F5F7FA] border-[#F5F7FA]/20"
                    }`}
                  >
                    {isAr ? "سأحضر بإذن الله" : "Joyfully Attending"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpAttending("no")}
                    className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      rsvpAttending === "no"
                        ? "bg-[#1F3A3D] text-[#E8B86D] border-[#E8B86D]"
                        : "bg-[#0E1B2E] text-[#F5F7FA] border-[#F5F7FA]/20"
                    }`}
                  >
                    {isAr ? "أعتذر عن الحضور" : "Unable to Attend"}
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={rsvpGuestName}
                  onChange={(e) => setRsvpGuestName(e.target.value)}
                  placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                  data-testid="wcv-rsvp-name-input"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1B2E] border border-[#E8B86D]/35 text-xs text-[#F5F7FA] placeholder:text-[#F5F7FA]/45 focus:outline-none focus:border-[#E8B86D]"
                />

                {rsvpAttending === "yes" && (
                  <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#0E1B2E] border border-[#E8B86D]/35 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#F5F7FA]/90">
                      <Users className="w-3.5 h-3.5 text-[#E8B86D]" />
                      <span>{isAr ? "عدد الحاضرين" : "Number of Guests"}</span>
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={rsvpCount}
                      onChange={(e) => setRsvpCount(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                      className="w-16 text-center py-1 rounded-lg bg-[#1F3A3D] text-[#F5F7FA] font-bold border border-[#E8B86D]/40"
                    />
                  </div>
                )}

                <textarea
                  rows={2}
                  value={rsvpNote}
                  onChange={(e) => setRsvpNote(e.target.value)}
                  placeholder={isAr ? "كلمة أو تهنئة قصيرة (اختياري)" : "Warm note or wish (optional)"}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1B2E] border border-[#E8B86D]/35 text-xs text-[#F5F7FA] placeholder:text-[#F5F7FA]/45 focus:outline-none focus:border-[#E8B86D]"
                />

                <button
                  type="submit"
                  data-testid="wcv-rsvp-submit-btn"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8B86D] to-[#D4A04D] text-[#0E1B2E] font-extrabold text-xs cursor-pointer shadow-lg hover:brightness-105 transition"
                >
                  {isAr ? "تأكيد وإصدار بطاقة الدخول" : "Confirm RSVP & Issue Pass"}
                </button>
              </form>
            )}
          </section>

          {/* SCENE 6 — THE FESTIVE STREET (LOCATION MAP & ILLUMINATED WINDOW GALLERY) */}
          <section
            data-testid="wcv-scene-street"
            className="relative px-5 py-10 bg-[#0E1B2E] border-b border-[#E8B86D]/25 space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="text-[10px] font-bold text-[#E8B86D]">
                {isAr ? "06 • الشارع الاحتفالي" : "06 • The Festive Street"}
              </span>
              <h2 style={titleFontStyle} className="text-2xl sm:text-3xl font-bold text-[#F5F7FA]">
                {isAr ? "طريقك إلينا ونوافذ الذكريات" : "Directions & Illuminated Windows"}
              </h2>
            </div>

            {/* Street Map Route Card */}
            <div className="relative rounded-3xl overflow-hidden border border-[#E8B86D]/40 shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getSceneImage("street")}
                alt={isAr ? "الشارع الاحتفالي" : "Festive Street"}
                className="w-full h-52 object-cover"
                style={{ objectPosition: getSceneCrop("street") }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B2E] via-[#0E1B2E]/45 to-transparent flex flex-col justify-end p-5 gap-2.5">
                <div className="flex items-start gap-2">
                  <Compass className="w-4 h-4 text-[#E8B86D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-extrabold text-[#F5F7FA]">{displayVenue}</div>
                    {displayAddress && (
                      <div className="text-[11px] text-[#F5F7FA]/80">{displayAddress}</div>
                    )}
                  </div>
                </div>
                <a
                  href={effectiveMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="wcv-map-link"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#E8B86D] text-[#0E1B2E] text-xs font-extrabold hover:brightness-105 transition"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{isAr ? "فتح الموقع على خرائط Google" : "Open in Google Maps"}</span>
                </a>
              </div>
            </div>

            {/* Illuminated Village Windows Gallery */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#E8B86D]">
                <span>{isAr ? "معرض نوافذ القرية المضيئة" : "Illuminated Village Windows"}</span>
                <span className="text-[10px] text-[#F5F7FA]/70">
                  {settings.galleryWindows.length} {isAr ? "مشاهد" : "windows"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3" data-testid="wcv-windows-gallery">
                {settings.galleryWindows.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightbox(item)}
                    className="group relative rounded-t-full rounded-b-xl overflow-hidden border-2 border-[#E8B86D]/45 bg-[#13243B] aspect-[3/4] cursor-pointer shadow-[0_0_20px_rgba(232,184,109,0.12)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.src}
                      alt={item.caption}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ objectPosition: cropToObjectPos(item.crop) }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#0E1B2E]/95 to-transparent text-center">
                      <span className="text-[10px] font-bold text-[#F5F7FA] line-clamp-1">
                        {item.caption}
                      </span>
                    </div>
                    <span className="absolute top-3 end-3 w-6 h-6 rounded-full bg-[#0E1B2E]/70 text-[#E8B86D] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Maximize2 className="w-3 h-3" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* SCENE 7 — THE GRAND FINALE */}
          <section
            data-testid="wcv-scene-finale"
            className="relative min-h-[460px] flex flex-col justify-end text-center overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getSceneImage("finale")}
              alt={isAr ? "المشهد الختامي" : "The Grand Finale"}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ objectPosition: getSceneCrop("finale") }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B2E] via-[#0E1B2E]/50 to-[#0E1B2E]/25" />
            <SnowfallLayer light />

            <div className="relative z-20 p-6 sm:p-8 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F3A3D]/80 border border-[#E8B86D]/50 text-[10px] font-bold text-[#E8B86D]">
                <Snowflake className="w-3 h-3" />
                <span>{isAr ? "07 • الختام الساحر" : "07 • The Grand Finale"}</span>
              </span>
              <h2 style={titleFontStyle} className="text-3xl sm:text-4xl font-bold text-[#E8B86D]">
                {displayTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#F5F7FA]/95 leading-relaxed max-w-sm mx-auto break-words">
                {displayClosing}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="py-2.5 px-4 rounded-full bg-[#E8B86D] text-[#0E1B2E] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  {copiedKey === "share" ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>
                    {copiedKey === "share"
                      ? isAr
                        ? "تم نسخ الرابط"
                        : "Link Copied"
                      : isAr
                      ? "مشاركة الدعوة"
                      : "Share Invitation"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(typeof window !== "undefined" ? window.location.href : "", "copy")}
                  className="py-2.5 px-4 rounded-full bg-[#0E1B2E]/85 border border-[#E8B86D]/50 text-[#F5F7FA] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === "copy" ? <Check className="w-3.5 h-3.5 text-[#E8B86D]" /> : <Copy className="w-3.5 h-3.5 text-[#E8B86D]" />}
                  <span>{isAr ? "نسخ الرابط" : "Copy Link"}</span>
                </button>
              </div>
              <p className="text-[10px] text-[#F5F7FA]/60 pt-2">
                INVAILIX • Winter Carousel Village
              </p>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* PERSONALIZATION & MEDIA STUDIO DRAWER (PORTAL)                   */}
      {/* ================================================================ */}
      {mounted &&
        showEditor &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-end"
            onClick={() => setShowEditor(false)}
          >
            <div
              dir={isAr ? "rtl" : "ltr"}
              onClick={(e) => e.stopPropagation()}
              data-testid="wcv-editor-drawer"
              className="w-full max-w-md h-full bg-[#0E1B2E] border-s border-[#E8B86D]/45 text-[#F5F7FA] overflow-y-auto p-5 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E8B86D]/25 pb-3">
                <h3 style={titleFontStyle} className="text-2xl font-bold text-[#E8B86D]">
                  {isAr ? "تخصيص قرية الثلج والدوّامة" : "Customize Winter Village"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="w-9 h-9 rounded-full bg-[#13243B] border border-[#E8B86D]/35 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {uploadError && (
                <div className="rounded-xl bg-red-950/60 border border-red-400/50 p-3 text-xs text-red-200">
                  {uploadError}
                </div>
              )}

              {/* Occasion Type */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#E8B86D]">
                  {isAr ? "نوع المناسبة" : "Event Type"}
                </label>
                <select
                  value={settings.eventType}
                  onChange={(e) => persistSettings({ ...settings, eventType: e.target.value as WcvOccasionType })}
                  className="w-full px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/35 text-xs text-[#F5F7FA]"
                >
                  {OCCASION_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>{isAr ? o.ar : o.en}</option>
                  ))}
                </select>
              </div>

              {/* Core Editable Fields */}
              <div className="grid grid-cols-1 gap-2.5 text-xs">
                <input
                  value={settings.eventTitle}
                  onChange={(e) => persistSettings({ ...settings, eventTitle: e.target.value })}
                  placeholder={isAr ? "عنوان المناسبة" : "Event Title"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.hostName}
                  onChange={(e) => persistSettings({ ...settings, hostName: e.target.value })}
                  placeholder={isAr ? "اسم المضيف / الداعي" : "Host Name"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.guestName}
                  onChange={(e) => persistSettings({ ...settings, guestName: e.target.value })}
                  placeholder={isAr ? "اسم الضيف (اختياري للمعاينة)" : "Guest Name (optional preview)"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />

                {showBirthdayFields && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={settings.birthdayName}
                      onChange={(e) => persistSettings({ ...settings, birthdayName: e.target.value })}
                      placeholder={isAr ? "اسم صاحب الميلاد" : "Birthday Name"}
                      className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                    />
                    <input
                      value={settings.age}
                      onChange={(e) => persistSettings({ ...settings, age: e.target.value })}
                      placeholder={isAr ? "العمر" : "Age"}
                      className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                    />
                  </div>
                )}

                {showCoupleFields && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={settings.groomName}
                      onChange={(e) => persistSettings({ ...settings, groomName: e.target.value })}
                      placeholder={isAr ? "الاسم الأول / العريس" : "Partner / Groom"}
                      className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                    />
                    <input
                      value={settings.brideName}
                      onChange={(e) => persistSettings({ ...settings, brideName: e.target.value })}
                      placeholder={isAr ? "الاسم الثاني / العروس" : "Partner / Bride"}
                      className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={settings.date}
                    onChange={(e) => persistSettings({ ...settings, date: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                  />
                  <input
                    type="time"
                    value={settings.time}
                    onChange={(e) => persistSettings({ ...settings, time: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                  />
                </div>

                <select
                  value={settings.timezone}
                  onChange={(e) => persistSettings({ ...settings, timezone: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                >
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>

                <input
                  value={settings.venue}
                  onChange={(e) => persistSettings({ ...settings, venue: e.target.value })}
                  placeholder={isAr ? "المكان / القاعة" : "Venue"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.address}
                  onChange={(e) => persistSettings({ ...settings, address: e.target.value })}
                  placeholder={isAr ? "العنوان / المدينة" : "Address / City"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.mapUrl}
                  onChange={(e) => persistSettings({ ...settings, mapUrl: e.target.value })}
                  placeholder={isAr ? "رابط خرائط Google" : "Google Maps URL"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <textarea
                  rows={2}
                  value={settings.welcomeMessage}
                  onChange={(e) => persistSettings({ ...settings, welcomeMessage: e.target.value })}
                  placeholder={isAr ? "الرسالة الترحيبية" : "Welcome Message"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <textarea
                  rows={2}
                  value={settings.invitationMessage}
                  onChange={(e) => persistSettings({ ...settings, invitationMessage: e.target.value })}
                  placeholder={isAr ? "نص الدعوة" : "Invitation Message"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.congratsMessage}
                  onChange={(e) => persistSettings({ ...settings, congratsMessage: e.target.value })}
                  placeholder={isAr ? "عبارة التهنئة (اختياري)" : "Congratulations Message (optional)"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <textarea
                  rows={2}
                  value={settings.closingMessage}
                  onChange={(e) => persistSettings({ ...settings, closingMessage: e.target.value })}
                  placeholder={isAr ? "الرسالة الختامية" : "Closing Message"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.dressCode}
                  onChange={(e) => persistSettings({ ...settings, dressCode: e.target.value })}
                  placeholder={isAr ? "قواعد اللباس (اختياري)" : "Dress Code (optional)"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
                <input
                  value={settings.instructions}
                  onChange={(e) => persistSettings({ ...settings, instructions: e.target.value })}
                  placeholder={isAr ? "تعليمات إضافية (اختياري)" : "Additional Instructions (optional)"}
                  className="px-3 py-2 rounded-xl bg-[#13243B] border border-[#E8B86D]/30"
                />
              </div>

              {/* Media Customization Section */}
              <div className="space-y-3 border-t border-[#E8B86D]/25 pt-4">
                <h4 className="text-xs font-extrabold text-[#E8B86D] inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isAr ? "إدارة الصور والفيديو المخصصة" : "Custom Media Studio"}</span>
                </h4>

                {/* Personal photo & custom video */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="cursor-pointer py-2 px-2.5 rounded-xl bg-[#1F3A3D] border border-[#E8B86D]/45 text-[10.5px] font-bold text-center flex items-center justify-center gap-1">
                    <Upload className="w-3 h-3 text-[#E8B86D]" />
                    <span>{isAr ? "صورة شخصية" : "Personal Photo"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => void handlePersonalPhotoUpload(e.target.files?.[0] || null)}
                    />
                  </label>
                  <label className="cursor-pointer py-2 px-2.5 rounded-xl bg-[#1F3A3D] border border-[#E8B86D]/45 text-[10.5px] font-bold text-center flex items-center justify-center gap-1">
                    <Film className="w-3 h-3 text-[#E8B86D]" />
                    <span>{isAr ? "فيديو مخصص" : "Custom Video"}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={(e) => handleCustomVideoUpload(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                {/* Replace any individual scene + crop */}
                <div className="space-y-2">
                  {SCENE_LABELS.map((sc) => (
                    <div key={sc.key} className="flex items-center justify-between gap-2 bg-[#13243B] border border-[#E8B86D]/20 rounded-xl p-2">
                      <span className="text-[11px] font-semibold truncate">{isAr ? sc.ar : sc.en}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <select
                          aria-label="Crop position"
                          value={settings.sceneCrops[sc.key] || "center"}
                          onChange={(e) =>
                            persistSettings({
                              ...settings,
                              sceneCrops: { ...settings.sceneCrops, [sc.key]: e.target.value as CropFocus },
                            })
                          }
                          className="bg-[#0E1B2E] border border-[#E8B86D]/30 rounded-lg text-[10px] px-1.5 py-1"
                        >
                          <option value="top">{isAr ? "أعلى" : "Top"}</option>
                          <option value="center">{isAr ? "وسط" : "Center"}</option>
                          <option value="bottom">{isAr ? "أسفل" : "Bottom"}</option>
                        </select>
                        <label className="cursor-pointer p-1.5 rounded-lg bg-[#1F3A3D] border border-[#E8B86D]/40 text-[#E8B86D]">
                          <Upload className="w-3 h-3" />
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => void handleSceneImageUpload(sc.key, e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Manage gallery windows: add / reorder / remove */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#E8B86D] inline-flex items-center gap-1">
                      <Crop className="w-3 h-3" />
                      <span>{isAr ? "نوافذ المعرض" : "Gallery Windows"}</span>
                    </span>
                    <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[#E8B86D] text-[#0E1B2E] text-[10px] font-extrabold inline-flex items-center gap-1">
                      <Plus className="w-3 h-3" />
                      <span>{isAr ? "إضافة صورة" : "Add Photo"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleAddGalleryWindow(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                  {settings.galleryWindows.map((g, idx) => (
                    <div key={g.id} className="flex items-center gap-2 bg-[#13243B] border border-[#E8B86D]/20 rounded-xl p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={g.src} alt={g.caption} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <span className="flex-1 text-[10.5px] truncate">{g.caption}</span>
                      <button type="button" onClick={() => moveGalleryItem(idx, -1)} className="p-1 text-[#E8B86D] cursor-pointer"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => moveGalleryItem(idx, 1)} className="p-1 text-[#E8B86D] cursor-pointer"><ArrowDown className="w-3 h-3" /></button>
                      <button type="button" onClick={() => removeGalleryItem(g.id)} className="p-1 text-red-400 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleRestoreDefaults}
                  className="w-full py-2.5 rounded-xl bg-[#13243B] hover:bg-[#1B314E] border border-[#E8B86D]/45 text-xs font-bold text-[#E8B86D] cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? "استعادة الوسائط الافتراضية" : "Restore Original Media"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Lightbox Portal */}
      {mounted &&
        lightbox &&
        createPortal(
          <div
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[95] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div onClick={(e) => e.stopPropagation()} className="relative max-w-md w-full space-y-3 text-center">
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="absolute -top-10 end-0 w-9 h-9 rounded-full bg-[#13243B] border border-[#E8B86D]/50 text-[#F5F7FA] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.src}
                alt={lightbox.caption}
                className="w-full max-h-[75vh] object-contain rounded-2xl border border-[#E8B86D]/45"
              />
              <p className="text-sm font-bold text-[#E8B86D]">{lightbox.caption}</p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
