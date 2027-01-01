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
}

interface DcSectionToggles {
  showTrain: boolean;
  showCountdown: boolean;
  showProgram: boolean;
  showGallery: boolean;
  showMap: boolean;
  showRsvp: boolean;
}

interface DcPersonalization {
  childName: string;
  ageText: string;
  gender: ChildGender;
  invitationTitle: string;
  welcomeLine: string;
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

const DC_BASE_KEY = "invailix:dream-carnival-birthday:v1";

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
  { key: "entrance", ar: "بوابة الدخول الرئيسية", en: "Entrance Gate" },
  { key: "ticket", ar: "التذكرة الذهبية", en: "Golden Ticket" },
  { key: "stage", ar: "المسرح الرئيسي", en: "Main Stage" },
  { key: "cake", ar: "الكيكة والعد التنازلي", en: "Cake & Countdown" },
  { key: "food", ar: "أكشاك الحفلة والضيافة", en: "Food & Program Stalls" },
  { key: "carousel", ar: "لعبة الخيول الدوارة", en: "Carousel Backdrop" },
  { key: "finale", ar: "المشهد الختامي والألعاب النارية", en: "Fireworks Finale" },
];

// Deterministic decorative particles (zero Math.random for SSR hydration parity)
const CONFETTI_PIECES = [
  { id: 1, left: 6, color: "#FFC928", delay: 0.1, dur: 4.8 },
  { id: 2, left: 16, color: "#D92332", delay: 0.6, dur: 5.2 },
  { id: 3, left: 28, color: "#2459C4", delay: 0.3, dur: 4.5 },
  { id: 4, left: 40, color: "#E8B75B", delay: 1.0, dur: 5.4 },
  { id: 5, left: 53, color: "#FFF7E8", delay: 0.4, dur: 4.9 },
  { id: 6, left: 66, color: "#FFC928", delay: 0.8, dur: 5.1 },
  { id: 7, left: 79, color: "#D92332", delay: 0.2, dur: 4.6 },
  { id: 8, left: 91, color: "#2459C4", delay: 0.7, dur: 5.3 },
];

const BULB_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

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

function CarnivalFlipDigit({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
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
      <div className="relative min-w-[3.75rem] sm:min-w-[4.5rem] h-16 sm:h-[4.5rem] px-2 rounded-xl bg-[#D92332] border-2 border-[#FFC928] shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_2px_0_rgba(255,247,232,0.35)] flex items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-[1.5px] bg-[#7A101A]/70 z-10"
        />
        <span
          key={tick}
          className="dc-flip text-2xl sm:text-3xl font-black text-[#FFF7E8] tabular-nums relative z-20"
        >
          {value}
        </span>
      </div>
      <span className="text-[11px] font-bold text-[#FFC928] drop-shadow">{label}</span>
    </div>
  );
}

