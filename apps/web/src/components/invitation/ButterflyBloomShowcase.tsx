"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
  Navigation,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Users,
  X,
  Globe,
  Plus,
  ShieldCheck,
  Eye,
  EyeOff,
  Maximize2,
  Grid2x2,
  Star,
  MapPin,
  Clock,
  CalendarDays,
  BookOpen,
  Info,
  Heart,
  ChevronLeft,
  ChevronRight,
  Lock,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export type BbOccasionType =
  | "success"
  | "graduation"
  | "birthday"
  | "honoring"
  | "reception"
  | "ladies_event"
  | "special"
  | "custom";

export type BbGender = "female" | "male";

export type BbPrivacyMode = "all" | "custom_only" | "no_people";

export type BbCropFocus = "center" | "top" | "bottom";

export type BbSceneKey =
  | "bud"
  | "arch"
  | "hostess"
  | "lotusStage"
  | "memories"
  | "waterfall"
  | "letter"
  | "grandBloom";

export interface BbProgramStation {
  id: string;
  title: string;
  time: string;
  visible: boolean;
}

export interface BbMemoryPhoto {
  id: string;
  src: string;
  caption: string;
  crop: BbCropFocus;
  isPrimary?: boolean;
}

export interface BbRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface ButterflyBloomShowcaseProps {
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
  addressAr?: string;
  addressEn?: string;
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
  maxCompanions?: number;
  isPreview?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void | Promise<void>;
  onRsvpSubmit?: (payload: BbRsvpPayload) => void | Promise<void>;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

interface BbPersonalization {
  occasionType: BbOccasionType;
  gender: BbGender;
  customOccasionTitle: string;
  honoreeName: string;
  guestName: string;
  // Graduation fields
  university: string;
  major: string;
  graduationYear: string;
  degree: string;
  // Birthday fields
  age: string;
  birthDate: string;
  showAge: boolean;
  // Honoring fields
  achievement: string;
  organizer: string;
  // Success fields
  stage: string;
  congratsPhrase: string;
  // Texts
  introPhrase: string;
  sublinePhrase: string;
  invitationText: string;
  hostsText: string;
  instructions: string;
  extraNotes: string;
  closingText: string;
  // Event metadata
  eventDate: string;
  timezone: string;
  venue: string;
  city: string;
  address: string;
  arrivalInstructions: string;
  mapUrl: string;
  // Program
  stations: BbProgramStation[];
  // Media & Privacy
  privacyMode: BbPrivacyMode;
  sceneOverrides: Partial<Record<BbSceneKey, string>>;
  memories: BbMemoryPhoto[];
  // Settings
  enableWishes: boolean;
  reduceMotionManual: boolean;
  classicGallery: boolean;
  sections: {
    showCountdown: boolean;
    showMemories: boolean;
    showPath: boolean;
    showLetter: boolean;
    showRoute: boolean;
    showWish: boolean;
  };
}

const DEFAULT_SCENES: Record<BbSceneKey, string> = {
  bud: "/images/templates/celebration-joy-butterfly-bloom/01-butterfly-bud.webp",
  arch: "/images/templates/celebration-joy-butterfly-bloom/02-butterfly-arch.webp",
  hostess: "/images/templates/celebration-joy-butterfly-bloom/03-hostess.webp",
  lotusStage: "/images/templates/celebration-joy-butterfly-bloom/04-lotus-stage.webp",
  memories: "/images/templates/celebration-joy-butterfly-bloom/05-cake-friends.webp",
  waterfall: "/images/templates/celebration-joy-butterfly-bloom/06-waterfall.webp",
  letter: "/images/templates/celebration-joy-butterfly-bloom/07-botanical-letter.webp",
  grandBloom: "/images/templates/celebration-joy-butterfly-bloom/08-grand-bloom.webp",
};

const DEFAULT_VIDEO = "/videos/themes/reel_butterfly_bloom.mp4";

const OCCASION_OPTIONS: Array<{ id: BbOccasionType; ar: string; en: string }> = [
  { id: "success", ar: "حفل نجاح", en: "Success Celebration" },
  { id: "graduation", ar: "حفل تخرج", en: "Graduation" },
  { id: "birthday", ar: "عيد ميلاد", en: "Birthday" },
  { id: "honoring", ar: "حفل تكريم", en: "Honoring Gala" },
  { id: "reception", ar: "حفل استقبال", en: "Reception" },
  { id: "ladies_event", ar: "احتفال نسائي", en: "Ladies Evening" },
  { id: "special", ar: "مناسبة خاصة", en: "Special Occasion" },
  { id: "custom", ar: "مناسبة مخصصة", en: "Custom Event" },
];

const SCENE_LABELS: Array<{ key: BbSceneKey; ar: string; en: string }> = [
  { key: "bud", ar: "الزهرة والفراشة (الافتتاحية)", en: "Butterfly & Bud" },
  { key: "arch", ar: "بوابة الفراشة الزجاجية", en: "Glass Butterfly Arch" },
  { key: "hostess", ar: "صورة صاحبة المناسبة", en: "Honoree Portrait" },
  { key: "lotusStage", ar: "مسرح زهرة اللوتس", en: "Lotus Stage" },
  { key: "memories", ar: "أجنحة الذكريات (الكعكة والضيوف)", en: "Memory Wings Photo" },
  { key: "waterfall", ar: "الشلال النباتي", en: "Botanical Waterfall" },
  { key: "letter", ar: "بطاقة الدعوة النباتية", en: "Botanical Letter" },
  { key: "grandBloom", ar: "الحديقة الختامية", en: "Grand Bloom Hall" },
];

const TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/London",
];

// Deterministic petal & crystal-speck coordinates (zero Math.random for SSR/hydration safety)
const PETALS = [
  { x: 12, y: 18, r: -28, s: 0.9, d: 0.1 },
  { x: 86, y: 20, r: 32, s: 1.0, d: 0.25 },
  { x: 20, y: 78, r: -14, s: 0.85, d: 0.4 },
  { x: 82, y: 74, r: 22, s: 0.95, d: 0.15 },
  { x: 50, y: 10, r: 8, s: 0.8, d: 0.35 },
  { x: 34, y: 32, r: -42, s: 0.72, d: 0.5 },
  { x: 68, y: 30, r: 44, s: 0.78, d: 0.2 },
  { x: 15, y: 48, r: -18, s: 0.75, d: 0.45 },
  { x: 88, y: 50, r: 16, s: 0.8, d: 0.3 },
];

const FINALE_FLUTTERERS = [
  { x: 18, y: 28, size: 28, dur: 7.5, delay: 0 },
  { x: 78, y: 22, size: 24, dur: 8.8, delay: 1.2 },
  { x: 50, y: 16, size: 32, dur: 9.2, delay: 0.6 },
  { x: 32, y: 42, size: 20, dur: 7.0, delay: 2.0 },
  { x: 70, y: 40, size: 22, dur: 8.4, delay: 1.6 },
  { x: 86, y: 58, size: 18, dur: 7.9, delay: 0.9 },
];

function sanitizeUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return null;
}

/** Custom translucent crystal butterfly SVG — zero emojis, independent vector wings */
function CrystalButterflySvg({
  className = "",
  wingSpread = 1,
  colorIntensity = 1,
  flap = true,
  reduced = false,
}: {
  className?: string;
  wingSpread?: number;
  colorIntensity?: number; // 0 = muted silver outline, 1 = vibrant violet/lilac/blush
  flap?: boolean;
  reduced?: boolean;
}) {
  const c = Math.max(0, Math.min(1, colorIntensity));
  const topFill =
    c < 0.05
      ? "rgba(220,206,247,0.14)"
      : `rgba(${Math.round(201 - c * 32)}, ${Math.round(166 - c * 22)}, ${Math.round(232 + c * 15)}, ${0.22 + c * 0.56})`;
  const lowFill =
    c < 0.05
      ? "rgba(220,206,247,0.09)"
      : `rgba(${Math.round(241 - c * 8)}, ${Math.round(167 + (1 - c) * 25)}, ${Math.round(203 + c * 10)}, ${0.18 + c * 0.52})`;
  const strokeColor = c < 0.1 ? "#C9A6E888" : "#FFF8F3";

  return (
    <svg
      viewBox="0 0 120 96"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Left Wings */}
      <g
        style={{
          transformOrigin: "60px 48px",
          transform: `scaleX(${wingSpread})`,
          animation: flap && !reduced ? "bbWingLeft 3.4s ease-in-out infinite" : undefined,
        }}
      >
        <path
          d="M58 46 C46 18, 12 6, 8 24 C5 38, 22 48, 56 50 Z"
          fill={topFill}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <path
          d="M56 50 C34 52, 16 64, 22 78 C28 90, 48 80, 58 56 Z"
          fill={lowFill}
          stroke={strokeColor}
          strokeWidth="1.1"
        />
        <path d="M52 44 C38 30, 22 24, 16 26" stroke="#DCCEF7" strokeOpacity={0.35 + c * 0.5} strokeWidth="0.7" />
        <circle cx="24" cy="27" r="2" fill="#FFF8F3" fillOpacity={0.25 + c * 0.65} />
        <circle cx="32" cy="69" r="1.6" fill="#F1A7CB" fillOpacity={0.2 + c * 0.7} />
      </g>
      {/* Right Wings */}
      <g
        style={{
          transformOrigin: "60px 48px",
          transform: `scaleX(${wingSpread})`,
          animation: flap && !reduced ? "bbWingRight 3.4s ease-in-out infinite" : undefined,
        }}
      >
        <path
          d="M62 46 C74 18, 108 6, 112 24 C115 38, 98 48, 64 50 Z"
          fill={topFill}
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <path
          d="M64 50 C86 52, 104 64, 98 78 C92 90, 72 80, 62 56 Z"
          fill={lowFill}
          stroke={strokeColor}
          strokeWidth="1.1"
        />
        <path d="M68 44 C82 30, 98 24, 104 26" stroke="#DCCEF7" strokeOpacity={0.35 + c * 0.5} strokeWidth="0.7" />
        <circle cx="96" cy="27" r="2" fill="#FFF8F3" fillOpacity={0.25 + c * 0.65} />
        <circle cx="88" cy="69" r="1.6" fill="#F1A7CB" fillOpacity={0.2 + c * 0.7} />
      </g>
      {/* Body & Antennae */}
      <path d="M59 30 C56 22, 52 17, 48 15" stroke="#FFF8F3" strokeOpacity="0.8" strokeWidth="1" strokeLinecap="round" />
      <path d="M61 30 C64 22, 68 17, 72 15" stroke="#FFF8F3" strokeOpacity="0.8" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="60" cy="49" rx="2.6" ry="17" fill="#542B78" stroke="#FFF8F3" strokeWidth="0.8" />
    </svg>
  );
}

