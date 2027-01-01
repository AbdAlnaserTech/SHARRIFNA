"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  Ticket,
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
  MapPin,
  Navigation,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Users,
  X,
  Film,
  Globe,
  Maximize2,
  Plus,
  Stamp,
  ChevronLeft,
  ChevronRight,
  PartyPopper,
  ArrowUpToLine,
  MessageCircle,
  Eye,
  EyeOff,
  Crop,
  Star,
  Pencil,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface DreamCarnivalBirthdayShowcaseProps {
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
  onRsvpConfirm?: () => void | Promise<void>;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

type ChildGender = "girl" | "boy";
type CropFocus = "center" | "top" | "bottom";

type SceneAssetKey =
  | "entrance"
  | "ticket"
  | "stage"
  | "cake"
  | "food"
  | "carousel"
  | "finale";

interface ProgramItem {
  id: string;
  title: string;
  time: string;
}

interface GalleryPhoto {
  id: string;
  src: string;
  caption: string;
  crop: CropFocus;
  isPrimary?: boolean;
}

interface DcSectionToggles {
  showTrain: boolean;
  showCountdown: boolean;
  showProgram: boolean;
  showGallery: boolean;
  showMap: boolean;
  showRsvp: boolean;
  showAge: boolean;
}

interface DcPersonalization {
  childName: string;
  ageText: string;
  gender: ChildGender;
  familyName: string;
  guestName: string;
  invitationTitle: string;
  welcomeLine: string;
  occasionBody: string;
  closingMessage: string;
  date: string;
  time: string;
  timezone: string;
  venue: string;
  address: string;
  mapUrl: string;
  extraDetail: string;
  allowCompanions: boolean;
  maxGuests: number;
  enableEffects: boolean;
  childPhoto: string | null;
  sceneOverrides: Partial<Record<SceneAssetKey, string>>;
  program: ProgramItem[];
  galleryPhotos: GalleryPhoto[];
  sections: DcSectionToggles;
}

const DC_BASE_KEY = "invailix:dream-carnival-premium:v2";

const DC_ASSETS: Record<SceneAssetKey, string> & { defaultVideo: string } = {
  entrance: "/images/templates/dream-carnival-birthday/01-entrance.webp",
  ticket: "/images/templates/dream-carnival-birthday/02-ticket.webp",
  stage: "/images/templates/dream-carnival-birthday/03-stage.webp",
  cake: "/images/templates/dream-carnival-birthday/05-cake.webp",
  food: "/images/templates/dream-carnival-birthday/06-food.webp",
  carousel: "/images/templates/dream-carnival-birthday/07-carousel.webp",
  finale: "/images/templates/dream-carnival-birthday/08-finale.webp",
  defaultVideo: "/videos/themes/reel_dream_carnival_birthday.mp4",
};

const SCENE_LABELS: Array<{ key: SceneAssetKey; ar: string; en: string }> = [
  { key: "ticket", ar: "التذكرة الذهبية (البداية)", en: "Golden Ticket" },
  { key: "entrance", ar: "بوابة الكرنفال والزرافتين", en: "Carnival Gate" },
  { key: "stage", ar: "المسرح الرئيسي", en: "Main Stage" },
  { key: "cake", ar: "الكيكة والعد التنازلي", en: "Cake & Countdown" },
  { key: "food", ar: "أكشاك الحلويات والفعاليات", en: "Food & Program Stalls" },
  { key: "carousel", ar: "دوّارة الخيول (المعرض)", en: "Carousel Backdrop" },
  { key: "finale", ar: "النهاية والألعاب النارية", en: "Grand Finale" },
];

// Deterministic decorative particles (zero Math.random for SSR hydration parity)
const CONFETTI_PIECES = [
  { id: 1, left: 6, color: "#FFC928", delay: 0.0, dur: 4.4 },
  { id: 2, left: 16, color: "#D92332", delay: 0.5, dur: 4.9 },
  { id: 3, left: 27, color: "#FFF7E8", delay: 0.2, dur: 4.6 },
  { id: 4, left: 39, color: "#E8B75B", delay: 0.8, dur: 5.1 },
  { id: 5, left: 52, color: "#102452", delay: 0.3, dur: 4.7 },
  { id: 6, left: 65, color: "#FFC928", delay: 0.7, dur: 5.0 },
  { id: 7, left: 78, color: "#D92332", delay: 0.1, dur: 4.5 },
  { id: 8, left: 91, color: "#E8B75B", delay: 0.6, dur: 4.8 },
];

const STARS = [
  { id: 1, top: 8, left: 12, size: 3, delay: 0.2 },
  { id: 2, top: 14, left: 31, size: 2, delay: 1.0 },
  { id: 3, top: 6, left: 55, size: 3.5, delay: 0.5 },
  { id: 4, top: 19, left: 72, size: 2.5, delay: 1.4 },
  { id: 5, top: 11, left: 88, size: 3, delay: 0.8 },
  { id: 6, top: 24, left: 20, size: 2, delay: 1.7 },
  { id: 7, top: 22, left: 64, size: 2.5, delay: 0.3 },
];

const BULBS_12 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const BULBS_8 = [0, 1, 2, 3, 4, 5, 6, 7];

const COMMON_TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/London",
  "America/New_York",
  "UTC",
];

function cropToPos(crop?: CropFocus): string {
  if (crop === "top") return "center top";
  if (crop === "bottom") return "center bottom";
  return "center center";
}

function computeTargetEpochMs(dateIso: string, timeStr: string, timezone: string): number {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : "2027-08-14";
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "18:00";
  const [y, m, d] = safeDate.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  const approxUtc = Date.UTC(y || 2027, (m || 8) - 1, d || 14, hh || 18, mm || 0, 0);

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
    return approxUtc - (tzWallAsUtc - approxUtc);
  } catch {
    return approxUtc;
  }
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

function computeDynamicNameFontSize(name: string): string {
  const len = name.trim().length;
  if (len <= 6) return "clamp(1.6rem, 6vw, 2.35rem)";
  if (len <= 12) return "clamp(1.3rem, 4.8vw, 1.85rem)";
  if (len <= 20) return "clamp(1.05rem, 3.8vw, 1.45rem)";
  return "clamp(0.9rem, 3.1vw, 1.2rem)";
}

function CarnivalFlipBoardUnit({ value, label }: { value: string; label: string }) {
  const [tick, setTick] = useState(0);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setTick((t) => t + 1);
    }
  }, [value]);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative min-w-[3.75rem] sm:min-w-[4.5rem] h-16 sm:h-[4.6rem] px-2 rounded-xl bg-[#102452] border-2 border-[#E8B75B] shadow-[0_8px_20px_rgba(7,22,50,0.65),inset_0_2px_0_rgba(255,247,232,0.28)] flex items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-[1.5px] bg-[#071632] z-10"
        />
        <span
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-1.5 bg-[#D92332]"
        />
        <span
          key={tick}
          className="dc-flip relative z-20 text-2xl sm:text-3xl font-black text-[#FFF7E8] tabular-nums"
        >
          {value}
        </span>
      </div>
      <span className="text-[11px] font-extrabold text-[#FFC928] drop-shadow">
        {label}
      </span>
    </div>
  );
}