function CircusSvgTrain({
  carriages,
  scrollRatio,
  enableEffects,
}: {
  carriages: Array<{ label: string; value: string; accent: string }>;
  scrollRatio: number;
  enableEffects: boolean;
}) {
  const shiftPct = enableEffects ? Math.min(Math.max(scrollRatio * 14 - 4, -4), 10) : 0;

  return (
    <div className="w-full overflow-x-auto pb-2">
      {/* Moving SVG locomotive banner */}
      <div
        className="transition-transform duration-300 ease-out mb-3"
        style={{ transform: `translateX(${shiftPct}%)` }}
      >
        <svg
          viewBox="0 0 380 86"
          className="w-full max-w-[360px] mx-auto h-20"
          role="img"
          aria-label="Dream Carnival Train"
        >
          {/* Golden rail track */}
          <line x1="6" y1="76" x2="374" y2="76" stroke="#E8B75B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="6" y1="81" x2="374" y2="81" stroke="#4D351E" strokeWidth="2.5" strokeDasharray="8 6" />
          {/* Steam puffs */}
          <circle cx="305" cy="18" r="8" fill="#FFF7E8" opacity="0.55" className={enableEffects ? "dc-steam" : ""} />
          <circle cx="288" cy="13" r="10" fill="#FFF7E8" opacity="0.4" className={enableEffects ? "dc-steam" : ""} />
          {/* Locomotive body */}
          <rect x="260" y="34" width="66" height="32" rx="6" fill="#D92332" stroke="#E8B75B" strokeWidth="2" />
          <rect x="246" y="20" width="28" height="46" rx="4" fill="#2459C4" stroke="#E8B75B" strokeWidth="2" />
          <rect x="250" y="26" width="18" height="14" rx="2" fill="#FFF7E8" />
          <rect x="302" y="18" width="11" height="18" rx="2" fill="#2459C4" stroke="#FFC928" strokeWidth="1.5" />
          <polygon points="326,48 344,66 326,66" fill="#FFC928" />
          <circle cx="328" cy="42" r="4" fill="#FFC928" />
          {/* Locomotive wheels */}
          {[262, 286, 314].map((cx) => (
            <g key={cx} className={enableEffects ? "dc-wheel" : ""} style={{ transformOrigin: `${cx}px 68px` }}>
              <circle cx={cx} cy="68" r="8" fill="#1A1215" stroke="#E8B75B" strokeWidth="2.5" />
              <line x1={cx - 5} y1="68" x2={cx + 5} y2="68" stroke="#FFC928" strokeWidth="1.5" />
            </g>
          ))}
          {/* Coupler */}
          <line x1="226" y1="58" x2="246" y2="58" stroke="#E8B75B" strokeWidth="3" />
          {/* Miniature trailing carriages */}
          {[
            { x: 158, fill: "#2459C4" },
            { x: 92, fill: "#D92332" },
            { x: 26, fill: "#2459C4" },
          ].map((c, idx) => (
            <g key={c.x}>
              <rect x={c.x} y="36" width="60" height="28" rx="5" fill={c.fill} stroke="#FFC928" strokeWidth="2" />
              <rect x={c.x + 8} y="42" width="18" height="12" rx="2" fill="#FFF7E8" opacity="0.9" />
              <rect x={c.x + 34} y="42" width="18" height="12" rx="2" fill="#FFF7E8" opacity="0.9" />
              <rect x={c.x - 3} y="31" width="66" height="6" rx="2" fill="#FFC928" />
              <circle cx={c.x + 14} cy="68" r="7" fill="#1A1215" stroke="#E8B75B" strokeWidth="2" />
              <circle cx={c.x + 46} cy="68" r="7" fill="#1A1215" stroke="#E8B75B" strokeWidth="2" />
              {idx < 2 && <line x1={c.x - 6} y1="58" x2={c.x} y2="58" stroke="#E8B75B" strokeWidth="3" />}
            </g>
          ))}
        </svg>
      </div>

      {/* 4 Accessible Detail Carriages */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {carriages.map((car, idx) => (
          <div
            key={car.label}
            className="relative rounded-2xl bg-[#FFF7E8] text-[#1A1215] border-2 border-[#E8B75B] p-4 shadow-lg"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-2 rounded-t-[14px]"
              style={{ backgroundColor: car.accent }}
            />
            <div className="flex items-start justify-between gap-2 pt-1.5">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2459C4]">
                  {`0${idx + 1}`} · {car.label}
                </p>
                <p className="text-sm font-bold text-[#1A1215] mt-1 break-words leading-snug">
                  {car.value}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-full border-2 border-[#E8B75B] flex items-center justify-center text-[10px] font-black text-[#FFF7E8] shrink-0"
                style={{ backgroundColor: car.accent }}
              >
                {idx + 1}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DreamCarnivalBirthdayShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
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
      ageText: (isAr ? ageLabelAr : ageLabelEn) || (isAr ? "أُتمّ عامي الخامس" : "Turning 5"),
      gender: "girl",
      invitationTitle:
        (isAr ? headlineAr || titleAr : headlineEn || titleEn) ||
        (isAr ? "أهلاً بكم في كرنفال" : "Welcome to the Dream Carnival of"),
      welcomeLine:
        (isAr ? poemAr : poemEn) ||
        (isAr ? "وأنتظركم لنحتفل معاً" : "Join us to celebrate together!"),
      closingMessage:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr
          ? "وجودكم أجمل هدية · بانتظاركم في عالمنا المليء بالفرح"
          : "Your presence is the finest gift — see you in our world of joy!"),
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
          ? "إطلالة احتفالية مرحة بألوان الكرنفال"
          : "Festive attire inspired by carnival colors"),
      allowCompanions: true,
      maxGuests: 5,
      enableEffects: true,
      childPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      program: [
        { id: "p1", title: isAr ? "استقبال الضيوف" : "Guest Welcome", time: "18:00" },
        { id: "p2", title: isAr ? "الألعاب والمسابقات" : "Carnival Games", time: "18:45" },
        { id: "p3", title: isAr ? "تقطيع الكيكة" : "Cake Cutting", time: "19:30" },
        { id: "p4", title: isAr ? "توزيع الهدايا" : "Gift Distribution", time: "20:00" },
        { id: "p5", title: isAr ? "الضيافة والأكشاك" : "Treats & Stalls", time: "20:15" },
      ],
      galleryPhotos: [],
      sections: {
        showTrain: true,
        showCountdown: true,
        showProgram: true,
        showGallery: true,
        showMap: true,
        showRsvp: true,
      },
    };
  }, [
    isAr,
    birthdayNameProp,
    ageLabelAr,
    ageLabelEn,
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
  const [stage, setStage] = useState<"entrance" | "zooming" | "video" | "main">("entrance");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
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

  // Track scroll progress for train & top bar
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

  // Gentle auto-rotate for personal photo carousel
  useEffect(() => {
    if (carouselPaused || data.galleryPhotos.length <= 1 || !data.enableEffects) return;
    const timer = setInterval(() => {
      setCarouselIdx((i) => (i + 1) % data.galleryPhotos.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [carouselPaused, data.galleryPhotos.length, data.enableEffects]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || DC_ASSETS.defaultVideo;
  const getScene = (k: SceneAssetKey) => data.sceneOverrides[k] || DC_ASSETS[k];

  const handleOpenTicket = () => {
    if (stage !== "entrance") return;
    setVideoFailed(false);
    setStage("zooming");
    setTimeout(() => {
      setStage("video");
      setIsPlaying(true);
      requestAnimationFrame(() => {
        videoRef.current?.play().catch(() => setIsPlaying(false));
      });
    }, 520);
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
          ? "تعذر حفظ تأكيد الحضور الآن، يرجى المحاولة مرة أخرى."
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
          title: `${data.invitationTitle} ${data.childName}`,
          text: `${data.welcomeLine}`,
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
      `${data.invitationTitle} ${data.childName}\n${formattedDate} · ${data.venue}`
    );
    return `https://wa.me/?text=${msg}`;
  }, [data.invitationTitle, data.childName, formattedDate, data.venue]);

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  };

  const handleSceneUpload = async (key: SceneAssetKey, file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ sceneOverrides: { ...data.sceneOverrides, [key]: url } });
      showTempNotice(isAr ? "تم تحديث صورة المشهد." : "Scene image updated.");
    } catch {
      showTempNotice(isAr ? "حجم الملف أكبر من 4MB أو تعذرت القراءة." : "Upload failed (4MB max).");
    }
  };

  const handleChildPhotoUpload = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ childPhoto: url });
      showTempNotice(isAr ? "تم تحديث صورة الطفل على المسرح." : "Main photo updated.");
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
            caption: isAr ? `لحظة من كرنفال ${data.childName}` : `${data.childName}'s Moment`,
          },
        ],
      });
      showTempNotice(isAr ? "أضيفت الصورة إلى معرض الدوّامة." : "Added to carousel gallery.");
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
        ? "تمت معاينة الفيديو البديل محلياً دون المساس بالفيديو الأصلي."
        : "Custom video preview set locally."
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
    showTempNotice(isAr ? "تمت استعادة وسائط الكرنفال الأصلية." : "Original media restored.");
  };

  const handleAddProgram = () => {
    if (!newProgTitle.trim()) return;
    updateData({
      program: [
        ...data.program,
        { id: `p-${Date.now()}`, title: newProgTitle.trim(), time: newProgTime },
      ],
    });
    setNewProgTitle("");
  };

  const childPronounWelcome = isAr
    ? data.gender === "girl"
      ? `أهلاً بكم في كرنفال أميرتنا`
      : `أهلاً بكم في كرنفال أميرنا`
    : data.invitationTitle;

  const containerWidth = viewportMode === "tablet" ? "max-w-[780px] mx-auto" : "max-w-[560px] mx-auto";
  const arFont = "var(--font-tajawal), var(--font-alexandria), sans-serif";
  const enFont = "var(--font-playfair), var(--font-cormorant), serif";

  return (
    <div
      dir={dir}
      className="relative w-full min-h-[680px] bg-[#1A1215] text-[#FFF7E8] overflow-x-hidden"
      style={{ fontFamily: isAr ? arFont : enFont }}
    >
      <style>{`
        @keyframes dc-bulb-chase {
          0%, 100% { opacity: 0.45; transform: scale(0.92); }
          50% { opacity: 1; transform: scale(1.18); box-shadow: 0 0 12px #FFC928; }
        }
        @keyframes dc-float-ticket {
          0%, 100% { transform: perspective(900px) rotateY(-4deg) translateY(0px); }
          50% { transform: perspective(900px) rotateY(4deg) translateY(-10px); }
        }
        @keyframes dc-ticket-zoom {
          0% { transform: scale(1) translateZ(0); opacity: 1; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes dc-confetti-drop {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 0.9; }
          100% { transform: translateY(105vh) rotate(520deg); opacity: 0; }
        }
        @keyframes dc-flip {
          0% { transform: rotateX(-78deg); opacity: 0.3; }
          100% { transform: rotateX(0deg); opacity: 1; }
        }
        @keyframes dc-stamp {
          0% { transform: scale(2.1) rotate(-16deg); opacity: 0; }
          70% { transform: scale(0.94) rotate(-6deg); opacity: 1; }
          100% { transform: scale(1) rotate(-8deg); opacity: 1; }
        }
        @keyframes dc-steam-puff {
          0%, 100% { opacity: 0.3; transform: translateY(0) scale(0.9); }
          50% { opacity: 0.7; transform: translateY(-8px) scale(1.2); }
        }
        @keyframes dc-wheel-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes dc-firework {
          0% { transform: scale(0.2); opacity: 0; }
          45% { opacity: 0.95; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .dc-bulb { animation: dc-bulb-chase 1.8s ease-in-out infinite; }
        .dc-float-ticket { animation: dc-float-ticket 4.8s ease-in-out infinite; }
        .dc-zoom-ticket { animation: dc-ticket-zoom 0.55s ease-in forwards; }
        .dc-confetti { animation: dc-confetti-drop linear infinite; }
        .dc-flip { animation: dc-flip 0.42s ease-out both; display: inline-block; }
        .dc-stamp { animation: dc-stamp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .dc-steam { animation: dc-steam-puff 2.2s ease-in-out infinite; }
        .dc-wheel { animation: dc-wheel-spin 4s linear infinite; }
        .dc-firework { animation: dc-firework 2.8s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .dc-bulb, .dc-float-ticket, .dc-zoom-ticket, .dc-confetti, .dc-flip, .dc-stamp, .dc-steam, .dc-wheel, .dc-firework {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* FULLSCREEN CINEMATIC CARNIVAL ENTRANCE + 3D GOLDEN TICKET         */}
      {/* ================================================================= */}
      {(stage === "entrance" || stage === "zooming") && (
        <section
          data-testid="dc-entrance-screen"
          className="relative min-h-[100svh] flex flex-col items-center justify-between p-5 sm:p-8 overflow-hidden bg-[#1A1215]"
        >
          <img
            src={getScene("entrance")}
            alt={isAr ? "بوابة كرنفال الأحلام" : "Dream Carnival Entrance"}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1A1215]/90 via-[#1A1215]/30 to-[#2459C4]/35"
          />

          {/* Sequential Golden Marquee Chase Lights */}
          {data.enableEffects && (
            <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 flex justify-between px-4 py-2 z-20">
              {BULB_INDICES.map((b) => (
                <span
                  key={b}
                  className="dc-bulb w-2.5 h-2.5 rounded-full bg-[#FFC928]"
                  style={{ animationDelay: `${b * 0.14}s` }}
                />
              ))}
            </div>
          )}

          {/* Subtle Confetti */}
          {data.enableEffects && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10 motion-reduce:hidden">
              {CONFETTI_PIECES.map((c) => (
                <span
                  key={c.id}
                  className="dc-confetti absolute -top-3 w-2 h-3 rounded-sm"
                  style={{
                    left: `${c.left}%`,
                    backgroundColor: c.color,
                    animationDuration: `${c.dur}s`,
                    animationDelay: `${c.delay}s`,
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
                className="px-3 py-1.5 rounded-full bg-[#1A1215]/80 border border-[#E8B75B] text-[#FFF7E8] text-xs font-bold flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#FFC928]" />
                {isAr ? "EN" : "AR"}
              </button>
            ) : <span />}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="dc-open-customize-btn"
              className="px-3.5 py-1.5 rounded-full bg-[#D92332] border border-[#FFC928] text-[#FFF7E8] text-xs font-bold flex items-center gap-1.5 shadow-lg"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FFC928]" />
              {isAr ? "تخصيص" : "Customize"}
            </button>
          </div>

          {/* Center 3D Floating Golden Ticket Button */}
          <div className="relative z-20 flex flex-col items-center my-auto py-8 w-full max-w-[380px]">
            <button
              type="button"
              onClick={handleOpenTicket}
              disabled={stage === "zooming"}
              data-testid="dc-golden-ticket-btn"
              className={`relative w-full rounded-2xl overflow-hidden border-2 border-[#FFC928] shadow-[0_24px_55px_rgba(0,0,0,0.65)] cursor-pointer transition-transform hover:scale-[1.03] ${
                stage === "zooming"
                  ? "dc-zoom-ticket"
                  : data.enableEffects
                  ? "dc-float-ticket"
                  : ""
              }`}
            >
              <img
                src={getScene("ticket")}
                alt={isAr ? "تذكرة الكرنفال الذهبية" : "Golden Carnival Ticket"}
                className="w-full h-56 sm:h-64 object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1A1215]/75 via-[#1A1215]/25 to-transparent"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="px-3 py-1 rounded-full bg-[#D92332]/90 border border-[#FFC928] text-[10px] font-extrabold tracking-widest uppercase text-[#FFF7E8] mb-2">
                  {isAr ? "تذكرة الدخول الذهبية" : "VIP GOLDEN TICKET"}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-[#FFF7E8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] leading-snug">
                  {isAr ? "أنت مدعو إلى عالم المرح" : "You Are Invited to a World of Joy"}
                </h1>
                <p className="mt-2 px-4 py-1.5 rounded-full bg-[#FFC928] text-[#1A1215] text-xs font-black shadow-lg flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5" />
                  <span>{isAr ? "اضغط لفتح دعوتك" : "Tap to Open Your Invitation"}</span>
                </p>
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
      {/* CINEMATIC VIDEO STAGE                                             */}
      {/* ================================================================= */}
      {stage === "video" && (
        <section
          data-testid="dc-video-stage"
          className="relative min-h-[100svh] bg-[#1A1215] flex flex-col items-center justify-center overflow-hidden"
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
              <div className="relative z-10 max-w-sm rounded-3xl bg-[#1A1215]/90 border-2 border-[#FFC928] p-6">
                <p className="text-sm font-bold mb-3">
                  {isAr ? "تعذر تحميل الفيديو حالياً — يمكنك الدخول للمسرح مباشرة." : "Video unavailable — enter the stage directly."}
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

          <div className="absolute bottom-6 inset-x-4 z-20 max-w-lg mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#1A1215]/85 border border-[#FFC928]/70 px-4 py-2 backdrop-blur-md">
            <button type="button" onClick={handleTogglePlay} data-testid="dc-video-play-toggle" className="px-3 py-1.5 rounded-full bg-[#2459C4] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#FFC928]" /> : <Play className="w-3.5 h-3.5 text-[#FFC928]" />}
              {isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
            </button>
            <button type="button" onClick={handleToggleMute} data-testid="dc-video-mute-toggle" className="px-3 py-1.5 rounded-full bg-[#2459C4] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#FFC928]" /> : <Volume2 className="w-3.5 h-3.5 text-[#FFC928]" />}
              {isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
            </button>
            <button type="button" onClick={handleReplayVideo} data-testid="dc-video-replay" className="px-3 py-1.5 rounded-full bg-[#2459C4] text-[#FFF7E8] text-xs font-bold flex items-center gap-1">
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
      {/* MAIN CARNIVAL INVITATION CANVAS                                   */}
      {/* ================================================================= */}
      {stage === "main" && (
        <div ref={mainRef} data-testid="dc-main-canvas" className="relative pb-12">
          {/* Sticky Carnival Top Header */}
          <header className="sticky top-0 z-40 bg-[#1A1215]/95 border-b border-[#E8B75B]/55 backdrop-blur-md">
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
                <button type="button" onClick={handleReplayVideo} aria-label={isAr ? "إعادة الفيديو" : "Replay"} className="p-1.5 rounded-full bg-[#2459C4] border border-[#FFC928]/60 text-[#FFF7E8]">
                  <Film className="w-3.5 h-3.5" />
                </button>
                {onToggleLocale && (
                  <button type="button" onClick={() => onToggleLocale(isAr ? "en" : "ar")} className="px-2 py-1 rounded-full bg-[#FFF7E8] text-[#1A1215] text-[10px] font-black">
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
            <div className="h-1 bg-[#2D1F23] w-full">
              <div
                className="h-full bg-gradient-to-r from-[#D92332] via-[#FFC928] to-[#2459C4] transition-all duration-150"
                style={{ width: `${Math.max(4, scrollRatio * 100)}%` }}
              />
            </div>
          </header>

          {/* 4. MAIN MARQUEE STAGE (03-stage.webp) */}
          <section data-testid="dc-stage-section" className={`${containerWidth} px-3 sm:px-4 pt-5 pb-8`}>
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#E8B75B] shadow-2xl bg-[#1A1215]">
              <img
                src={getScene("stage")}
                alt={isAr ? "المسرح الرئيسي" : "Main Carnival Stage"}
                className="w-full h-[520px] sm:h-[580px] object-cover"
              />
              {/* Precision Overlay Inside the Empty Illuminated Marquee Frame */}
              <div className="absolute inset-x-[23%] top-[38%] bottom-[35%] flex flex-col items-center justify-center text-center px-2">
                {data.childPhoto && (
                  <img
                    src={data.childPhoto}
                    alt={data.childName}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#D92332] shadow-lg mb-2 ring-2 ring-[#FFC928]"
                  />
                )}
                <p className="text-[11px] sm:text-xs font-extrabold text-[#2459C4] leading-tight">
                  {data.invitationTitle || childPronounWelcome}
                </p>
                <h2
                  className="font-black text-[#D92332] leading-tight my-1 break-words max-w-full"
                  style={{ fontSize: "clamp(1.35rem, 5.5vw, 2.2rem)" }}
                >
                  {data.childName}
                </h2>
                {data.ageText && (
                  <span className="inline-block px-3 py-0.5 rounded-full bg-gradient-to-r from-[#D92332] via-[#E8B75B] to-[#D92332] text-[#FFF7E8] text-[10px] sm:text-xs font-black shadow">
                    {data.ageText}
                  </span>
                )}
                <p className="text-[10px] sm:text-[11px] font-bold text-[#3D2618] mt-1.5 leading-snug max-w-[95%]">
                  {data.welcomeLine}
                </p>
              </div>
            </div>
          </section>

          {/* 5. INTERACTIVE SVG & CSS DETAILS TRAIN */}
          {data.sections.showTrain && (
            <section data-testid="dc-train-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#2459C4]/20 border-2 border-[#E8B75B]/75 p-5 shadow-2xl">
                <div className="text-center mb-4">
                  <span className="text-[10px] font-extrabold tracking-widest uppercase text-[#FFC928]">
                    {isAr ? "قطار تفاصيل المناسبة" : "CIRCUS DETAILS EXPRESS"}
                  </span>
                  <h3 className="text-xl font-black text-[#FFF7E8] mt-0.5">
                    {isAr ? "محطات حفلتنا السعيدة" : "All Aboard for the Party!"}
                  </h3>
                </div>
                <CircusSvgTrain
                  scrollRatio={scrollRatio}
                  enableEffects={data.enableEffects}
                  carriages={[
                    { label: isAr ? "التاريخ" : "DATE", value: formattedDate, accent: "#D92332" },
                    { label: isAr ? "الساعة" : "TIME", value: `${formattedTime} (${data.timezone})`, accent: "#2459C4" },
                    { label: isAr ? "مكان الاحتفال" : "VENUE", value: `${data.venue} — ${data.address}`, accent: "#E8B75B" },
                    { label: isAr ? "تفاصيل إضافية" : "DETAILS", value: data.extraDetail, accent: "#D92332" },
                  ]}
                />
              </div>
            </section>
          )}

          {/* 6. CAKE COUNTDOWN FLIP COUNTER (05-cake.webp) */}
          {data.sections.showCountdown && (
            <section data-testid="dc-countdown-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] shadow-2xl">
                <img src={getScene("cake")} alt={isAr ? "كيكة كرنفال الأحلام" : "Carnival Cake"} className="w-full h-[380px] object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#1A1215]/95 via-[#1A1215]/55 to-[#1A1215]/25" />
                <div className="absolute inset-x-4 bottom-6 text-center">
                  <p className="text-[11px] font-extrabold tracking-widest uppercase text-[#FFC928] mb-3">
                    {isAr ? "العدّ التنازلي للحظة الاحتفال" : "COUNTDOWN TO CELEBRATION"}
                  </p>
                  {countdown.done ? (
                    <div className="rounded-2xl bg-[#D92332]/90 border-2 border-[#FFC928] p-4 flex items-center justify-center gap-2">
                      <PartyPopper className="w-5 h-5 text-[#FFC928]" />
                      <span className="font-black text-base text-[#FFF7E8]">
                        {isAr ? `حان وقت الاحتفال بعيد ميلاد ${data.childName}!` : `It's ${data.childName}'s Party Time!`}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 sm:gap-3" dir="ltr">
                      <CarnivalFlipDigit value={countdown.days} label={isAr ? "الأيام" : "DAYS"} />
                      <CarnivalFlipDigit value={countdown.hours} label={isAr ? "الساعات" : "HRS"} />
                      <CarnivalFlipDigit value={countdown.minutes} label={isAr ? "الدقائق" : "MIN"} />
                      <CarnivalFlipDigit value={countdown.seconds} label={isAr ? "الثواني" : "SEC"} />
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 7. PARTY PROGRAM & FOOD STALLS (06-food.webp) */}
          {data.sections.showProgram && data.program.length > 0 && (
            <section data-testid="dc-program-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#E8B75B] bg-[#FFF7E8] text-[#1A1215] shadow-2xl">
                <div className="relative h-48 overflow-hidden">
                  <img src={getScene("food")} alt={isAr ? "أكشاك الكرنفال والضيافة" : "Carnival Food Stalls"} className="w-full h-full object-cover" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#FFF7E8] via-transparent to-transparent" />
                  <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-[#D92332] border border-[#FFC928] text-[#FFF7E8] text-[10px] font-extrabold">
                    {isAr ? "برنامج الحفلة والضيافة" : "PARTY PROGRAM"}
                  </span>
                </div>
                <div className="p-5 space-y-2.5">
                  {data.program.map((ev, i) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white border-2 border-dashed border-[#E8B75B] px-4 py-2.5 shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-6 h-6 rounded-full text-[#FFF7E8] text-xs font-black flex items-center justify-center shrink-0 ${i % 2 === 0 ? "bg-[#D92332]" : "bg-[#2459C4]"}`}>
                          {i + 1}
                        </span>
                        <span className="text-sm font-bold text-[#1A1215] truncate">{ev.title}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#D92332] bg-[#FFF7E8] px-2.5 py-0.5 rounded-full border border-[#E8B75B] shrink-0">
                        {ev.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 8. CAROUSEL PERSONAL PHOTO GALLERY (07-carousel.webp) */}
          {data.sections.showGallery && data.galleryPhotos.length > 0 && (
            <section data-testid="dc-carousel-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] shadow-2xl">
                <img src={getScene("carousel")} alt={isAr ? "معرض دوّارة الأحلام" : "Carousel Gallery"} className="w-full h-[380px] object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-[#1A1215]/55 backdrop-blur-[1px]" />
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
                    {isAr ? `معرض صور ${data.childName}` : `${data.childName}'s Carousel`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(data.galleryPhotos[carouselIdx] || null)}
                    className="relative w-52 h-52 sm:w-56 sm:h-56 rounded-full p-2 bg-gradient-to-tr from-[#D92332] via-[#FFC928] to-[#2459C4] shadow-2xl cursor-pointer"
                  >
                    <img
                      src={data.galleryPhotos[carouselIdx]?.src}
                      alt={data.galleryPhotos[carouselIdx]?.caption || ""}
                      className="w-full h-full rounded-full object-cover border-2 border-[#FFF7E8]"
                    />
                    <span className="absolute bottom-2 end-2 p-1.5 rounded-full bg-[#1A1215]/80 text-[#FFC928]">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </button>
                  <p className="mt-3 text-xs font-bold text-[#FFF7E8]">
                    {data.galleryPhotos[carouselIdx]?.caption}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCarouselIdx((i) => (i - 1 + data.galleryPhotos.length) % data.galleryPhotos.length)}
                      className="p-2 rounded-full bg-[#1A1215]/80 border border-[#FFC928] text-[#FFF7E8]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCarouselPaused((p) => !p)}
                      className="px-3 py-1.5 rounded-full bg-[#D92332] border border-[#FFC928] text-[10px] font-bold"
                    >
                      {carouselPaused ? (isAr ? "تشغيل الحركة" : "Play") : isAr ? "إيقاف الحركة" : "Pause"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCarouselIdx((i) => (i + 1) % data.galleryPhotos.length)}
                      className="p-2 rounded-full bg-[#1A1215]/80 border border-[#FFC928] text-[#FFF7E8]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 9. THEME-PARK MAP LOCATION CARD */}
          {data.sections.showMap && (
            <section data-testid="dc-map-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#FFF7E8] text-[#1A1215] border-2 border-[#E8B75B] p-5 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-11 h-11 rounded-2xl bg-[#D92332] border-2 border-[#FFC928] flex items-center justify-center shrink-0 animate-bounce motion-reduce:animate-none">
                    <MapPin className="w-5 h-5 text-[#FFC928]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-[#2459C4] uppercase">
                      {isAr ? "خريطة مدينة الملاهي" : "CARNIVAL PARK MAP"}
                    </p>
                    <h4 className="text-base font-black text-[#1A1215] truncate">{data.venue}</h4>
                    <p className="text-xs text-[#4D351E] truncate">{data.address}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={safeMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="dc-map-link"
                    className="py-2.5 px-4 rounded-full bg-[#2459C4] hover:bg-[#1b469c] text-[#FFF7E8] text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>{isAr ? "فتح الموقع على الخرائط" : "Open in Maps"}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyText(`${data.venue} — ${data.address}`, "addr")}
                    className="py-2.5 px-4 rounded-full bg-[#D92332] hover:bg-[#b51c29] text-[#FFF7E8] text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#FFC928]" /> : <Copy className="w-3.5 h-3.5 text-[#FFC928]" />}
                    <span>{copiedAddr ? (isAr ? "تم نسخ العنوان" : "Address Copied") : isAr ? "نسخ العنوان" : "Copy Address"}</span>
                  </button>
                </div>
                <div className="mt-3 flex justify-center">
                  <AddToCalendar
                    title={`${data.invitationTitle} ${data.childName}`}
                    description={data.welcomeLine}
                    location={`${data.venue} - ${data.address}`}
                    startDateTime={calendarStartIso}
                  />
                </div>
              </div>
            </section>
          )}

          {/* 10. PERFORATED GOLDEN TICKET RSVP */}
          {data.sections.showRsvp && (
            <section data-testid="dc-rsvp-section" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] bg-[#FFF7E8] text-[#1A1215] shadow-2xl">
                <div className="bg-[#D92332] text-[#FFF7E8] px-5 py-4 border-b-2 border-dashed border-[#FFC928] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#FFC928]">
                      {isAr ? "تذكرة تأكيد الحضور" : "VIP ADMISSION RSVP"}
                    </p>
                    <h4 className="text-lg font-black mt-0.5">
                      {isAr ? "احجز مقعدك في الكرنفال" : "Reserve Your Carnival Spot"}
                    </h4>
                  </div>
                  <Ticket className="w-6 h-6 text-[#FFC928]" />
                </div>

                <div className="p-5">
                  {rsvpConfirmed ? (
                    <div
                      data-testid="dc-rsvp-confirmed"
                      className="text-center py-6 px-4 rounded-2xl border-2 border-dashed border-[#D92332]/50 bg-white"
                    >
                      <div className="dc-stamp inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D92332] border-2 border-[#FFC928] text-[#FFF7E8] text-xs font-black shadow-lg mb-3">
                        <Stamp className="w-4 h-4 text-[#FFC928]" />
                        <span>
                          {rsvpChoice === "yes"
                            ? isAr
                              ? "تم تأكيد حضورك"
                              : "ATTENDANCE CONFIRMED"
                            : isAr
                            ? "تم استلام اعتذاركم"
                            : "DECLINE RECORDED"}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#1A1215]">
                        {rsvpChoice === "yes"
                          ? isAr
                            ? `نرحب بك بكل سرور يا ${rsvpName} (${rsvpGuests}).`
                            : `We can't wait to celebrate with you, ${rsvpName} (${rsvpGuests}).`
                          : isAr
                          ? "نقدّر تواصلك ونتمنى رؤيتك في مناسبات سعيدة قادمة."
                          : "Thank you for letting us know!"}
                      </p>
                      {!onRsvpConfirm && (
                        <p className="text-[11px] text-[#4D351E] mt-2">
                          {isAr
                            ? "تنبيه: وضع المعاينة يؤكد الرد داخل الجلسة الحالية فقط؛ عند نشر الدعوة يُربط تلقائياً بلوحة إدارة الضيوف وقاعدة البيانات."
                            : "Preview mode only — live published invitations save directly to the INVAILIX Guest Dashboard."}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setRsvpConfirmed(false)}
                        className="mt-3 text-xs font-extrabold text-[#2459C4] underline"
                      >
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
                              ? "bg-[#D92332] border-[#FFC928] text-[#FFF7E8]"
                              : "bg-white border-[#E8B75B] text-[#1A1215]"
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
                              ? "bg-[#2459C4] border-[#FFC928] text-[#FFF7E8]"
                              : "bg-white border-[#E8B75B] text-[#1A1215]"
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
                        placeholder={isAr ? "اسم الضيف" : "Guest Name"}
                        className="w-full rounded-xl border-2 border-[#E8B75B] bg-white px-3.5 py-2.5 text-sm text-[#1A1215]"
                      />

                      {rsvpChoice === "yes" && data.allowCompanions && (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#D92332]" />
                          <select
                            value={rsvpGuests}
                            onChange={(e) => setRsvpGuests(Number(e.target.value))}
                            className="flex-1 rounded-xl border-2 border-[#E8B75B] bg-white px-3 py-2 text-sm text-[#1A1215]"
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
                        placeholder={isAr ? "رسالة تهنئة اختيارية..." : "Optional birthday wish..."}
                        className="w-full rounded-xl border-2 border-[#E8B75B] bg-white px-3.5 py-2 text-sm text-[#1A1215]"
                      />

                      {rsvpError && (
                        <p className="text-xs font-bold text-[#D92332]">{rsvpError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={!rsvpChoice || rsvpSubmitting}
                        data-testid="dc-rsvp-submit"
                        className="w-full py-3 rounded-full bg-[#D92332] hover:bg-[#b51c29] disabled:opacity-45 text-[#FFF7E8] border-2 border-[#FFC928] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Stamp className="w-4 h-4 text-[#FFC928]" />
                        <span>
                          {rsvpSubmitting
                            ? isAr ? "جارٍ الحفظ..." : "Saving..."
                            : isAr ? "اعتماد تذكرة الحضور" : "Confirm & Stamp Ticket"}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 11. FIREWORKS GRAND FINALE (08-finale.webp) */}
          <section data-testid="dc-finale-section" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#FFC928] shadow-2xl bg-[#1A1215]">
              <img src={getScene("finale")} alt={isAr ? "المشهد الختامي والألعاب النارية" : "Fireworks Finale"} className="w-full h-[410px] object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#1A1215]/95 via-[#1A1215]/35 to-transparent" />

              {data.enableEffects && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
                  <span className="dc-firework absolute top-12 start-10 w-16 h-16 rounded-full border-2 border-dashed border-[#FFC928]/80" />
                  <span className="dc-firework absolute top-16 end-12 w-20 h-20 rounded-full border-2 border-dashed border-[#E8B75B]/80" style={{ animationDelay: "1.1s" }} />
                </div>
              )}

              <div className="absolute bottom-6 inset-x-5 text-center z-10">
                <p className="text-base sm:text-lg font-black text-[#FFF7E8] leading-relaxed mb-5 drop-shadow">
                  {data.closingMessage}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-full bg-[#25D366] text-[#0b2a14] text-xs font-black flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {isAr ? "واتساب" : "WhatsApp"}
                  </a>
                  <button type="button" onClick={handleShare} className="px-3.5 py-2 rounded-full bg-[#D92332] border border-[#FFC928] text-xs font-bold flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "مشاركة" : "Share"}
                  </button>
                  <button type="button" onClick={() => handleCopyText(window.location.href, "link")} className="px-3.5 py-2 rounded-full bg-[#2459C4] border border-[#FFC928]/70 text-xs font-bold flex items-center gap-1">
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[#FFC928]" /> : <Copy className="w-3.5 h-3.5 text-[#FFC928]" />}
                    {copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy"}
                  </button>
                  <button type="button" onClick={handleReplayVideo} className="px-3.5 py-2 rounded-full bg-[#1A1215]/85 border border-[#E8B75B] text-xs font-bold flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "إعادة الفيديو" : "Replay"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="px-3.5 py-2 rounded-full bg-[#1A1215]/85 border border-[#E8B75B] text-xs font-bold flex items-center gap-1"
                  >
                    <ArrowUpToLine className="w-3.5 h-3.5 text-[#FFC928]" />
                    {isAr ? "البداية" : "Top"}
                  </button>
                </div>
                <p className="mt-4 text-[10px] tracking-[0.25em] uppercase text-[#FFC928]/85">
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
              className="w-full max-w-md bg-[#1A1215] text-[#FFF7E8] h-full overflow-y-auto border-s-2 border-[#FFC928] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E8B75B]/40 pb-3 mb-4">
                <div>
                  <h3 className="text-base font-black text-[#FFC928]">
                    {isAr ? "تخصيص كرنفال الأحلام" : "Customize Dream Carnival"}
                  </h3>
                  <p className="text-[11px] text-[#FFF7E8]/70">
                    {isAr ? "حفظ مستقل داخل نسخة العميل" : "Scoped safely per customer"}
                  </p>
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-full bg-[#D92332]">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {notice && (
                <div className="mb-3 rounded-xl bg-[#2459C4]/40 border border-[#FFC928] px-3 py-2 text-xs font-bold">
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
                        : "bg-[#2A1D21] border-[#E8B75B]/35 text-[#FFF7E8]/80"
                    }`}
                  >
                    {tab === "details"
                      ? isAr ? "البيانات" : "Details"
                      : tab === "program"
                      ? isAr ? "البرنامج والأقسام" : "Program"
                      : isAr ? "الصور والفيديو" : "Media"}
                  </button>
                ))}
              </div>

              {drawerTab === "details" && (
                <div className="space-y-3 text-xs pb-8">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "اسم الطفل" : "Child Name"}</label>
                      <input type="text" value={data.childName} onChange={(e) => updateData({ childName: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "العمر" : "Age"}</label>
                      <input type="text" value={data.ageText} onChange={(e) => updateData({ ageText: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "الجنس (صيغة الخطاب)" : "Gender"}</label>
                    <select value={data.gender} onChange={(e) => updateData({ gender: e.target.value as ChildGender })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]">
                      <option value="girl">{isAr ? "بنوتة (صيغة المؤنث)" : "Girl"}</option>
                      <option value="boy">{isAr ? "ولد (صيغة المذكر)" : "Boy"}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "عنوان الدعوة" : "Invitation Title"}</label>
                    <input type="text" value={data.invitationTitle} onChange={(e) => updateData({ invitationTitle: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "رسالة الترحيب" : "Welcome Line"}</label>
                    <input type="text" value={data.welcomeLine} onChange={(e) => updateData({ welcomeLine: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "التاريخ" : "Date"}</label>
                      <input type="date" value={data.date} onChange={(e) => updateData({ date: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                    <div>
                      <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "الوقت" : "Time"}</label>
                      <input type="time" value={data.time} onChange={(e) => updateData({ time: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
                    <select value={data.timezone} onChange={(e) => updateData({ timezone: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]">
                      {COMMON_TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "اسم المكان" : "Venue"}</label>
                    <input type="text" value={data.venue} onChange={(e) => updateData({ venue: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "العنوان" : "Address"}</label>
                    <input type="text" value={data.address} onChange={(e) => updateData({ address: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "رابط خرائط Google" : "Map URL"}</label>
                    <input type="url" value={data.mapUrl} onChange={(e) => updateData({ mapUrl: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "تفاصيل العربة الرابعة" : "Extra Details"}</label>
                    <input type="text" value={data.extraDetail} onChange={(e) => updateData({ extraDetail: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                  <div>
                    <label className="block font-bold text-[#FFC928] mb-1">{isAr ? "الرسالة الختامية" : "Closing Message"}</label>
                    <textarea rows={2} value={data.closingMessage} onChange={(e) => updateData({ closingMessage: e.target.value })} className="w-full rounded-xl bg-[#2A1D21] border border-[#E8B75B]/60 px-3 py-2 text-[#FFF7E8]" />
                  </div>
                </div>
              )}

              {drawerTab === "program" && (
                <div className="space-y-4 text-xs pb-8">
                  {/* Add Program Item */}
                  <div className="p-3 rounded-2xl bg-[#2A1D21] border border-[#E8B75B]/50 space-y-2">
                    <p className="font-bold text-[#FFC928]">{isAr ? "إضافة فعالية للبرنامج" : "Add Program Activity"}</p>
                    <div className="flex gap-2">
                      <input type="text" value={newProgTitle} onChange={(e) => setNewProgTitle(e.target.value)} placeholder={isAr ? "اسم الفعالية..." : "Activity title..."} className="flex-1 rounded-lg bg-[#1A1215] border border-[#E8B75B]/50 px-2.5 py-1.5 text-[#FFF7E8]" />
                      <input type="time" value={newProgTime} onChange={(e) => setNewProgTime(e.target.value)} className="rounded-lg bg-[#1A1215] border border-[#E8B75B]/50 px-2 py-1.5 text-[#FFF7E8]" />
                    </div>
                    <button type="button" onClick={handleAddProgram} className="w-full py-2 rounded-full bg-[#D92332] border border-[#FFC928] font-bold flex items-center justify-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      {isAr ? "إضافة" : "Add"}
                    </button>
                  </div>

                  {/* Existing items */}
                  <div className="space-y-2">
                    {data.program.map((ev) => (
                      <div key={ev.id} className="flex items-center justify-between gap-2 bg-[#2A1D21] px-3 py-2 rounded-xl border border-[#E8B75B]/30">
                        <span className="truncate font-semibold">{ev.title}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[#FFC928] font-mono">{ev.time}</span>
                          <button type="button" onClick={() => updateData({ program: data.program.filter((x) => x.id !== ev.id) })} className="text-red-400">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Section Visibility + Effects */}
                  <div className="p-3 rounded-2xl bg-[#2A1D21] border border-[#E8B75B]/50 space-y-2">
                    <p className="font-bold text-[#FFC928] mb-1">{isAr ? "إظهار / إخفاء الأقسام والمؤثرات" : "Visibility & Effects"}</p>
                    {(
                      [
                        ["showTrain", isAr ? "قطار التفاصيل" : "Details Train"],
                        ["showCountdown", isAr ? "العدّ التنازلي" : "Countdown"],
                        ["showProgram", isAr ? "برنامج الحفلة" : "Party Program"],
                        ["showGallery", isAr ? "معرض الدوّامة" : "Carousel Gallery"],
                        ["showMap", isAr ? "الخريطة والموقع" : "Park Map"],
                        ["showRsvp", isAr ? "تأكيد الحضور RSVP" : "RSVP Ticket"],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateData({ sections: { ...data.sections, [key]: !data.sections[key] } })}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#1A1215] border border-[#E8B75B]/25"
                      >
                        <span>{label}</span>
                        {data.sections[key] ? <Eye className="w-4 h-4 text-[#FFC928]" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateData({ enableEffects: !data.enableEffects })}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#2459C4]/40 border border-[#FFC928]/50 font-bold"
                    >
                      <span>{isAr ? "المؤثرات والحركة" : "Animations & Effects"}</span>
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

                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#2459C4] border border-[#FFC928]/70 font-bold cursor-pointer">
                    <Film className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>{isAr ? "استبدال فيديو الافتتاح (معاينة محلية)" : "Replace Opening Video"}</span>
                    <input type="file" accept="video/*" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0])} />
                  </label>

                  <div className="p-3 rounded-2xl bg-[#2A1D21] border border-[#E8B75B]/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-[#FFC928]">{isAr ? "معرض الدوّامة" : "Carousel Photos"}</p>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D92332] border border-[#FFC928] text-[10px] font-bold cursor-pointer">
                        <Plus className="w-3 h-3" />
                        {isAr ? "إضافة" : "Add"}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddGallery(e.target.files?.[0])} />
                      </label>
                    </div>
                    {data.galleryPhotos.length === 0 ? (
                      <p className="text-[11px] text-[#FFF7E8]/60">{isAr ? "لا توجد صور مضافة بعد — يختفي القسم تلقائياً حتى تضيف صورة." : "No photos yet — section stays hidden until uploaded."}</p>
                    ) : (
                      data.galleryPhotos.map((g, i) => (
                        <div key={g.id} className="flex items-center justify-between gap-2 bg-[#1A1215] p-2 rounded-xl">
                          <img src={g.src} alt={g.caption} className="w-8 h-8 rounded object-cover shrink-0" />
                          <span className="truncate flex-1">{g.caption}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button type="button" onClick={() => handleMoveGallery(i, -1)} className="p-1 text-[#FFC928]"><ArrowUp className="w-3 h-3" /></button>
                            <button type="button" onClick={() => handleMoveGallery(i, 1)} className="p-1 text-[#FFC928]"><ArrowDown className="w-3 h-3" /></button>
                            <button type="button" onClick={() => updateData({ galleryPhotos: data.galleryPhotos.filter((x) => x.id !== g.id) })} className="p-1 text-red-400"><Trash2 className="w-3 h-3" /></button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-3 rounded-2xl bg-[#2A1D21] border border-[#E8B75B]/50 space-y-2">
                    <p className="font-bold text-[#FFC928]">{isAr ? "استبدال صور المشاهد" : "Replace Scene Assets"}</p>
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

                  <button type="button" onClick={handleRestoreDefaults} className="w-full py-2.5 rounded-full bg-[#2459C4] border border-[#FFC928] font-bold flex items-center justify-center gap-1.5">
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
