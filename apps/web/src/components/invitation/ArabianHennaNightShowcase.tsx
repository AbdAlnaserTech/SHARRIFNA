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
  Download,
  CameraOff,
  Coffee,
  Palette,
  Flame,
  Hand,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export type AhnOccasionType =
  | "henna"
  | "engagement"
  | "milkah"
  | "ladies_reception"
  | "heritage"
  | "custom";

export type AhnPrivacyMode = "default" | "custom_only" | "no_people";

export type AhnCropFocus = "center" | "top" | "bottom";

export type AhnMotifId =
  | "jasmine"
  | "arab_rose"
  | "palm"
  | "pearl"
  | "geometric"
  | "royal_bride";

export type AhnSceneKey =
  | "mabkhara"
  | "courtyard"
  | "bride"
  | "hennaHand"
  | "friends"
  | "hospitality"
  | "letter"
  | "finale";

export interface AhnProgramStation {
  id: string;
  title: string;
  time: string;
  detail: string;
  visible: boolean;
}

export interface AhnGalleryPhoto {
  id: string;
  src: string;
  caption: string;
  crop: AhnCropFocus;
  isPrimary?: boolean;
}

export interface AhnDressSwatch {
  id: string;
  name: string;
  hex: string;
}

export interface AhnRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface ArabianHennaNightShowcaseProps {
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
  timezone?: string;
  guestNameProp?: string | null;
  brideNameProp?: string | null;
  groomNameProp?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  dressCodeAr?: string | null;
  dressCodeEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  maxCompanions?: number;
  isPreview?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void | Promise<void>;
  onRsvpSubmit?: (payload: AhnRsvpPayload) => void | Promise<void>;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

interface AhnPersonalization {
  occasionType: AhnOccasionType;
  customOccasionTitle: string;
  honoreeName: string;
  guestName: string;
  familyName: string;
  introPhrase: string;
  invitationTitle: string;
  invitationText: string;
  showBasmala: boolean;
  basmalaText: string;
  hijriDate: string;
  receptionTime: string;
  startTime: string;
  dinnerTime: string;
  instructions: string;
  dressNote: string;
  showNoPhotoNotice: boolean;
  noPhotoNotice: string;
  extraNotes: string;
  closingText: string;
  eventDate: string;
  timezone: string;
  venue: string;
  city: string;
  address: string;
  arrivalInstructions: string;
  mapUrl: string;
  stations: AhnProgramStation[];
  showDressPalette: boolean;
  swatches: AhnDressSwatch[];
  privacyMode: AhnPrivacyMode;
  disableGallery: boolean;
  hideVideo: boolean;
  sceneOverrides: Partial<Record<AhnSceneKey, string>>;
  photos: AhnGalleryPhoto[];
  allowedMotifs: AhnMotifId[];
  allowedColors: string[];
  reduceMotionManual: boolean;
  classicGallery: boolean;
  sections: {
    showDesigner: boolean;
    showMirror: boolean;
    showKeepsake: boolean;
    showCountdown: boolean;
    showGallery: boolean;
    showHospitality: boolean;
    showLetter: boolean;
    showLocation: boolean;
    showRsvp: boolean;
  };
}

const DEFAULT_SCENES: Record<AhnSceneKey, string> = {
  mabkhara: "/images/templates/saffron-mehfil-henna-night/01-mabkhara.webp",
  courtyard: "/images/templates/saffron-mehfil-henna-night/02-courtyard.webp",
  bride: "/images/templates/saffron-mehfil-henna-night/03-bride.webp",
  hennaHand: "/images/templates/saffron-mehfil-henna-night/04-henna-hand.webp",
  friends: "/images/templates/saffron-mehfil-henna-night/05-friends-henna.webp",
  hospitality: "/images/templates/saffron-mehfil-henna-night/06-hospitality.webp",
  letter: "/images/templates/saffron-mehfil-henna-night/07-embroidered-card.webp",
  finale: "/images/templates/saffron-mehfil-henna-night/08-jasmine-finale.webp",
};

const DEFAULT_VIDEO = "/videos/themes/reel_arabian_henna_night.mp4";

const HENNA_MOTIFS: Array<{ id: AhnMotifId; ar: string; en: string }> = [
  { id: "jasmine", ar: "نقش الياسمين", en: "Jasmine Vine" },
  { id: "arab_rose", ar: "نقش الوردة العربية", en: "Arabian Rose" },
  { id: "palm", ar: "نقش النخلة", en: "Desert Palm" },
  { id: "pearl", ar: "نقش اللؤلؤ", en: "Pearl Drops" },
  { id: "geometric", ar: "نقش الزخرفة الهندسية", en: "Geometric Star" },
  { id: "royal_bride", ar: "نقش العروس الملكي", en: "Royal Bride Mandala" },
];

const HENNA_COLORS: Array<{ hex: string; ar: string; en: string }> = [
  { hex: "#843E25", ar: "البني الطبيعي", en: "Natural Henna" },
  { hex: "#B86D42", ar: "النحاسي الدافئ", en: "Warm Copper" },
  { hex: "#681B32", ar: "العنابي الملكي", en: "Royal Burgundy" },
  { hex: "#C59A52", ar: "الذهبي الرقمي", en: "Antique Gold" },
  { hex: "#064E3B", ar: "الأخضر الزمردي", en: "Emerald Green" },
];

const SKIN_TONES = [
  { id: "fair", ar: "فاتحة", hex: "#F2D3B8" },
  { id: "warm", ar: "حنطية دافئة", hex: "#DFB08A" },
  { id: "olive", ar: "برونزية", hex: "#C38A62" },
  { id: "deep", ar: "سمراء غنية", hex: "#8D5B3E" },
];

const DEFAULT_SWATCHES: AhnDressSwatch[] = [
  { id: "sw-1", name: "زمردي", hex: "#064E3B" },
  { id: "sw-2", name: "عنابي", hex: "#681B32" },
  { id: "sw-3", name: "شمبانيا", hex: "#E6D2B5" },
  { id: "sw-4", name: "نحاسي", hex: "#B86D42" },
  { id: "sw-5", name: "بيج", hex: "#D6C3A8" },
  { id: "sw-6", name: "وردي غباري", hex: "#C88D94" },
];

const OCCASION_OPTIONS: Array<{ id: AhnOccasionType; ar: string; en: string }> = [
  { id: "henna", ar: "ليلة حناء", en: "Henna Night" },
  { id: "engagement", ar: "حفلة خطوبة", en: "Engagement" },
  { id: "milkah", ar: "حفلة ملكة", en: "Milkah" },
  { id: "ladies_reception", ar: "استقبال نسائي", en: "Ladies Reception" },
  { id: "heritage", ar: "احتفال تراثي", en: "Heritage Gathering" },
  { id: "custom", ar: "مناسبة مخصصة", en: "Custom Event" },
];

const SCENE_LABELS: Array<{ key: AhnSceneKey; ar: string; en: string }> = [
  { key: "mabkhara", ar: "المبخرة والعود (الافتتاحية)", en: "Oud Mabkhara" },
  { key: "courtyard", ar: "الفناء التراثي", en: "Heritage Courtyard" },
  { key: "bride", ar: "صورة العروس / صاحبة المناسبة", en: "Bride Portrait" },
  { key: "hennaHand", ar: "رسم الحناء على اليد", en: "Henna Hand Art" },
  { key: "friends", ar: "أمسية الصديقات والحناء", en: "Friends Gathering" },
  { key: "hospitality", ar: "صينية الضيافة والدلة", en: "Hospitality Tray" },
  { key: "letter", ar: "الدعوة المطرزة", en: "Embroidered Card" },
  { key: "finale", ar: "فناء الياسمين الختامي", en: "Jasmine Finale" },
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

// Deterministic smoke & jasmine positions (zero Math.random for SSR/hydration safety)
const JASMINE_PETALS = [
  { x: 10, d: 0, dur: 9.5, s: 0.9 },
  { x: 24, d: 1.8, dur: 11.2, s: 0.75 },
  { x: 40, d: 0.7, dur: 10.4, s: 1.0 },
  { x: 58, d: 2.5, dur: 12.0, s: 0.8 },
  { x: 74, d: 1.2, dur: 9.8, s: 0.85 },
  { x: 88, d: 3.1, dur: 11.0, s: 0.72 },
];

function sanitizeUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return null;
}

/** 6 genuinely distinct custom SVG henna motifs (used in Designer, Mirror & PNG Export) */
function getHennaMotifInnerMarkup(motif: AhnMotifId, color: string): string {
  switch (motif) {
    case "jasmine":
      return `
        <path d="M100 175 C95 140, 112 108, 100 66 C94 46, 100 32, 100 22" stroke="${color}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M100 142 C72 132, 58 112, 62 96 C78 100, 92 118, 100 142 Z" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="1.8"/>
        <path d="M100 120 C128 110, 144 92, 138 74 C122 80, 108 98, 100 120 Z" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="1.8"/>
        <circle cx="100" cy="54" r="7" fill="none" stroke="${color}" stroke-width="1.8"/>
        <path d="M100 34 C94 42, 94 48, 100 47 C106 48, 106 42, 100 34 Z" stroke="${color}" stroke-width="1.5" fill="${color}" fill-opacity="0.3"/>
        <path d="M80 54 C88 48, 94 48, 93 54 C94 60, 88 60, 80 54 Z" stroke="${color}" stroke-width="1.5" fill="${color}" fill-opacity="0.3"/>
        <path d="M120 54 C112 48, 106 48, 107 54 C106 60, 112 60, 120 54 Z" stroke="${color}" stroke-width="1.5" fill="${color}" fill-opacity="0.3"/>
        <path d="M100 74 C94 66, 94 60, 100 61 C106 60, 106 66, 100 74 Z" stroke="${color}" stroke-width="1.5" fill="${color}" fill-opacity="0.3"/>
        <circle cx="72" cy="84" r="2.6" fill="${color}"/>
        <circle cx="128" cy="64" r="2.6" fill="${color}"/>
        <circle cx="100" cy="182" r="3" fill="${color}"/>
      `;
    case "arab_rose":
      return `
        <circle cx="100" cy="100" r="14" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.15"/>
        <circle cx="100" cy="100" r="6" fill="${color}"/>
        ${[0, 60, 120, 180, 240, 300]
          .map(
            (a) =>
              `<path d="M100 84 C84 62, 86 38, 100 30 C114 38, 116 62, 100 84 Z" transform="rotate(${a} 100 100)" stroke="${color}" stroke-width="1.9" fill="${color}" fill-opacity="0.14"/>`
          )
          .join("")}
        ${[30, 90, 150, 210, 270, 330]
          .map(
            (a) =>
              `<path d="M100 70 C90 56, 92 42, 100 36 C108 42, 110 56, 100 70 Z" transform="rotate(${a} 100 100)" stroke="${color}" stroke-width="1.4" fill="none"/>
               <circle cx="100" cy="24" r="2.8" transform="rotate(${a} 100 100)" fill="${color}"/>`
          )
          .join("")}
        <circle cx="100" cy="100" r="56" stroke="${color}" stroke-width="1.1" stroke-dasharray="4 4" fill="none"/>
      `;
    case "palm":
      return `
        <path d="M100 180 Q96 128 100 64" stroke="${color}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M100 166 C80 156, 62 146, 48 130" stroke="${color}" stroke-width="2" fill="none"/>
        <path d="M100 166 C120 156, 138 146, 152 130" stroke="${color}" stroke-width="2" fill="none"/>
        <path d="M100 64 C76 48, 46 50, 28 74 C52 68, 76 68, 100 82" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.18"/>
        <path d="M100 64 C124 48, 154 50, 172 74 C148 68, 124 68, 100 82" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.18"/>
        <path d="M100 62 C82 34, 56 26, 40 36 C62 42, 82 52, 100 70" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.22"/>
        <path d="M100 62 C118 34, 144 26, 160 36 C138 42, 118 52, 100 70" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.22"/>
        <path d="M100 60 C92 34, 92 20, 100 16 C108 20, 108 34, 100 60 Z" stroke="${color}" stroke-width="1.8" fill="${color}" fill-opacity="0.26"/>
        <circle cx="88" cy="112" r="2.6" fill="${color}"/><circle cx="112" cy="112" r="2.6" fill="${color}"/>
        <circle cx="84" cy="128" r="2.2" fill="${color}"/><circle cx="116" cy="128" r="2.2" fill="${color}"/>
      `;
    case "pearl":
      return `
        <path d="M100 22 C136 52, 136 148, 100 178 C64 148, 64 52, 100 22 Z" stroke="${color}" stroke-width="1.9" fill="none"/>
        <path d="M100 42 C122 66, 122 134, 100 158 C78 134, 78 66, 100 42 Z" stroke="${color}" stroke-width="1.4" stroke-dasharray="3 3" fill="${color}" fill-opacity="0.1"/>
        ${[34, 52, 72, 92, 112, 132, 152, 168]
          .map((y) => `<circle cx="100" cy="${y}" r="${y === 100 ? 6 : 3.2}" fill="${color}" fill-opacity="0.85"/>`)
          .join("")}
        <circle cx="100" cy="100" r="10" fill="none" stroke="${color}" stroke-width="1.8"/>
        <circle cx="64" cy="100" r="4" fill="${color}"/><circle cx="136" cy="100" r="4" fill="${color}"/>
        <circle cx="52" cy="82" r="2.4" fill="${color}"/><circle cx="148" cy="82" r="2.4" fill="${color}"/>
        <circle cx="52" cy="118" r="2.4" fill="${color}"/><circle cx="148" cy="118" r="2.4" fill="${color}"/>
      `;
    case "geometric":
      return `
        <rect x="52" y="52" width="96" height="96" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.1"/>
        <rect x="52" y="52" width="96" height="96" transform="rotate(45 100 100)" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.1"/>
        <circle cx="100" cy="100" r="34" stroke="${color}" stroke-width="1.8" fill="none"/>
        <rect x="76" y="76" width="48" height="48" stroke="${color}" stroke-width="1.4" fill="none"/>
        <rect x="76" y="76" width="48" height="48" transform="rotate(45 100 100)" stroke="${color}" stroke-width="1.4" fill="none"/>
        <circle cx="100" cy="100" r="8" fill="${color}"/>
        <circle cx="100" cy="22" r="3" fill="${color}"/><circle cx="100" cy="178" r="3" fill="${color}"/>
        <circle cx="22" cy="100" r="3" fill="${color}"/><circle cx="178" cy="100" r="3" fill="${color}"/>
      `;
    case "royal_bride":
    default:
      return `
        <circle cx="100" cy="100" r="68" stroke="${color}" stroke-width="1.6" stroke-dasharray="6 4" fill="none"/>
        <circle cx="100" cy="100" r="50" stroke="${color}" stroke-width="2" fill="none"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315]
          .map(
            (a) =>
              `<path d="M100 50 C88 30, 92 16, 100 12 C108 16, 112 30, 100 50 Z" transform="rotate(${a} 100 100)" stroke="${color}" stroke-width="1.7" fill="${color}" fill-opacity="0.22"/>
               <circle cx="100" cy="28" r="2.2" transform="rotate(${a} 100 100)" fill="#F7EBD5"/>`
          )
          .join("")}
        ${[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]
          .map(
            (a) =>
              `<path d="M100 66 Q92 54 100 44 Q108 54 100 66 Z" transform="rotate(${a} 100 100)" stroke="${color}" stroke-width="1.3" fill="${color}" fill-opacity="0.16"/>`
          )
          .join("")}
        <circle cx="100" cy="100" r="22" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity="0.16"/>
        <circle cx="100" cy="100" r="9" fill="${color}"/>
      `;
  }
}

function HennaMotifSvg({
  motif,
  color,
  className = "w-28 h-28",
}: {
  motif: AhnMotifId;
  color: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: getHennaMotifInnerMarkup(motif, color) }}
    />
  );
}