function CurvedCarnivalExpress({
  stations,
  scrollRatio,
  enableEffects,
}: {
  stations: Array<{ code: string; title: string; value: string; color: string }>;
  scrollRatio: number;
  enableEffects: boolean;
}) {
  const clamped = Math.min(Math.max(scrollRatio, 0), 1);
  const activeIdx = Math.min(3, Math.floor(clamped * 4.2));
  const trainX = enableEffects ? Math.round(clamped * 230) : 115;

  return (
    <div className="space-y-4">
      {/* Custom SVG Curved Track + Moving Locomotive */}
      <div className="rounded-2xl bg-[#071632] border-2 border-[#E8B75B]/70 p-3 shadow-inner overflow-hidden">
        <svg
          viewBox="0 0 360 112"
          className="w-full h-24 sm:h-28"
          role="img"
          aria-label="The Carnival Express curved route"
        >
          {/* Curved railway sleepers & golden rail */}
          <path
            d="M 18 82 Q 110 28, 180 62 T 342 54"
            fill="none"
            stroke="#3B2A1E"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 18 82 Q 110 28, 180 62 T 342 54"
            fill="none"
            stroke="#E8B75B"
            strokeWidth="3"
            strokeDasharray="10 7"
          />
          {/* 4 glowing station stops along the curve */}
          {[
            { cx: 36, cy: 74, label: "01" },
            { cx: 132, cy: 48, label: "02" },
            { cx: 230, cy: 64, label: "03" },
            { cx: 326, cy: 55, label: "04" },
          ].map((pt, idx) => {
            const lit = idx <= activeIdx;
            return (
              <g key={pt.label}>
                <circle
                  cx={pt.cx}
                  cy={pt.cy}
                  r={lit ? 9 : 6.5}
                  fill={lit ? "#FFC928" : "#102452"}
                  stroke={lit ? "#D92332" : "#E8B75B"}
                  strokeWidth="2.5"
                />
                <text
                  x={pt.cx}
                  y={pt.cy + 22}
                  textAnchor="middle"
                  fill={lit ? "#FFC928" : "#FFF7E8"}
                  fontSize="9"
                  fontWeight="bold"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}

          {/* Scroll-driven animated locomotive */}
          <g
            transform={`translate(${24 + trainX}, ${46 - Math.sin(clamped * Math.PI) * 16})`}
            style={{ transition: "transform 280ms ease-out" }}
          >
            {/* Steam puffs */}
            <circle cx="52" cy="-16" r="5" fill="#FFF7E8" opacity="0.6" className={enableEffects ? "dc-steam" : ""} />
            <circle cx="42" cy="-24" r="7" fill="#FFF7E8" opacity="0.4" className={enableEffects ? "dc-steam" : ""} />
            {/* Boiler & cab */}
            <rect x="8" y="-8" width="22" height="22" rx="3" fill="#102452" stroke="#E8B75B" strokeWidth="1.5" />
            <rect x="12" y="-3" width="12" height="9" rx="1.5" fill="#FFF7E8" />
            <rect x="28" y="0" width="32" height="14" rx="4" fill="#D92332" stroke="#E8B75B" strokeWidth="1.5" />
            <rect x="49" y="-10" width="7" height="10" rx="1" fill="#102452" stroke="#FFC928" strokeWidth="1.2" />
            <polygon points="60,4 69,14 60,14" fill="#FFC928" />
            {/* Wheels */}
            {[16, 36, 52].map((cx) => (
              <g key={cx} className={enableEffects ? "dc-wheel" : ""} style={{ transformOrigin: `${cx}px 16px` }}>
                <circle cx={cx} cy="16" r="5" fill="#071632" stroke="#FFC928" strokeWidth="1.8" />
                <line x1={cx - 3} y1="16" x2={cx + 3} y2="16" stroke="#FFC928" strokeWidth="1.2" />
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* 4 Station Detail Strips (accessible even with animations disabled) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {stations.map((st, idx) => {
          const lit = idx <= activeIdx;
          return (
            <div
              key={st.code}
              className={`relative rounded-2xl p-4 border-2 transition-all ${
                lit
                  ? "bg-[#FFF7E8] text-[#071632] border-[#FFC928] shadow-[0_8px_24px_rgba(255,201,40,0.22)]"
                  : "bg-[#102452]/85 text-[#FFF7E8] border-[#E8B75B]/55"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className="text-[10px] font-extrabold tracking-wider uppercase"
                  style={{ color: lit ? st.color : "#FFC928" }}
                >
                  {st.code}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full ${lit ? "bg-[#FFC928] shadow-[0_0_8px_#FFC928]" : "bg-[#E8B75B]/35"}`}
                />
              </div>
              <p className="text-xs font-bold opacity-80">{st.title}</p>
              <p className="text-sm font-black mt-0.5 break-words leading-snug">{st.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DreamCarnivalBirthdayShowcase({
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
  closingMessageAr = null,
  closingMessageEn = null,
  dressCodeAr = null,
  dressCodeEn = null,
  notesAr = null,
  notesEn = null,
  customPhotoUrl = null,
  heroVideoUrl = null,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
  storageScope,
  disableLocalDraftOverwrite = false,
}: DreamCarnivalBirthdayShowcaseProps) {
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const storageKey = useMemo(() => {
    const scope = (storageScope || "preview").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${DC_BASE_KEY}:${scope}`;
  }, [storageScope]);

  const defaultDate = useMemo(() => {
    if (eventDate && /^\d{4}-\d{2}-\d{2}/.test(eventDate)) {
      return eventDate.split("T")[0] || "2027-08-14";
    }
    return "2027-08-14";
  }, [eventDate]);

  const defaultTime = useMemo(() => {
    if (eventDate && eventDate.includes("T")) {
      const part = eventDate.split("T")[1]?.slice(0, 5);
      if (part && /^\d{2}:\d{2}$/.test(part)) return part;
    }
    return "18:00";
  }, [eventDate]);

  const buildInitialData = useCallback((): DcPersonalization => {
    return {
      childName: birthdayNameProp || (isAr ? "لينا" : "Lina"),
      ageText: (isAr ? ageLabelAr : ageLabelEn) || (isAr ? "الخامس" : "5th"),
      gender: "girl",
      familyName: (isAr ? hostsAr : hostsEn) || "",
      guestName: guestNameProp || "",
      invitationTitle:
        (isAr ? headlineAr || titleAr : headlineEn || titleEn) ||
        (isAr ? "أهلاً بكم في" : "Welcome to"),
      welcomeLine:
        (isAr ? poemAr : poemEn) ||
        (isAr ? "وجودكم يجعل يومي أجمل" : "Your presence makes my day brighter"),
      occasionBody: isAr
        ? "ننتظركم في رحلة مبهجة بين أضواء الكرنفال وأحلى الذكريات."
        : "Join us for a joyful evening under twinkling carnival lights.",
      closingMessage:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr ? "فرحتي ما تكمل إلا بوجودكم" : "My joy is only complete with you here"),
      date: defaultDate,
      time: defaultTime,
      timezone: timezone || "Asia/Riyadh",
      venue:
        (isAr ? venueAr : venueEn) ||
        (isAr ? "قاعة كرنفال الأحلام الكبرى" : "Grand Dream Carnival Courtyard"),
      address:
        (isAr ? cityAr : cityEn) ||
        (isAr ? "الرياض · حي حطين" : "Riyadh · Hittin District"),
      mapUrl:
        mapUrl || "https://www.google.com/maps/search/?api=1&query=Riyadh+Hittin",
      extraDetail:
        (isAr ? dressCodeAr || notesAr : dressCodeEn || notesEn) ||
        (isAr
          ? "إطلالة احتفالية بألوان الكرنفال الذهبية والحمراء والكحلية"
          : "Festive carnival attire in gold, red, or royal navy"),
      allowCompanions: true,
      maxGuests: 5,
      enableEffects: true,
      childPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      program: [
        { id: "p1", title: isAr ? "استقبال الضيوف" : "Guest Welcome", time: "18:00" },
        { id: "p2", title: isAr ? "الألعاب والمسابقات" : "Carnival Games", time: "18:40" },
        { id: "p3", title: isAr ? "عرض الترفيه" : "Magic & Show", time: "19:15" },
        { id: "p4", title: isAr ? "تقطيع الكيكة" : "Cake Cutting", time: "19:45" },
        { id: "p5", title: isAr ? "توزيع الهدايا" : "Gift Sharing", time: "20:15" },
      ],
      galleryPhotos: [],
      sections: {
        showTrain: true,
        showCountdown: true,
        showProgram: true,
        showGallery: true,
        showMap: true,
        showRsvp: true,
        showAge: true,
      },
    };
  }, [
    isAr,
    birthdayNameProp,
    ageLabelAr,
    ageLabelEn,
    hostsAr,
    hostsEn,
    guestNameProp,
    headlineAr,
    headlineEn,
    titleAr,
    titleEn,
    poemAr,
    poemEn,
    closingMessageAr,
    closingMessageEn,
    defaultDate,
    defaultTime,
    timezone,
    venueAr,
    venueEn,
    cityAr,
    cityEn,
    mapUrl,
    dressCodeAr,
    dressCodeEn,
    notesAr,
    notesEn,
    customPhotoUrl,
  ]);

  const [data, setData] = useState<DcPersonalization>(buildInitialData);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  // Two-beat premium opening: ticket → gate curtains → video → main carnival
  const [stage, setStage] = useState<"ticket" | "stamping" | "gate" | "video" | "main">("ticket");
  const [ticketTilt, setTicketTilt] = useState({ rx: 0, ry: 0 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [activeBoothId, setActiveBoothId] = useState<string | null>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"details" | "program" | "media">("details");
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [newProgTitle, setNewProgTitle] = useState("");
  const [newProgTime, setNewProgTime] = useState("20:30");
  const [editingProgId, setEditingProgId] = useState<string | null>(null);

  // RSVP state
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpConfirmed, setRsvpConfirmed] = useState(false);

  // Countdown tick
  const [nowMs, setNowMs] = useState<number | null>(null);

  const mainRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (disableLocalDraftOverwrite) return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DcPersonalization>;
        setData((prev) => ({
          ...prev,
          ...parsed,
          sections: { ...prev.sections, ...(parsed.sections || {}) },
          program: Array.isArray(parsed.program) ? parsed.program : prev.program,
          galleryPhotos: Array.isArray(parsed.galleryPhotos)
            ? parsed.galleryPhotos
            : prev.galleryPhotos,
        }));
      }
    } catch {
      // ignore corrupt draft
    }
  }, [storageKey, disableLocalDraftOverwrite]);

  useEffect(() => {
    if (disableLocalDraftOverwrite) setData(buildInitialData());
  }, [disableLocalDraftOverwrite, buildInitialData]);

  const updateData = useCallback(
    (patch: Partial<DcPersonalization>) => {
      setData((prev) => {
        const next = { ...prev, ...patch };
        if (!disableLocalDraftOverwrite) {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // quota fallback
          }
        }
        return next;
      });
    },
    [storageKey, disableLocalDraftOverwrite]
  );

  useEffect(() => {
    return () => {
      if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(customVideoUrl);
      }
    };
  }, [customVideoUrl]);

  useEffect(() => {
    if (stage !== "main") return;
    const onScroll = () => {
      const el = mainRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.scrollHeight - window.innerHeight * 0.55, 1);
      const passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
      setScrollRatio(Math.round((passed / total) * 1000) / 1000);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [stage]);

  useEffect(() => {
    if (carouselPaused || data.galleryPhotos.length <= 1 || !data.enableEffects) return;
    const timer = setInterval(() => {
      setCarouselIdx((i) => (i + 1) % data.galleryPhotos.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [carouselPaused, data.galleryPhotos.length, data.enableEffects]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || DC_ASSETS.defaultVideo;
  const getScene = (k: SceneAssetKey) => data.sceneOverrides[k] || DC_ASSETS[k];

  // Beat 1 (Ticket) → stamp → Beat 2 (Carnival Gate 0.75s) → Video
  const handleEnterCarnival = () => {
    if (stage !== "ticket") return;
    setVideoFailed(false);
    setStage("stamping");
    setTimeout(() => {
      setStage("gate");
      setTimeout(() => {
        setStage("video");
        setIsPlaying(true);
        requestAnimationFrame(() => {
          videoRef.current?.play().catch(() => setIsPlaying(false));
        });
      }, 750);
    }, 650);
  };

  const handleSkipVideo = () => {
    videoRef.current?.pause();
    setIsPlaying(false);
    setStage("main");
  };

  const handleReplayVideo = () => {
    setVideoFailed(false);
    setStage("video");
    setIsPlaying(true);
    requestAnimationFrame(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => setIsPlaying(false));
      }
    });
  };

  const handleTogglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const v = videoRef.current;
    const next = !isMuted;
    setIsMuted(next);
    if (v) v.muted = next;
  };

  const targetMs = useMemo(
    () => computeTargetEpochMs(data.date, data.time, data.timezone),
    [data.date, data.time, data.timezone]
  );

  const countdown = useMemo(() => {
    if (nowMs === null) {
      return { days: "00", hours: "00", minutes: "00", seconds: "00", done: false };
    }
    const diff = targetMs - nowMs;
    if (diff <= 0) return { days: "00", hours: "00", minutes: "00", seconds: "00", done: true };
    const d = Math.floor(diff / 86_400_000);
    const h = Math.floor((diff % 86_400_000) / 3_600_000);
    const m = Math.floor((diff % 3_600_000) / 60_000);
    const s = Math.floor((diff % 60_000) / 1000);
    return {
      days: String(d).padStart(2, "0"),
      hours: String(h).padStart(2, "0"),
      minutes: String(m).padStart(2, "0"),
      seconds: String(s).padStart(2, "0"),
      done: false,
    };
  }, [nowMs, targetMs]);

  const calendarStartIso = useMemo(() => new Date(targetMs).toISOString(), [targetMs]);

  const formattedDate = useMemo(() => {
    if (isAr && dateStrAr) return dateStrAr;
    if (!isAr && dateStrEn) return dateStrEn;
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(targetMs));
    } catch {
      return data.date;
    }
  }, [isAr, dateStrAr, dateStrEn, targetMs, data.date]);

  const formattedTime = useMemo(() => {
    if (isAr && timeStrAr) return timeStrAr;
    if (!isAr && timeStrEn) return timeStrEn;
    return data.time;
  }, [isAr, timeStrAr, timeStrEn, data.time]);

  const safeMapHref = useMemo(() => {
    if (data.mapUrl && /^https?:\/\//i.test(data.mapUrl)) return data.mapUrl;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${data.venue} ${data.address}`
    )}`;
  }, [data.mapUrl, data.venue, data.address]);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpChoice || rsvpSubmitting) return;
    setRsvpError(null);
    setRsvpSubmitting(true);
    try {
      if (onRsvpConfirm) {
        await onRsvpConfirm();
      }
      setRsvpConfirmed(true);
    } catch {
      setRsvpError(
        isAr
          ? "تعذر حفظ تأكيد الحضور الآن. يرجى التحقق من الاتصال والمحاولة مجدداً."
          : "Could not save your RSVP right now. Please try again."
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleCopyText = async (text: string, type: "link" | "addr") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "link") {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedAddr(true);
        setTimeout(() => setCopiedAddr(false), 2000);
      }
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${isAr ? "كرنفال" : "Carnival"} ${data.childName}`,
          text: data.welcomeLine,
          url: window.location.href,
        });
      } catch {
        // cancelled
      }
    } else {
      handleCopyText(window.location.href, "link");
    }
  };

  const whatsappHref = useMemo(() => {
    const msg = encodeURIComponent(
      `${isAr ? "لديك دعوة مميزة إلى كرنفال" : "You are invited to"} ${data.childName}\n${formattedDate} · ${data.venue}`
    );
    return `https://wa.me/?text=${msg}`;
  }, [isAr, data.childName, formattedDate, data.venue]);

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  };

  const handleSceneUpload = async (key: SceneAssetKey, file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ sceneOverrides: { ...data.sceneOverrides, [key]: url } });
      showTempNotice(isAr ? "تم تحديث صورة المشهد بنجاح." : "Scene updated.");
    } catch {
      showTempNotice(isAr ? "حجم الملف أكبر من 4MB أو تعذرت القراءة." : "Upload failed (4MB max).");
    }
  };

  const handleChildPhotoUpload = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ childPhoto: url });
      showTempNotice(isAr ? "تم تحديث صورة صاحب المناسبة." : "Main photo updated.");
    } catch {
      showTempNotice(isAr ? "تعذر رفع الصورة (4MB كحد أقصى)." : "Upload failed (4MB max).");
    }
  };

  const handleAddGallery = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({
        galleryPhotos: [
          ...data.galleryPhotos,
          {
            id: `dc-g-${Date.now()}`,
            src: url,
            caption: isAr ? `ذكرى من كرنفال ${data.childName}` : `${data.childName}'s Memory`,
            crop: "center",
            isPrimary: data.galleryPhotos.length === 0,
          },
        ],
      });
      showTempNotice(isAr ? "أضيفت الصورة إلى الدوّارة." : "Photo added to carousel.");
    } catch {
      showTempNotice(isAr ? "تعذر رفع الصورة (4MB كحد أقصى)." : "Upload failed (4MB max).");
    }
  };

  const handleMoveGallery = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= data.galleryPhotos.length) return;
    const copy = [...data.galleryPhotos];
    const [moved] = copy.splice(idx, 1);
    if (moved) {
      copy.splice(nextIdx, 0, moved);
      updateData({ galleryPhotos: copy });
    }
  };

  const handleSetPrimaryPhoto = (id: string) => {
    const target = data.galleryPhotos.find((g) => g.id === id);
    if (!target) return;
    updateData({
      childPhoto: target.src,
      galleryPhotos: data.galleryPhotos.map((g) => ({ ...g, isPrimary: g.id === id })),
    });
    showTempNotice(isAr ? "تم تعيينها كصورة رئيسية على المسرح." : "Set as primary stage portrait.");
  };

  const handleVideoUpload = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      showTempNotice(isAr ? "يرجى اختيار ملف فيديو صالح." : "Select a valid video file.");
      return;
    }
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(URL.createObjectURL(file));
    setVideoFailed(false);
    showTempNotice(
      isAr
        ? "تم تعيين الفيديو البديل محلياً دون المساس بالفيديو الأصلي."
        : "Local preview video loaded without overwriting original."
    );
  };

  const handleRestoreDefaults = () => {
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(null);
    updateData({
      childPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      galleryPhotos: [],
    });
    showTempNotice(isAr ? "تمت استعادة الوسائط الأصلية." : "Original media restored.");
  };

  const handleSaveProgramItem = () => {
    if (!newProgTitle.trim()) return;
    if (editingProgId) {
      updateData({
        program: data.program.map((p) =>
          p.id === editingProgId ? { ...p, title: newProgTitle.trim(), time: newProgTime } : p
        ),
      });
      setEditingProgId(null);
    } else {
      updateData({
        program: [
          ...data.program,
          { id: `p-${Date.now()}`, title: newProgTitle.trim(), time: newProgTime },
        ],
      });
    }
    setNewProgTitle("");
  };

  const handleMoveProgram = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= data.program.length) return;
    const copy = [...data.program];
    const [moved] = copy.splice(idx, 1);
    if (moved) {
      copy.splice(nextIdx, 0, moved);
      updateData({ program: copy });
    }
  };

  const ageHeadline = isAr
    ? data.gender === "girl"
      ? `اليوم أُكمل عامي ${data.ageText}`
      : `اليوم أُتمّ عامي ${data.ageText}`
    : `Celebrating ${data.ageText} Birthday`;

  const containerWidth = viewportMode === "tablet" ? "max-w-[780px] mx-auto" : "max-w-[560px] mx-auto";
  const arFont = "var(--font-tajawal), var(--font-alexandria), sans-serif";
  const enFont = "var(--font-playfair), var(--font-cormorant), serif";
  const activeGalleryItem = data.galleryPhotos[carouselIdx] || data.galleryPhotos[0];

  return (
    <div
      dir={dir}
      className="relative w-full min-h-[680px] bg-[#071632] text-[#FFF7E8] overflow-x-hidden"
      style={{ fontFamily: isAr ? arFont : enFont }}
    >
      <style>{`
        @keyframes dc-bulb-chase {
          0%, 100% { opacity: 0.4; transform: scale(0.9); }
          50% { opacity: 1; transform: scale(1.22); box-shadow: 0 0 12px #FFC928; }
        }
        @keyframes dc-float-ticket {
          0%, 100% { transform: perspective(900px) rotateY(-3deg) translateY(0px); }
          50% { transform: perspective(900px) rotateY(3deg) translateY(-9px); }
        }
        @keyframes dc-shimmer {
          0% { transform: translateX(-140%) skewX(-22deg); }
          100% { transform: translateX(220%) skewX(-22deg); }
        }
        @keyframes dc-ticket-zoom {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes dc-confetti-drop {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 0.95; }
          100% { transform: translateY(105vh) rotate(520deg); opacity: 0; }
        }
        @keyframes dc-curtain-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
        @keyframes dc-curtain-right {
          0% { transform: translateX(0); }
          100% { transform: translateX(100%); }
        }
        @keyframes dc-flip {
          0% { transform: rotateX(-78deg); opacity: 0.25; }
          100% { transform: rotateX(0deg); opacity: 1; }
        }
        @keyframes dc-stamp {
          0% { transform: scale(2.1) rotate(-16deg); opacity: 0; }
          70% { transform: scale(0.94) rotate(-6deg); opacity: 1; }
          100% { transform: scale(1) rotate(-8deg); opacity: 1; }
        }
        @keyframes dc-steam-puff {
          0%, 100% { opacity: 0.25; transform: translateY(0) scale(0.9); }
          50% { opacity: 0.7; transform: translateY(-9px) scale(1.25); }
        }
        @keyframes dc-wheel-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes dc-firework {
          0% { transform: scale(0.25); opacity: 0; }
          45% { opacity: 0.95; }
          100% { transform: scale(1.55); opacity: 0; }
        }
        @keyframes dc-twinkle {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 1; }
        }
        .dc-bulb { animation: dc-bulb-chase 1.7s ease-in-out infinite; }
        .dc-float-ticket { animation: dc-float-ticket 4.8s ease-in-out infinite; }
        .dc-shimmer { animation: dc-shimmer 3.6s ease-in-out infinite; }
        .dc-zoom-ticket { animation: dc-ticket-zoom 0.6s ease-in forwards; }
        .dc-confetti { animation: dc-confetti-drop linear infinite; }
        .dc-curtain-l { animation: dc-curtain-left 0.72s cubic-bezier(0.7, 0, 0.2, 1) forwards; }
        .dc-curtain-r { animation: dc-curtain-right 0.72s cubic-bezier(0.7, 0, 0.2, 1) forwards; }
        .dc-flip { animation: dc-flip 0.42s ease-out both; display: inline-block; }
        .dc-stamp { animation: dc-stamp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .dc-steam { animation: dc-steam-puff 2.1s ease-in-out infinite; }
        .dc-wheel { animation: dc-wheel-spin 4s linear infinite; }
        .dc-firework { animation: dc-firework 2.8s ease-out infinite; }
        .dc-twinkle { animation: dc-twinkle 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .dc-bulb, .dc-float-ticket, .dc-shimmer, .dc-zoom-ticket, .dc-confetti, .dc-curtain-l, .dc-curtain-r, .dc-flip, .dc-stamp, .dc-steam, .dc-wheel, .dc-firework, .dc-twinkle {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* BEAT 1 — THE GOLDEN TICKET (02-ticket.webp)                       */}
      {/* ================================================================= */}
      {(stage === "ticket" || stage === "stamping") && (
        <section
          data-testid="dc-entrance-screen"
          className="relative min-h-[100svh] flex flex-col items-center justify-between p-5 sm:p-8 overflow-hidden bg-[#A91425]"
        >
          <img
            src={getScene("ticket")}
            alt={isAr ? "تذكرة كرنفال الأحلام الذهبية" : "Golden Carnival Ticket"}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#071632]/90 via-[#A91425]/45 to-[#071632]/70"
          />

          {/* Marquee Bulbs */}
          {data.enableEffects && (
            <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 flex justify-between px-4 py-2.5 z-20">
              {BULBS_12.map((b) => (
                <span
                  key={b}
                  className="dc-bulb w-2.5 h-2.5 rounded-full bg-[#FFC928]"
                  style={{ animationDelay: `${b * 0.13}s` }}
                />
              ))}
            </div>
          )}

          {/* Burst Confetti on Stamp */}
          {stage === "stamping" && data.enableEffects && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-30">
              {CONFETTI_PIECES.map((c) => (
                <span
                  key={c.id}
                  className="dc-confetti absolute -top-2 w-2.5 h-3.5 rounded-sm"
                  style={{
                    left: `${c.left}%`,
                    backgroundColor: c.color,
                    animationDuration: `${c.dur * 0.6}s`,
                    animationDelay: `${c.delay * 0.25}s`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Top Controls */}
          <div className="relative z-30 w-full max-w-3xl flex items-center justify-between mt-4">
            {onToggleLocale ? (
              <button
                type="button"
                onClick={() => onToggleLocale(isAr ? "en" : "ar")}
                className="px-3 py-1.5 rounded-full bg-[#071632]/85 border border-[#E8B75B] text-[#FFF7E8] text-xs font-bold flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#FFC928]" />
                {isAr ? "EN" : "AR"}
              </button>
            ) : <span />}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="dc-open-customize-btn"
              className="px-3.5 py-1.5 rounded-full bg-[#102452] border border-[#FFC928] text-[#FFF7E8] text-xs font-bold flex items-center gap-1.5 shadow-lg"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FFC928]" />
              {isAr ? "تخصيص" : "Customize"}
            </button>
          </div>

          {/* Interactive 3D Pointer-Tilting Golden Ticket */}
          <div className="relative z-20 flex flex-col items-center my-auto py-8 w-full max-w-[400px]">
            <button
              type="button"
              onClick={handleEnterCarnival}
              disabled={stage === "stamping"}
              onMouseMove={(e) => {
                if (!data.enableEffects) return;
                const r = e.currentTarget.getBoundingClientRect();
                const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
                const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
                setTicketTilt({ rx, ry });
              }}
              onMouseLeave={() => setTicketTilt({ rx: 0, ry: 0 })}
              data-testid="dc-golden-ticket-btn"
              style={{
                transform:
                  stage === "stamping"
                    ? undefined
                    : `perspective(900px) rotateX(${ticketTilt.rx}deg) rotateY(${ticketTilt.ry}deg)`,
              }}
              className={`relative w-full rounded-2xl overflow-hidden border-2 border-[#FFC928] shadow-[0_26px_64px_rgba(7,22,50,0.75)] cursor-pointer transition-transform duration-150 ${
                stage === "stamping"
                  ? "dc-zoom-ticket"
                  : data.enableEffects
                  ? "dc-float-ticket"
                  : ""
              }`}
            >
              <img
                src={getScene("ticket")}
                alt={isAr ? "تذكرة الكرنفال الذهبية" : "Golden Ticket"}
                className="w-full h-60 sm:h-64 object-cover"
              />
              {/* Metallic Gold Light Shimmer Sweep */}
              {data.enableEffects && (
                <div
                  aria-hidden="true"
                  className="dc-shimmer pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFF7E8]/35 to-transparent"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#071632]/80 via-[#071632]/25 to-[#A91425]/35"
              />

              {stage === "stamping" && (
                <span className="dc-stamp absolute top-4 end-4 z-30 px-3 py-1 rounded-full bg-[#D92332] border-2 border-[#FFC928] text-[10px] font-black text-[#FFF7E8]">
                  {isAr ? "ختم الدخول الذهبي" : "ADMITTED"}
                </span>
              )}

              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="px-3 py-1 rounded-full bg-[#102452]/90 border border-[#E8B75B] text-[10px] font-extrabold tracking-widest uppercase text-[#FFC928] mb-2">
                  {isAr ? "لديك دعوة مميزة" : "SPECIAL VIP INVITATION"}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-[#FFF7E8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] leading-snug">
                  {isAr ? `إلى كرنفال ${data.childName}` : `To ${data.childName}'s Dream Carnival`}
                </h1>
                {data.guestName && (
                  <p className="text-xs font-bold text-[#FFC928] mt-1">
                    {isAr ? `الضيف الكريم: ${data.guestName}` : `Honored Guest: ${data.guestName}`}
                  </p>
                )}
                <span className="mt-4 px-5 py-2 rounded-full bg-[#FFC928] text-[#071632] text-xs font-black shadow-lg flex items-center gap-1.5">
                  <Ticket className="w-4 h-4" />
                  <span>{isAr ? "ادخل عالم المرح" : "Enter the World of Joy"}</span>
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleSkipVideo}
              className="mt-4 text-xs font-bold text-[#FFF7E8]/85 hover:text-[#FFC928] underline underline-offset-4"
            >
              {isAr ? "تخطي المقدمة والانتقال للمسرح" : "Skip Intro"}
            </button>
          </div>
          <div className="h-4" />
        </section>
      )}

      {/* ================================================================= */}
      {/* BEAT 2 — 3-LAYER CARNIVAL GATE & CURTAIN PARTING (01-entrance)    */}
      {/* ================================================================= */}
      {stage === "gate" && (
        <section
          data-testid="dc-gate-stage"
          className="relative min-h-[100svh] overflow-hidden bg-[#071632] flex items-center justify-center"
        >
          <img
            src={getScene("entrance")}
            alt={isAr ? "بوابة الكرنفال" : "Carnival Gate"}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="dc-curtain-l absolute inset-y-0 start-0 w-1/2 bg-gradient-to-r from-[#6E0C17] via-[#A91425] to-[#D92332] border-e-2 border-[#E8B75B]"
          />
          <div
            aria-hidden="true"
            className="dc-curtain-r absolute inset-y-0 end-0 w-1/2 bg-gradient-to-l from-[#6E0C17] via-[#A91425] to-[#D92332] border-s-2 border-[#E8B75B]"
          />
          <div className="relative z-20 px-6 py-3 rounded-full bg-[#071632]/85 border border-[#FFC928] text-sm font-black text-[#FFC928]">
            {isAr ? "جارٍ فتح بوابة الكرنفال..." : "Opening Carnival Gates..."}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* CINEMATIC VIDEO STAGE                                             */}
      {/* ================================================================= */}
      {stage === "video" && (
        <section
          data-testid="dc-video-stage"
          className="relative min-h-[100svh] bg-[#071632] flex flex-col items-center justify-center overflow-hidden"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={getScene("entrance")}
              playsInline
              muted={isMuted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setStage("main")}
              onError={() => setVideoFailed(true)}
              className="w-full h-full min-h-[100svh] object-cover"
            />
          ) : (
            <div className="relative w-full min-h-[100svh] flex flex-col items-center justify-center p-6 text-center">
              <img src={getScene("stage")} alt={data.childName} className="absolute inset-0 w-full h-full object-cover opacity-50" />
              <div className="relative z-10 max-w-sm rounded-3xl bg-[#102452]/95 border-2 border-[#FFC928] p-6">
                <p className="text-sm font-bold mb-3">
                  {isAr ? "تم عرض صورة المسرح لضمان سرعة التحميل." : "Showing stage poster for smooth viewing."}
                </p>
                <button
                  type="button"
                  onClick={handleSkipVideo}
                  className="px-5 py-2.5 rounded-full bg-[#D92332] border border-[#FFC928] text-xs font-bold"
                >
                  {isAr ? "الدخول إلى المسرح" : "Enter Stage"}
                </button>
              </div>
            </div>
          )}

          <div className="absolute bottom-6 inset-x-4 z-20 max-w-lg mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#071632]/85 border border-[#E8B75B]/80 px-4 py-2 backdrop-blur-md">
            <button type="button" onClick={handleTogglePlay} data-testid="dc-video-play-toggle" className="px-3 py-1.5 rounded-full bg-[#102452] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#FFC928]" /> : <Play className="w-3.5 h-3.5 text-[#FFC928]" />}
              {isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
            </button>
            <button type="button" onClick={handleToggleMute} data-testid="dc-video-mute-toggle" className="px-3 py-1.5 rounded-full bg-[#102452] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#FFC928]" /> : <Volume2 className="w-3.5 h-3.5 text-[#FFC928]" />}
              {isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
            </button>
            <button type="button" onClick={handleReplayVideo} data-testid="dc-video-replay" className="px-3 py-1.5 rounded-full bg-[#102452] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5 text-[#FFC928]" />
              {isAr ? "إعادة" : "Replay"}
            </button>
            <button type="button" onClick={handleSkipVideo} data-testid="dc-video-skip" className="px-3.5 py-1.5 rounded-full bg-[#D92332] border border-[#FFC928] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
              <SkipForward className="w-3.5 h-3.5 text-[#FFC928]" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MAIN CARNIVAL JOURNEY                                             */}
      {/* ================================================================= */}
      {stage === "main" && (
        <div ref={mainRef} data-testid="dc-main-canvas" className="relative pb-12">
          {/* Sticky Header */}
          <header className="sticky top-0 z-40 bg-[#071632]/95 border-b border-[#E8B75B]/55 backdrop-blur-md">
            <div className={`${containerWidth} px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2`}>
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-[#D92332] border border-[#FFC928] flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
                </span>
                <p className="text-xs font-extrabold text-[#FFF7E8] truncate">
                  {isAr ? `كرنفال ${data.childName}` : `${data.childName}'s Dream Carnival`}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={handleReplayVideo} aria-label={isAr ? "إعادة الفيديو" : "Replay"} className="p-1.5 rounded-full bg-[#102452] border border-[#E8B75B]/70 text-[#FFF7E8]">
                  <Film className="w-3.5 h-3.5" />
                </button>
                {onToggleLocale && (
                  <button type="button" onClick={() => onToggleLocale(isAr ? "en" : "ar")} className="px-2 py-1 rounded-full bg-[#FFF7E8] text-[#071632] text-[10px] font-black">
                    {isAr ? "EN" : "AR"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  data-testid="dc-main-customize-btn"
                  className="px-2.5 py-1 rounded-full bg-[#D92332] border border-[#FFC928] text-[#FFF7E8] text-[10px] font-extrabold flex items-center gap-1"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#FFC928]" />
                  {isAr ? "تخصيص" : "Edit"}
                </button>
              </div>
            </div>
            <div className="h-1 bg-[#102452] w-full">
              <div
                className="h-full bg-gradient-to-r from-[#A91425] via-[#FFC928] to-[#E8B75B] transition-all duration-150"
                style={{ width: `${Math.max(4, scrollRatio * 100)}%` }}
              />
            </div>
          </header>

          {/* 05 — THE BIRTHDAY REVEAL (MAIN STAGE 03-stage.webp) */}
          <section data-testid="dc-stage-section" className={`${containerWidth} px-3 sm:px-4 pt-5 pb-9`}>
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#E8B75B] shadow-2xl bg-[#071632]">
              <img
                src={getScene("stage")}
                alt={isAr ? "المسرح الرئيسي" : "Main Stage"}
                className="w-full h-[540px] sm:h-[580px] object-cover"
              />
              {/* Precision framed inside empty lit marquee between lion & elephant */}
              <div className="absolute inset-x-[23%] top-[38%] bottom-[35%] flex flex-col items-center justify-center text-center px-2">
                {data.childPhoto && (
                  <img
                    src={data.childPhoto}
                    alt={data.childName}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-[#A91425] ring-2 ring-[#FFC928] shadow-lg mb-1.5"
                  />
                )}
                <p className="text-[10px] sm:text-xs font-extrabold text-[#102452] leading-tight">
                  {data.invitationTitle}
                </p>
                <h2
                  className="font-black text-[#A91425] leading-tight my-1 break-words max-w-full"
                  style={{ fontSize: computeDynamicNameFontSize(data.childName) }}
                >
                  {isAr ? `كرنفال ${data.childName}` : data.childName}
                </h2>
                {data.sections.showAge && data.ageText && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#102452] border border-[#FFC928] text-[#FFC928] text-[10px] sm:text-[11px] font-black shadow">
                    <Star className="w-2.5 h-2.5 fill-[#FFC928]" />
                    <span>{ageHeadline}</span>
                  </span>
                )}
                <p className="text-[10px] font-bold text-[#3D2618] mt-1.5 leading-snug max-w-[96%]">
                  {data.welcomeLine}
                </p>
              </div>
            </div>
            {data.familyName && (
              <p className="text-center text-xs font-semibold text-[#E8B75B] mt-3">
                {data.familyName}
              </p>
            )}
          </section>

          {/* 06 — THE CARNIVAL EXPRESS (CURVED SVG TRAIN) */}
          {data.sections.showTrain && (
            <section data-testid="dc-train-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#102452]/85 border-2 border-[#E8B75B] p-5 shadow-2xl">
                <div className="text-center mb-4">
                  <span className="text-[10px] font-extrabold tracking-widest uppercase text-[#FFC928]">
                    THE CARNIVAL EXPRESS
                  </span>
                  <h3 className="text-xl font-black text-[#FFF7E8] mt-0.5">
                    {isAr ? "رحلة القطار وتفاصيل الحفلة" : "All Aboard for the Party"}
                  </h3>
                </div>
                <CurvedCarnivalExpress
                  scrollRatio={scrollRatio}
                  enableEffects={data.enableEffects}
                  stations={[
                    { code: isAr ? "المحطة الأولى" : "STATION 01", title: isAr ? "يوم الاحتفال" : "Celebration Day", value: formattedDate, color: "#D92332" },
                    { code: isAr ? "المحطة الثانية" : "STATION 02", title: isAr ? "موعد الانطلاق" : "Departure Time", value: `${formattedTime} (${data.timezone})`, color: "#102452" },
                    { code: isAr ? "المحطة الثالثة" : "STATION 03", title: isAr ? "وجهتنا" : "Destination", value: `${data.venue} — ${data.address}`, color: "#A91425" },
                    { code: isAr ? "المحطة الرابعة" : "STATION 04", title: isAr ? "تفاصيل الرحلة" : "Journey Details", value: data.extraDetail, color: "#102452" },
                  ]}
                />
              </div>
            </section>
          )}

          {/* 07 — CARNIVAL COUNTDOWN (05-cake.webp) */}
          {data.sections.showCountdown && (
            <section data-testid="dc-countdown-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] shadow-2xl bg-[#071632]">
                <img src={getScene("cake")} alt={isAr ? "كيكة الكرنفال" : "Carnival Cake"} className="w-full h-[400px] object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071632]/95 via-[#102452]/55 to-transparent" />

                {/* Marquee Chase Bulbs around countdown panel */}
                <div className="absolute inset-x-4 bottom-5 rounded-2xl bg-[#071632]/85 border-2 border-[#E8B75B] px-3 py-4 text-center backdrop-blur-sm">
                  {data.enableEffects && (
                    <div aria-hidden="true" className="flex justify-between px-3 -mt-6 mb-3">
                      {BULBS_8.map((b) => (
                        <span key={b} className="dc-bulb w-2.5 h-2.5 rounded-full bg-[#FFC928]" style={{ animationDelay: `${b * 0.16}s` }} />
                      ))}
                    </div>
                  )}
                  <p className="text-xs font-extrabold text-[#FFC928] mb-3 tracking-wide">
                    {isAr ? "باقي على بداية المرح" : "Time Until the Fun Begins"}
                  </p>
                  {countdown.done ? (
                    <div className="rounded-xl bg-[#D92332] border border-[#FFC928] p-3 flex items-center justify-center gap-2">
                      <PartyPopper className="w-5 h-5 text-[#FFC928]" />
                      <span className="font-black text-sm text-[#FFF7E8]">
                        {isAr ? `بدأ كرنفال ${data.childName}!` : `${data.childName}'s Carnival Is Live!`}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 sm:gap-3" dir="ltr">
                      <CarnivalFlipBoardUnit value={countdown.days} label={isAr ? "الأيام" : "DAYS"} />
                      <CarnivalFlipBoardUnit value={countdown.hours} label={isAr ? "الساعات" : "HRS"} />
                      <CarnivalFlipBoardUnit value={countdown.minutes} label={isAr ? "الدقائق" : "MIN"} />
                      <CarnivalFlipBoardUnit value={countdown.seconds} label={isAr ? "الثواني" : "SEC"} />
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 08 — WORLD OF SWEETS & EVENTS (06-food.webp) */}
          {data.sections.showProgram && data.program.length > 0 && (
            <section data-testid="dc-program-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl overflow-hidden border-2 border-[#E8B75B] bg-[#FFF7E8] text-[#071632] shadow-2xl">
                <div className="relative h-52 overflow-hidden">
                  <img src={getScene("food")} alt={isAr ? "عالم الحلويات والفعاليات" : "Sweets & Events"} className="w-full h-full object-cover" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#FFF7E8] via-transparent to-transparent" />
                  <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-[#A91425] border border-[#FFC928] text-[#FFF7E8] text-[10px] font-extrabold">
                    {isAr ? "عالم الحلويات والفعاليات" : "CARNIVAL BOOTHS & PROGRAM"}
                  </span>
                </div>
                <div className="p-5 space-y-2.5">
                  {data.program.map((ev, i) => {
                    const active = activeBoothId === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setActiveBoothId(active ? null : ev.id)}
                        className={`w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3 border-2 transition-all text-start cursor-pointer ${
                          active
                            ? "bg-[#102452] text-[#FFF7E8] border-[#FFC928] shadow-[0_6px_18px_rgba(255,201,40,0.3)]"
                            : "bg-white text-[#071632] border-dashed border-[#E8B75B] hover:border-[#D92332]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 text-[#FFF7E8] ${i % 2 === 0 ? "bg-[#D92332]" : "bg-[#102452]"}`}>
                            {i + 1}
                          </span>
                          <span className="text-sm font-extrabold truncate">{ev.title}</span>
                        </div>
                        <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${active ? "bg-[#FFC928] text-[#071632] border-[#FFF7E8]" : "bg-[#FFF7E8] text-[#A91425] border-[#E8B75B]"}`}>
                          {ev.time}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 09 — MAGICAL CAROUSEL GALLERY (07-carousel.webp, ZERO FAKE CHILD PHOTOS) */}
          {data.sections.showGallery && (
            <section data-testid="dc-carousel-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] shadow-2xl bg-[#071632]">
                <img src={getScene("carousel")} alt={isAr ? "دوّارة الذكريات" : "Magical Carousel"} className="w-full h-[390px] object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-[#071632]/45 backdrop-blur-[1px]" />

                {data.galleryPhotos.length === 0 ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center">
                    <div className="rounded-2xl bg-[#071632]/80 border border-[#E8B75B] px-5 py-3.5 max-w-xs">
                      <p className="text-xs font-extrabold text-[#FFC928]">
                        {isAr ? "معرض الذكريات · Magical Carousel" : "Magical Carousel Gallery"}
                      </p>
                      <p className="text-[11px] text-[#FFF7E8]/85 mt-1">
                        {isAr
                          ? "يمكنك رفع صورك الشخصية من زر التخصيص لتظهر داخل مرايا الكاروسيل الذهبية."
                          : "Upload personal photos in Customize to display them in golden carousel mirrors."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center"
                    onTouchStart={(e) => { touchStartX.current = e.touches[0]?.clientX ?? null; }}
                    onTouchEnd={(e) => {
                      if (touchStartX.current === null) return;
                      const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                      if (Math.abs(delta) > 40) {
                        setCarouselIdx((i) => (i + (delta > 0 ? -1 : 1) + data.galleryPhotos.length) % data.galleryPhotos.length);
                      }
                      touchStartX.current = null;
                    }}
                  >
                    <p className="text-[11px] font-extrabold text-[#FFC928] mb-3 tracking-widest uppercase">
                      {isAr ? `معرض ذكريات ${data.childName}` : `${data.childName}'s Memories`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(activeGalleryItem || null)}
                      className="relative w-52 h-56 rounded-t-full rounded-b-3xl p-2 bg-gradient-to-tr from-[#A91425] via-[#FFC928] to-[#102452] shadow-2xl cursor-pointer"
                    >
                      <img
                        src={activeGalleryItem?.src}
                        alt={activeGalleryItem?.caption || ""}
                        className="w-full h-full rounded-t-full rounded-b-2xl object-cover border-2 border-[#FFF7E8]"
                        style={{ objectPosition: cropToPos(activeGalleryItem?.crop) }}
                      />
                      <span className="absolute bottom-2 end-2 p-1.5 rounded-full bg-[#071632]/85 text-[#FFC928]">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                    <p className="mt-3 text-xs font-bold text-[#FFF7E8]">{activeGalleryItem?.caption}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button type="button" onClick={() => setCarouselIdx((i) => (i - 1 + data.galleryPhotos.length) % data.galleryPhotos.length)} className="p-2 rounded-full bg-[#071632]/85 border border-[#E8B75B]">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => setCarouselPaused((p) => !p)} className="px-3 py-1.5 rounded-full bg-[#D92332] border border-[#FFC928] text-[10px] font-bold">
                        {carouselPaused ? (isAr ? "تشغيل" : "Play") : isAr ? "إيقاف" : "Pause"}
                      </button>
                      <button type="button" onClick={() => setCarouselIdx((i) => (i + 1) % data.galleryPhotos.length)} className="p-2 rounded-full bg-[#071632]/85 border border-[#E8B75B]">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 10 — THEME-PARK MAP */}
          {data.sections.showMap && (
            <section data-testid="dc-map-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#FFF7E8] text-[#071632] border-2 border-[#E8B75B] p-5 shadow-2xl">
                <p className="text-[10px] font-extrabold text-[#A91425] uppercase tracking-widest mb-2">
                  {isAr ? "خريطة الوصول إلى الحفلة" : "CARNIVAL PARK ROUTE"}
                </p>

                {/* Stylized Dashed Golden Path to Carnival Tent SVG */}
                <div className="rounded-2xl bg-[#071632] p-3 mb-4 border border-[#E8B75B]/70">
                  <svg viewBox="0 0 320 76" className="w-full h-16" role="img" aria-label="Carnival map route">
                    <path d="M 24 58 C 90 12, 200 72, 286 30" fill="none" stroke="#FFC928" strokeWidth="3" strokeDasharray="7 6" />
                    <circle cx="24" cy="58" r="6" fill="#FFF7E8" stroke="#D92332" strokeWidth="2.5" />
                    <polygon points="286,10 268,36 304,36" fill="#D92332" stroke="#FFC928" strokeWidth="2" />
                    <rect x="275" y="36" width="22" height="14" fill="#FFF7E8" stroke="#E8B75B" strokeWidth="1.5" />
                    <text x="286" y="65" textAnchor="middle" fill="#FFC928" fontSize="9" fontWeight="bold">
                      {isAr ? "خيمة الحفلة" : "PARTY TENT"}
                    </text>
                  </svg>
                </div>

                <div className="mb-4">
                  <h4 className="text-base font-black text-[#071632]">{data.venue}</h4>
                  <p className="text-xs text-[#4D351E] mt-0.5">{data.address}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={safeMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="dc-map-link"
                    className="py-3 px-4 rounded-full bg-[#D92332] hover:bg-[#A91425] text-[#FFF7E8] border-2 border-[#FFC928] text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-4 h-4 text-[#FFC928]" />
                    <span>{isAr ? "خذني إلى الحفلة" : "Take Me to the Party"}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyText(`${data.venue} — ${data.address}`, "addr")}
                    className="py-3 px-4 rounded-full bg-[#102452] text-[#FFF7E8] border border-[#E8B75B] text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#FFC928]" /> : <Copy className="w-3.5 h-3.5 text-[#FFC928]" />}
                    <span>{copiedAddr ? (isAr ? "تم نسخ العنوان" : "Address Copied") : isAr ? "نسخ العنوان" : "Copy Address"}</span>
                  </button>
                </div>
                <div className="mt-3 flex justify-center">
                  <AddToCalendar
                    title={`${isAr ? "كرنفال" : "Carnival"} ${data.childName}`}
                    description={data.occasionBody}
                    location={`${data.venue} - ${data.address}`}
                    startDateTime={calendarStartIso}
                  />
                </div>
              </div>
            </section>
          )}

          {/* 11 — TICKET-BOOTH RSVP */}
          {data.sections.showRsvp && (
            <section data-testid="dc-rsvp-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] bg-[#FFF7E8] text-[#071632] shadow-2xl">
                <div className="bg-[#A91425] text-[#FFF7E8] px-5 py-4 border-b-2 border-dashed border-[#FFC928] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#FFC928]">
                      TICKET BOOTH · RSVP
                    </p>
                    <h4 className="text-lg font-black mt-0.5">
                      {isAr ? "احجز مكانك في عالم المرح" : "Reserve Your Spot in the Fun"}
                    </h4>
                  </div>
                  <Ticket className="w-6 h-6 text-[#FFC928]" />
                </div>

                <div className="p-5">
                  {rsvpConfirmed ? (
                    <div
                      data-testid="dc-rsvp-confirmed"
                      className="text-center py-6 px-4 rounded-2xl border-2 border-dashed border-[#A91425]/55 bg-white"
                    >
                      <div className="dc-stamp inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#A91425] border-2 border-[#FFC928] text-[#FFF7E8] text-xs font-black shadow-lg mb-3">
                        <Stamp className="w-4 h-4 text-[#FFC928]" />
                        <span>
                          {rsvpChoice === "yes"
                            ? isAr ? "تم تأكيد حضورك" : "ATTENDANCE CONFIRMED"
                            : isAr ? "تم استلام اعتذاركم" : "DECLINE RECORDED"}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#071632]">
                        {rsvpChoice === "yes"
                          ? isAr
                            ? `بانتظارك لنصنع أجمل الذكريات يا ${rsvpName} (${rsvpGuests}).`
                            : `We can't wait to make memories with you, ${rsvpName} (${rsvpGuests}).`
                          : isAr
                          ? "نقدّر إبلاغنا ونتمنى رؤيتك في مناسبات قادمة."
                          : "Thank you for letting us know!"}
                      </p>
                      {!onRsvpConfirm && (
                        <p className="text-[11px] text-[#4D351E] mt-2">
                          {isAr
                            ? "ملاحظة: في وضع المعاينة لا يتم الإرسال لخادم خارجي؛ عند نشر الدعوة يُربط تلقائياً بلوحة إدارة الضيوف وقاعدة البيانات."
                            : "Preview mode only — live invitations save directly to the INVAILIX Guest Dashboard."}
                        </p>
                      )}
                      <button type="button" onClick={() => setRsvpConfirmed(false)} className="mt-3 text-xs font-extrabold text-[#102452] underline">
                        {isAr ? "تعديل الرد" : "Edit RSVP"}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setRsvpChoice("yes")}
                          data-testid="dc-rsvp-yes"
                          className={`py-3 rounded-full border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                            rsvpChoice === "yes"
                              ? "bg-[#A91425] border-[#FFC928] text-[#FFF7E8]"
                              : "bg-white border-[#E8B75B] text-[#071632]"
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{isAr ? "سأحضر" : "Attending"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpChoice("no")}
                          data-testid="dc-rsvp-no"
                          className={`py-3 rounded-full border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                            rsvpChoice === "no"
                              ? "bg-[#102452] border-[#FFC928] text-[#FFF7E8]"
                              : "bg-white border-[#E8B75B] text-[#071632]"
                          }`}
                        >
                          <X className="w-4 h-4 shrink-0" />
                          <span>{isAr ? "أعتذر" : "Declining"}</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder={isAr ? "اسم المدعو" : "Guest Name"}
                        className="w-full rounded-xl border-2 border-[#E8B75B] bg-white px-3.5 py-2.5 text-sm text-[#071632]"
                      />

                      {rsvpChoice === "yes" && data.allowCompanions && (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#A91425]" />
                          <select
                            value={rsvpGuests}
                            onChange={(e) => setRsvpGuests(Number(e.target.value))}
                            className="flex-1 rounded-xl border-2 border-[#E8B75B] bg-white px-3 py-2 text-sm text-[#071632]"
                          >
                            {Array.from({ length: Math.max(1, data.maxGuests) }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>
                                {n} {isAr ? (n === 1 ? "ضيف" : "ضيوف") : n === 1 ? "Guest" : "Guests"}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        placeholder={isAr ? "رسالة تهنئة اختيارية..." : "Optional wish..."}
                        className="w-full rounded-xl border-2 border-[#E8B75B] bg-white px-3.5 py-2 text-sm text-[#071632]"
                      />

                      {rsvpError && <p className="text-xs font-bold text-[#D92332]">{rsvpError}</p>}

                      <button
                        type="submit"
                        disabled={!rsvpChoice || rsvpSubmitting}
                        data-testid="dc-rsvp-submit"
                        className="w-full py-3 rounded-full bg-[#A91425] hover:bg-[#8a101e] disabled:opacity-45 text-[#FFF7E8] border-2 border-[#FFC928] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Stamp className="w-4 h-4 text-[#FFC928]" />
                        <span>
                          {rsvpSubmitting
                            ? isAr ? "جارٍ التأكيد..." : "Saving..."
                            : isAr ? "تأكيد وختم التذكرة" : "Confirm & Stamp Ticket"}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 12 — GRAND FINALE (08-finale.webp, MIDNIGHT BLUE UPPER SKY) */}
          <section data-testid="dc-finale-section" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] shadow-2xl bg-[#071632]">
              <img src={getScene("finale")} alt={isAr ? "النهاية السينمائية" : "Grand Finale"} className="w-full h-[460px] object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#071632]/90 via-transparent to-[#071632]/95" />

              {data.enableEffects && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
                  {STARS.map((s) => (
                    <span
                      key={s.id}
                      className="dc-twinkle absolute rounded-full bg-[#FFF7E8]"
                      style={{ top: `${s.top}%`, left: `${s.left}%`, width: `${s.size}px`, height: `${s.size}px`, animationDelay: `${s.delay}s` }}
                    />
                  ))}
                  <span className="dc-firework absolute top-14 start-8 w-16 h-16 rounded-full border-2 border-dashed border-[#FFC928]/80" />
                  <span className="dc-firework absolute top-16 end-10 w-20 h-20 rounded-full border-2 border-dashed border-[#E8B75B]/80" style={{ animationDelay: "1.1s" }} />
                </div>
              )}

              {/* Upper Midnight Sky Closing Copy */}
              <div className="absolute top-8 inset-x-6 text-center z-10">
                <p className="text-lg sm:text-xl font-black text-[#FFF7E8] leading-snug drop-shadow">
                  {data.closingMessage}
                </p>
                <p className="mt-2 text-sm font-extrabold text-[#FFC928]">
                  {isAr ? `مع حبي · ${data.childName}` : `With love · ${data.childName}`}
                </p>
              </div>

              {/* Bottom Action Bar */}
              <div className="absolute bottom-5 inset-x-4 text-center z-10">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#25D366] text-[#0b2a14] text-xs font-black flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {isAr ? "واتساب" : "WhatsApp"}
                  </a>
                  <button type="button" onClick={handleShare} className="px-3.5 py-2 rounded-full bg-[#D92332] border border-[#FFC928] text-xs font-bold flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "مشاركة" : "Share"}
                  </button>
                  <button type="button" onClick={() => handleCopyText(window.location.href, "link")} className="px-3.5 py-2 rounded-full bg-[#102452] border border-[#E8B75B] text-xs font-bold flex items-center gap-1">
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[#FFC928]" /> : <Copy className="w-3.5 h-3.5 text-[#FFC928]" />}
                    {copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy"}
                  </button>
                  <button type="button" onClick={handleReplayVideo} className="px-3.5 py-2 rounded-full bg-[#071632]/85 border border-[#E8B75B] text-xs font-bold flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "إعادة" : "Replay"}
                  </button>
                  <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="px-3.5 py-2 rounded-full bg-[#071632]/85 border border-[#E8B75B] text-xs font-bold flex items-center gap-1">
                    <ArrowUpToLine className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "البداية" : "Top"}
                  </button>
                </div>
                <p className="mt-3 text-[10px] tracking-[0.26em] uppercase text-[#FFC928]/85">
                  INVAILIX · DREAM CARNIVAL
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* FULL COMMERCIAL CUSTOMIZER DRAWER                                 */}
      {/* ================================================================= */}
      {mounted &&
        drawerOpen &&
        createPortal(
          <div
            dir={dir}
            data-testid="dc-customize-drawer"
            className="fixed inset-0 z-[100] flex justify-end bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          >
            <div
              className="w-full max-w-md bg-[#071632] text-[#FFF7E8] h-full overflow-y-auto border-s-2 border-[#FFC928] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E8B75B]/40 pb-3 mb-4">
                <div>
                  <h3 className="text-base font-black text-[#FFC928]">
                    {isAr ? "تخصيص كرنفال الأحلام" : "Customize Dream Carnival"}
                  </h3>
                  <p className="text-[11px] text-[#FFF7E8]/70">
                    {isAr ? "تخصيص مستقل وآمن لكل عميل" : "Isolated per customer"}
                  </p>
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-full bg-[#D92332]">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {notice && (
                <div className="mb-3 rounded-xl bg-[#102452] border border-[#FFC928] px-3 py-2 text-xs font-bold">
                  {notice}
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5 mb-4 text-[11px]">
                {(["details", "program", "media"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDrawerTab(tab)}
                    className={`py-2 rounded-full font-extrabold border ${
                      drawerTab === tab
                        ? "bg-[#D92332] border-[#FFC928] text-[#FFF7E8]"
                        : "bg-[#102452] border-[#E8B75B]/35 text-[#FFF7E8]/80"
                    }`}
                  >
                    {tab === "details" ? (isAr ? "البيانات" : "Details") : tab === "program" ? (isAr ? "البرنامج والأقسام" : "Program") : isAr ? "الوسائط" : "Media"}
                  </button>
                ))}
              </div>

              {drawerTab === "details" && (
                <div className="space-y-3 text-xs pb-8">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "اسم الطفل" : "Child Name"}</label>
                      <input type="text" value={data.childName} onChange={(e) => updateData({ childName: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "العمر" : "Age"}</label>
                      <input type="text" value={data.ageText} onChange={(e) => updateData({ ageText: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "الجنس" : "Gender"}</label>
                      <select value={data.gender} onChange={(e) => updateData({ gender: e.target.value as ChildGender })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]">
                        <option value="girl">{isAr ? "بنوتة" : "Girl"}</option>
                        <option value="boy">{isAr ? "ولد" : "Boy"}</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => updateData({ sections: { ...data.sections, showAge: !data.sections.showAge } })}
                        className="w-full py-2 px-3 rounded-xl bg-[#102452] border border-[#FFC928]/70 font-bold flex items-center justify-between"
                      >
                        <span>{isAr ? "إظهار العمر" : "Show Age"}</span>
                        {data.sections.showAge ? <Eye className="w-3.5 h-3.5 text-[#FFC928]" /> : <EyeOff className="w-3.5 h-3.5 text-gray-400" />}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "اسم العائلة" : "Family Name"}</label>
                      <input type="text" value={data.familyName} onChange={(e) => updateData({ familyName: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "اسم المدعو" : "Guest Name"}</label>
                      <input type="text" value={data.guestName} onChange={(e) => updateData({ guestName: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "عنوان الدعوة" : "Invitation Title"}</label>
                    <input type="text" value={data.invitationTitle} onChange={(e) => updateData({ invitationTitle: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "النص الترحيبي" : "Welcome Line"}</label>
                    <input type="text" value={data.welcomeLine} onChange={(e) => updateData({ welcomeLine: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "التاريخ" : "Date"}</label>
                      <input type="date" value={data.date} onChange={(e) => updateData({ date: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "الوقت" : "Time"}</label>
                      <input type="time" value={data.time} onChange={(e) => updateData({ time: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
                    <select value={data.timezone} onChange={(e) => updateData({ timezone: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]">
                      {COMMON_TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "المكان" : "Venue"}</label>
                    <input type="text" value={data.venue} onChange={(e) => updateData({ venue: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "العنوان" : "Address"}</label>
                    <input type="text" value={data.address} onChange={(e) => updateData({ address: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "رابط الخرائط" : "Map URL"}</label>
                    <input type="url" value={data.mapUrl} onChange={(e) => updateData({ mapUrl: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "تفاصيل الرحلة (المحطة 4)" : "Extra Details"}</label>
                    <input type="text" value={data.extraDetail} onChange={(e) => updateData({ extraDetail: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "الرسالة الختامية" : "Closing Message"}</label>
                    <textarea rows={2} value={data.closingMessage} onChange={(e) => updateData({ closingMessage: e.target.value })} className="w-full rounded-xl bg-[#102452] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                </div>
              )}

              {drawerTab === "program" && (
                <div className="space-y-4 text-xs pb-8">
                  <div className="p-3 rounded-2xl bg-[#102452] border border-[#E8B75B]/50 space-y-2">
                    <p className="font-bold text-[#FFC928]">
                      {editingProgId ? (isAr ? "تعديل فعالية" : "Edit Activity") : isAr ? "إضافة فعالية للبرنامج" : "Add Activity"}
                    </p>
                    <div className="flex gap-2">
                      <input type="text" value={newProgTitle} onChange={(e) => setNewProgTitle(e.target.value)} placeholder={isAr ? "اسم الفعالية..." : "Title..."} className="flex-1 rounded-lg bg-[#071632] border border-[#E8B75B]/50 px-2.5 py-1.5 text-[#FFF7E8]" />
                      <input type="time" value={newProgTime} onChange={(e) => setNewProgTime(e.target.value)} className="rounded-lg bg-[#071632] border border-[#E8B75B]/50 px-2 py-1.5 text-[#FFF7E8]" />
                    </div>
                    <button type="button" onClick={handleSaveProgramItem} className="w-full py-2 rounded-full bg-[#D92332] border border-[#FFC928] font-bold flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      {editingProgId ? (isAr ? "حفظ التعديل" : "Save") : isAr ? "إضافة" : "Add"}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {data.program.map((ev, i) => (
                      <div key={ev.id} className="flex items-center justify-between gap-2 bg-[#102452] px-3 py-2 rounded-xl border border-[#E8B75B]/35">
                        <span className="truncate font-semibold flex-1">{ev.title}</span>
                        <span className="text-[#FFC928] font-mono shrink-0">{ev.time}</span>
                        <button type="button" onClick={() => handleMoveProgram(i, -1)} className="text-[#E8B75B]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => handleMoveProgram(i, 1)} className="text-[#E8B75B]"><ArrowDown className="w-3 h-3" /></button>
                        <button type="button" onClick={() => { setEditingProgId(ev.id); setNewProgTitle(ev.title); setNewProgTime(ev.time); }} className="text-[#FFC928]"><Pencil className="w-3 h-3" /></button>
                        <button type="button" onClick={() => updateData({ program: data.program.filter((x) => x.id !== ev.id) })} className="text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-2xl bg-[#102452] border border-[#E8B75B]/50 space-y-2">
                    <p className="font-bold text-[#FFC928]">{isAr ? "إظهار / إخفاء الأقسام" : "Section Visibility"}</p>
                    {(
                      [
                        ["showTrain", isAr ? "قطار التفاصيل" : "Express Train"],
                        ["showCountdown", isAr ? "العدّ التنازلي" : "Countdown"],
                        ["showProgram", isAr ? "أكشاك البرنامج" : "Program"],
                        ["showGallery", isAr ? "معرض الدوّارة" : "Carousel"],
                        ["showMap", isAr ? "الخريطة" : "Map"],
                        ["showRsvp", isAr ? "تأكيد الحضور" : "RSVP"],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateData({ sections: { ...data.sections, [key]: !data.sections[key] } })}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#071632] border border-[#E8B75B]/25"
                      >
                        <span>{label}</span>
                        {data.sections[key] ? <Eye className="w-4 h-4 text-[#FFC928]" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateData({ enableEffects: !data.enableEffects })}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#A91425] border border-[#FFC928] font-bold"
                    >
                      <span>{isAr ? "المؤثرات والحركة" : "Effects"}</span>
                      <span>{data.enableEffects ? (isAr ? "مفعّلة" : "ON") : isAr ? "موقفة" : "OFF"}</span>
                    </button>
                  </div>
                </div>
              )}

              {drawerTab === "media" && (
                <div className="space-y-3.5 text-xs pb-8">
                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#D92332] border border-[#FFC928] font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>{isAr ? "رفع صورة الطفل الرئيسية" : "Upload Child Portrait"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleChildPhotoUpload(e.target.files?.[0])} />
                  </label>

                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#102452] border border-[#FFC928] font-bold cursor-pointer">
                    <Film className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>{isAr ? "استبدال فيديو الافتتاح (معاينة محلية)" : "Replace Opening Video"}</span>
                    <input type="file" accept="video/*" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0])} />
                  </label>

                  <div className="p-3 rounded-2xl bg-[#102452] border border-[#E8B75B]/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-[#FFC928]">{isAr ? "صور الكاروسيل" : "Carousel Photos"}</p>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D92332] border border-[#FFC928] text-[10px] font-bold cursor-pointer">
                        <Plus className="w-3 h-3" />
                        {isAr ? "إضافة" : "Add"}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddGallery(e.target.files?.[0])} />
                      </label>
                    </div>
                    {data.galleryPhotos.map((g, i) => (
                      <div key={g.id} className="flex items-center justify-between gap-1.5 bg-[#071632] p-2 rounded-xl">
                        <img src={g.src} alt={g.caption} className="w-8 h-8 rounded object-cover shrink-0" />
                        <span className="truncate flex-1">{g.caption}</span>
                        <button type="button" title={isAr ? "صورة رئيسية" : "Primary"} onClick={() => handleSetPrimaryPhoto(g.id)} className={g.isPrimary ? "text-[#FFC928]" : "text-gray-400"}><Star className="w-3 h-3" /></button>
                        <button type="button" title={isAr ? "قص" : "Crop"} onClick={() => updateData({ galleryPhotos: data.galleryPhotos.map((x) => x.id === g.id ? { ...x, crop: x.crop === "center" ? "top" : x.crop === "top" ? "bottom" : "center" } : x) })} className="text-[#E8B75B]"><Crop className="w-3 h-3" /></button>
                        <button type="button" onClick={() => handleMoveGallery(i, -1)} className="text-[#FFC928]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => handleMoveGallery(i, 1)} className="text-[#FFC928]"><ArrowDown className="w-3 h-3" /></button>
                        <button type="button" onClick={() => updateData({ galleryPhotos: data.galleryPhotos.filter((x) => x.id !== g.id) })} className="text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-2xl bg-[#102452] border border-[#E8B75B]/50 space-y-2">
                    <p className="font-bold text-[#FFC928]">{isAr ? "استبدال الصور الافتراضية" : "Replace Default Scenes"}</p>
                    {SCENE_LABELS.map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E8B75B]/15">
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={getScene(s.key)} alt={s.ar} className="w-8 h-8 rounded object-cover shrink-0" />
                          <span className="truncate">{isAr ? s.ar : s.en}</span>
                        </div>
                        <label className="p-1.5 rounded-lg bg-[#D92332] border border-[#FFC928]/60 cursor-pointer shrink-0">
                          <Upload className="w-3 h-3" />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSceneUpload(s.key, e.target.files?.[0])} />
                        </label>
                      </div>
                    ))}
                  </div>

                  <button type="button" onClick={handleRestoreDefaults} className="w-full py-2.5 rounded-full bg-[#102452] border border-[#FFC928] font-bold flex items-center justify-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "استعادة الوسائط الأصلية" : "Restore Defaults"}
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Lightbox */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxPhoto(null)}>
            <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setLightboxPhoto(null)} className="absolute -top-10 end-0 p-2 rounded-full bg-[#D92332] border border-[#FFC928]">
                <X className="w-4 h-4" />
              </button>
              <img src={lightboxPhoto.src} alt={lightboxPhoto.caption} className="w-full max-h-[80vh] object-contain rounded-2xl border-2 border-[#FFC928]" />
              <p className="mt-3 text-center text-sm font-bold text-[#FFF7E8]">{lightboxPhoto.caption}</p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