/** Decorative SVG lotus petal layer for the Blooming Countdown */
function LotusBloomRing({
  count,
  radius,
  openRatio,
  fill,
  stroke,
  offsetDeg = 0,
}: {
  count: number;
  radius: number;
  openRatio: number; // 0.25 (bud) -> 1 (full bloom)
  fill: string;
  stroke: string;
  offsetDeg?: number;
}) {
  const spread = 0.55 + openRatio * 0.45;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const angle = offsetDeg + (360 / count) * i;
        return (
          <path
            key={i}
            d={`M0 0 C${-radius * 0.34} ${-radius * 0.45}, ${-radius * 0.28} ${-radius * 0.9}, 0 ${-radius * spread} C${radius * 0.28} ${-radius * 0.9}, ${radius * 0.34} ${-radius * 0.45}, 0 0 Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth="0.9"
            transform={`rotate(${angle})`}
          />
        );
      })}
    </g>
  );
}

export function ButterflyBloomShowcase({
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
  cityAr,
  cityEn,
  addressAr,
  addressEn,
  mapUrl,
  eventDate,
  timezone = "Asia/Riyadh",
  guestNameProp,
  birthdayNameProp,
  ageLabelAr,
  ageLabelEn,
  closingMessageAr,
  closingMessageEn,
  dressCodeAr,
  dressCodeEn,
  notesAr,
  notesEn,
  customPhotoUrl,
  heroVideoUrl,
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  maxCompanions = 3,
  isPreview = true,
  onToggleLocale,
  onRsvpConfirm,
  onRsvpSubmit,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
}: ButterflyBloomShowcaseProps) {
  const [lang, setLang] = useState<"ar" | "en">(locale);
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => {
    setLang(locale);
  }, [locale]);

  const storageKey = `invailix:celebration-joy-v2:${storageScope}`;

  const defaultOccasionType: BbOccasionType = useMemo(() => {
    const t = `${titleAr} ${titleEn} ${headlineAr} ${headlineEn}`.toLowerCase();
    if (/(تخرج|graduation)/.test(t)) return "graduation";
    if (/(ميلاد|birthday)/.test(t)) return "birthday";
    if (/(تكريم|honor|award)/.test(t)) return "honoring";
    if (/(نجاح|success)/.test(t)) return "success";
    return "ladies_event";
  }, [titleAr, titleEn, headlineAr, headlineEn]);

  const buildDefaults = useCallback((): BbPersonalization => {
    const cleanHonoree =
      (isAr ? birthdayNameProp || headlineAr : birthdayNameProp || headlineEn) ||
      (isPreview ? (isAr ? "ليان" : "Layan") : "");
    return {
      occasionType: defaultOccasionType,
      gender: "female",
      customOccasionTitle: isPreview
        ? isAr
          ? "حكاية فراشة"
          : "Butterfly Bloom"
        : "",
      honoreeName: cleanHonoree,
      guestName: guestNameProp || "",
      university: isPreview ? (isAr ? "جامعة الملك سعود" : "King Saud University") : "",
      major: isPreview ? (isAr ? "العمارة والتصميم" : "Architecture & Design") : "",
      graduationYear: "2027",
      degree: isPreview ? (isAr ? "درجة البكالوريوس" : "Bachelor's Degree") : "",
      age: (isAr ? ageLabelAr : ageLabelEn) || "",
      birthDate: "",
      showAge: Boolean(ageLabelAr || ageLabelEn),
      achievement: isPreview ? (isAr ? "التميّز والإبداع" : "Excellence & Distinction") : "",
      organizer: isPreview ? (isAr ? "مؤسسة الأفق" : "Horizon Foundation") : "",
      stage: isPreview ? (isAr ? "المرحلة الجامعية" : "University Stage") : "",
      congratsPhrase: isAr
        ? "ألف مبارك هذا الإنجاز المضيء"
        : "Warmest congratulations on this shining milestone",
      introPhrase: isAr ? "بكل الحب" : "With love",
      sublinePhrase: isAr
        ? "في ليلة تتفتح فيها الأمنيات"
        : "On an evening where wishes bloom",
      invitationText:
        (isAr ? poemAr : poemEn) ||
        (isPreview
          ? isAr
            ? "هناك فرحة تنتظر أن تتفتح... نتشرف بدعوتكم لمشاركتنا أمسية تزدان بالزهور والأمنيات"
            : "A joy awaits to bloom — we warmly invite you to share an evening blossoming with wishes."
          : ""),
      hostsText:
        (isAr ? hostsAr : hostsEn) ||
        (isPreview
          ? isAr
            ? "بكل الحب من عائلتنا الكريمة"
            : "With love from our family"
          : ""),
      instructions:
        (isAr ? dressCodeAr : dressCodeEn) ||
        (isPreview
          ? isAr
            ? "إطلالة مسائية أنيقة بدرجات الليلكي أو العاجي أو الزمردي"
            : "Evening attire in lilac, pearl ivory, or emerald tones"
          : ""),
      extraNotes: (isAr ? notesAr : notesEn) || "",
      closingText:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr ? "كل فرحة تزهر بوجودكم" : "Every joy blossoms with your presence"),
      eventDate: eventDate || "2027-06-18T19:00:00.000Z",
      timezone: timezone || "Asia/Riyadh",
      venue:
        (isAr ? venueAr : venueEn) ||
        (isPreview
          ? isAr
            ? "الحديقة الزجاجية الكبرى"
            : "Grand Glass Botanical Conservatory"
          : ""),
      city: (isAr ? cityAr : cityEn) || (isPreview ? (isAr ? "الرياض" : "Riyadh") : ""),
      address:
        (isAr ? addressAr : addressEn) ||
        (isPreview ? (isAr ? "حي السفارات · الرياض" : "Diplomatic Quarter · Riyadh") : ""),
      arrivalInstructions: isAr
        ? "المدخل الشمالي عبر بوابة الحديقة الزجاجية — تتوفر خدمة صف السيارات"
        : "North entrance via the Glass Conservatory Gate — valet parking available",
      mapUrl: mapUrl || "",
      stations: [
        { id: "st-1", title: isAr ? "الاستقبال والترحيب" : "Welcome Reception", time: "19:30", visible: true },
        { id: "st-2", title: isAr ? "لحظة التتويج وتفتح الأمنيات" : "Feature Moment & Wishes", time: "20:30", visible: true },
        { id: "st-3", title: isAr ? "العشاء والضيافة" : "Dinner & Hospitality", time: "21:30", visible: true },
        { id: "st-4", title: isAr ? "الختام وتوزيع التذكارات" : "Grand Bloom Farewell", time: "22:45", visible: true },
      ],
      privacyMode: "all",
      sceneOverrides: customPhotoUrl ? { hostess: customPhotoUrl } : {},
      memories: customPhotoUrl
        ? [
            {
              id: "bb-mem-primary",
              src: customPhotoUrl,
              caption: isAr ? "لحظة لا تُنسى" : "Unforgettable Moment",
              crop: "center",
              isPrimary: true,
            },
          ]
        : isPreview
        ? [
            {
              id: "bb-mem-1",
              src: DEFAULT_SCENES.memories,
              caption: isAr ? "أوقات تفيض بالبهجة" : "Moments filled with joy",
              crop: "center",
              isPrimary: true,
            },
            {
              id: "bb-mem-2",
              src: DEFAULT_SCENES.hostess,
              caption: isAr ? "تألق تحت أجنحة النور" : "Glowing beneath crystal wings",
              crop: "top",
              isPrimary: false,
            },
          ]
        : [],
      enableWishes: true,
      reduceMotionManual: false,
      classicGallery: false,
      sections: {
        showCountdown: true,
        showMemories: true,
        showPath: true,
        showLetter: true,
        showRoute: true,
        showWish: true,
      },
    };
  }, [
    isAr,
    isPreview,
    defaultOccasionType,
    birthdayNameProp,
    headlineAr,
    headlineEn,
    guestNameProp,
    ageLabelAr,
    ageLabelEn,
    poemAr,
    poemEn,
    hostsAr,
    hostsEn,
    dressCodeAr,
    dressCodeEn,
    notesAr,
    notesEn,
    closingMessageAr,
    closingMessageEn,
    eventDate,
    timezone,
    venueAr,
    venueEn,
    cityAr,
    cityEn,
    addressAr,
    addressEn,
    mapUrl,
    customPhotoUrl,
  ]);

  const [data, setData] = useState<BbPersonalization>(buildDefaults);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  // Respect system prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const reducedMotion = systemReducedMotion || data.reduceMotionManual;

  // Hydrate scoped localStorage draft (never overwrite live published invitations)
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!disableLocalDraftOverwrite) {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<BbPersonalization>;
          setData((prev) => ({
            ...prev,
            ...parsed,
            sections: { ...prev.sections, ...(parsed.sections || {}) },
            sceneOverrides: { ...prev.sceneOverrides, ...(parsed.sceneOverrides || {}) },
            memories: Array.isArray(parsed.memories) ? parsed.memories : prev.memories,
            stations: Array.isArray(parsed.stations) ? parsed.stations : prev.stations,
          }));
        }
      } catch {
        // Ignore corrupted draft
      }
    }
    setHydrated(true);
  }, [storageKey, disableLocalDraftOverwrite]);

  useEffect(() => {
    if (!hydrated || disableLocalDraftOverwrite || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // Ignore quota exceeded
    }
  }, [data, hydrated, disableLocalDraftOverwrite, storageKey]);

  // Privacy helpers: strictly exclude personal/people images & video with people in `no_people` mode
  const isNoPeople = data.privacyMode === "no_people";
  const allowOriginalVideo = data.privacyMode === "all";
  const hasCustomVideo = Boolean(
    heroVideoUrl && heroVideoUrl !== DEFAULT_VIDEO && !heroVideoUrl.includes("reel_celebration_joy")
  );
  const canShowVideo = hasCustomVideo || allowOriginalVideo;
  const resolvedVideoSrc = hasCustomVideo ? heroVideoUrl : allowOriginalVideo ? DEFAULT_VIDEO : null;

  const getScene = useCallback(
    (key: BbSceneKey): string => {
      if (isNoPeople && (key === "hostess" || key === "memories")) {
        return DEFAULT_SCENES.arch;
      }
      return data.sceneOverrides[key] || DEFAULT_SCENES[key];
    },
    [data.sceneOverrides, isNoPeople]
  );

  // Journey stage: "awaken" -> "video" -> "canvas"
  const [stage, setStage] = useState<"awaken" | "video" | "canvas">("awaken");
  const [awakening, setAwakening] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 40 });

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const handleAwaken = () => {
    if (awakening) return;
    setAwakening(true);
    const delay = reducedMotion ? 100 : 820;
    window.setTimeout(() => {
      if (canShowVideo && resolvedVideoSrc) {
        setStage("video");
      } else {
        setStage("canvas");
      }
      setAwakening(false);
    }, delay);
  };

  const handleSkipIntro = () => {
    setAwakening(false);
    setStage("canvas");
  };

  const handleReplay = () => {
    if (canShowVideo && resolvedVideoSrc) {
      setStage("video");
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
    } else {
      setStage("awaken");
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  // Real-time countdown & bloom progression (tied to real time window + timezone)
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [windowStartMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = useMemo(() => {
    const parsed = new Date(data.eventDate).getTime();
    return Number.isFinite(parsed) ? parsed : Date.now() + 86_400_000 * 14;
  }, [data.eventDate]);

  const remainingMs = Math.max(0, targetMs - nowMs);
  const reachedZero = remainingMs === 0;
  const days = Math.floor(remainingMs / 86_400_000);
  const hours = Math.floor((remainingMs / 3_600_000) % 24);
  const minutes = Math.floor((remainingMs / 60_000) % 60);
  const seconds = Math.floor((remainingMs / 1000) % 60);

  // Visual lotus opening ratio tied to proximity of event (25% far -> 100% at event)
  const bloomProgress = useMemo(() => {
    if (reachedZero) return 1;
    const total = Math.max(86_400_000, Math.min(86_400_000 * 90, targetMs - windowStartMs));
    const ratio = 1 - Math.min(1, remainingMs / total);
    return 0.25 + ratio * 0.75;
  }, [reachedZero, remainingMs, targetMs, windowStartMs]);

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-SA-u-nu-latn" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: data.timezone || "Asia/Riyadh",
      }).format(new Date(targetMs));
    } catch {
      return data.eventDate;
    }
  }, [isAr, targetMs, data.timezone, data.eventDate]);

  const formattedTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-SA-u-nu-latn" : "en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: data.timezone || "Asia/Riyadh",
      }).format(new Date(targetMs));
    } catch {
      return "";
    }
  }, [isAr, targetMs, data.timezone]);

  // Dynamic occasion-specific copy helper (supports gender grammar!)
  const occasionSummary = useMemo(() => {
    const isFemale = data.gender === "female";
    switch (data.occasionType) {
      case "graduation":
        return {
          title: isAr ? (isFemale ? "حفل تخرجها" : "حفل تخرجه") : "Graduation Celebration",
          line: [data.degree, data.major, data.university, data.graduationYear]
            .filter(Boolean)
            .join(" · "),
        };
      case "birthday":
        return {
          title: isAr ? (isFemale ? "عيد ميلادها" : "عيد ميلاده") : "Birthday Celebration",
          line: data.showAge && data.age ? (isAr ? `تحتفل بعامها ${data.age}` : `Celebrating ${data.age}`) : "",
        };
      case "honoring":
        return {
          title: isAr ? "حفل تكريم" : "Honoring Gala",
          line: [data.achievement, data.organizer].filter(Boolean).join(" · "),
        };
      case "success":
        return {
          title: isAr ? "حفل نجاح" : "Success Celebration",
          line: [data.stage, data.congratsPhrase].filter(Boolean).join(" · "),
        };
      case "reception":
        return {
          title: isAr ? "حفل استقبال" : "Reception Evening",
          line: data.hostsText,
        };
      case "ladies_event":
        return {
          title: isAr ? "احتفال نسائي فاخر" : "Ladies Evening Celebration",
          line: data.sublinePhrase,
        };
      case "custom":
        return {
          title: data.customOccasionTitle || (isAr ? "مناسبة خاصة" : "Special Event"),
          line: data.sublinePhrase,
        };
      default:
        return {
          title: isAr ? "مناسبة خاصة" : "Special Occasion",
          line: data.sublinePhrase,
        };
    }
  }, [data, isAr]);

  // Memories gallery state
  const visibleMemories = useMemo(() => {
    if (isNoPeople) return [];
    if (data.privacyMode === "custom_only") {
      return data.memories.filter((m) => m.src.startsWith("data:") || m.src.startsWith("blob:") || m.src.startsWith("/api/v1/uploads"));
    }
    return data.memories;
  }, [data.memories, data.privacyMode, isNoPeople]);

  const [activeMemIdx, setActiveMemIdx] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<BbMemoryPhoto | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeMemIdx >= visibleMemories.length && visibleMemories.length > 0) {
      setActiveMemIdx(0);
    }
  }, [activeMemIdx, visibleMemories.length]);

  const nextMem = () => {
    if (visibleMemories.length <= 1) return;
    setActiveMemIdx((i) => (i + 1) % visibleMemories.length);
  };
  const prevMem = () => {
    if (visibleMemories.length <= 1) return;
    setActiveMemIdx((i) => (i - 1 + visibleMemories.length) % visibleMemories.length);
  };

  // Scroll-progress for the Botanical Path vine growth
  const pathRef = useRef<HTMLElement | null>(null);
  const [vineProgress, setVineProgress] = useState(0.35);
  useEffect(() => {
    if (stage !== "canvas") return;
    const onScroll = () => {
      const el = pathRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = (vh * 0.85 - rect.top) / Math.max(1, rect.height * 0.85);
      setVineProgress(Math.max(0.18, Math.min(1, p)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [stage]);

  // Wish Butterfly RSVP state (NEVER fakes server success!)
  const [rsvpGuestName, setRsvpGuestName] = useState(data.guestName || "");
  const [rsvpChoice, setRsvpChoice] = useState<"CONFIRMED" | "DECLINED" | "">("");
  const [companions, setCompanions] = useState(0);
  const [wishText, setWishText] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpState, setRsvpState] = useState<"idle" | "saved_live" | "preview_only">("idle");
  const [butterflyReleased, setButterflyReleased] = useState(false);

  // Butterfly progressively gains full color as guest writes a wish!
  const wishColorIntensity = useMemo(() => {
    if (butterflyReleased) return 1;
    const len = wishText.trim().length;
    if (len === 0) return rsvpChoice ? 0.25 : 0.05;
    return Math.min(1, 0.2 + len / 35);
  }, [wishText, rsvpChoice, butterflyReleased]);

  const handleRsvpFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpChoice || !rsvpGuestName.trim()) {
      setRsvpError(
        isAr ? "يرجى إدخال الاسم واختيار حالة الحضور" : "Please enter your name and select attendance"
      );
      return;
    }
    setRsvpError(null);
    setRsvpSubmitting(true);
    try {
      if (onRsvpSubmit) {
        await onRsvpSubmit({
          status: rsvpChoice,
          companionsConfirmed: rsvpChoice === "CONFIRMED" ? companions : 0,
          guestName: rsvpGuestName.trim(),
          wish: wishText.trim() || undefined,
        });
        setRsvpState("saved_live");
        setButterflyReleased(true);
      } else if (onRsvpConfirm && !isPreview) {
        await onRsvpConfirm();
        setRsvpState("saved_live");
        setButterflyReleased(true);
      } else {
        // Preview mode: be 100% honest that no server write occurred
        setRsvpState("preview_only");
        setButterflyReleased(true);
      }
    } catch (err) {
      setRsvpError(
        err instanceof Error
          ? err.message
          : isAr
          ? "تعذر حفظ الرد الآن. يرجى المحاولة مجدداً."
          : "Could not save your response. Please try again."
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Location copy & map link
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const safeMapHref = useMemo(() => {
    const candidate = sanitizeUrl(data.mapUrl);
    if (candidate) return candidate;
    const query = encodeURIComponent([data.venue, data.city].filter(Boolean).join(" "));
    return `https://www.google.com/maps/search/?api=1&query=${query || "Riyadh"}`;
  }, [data.mapUrl, data.venue, data.city]);

  const handleCopy = (text: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${occasionSummary.title} — ${data.honoreeName}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: text, text, url }).catch(() => {});
    } else if (url) {
      handleCopy(url, "share");
    }
  };

  // Customizer Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"occasion" | "texts" | "media" | "display">("occasion");

  const handleSceneFileUpload = (key: BbSceneKey, file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setData((prev) => ({
          ...prev,
          sceneOverrides: { ...prev.sceneOverrides, [key]: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddMemoryUpload = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const next: BbMemoryPhoto = {
          id: `bb-mem-${Date.now()}`,
          src: reader.result,
          caption: isAr ? "ذكرى مزهرة" : "Blooming memory",
          crop: "center",
          isPrimary: data.memories.length === 0,
        };
        setData((prev) => ({ ...prev, memories: [...prev.memories, next] }));
      }
    };
    reader.readAsDataURL(file);
  };

  const moveItem = <T,>(arr: T[], idx: number, dirDelta: -1 | 1): T[] => {
    const nextIdx = idx + dirDelta;
    if (nextIdx < 0 || nextIdx >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    if (item === undefined) return arr;
    copy.splice(nextIdx, 0, item);
    return copy;
  };

  const containerWidth = viewportMode === "tablet" ? "max-w-2xl mx-auto" : "max-w-xl mx-auto";
  const fontStyle = fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined;
  const visibleStations = data.stations.filter((s) => s.visible);

  // Portal mounting safety
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const inputClass =
    "w-full rounded-xl bg-[#160D25]/90 border border-[#C9A6E8]/35 px-3 py-2 text-xs text-[#FFF8F3] placeholder:text-[#DCCEF7]/45 focus:outline-none focus:border-[#F1A7CB]";

  return (
    <div
      dir={dir}
      data-testid="butterfly-bloom-root"
      style={fontStyle}
      className="relative w-full min-h-[100svh] bg-[#160D25] text-[#FFF8F3] overflow-x-clip selection:bg-[#C9A6E8]/35"
    >
      <style>{`
        @keyframes bbWingLeft {
          0%, 100% { transform: scaleX(1) rotate(0deg); }
          50% { transform: scaleX(0.68) rotate(-4deg); }
        }
        @keyframes bbWingRight {
          0%, 100% { transform: scaleX(1) rotate(0deg); }
          50% { transform: scaleX(0.68) rotate(4deg); }
        }
        @keyframes bbBreath {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.028); }
        }
        @keyframes bbPetalScatter {
          0% { opacity: 0; transform: translate(0, 0) scale(0.7) rotate(0deg); }
          25% { opacity: 0.9; }
          100% { opacity: 0; transform: translate(var(--tx, 40px), var(--ty, -65px)) scale(1.15) rotate(75deg); }
        }
        @keyframes bbFloatSlow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(6px); }
        }
        @keyframes bbButterflyFlyUp {
          0% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-180px) scale(0.65); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-testid="butterfly-bloom-root"] * {
            animation: none !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Top utility header (contained, never overlaps host layout sidebars) */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#160D25]/80 border-b border-[#C9A6E8]/20">
        <div className={`${containerWidth} px-3 sm:px-4 h-12 flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <CrystalButterflySvg className="w-6 h-5 shrink-0" colorIntensity={0.95} flap={!reducedMotion} reduced={reducedMotion} />
            <span className="text-xs font-bold text-[#DCCEF7] truncate">
              {isAr ? "حكاية فراشة" : "Butterfly Bloom"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = isAr ? "en" : "ar";
                setLang(next);
                onToggleLocale?.(next);
              }}
              data-testid="bb-lang-toggle"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#542B78]/50 hover:bg-[#542B78]/80 border border-[#C9A6E8]/30 text-[11px] font-semibold text-[#FFF8F3] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#F1A7CB]" />
              <span>{isAr ? "EN" : "ع"}</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="bb-open-customize-btn"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#164D44]/75 hover:bg-[#164D44] border border-[#C9A6E8]/35 text-[11px] font-semibold text-[#FFF8F3] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C9A6E8]" />
              <span>{isAr ? "تخصيص" : "Customize"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* SCENE 01 — AWAKEN THE BUTTERFLY (01-butterfly-bud.webp) */}
      {stage === "awaken" && (
        <section
          data-testid="bb-awaken-screen"
          onPointerMove={(e) => {
            if (reducedMotion) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setPointerPos({
              x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
              y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
            });
          }}
          className="relative min-h-[calc(100svh-3rem)] flex flex-col items-center justify-end overflow-hidden bg-[#160D25]"
        >
          <img
            src={getScene("bud")}
            alt={isAr ? "فراشة كريستالية فوق زهرة أرجوانية" : "Crystal butterfly resting on purple bud"}
            style={{
              animation: reducedMotion ? undefined : "bbBreath 6s ease-in-out infinite",
            }}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Pointer-reactive soft violet halo */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle 220px at ${pointerPos.x}% ${pointerPos.y}%, rgba(201,166,232,0.22), transparent 72%)`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#160D25] via-[#160D25]/35 to-[#160D25]/45" />

          {/* Petal scatter burst when tapped */}
          {awakening && !reducedMotion && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {PETALS.map((p, i) => (
                <svg
                  key={i}
                  viewBox="0 0 24 24"
                  className="absolute w-5 h-5"
                  style={
                    {
                      left: `${p.x}%`,
                      top: `${p.y}%`,
                      "--tx": `${(p.x - 50) * 1.6}px`,
                      "--ty": `${-60 - p.d * 90}px`,
                      animation: `bbPetalScatter 0.85s ease-out ${p.d * 0.25}s forwards`,
                    } as React.CSSProperties
                  }
                >
                  <path
                    d="M12 2 C18 7, 20 15, 12 22 C4 15, 6 7, 12 2 Z"
                    fill={i % 2 === 0 ? "#F1A7CB" : "#C9A6E8"}
                    fillOpacity="0.88"
                  />
                </svg>
              ))}
            </div>
          )}

          {/* Interactive SVG Butterfly Target */}
          <button
            type="button"
            onClick={handleAwaken}
            data-testid="bb-awaken-btn"
            aria-label={isAr ? "المس الفراشة لتبدأ الحكاية" : "Touch the butterfly to begin"}
            className="relative z-10 mb-6 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F1A7CB] rounded-full p-4 transition-transform active:scale-95"
          >
            <div
              className={`absolute inset-0 rounded-full blur-2xl transition-all duration-700 ${
                awakening ? "bg-[#F1A7CB]/55 scale-150" : "bg-[#C9A6E8]/25 group-hover:bg-[#C9A6E8]/40"
              }`}
            />
            <CrystalButterflySvg
              className={`relative w-28 h-24 sm:w-32 sm:h-28 drop-shadow-[0_8px_28px_rgba(201,166,232,0.55)] transition-transform duration-700 ${
                awakening ? "-translate-y-12 scale-125" : "group-hover:scale-105"
              }`}
              wingSpread={awakening ? 1.15 : 1}
              colorIntensity={awakening ? 1 : 0.85}
              flap={!reducedMotion}
              reduced={reducedMotion}
            />
          </button>

          <div className="relative z-10 w-full max-w-md px-5 pb-10 text-center space-y-3">
            {data.guestName && (
              <p className="text-[11px] font-semibold tracking-wider text-[#F1A7CB]">
                {isAr ? `إلى ضيفتنا / ضيفنا العزيز: ${data.guestName}` : `For our dear guest: ${data.guestName}`}
              </p>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FFF8F3] leading-snug drop-shadow">
              {isAr ? "هناك فرحة تنتظر أن تتفتح" : "A joy awaits to bloom"}
            </h1>
            <p className="text-xs sm:text-sm text-[#DCCEF7]">
              {isAr ? "المس الفراشة لتبدأ الحكاية" : "Touch the butterfly to begin the story"}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleAwaken}
                data-testid="bb-direct-open-btn"
                className="px-5 py-2.5 rounded-full bg-[#542B78] hover:bg-[#6A3894] border border-[#DCCEF7]/50 text-xs font-bold text-[#FFF8F3] shadow-lg transition-colors"
              >
                {isAr ? "ابدأ الحكاية" : "Begin the Story"}
              </button>
              <button
                type="button"
                onClick={handleSkipIntro}
                data-testid="bb-skip-intro-btn"
                className="px-4 py-2.5 rounded-full bg-[#160D25]/70 hover:bg-[#160D25] border border-[#C9A6E8]/30 text-xs font-semibold text-[#DCCEF7] transition-colors"
              >
                {isAr ? "تخطي المقدمة" : "Skip Intro"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SCENE 02 — ENTER THE BOTANICAL WORLD (02-butterfly-arch.webp + video) */}
      {stage === "video" && (
        <section
          data-testid="bb-video-stage"
          className="relative min-h-[calc(100svh-3rem)] bg-[#160D25] flex flex-col items-center justify-center overflow-hidden"
        >
          <img
            src={getScene("arch")}
            alt={isAr ? "بوابة الفراشة الزجاجية" : "Giant glass butterfly arch"}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
          />
          {resolvedVideoSrc && canShowVideo && (
            <video
              ref={videoRef}
              src={resolvedVideoSrc}
              poster={getScene("arch")}
              autoPlay
              muted={isMuted}
              playsInline
              preload="metadata"
              onEnded={() => setStage("canvas")}
              onError={() => setStage("canvas")}
              className="relative z-10 w-full max-h-[85svh] object-contain"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-[#160D25] via-[#160D25]/80 to-transparent">
            <div className={`${containerWidth} flex flex-wrap items-center justify-center gap-2`}>
              <button
                type="button"
                onClick={togglePlay}
                data-testid="bb-video-toggle"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#542B78]/85 border border-[#C9A6E8]/40 text-xs font-semibold"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={toggleMute}
                data-testid="bb-video-mute"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#164D44]/85 border border-[#C9A6E8]/35 text-xs font-semibold"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime = 0;
                    videoRef.current.play().catch(() => {});
                    setIsPlaying(true);
                  }
                }}
                data-testid="bb-video-replay"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#160D25]/80 border border-[#C9A6E8]/35 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? "إعادة" : "Replay"}</span>
              </button>
              <button
                type="button"
                onClick={handleSkipIntro}
                data-testid="bb-video-skip"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C9A6E8] text-[#160D25] text-xs font-bold"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>{isAr ? "الدخول إلى الدعوة" : "Enter Invitation"}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MAIN BOTANICAL JOURNEY CANVAS */}
      {stage === "canvas" && (
        <div data-testid="bb-journey-canvas" className="relative pb-14 space-y-10 pt-5">
          {/* Privacy indicator when no_people is active */}
          {isNoPeople && (
            <div className={`${containerWidth} px-3 sm:px-4`}>
              <div
                data-testid="bb-privacy-active-banner"
                className="flex items-center gap-2 rounded-2xl bg-[#164D44]/65 border border-[#C9A6E8]/40 px-4 py-2.5 text-xs text-[#FFF8F3]"
              >
                <ShieldCheck className="w-4 h-4 text-[#C9A6E8] shrink-0" />
                <span>
                  {isAr
                    ? "وضع الخصوصية فعّال: دعوة بدون صور أشخاص (تم استبعاد الصور والفيديو الذي يحتوي على أشخاص)"
                    : "Privacy mode active: No people photos or video loaded"}
                </span>
              </div>
            </div>
          )}

          {/* SCENE 03 — BLOOMING NAME REVEAL (connected Arabic script!) */}
          <section data-testid="bb-blooming-name" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border border-[#C9A6E8]/40 shadow-2xl min-h-[470px] flex items-end">
              <img
                src={isNoPeople ? getScene("arch") : getScene("hostess")}
                alt={isNoPeople ? (isAr ? "بوابة الفراشة الزجاجية" : "Glass butterfly arch") : data.honoreeName || (isAr ? "صاحبة المناسبة" : "Honoree")}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160D25] via-[#160D25]/45 to-[#160D25]/15" />

              {/* Decorative SVG parting petals framing the name (never splitting Arabic ligatures!) */}
              <svg
                viewBox="0 0 360 120"
                className="w-full h-24 absolute bottom-32 left-0 z-10 pointer-events-none opacity-65"
                aria-hidden="true"
              >
                <path d="M180 65 C140 20, 90 12, 60 36 C95 56, 140 62, 180 65 Z" fill="#C9A6E8" fillOpacity="0.28" stroke="#DCCEF7" strokeWidth="0.7" />
                <path d="M180 65 C220 20, 270 12, 300 36 C265 56, 220 62, 180 65 Z" fill="#F1A7CB" fillOpacity="0.26" stroke="#DCCEF7" strokeWidth="0.7" />
              </svg>

              <div className="relative z-20 w-full p-6 sm:p-8 text-center space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#542B78]/70 border border-[#C9A6E8]/35 text-[11px] font-semibold text-[#DCCEF7]">
                  <Sparkles className="w-3 h-3 text-[#F1A7CB]" />
                  <span>{occasionSummary.title}</span>
                </div>
                {data.introPhrase && (
                  <p className="text-xs text-[#DCCEF7]">{data.introPhrase}</p>
                )}
                <p className="text-xs text-[#FFF8F3]/85">
                  {isAr ? "ندعوكم لمشاركة فرحة" : "You are warmly invited to celebrate"}
                </p>
                <h1
                  data-testid="bb-honoree-name"
                  className="text-3xl sm:text-5xl font-bold text-[#FFF8F3] tracking-normal leading-tight break-words px-2"
                >
                  {data.honoreeName || (isPreview ? (isAr ? "ليان" : "Layan") : "")}
                </h1>
                {occasionSummary.line && occasionSummary.line !== data.sublinePhrase && (
                  <p className="text-xs sm:text-sm font-medium text-[#F1A7CB] max-w-md mx-auto">
                    {occasionSummary.line}
                  </p>
                )}
                <p className="text-xs text-[#DCCEF7]/90 pt-1">{data.sublinePhrase}</p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleReplay}
                    data-testid="bb-replay-btn"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#160D25]/70 hover:bg-[#160D25] border border-[#C9A6E8]/35 text-[11px] text-[#DCCEF7]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isAr ? "إعادة المقدمة" : "Replay Intro"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    data-testid="bb-journey-customize-btn"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#164D44]/80 hover:bg-[#164D44] border border-[#C9A6E8]/35 text-[11px] text-[#FFF8F3]"
                  >
                    <SlidersHorizontal className="w-3 h-3 text-[#C9A6E8]" />
                    <span>{isAr ? "تخصيص الدعوة" : "Edit Invitation"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* SCENE 04 — THE BLOOMING COUNTDOWN (04-lotus-stage.webp + SVG crystal lotus) */}
          {data.sections.showCountdown && (
            <section data-testid="bb-blooming-countdown" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#C9A6E8]/40 shadow-2xl">
                <img
                  src={getScene("lotusStage")}
                  alt={isAr ? "مسرح زهرة اللوتس والفراشة الكريستالية" : "Lotus flower stage beneath crystal butterfly"}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-[#160D25]/68 backdrop-blur-[1px]" />
                <div className="relative z-10 p-6 sm:p-8 text-center space-y-4">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#C9A6E8] font-semibold">
                    {isAr ? "زهرة الزمن" : "THE BLOOMING COUNTDOWN"}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#FFF8F3]">
                    {isAr ? "اقترب موعد تفتّح فرحتنا" : "Our joy is about to bloom"}
                  </h2>

                  {/* Multi-layered crystal lotus SVG whose petals open as event approaches */}
                  <div className="relative mx-auto w-56 h-56 flex items-center justify-center">
                    <svg viewBox="-120 -120 240 240" className="w-full h-full">
                      <LotusBloomRing count={12} radius={104} openRatio={bloomProgress} fill="rgba(84,43,120,0.48)" stroke="#C9A6E8" offsetDeg={0} />
                      <LotusBloomRing count={10} radius={80} openRatio={bloomProgress} fill="rgba(201,166,232,0.34)" stroke="#DCCEF7" offsetDeg={18} />
                      <LotusBloomRing count={8} radius={56} openRatio={bloomProgress} fill="rgba(241,167,203,0.35)" stroke="#FFF8F3" offsetDeg={22} />
                      <circle r="30" fill="#160D25" fillOpacity="0.88" stroke="#DCCEF7" strokeWidth="1.2" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      {reachedZero ? (
                        <span className="text-sm font-bold text-[#F1A7CB] px-3">
                          {isAr ? "حان وقت التفتح!" : "In Full Bloom!"}
                        </span>
                      ) : (
                        <>
                          <span className="text-3xl font-bold text-[#FFF8F3] tabular-nums">{days}</span>
                          <span className="text-[10px] text-[#DCCEF7]">{isAr ? "يوم" : "Days"}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Legible 4-unit petals summary */}
                  <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
                    {[
                      { val: days, label: isAr ? "أيام" : "Days" },
                      { val: hours, label: isAr ? "ساعات" : "Hours" },
                      { val: minutes, label: isAr ? "دقائق" : "Mins" },
                      { val: seconds, label: isAr ? "ثوانٍ" : "Secs" },
                    ].map((u) => (
                      <div
                        key={u.label}
                        className="rounded-2xl bg-[#160D25]/80 border border-[#C9A6E8]/35 py-2.5 px-1"
                      >
                        <div className="text-lg sm:text-xl font-bold text-[#FFF8F3] tabular-nums">
                          {String(u.val).padStart(2, "0")}
                        </div>
                        <div className="text-[10px] text-[#DCCEF7]">{u.label}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#DCCEF7]/85">
                    {formattedDate} {formattedTime ? `· ${formattedTime}` : ""} ({data.timezone})
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 05 — WINGS OF MEMORIES (Hidden in no_people privacy mode!) */}
          {data.sections.showMemories && !isNoPeople && visibleMemories.length > 0 && (
            <section data-testid="bb-wings-gallery" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#160D25] border border-[#C9A6E8]/35 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#C9A6E8]">
                      {isAr ? "أجنحة الذكريات" : "WINGS OF MEMORIES"}
                    </p>
                    <h2 className="text-lg font-bold text-[#FFF8F3]">
                      {isAr ? "صور مضاءة بين الأجنحة" : "Framed Between Crystal Wings"}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setData((prev) => ({ ...prev, classicGallery: !prev.classicGallery }))}
                    data-testid="bb-gallery-mode-toggle"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#542B78]/50 border border-[#C9A6E8]/30 text-[10px] text-[#DCCEF7]"
                  >
                    <Grid2x2 className="w-3 h-3" />
                    <span>{data.classicGallery ? (isAr ? "أجنحة" : "Wings") : isAr ? "شبكة" : "Grid"}</span>
                  </button>
                </div>

                {data.classicGallery || reducedMotion ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleMemories.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setLightboxPhoto(m)}
                        className="group relative rounded-2xl overflow-hidden border border-[#C9A6E8]/35 aspect-[4/3] text-start"
                      >
                        <img
                          src={m.src}
                          alt={m.caption}
                          className={`w-full h-full object-cover ${
                            m.crop === "top" ? "object-top" : m.crop === "bottom" ? "object-bottom" : "object-center"
                          }`}
                        />
                        {m.caption && (
                          <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#160D25]/90 to-transparent text-[11px] text-[#FFF8F3]">
                            {m.caption}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div
                    onTouchStart={(e) => {
                      touchStartX.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartX.current === null) return;
                      const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                      touchStartX.current = null;
                      if (Math.abs(dx) > 40) {
                        if (dx > 0) prevMem();
                        else nextMem();
                      }
                    }}
                    className="space-y-3"
                  >
                    {/* Butterfly Wing Dual Frame */}
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 items-center">
                      {[visibleMemories[activeMemIdx], visibleMemories[(activeMemIdx + 1) % visibleMemories.length]].map(
                        (mem, idx) => {
                          if (!mem) return null;
                          const isLeftWing = idx === 0;
                          return (
                            <button
                              key={`${mem.id}-${idx}`}
                              type="button"
                              onClick={() => setLightboxPhoto(mem)}
                              data-testid={`bb-wing-frame-${idx}`}
                              style={{
                                borderRadius: isLeftWing
                                  ? "60% 18% 45% 22% / 42% 18% 58% 36%"
                                  : "18% 60% 22% 45% / 18% 42% 36% 58%",
                              }}
                              className="group relative aspect-[4/5] overflow-hidden border-2 border-[#DCCEF7]/60 shadow-[0_0_24px_rgba(201,166,232,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F1A7CB]"
                            >
                              <img
                                src={mem.src}
                                alt={mem.caption}
                                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                  mem.crop === "top"
                                    ? "object-top"
                                    : mem.crop === "bottom"
                                    ? "object-bottom"
                                    : "object-center"
                                }`}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#160D25]/85 via-transparent to-transparent" />
                              <Maximize2 className="absolute top-3 end-3 w-3.5 h-3.5 text-[#FFF8F3]/80" />
                              {mem.caption && (
                                <p className="absolute inset-x-3 bottom-3 text-[11px] font-medium text-[#FFF8F3] line-clamp-2">
                                  {mem.caption}
                                </p>
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                    {visibleMemories.length > 1 && (
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={prevMem}
                          data-testid="bb-mem-prev"
                          aria-label={isAr ? "الصورة السابقة" : "Previous photo"}
                          className="p-2 rounded-full bg-[#542B78]/60 hover:bg-[#542B78] border border-[#C9A6E8]/35"
                        >
                          {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        </button>
                        <span className="text-[11px] text-[#DCCEF7] tabular-nums">
                          {activeMemIdx + 1} / {visibleMemories.length}
                        </span>
                        <button
                          type="button"
                          onClick={nextMem}
                          data-testid="bb-mem-next"
                          aria-label={isAr ? "الصورة التالية" : "Next photo"}
                          className="p-2 rounded-full bg-[#542B78]/60 hover:bg-[#542B78] border border-[#C9A6E8]/35"
                        >
                          {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SCENE 06 — THE BOTANICAL PATH (06-waterfall.webp + scroll-growing SVG vine) */}
          {data.sections.showPath && (
            <section
              ref={pathRef}
              data-testid="bb-botanical-path"
              className={`${containerWidth} px-3 sm:px-4`}
            >
              <div className="relative rounded-[2rem] overflow-hidden border border-[#C9A6E8]/35 shadow-2xl">
                <img
                  src={getScene("waterfall")}
                  alt={isAr ? "شلال الحديقة الزجاجية" : "Glasshouse botanical waterfall"}
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#160D25]/88 via-[#164D44]/68 to-[#160D25]/92" />

                <div className="relative z-10 p-6 sm:p-8 space-y-5">
                  <div className="text-center space-y-1">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#C9A6E8]">
                      {isAr ? "مسار الزهور" : "THE BOTANICAL PATH"}
                    </p>
                    <h2 className="text-xl font-bold text-[#FFF8F3]">
                      {isAr ? "تفاصيل الأمسية" : "Evening Details"}
                    </h2>
                  </div>

                  {/* Growing SVG vine + 5 blooming flowers (all readable without clicking!) */}
                  <div className="relative ps-9 space-y-4">
                    <svg
                      viewBox="0 0 24 400"
                      preserveAspectRatio="none"
                      className="absolute start-2 top-2 bottom-2 w-5 h-[calc(100%-1rem)] pointer-events-none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 0 C4 60, 20 120, 12 180 C4 240, 20 320, 12 400"
                        stroke="#C9A6E8"
                        strokeOpacity="0.25"
                        strokeWidth="2"
                        fill="none"
                      />
                      <path
                        d="M12 0 C4 60, 20 120, 12 180 C4 240, 20 320, 12 400"
                        stroke="#DCCEF7"
                        strokeWidth="2.4"
                        fill="none"
                        strokeDasharray="460"
                        strokeDashoffset={460 * (1 - vineProgress)}
                      />
                    </svg>

                    {[
                      {
                        icon: <CalendarDays className="w-3.5 h-3.5 text-[#F1A7CB]" />,
                        label: isAr ? "الزهرة الأولى · التاريخ" : "First Bloom · Date",
                        value: formattedDate,
                      },
                      {
                        icon: <Clock className="w-3.5 h-3.5 text-[#C9A6E8]" />,
                        label: isAr ? "الزهرة الثانية · الوقت" : "Second Bloom · Time",
                        value: formattedTime ? `${formattedTime} (${data.timezone})` : data.timezone,
                      },
                      {
                        icon: <MapPin className="w-3.5 h-3.5 text-[#DCCEF7]" />,
                        label: isAr ? "الزهرة الثالثة · المكان" : "Third Bloom · Venue",
                        value: [data.venue, data.city].filter(Boolean).join(" — "),
                      },
                      {
                        icon: <BookOpen className="w-3.5 h-3.5 text-[#F1A7CB]" />,
                        label: isAr ? "الزهرة الرابعة · برنامج المناسبة" : "Fourth Bloom · Program",
                        value: visibleStations.length > 0 ? (
                          <ul className="space-y-1.5 pt-1">
                            {visibleStations.map((st) => (
                              <li key={st.id} className="flex items-center justify-between gap-2 text-xs">
                                <span className="text-[#FFF8F3]">{st.title}</span>
                                <span className="text-[#C9A6E8] tabular-nums shrink-0">{st.time}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          isAr ? "سيُعلن قريباً" : "To be announced"
                        ),
                      },
                      {
                        icon: <Info className="w-3.5 h-3.5 text-[#C9A6E8]" />,
                        label: isAr ? "الزهرة الخامسة · تعليمات خاصة" : "Fifth Bloom · Notes",
                        value: [data.instructions, data.extraNotes].filter(Boolean).join(" · ") || (isAr ? "يسعدنا حضوركم الكريم" : "We look forward to welcoming you"),
                      },
                    ].map((item, idx) => (
                      <div key={idx} className="relative rounded-2xl bg-[#160D25]/78 border border-[#C9A6E8]/30 p-3.5 space-y-1">
                        <span className="absolute -start-7 top-4 w-4 h-4 rounded-full bg-[#542B78] border border-[#F1A7CB] shadow-[0_0_10px_rgba(241,167,203,0.5)]" />
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#DCCEF7]">
                          {item.icon}
                          <span>{item.label}</span>
                        </div>
                        <div className="text-xs sm:text-sm text-[#FFF8F3] leading-relaxed">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 07 — THE BOTANICAL LETTER (07-botanical-letter.webp background!) */}
          {data.sections.showLetter && (
            <section data-testid="bb-botanical-letter" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#C9A6E8]/45 shadow-2xl">
                <img
                  src={getScene("letter")}
                  alt={isAr ? "بطاقة الدعوة النباتية العاجية فوق المخمل البنفسجي" : "Botanical ivory letter on royal purple velvet"}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="relative z-10 py-14 px-8 sm:py-16 sm:px-14">
                  <div className="rounded-2xl bg-[#FFF8F3]/95 text-[#3A1D56] border border-[#C9A6E8] shadow-xl p-5 sm:p-7 text-center space-y-3 break-words">
                    {data.guestName && (
                      <p className="text-xs font-semibold text-[#542B78]">
                        {isAr ? `إلى ضيفتنا / ضيفنا العزيز: ${data.guestName}` : `Dear ${data.guestName}`}
                      </p>
                    )}
                    <p className="text-[11px] tracking-widest uppercase text-[#164D44] font-bold">
                      {occasionSummary.title}
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#3A1D56]">
                      {data.honoreeName}
                    </p>
                    {data.invitationText && (
                      <p className="text-xs sm:text-sm leading-relaxed text-[#462564]">
                        {data.invitationText}
                      </p>
                    )}
                    {data.hostsText && (
                      <p className="text-xs font-semibold text-[#164D44] pt-2 border-t border-[#C9A6E8]/50">
                        {data.hostsText}
                      </p>
                    )}
                    <div className="text-xs space-y-1 border-y border-[#C9A6E8]/50 py-3">
                      <p className="font-bold text-[#3A1D56]">{formattedDate}</p>
                      {formattedTime && <p className="text-[#542B78]">{formattedTime}</p>}
                      <p>{[data.venue, data.city].filter(Boolean).join(" — ")}</p>
                    </div>
                    {data.instructions && (
                      <p className="text-[11px] text-[#164D44] font-medium">{data.instructions}</p>
                    )}
                    {data.extraNotes && (
                      <p className="text-[11px] text-[#542B78]/85">{data.extraNotes}</p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* THE BUTTERFLY ROUTE — Venue Map */}
          {data.sections.showRoute && (
            <section data-testid="bb-butterfly-route" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#164D44]/40 border border-[#C9A6E8]/35 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#C9A6E8]">
                    {isAr ? "مسار الفراشة" : "THE BUTTERFLY ROUTE"}
                  </p>
                  <h2 className="text-lg font-bold text-[#FFF8F3]">
                    {isAr ? "موقع المناسبة" : "Event Location"}
                  </h2>
                </div>

                {/* Decorative botanical dotted SVG route with butterfly perched on venue bloom */}
                <div className="rounded-2xl bg-[#160D25]/85 border border-[#C9A6E8]/25 p-4">
                  <svg viewBox="0 0 320 90" className="w-full h-20" aria-hidden="true">
                    <path
                      d="M24 68 C90 22, 170 84, 240 42 S288 30, 294 34"
                      stroke="#C9A6E8"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                      fill="none"
                    />
                    <circle cx="24" cy="68" r="6" fill="#164D44" stroke="#DCCEF7" strokeWidth="1.5" />
                    <circle cx="292" cy="34" r="10" fill="#542B78" stroke="#F1A7CB" strokeWidth="2" />
                    <circle cx="292" cy="34" r="4" fill="#FFF8F3" />
                  </svg>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-bold text-[#FFF8F3]">{data.venue}</p>
                    <p className="text-xs text-[#DCCEF7]">{[data.address, data.city].filter(Boolean).join(" · ")}</p>
                    {data.arrivalInstructions && (
                      <p className="text-[11px] text-[#C9A6E8]/90">{data.arrivalInstructions}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={safeMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="bb-map-link"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#542B78] hover:bg-[#6A3894] border border-[#DCCEF7]/40 text-xs font-bold text-[#FFF8F3]"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isAr ? "فتح Google Maps" : "Open Google Maps"}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy([data.venue, data.address, data.city].filter(Boolean).join(" - "), "loc")}
                    data-testid="bb-copy-location"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#160D25]/80 hover:bg-[#160D25] border border-[#C9A6E8]/35 text-xs font-semibold text-[#DCCEF7]"
                  >
                    {copiedKey === "loc" ? <Check className="w-3.5 h-3.5 text-[#F1A7CB]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "loc" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الموقع" : "Copy Location"}</span>
                  </button>
                  <AddToCalendar
                    title={`${occasionSummary.title} — ${data.honoreeName}`}
                    description={data.invitationText}
                    location={[data.venue, data.city].filter(Boolean).join(", ")}
                    startDateTime={data.eventDate}
                  />
                </div>
              </div>
            </section>
          )}

          {/* EXCLUSIVE FEATURE — THE WISH BUTTERFLY RSVP */}
          {data.sections.showWish && (
            <section data-testid="bb-wish-butterfly" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#160D25] border border-[#C9A6E8]/45 p-6 sm:p-7 shadow-2xl space-y-5">
                <div className="text-center space-y-2">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#C9A6E8]">
                    {isAr ? "فراشة الأمنيات" : "THE WISH BUTTERFLY"}
                  </p>
                  <h2 className="text-xl font-bold text-[#FFF8F3]">
                    {isAr ? "اترك أمنية تطير معها الفرحة" : "Leave a wish to take flight"}
                  </h2>
                  <p className="inline-flex items-center gap-1 text-[11px] text-[#DCCEF7]/80">
                    <Lock className="w-3 h-3 text-[#C9A6E8]" />
                    <span>
                      {isAr
                        ? "الأمنيات خاصة بصاحب المناسبة ولا تُعرض للمدعوين الآخرين"
                        : "Wishes are private to the host only"}
                    </span>
                  </p>
                </div>

                {/* Colorizing SVG Wish Butterfly */}
                <div className="flex justify-center">
                  <div
                    style={
                      butterflyReleased && !reducedMotion
                        ? { animation: "bbButterflyFlyUp 1.6s ease-in forwards" }
                        : undefined
                    }
                  >
                    <CrystalButterflySvg
                      className="w-28 h-24 drop-shadow-[0_0_24px_rgba(201,166,232,0.45)] transition-all duration-500"
                      colorIntensity={wishColorIntensity}
                      wingSpread={wishText.trim().length > 0 ? 1.08 : 0.95}
                      flap={!reducedMotion}
                      reduced={reducedMotion}
                    />
                  </div>
                </div>

                {rsvpState !== "idle" ? (
                  <div
                    data-testid="bb-rsvp-confirmed"
                    className="rounded-2xl bg-[#164D44]/60 border border-[#C9A6E8]/45 p-5 text-center space-y-2"
                  >
                    <CheckCircle2 className="w-8 h-8 text-[#F1A7CB] mx-auto" />
                    <p className="text-sm font-bold text-[#FFF8F3]">
                      {rsvpState === "saved_live"
                        ? isAr
                          ? `شكراً ${rsvpGuestName} — تم حفظ ردك وأمنيتك بأمان`
                          : `Thank you ${rsvpGuestName} — your RSVP and wish are saved`
                        : isAr
                        ? `معاينة محلية: شكراً ${rsvpGuestName} (لا يتم الإرسال للخادم في وضع المعاينة)`
                        : `Preview only: Thank you ${rsvpGuestName} (no server write in preview mode)`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setRsvpState("idle");
                        setButterflyReleased(false);
                      }}
                      className="text-xs underline text-[#DCCEF7]"
                    >
                      {isAr ? "تعديل الرد" : "Edit response"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpFormSubmit} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#DCCEF7] mb-1">
                        {isAr ? "اسم المدعو *" : "Guest Name *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={rsvpGuestName}
                        onChange={(e) => setRsvpGuestName(e.target.value)}
                        data-testid="bb-rsvp-name"
                        placeholder={isAr ? "أدخل اسمك الكريم" : "Enter your full name"}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpChoice("CONFIRMED")}
                        data-testid="bb-rsvp-yes"
                        className={`py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                          rsvpChoice === "CONFIRMED"
                            ? "bg-[#542B78] border-[#F1A7CB] text-[#FFF8F3]"
                            : "bg-[#160D25] border-[#C9A6E8]/30 text-[#DCCEF7]"
                        }`}
                      >
                        {isAr ? "أتشرف بالحضور" : "Joyfully Attending"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpChoice("DECLINED")}
                        data-testid="bb-rsvp-no"
                        className={`py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                          rsvpChoice === "DECLINED"
                            ? "bg-[#164D44] border-[#C9A6E8] text-[#FFF8F3]"
                            : "bg-[#160D25] border-[#C9A6E8]/30 text-[#DCCEF7]"
                        }`}
                      >
                        {isAr ? "أعتذر بلطف" : "Regretfully Decline"}
                      </button>
                    </div>
                    {rsvpChoice === "CONFIRMED" && maxCompanions > 0 && (
                      <div className="flex items-center justify-between rounded-xl bg-[#542B78]/25 border border-[#C9A6E8]/25 px-3 py-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#DCCEF7]">
                          <Users className="w-3.5 h-3.5" />
                          <span>{isAr ? `عدد المرافقين (حتى ${maxCompanions})` : `Companions (up to ${maxCompanions})`}</span>
                        </span>
                        <select
                          value={companions}
                          onChange={(e) => setCompanions(Number(e.target.value))}
                          className="rounded-lg bg-[#160D25] border border-[#C9A6E8]/35 px-2 py-1 text-xs text-[#FFF8F3]"
                        >
                          {Array.from({ length: maxCompanions + 1 }).map((_, n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    {data.enableWishes && (
                      <div>
                        <label className="block text-[11px] font-semibold text-[#DCCEF7] mb-1">
                          {isAr ? "أمنية أو تهنئة (اختياري — تلّون أجنحة الفراشة)" : "Optional wish or note (colors the wings)"}
                        </label>
                        <textarea
                          rows={3}
                          value={wishText}
                          onChange={(e) => setWishText(e.target.value)}
                          data-testid="bb-wish-input"
                          placeholder={isAr ? "اكتب أمنيتك الرقيقة هنا..." : "Write a heartfelt wish..."}
                          className={inputClass}
                        />
                      </div>
                    )}
                    {rsvpError && (
                      <p className="text-xs text-[#F1A7CB] font-semibold">{rsvpError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={rsvpSubmitting || !rsvpChoice}
                      data-testid="bb-rsvp-submit"
                      className="w-full py-3 rounded-full bg-[#C9A6E8] hover:bg-[#DCCEF7] disabled:opacity-50 text-[#160D25] text-xs font-bold transition-colors"
                    >
                      {rsvpSubmitting
                        ? isAr
                          ? "جارٍ الحفظ..."
                          : "Saving..."
                        : isAr
                        ? "إرسال الرد وإطلاق الفراشة"
                        : "Send RSVP & Release Butterfly"}
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* SCENE 08 — THE GRAND BLOOM FINALE (08-grand-bloom.webp, zero people!) */}
          <section data-testid="bb-grand-bloom" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border border-[#C9A6E8]/45 shadow-2xl min-h-[420px] flex items-end">
              <img
                src={getScene("grandBloom")}
                alt={isAr ? "حديقة الأمنيات الكبرى" : "Grand Bloom conservatory hall"}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160D25] via-[#160D25]/45 to-transparent" />

              {!reducedMotion &&
                FINALE_FLUTTERERS.map((b, i) => (
                  <div
                    key={i}
                    className="absolute pointer-events-none opacity-80"
                    style={{
                      left: `${b.x}%`,
                      top: `${b.y}%`,
                      width: `${b.size}px`,
                      height: `${Math.round(b.size * 0.8)}px`,
                      animation: `bbFloatSlow ${b.dur}s ease-in-out ${b.delay}s infinite`,
                    }}
                  >
                    <CrystalButterflySvg
                      className="w-full h-full drop-shadow-[0_0_12px_rgba(220,206,247,0.6)]"
                      colorIntensity={0.95}
                      flap
                      reduced={reducedMotion}
                    />
                  </div>
                ))}

              <div className="relative z-10 w-full p-7 sm:p-9 text-center space-y-2.5">
                <Heart className="w-5 h-5 text-[#F1A7CB] mx-auto" />
                <h2 className="text-2xl sm:text-3xl font-bold text-[#FFF8F3]">
                  {data.closingText}
                </h2>
                <p className="text-xs text-[#DCCEF7]">
                  {isAr ? "مع خالص المحبة" : "With warmest love"}
                </p>
                <p className="text-lg font-bold text-[#F1A7CB]">{data.honoreeName}</p>
                <div className="pt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#160D25]/75 hover:bg-[#160D25] border border-[#C9A6E8]/40 text-xs font-semibold text-[#DCCEF7]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isAr ? "إعادة المشاهدة" : "Replay"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    data-testid="bb-share-btn"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#542B78] hover:bg-[#6A3894] border border-[#DCCEF7]/40 text-xs font-bold text-[#FFF8F3]"
                  >
                    {copiedKey === "share" ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "share" ? (isAr ? "تم نسخ الرابط" : "Link Copied") : isAr ? "مشاركة" : "Share"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div
            dir={dir}
            data-testid="bb-lightbox"
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-[120] bg-black/88 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-[#160D25] border border-[#C9A6E8]/45"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute top-3 end-3 z-10 p-2 rounded-full bg-[#160D25]/80 text-[#FFF8F3]"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.caption}
                className="w-full max-h-[78vh] object-contain bg-black"
              />
              {lightboxPhoto.caption && (
                <p className="p-3 text-center text-xs text-[#DCCEF7]">{lightboxPhoto.caption}</p>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Customizer Drawer Portal */}
      {mounted &&
        drawerOpen &&
        createPortal(
          <div
            dir={dir}
            data-testid="bb-customize-drawer"
            className="fixed inset-0 z-[110] flex justify-end bg-black/70 backdrop-blur-sm"
          >
            <div className="w-full max-w-md h-full bg-[#160D25] border-s border-[#C9A6E8]/35 flex flex-col">
              <div className="p-4 border-b border-[#C9A6E8]/25 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#DCCEF7]">
                  {isAr ? "تخصيص حكاية فراشة" : "Customize Butterfly Bloom"}
                </h3>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  data-testid="bb-close-drawer-btn"
                  className="p-1.5 rounded-full bg-[#542B78]/50 text-[#FFF8F3]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 border-b border-[#C9A6E8]/20 text-[11px] font-semibold">
                {[
                  { id: "occasion", ar: "المناسبة", en: "Event" },
                  { id: "texts", ar: "النصوص", en: "Texts" },
                  { id: "media", ar: "الخصوصية والوسائط", en: "Media" },
                  { id: "display", ar: "العرض", en: "Display" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDrawerTab(t.id as typeof drawerTab)}
                    data-testid={`bb-tab-${t.id}`}
                    className={`py-2.5 px-1 border-b-2 transition-colors ${
                      drawerTab === t.id
                        ? "border-[#F1A7CB] text-[#FFF8F3] bg-[#542B78]/30"
                        : "border-transparent text-[#DCCEF7]/70"
                    }`}
                  >
                    {isAr ? t.ar : t.en}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                {drawerTab === "occasion" && (
                  <>
                    <div>
                      <label className="block mb-1 text-[#DCCEF7]">{isAr ? "نوع المناسبة" : "Occasion Type"}</label>
                      <select
                        value={data.occasionType}
                        data-testid="bb-occasion-select"
                        onChange={(e) => setData((p) => ({ ...p, occasionType: e.target.value as BbOccasionType }))}
                        className={inputClass}
                      >
                        {OCCASION_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>{isAr ? o.ar : o.en}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(["female", "male"] as BbGender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setData((p) => ({ ...p, gender: g }))}
                          className={`py-2 rounded-xl border font-semibold ${
                            data.gender === g
                              ? "bg-[#542B78] border-[#F1A7CB] text-[#FFF8F3]"
                              : "bg-[#160D25] border-[#C9A6E8]/30 text-[#DCCEF7]"
                          }`}
                        >
                          {g === "female" ? (isAr ? "صيغة مؤنث" : "Female") : isAr ? "صيغة مذكر" : "Male"}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="block mb-1 text-[#DCCEF7]">{isAr ? "اسم صاحب / صاحبة المناسبة" : "Honoree Name"}</label>
                      <input
                        value={data.honoreeName}
                        onChange={(e) => setData((p) => ({ ...p, honoreeName: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    {data.occasionType === "custom" && (
                      <div>
                        <label className="block mb-1 text-[#DCCEF7]">{isAr ? "عنوان المناسبة المخصصة" : "Custom Event Title"}</label>
                        <input
                          value={data.customOccasionTitle}
                          onChange={(e) => setData((p) => ({ ...p, customOccasionTitle: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                    )}
                    {data.occasionType === "graduation" && (
                      <div className="space-y-2 rounded-xl border border-[#C9A6E8]/25 p-3">
                        <input value={data.university} onChange={(e) => setData((p) => ({ ...p, university: e.target.value }))} placeholder={isAr ? "الجامعة" : "University"} className={inputClass} />
                        <input value={data.major} onChange={(e) => setData((p) => ({ ...p, major: e.target.value }))} placeholder={isAr ? "التخصص" : "Major"} className={inputClass} />
                        <div className="grid grid-cols-2 gap-2">
                          <input value={data.degree} onChange={(e) => setData((p) => ({ ...p, degree: e.target.value }))} placeholder={isAr ? "الدرجة" : "Degree"} className={inputClass} />
                          <input value={data.graduationYear} onChange={(e) => setData((p) => ({ ...p, graduationYear: e.target.value }))} placeholder={isAr ? "السنة" : "Year"} className={inputClass} />
                        </div>
                      </div>
                    )}
                    {data.occasionType === "birthday" && (
                      <div className="space-y-2 rounded-xl border border-[#C9A6E8]/25 p-3">
                        <label className="flex items-center gap-2 text-[#DCCEF7]">
                          <input type="checkbox" checked={data.showAge} onChange={(e) => setData((p) => ({ ...p, showAge: e.target.checked }))} />
                          <span>{isAr ? "إظهار العمر" : "Show age"}</span>
                        </label>
                        {data.showAge && (
                          <input value={data.age} onChange={(e) => setData((p) => ({ ...p, age: e.target.value }))} placeholder={isAr ? "العمر" : "Age"} className={inputClass} />
                        )}
                        <input value={data.birthDate} onChange={(e) => setData((p) => ({ ...p, birthDate: e.target.value }))} placeholder={isAr ? "تاريخ الميلاد (اختياري)" : "Birth date (optional)"} className={inputClass} />
                      </div>
                    )}
                    {data.occasionType === "honoring" && (
                      <div className="space-y-2 rounded-xl border border-[#C9A6E8]/25 p-3">
                        <input value={data.achievement} onChange={(e) => setData((p) => ({ ...p, achievement: e.target.value }))} placeholder={isAr ? "الإنجاز" : "Achievement"} className={inputClass} />
                        <input value={data.organizer} onChange={(e) => setData((p) => ({ ...p, organizer: e.target.value }))} placeholder={isAr ? "الجهة المنظمة" : "Organizer"} className={inputClass} />
                      </div>
                    )}
                    {data.occasionType === "success" && (
                      <div className="space-y-2 rounded-xl border border-[#C9A6E8]/25 p-3">
                        <input value={data.stage} onChange={(e) => setData((p) => ({ ...p, stage: e.target.value }))} placeholder={isAr ? "المرحلة" : "Stage"} className={inputClass} />
                        <input value={data.congratsPhrase} onChange={(e) => setData((p) => ({ ...p, congratsPhrase: e.target.value }))} placeholder={isAr ? "عبارة التهنئة" : "Congratulations phrase"} className={inputClass} />
                      </div>
                    )}
                    <div>
                      <label className="block mb-1 text-[#DCCEF7]">{isAr ? "التاريخ والوقت" : "Date & Time"}</label>
                      <input
                        type="datetime-local"
                        value={data.eventDate.slice(0, 16)}
                        onChange={(e) => setData((p) => ({ ...p, eventDate: e.target.value ? `${e.target.value}:00.000Z` : p.eventDate }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[#DCCEF7]">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
                      <select value={data.timezone} onChange={(e) => setData((p) => ({ ...p, timezone: e.target.value }))} className={inputClass}>
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>{tz}</option>
                        ))}
                      </select>
                    </div>
                    <input value={data.venue} onChange={(e) => setData((p) => ({ ...p, venue: e.target.value }))} placeholder={isAr ? "اسم المكان / القاعة" : "Venue"} className={inputClass} />
                    <input value={data.city} onChange={(e) => setData((p) => ({ ...p, city: e.target.value }))} placeholder={isAr ? "المدينة" : "City"} className={inputClass} />
                    <input value={data.mapUrl} onChange={(e) => setData((p) => ({ ...p, mapUrl: e.target.value }))} placeholder="Google Maps URL" className={inputClass} />

                    {/* Program stations manager */}
                    <div className="space-y-2 pt-2 border-t border-[#C9A6E8]/20">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#DCCEF7]">{isAr ? "برنامج المناسبة" : "Program"}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setData((p) => ({
                              ...p,
                              stations: [
                                ...p.stations,
                                { id: `st-${Date.now()}`, title: isAr ? "محطة جديدة" : "New Station", time: "22:00", visible: true },
                              ],
                            }))
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#542B78]/60 text-[10px]"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{isAr ? "إضافة" : "Add"}</span>
                        </button>
                      </div>
                      {data.stations.map((st, idx) => (
                        <div key={st.id} className="flex items-center gap-1.5">
                          <input
                            value={st.title}
                            onChange={(e) =>
                              setData((p) => ({
                                ...p,
                                stations: p.stations.map((s) => (s.id === st.id ? { ...s, title: e.target.value } : s)),
                              }))
                            }
                            className={`${inputClass} flex-1`}
                          />
                          <input
                            value={st.time}
                            onChange={(e) =>
                              setData((p) => ({
                                ...p,
                                stations: p.stations.map((s) => (s.id === st.id ? { ...s, time: e.target.value } : s)),
                              }))
                            }
                            className={`${inputClass} w-16`}
                          />
                          <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.map((s) => (s.id === st.id ? { ...s, visible: !s.visible } : s)) }))} className="p-1.5 rounded bg-[#542B78]/40">
                            {st.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          </button>
                          <button type="button" onClick={() => setData((p) => ({ ...p, stations: moveItem(p.stations, idx, -1) }))} className="p-1.5 rounded bg-[#542B78]/40">
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => setData((p) => ({ ...p, stations: moveItem(p.stations, idx, 1) }))} className="p-1.5 rounded bg-[#542B78]/40">
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.filter((s) => s.id !== st.id) }))} className="p-1.5 rounded bg-[#542B78]/40">
                            <Trash2 className="w-3 h-3 text-[#F1A7CB]" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {drawerTab === "texts" && (
                  <div className="space-y-3">
                    <input value={data.guestName} onChange={(e) => setData((p) => ({ ...p, guestName: e.target.value }))} placeholder={isAr ? "اسم المدعو (معاينة)" : "Guest name (preview)"} className={inputClass} />
                    <input value={data.introPhrase} onChange={(e) => setData((p) => ({ ...p, introPhrase: e.target.value }))} placeholder={isAr ? "عبارة الافتتاح" : "Opening phrase"} className={inputClass} />
                    <textarea rows={3} value={data.invitationText} onChange={(e) => setData((p) => ({ ...p, invitationText: e.target.value }))} placeholder={isAr ? "نص الدعوة" : "Invitation text"} className={inputClass} />
                    <input value={data.hostsText} onChange={(e) => setData((p) => ({ ...p, hostsText: e.target.value }))} placeholder={isAr ? "العائلة / الجهة الداعية" : "Host family / organizer"} className={inputClass} />
                    <input value={data.instructions} onChange={(e) => setData((p) => ({ ...p, instructions: e.target.value }))} placeholder={isAr ? "التعليمات الخاصة" : "Special instructions"} className={inputClass} />
                    <input value={data.extraNotes} onChange={(e) => setData((p) => ({ ...p, extraNotes: e.target.value }))} placeholder={isAr ? "ملاحظات إضافية" : "Extra notes"} className={inputClass} />
                    <input value={data.closingText} onChange={(e) => setData((p) => ({ ...p, closingText: e.target.value }))} placeholder={isAr ? "العبارة الختامية" : "Closing message"} className={inputClass} />
                  </div>
                )}

                {drawerTab === "media" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="font-bold text-[#DCCEF7]">{isAr ? "وضع الخصوصية" : "Privacy Mode"}</p>
                      {[
                        { id: "all", ar: "عرض جميع الصور والفيديو", en: "Show all photos & video" },
                        { id: "custom_only", ar: "صور العميل المرفوعة فقط", en: "Customer uploads only" },
                        { id: "no_people", ar: "دعوة بدون صور أشخاص", en: "No people photos (privacy)" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          data-testid={`bb-privacy-${m.id}`}
                          onClick={() => setData((p) => ({ ...p, privacyMode: m.id as BbPrivacyMode }))}
                          className={`w-full text-start px-3 py-2.5 rounded-xl border font-semibold ${
                            data.privacyMode === m.id
                              ? "bg-[#164D44] border-[#C9A6E8] text-[#FFF8F3]"
                              : "bg-[#160D25] border-[#C9A6E8]/25 text-[#DCCEF7]"
                          }`}
                        >
                          {isAr ? m.ar : m.en}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#C9A6E8]/20">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#DCCEF7]">{isAr ? "أجنحة الذكريات (رفع صور)" : "Memories Gallery"}</span>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#542B78] cursor-pointer text-[10px] font-bold">
                          <Upload className="w-3 h-3" />
                          <span>{isAr ? "إضافة صورة" : "Add Photo"}</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddMemoryUpload(e.target.files?.[0])} />
                        </label>
                      </div>
                      {data.memories.map((m, idx) => (
                        <div key={m.id} className="rounded-xl bg-[#542B78]/20 border border-[#C9A6E8]/25 p-2 space-y-2">
                          <div className="flex items-center gap-2">
                            <img src={m.src} alt="" className="w-10 h-10 rounded-lg object-cover" />
                            <input
                              value={m.caption}
                              onChange={(e) =>
                                setData((p) => ({
                                  ...p,
                                  memories: p.memories.map((x) => (x.id === m.id ? { ...x, caption: e.target.value } : x)),
                                }))
                              }
                              className={`${inputClass} flex-1`}
                            />
                            <button type="button" onClick={() => setData((p) => ({ ...p, memories: p.memories.map((x) => ({ ...x, isPrimary: x.id === m.id })) }))} className="p-1.5 rounded bg-[#542B78]/40">
                              <Star className={`w-3 h-3 ${m.isPrimary ? "text-[#F1A7CB] fill-[#F1A7CB]" : "text-[#DCCEF7]"}`} />
                            </button>
                            <button type="button" onClick={() => setData((p) => ({ ...p, memories: moveItem(p.memories, idx, -1) }))} className="p-1.5 rounded bg-[#542B78]/40">
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button type="button" onClick={() => setData((p) => ({ ...p, memories: moveItem(p.memories, idx, 1) }))} className="p-1.5 rounded bg-[#542B78]/40">
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button type="button" onClick={() => setData((p) => ({ ...p, memories: p.memories.filter((x) => x.id !== m.id) }))} className="p-1.5 rounded bg-[#542B78]/40">
                              <Trash2 className="w-3 h-3 text-[#F1A7CB]" />
                            </button>
                          </div>
                          <div className="flex gap-1">
                            {(["top", "center", "bottom"] as BbCropFocus[]).map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() =>
                                  setData((p) => ({
                                    ...p,
                                    memories: p.memories.map((x) => (x.id === m.id ? { ...x, crop: c } : x)),
                                  }))
                                }
                                className={`flex-1 py-1 rounded text-[10px] ${m.crop === c ? "bg-[#C9A6E8] text-[#160D25] font-bold" : "bg-[#160D25] text-[#DCCEF7]"}`}
                              >
                                {c}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#C9A6E8]/20">
                      <p className="font-bold text-[#DCCEF7]">{isAr ? "استبدال صور المشاهد (معاينة محلية)" : "Replace Scene Images (Local Preview)"}</p>
                      {SCENE_LABELS.map((s) => (
                        <div key={s.key} className="flex items-center justify-between gap-2">
                          <span className="truncate text-[#DCCEF7]">{isAr ? s.ar : s.en}</span>
                          <label className="px-2.5 py-1 rounded-lg bg-[#542B78]/60 hover:bg-[#542B78] cursor-pointer text-[10px] shrink-0">
                            {isAr ? "استبدال" : "Replace"}
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSceneFileUpload(s.key, e.target.files?.[0])} />
                          </label>
                        </div>
                      ))}
                      <p className="text-[10px] text-[#DCCEF7]/65">
                        {isAr
                          ? "ملاحظة: رفع الفيديو إلى الخادم غير مفعّل حالياً في المنصة (/api/v1/uploads يدعم الصور فقط حتى 3 MB)."
                          : "Note: Server-side video upload is not yet enabled (/api/v1/uploads supports images up to 3 MB only)."}
                      </p>
                    </div>
                  </div>
                )}

                {drawerTab === "display" && (
                  <div className="space-y-2.5">
                    <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#542B78]/20 border border-[#C9A6E8]/25">
                      <span>{isAr ? "تفعيل رسائل الأمنيات" : "Enable wish messages"}</span>
                      <input type="checkbox" checked={data.enableWishes} onChange={(e) => setData((p) => ({ ...p, enableWishes: e.target.checked }))} />
                    </label>
                    <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#542B78]/20 border border-[#C9A6E8]/25">
                      <span>{isAr ? "تقليل الحركة (للأجهزة الضعيفة)" : "Reduce motion"}</span>
                      <input type="checkbox" checked={data.reduceMotionManual} onChange={(e) => setData((p) => ({ ...p, reduceMotionManual: e.target.checked }))} />
                    </label>
                    <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#542B78]/20 border border-[#C9A6E8]/25">
                      <span>{isAr ? "معرض شبكي تقليدي" : "Classic grid gallery"}</span>
                      <input type="checkbox" checked={data.classicGallery} onChange={(e) => setData((p) => ({ ...p, classicGallery: e.target.checked }))} />
                    </label>
                    {[
                      { k: "showCountdown", ar: "العداد التنازلي (زهرة الزمن)", en: "Countdown" },
                      { k: "showMemories", ar: "أجنحة الذكريات", en: "Memories Gallery" },
                      { k: "showPath", ar: "مسار الزهور", en: "Botanical Path" },
                      { k: "showLetter", ar: "بطاقة الدعوة", en: "Botanical Letter" },
                      { k: "showRoute", ar: "الموقع والخريطة", en: "Venue Map" },
                      { k: "showWish", ar: "فراشة الأمنيات (RSVP)", en: "Wish Butterfly RSVP" },
                    ].map((sec) => (
                      <label key={sec.k} className="flex items-center justify-between p-2.5 rounded-xl bg-[#164D44]/25 border border-[#C9A6E8]/20">
                        <span>{isAr ? sec.ar : sec.en}</span>
                        <input
                          type="checkbox"
                          checked={data.sections[sec.k as keyof BbPersonalization["sections"]]}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              sections: { ...p.sections, [sec.k]: e.target.checked },
                            }))
                          }
                        />
                      </label>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined") window.localStorage.removeItem(storageKey);
                        setData(buildDefaults());
                      }}
                      className="w-full py-2 rounded-xl border border-[#F1A7CB]/40 text-[#F1A7CB] text-[11px] font-semibold"
                    >
                      {isAr ? "إعادة تعيين المسودة" : "Reset draft"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