/** Circular Henna Ring Countdown Unit */
function HennaCountdownRing({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const ratio = Math.max(0.06, Math.min(1, 1 - Math.min(max, value) / Math.max(1, max)));
  const offset = circ * (1 - ratio);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
        <svg viewBox="0 0 92 92" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle cx="46" cy="46" r={radius} stroke="#C59A52" strokeOpacity="0.22" strokeWidth="4" fill="#032C24" />
          <circle cx="46" cy="46" r="42" stroke="#C59A52" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 4" fill="none" />
          <circle
            cx="46"
            cy="46"
            r={radius}
            stroke="#C59A52"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            fill="none"
          />
        </svg>
        <span className="absolute text-lg sm:text-2xl font-bold text-[#F7EBD5] tabular-nums">
          {String(Math.max(0, value)).padStart(2, "0")}
        </span>
      </div>
      <span className="text-[11px] font-semibold text-[#C59A52]">{label}</span>
    </div>
  );
}

export function ArabianHennaNightShowcase({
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
  brideNameProp,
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
}: ArabianHennaNightShowcaseProps) {
  const [lang, setLang] = useState<"ar" | "en">(locale);
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => {
    setLang(locale);
  }, [locale]);

  const storageKey = `invailix:saffron-mehfil-v2:${storageScope}`;

  const buildDefaults = useCallback((): AhnPersonalization => {
    const defaultHonoree =
      (isAr ? brideNameProp || headlineAr : brideNameProp || headlineEn) ||
      (isPreview ? (isAr ? "الجوهرة" : "Al-Jawharah") : "");
    return {
      occasionType: "henna",
      customOccasionTitle: isPreview ? (isAr ? "ليلة حناء" : "Henna Night") : "",
      honoreeName: defaultHonoree,
      guestName: guestNameProp || "",
      familyName:
        (isAr ? hostsAr : hostsEn) ||
        (isPreview ? (isAr ? "بكل الحب من عائلتنا الكريمة" : "With love from our family") : ""),
      introPhrase: isAr ? "بكل الحب والفرح" : "With love and joy",
      invitationTitle: isAr ? "ليلة الحنّاء" : "Arabian Henna Night",
      invitationText:
        (isAr ? poemAr : poemEn) ||
        (isPreview
          ? isAr
            ? "بعبير العود والياسمين ندعوكِ لمشاركتنا ليلة حنّاء تفيض فرحاً وأصالةً وبهاء"
            : "With oud fragrance and white jasmine, we warmly invite you to an unforgettable Arabian Henna Night."
          : ""),
      showBasmala: true,
      basmalaText: isAr ? "بسم الله الرحمن الرحيم" : "In the Name of God",
      hijriDate: isPreview ? (isAr ? "20 محرم 1449 هـ" : "20 Muharram 1449 AH") : "",
      receptionTime: "19:30",
      startTime: "20:30",
      dinnerTime: "22:00",
      instructions:
        (isAr ? dressCodeAr : dressCodeEn) ||
        (isPreview
          ? isAr
            ? "إطلالة تراثية أو مسائية أنيقة بدرجات الزمردي أو العنابي أو الشمبانيا"
            : "Heritage or evening attire in emerald, burgundy, or champagne tones"
          : ""),
      dressNote: isAr
        ? "نقترح درجات المخمل الزمردي والعنابي والنحاسي والشمبانيا"
        : "Suggested palette: emerald velvet, burgundy, copper, and champagne",
      showNoPhotoNotice: true,
      noPhotoNotice: isAr
        ? "حرصاً على خصوصية الحاضرات، يُرجى عدم التصوير داخل الحفل"
        : "To respect guests' privacy, kindly refrain from photography",
      extraNotes: (isAr ? notesAr : notesEn) || "",
      closingText:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr ? "تعطرت ليلتنا بحضوركن · ودامت أفراحكن" : "Our night bloomed with your presence"),
      eventDate: eventDate || "2027-06-25T19:30:00.000Z",
      timezone: timezone || "Asia/Riyadh",
      venue:
        (isAr ? venueAr : venueEn) ||
        (isPreview ? (isAr ? "فناء قصر الياسمين التراثي" : "Yasmin Heritage Courtyard") : ""),
      city: (isAr ? cityAr : cityEn) || (isPreview ? (isAr ? "الرياض" : "Riyadh") : ""),
      address:
        (isAr ? addressAr : addressEn) ||
        (isPreview ? (isAr ? "الحي التراثي · الرياض" : "Heritage District · Riyadh") : ""),
      arrivalInstructions: isAr
        ? "البوابة الشرقية المزينة بالفوانيس النحاسية — تتوفر خدمة صف السيارات"
        : "East gate adorned with brass lanterns — valet parking available",
      mapUrl: mapUrl || "",
      stations: [
        { id: "st-1", title: isAr ? "فنجان الاستقبال" : "Welcome Coffee", time: "19:30", detail: isAr ? "القهوة السعودية والتمور والبخور" : "Saudi coffee, dates & oud welcome", visible: true },
        { id: "st-2", title: isAr ? "موعد نقش الحناء" : "Henna Artistry", time: "20:00", detail: isAr ? "ركن فنانات الحناء والياسمين" : "Live henna corner & jasmine garlands", visible: true },
        { id: "st-3", title: isAr ? "وقت التصوير" : "Portrait Hour", time: "20:45", detail: isAr ? "في الفناء التراثي تحت المشربيات" : "In the lit mashrabiya courtyard", visible: true },
        { id: "st-4", title: isAr ? "بداية الاحتفال" : "Celebration Begins", time: "21:15", detail: isAr ? "دخول صاحبة المناسبة" : "Grand entrance & cheers", visible: true },
        { id: "st-5", title: isAr ? "موعد العشاء" : "Dinner Feast", time: "22:00", detail: isAr ? "ضيافة سعودية فاخرة" : "Fine Saudi hospitality buffet", visible: true },
        { id: "st-6", title: isAr ? "توزيع الهدايا" : "Keepsake Gifts", time: "23:00", detail: isAr ? "تذكارات العود والياسمين" : "Oud & jasmine favors", visible: true },
      ],
      showDressPalette: true,
      swatches: DEFAULT_SWATCHES,
      privacyMode: "default",
      disableGallery: false,
      hideVideo: false,
      sceneOverrides: customPhotoUrl ? { bride: customPhotoUrl } : {},
      photos: customPhotoUrl
        ? [{ id: "ahn-p-custom", src: customPhotoUrl, caption: isAr ? "ذكرى ليلة الحناء" : "Henna memory", crop: "center", isPrimary: true }]
        : isPreview
        ? [
            { id: "ahn-p-1", src: DEFAULT_SCENES.friends, caption: isAr ? "أمسية الصديقات وضحكات الفرح" : "Joyful evening with dear friends", crop: "center", isPrimary: true },
            { id: "ahn-p-2", src: DEFAULT_SCENES.bride, caption: isAr ? "إطلالة الزمرد والياسمين" : "Emerald velvet & jasmine glow", crop: "top", isPrimary: false },
            { id: "ahn-p-3", src: DEFAULT_SCENES.hennaHand, caption: isAr ? "أنامل ترسم حكاية الفرح" : "Botanical henna artistry", crop: "center", isPrimary: false },
          ]
        : [],
      allowedMotifs: HENNA_MOTIFS.map((m) => m.id),
      allowedColors: HENNA_COLORS.map((c) => c.hex),
      reduceMotionManual: false,
      classicGallery: false,
      sections: {
        showDesigner: true,
        showMirror: true,
        showKeepsake: true,
        showCountdown: true,
        showGallery: true,
        showHospitality: true,
        showLetter: true,
        showLocation: true,
        showRsvp: true,
      },
    };
  }, [
    isAr,
    isPreview,
    brideNameProp,
    headlineAr,
    headlineEn,
    guestNameProp,
    hostsAr,
    hostsEn,
    poemAr,
    poemEn,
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

  const [data, setData] = useState<AhnPersonalization>(buildDefaults);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);
    const fn = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const reducedMotion = systemReducedMotion || data.reduceMotionManual;

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!disableLocalDraftOverwrite) {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AhnPersonalization>;
          setData((prev) => ({
            ...prev,
            ...parsed,
            sections: { ...prev.sections, ...(parsed.sections || {}) },
            sceneOverrides: { ...prev.sceneOverrides, ...(parsed.sceneOverrides || {}) },
            photos: Array.isArray(parsed.photos) ? parsed.photos : prev.photos,
            stations: Array.isArray(parsed.stations) ? parsed.stations : prev.stations,
            swatches: Array.isArray(parsed.swatches) ? parsed.swatches : prev.swatches,
          }));
        }
      } catch {
        // Ignore invalid local draft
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

  // Privacy mode guarantees: in `no_people` mode NEVER load images 3, 4, 5 OR video containing people!
  const isNoPeople = data.privacyMode === "no_people";
  const hasCustomVideo = Boolean(
    heroVideoUrl && heroVideoUrl !== DEFAULT_VIDEO && !heroVideoUrl.includes("reel_saffron_mehfil")
  );
  const canShowVideo = !data.hideVideo && (hasCustomVideo || !isNoPeople);
  const resolvedVideoSrc = hasCustomVideo ? heroVideoUrl : !isNoPeople ? DEFAULT_VIDEO : null;

  const getScene = useCallback(
    (key: AhnSceneKey): string => {
      if (isNoPeople && (key === "bride" || key === "hennaHand" || key === "friends")) {
        return DEFAULT_SCENES.courtyard;
      }
      return data.sceneOverrides[key] || DEFAULT_SCENES[key];
    },
    [data.sceneOverrides, isNoPeople]
  );

  // Journey stage: "oud" -> "video" -> "canvas"
  const [stage, setStage] = useState<"oud" | "video" | "canvas">("oud");
  const [igniting, setIgniting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const handleIgnite = () => {
    if (igniting) return;
    setIgniting(true);
    window.setTimeout(() => {
      if (canShowVideo && resolvedVideoSrc) setStage("video");
      else setStage("canvas");
      setIgniting(false);
    }, reducedMotion ? 100 : 750);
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
      setStage("oud");
    }
  };

  // Real-time countdown (Asia/Riyadh default, zero negative values)
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = useMemo(() => {
    const p = new Date(data.eventDate).getTime();
    return Number.isFinite(p) ? p : Date.now() + 86_400_000 * 14;
  }, [data.eventDate]);

  const remainingMs = Math.max(0, targetMs - nowMs);
  const days = Math.floor(remainingMs / 86_400_000);
  const hours = Math.floor((remainingMs / 3_600_000) % 24);
  const minutes = Math.floor((remainingMs / 60_000) % 60);
  const seconds = Math.floor((remainingMs / 1000) % 60);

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

  const occasionLabel = useMemo(() => {
    const found = OCCASION_OPTIONS.find((o) => o.id === data.occasionType);
    if (data.occasionType === "custom" && data.customOccasionTitle.trim()) return data.customOccasionTitle.trim();
    return isAr ? found?.ar || "ليلة حناء" : found?.en || "Henna Night";
  }, [data.occasionType, data.customOccasionTitle, isAr]);

  // === EXCLUSIVE FEATURES STATE: Henna Designer, Henna Mirror, Keepsake PNG Export ===
  const [selectedMotif, setSelectedMotif] = useState<AhnMotifId>("royal_bride");
  const [hennaColor, setHennaColor] = useState<string>("#843E25");
  const [motifScale, setMotifScale] = useState<number>(1);
  const [motifX, setMotifX] = useState<number>(50);
  const [motifY, setMotifY] = useState<number>(54);
  const [handSide, setHandSide] = useState<"right" | "left">("right");
  const [skinTone, setSkinTone] = useState<string>(SKIN_TONES[1]!.hex);
  const [keepsakeGuest, setKeepsakeGuest] = useState<string>(data.guestName || (isAr ? "سارة" : "Sarah"));
  const [keepsakePhrase, setKeepsakePhrase] = useState<string>(
    isAr ? "نقشتكِ ذكرى من فرحتنا" : "Your henna keepsake from our joyful night"
  );
  const [keepsakeTheme, setKeepsakeTheme] = useState<"emerald" | "ivory">("emerald");
  const [keepsakeFormat, setKeepsakeFormat] = useState<"story" | "square">("square");
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const keepsakeRef = useRef<HTMLElement | null>(null);

  const availableMotifs = useMemo(
    () => HENNA_MOTIFS.filter((m) => data.allowedMotifs.includes(m.id)),
    [data.allowedMotifs]
  );
  const availableColors = useMemo(
    () => HENNA_COLORS.filter((c) => data.allowedColors.includes(c.hex)),
    [data.allowedColors]
  );

  // Real client-side Canvas PNG keepsake export (zero private links/tokens!)
  const exportKeepsakePng = async (formatOverride?: "story" | "square") => {
    const fmt = formatOverride || keepsakeFormat;
    const width = 1080;
    const height = fmt === "story" ? 1920 : 1080;
    setExporting(true);
    setExportStatus(null);

    try {
      if (typeof document !== "undefined" && document.fonts) {
        await document.fonts.ready;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      // Background
      const isEmerald = keepsakeTheme === "emerald";
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      if (isEmerald) {
        bgGrad.addColorStop(0, "#032C24");
        bgGrad.addColorStop(0.55, "#064E3B");
        bgGrad.addColorStop(1, "#681B32");
      } else {
        bgGrad.addColorStop(0, "#FBF5EA");
        bgGrad.addColorStop(1, "#F0DEC3");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Ornate border
      const borderCol = isEmerald ? "#C59A52" : "#843E25";
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 6;
      ctx.strokeRect(54, 54, width - 108, height - 108);
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, width - 144, height - 144);

      const textMain = isEmerald ? "#F7EBD5" : "#2D1810";
      const textAccent = isEmerald ? "#C59A52" : "#681B32";

      // Header text
      ctx.direction = isAr ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.fillStyle = textAccent;
      ctx.font = `bold ${fmt === "story" ? 44 : 36}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(
        isAr ? `ذكرى من ${occasionLabel} ${data.honoreeName}` : `Keepsake from ${data.honoreeName}'s ${occasionLabel}`,
        width / 2,
        fmt === "story" ? 280 : 185
      );

      // Draw selected SVG henna motif cleanly onto canvas
      const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="520" height="520">${getHennaMotifInnerMarkup(selectedMotif, isEmerald ? (hennaColor === "#064E3B" ? "#C59A52" : hennaColor) : hennaColor)}</svg>`;
      const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const mSize = fmt === "story" ? 560 : 420;
          ctx.drawImage(img, (width - mSize) / 2, fmt === "story" ? 460 : 250, mSize, mSize);
          URL.revokeObjectURL(blobUrl);
          resolve();
        };
        img.onerror = () => {
          URL.revokeObjectURL(blobUrl);
          resolve();
        };
        img.src = blobUrl;
      });

      // Guest Name
      const baseY = fmt === "story" ? 1180 : 755;
      ctx.fillStyle = textMain;
      ctx.font = `bold ${fmt === "story" ? 58 : 46}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(
        isAr ? `إلى الغالية ${keepsakeGuest || "ضيفتنا"}` : `To dear ${keepsakeGuest || "Guest"}`,
        width / 2,
        baseY
      );

      // Phrase
      ctx.fillStyle = textAccent;
      ctx.font = `${fmt === "story" ? 38 : 30}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(keepsakePhrase, width / 2, baseY + (fmt === "story" ? 90 : 70));

      // Date (never includes private invite link or token!)
      ctx.fillStyle = textMain;
      ctx.font = `${fmt === "story" ? 30 : 26}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(formattedDate, width / 2, baseY + (fmt === "story" ? 185 : 140));

      ctx.fillStyle = textAccent;
      ctx.font = `bold 24px sans-serif`;
      ctx.fillText("INVAILIX · ARABIAN HENNA NIGHT", width / 2, height - 110);

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `henna-keepsake-${fmt}-${width}x${height}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setExportStatus(
        isAr
          ? `تم إنشاء وتنزيل بطاقتك (${width}×${height} PNG)`
          : `Downloaded your keepsake (${width}×${height} PNG)`
      );
    } catch {
      setExportStatus(isAr ? "تعذر تصدير الصورة الآن" : "Could not export PNG right now");
    } finally {
      setExporting(false);
    }
  };

  // Gallery photos
  const visiblePhotos = useMemo(() => {
    if (isNoPeople || data.disableGallery) return [];
    if (data.privacyMode === "custom_only") {
      return data.photos.filter(
        (p) => p.src.startsWith("data:") || p.src.startsWith("blob:") || p.src.startsWith("/api/v1/uploads")
      );
    }
    return data.photos;
  }, [data.photos, data.privacyMode, data.disableGallery, isNoPeople]);

  const [lightboxPhoto, setLightboxPhoto] = useState<AhnGalleryPhoto | null>(null);
  const [activeStationId, setActiveStationId] = useState<string>("st-1");
  const [selectedSwatchId, setSelectedSwatchId] = useState<string>("sw-1");
  const [locationRevealed, setLocationRevealed] = useState(true);

  // RSVP state (zero fake server success!)
  const [rsvpGuestName, setRsvpGuestName] = useState(data.guestName || "");
  const [rsvpChoice, setRsvpChoice] = useState<"CONFIRMED" | "DECLINED" | "">("");
  const [companions, setCompanions] = useState(0);
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpState, setRsvpState] = useState<"idle" | "saved_live" | "preview_only">("idle");

  const handleRsvpFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpChoice || !rsvpGuestName.trim()) {
      setRsvpError(isAr ? "يرجى إدخال الاسم واختيار حالة الحضور" : "Please enter your name and attendance");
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
          wish: rsvpWish.trim() || undefined,
        });
        setRsvpState("saved_live");
      } else if (onRsvpConfirm && !isPreview) {
        await onRsvpConfirm();
        setRsvpState("saved_live");
      } else {
        setRsvpState("preview_only");
      }
      setKeepsakeGuest(rsvpGuestName.trim());
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : isAr ? "تعذر الحفظ، حاولي مجدداً" : "Save failed");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Location copy & map link
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const safeMapHref = useMemo(() => {
    const c = sanitizeUrl(data.mapUrl);
    if (c) return c;
    const q = encodeURIComponent([data.venue, data.city].filter(Boolean).join(" "));
    return `https://www.google.com/maps/search/?api=1&query=${q || "Riyadh"}`;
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
    const text = `${occasionLabel} — ${data.honoreeName}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: text, text, url }).catch(() => {});
    } else if (url) {
      handleCopy(url, "share");
    }
  };

  // Customizer Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"event" | "texts" | "henna" | "media">("event");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleSceneUpload = (key: AhnSceneKey, file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setData((p) => ({ ...p, sceneOverrides: { ...p.sceneOverrides, [key]: reader.result as string } }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPhoto = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setData((p) => ({
          ...p,
          photos: [
            ...p.photos,
            { id: `ahn-p-${Date.now()}`, src: reader.result as string, caption: isAr ? "ذكرى ليلة الحناء" : "Memory", crop: "center" },
          ],
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const moveItem = <T,>(arr: T[], idx: number, delta: -1 | 1): T[] => {
    const n = idx + delta;
    if (n < 0 || n >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    if (item === undefined) return arr;
    copy.splice(n, 0, item);
    return copy;
  };

  const containerWidth = viewportMode === "tablet" ? "max-w-2xl mx-auto" : "max-w-xl mx-auto";
  const fontStyle = fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined;
  const visibleStations = data.stations.filter((s) => s.visible);
  const inputClass =
    "w-full rounded-xl bg-[#032C24]/90 border border-[#C59A52]/40 px-3 py-2 text-xs text-[#F7EBD5] placeholder:text-[#F7EBD5]/40 focus:outline-none focus:border-[#C59A52]";

  return (
    <div
      dir={dir}
      data-testid="arabian-henna-night-root"
      style={fontStyle}
      className="relative w-full min-h-[100svh] bg-[#032C24] text-[#F7EBD5] overflow-x-clip selection:bg-[#C59A52]/30"
    >
      <style>{`
        @keyframes ahnSmokeCurl {
          0% { transform: translateY(8px) scaleX(0.9); opacity: 0.25; }
          50% { transform: translateY(-28px) scaleX(1.08); opacity: 0.7; }
          100% { transform: translateY(-68px) scaleX(1.18); opacity: 0; }
        }
        @keyframes ahnJasmineFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
          15% { opacity: 0.85; }
          100% { transform: translateY(420px) rotate(140deg); opacity: 0; }
        }
        @keyframes ahnVineDraw {
          from { stroke-dashoffset: 320; }
          to { stroke-dashoffset: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-testid="arabian-henna-night-root"] * {
            animation: none !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Contained Sticky Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#032C24]/85 border-b border-[#C59A52]/25">
        <div className={`${containerWidth} px-3 sm:px-4 h-12 flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <Flame className="w-4 h-4 text-[#C59A52] shrink-0" />
            <span className="text-xs font-bold text-[#F7EBD5] truncate">
              {isAr ? "ليلة الحنّاء" : "Arabian Henna Night"}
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
              data-testid="ahn-lang-toggle"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#681B32]/80 border border-[#C59A52]/40 text-[11px] font-semibold"
            >
              <Globe className="w-3.5 h-3.5 text-[#C59A52]" />
              <span>{isAr ? "EN" : "ع"}</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="ahn-open-customize-btn"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#064E3B] border border-[#C59A52]/45 text-[11px] font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C59A52]" />
              <span>{isAr ? "تخصيص" : "Customize"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* SCENE 01 — THE OUD AWAKENING (01-mabkhara.webp) */}
      {stage === "oud" && (
        <section
          data-testid="ahn-oud-screen"
          className="relative min-h-[calc(100svh-3rem)] flex flex-col items-center justify-end overflow-hidden bg-[#1D0B12]"
        >
          <img
            src={getScene("mabkhara")}
            alt={isAr ? "مبخرة العود النحاسية" : "Antique brass oud mabkhara"}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#032C24] via-[#681B32]/30 to-[#032C24]/45" />

          {/* Subtle SVG Oud Smoke Curl (quick handoff without duplicating mabkhara video scene) */}
          {!reducedMotion && (
            <svg viewBox="0 0 120 180" className="absolute top-16 left-1/2 -translate-x-1/2 w-28 h-40 pointer-events-none opacity-75" aria-hidden="true">
              <path
                d="M60 170 C40 130, 82 100, 56 64 C38 40, 72 20, 62 6"
                stroke="#F7EBD5"
                strokeOpacity={igniting ? 0.65 : 0.3}
                strokeWidth="3.2"
                fill="none"
                strokeLinecap="round"
                style={{ animation: "ahnSmokeCurl 4.8s ease-in-out infinite" }}
              />
            </svg>
          )}

          <div className="relative z-10 w-full max-w-md px-5 pb-10 text-center space-y-3">
            {data.guestName && (
              <p className="text-xs font-semibold text-[#C59A52]">
                {isAr ? `إلى الغالية ${data.guestName}` : `To dear ${data.guestName}`}
              </p>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F7EBD5] leading-snug drop-shadow">
              {isAr ? "بعبير العود والياسمين" : "With Oud & White Jasmine"}
            </h1>
            <p className="text-xs sm:text-sm text-[#F7EBD5]/90">
              {isAr ? "ندعوكِ لمشاركتنا فرحتنا" : "We warmly invite you to share our joy"}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleIgnite}
                data-testid="ahn-ignite-btn"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#681B32] hover:bg-[#7F223E] border border-[#C59A52] text-xs font-bold text-[#F7EBD5] shadow-xl transition-transform active:scale-95"
              >
                <Flame className="w-4 h-4 text-[#C59A52]" />
                <span>{isAr ? "أشعلي عبير الليلة" : "Awaken the Oud"}</span>
              </button>
              <button
                type="button"
                onClick={() => setStage("canvas")}
                data-testid="ahn-skip-intro-btn"
                className="px-4 py-3 rounded-full bg-[#032C24]/75 hover:bg-[#032C24] border border-[#C59A52]/40 text-xs font-semibold text-[#F7EBD5]"
              >
                {isAr ? "تخطي المقدمة" : "Skip Intro"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SCENE 02 — ENTER THE HENNA NIGHT VIDEO (02-courtyard.webp + reel_arabian_henna_night.mp4) */}
      {stage === "video" && (
        <section
          data-testid="ahn-video-stage"
          className="relative min-h-[calc(100svh-3rem)] bg-[#032C24] flex flex-col items-center justify-center overflow-hidden"
        >
          <img src={getScene("courtyard")} alt={isAr ? "فناء ليلة الحناء" : "Heritage courtyard"} className="absolute inset-0 w-full h-full object-cover opacity-45" />
          {resolvedVideoSrc && canShowVideo && (
            <video
              ref={videoRef}
              src={resolvedVideoSrc}
              poster={getScene("courtyard")}
              autoPlay
              muted={isMuted}
              playsInline
              preload="metadata"
              onEnded={() => setStage("canvas")}
              onError={() => setStage("canvas")}
              className="relative z-10 w-full max-h-[85svh] object-contain"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-[#032C24] via-[#032C24]/80 to-transparent">
            <div className={`${containerWidth} flex flex-wrap justify-center gap-2`}>
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) { v.play().catch(() => {}); setIsPlaying(true); } else { v.pause(); setIsPlaying(false); } }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#681B32] border border-[#C59A52]/50 text-xs font-semibold">
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}</span>
              </button>
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; v.muted = !v.muted; setIsMuted(v.muted); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#064E3B] border border-[#C59A52]/40 text-xs font-semibold">
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}</span>
              </button>
              <button type="button" onClick={() => setStage("canvas")} data-testid="ahn-video-skip" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C59A52] text-[#032C24] text-xs font-bold">
                <SkipForward className="w-3.5 h-3.5" />
                <span>{isAr ? "الدخول إلى الدعوة" : "Enter Invitation"}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MAIN JOURNEY CANVAS */}
      {stage === "canvas" && (
        <div data-testid="ahn-journey-canvas" className="relative pb-14 pt-5 space-y-10">
          {isNoPeople && (
            <div className={`${containerWidth} px-3 sm:px-4`}>
              <div data-testid="ahn-privacy-active-banner" className="flex items-center gap-2 rounded-2xl bg-[#681B32]/65 border border-[#C59A52]/50 px-4 py-2.5 text-xs">
                <ShieldCheck className="w-4 h-4 text-[#C59A52] shrink-0" />
                <span>{isAr ? "وضع الخصوصية فعّال: بدون صور أشخاص أو فيديو (استُبعدت الصور 3 و4 و5)" : "Privacy active: no people photos or video loaded"}</span>
              </div>
            </div>
          )}

          {/* SCENE 03 — HENNA NAME REVEAL (SVG animated vine wrapping connected Arabic name!) */}
          <section data-testid="ahn-name-reveal" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border border-[#C59A52]/50 shadow-2xl min-h-[460px] flex items-end">
              <img
                src={isNoPeople ? getScene("courtyard") : getScene("bride")}
                alt={isNoPeople ? (isAr ? "الفناء التراثي" : "Heritage courtyard") : data.honoreeName}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#032C24] via-[#032C24]/45 to-[#681B32]/20" />
              <div className="relative z-10 w-full p-6 sm:p-8 text-center space-y-2.5">
                <p className="text-[11px] font-bold text-[#C59A52] tracking-widest uppercase">{occasionLabel}</p>
                <p className="text-xs text-[#F7EBD5]/90">{data.introPhrase} · {isAr ? "ندعوكن لمشاركتنا" : "We invite you to celebrate"}</p>
                <h1 className="text-3xl sm:text-5xl font-bold text-[#F7EBD5] leading-tight break-words">
                  {data.honoreeName || (isPreview ? (isAr ? "الجوهرة" : "Al-Jawharah") : "")}
                </h1>
                {/* Animated SVG henna vine stroke */}
                <svg viewBox="0 0 260 28" className="w-56 h-7 mx-auto" aria-hidden="true">
                  <path
                    d="M10 14 Q65 2, 130 14 T250 14"
                    stroke="#C59A52"
                    strokeWidth="2.2"
                    fill="none"
                    strokeDasharray="320"
                    style={{ animation: reducedMotion ? undefined : "ahnVineDraw 2.2s ease-out forwards" }}
                  />
                  <circle cx="130" cy="14" r="4" fill="#B86D42" stroke="#F7EBD5" strokeWidth="1" />
                </svg>
                <p className="text-xs text-[#F7EBD5]/85">{isAr ? "لتكتمل فرحتنا بحضوركن" : "Your presence completes our celebration"}</p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={handleReplay} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#032C24]/80 border border-[#C59A52]/40 text-[11px]">
                    <RotateCcw className="w-3 h-3 text-[#C59A52]" />
                    <span>{isAr ? "إعادة المقدمة" : "Replay"}</span>
                  </button>
                  <button type="button" onClick={() => setDrawerOpen(true)} data-testid="ahn-journey-customize-btn" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#681B32] border border-[#C59A52]/45 text-[11px] font-semibold">
                    <SlidersHorizontal className="w-3 h-3 text-[#C59A52]" />
                    <span>{isAr ? "تخصيص الدعوة" : "Edit Invitation"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* EXCLUSIVE FEATURE 1 — MY PERSONAL HENNA DESIGNER (6 SVG MOTIFS) */}
          {data.sections.showDesigner && (
            <section data-testid="ahn-henna-designer" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#064E3B]/55 border border-[#C59A52]/45 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#C59A52]">{isAr ? "الميزة الحصرية الأولى" : "EXCLUSIVE FEATURE"}</p>
                  <h2 className="text-xl font-bold text-[#F7EBD5]">{isAr ? "نقشتي الخاصة" : "My Personal Henna Designer"}</h2>
                  <p className="text-[11px] text-[#F7EBD5]/80">{isAr ? "اختاري نقشكِ ولون الحناء لتصنعي تذكاركِ الخاص" : "Pick one of 6 unique motifs and your henna shade"}</p>
                </div>

                {/* Live Motif Preview */}
                <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F7EBD5] border border-[#C59A52] p-5">
                  <HennaMotifSvg
                    motif={selectedMotif}
                    color={hennaColor}
                    className="w-36 h-36 sm:w-44 sm:h-44 transition-transform duration-300"
                  />
                  <p className="text-xs font-bold text-[#681B32] mt-2">
                    {HENNA_MOTIFS.find((m) => m.id === selectedMotif)?.[isAr ? "ar" : "en"]}
                  </p>
                </div>

                {/* 6 Motif Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableMotifs.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      data-testid={`ahn-motif-${m.id}`}
                      onClick={() => setSelectedMotif(m.id)}
                      className={`p-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
                        selectedMotif === m.id
                          ? "bg-[#681B32] border-[#C59A52] text-[#F7EBD5]"
                          : "bg-[#032C24]/80 border-[#C59A52]/25 text-[#F7EBD5]/85"
                      }`}
                    >
                      <HennaMotifSvg motif={m.id} color={selectedMotif === m.id ? "#F7EBD5" : "#C59A52"} className="w-10 h-10" />
                      <span>{isAr ? m.ar : m.en}</span>
                    </button>
                  ))}
                </div>

                {/* Henna Color Swatches */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {availableColors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      data-testid={`ahn-color-${c.hex.replace("#", "")}`}
                      onClick={() => setHennaColor(c.hex)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-semibold ${
                        hennaColor === c.hex ? "border-[#F7EBD5] bg-[#032C24]" : "border-[#C59A52]/30 bg-[#032C24]/60"
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full border border-[#F7EBD5]/60" style={{ backgroundColor: c.hex }} />
                      <span>{isAr ? c.ar : c.en}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* EXCLUSIVE FEATURE 2 — THE HENNA MIRROR (SVG Female Hand — NO camera/upload!) */}
          {data.sections.showMirror && (
            <section data-testid="ahn-henna-mirror" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#032C24] border border-[#C59A52]/40 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="text-center space-y-1">
                  <p className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase text-[#C59A52]">
                    <Hand className="w-3.5 h-3.5" />
                    <span>{isAr ? "مرآة الحناء" : "THE HENNA MIRROR"}</span>
                  </p>
                  <h2 className="text-lg font-bold text-[#F7EBD5]">{isAr ? "جرّبي نقشكِ على نموذج اليد الفني" : "Preview your motif on an illustrated hand"}</h2>
                  <p className="text-[10px] text-[#F7EBD5]/65">{isAr ? "معاينة فنية داخل المتصفح — لا تتطلب كاميرا أو رفع صورة يد" : "Artistic in-browser preview — no camera or photo upload required"}</p>
                </div>

                {/* SVG Hand Canvas */}
                <div className="relative mx-auto w-60 h-72 rounded-3xl bg-[#681B32]/30 border border-[#C59A52]/35 overflow-hidden flex items-center justify-center">
                  <svg
                    viewBox="0 0 200 260"
                    className={`w-full h-full ${handSide === "left" ? "scale-x-[-1]" : ""}`}
                    aria-label={isAr ? "نموذج يد لمعاينة الحناء" : "Hand henna preview"}
                  >
                    <path
                      d="M72 250 L74 176 C60 166, 44 148, 34 128 C30 120, 40 112, 48 122 L66 144 L66 64 C66 54, 78 54, 78 64 L78 122 L82 40 C82 28, 96 28, 96 40 L96 118 L104 34 C104 22, 118 22, 118 34 L118 118 L128 54 C128 44, 142 44, 142 54 L142 136 C146 158, 138 184, 130 198 L132 250 Z"
                      fill={skinTone}
                      stroke="#C59A52"
                      strokeOpacity="0.6"
                      strokeWidth="1.5"
                    />
                  </svg>
                  {/* Overlaid henna motif positioned & scaled by guest */}
                  <div
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${motifX}%`,
                      top: `${motifY}%`,
                      width: `${Math.round(78 * motifScale)}px`,
                      height: `${Math.round(78 * motifScale)}px`,
                    }}
                  >
                    <HennaMotifSvg motif={selectedMotif} color={hennaColor} className="w-full h-full opacity-90" />
                  </div>
                </div>

                {/* Hand Controls */}
                <div className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setHandSide("right")} className={`py-1.5 rounded-xl border font-semibold ${handSide === "right" ? "bg-[#681B32] border-[#C59A52]" : "border-[#C59A52]/25"}`}>{isAr ? "اليد اليمنى" : "Right Hand"}</button>
                    <button type="button" onClick={() => setHandSide("left")} className={`py-1.5 rounded-xl border font-semibold ${handSide === "left" ? "bg-[#681B32] border-[#C59A52]" : "border-[#C59A52]/25"}`}>{isAr ? "اليد اليسرى" : "Left Hand"}</button>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {SKIN_TONES.map((st) => (
                      <button key={st.id} type="button" onClick={() => setSkinTone(st.hex)} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] ${skinTone === st.hex ? "border-[#F7EBD5]" : "border-[#C59A52]/25"}`}>
                        <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: st.hex }} />
                        <span>{st.ar}</span>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px] text-[#F7EBD5]/80">
                    <label>{isAr ? "أفقي" : "X"}<input type="range" min={35} max={68} value={motifX} onChange={(e) => setMotifX(Number(e.target.value))} className="w-full accent-[#C59A52]" /></label>
                    <label>{isAr ? "عمودي" : "Y"}<input type="range" min={35} max={82} value={motifY} onChange={(e) => setMotifY(Number(e.target.value))} className="w-full accent-[#C59A52]" /></label>
                    <label>{isAr ? "الحجم" : "Size"}<input type="range" min={0.6} max={1.4} step={0.05} value={motifScale} onChange={(e) => setMotifScale(Number(e.target.value))} className="w-full accent-[#C59A52]" /></label>
                  </div>
                  <div className="text-center">
                    <button type="button" onClick={() => { setMotifX(50); setMotifY(54); setMotifScale(1); setHandSide("right"); }} className="text-[11px] underline text-[#C59A52]">
                      {isAr ? "إعادة ضبط الموضع" : "Reset position"}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* EXCLUSIVE FEATURE 3 — PERSONALIZED HENNA KEEPSAKE PNG EXPORT */}
          {data.sections.showKeepsake && (
            <section ref={keepsakeRef} data-testid="ahn-keepsake" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#064E3B]/50 border border-[#C59A52]/45 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#C59A52]">{isAr ? "هديتك الرقمية" : "DIGITAL KEEPSAKE"}</p>
                  <h2 className="text-lg font-bold text-[#F7EBD5]">{isAr ? "بطاقة تذكارية باسمكِ قابلة للتحميل" : "Downloadable PNG Keepsake Card"}</h2>
                </div>

                {/* Live Card Preview */}
                <div
                  className={`rounded-2xl border-2 p-6 text-center space-y-3 mx-auto transition-all ${
                    keepsakeTheme === "emerald"
                      ? "bg-gradient-to-br from-[#032C24] via-[#064E3B] to-[#681B32] border-[#C59A52] text-[#F7EBD5]"
                      : "bg-[#F7EBD5] border-[#843E25] text-[#2D1810]"
                  } ${keepsakeFormat === "story" ? "max-w-[260px] py-10" : "max-w-sm"}`}
                >
                  <p className={`text-xs font-bold ${keepsakeTheme === "emerald" ? "text-[#C59A52]" : "text-[#681B32]"}`}>
                    {isAr ? `ذكرى من ${occasionLabel} ${data.honoreeName}` : `Keepsake · ${data.honoreeName}`}
                  </p>
                  <HennaMotifSvg
                    motif={selectedMotif}
                    color={keepsakeTheme === "emerald" && hennaColor === "#064E3B" ? "#C59A52" : hennaColor}
                    className="w-28 h-28 mx-auto"
                  />
                  <p className="text-base font-bold">{isAr ? `إلى الغالية ${keepsakeGuest}` : `To ${keepsakeGuest}`}</p>
                  <p className={`text-xs ${keepsakeTheme === "emerald" ? "text-[#C59A52]" : "text-[#681B32]"}`}>{keepsakePhrase}</p>
                  <p className="text-[10px] opacity-80">{formattedDate}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input value={keepsakeGuest} onChange={(e) => setKeepsakeGuest(e.target.value)} data-testid="ahn-keepsake-name" placeholder={isAr ? "اسم المدعوة" : "Guest name"} className={inputClass} />
                  <input value={keepsakePhrase} onChange={(e) => setKeepsakePhrase(e.target.value)} placeholder={isAr ? "العبارة التذكارية" : "Keepsake phrase"} className={inputClass} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-semibold">
                  <button type="button" onClick={() => setKeepsakeTheme("emerald")} className={`py-1.5 rounded-xl border ${keepsakeTheme === "emerald" ? "bg-[#064E3B] border-[#C59A52]" : "border-[#C59A52]/25"}`}>{isAr ? "مخمل زمردي" : "Emerald"}</button>
                  <button type="button" onClick={() => setKeepsakeTheme("ivory")} className={`py-1.5 rounded-xl border ${keepsakeTheme === "ivory" ? "bg-[#F7EBD5] text-[#2D1810] border-[#843E25]" : "border-[#C59A52]/25"}`}>{isAr ? "عاجي" : "Ivory"}</button>
                  <button type="button" onClick={() => setKeepsakeFormat("square")} className={`py-1.5 rounded-xl border ${keepsakeFormat === "square" ? "bg-[#681B32] border-[#C59A52]" : "border-[#C59A52]/25"}`}>1080×1080</button>
                  <button type="button" onClick={() => setKeepsakeFormat("story")} className={`py-1.5 rounded-xl border ${keepsakeFormat === "story" ? "bg-[#681B32] border-[#C59A52]" : "border-[#C59A52]/25"}`}>1080×1920</button>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => exportKeepsakePng()}
                    data-testid="ahn-download-keepsake-btn"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C59A52] hover:bg-[#D4AD66] text-[#032C24] text-xs font-bold disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    <span>{exporting ? (isAr ? "جارٍ التصدير..." : "Exporting...") : isAr ? "تحميل هديتي" : "Download My Gift"}</span>
                  </button>
                </div>
                {exportStatus && (
                  <p data-testid="ahn-export-status" className="text-center text-[11px] text-[#C59A52] font-semibold">
                    {exportStatus}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* SCENE 04 — THE HENNA COUNTDOWN (4 Circular SVG Rings) */}
          {data.sections.showCountdown && (
            <section data-testid="ahn-henna-countdown" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#681B32]/35 border border-[#C59A52]/40 p-6 text-center space-y-4 shadow-2xl">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#C59A52]">{isAr ? "عداد نقش الحناء" : "THE HENNA COUNTDOWN"}</p>
                <h2 className="text-xl font-bold text-[#F7EBD5]">{isAr ? "اقتربت ليلة الفرح" : "The celebration draws near"}</h2>
                <div className="flex flex-wrap justify-center gap-3">
                  <HennaCountdownRing value={days} max={180} label={isAr ? "أيام" : "Days"} />
                  <HennaCountdownRing value={hours} max={24} label={isAr ? "ساعات" : "Hours"} />
                  <HennaCountdownRing value={minutes} max={60} label={isAr ? "دقائق" : "Mins"} />
                  <HennaCountdownRing value={seconds} max={60} label={isAr ? "ثوانٍ" : "Secs"} />
                </div>
                <p className="text-[11px] text-[#F7EBD5]/80">{formattedDate} {formattedTime ? `· ${formattedTime}` : ""} ({data.timezone})</p>
              </div>
            </section>
          )}

          {/* SCENE 05 — THE JEWELRY COLLECTION (Hidden in no_people mode!) */}
          {data.sections.showGallery && !isNoPeople && !data.disableGallery && visiblePhotos.length > 0 && (
            <section data-testid="ahn-jewelry-gallery" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#064E3B]/55 border border-[#C59A52]/45 p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#C59A52]">{isAr ? "صندوق المجوهرات" : "THE JEWELRY COLLECTION"}</p>
                    <h2 className="text-lg font-bold text-[#F7EBD5]">{isAr ? "ذكريات بإطارات نحاسية بيضاوية" : "Portraits in Heirloom Frames"}</h2>
                  </div>
                  <button type="button" onClick={() => setData((p) => ({ ...p, classicGallery: !p.classicGallery }))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#032C24] border border-[#C59A52]/35 text-[10px]">
                    <Grid2x2 className="w-3 h-3 text-[#C59A52]" />
                    <span>{data.classicGallery ? (isAr ? "مجوهرات" : "Oval") : isAr ? "مبسط" : "Grid"}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {visiblePhotos.map((ph) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => setLightboxPhoto(ph)}
                      className={`group relative overflow-hidden border-2 border-[#C59A52] shadow-lg ${
                        data.classicGallery ? "rounded-2xl aspect-[4/3]" : "rounded-full aspect-[3/4]"
                      }`}
                    >
                      <img src={ph.src} alt={ph.caption} className={`w-full h-full object-cover ${ph.crop === "top" ? "object-top" : ph.crop === "bottom" ? "object-bottom" : "object-center"}`} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#032C24]/90 via-transparent to-transparent" />
                      <Maximize2 className="absolute top-3 end-3 w-3.5 h-3.5 text-[#F7EBD5]/85" />
                      {ph.caption && <span className="absolute inset-x-3 bottom-3 text-[10px] font-medium text-[#F7EBD5] line-clamp-2">{ph.caption}</span>}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SCENE 06 — ARABIAN HOSPITALITY EXPERIENCE (06-hospitality.webp + interactive dallah/finjans) */}
          {data.sections.showHospitality && visibleStations.length > 0 && (
            <section data-testid="ahn-hospitality" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#C59A52]/45 shadow-2xl">
                <img src={getScene("hospitality")} alt={isAr ? "ضيافة القهوة العربية والدلة" : "Arabic coffee dallah & hospitality"} className="absolute inset-0 w-full h-full object-cover opacity-35" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#032C24]/90 via-[#032C24]/82 to-[#032C24]/94" />
                <div className="relative z-10 p-5 sm:p-6 space-y-4">
                  <div className="text-center space-y-1">
                    <p className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase text-[#C59A52]"><Coffee className="w-3.5 h-3.5" /><span>{isAr ? "ضيافتنا" : "ARABIAN HOSPITALITY"}</span></p>
                    <h2 className="text-xl font-bold text-[#F7EBD5]">{isAr ? "برنامج ليلة الحنّاء" : "Evening Program"}</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {visibleStations.map((st) => {
                      const active = activeStationId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setActiveStationId(st.id)}
                          className={`text-start rounded-2xl border p-3.5 transition-colors ${
                            active ? "bg-[#681B32]/80 border-[#C59A52]" : "bg-[#032C24]/80 border-[#C59A52]/30"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#F7EBD5]">{st.title}</span>
                            <span className="text-[11px] font-bold text-[#C59A52] tabular-nums">{st.time}</span>
                          </div>
                          {st.detail && <p className="text-[11px] text-[#F7EBD5]/80 mt-1">{st.detail}</p>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 07 — THE EMBROIDERED INVITATION (07-embroidered-card.webp background!) */}
          {data.sections.showLetter && (
            <section data-testid="ahn-embroidered-card" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#C59A52]/50 shadow-2xl">
                <img src={getScene("letter")} alt={isAr ? "بطاقة الدعوة المطرزة" : "Embroidered ivory invitation card"} className="absolute inset-0 w-full h-full object-cover object-center" />
                <div className="relative z-10 py-14 px-8 sm:py-16 sm:px-14">
                  <div className="rounded-2xl bg-[#F7EBD5]/95 text-[#2D1810] border-2 border-[#B86D42] shadow-xl p-5 sm:p-7 text-center space-y-2.5 break-words">
                    {data.showBasmala && data.basmalaText && (
                      <p className="text-xs font-bold text-[#064E3B]">{data.basmalaText}</p>
                    )}
                    {data.guestName && (
                      <p className="text-xs font-semibold text-[#681B32]">{isAr ? `إلى الغالية ${data.guestName}` : `Dear ${data.guestName}`}</p>
                    )}
                    <p className="text-[11px] tracking-widest uppercase font-bold text-[#B86D42]">{occasionLabel}</p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#064E3B]">{data.honoreeName}</p>
                    {data.invitationText && <p className="text-xs sm:text-sm leading-relaxed text-[#3E2417]">{data.invitationText}</p>}
                    {data.familyName && <p className="text-xs font-semibold text-[#681B32] pt-2 border-t border-[#C59A52]/50">{data.familyName}</p>}
                    <div className="text-xs space-y-1 border-y border-[#C59A52]/50 py-3">
                      <p className="font-bold">{formattedDate}</p>
                      {data.hijriDate && <p className="text-[#843E25]">{data.hijriDate}</p>}
                      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px]">
                        {data.receptionTime && <span>{isAr ? `الاستقبال: ${data.receptionTime}` : `Reception: ${data.receptionTime}`}</span>}
                        {data.startTime && <span>{isAr ? `الحفل: ${data.startTime}` : `Start: ${data.startTime}`}</span>}
                        {data.dinnerTime && <span>{isAr ? `العشاء: ${data.dinnerTime}` : `Dinner: ${data.dinnerTime}`}</span>}
                      </div>
                      <p>{[data.venue, data.city].filter(Boolean).join(" — ")}</p>
                    </div>
                    {data.instructions && <p className="text-[11px] text-[#064E3B] font-medium">{data.instructions}</p>}
                    {data.showNoPhotoNotice && data.noPhotoNotice && (
                      <p className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#681B32] bg-[#681B32]/10 px-3 py-1 rounded-full">
                        <CameraOff className="w-3 h-3" />
                        <span>{data.noPhotoNotice}</span>
                      </p>
                    )}
                    {data.extraNotes && <p className="text-[11px] text-[#3E2417]/80">{data.extraNotes}</p>}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* OPTIONAL DRESS CODE PALETTE */}
          {data.showDressPalette && data.swatches.length > 0 && (
            <section data-testid="ahn-dress-palette" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#032C24] border border-[#C59A52]/40 p-5 text-center space-y-3">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#C59A52]"><Palette className="w-3.5 h-3.5" /><span>{isAr ? "ألوان الزي المقترح" : "Dress Code Palette"}</span></p>
                <div className="flex flex-wrap justify-center gap-3">
                  {data.swatches.map((sw) => (
                    <button key={sw.id} type="button" onClick={() => setSelectedSwatchId(sw.id)} className="flex flex-col items-center gap-1">
                      <span
                        className={`w-10 h-10 rounded-full border-2 transition-transform ${
                          selectedSwatchId === sw.id ? "border-[#F7EBD5] scale-110" : "border-[#C59A52]/40"
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="text-[10px] text-[#F7EBD5]/85">{sw.name}</span>
                    </button>
                  ))}
                </div>
                {data.dressNote && <p className="text-[11px] text-[#F7EBD5]/75">{data.dressNote}</p>}
              </div>
            </section>
          )}

          {/* MASHRABIYA VENUE LOCATION */}
          {data.sections.showLocation && (
            <section data-testid="ahn-mashrabiya-location" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#064E3B]/45 border border-[#C59A52]/45 p-5 sm:p-6 text-center space-y-4 shadow-2xl">
                <button
                  type="button"
                  onClick={() => setLocationRevealed((r) => !r)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#C59A52]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isAr ? "موقع المناسبة · المشربية التراثية" : "Venue Location"}</span>
                </button>
                {locationRevealed && (
                  <div className="space-y-2">
                    <p className="text-base font-bold text-[#F7EBD5]">{data.venue}</p>
                    <p className="text-xs text-[#F7EBD5]/85">{[data.address, data.city].filter(Boolean).join(" · ")}</p>
                    {data.arrivalInstructions && <p className="text-[11px] text-[#C59A52]">{data.arrivalInstructions}</p>}
                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                      <a href={safeMapHref} target="_blank" rel="noopener noreferrer" data-testid="ahn-map-link" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#681B32] border border-[#C59A52] text-xs font-bold">
                        <Navigation className="w-3.5 h-3.5 text-[#C59A52]" />
                        <span>{isAr ? "فتح Google Maps" : "Open Google Maps"}</span>
                      </a>
                      <button type="button" onClick={() => handleCopy([data.venue, data.address, data.city].filter(Boolean).join(" - "), "loc")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#032C24] border border-[#C59A52]/40 text-xs font-semibold">
                        {copiedKey === "loc" ? <Check className="w-3.5 h-3.5 text-[#C59A52]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === "loc" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy Address"}</span>
                      </button>
                      <AddToCalendar
                        title={`${occasionLabel} — ${data.honoreeName}`}
                        description={data.invitationText}
                        location={[data.venue, data.city].filter(Boolean).join(", ")}
                        startDateTime={data.eventDate}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* HENNA-PRINT RSVP */}
          {data.sections.showRsvp && (
            <section data-testid="ahn-rsvp" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#681B32]/35 border border-[#C59A52]/50 p-6 shadow-2xl space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#C59A52]">{isAr ? "تأكيد الحضور" : "RSVP"}</p>
                  <h2 className="text-xl font-bold text-[#F7EBD5]">{isAr ? "بحضوركِ تكتمل فرحتنا" : "Your presence completes our joy"}</h2>
                </div>
                {rsvpState !== "idle" ? (
                  <div data-testid="ahn-rsvp-confirmed" className="rounded-2xl bg-[#032C24] border-2 border-[#C59A52] p-5 text-center space-y-3">
                    <CheckCircle2 className="w-8 h-8 text-[#C59A52] mx-auto" />
                    <p className="text-sm font-bold text-[#F7EBD5]">
                      {rsvpState === "saved_live"
                        ? isAr
                          ? `ازدانت ليلتنا بحضوركِ · ${rsvpGuestName}`
                          : `Our night glows with you · ${rsvpGuestName}`
                        : isAr
                        ? `معاينة محلية: ازدانت ليلتنا بحضوركِ يا ${rsvpGuestName} (لا يتم الحفظ في الخادم أثناء المعاينة)`
                        : `Preview only: ${rsvpGuestName} (no server write in preview mode)`}
                    </p>
                    <button
                      type="button"
                      onClick={() => keepsakeRef.current?.scrollIntoView({ behavior: "smooth" })}
                      className="px-4 py-2 rounded-full bg-[#C59A52] text-[#032C24] text-xs font-bold"
                    >
                      {isAr ? "صممي هديتكِ التذكارية" : "Design Your Keepsake"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpFormSubmit} className="space-y-3">
                    <input type="text" required value={rsvpGuestName} onChange={(e) => setRsvpGuestName(e.target.value)} data-testid="ahn-rsvp-name" placeholder={isAr ? "اسم المدعوة *" : "Guest name *"} className={inputClass} />
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setRsvpChoice("CONFIRMED")} data-testid="ahn-rsvp-yes" className={`py-2.5 rounded-xl border text-xs font-bold ${rsvpChoice === "CONFIRMED" ? "bg-[#064E3B] border-[#C59A52]" : "bg-[#032C24] border-[#C59A52]/30"}`}>{isAr ? "أتشرف بالحضور" : "Attending"}</button>
                      <button type="button" onClick={() => setRsvpChoice("DECLINED")} data-testid="ahn-rsvp-no" className={`py-2.5 rounded-xl border text-xs font-bold ${rsvpChoice === "DECLINED" ? "bg-[#681B32] border-[#C59A52]" : "bg-[#032C24] border-[#C59A52]/30"}`}>{isAr ? "أعتذر بلطف" : "Declining"}</button>
                    </div>
                    {rsvpChoice === "CONFIRMED" && maxCompanions > 0 && (
                      <div className="flex items-center justify-between rounded-xl bg-[#032C24] border border-[#C59A52]/25 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#C59A52]" /><span>{isAr ? `عدد المرافقات (حتى ${maxCompanions})` : `Companions (max ${maxCompanions})`}</span></span>
                        <select value={companions} onChange={(e) => setCompanions(Number(e.target.value))} className="bg-[#064E3B] border border-[#C59A52]/35 rounded-lg px-2 py-1 text-xs">
                          {Array.from({ length: maxCompanions + 1 }).map((_, n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </div>
                    )}
                    <textarea rows={2} value={rsvpWish} onChange={(e) => setRsvpWish(e.target.value)} placeholder={isAr ? "رسالة تهنئة اختيارية (خاصة بصاحبة المناسبة فقط)" : "Optional greeting (host-only)"} className={inputClass} />
                    {rsvpError && <p className="text-xs text-[#F7EBD5] font-semibold">{rsvpError}</p>}
                    <button type="submit" disabled={rsvpSubmitting || !rsvpChoice} data-testid="ahn-rsvp-submit" className="w-full py-3 rounded-full bg-[#C59A52] hover:bg-[#D4AD66] disabled:opacity-50 text-[#032C24] text-xs font-bold">
                      {rsvpSubmitting ? (isAr ? "جارٍ الحفظ..." : "Saving...") : isAr ? "تأكيد الرد" : "Confirm RSVP"}
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* SCENE 08 — THE JASMINE FINALE (08-jasmine-finale.webp, zero people!) */}
          <section data-testid="ahn-jasmine-finale" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border border-[#C59A52]/50 shadow-2xl min-h-[420px] flex items-end">
              <img src={getScene("finale")} alt={isAr ? "فناء الياسمين الختامي" : "Jasmine heritage courtyard finale"} className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#032C24] via-[#032C24]/40 to-transparent" />
              {!reducedMotion &&
                JASMINE_PETALS.map((p, idx) => (
                  <span
                    key={idx}
                    className="absolute top-0 w-3 h-3 rounded-full bg-[#F7EBD5]/85 shadow pointer-events-none"
                    style={{
                      left: `${p.x}%`,
                      animation: `ahnJasmineFall ${p.dur}s linear ${p.d}s infinite`,
                    }}
                  />
                ))}
              <div className="relative z-10 w-full p-7 text-center space-y-2.5">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F7EBD5]">{data.closingText}</h2>
                <p className="text-xs text-[#C59A52]">{isAr ? "مع الحب" : "With love"}</p>
                <p className="text-lg font-bold text-[#F7EBD5]">{data.honoreeName}</p>
                <div className="flex flex-wrap justify-center gap-2 pt-3">
                  <button type="button" onClick={handleReplay} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#032C24]/85 border border-[#C59A52]/40 text-xs font-semibold">
                    <RotateCcw className="w-3.5 h-3.5 text-[#C59A52]" />
                    <span>{isAr ? "إعادة المشاهدة" : "Replay"}</span>
                  </button>
                  <button type="button" onClick={() => exportKeepsakePng()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C59A52] text-[#032C24] text-xs font-bold">
                    <Download className="w-3.5 h-3.5" />
                    <span>{isAr ? "تحميل هديتي" : "Download Gift"}</span>
                  </button>
                  <button type="button" onClick={handleShare} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#681B32] border border-[#C59A52]/45 text-xs font-bold">
                    {copiedKey === "share" ? <Check className="w-3.5 h-3.5 text-[#C59A52]" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "share" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Lightbox Portal */}
      {mounted && lightboxPhoto && createPortal(
        <div dir={dir} onClick={() => setLightboxPhoto(null)} className="fixed inset-0 z-[120] bg-black/88 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-[#032C24] border border-[#C59A52]">
            <button type="button" onClick={() => setLightboxPhoto(null)} className="absolute top-3 end-3 z-10 p-2 rounded-full bg-[#032C24]/85 text-[#F7EBD5]"><X className="w-4 h-4" /></button>
            <img src={lightboxPhoto.src} alt={lightboxPhoto.caption} className="w-full max-h-[78vh] object-contain bg-black" />
            {lightboxPhoto.caption && <p className="p-3 text-center text-xs text-[#F7EBD5]">{lightboxPhoto.caption}</p>}
          </div>
        </div>,
        document.body
      )}

      {/* Customizer Drawer Portal */}
      {mounted && drawerOpen && createPortal(
        <div dir={dir} data-testid="ahn-customize-drawer" className="fixed inset-0 z-[110] flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#032C24] border-s border-[#C59A52]/40 flex flex-col">
            <div className="p-4 border-b border-[#C59A52]/25 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#C59A52]">{isAr ? "تخصيص ليلة الحنّاء" : "Customize Henna Night"}</h3>
              <button type="button" onClick={() => setDrawerOpen(false)} data-testid="ahn-close-drawer-btn" className="p-1.5 rounded-full bg-[#681B32]"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-4 border-b border-[#C59A52]/20 text-[11px] font-semibold">
              {[
                { id: "event", ar: "المناسبة", en: "Event" },
                { id: "texts", ar: "النصوص", en: "Texts" },
                { id: "henna", ar: "الحناء والزي", en: "Henna" },
                { id: "media", ar: "الخصوصية والصور", en: "Privacy" },
              ].map((t) => (
                <button key={t.id} type="button" data-testid={`ahn-tab-${t.id}`} onClick={() => setDrawerTab(t.id as typeof drawerTab)} className={`py-2.5 border-b-2 ${drawerTab === t.id ? "border-[#C59A52] bg-[#064E3B]" : "border-transparent text-[#F7EBD5]/70"}`}>
                  {isAr ? t.ar : t.en}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {drawerTab === "event" && (
                <>
                  <select value={data.occasionType} onChange={(e) => setData((p) => ({ ...p, occasionType: e.target.value as AhnOccasionType }))} className={inputClass}>
                    {OCCASION_OPTIONS.map((o) => <option key={o.id} value={o.id}>{isAr ? o.ar : o.en}</option>)}
                  </select>
                  <input value={data.honoreeName} onChange={(e) => setData((p) => ({ ...p, honoreeName: e.target.value }))} placeholder={isAr ? "اسم العروس / صاحبة المناسبة" : "Honoree name"} className={inputClass} />
                  <input type="datetime-local" value={data.eventDate.slice(0, 16)} onChange={(e) => setData((p) => ({ ...p, eventDate: e.target.value ? `${e.target.value}:00.000Z` : p.eventDate }))} className={inputClass} />
                  <select value={data.timezone} onChange={(e) => setData((p) => ({ ...p, timezone: e.target.value }))} className={inputClass}>
                    {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                  <input value={data.hijriDate} onChange={(e) => setData((p) => ({ ...p, hijriDate: e.target.value }))} placeholder={isAr ? "التاريخ الهجري (اختياري)" : "Hijri date (optional)"} className={inputClass} />
                  <input value={data.venue} onChange={(e) => setData((p) => ({ ...p, venue: e.target.value }))} placeholder={isAr ? "اسم القاعة" : "Venue"} className={inputClass} />
                  <input value={data.city} onChange={(e) => setData((p) => ({ ...p, city: e.target.value }))} placeholder={isAr ? "المدينة" : "City"} className={inputClass} />
                  <input value={data.mapUrl} onChange={(e) => setData((p) => ({ ...p, mapUrl: e.target.value }))} placeholder="Google Maps URL" className={inputClass} />
                  <div className="pt-2 border-t border-[#C59A52]/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#C59A52]">{isAr ? "محطات الضيافة" : "Program"}</span>
                      <button type="button" onClick={() => setData((p) => ({ ...p, stations: [...p.stations, { id: `st-${Date.now()}`, title: isAr ? "محطة جديدة" : "New", time: "22:30", detail: "", visible: true }] }))} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#681B32] text-[10px]"><Plus className="w-3 h-3" /><span>{isAr ? "إضافة" : "Add"}</span></button>
                    </div>
                    {data.stations.map((st, idx) => (
                      <div key={st.id} className="flex items-center gap-1">
                        <input value={st.title} onChange={(e) => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, title: e.target.value } : x) }))} className={`${inputClass} flex-1`} />
                        <input value={st.time} onChange={(e) => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, time: e.target.value } : x) }))} className={`${inputClass} w-14`} />
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, visible: !x.visible } : x) }))} className="p-1.5 rounded bg-[#064E3B]">{st.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}</button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: moveItem(p.stations, idx, -1) }))} className="p-1.5 rounded bg-[#064E3B]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: moveItem(p.stations, idx, 1) }))} className="p-1.5 rounded bg-[#064E3B]"><ArrowDown className="w-3 h-3" /></button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.filter((x) => x.id !== st.id) }))} className="p-1.5 rounded bg-[#064E3B]"><Trash2 className="w-3 h-3 text-[#C59A52]" /></button>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {drawerTab === "texts" && (
                <>
                  <input value={data.guestName} onChange={(e) => setData((p) => ({ ...p, guestName: e.target.value }))} placeholder={isAr ? "اسم المدعوة (معاينة)" : "Guest name"} className={inputClass} />
                  <textarea rows={3} value={data.invitationText} onChange={(e) => setData((p) => ({ ...p, invitationText: e.target.value }))} placeholder={isAr ? "نص الدعوة" : "Invitation text"} className={inputClass} />
                  <input value={data.familyName} onChange={(e) => setData((p) => ({ ...p, familyName: e.target.value }))} placeholder={isAr ? "اسم العائلة" : "Family name"} className={inputClass} />
                  <input value={data.instructions} onChange={(e) => setData((p) => ({ ...p, instructions: e.target.value }))} placeholder={isAr ? "تعليمات الحضور" : "Instructions"} className={inputClass} />
                  <input value={data.closingText} onChange={(e) => setData((p) => ({ ...p, closingText: e.target.value }))} placeholder={isAr ? "العبارة الختامية" : "Closing text"} className={inputClass} />
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.showBasmala} onChange={(e) => setData((p) => ({ ...p, showBasmala: e.target.checked }))} /><span>{isAr ? "إظهار البسملة" : "Show Basmala"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.showNoPhotoNotice} onChange={(e) => setData((p) => ({ ...p, showNoPhotoNotice: e.target.checked }))} /><span>{isAr ? "إظهار تنبيه منع التصوير" : "Show no-photo notice"}</span></label>
                </>
              )}
              {drawerTab === "henna" && (
                <>
                  <p className="font-bold text-[#C59A52]">{isAr ? "النقوش المتاحة للضيفات" : "Enabled Henna Motifs"}</p>
                  {HENNA_MOTIFS.map((m) => (
                    <label key={m.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={data.allowedMotifs.includes(m.id)}
                        onChange={(e) =>
                          setData((p) => {
                            const next = e.target.checked ? [...p.allowedMotifs, m.id] : p.allowedMotifs.filter((x) => x !== m.id);
                            return { ...p, allowedMotifs: next.length ? next : [m.id] };
                          })
                        }
                      />
                      <span>{isAr ? m.ar : m.en}</span>
                    </label>
                  ))}
                  <label className="flex items-center gap-2 pt-2 border-t border-[#C59A52]/20"><input type="checkbox" checked={data.showDressPalette} onChange={(e) => setData((p) => ({ ...p, showDressPalette: e.target.checked }))} /><span>{isAr ? "إظهار قسم ألوان الزي المقترح" : "Show Dress Code Palette"}</span></label>
                  <input value={data.dressNote} onChange={(e) => setData((p) => ({ ...p, dressNote: e.target.value }))} placeholder={isAr ? "ملاحظة حول الزي" : "Dress code note"} className={inputClass} />
                </>
              )}
              {drawerTab === "media" && (
                <>
                  <p className="font-bold text-[#C59A52]">{isAr ? "وضع الخصوصية" : "Privacy Mode"}</p>
                  {[
                    { id: "default", ar: "عرض الصور الافتراضية والفيديو", en: "Default photos & video" },
                    { id: "custom_only", ar: "الصور الشخصية المرفوعة فقط", en: "Custom uploads only" },
                    { id: "no_people", ar: "دعوة بدون صور أشخاص (يُخفي 3 و4 و5 والفيديو)", en: "No people photos/video" },
                  ].map((m) => (
                    <button key={m.id} type="button" data-testid={`ahn-privacy-${m.id}`} onClick={() => setData((p) => ({ ...p, privacyMode: m.id as AhnPrivacyMode }))} className={`w-full text-start px-3 py-2.5 rounded-xl border font-semibold ${data.privacyMode === m.id ? "bg-[#681B32] border-[#C59A52]" : "border-[#C59A52]/25"}`}>
                      {isAr ? m.ar : m.en}
                    </button>
                  ))}
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.hideVideo} onChange={(e) => setData((p) => ({ ...p, hideVideo: e.target.checked }))} /><span>{isAr ? "إخفاء الفيديو الافتتاحي" : "Hide intro video"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.disableGallery} onChange={(e) => setData((p) => ({ ...p, disableGallery: e.target.checked }))} /><span>{isAr ? "تعطيل معرض الصور" : "Disable gallery"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.reduceMotionManual} onChange={(e) => setData((p) => ({ ...p, reduceMotionManual: e.target.checked }))} /><span>{isAr ? "تقليل الحركة (للأجهزة الضعيفة)" : "Reduce motion"}</span></label>
                  <div className="pt-2 border-t border-[#C59A52]/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#C59A52]">{isAr ? "صور صندوق المجوهرات" : "Gallery Photos"}</span>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#681B32] cursor-pointer text-[10px] font-bold"><Upload className="w-3 h-3" /><span>{isAr ? "رفع" : "Upload"}</span><input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddPhoto(e.target.files?.[0])} /></label>
                    </div>
                    {data.photos.map((ph, idx) => (
                      <div key={ph.id} className="flex items-center gap-1.5">
                        <img src={ph.src} alt="" className="w-9 h-9 rounded-lg object-cover" />
                        <input value={ph.caption} onChange={(e) => setData((p) => ({ ...p, photos: p.photos.map((x) => x.id === ph.id ? { ...x, caption: e.target.value } : x) }))} className={`${inputClass} flex-1`} />
                        <button type="button" onClick={() => setData((p) => ({ ...p, photos: p.photos.map((x) => ({ ...x, isPrimary: x.id === ph.id })) }))} className="p-1.5 rounded bg-[#064E3B]"><Star className={`w-3 h-3 ${ph.isPrimary ? "text-[#C59A52] fill-[#C59A52]" : ""}`} /></button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, photos: moveItem(p.photos, idx, -1) }))} className="p-1.5 rounded bg-[#064E3B]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, photos: p.photos.filter((x) => x.id !== ph.id) }))} className="p-1.5 rounded bg-[#064E3B]"><Trash2 className="w-3 h-3 text-[#C59A52]" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#C59A52]/20 space-y-1.5">
                    <p className="font-bold text-[#C59A52]">{isAr ? "استبدال صور المشاهد (معاينة محلية)" : "Replace Scene Images"}</p>
                    {SCENE_LABELS.map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-2">
                        <span className="truncate">{isAr ? s.ar : s.en}</span>
                        <label className="px-2 py-1 rounded bg-[#681B32] cursor-pointer text-[10px] shrink-0">{isAr ? "استبدال" : "Replace"}<input type="file" accept="image/*" className="hidden" onChange={(e) => handleSceneUpload(s.key, e.target.files?.[0])} /></label>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
