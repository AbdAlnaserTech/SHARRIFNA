"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Plane,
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
  Star,
  Download,
  BookOpen,
  Send,
  Lock,
  Ticket,
  Clock,
  ChevronUp,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export type LaUsageMode = "full" | "announcement_only" | "reception_only";
export type LaBabyGender = "boy" | "girl" | "twins";
export type LaAgeDisplayMode = "detailed" | "days_only" | "months_years" | "hidden";
export type LaCropFocus = "center" | "top" | "bottom";
export type LaSceneKey =
  | "planeClouds"
  | "boardingTicket"
  | "nursery"
  | "journeyBook"
  | "airport"
  | "reception"
  | "booties"
  | "heartSky";

export interface LaProgramStation {
  id: string;
  title: string;
  time: string;
  visible: boolean;
}

export interface LaAlbumPhoto {
  id: string;
  src: string;
  caption: string;
  crop: LaCropFocus;
  isPrimary?: boolean;
}

export interface LaRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface LittleAviatorShowcaseProps {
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
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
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
  onRsvpSubmit?: (payload: LaRsvpPayload) => void | Promise<void>;
  onWishSubmit?: (payload: { sender: string; message: string; kind: "wish" | "capsule" }) => void | Promise<void>;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

interface LaPersonalization {
  usageMode: LaUsageMode;
  gender: LaBabyGender;
  babyName: string;
  familyName: string;
  parentsNames: string;
  guestName: string;
  announcementPhrase: string;
  parentsMessage: string;
  // Sensitive birth details (hidden from guests by default!)
  showBirthDetailsToGuests: boolean;
  showBabyPhotoToGuests: boolean;
  allowGuestBookExport: boolean;
  birthDate: string;
  birthTime: string;
  birthCity: string;
  birthWeight: string;
  birthLength: string;
  ageDisplayMode: LaAgeDisplayMode;
  // Reception metadata
  eventDate: string;
  timezone: string;
  venue: string;
  city: string;
  address: string;
  arrivalInstructions: string;
  mapUrl: string;
  stations: LaProgramStation[];
  // Media
  sceneOverrides: Partial<Record<LaSceneKey, string>>;
  babyPhotoUrl: string | null;
  albumPhotos: LaAlbumPhoto[];
  hideVideo: boolean;
  // Feature toggles
  enableWishes: boolean;
  enableCapsule: boolean;
  showCapsuleSenderInExport: boolean;
  reduceMotionManual: boolean;
  closingText: string;
  sections: {
    showBook: boolean;
    showAgeCounter: boolean;
    showArrivalsBoard: boolean;
    showAlbum: boolean;
    showReception: boolean;
    showRoute: boolean;
    showBoardingPass: boolean;
    showPaperPlane: boolean;
    showCapsule: boolean;
  };
}

const DEFAULT_SCENES: Record<LaSceneKey, string> = {
  planeClouds: "/images/templates/newborn-little-aviator/01-plane-clouds.webp",
  boardingTicket: "/images/templates/newborn-little-aviator/02-boarding-ticket.webp",
  nursery: "/images/templates/newborn-little-aviator/03-nursery.webp",
  journeyBook: "/images/templates/newborn-little-aviator/04-journey-book.webp",
  airport: "/images/templates/newborn-little-aviator/05-airport.webp",
  reception: "/images/templates/newborn-little-aviator/06-reception.webp",
  booties: "/images/templates/newborn-little-aviator/07-booties.webp",
  heartSky: "/images/templates/newborn-little-aviator/08-heart-sky.webp",
};

const DEFAULT_VIDEO = "/videos/themes/reel_little_aviator.mp4";

const TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/London",
];

function sanitizeUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return null;
}

/** Custom vintage biplane vector badge — zero emojis */
function VintagePlaneIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 36" className={className} fill="none" aria-hidden="true">
      <path d="M6 19 H42 L56 15 V21 L42 23 H6 Z" fill="#A8D8F0" stroke="#163F68" strokeWidth="1.6" />
      <path d="M18 10 H44" stroke="#F8EEDD" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M22 25 H40" stroke="#F8EEDD" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M26 10 V25 M36 10 V25" stroke="#936044" strokeWidth="1.2" />
      <path d="M56 8 V28" stroke="#936044" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="56" cy="18" r="2.2" fill="#F5C77C" stroke="#163F68" strokeWidth="1" />
      <circle cx="30" cy="29" r="3" fill="#285A87" />
    </svg>
  );
}

export function LittleAviatorShowcase({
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
  closingMessageAr,
  closingMessageEn,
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
  onWishSubmit,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
}: LittleAviatorShowcaseProps) {
  const [lang, setLang] = useState<"ar" | "en">(locale);
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => setLang(locale), [locale]);

  const storageKey = `invailix:newborn-prince-cradle-v2:${storageScope}`;

  const buildDefaults = useCallback((): LaPersonalization => {
    const baby =
      (isAr ? headlineAr : headlineEn) || (isPreview ? (isAr ? "محمد" : "Mohammed") : "");
    return {
      usageMode: "full",
      gender: "boy",
      babyName: baby,
      familyName: "",
      parentsNames:
        (isAr ? hostsAr : hostsEn) ||
        (isPreview ? (isAr ? "بكل الحب من بابا وماما" : "With love from Mom & Dad") : ""),
      guestName: guestNameProp || "",
      announcementPhrase:
        (isAr ? poemAr : poemEn) ||
        (isPreview
          ? isAr
            ? "الحمد لله الذي بنعمته تتم الصالحات — أقلعت رحلة حب ووصلت أجمل هدية إلى عالمنا"
            : "Our greatest journey has begun — welcome aboard as we celebrate our little aviator."
          : ""),
      parentsMessage: isPreview
        ? isAr
          ? "يا أغلى هدية في حياتنا، ندعو الله أن يحفظك وينير دربك بالخير والسعادة"
          : "Our dearest blessing, may your skies always be bright and joyful."
        : "",
      // Privacy by default: sensitive birth details & baby photo hidden from guests unless opted in!
      showBirthDetailsToGuests: isPreview,
      showBabyPhotoToGuests: isPreview && Boolean(customPhotoUrl),
      allowGuestBookExport: isPreview,
      birthDate: isPreview ? "2027-06-28" : "",
      birthTime: isPreview ? "09:15" : "",
      birthCity: isPreview ? (isAr ? "الرياض" : "Riyadh") : "",
      birthWeight: isPreview ? (isAr ? "3.2 كجم" : "3.2 kg") : "",
      birthLength: isPreview ? (isAr ? "50 سم" : "50 cm") : "",
      ageDisplayMode: "detailed",
      eventDate: eventDate || "2027-07-10T17:00:00.000Z",
      timezone: timezone || "Asia/Riyadh",
      venue:
        (isAr ? venueAr : venueEn) ||
        (isPreview ? (isAr ? "قاعة الورد للاستقبال" : "Ward Reception Lounge") : ""),
      city: (isAr ? cityAr : cityEn) || (isPreview ? (isAr ? "الرياض" : "Riyadh") : ""),
      address:
        (isAr ? addressAr : addressEn) ||
        (isPreview ? (isAr ? "طريق الملك فهد · الرياض" : "King Fahd Rd · Riyadh") : ""),
      arrivalInstructions: isAr
        ? "البوابة الرئيسية للاستقبال — تتوفر خدمة صف السيارات"
        : "Main reception gate — valet parking available",
      mapUrl: mapUrl || "",
      stations: isPreview
        ? [
            { id: "st-1", title: isAr ? "استقبال الضيوف" : "Welcome Aboard", time: "20:00", visible: true },
            { id: "st-2", title: isAr ? "الضيافة والحلويات" : "Hospitality & Sweets", time: "20:45", visible: true },
            { id: "st-3", title: isAr ? "التصوير التذكاري" : "Souvenir Portraits", time: "21:30", visible: true },
            { id: "st-4", title: isAr ? "توزيع الهدايا والختام" : "Favors & Farewell", time: "22:30", visible: true },
          ]
        : [],
      sceneOverrides: {},
      babyPhotoUrl: customPhotoUrl || null,
      // ZERO default baby photos! Parents upload their own memories.
      albumPhotos: [],
      hideVideo: false,
      enableWishes: true,
      enableCapsule: true,
      showCapsuleSenderInExport: false,
      reduceMotionManual: false,
      closingText:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr ? "بدأت أجمل رحلات حياتنا" : "The sweetest journey of our lives has begun"),
      sections: {
        showBook: true,
        showAgeCounter: true,
        showArrivalsBoard: true,
        showAlbum: true,
        showReception: true,
        showRoute: true,
        showBoardingPass: true,
        showPaperPlane: true,
        showCapsule: true,
      },
    };
  }, [
    isAr,
    isPreview,
    headlineAr,
    headlineEn,
    hostsAr,
    hostsEn,
    guestNameProp,
    poemAr,
    poemEn,
    customPhotoUrl,
    eventDate,
    timezone,
    venueAr,
    venueEn,
    cityAr,
    cityEn,
    addressAr,
    addressEn,
    mapUrl,
    closingMessageAr,
    closingMessageEn,
  ]);

  const [data, setData] = useState<LaPersonalization>(buildDefaults);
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
          const parsed = JSON.parse(raw) as Partial<LaPersonalization>;
          setData((prev) => ({
            ...prev,
            ...parsed,
            sections: { ...prev.sections, ...(parsed.sections || {}) },
            sceneOverrides: { ...prev.sceneOverrides, ...(parsed.sceneOverrides || {}) },
            albumPhotos: Array.isArray(parsed.albumPhotos) ? parsed.albumPhotos : prev.albumPhotos,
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

  const getScene = useCallback(
    (key: LaSceneKey) => data.sceneOverrides[key] || DEFAULT_SCENES[key],
    [data.sceneOverrides]
  );

  // Usage mode helpers
  const showAnnouncementParts = data.usageMode !== "reception_only";
  const showReceptionParts = data.usageMode !== "announcement_only";

  const arrivalStamp = useMemo(() => {
    if (data.gender === "girl") return isAr ? "وصلت إلى عالمنا" : "Arrived in Our World";
    if (data.gender === "twins") return isAr ? "وصلا إلى عالمنا" : "Arrived Together";
    return isAr ? "وصل إلى عالمنا" : "Arrived in Our World";
  }, [data.gender, isAr]);

  // === SCENE 01 — DRAGGABLE AIRPLANE WINDOW SHADE ===
  const [stage, setStage] = useState<"window" | "video" | "canvas">("window");
  const [shadeOpenPct, setShadeOpenPct] = useState(0); // 0 = closed, 100 = fully open
  const dragStartY = useRef<number | null>(null);
  const startPct = useRef<number>(0);

  const hasCustomVideo = Boolean(
    heroVideoUrl && heroVideoUrl !== DEFAULT_VIDEO && !heroVideoUrl.includes("reel_newborn_prince_cradle")
  );
  const canShowVideo = !data.hideVideo;
  const resolvedVideoSrc = hasCustomVideo ? heroVideoUrl : DEFAULT_VIDEO;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const openWindowAndAdvance = () => {
    setShadeOpenPct(100);
    window.setTimeout(() => {
      if (canShowVideo && resolvedVideoSrc) setStage("video");
      else setStage("canvas");
    }, reducedMotion ? 80 : 620);
  };

  const handleShadePointerDown = (e: React.PointerEvent) => {
    dragStartY.current = e.clientY;
    startPct.current = shadeOpenPct;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handleShadePointerMove = (e: React.PointerEvent) => {
    if (dragStartY.current === null) return;
    const dy = dragStartY.current - e.clientY; // drag UP increases %
    const pct = Math.max(0, Math.min(100, startPct.current + (dy / 180) * 100));
    setShadeOpenPct(pct);
    if (pct >= 62) {
      dragStartY.current = null;
      openWindowAndAdvance();
    }
  };

  const handleShadePointerUp = () => {
    dragStartY.current = null;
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
      setShadeOpenPct(0);
      setStage("window");
    }
  };

  // === DUAL CLOCKS: LIVE BABY AGE COUNT-UP + RECEPTION COUNTDOWN ===
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hasBirthTime = Boolean(data.birthTime && data.birthTime.trim().length > 0);
  const ageStats = useMemo(() => {
    if (!data.birthDate) return null;
    const iso = hasBirthTime ? `${data.birthDate}T${data.birthTime}:00+03:00` : `${data.birthDate}T00:00:00+03:00`;
    const birthMs = new Date(iso).getTime();
    if (!Number.isFinite(birthMs)) return null;
    const diffMs = Math.max(0, nowMs - birthMs); // ZERO negative values!
    const totalDays = Math.floor(diffMs / 86_400_000);
    const years = Math.floor(totalDays / 365);
    const months = Math.floor((totalDays % 365) / 30);
    const remDays = totalDays % 30;
    const hours = Math.floor((diffMs / 3_600_000) % 24);
    const mins = Math.floor((diffMs / 60_000) % 60);
    const secs = Math.floor((diffMs / 1000) % 60);
    return { totalDays, years, months, remDays, hours, mins, secs, isFuture: birthMs > nowMs };
  }, [data.birthDate, data.birthTime, hasBirthTime, nowMs]);

  const receptionTargetMs = useMemo(() => {
    const p = new Date(data.eventDate).getTime();
    return Number.isFinite(p) ? p : Date.now() + 86_400_000 * 14;
  }, [data.eventDate]);

  const recRemMs = Math.max(0, receptionTargetMs - nowMs);
  const recEnded = recRemMs === 0;
  const recDays = Math.floor(recRemMs / 86_400_000);
  const recHours = Math.floor((recRemMs / 3_600_000) % 24);
  const recMins = Math.floor((recRemMs / 60_000) % 60);
  const recSecs = Math.floor((recRemMs / 1000) % 60);

  const formattedReceptionDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-SA-u-nu-latn" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: data.timezone || "Asia/Riyadh",
      }).format(new Date(receptionTargetMs));
    } catch {
      return data.eventDate;
    }
  }, [isAr, receptionTargetMs, data.timezone, data.eventDate]);

  const formattedReceptionTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-SA-u-nu-latn" : "en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: data.timezone || "Asia/Riyadh",
      }).format(new Date(receptionTargetMs));
    } catch {
      return "";
    }
  }, [isAr, receptionTargetMs, data.timezone]);

  // === BOOK PAGE FLIP + PNG EXPORTS (BOOK & BOARDING PASS) ===
  const [bookOpen, setBookOpen] = useState(true);
  const [bookExportMsg, setBookExportMsg] = useState<string | null>(null);
  const [passExportMsg, setPassExportMsg] = useState<string | null>(null);

  const exportCanvasPng = async (
    kind: "book" | "boarding_pass",
    format: "square" | "story"
  ) => {
    const width = 1080;
    const height = format === "story" ? 1920 : 1080;
    const setMsg = kind === "book" ? setBookExportMsg : setPassExportMsg;
    setMsg(null);
    try {
      if (typeof document !== "undefined" && document.fonts) await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No canvas");

      const grad = ctx.createLinearGradient(0, 0, width, height);
      if (kind === "book") {
        grad.addColorStop(0, "#FAFCFF");
        grad.addColorStop(1, "#E5F3FB");
      } else {
        grad.addColorStop(0, "#F8EEDD");
        grad.addColorStop(1, "#EADAB9");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "#285A87";
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, width - 96, height - 96);
      ctx.strokeStyle = "#936044";
      ctx.lineWidth = 2;
      ctx.strokeRect(66, 66, width - 132, height - 132);

      ctx.direction = isAr ? "rtl" : "ltr";
      ctx.textAlign = "center";

      ctx.fillStyle = "#285A87";
      ctx.font = `bold ${format === "story" ? 44 : 36}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(
        kind === "book"
          ? isAr
            ? "دفتر رحلتي الأولى"
            : "MY FIRST JOURNEY BOOK"
          : isAr
          ? "بطاقة صعود تذكارية"
          : "COMMEMORATIVE BOARDING PASS",
        width / 2,
        format === "story" ? 260 : 170
      );

      ctx.fillStyle = "#163F68";
      ctx.font = `bold ${format === "story" ? 72 : 58}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(data.babyName || (isAr ? "الطيار الصغير" : "Little Aviator"), width / 2, format === "story" ? 430 : 300);

      ctx.fillStyle = "#936044";
      ctx.font = `bold ${format === "story" ? 36 : 30}px "Cairo", "Tajawal", sans-serif`;
      if (kind === "book") {
        ctx.fillText(arrivalStamp, width / 2, format === "story" ? 540 : 390);
        if (data.showBirthDetailsToGuests) {
          const rows = [
            data.birthDate ? `${isAr ? "تاريخ الولادة" : "Date"}: ${data.birthDate}` : "",
            data.birthCity ? `${isAr ? "المدينة" : "City"}: ${data.birthCity}` : "",
            data.birthWeight ? `${isAr ? "الوزن" : "Weight"}: ${data.birthWeight}` : "",
            data.birthLength ? `${isAr ? "الطول" : "Length"}: ${data.birthLength}` : "",
          ].filter(Boolean);
          ctx.fillStyle = "#285A87";
          ctx.font = `32px "Cairo", "Tajawal", sans-serif`;
          rows.forEach((line, i) => ctx.fillText(line, width / 2, (format === "story" ? 680 : 490) + i * 64));
        }
        if (data.parentsMessage) {
          ctx.fillStyle = "#163F68";
          ctx.font = `30px "Cairo", "Tajawal", sans-serif`;
          ctx.fillText(data.parentsMessage.slice(0, 72), width / 2, height - 260);
        }
      } else {
        ctx.fillText(
          isAr ? `الضيف الكريم: ${rsvpGuestName || data.guestName || "ضيفنا العزيز"}` : `Guest: ${rsvpGuestName || data.guestName || "Dear Guest"}`,
          width / 2,
          format === "story" ? 540 : 410
        );
        ctx.fillStyle = "#285A87";
        ctx.font = `34px "Cairo", "Tajawal", sans-serif`;
        ctx.fillText(`${formattedReceptionDate}`, width / 2, format === "story" ? 670 : 510);
        ctx.fillText([data.venue, data.city].filter(Boolean).join(" — "), width / 2, format === "story" ? 750 : 585);
        ctx.fillStyle = "#936044";
        ctx.font = `26px "Cairo", "Tajawal", sans-serif`;
        ctx.fillText(
          isAr ? "بطاقة تذكارية (ليست تذكرة دخول QR)" : "Commemorative keepsake (not an entry QR ticket)",
          width / 2,
          height - 220
        );
      }

      ctx.fillStyle = "#285A87";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("INVAILIX · LITTLE AVIATOR", width / 2, height - 110);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `little-aviator-${kind}-${width}x${height}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setMsg(isAr ? `تم إنشاء وتنزيل الملف (${width}×${height} PNG)` : `Downloaded (${width}×${height} PNG)`);
    } catch {
      setMsg(isAr ? "تعذر التصدير الآن" : "Export failed");
    }
  };

  // === BOARDING PASS RSVP (ZERO FAKE SERVER SUCCESS / ZERO FAKE QR) ===
  const [rsvpGuestName, setRsvpGuestName] = useState(data.guestName || "");
  const [rsvpChoice, setRsvpChoice] = useState<"CONFIRMED" | "DECLINED" | "">("");
  const [companions, setCompanions] = useState(0);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpState, setRsvpState] = useState<"idle" | "saved_live" | "preview_only">("idle");

  const handleRsvpFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpChoice || !rsvpGuestName.trim()) {
      setRsvpError(isAr ? "يرجى إدخال الاسم واختيار حالة الحضور" : "Please enter name & attendance");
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
          wish: rsvpNote.trim() || undefined,
        });
        setRsvpState("saved_live");
      } else if (onRsvpConfirm && !isPreview) {
        await onRsvpConfirm();
        setRsvpState("saved_live");
      } else {
        setRsvpState("preview_only");
      }
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : isAr ? "تعذر الحفظ الآن" : "Failed to save");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // === PAPER PLANE WISHES & FUTURE CAPSULE ===
  const [wishSender, setWishSender] = useState(data.guestName || "");
  const [wishMessage, setWishMessage] = useState("");
  const [planeSent, setPlaneSent] = useState<"idle" | "live" | "preview">("idle");

  const [capsuleSender, setCapsuleSender] = useState(data.guestName || "");
  const [capsuleMessage, setCapsuleMessage] = useState("");
  const [capsuleSent, setCapsuleSent] = useState<"idle" | "live" | "preview">("idle");

  const handleSendPlane = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishMessage.trim()) return;
    if (onWishSubmit) {
      await onWishSubmit({ sender: wishSender.trim() || (isAr ? "ضيف" : "Guest"), message: wishMessage.trim(), kind: "wish" });
      setPlaneSent("live");
    } else {
      setPlaneSent("preview");
    }
  };

  const handleSendCapsule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capsuleMessage.trim()) return;
    if (onWishSubmit) {
      await onWishSubmit({ sender: capsuleSender.trim() || (isAr ? "ضيف" : "Guest"), message: capsuleMessage.trim(), kind: "capsule" });
      setCapsuleSent("live");
    } else {
      setCapsuleSent("preview");
    }
  };

  // Copy & Map
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const safeMapHref = useMemo(() => {
    const c = sanitizeUrl(data.mapUrl);
    if (c) return c;
    const q = encodeURIComponent([data.venue, data.city].filter(Boolean).join(" "));
    return `https://www.google.com/maps/search/?api=1&query=${q || "Riyadh"}`;
  }, [data.mapUrl, data.venue, data.city]);

  const handleCopy = (txt: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${isAr ? "الطيار الصغير" : "Little Aviator"} — ${data.babyName}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: text, text, url }).catch(() => {});
    } else if (url) {
      handleCopy(url, "share");
    }
  };

  // Album & Customizer Drawer
  const [lightboxPhoto, setLightboxPhoto] = useState<LaAlbumPhoto | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"baby" | "mode" | "reception" | "media">("baby");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleBabyPhotoUpload = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setData((p) => ({ ...p, babyPhotoUrl: reader.result as string, showBabyPhotoToGuests: true }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddAlbumPhoto = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setData((p) => ({
          ...p,
          albumPhotos: [
            ...p.albumPhotos,
            { id: `la-alb-${Date.now()}`, src: reader.result as string, caption: isAr ? "ذكرى من رحلتنا الأولى" : "First trip memory", crop: "center" },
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
    "w-full rounded-xl bg-[#FAFCFF] border border-[#285A87]/35 px-3 py-2 text-xs text-[#163F68] placeholder:text-[#285A87]/45 focus:outline-none focus:border-[#285A87]";
  const showBabyPhoto = Boolean(data.babyPhotoUrl && data.showBabyPhotoToGuests);

  return (
    <div
      dir={dir}
      data-testid="little-aviator-root"
      style={fontStyle}
      className="relative w-full min-h-[100svh] bg-[#163F68] text-[#FAFCFF] overflow-x-clip selection:bg-[#A8D8F0]/40"
    >
      <style>{`
        @keyframes laPlaneFly {
          0%, 100% { transform: translateX(0px) translateY(0px); }
          50% { transform: translateX(10px) translateY(-6px); }
        }
        @keyframes laPaperFoldFly {
          0% { opacity: 1; transform: translate(0, 0) scale(1); }
          40% { transform: translate(18px, -24px) scale(0.85) rotate(-8deg); }
          100% { opacity: 0; transform: translate(160px, -130px) scale(0.45) rotate(-18deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-testid="little-aviator-root"] * {
            animation: none !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Sticky Contained Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#163F68]/90 border-b border-[#A8D8F0]/30">
        <div className={`${containerWidth} px-3 sm:px-4 h-12 flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <VintagePlaneIcon className="w-8 h-5 shrink-0" />
            <span className="text-xs font-bold text-[#FAFCFF] truncate">
              {isAr ? "الطيار الصغير" : "Little Aviator"}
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
              data-testid="la-lang-toggle"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#285A87] border border-[#A8D8F0]/40 text-[11px] font-semibold"
            >
              <Globe className="w-3.5 h-3.5 text-[#F5C77C]" />
              <span>{isAr ? "EN" : "ع"}</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="la-open-customize-btn"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#936044] border border-[#F8EEDD]/45 text-[11px] font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F8EEDD]" />
              <span>{isAr ? "تخصيص" : "Customize"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* SCENE 01 — OPEN THE AIRPLANE WINDOW (Draggable Shade!) */}
      {stage === "window" && (
        <section
          data-testid="la-window-screen"
          className="relative min-h-[calc(100svh-3rem)] flex flex-col items-center justify-center bg-gradient-to-b from-[#285A87] via-[#163F68] to-[#0E2B49] px-4 py-8 space-y-5"
        >
          <div className="text-center space-y-1.5 max-w-md">
            <p className="text-xs font-semibold text-[#F5C77C]">
              {isAr ? "أهلاً بك على متن أجمل رحلة" : "Welcome aboard the sweetest flight"}
            </p>
            {data.guestName && (
              <p className="text-sm font-bold text-[#A8D8F0]">{data.guestName}</p>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FAFCFF]">
              {isAr ? "هناك مفاجأة تنتظرك فوق الغيوم" : "A surprise awaits above the clouds"}
            </h1>
          </div>

          {/* Oval Airplane Cabin Window with Draggable Shade */}
          <div
            className="relative w-60 h-80 sm:w-64 sm:h-[22rem] rounded-[50%_50%_50%_50%/42%_42%_42%_42%] border-[14px] border-[#F8EEDD] shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_0_24px_rgba(22,63,104,0.45)] overflow-hidden select-none touch-none"
            onPointerDown={handleShadePointerDown}
            onPointerMove={handleShadePointerMove}
            onPointerUp={handleShadePointerUp}
            onPointerCancel={handleShadePointerUp}
          >
            <img
              src={getScene("planeClouds")}
              alt={isAr ? "الطيار الصغير فوق الغيوم" : "Little aviator biplane above clouds"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Sliding Cabin Shade */}
            <div
              data-testid="la-window-shade"
              style={{ transform: `translateY(-${shadeOpenPct}%)` }}
              className="absolute inset-0 bg-gradient-to-b from-[#EDE2CE] via-[#F8EEDD] to-[#DFCEB2] flex flex-col items-center justify-end pb-6 transition-transform duration-200 cursor-grab active:cursor-grabbing border-b-4 border-[#936044]/60 shadow-lg"
            >
              <ChevronUp className="w-6 h-6 text-[#936044] animate-bounce" />
              <span className="text-[11px] font-bold text-[#285A87] mt-1">
                {isAr ? "اسحب النافذة للأعلى" : "Slide window up"}
              </span>
              <span className="mt-3 w-14 h-2 rounded-full bg-[#936044]/40" />
            </div>
            {/* Morning light sliver at bottom */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#F5C77C]/45 to-transparent" />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={openWindowAndAdvance}
              data-testid="la-open-window-btn"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5C77C] hover:bg-[#F7D495] text-[#163F68] text-xs font-bold shadow-xl"
            >
              <Plane className="w-4 h-4" />
              <span>{isAr ? "افتح النافذة" : "Open Window"}</span>
            </button>
            <button
              type="button"
              onClick={() => setStage("canvas")}
              data-testid="la-skip-intro-btn"
              className="px-4 py-3 rounded-full bg-[#285A87] hover:bg-[#1E4B73] border border-[#A8D8F0]/40 text-xs font-semibold text-[#FAFCFF]"
            >
              {isAr ? "تخطي المقدمة" : "Skip Intro"}
            </button>
          </div>
        </section>
      )}

      {/* SCENE 02 — THE TAKEOFF VIDEO */}
      {stage === "video" && (
        <section
          data-testid="la-video-stage"
          className="relative min-h-[calc(100svh-3rem)] bg-[#163F68] flex flex-col items-center justify-center overflow-hidden"
        >
          <img src={getScene("planeClouds")} alt="Takeoff poster" className="absolute inset-0 w-full h-full object-cover opacity-40" />
          {resolvedVideoSrc && canShowVideo && (
            <video
              ref={videoRef}
              src={resolvedVideoSrc}
              poster={getScene("planeClouds")}
              autoPlay
              muted={isMuted}
              playsInline
              preload="metadata"
              onEnded={() => setStage("canvas")}
              onError={() => setStage("canvas")}
              className="relative z-10 w-full max-h-[85svh] object-contain"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-[#163F68] via-[#163F68]/80 to-transparent">
            <div className={`${containerWidth} flex flex-wrap justify-center gap-2`}>
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) { v.play().catch(() => {}); setIsPlaying(true); } else { v.pause(); setIsPlaying(false); } }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#285A87] border border-[#A8D8F0]/40 text-xs font-semibold">
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}</span>
              </button>
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; v.muted = !v.muted; setIsMuted(v.muted); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#936044] border border-[#F8EEDD]/40 text-xs font-semibold">
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}</span>
              </button>
              <button type="button" onClick={() => setStage("canvas")} data-testid="la-video-skip" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5C77C] text-[#163F68] text-xs font-bold">
                <SkipForward className="w-3.5 h-3.5" />
                <span>{isAr ? "الدخول إلى الرحلة" : "Enter Journey"}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MAIN JOURNEY CANVAS */}
      {stage === "canvas" && (
        <div data-testid="la-journey-canvas" className="relative pb-14 pt-5 space-y-10">
          {/* SCENE 03 — THE ARRIVAL ANNOUNCEMENT */}
          <section data-testid="la-arrival-reveal" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#F8EEDD]/65 shadow-2xl min-h-[420px] flex items-end">
              <img src={getScene("planeClouds")} alt={data.babyName} className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#163F68] via-[#163F68]/40 to-transparent" />
              <div className="relative z-10 w-full p-6 sm:p-8 text-center space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8EEDD] text-[#163F68] text-[11px] font-bold">
                  <VintagePlaneIcon className="w-6 h-4" />
                  <span>{arrivalStamp}</span>
                </div>
                {data.announcementPhrase && (
                  <p className="text-xs sm:text-sm text-[#FAFCFF]/95 max-w-md mx-auto leading-relaxed">
                    {data.announcementPhrase}
                  </p>
                )}
                <h1 className="text-4xl sm:text-5xl font-bold text-[#F5C77C] leading-tight break-words">
                  {data.babyName || (isPreview ? (isAr ? "محمد" : "Mohammed") : "")}
                </h1>
                {data.parentsNames && <p className="text-xs text-[#A8D8F0] font-semibold">{data.parentsNames}</p>}
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={handleReplay} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#285A87]/85 border border-[#A8D8F0]/40 text-[11px]">
                    <RotateCcw className="w-3 h-3" />
                    <span>{isAr ? "إعادة الإقلاع" : "Replay"}</span>
                  </button>
                  <button type="button" onClick={() => setDrawerOpen(true)} data-testid="la-journey-customize-btn" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#936044] border border-[#F8EEDD]/45 text-[11px] font-semibold">
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>{isAr ? "تخصيص والخصوصية" : "Edit & Privacy"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* EXCLUSIVE FEATURE — MY FIRST JOURNEY BOOK (04-journey-book.webp, FICTIONAL KEEPSAKE) */}
          {showAnnouncementParts && data.sections.showBook && (
            <section data-testid="la-journey-book" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#936044]/60 shadow-2xl">
                <img src={getScene("journeyBook")} alt={isAr ? "دفتر رحلتي الأولى التذكاري" : "My First Journey Book"} className="absolute inset-0 w-full h-full object-cover opacity-50" />
                <div className="relative z-10 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#163F68] text-[#F5C77C] text-[11px] font-bold">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isAr ? "دفتر رحلتي الأولى (تذكار فني)" : "My First Journey Book"}</span>
                    </div>
                    <button type="button" onClick={() => setBookOpen((b) => !b)} className="px-3 py-1 rounded-full bg-[#F8EEDD] text-[#163F68] text-[10px] font-bold">
                      {bookOpen ? (isAr ? "إغلاق الدفتر" : "Close") : isAr ? "فتح الدفتر" : "Open"}
                    </button>
                  </div>

                  {bookOpen && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#F8EEDD]/96 text-[#163F68] p-4 sm:p-5 border-2 border-[#936044]/50 shadow-xl">
                      {/* Page 1 */}
                      <div className="rounded-xl border border-[#285A87]/25 p-4 flex flex-col items-center text-center space-y-2.5 bg-[#FAFCFF]">
                        <div className="w-24 h-28 rounded-[50%] overflow-hidden border-4 border-[#A8D8F0] bg-[#E8F4FB] flex items-center justify-center">
                          {showBabyPhoto ? (
                            <img src={data.babyPhotoUrl!} alt={data.babyName} className="w-full h-full object-cover" />
                          ) : (
                            <VintagePlaneIcon className="w-16 h-10" />
                          )}
                        </div>
                        <p className="text-lg font-bold text-[#163F68]">{data.babyName} {data.familyName}</p>
                        <span className="inline-block px-3 py-1 rounded-full border-2 border-dashed border-[#936044] text-[10px] font-bold text-[#936044] rotate-[-3deg]">
                          {arrivalStamp}
                        </span>
                      </div>

                      {/* Page 2 (Birth vitals hidden unless opted in!) */}
                      <div className="rounded-xl border border-[#285A87]/25 p-4 text-xs space-y-2 bg-[#FAFCFF]">
                        {data.showBirthDetailsToGuests ? (
                          <>
                            <p className="font-bold text-[#936044] border-b border-[#285A87]/15 pb-1">{isAr ? "سجل الوصول التذكاري" : "Arrival Log"}</p>
                            {data.birthDate && <p><span className="font-bold">{isAr ? "التاريخ:" : "Date:"}</span> {data.birthDate}</p>}
                            {data.birthTime && <p><span className="font-bold">{isAr ? "الوقت:" : "Time:"}</span> {data.birthTime}</p>}
                            {data.birthCity && <p><span className="font-bold">{isAr ? "المدينة:" : "City:"}</span> {data.birthCity}</p>}
                            {data.birthWeight && <p><span className="font-bold">{isAr ? "الوزن:" : "Weight:"}</span> {data.birthWeight}</p>}
                            {data.birthLength && <p><span className="font-bold">{isAr ? "الطول:" : "Length:"}</span> {data.birthLength}</p>}
                            {data.parentsMessage && <p className="pt-2 border-t border-[#285A87]/15 text-[#285A87] leading-relaxed">{data.parentsMessage}</p>}
                          </>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center gap-2 text-[#285A87]">
                            <ShieldCheck className="w-6 h-6 text-[#936044]" />
                            <p className="font-semibold text-[11px]">
                              {isAr ? "بيانات الولادة الدقيقة محفوظة بخصوصية الوالدين" : "Birth details are kept private by parents"}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {data.allowGuestBookExport && (
                    <div className="flex flex-wrap justify-center gap-2">
                      <button type="button" onClick={() => exportCanvasPng("book", "square")} data-testid="la-export-book-btn" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#163F68] border border-[#A8D8F0]/50 text-xs font-bold">
                        <Download className="w-3.5 h-3.5 text-[#F5C77C]" />
                        <span>{isAr ? "تحميل الدفتر (1080×1080)" : "Book PNG 1080×1080"}</span>
                      </button>
                      <button type="button" onClick={() => exportCanvasPng("book", "story")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#936044] border border-[#F8EEDD]/45 text-xs font-bold">
                        <Download className="w-3.5 h-3.5" />
                        <span>1080×1920</span>
                      </button>
                    </div>
                  )}
                  {bookExportMsg && <p data-testid="la-book-export-status" className="text-center text-xs font-bold text-[#F5C77C]">{bookExportMsg}</p>}
                  <p className="text-center text-[10px] text-[#FAFCFF]/75">
                    {isAr ? "تذكار فني خيالي خاص بالمنصة — لا يمثّل أي وثيقة أو جواز سفر رسمي" : "Fictional artistic keepsake — not an official government document"}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* LIVE BABY AGE COUNT-UP (03-nursery.webp + Cockpit Dial) */}
          {showAnnouncementParts && data.sections.showAgeCounter && data.ageDisplayMode !== "hidden" && ageStats && (
            <section data-testid="la-age-counter" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#A8D8F0]/45 shadow-2xl">
                <img src={getScene("nursery")} alt={isAr ? "غرفة الطيار الصغير" : "Aviator nursery"} className="absolute inset-0 w-full h-full object-cover opacity-35" />
                <div className="absolute inset-0 bg-[#163F68]/80" />
                <div className="relative z-10 p-6 text-center space-y-4">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#F5C77C]">{isAr ? "عداد مقصورة الطائرة المباشر" : "LIVE BABY AGE GAUGE"}</p>
                  <h2 className="text-xl font-bold text-[#FAFCFF]">
                    {isAr ? `منذ وصول ${data.babyName} إلى عالمنا` : `Since ${data.babyName} arrived`}
                  </h2>
                  {data.ageDisplayMode === "days_only" || !hasBirthTime ? (
                    <div className="inline-block rounded-2xl bg-[#0E2B49] border-2 border-[#F5C77C] px-8 py-4">
                      <span className="text-4xl font-bold text-[#F5C77C] tabular-nums">{ageStats.totalDays}</span>
                      <p className="text-xs text-[#A8D8F0] mt-1">{isAr ? "يوماً" : "Days"}</p>
                    </div>
                  ) : data.ageDisplayMode === "months_years" ? (
                    <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                      {[
                        { v: ageStats.years, l: isAr ? "سنوات" : "Years" },
                        { v: ageStats.months, l: isAr ? "أشهر" : "Months" },
                        { v: ageStats.remDays, l: isAr ? "أيام" : "Days" },
                      ].map((u) => (
                        <div key={u.l} className="rounded-2xl bg-[#0E2B49] border border-[#F5C77C]/60 py-3">
                          <div className="text-2xl font-bold text-[#F5C77C] tabular-nums">{u.v}</div>
                          <div className="text-[10px] text-[#A8D8F0]">{u.l}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
                      {[
                        { v: ageStats.totalDays, l: isAr ? "يوم" : "Days" },
                        { v: ageStats.hours, l: isAr ? "ساعة" : "Hrs" },
                        { v: ageStats.mins, l: isAr ? "دقيقة" : "Min" },
                        { v: ageStats.secs, l: isAr ? "ثانية" : "Sec" },
                      ].map((u) => (
                        <div key={u.l} className="rounded-2xl bg-[#0E2B49] border border-[#F5C77C]/60 py-3 px-1">
                          <div className="text-xl font-bold text-[#F5C77C] tabular-nums">{String(u.v).padStart(2, "0")}</div>
                          <div className="text-[10px] text-[#A8D8F0]">{u.l}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* THE ARRIVALS BOARD (05-airport.webp + Separate Reception Countdown!) */}
          {showReceptionParts && data.sections.showArrivalsBoard && (
            <section data-testid="la-arrivals-board" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#936044]/60 shadow-2xl">
                <img src={getScene("airport")} alt={isAr ? "المطار المصغر" : "Miniature sky airport"} className="absolute inset-0 w-full h-full object-cover opacity-35" />
                <div className="absolute inset-0 bg-[#0E2B49]/88" />
                <div className="relative z-10 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#F5C77C]/30 pb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C77C]">
                      <Clock className="w-4 h-4" />
                      <span>{isAr ? "لوحة رحلات الاستقبال" : "ARRIVALS BOARD"}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#285A87] text-[10px] font-bold text-[#FAFCFF]">
                      {recEnded ? (isAr ? "رحلة مكتملة" : "Completed") : isAr ? "بانتظار حضوركم" : "Boarding Soon"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-[#163F68] border border-[#A8D8F0]/25 p-3">
                      <p className="text-[10px] text-[#A8D8F0]">{isAr ? "الرحلة" : "FLIGHT"}</p>
                      <p className="font-bold text-[#FAFCFF]">{isAr ? `استقبال ${data.babyName}` : `${data.babyName} Reception`}</p>
                    </div>
                    <div className="rounded-xl bg-[#163F68] border border-[#A8D8F0]/25 p-3">
                      <p className="text-[10px] text-[#A8D8F0]">{isAr ? "الوجهة" : "DESTINATION"}</p>
                      <p className="font-bold text-[#FAFCFF]">{data.city}</p>
                    </div>
                    <div className="rounded-xl bg-[#163F68] border border-[#A8D8F0]/25 p-3">
                      <p className="text-[10px] text-[#A8D8F0]">{isAr ? "الموعد" : "TIME"}</p>
                      <p className="font-bold text-[#F5C77C]">{formattedReceptionTime || formattedReceptionDate}</p>
                    </div>
                    <div className="rounded-xl bg-[#163F68] border border-[#A8D8F0]/25 p-3">
                      <p className="text-[10px] text-[#A8D8F0]">{isAr ? "البوابة" : "GATE"}</p>
                      <p className="font-bold text-[#FAFCFF]">{data.venue}</p>
                    </div>
                  </div>

                  {/* Independent Reception Countdown */}
                  <div className="grid grid-cols-4 gap-2 text-center pt-1">
                    {[
                      { v: recDays, l: isAr ? "أيام" : "Days" },
                      { v: recHours, l: isAr ? "ساعات" : "Hours" },
                      { v: recMins, l: isAr ? "دقائق" : "Mins" },
                      { v: recSecs, l: isAr ? "ثوانٍ" : "Secs" },
                    ].map((u) => (
                      <div key={u.l} className="rounded-xl bg-[#07182B] border border-[#A8D8F0]/30 py-2">
                        <div className="text-lg font-bold text-[#FAFCFF] tabular-nums">{String(u.v).padStart(2, "0")}</div>
                        <div className="text-[10px] text-[#A8D8F0]">{u.l}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-center text-[11px] text-[#F8EEDD]/85">{formattedReceptionDate} ({data.timezone})</p>
                </div>
              </div>
            </section>
          )}

          {/* MY FIRST TRAVEL ALBUM (ZERO DEFAULT BABY PHOTOS!) */}
          {showAnnouncementParts && data.sections.showAlbum && data.albumPhotos.length > 0 && (
            <section data-testid="la-travel-album" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#936044]/35 border-2 border-[#936044] p-5 space-y-3 shadow-2xl">
                <h2 className="text-lg font-bold text-[#F8EEDD] text-center">{isAr ? "ألبوم السفر الأول" : "My First Travel Album"}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.albumPhotos.map((ph) => (
                    <button key={ph.id} type="button" onClick={() => setLightboxPhoto(ph)} className="relative rounded-2xl overflow-hidden border-4 border-[#F8EEDD] aspect-[4/3]">
                      <img src={ph.src} alt={ph.caption} className="w-full h-full object-cover" />
                      <Maximize2 className="absolute top-2 end-2 w-4 h-4 text-white drop-shadow" />
                      {ph.caption && <span className="absolute inset-x-0 bottom-0 p-2 bg-[#163F68]/80 text-[11px] text-[#FAFCFF]">{ph.caption}</span>}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* WELCOME ABOARD RECEPTION SCENE (06-reception.webp with baby name inside round arch) */}
          {showReceptionParts && data.sections.showReception && (
            <section data-testid="la-reception-scene" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#A8D8F0]/45 shadow-2xl">
                <img src={getScene("reception")} alt={isAr ? "قاعة الاستقبال" : "Reception dessert hall"} className="w-full aspect-[4/5] object-cover object-center" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#163F68] via-[#163F68]/80 to-transparent p-5 space-y-2 text-center">
                  <p className="text-xl font-bold text-[#F5C77C]">{data.babyName}</p>
                  {visibleStations.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {visibleStations.map((st) => (
                        <div key={st.id} className="rounded-xl bg-[#0E2B49]/85 border border-[#A8D8F0]/25 px-3 py-2 text-start text-[11px]">
                          <p className="font-bold text-[#FAFCFF]">{st.title}</p>
                          <p className="text-[#F5C77C] tabular-nums">{st.time}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* THE FLIGHT ROUTE */}
          {showReceptionParts && data.sections.showRoute && (
            <section data-testid="la-flight-route" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#285A87]/75 border border-[#A8D8F0]/40 p-5 sm:p-6 text-center space-y-4 shadow-2xl">
                <svg viewBox="0 0 320 68" className="w-full h-14" aria-hidden="true">
                  <path d="M24 50 Q160 4 296 42" stroke="#F8EEDD" strokeWidth="2.2" strokeDasharray="7 6" fill="none" />
                  <circle cx="24" cy="50" r="6" fill="#F5C77C" />
                  <circle cx="296" cy="42" r="8" fill="#936044" stroke="#F8EEDD" strokeWidth="2" />
                </svg>
                <div className="space-y-1">
                  <p className="text-base font-bold text-[#FAFCFF]">{data.venue}</p>
                  <p className="text-xs text-[#A8D8F0]">{[data.address, data.city].filter(Boolean).join(" · ")}</p>
                  {data.arrivalInstructions && <p className="text-[11px] text-[#F8EEDD]/85">{data.arrivalInstructions}</p>}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <a href={safeMapHref} target="_blank" rel="noopener noreferrer" data-testid="la-map-link" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5C77C] text-[#163F68] text-xs font-bold">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isAr ? "فتح Google Maps" : "Open Google Maps"}</span>
                  </a>
                  <button type="button" onClick={() => handleCopy([data.venue, data.address, data.city].filter(Boolean).join(" - "), "loc")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#163F68] border border-[#A8D8F0]/40 text-xs font-semibold">
                    {copiedKey === "loc" ? <Check className="w-3.5 h-3.5 text-[#F5C77C]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "loc" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy Address"}</span>
                  </button>
                  <AddToCalendar
                    title={`${isAr ? "استقبال" : "Reception"} ${data.babyName}`}
                    description={data.announcementPhrase}
                    location={[data.venue, data.city].filter(Boolean).join(", ")}
                    startDateTime={data.eventDate}
                  />
                </div>
              </div>
            </section>
          )}

          {/* THE BOARDING PASS RSVP (02-boarding-ticket.webp — ZERO FAKE QR!) */}
          {showReceptionParts && data.sections.showBoardingPass && (
            <section data-testid="la-boarding-pass" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#F8EEDD]/65 shadow-2xl">
                <img src={getScene("boardingTicket")} alt={isAr ? "بطاقة صعود تذكارية" : "Boarding pass keepsake"} className="absolute inset-0 w-full h-full object-cover opacity-35" />
                <div className="relative z-10 p-5 sm:p-6">
                  <div className="rounded-2xl bg-[#F8EEDD]/96 text-[#163F68] border-2 border-dashed border-[#936044] p-5 space-y-4">
                    <div className="text-center space-y-1">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#936044]"><Ticket className="w-4 h-4" /><span>{isAr ? "بطاقة الصعود" : "THE BOARDING PASS"}</span></p>
                      <h2 className="text-lg font-bold text-[#163F68]">{isAr ? "هل سترافقنا في رحلة الفرح؟" : "Will you join our joyful flight?"}</h2>
                    </div>

                    {rsvpState !== "idle" ? (
                      <div data-testid="la-rsvp-confirmed" className="rounded-xl bg-[#E8F4FB] border border-[#285A87]/35 p-4 text-center space-y-3">
                        <CheckCircle2 className="w-8 h-8 text-[#285A87] mx-auto" />
                        <p className="text-sm font-bold text-[#163F68]">
                          {rsvpState === "saved_live"
                            ? isAr
                              ? `تم إصدار بطاقتك بنجاح يا ${rsvpGuestName}`
                              : `Your boarding pass is ready, ${rsvpGuestName}`
                            : isAr
                            ? `معاينة محلية: بطاقة الصعود التذكارية جاهزة لـ ${rsvpGuestName} (بدون حفظ على الخادم في وضع المعاينة)`
                            : `Preview only: Commemorative pass for ${rsvpGuestName} (no server write)`}
                        </p>
                        <p className="text-[10px] text-[#936044] font-semibold">
                          {isAr ? "بطاقة تذكارية للضيف — لا تحتوي على رمز QR وهمي" : "Commemorative keepsake — no fake QR code"}
                        </p>
                        <button type="button" onClick={() => exportCanvasPng("boarding_pass", "square")} data-testid="la-export-pass-btn" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#285A87] text-[#FAFCFF] text-xs font-bold">
                          <Download className="w-3.5 h-3.5 text-[#F5C77C]" />
                          <span>{isAr ? "تحميل بطاقة الصعود PNG" : "Download Boarding Pass PNG"}</span>
                        </button>
                        {passExportMsg && <p className="text-[11px] font-bold text-[#285A87]">{passExportMsg}</p>}
                      </div>
                    ) : (
                      <form onSubmit={handleRsvpFormSubmit} className="space-y-3">
                        <input type="text" required value={rsvpGuestName} onChange={(e) => setRsvpGuestName(e.target.value)} data-testid="la-rsvp-name" placeholder={isAr ? "اسم المدعو *" : "Guest name *"} className={inputClass} />
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" onClick={() => setRsvpChoice("CONFIRMED")} data-testid="la-rsvp-yes" className={`py-2.5 rounded-xl border text-xs font-bold ${rsvpChoice === "CONFIRMED" ? "bg-[#285A87] border-[#163F68] text-[#FAFCFF]" : "bg-[#FAFCFF] border-[#285A87]/30"}`}>{isAr ? "أتشرف بالحضور" : "Attending"}</button>
                          <button type="button" onClick={() => setRsvpChoice("DECLINED")} data-testid="la-rsvp-no" className={`py-2.5 rounded-xl border text-xs font-bold ${rsvpChoice === "DECLINED" ? "bg-[#936044] border-[#936044] text-[#FAFCFF]" : "bg-[#FAFCFF] border-[#285A87]/30"}`}>{isAr ? "أعتذر بلطف" : "Declining"}</button>
                        </div>
                        {rsvpChoice === "CONFIRMED" && maxCompanions > 0 && (
                          <div className="flex items-center justify-between text-xs px-2">
                            <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /><span>{isAr ? `عدد المرافقين (حتى ${maxCompanions})` : `Companions (max ${maxCompanions})`}</span></span>
                            <select value={companions} onChange={(e) => setCompanions(Number(e.target.value))} className="rounded-lg border border-[#285A87]/30 px-2 py-1 text-xs">
                              {Array.from({ length: maxCompanions + 1 }).map((_, n) => <option key={n} value={n}>{n}</option>)}
                            </select>
                          </div>
                        )}
                        <textarea rows={2} value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} placeholder={isAr ? "رسالة تهنئة اختيارية" : "Optional note"} className={inputClass} />
                        {rsvpError && <p className="text-xs text-[#936044] font-bold">{rsvpError}</p>}
                        <button type="submit" disabled={rsvpSubmitting || !rsvpChoice} data-testid="la-rsvp-submit" className="w-full py-3 rounded-full bg-[#285A87] hover:bg-[#163F68] disabled:opacity-50 text-[#FAFCFF] text-xs font-bold">
                          {rsvpSubmitting ? (isAr ? "جارٍ الإصدار..." : "Issuing...") : isAr ? "تأكيد الحضور وإصدار البطاقة" : "Confirm & Issue Boarding Pass"}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* PAPER PLANE WISHES (07-booties.webp) */}
          {data.enableWishes && data.sections.showPaperPlane && (
            <section data-testid="la-paper-plane" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#F5C77C]/45 shadow-2xl">
                <img src={getScene("booties")} alt={isAr ? "حذاء المولود" : "Knitted baby booties"} className="absolute inset-0 w-full h-full object-cover opacity-35" />
                <div className="absolute inset-0 bg-[#163F68]/82" />
                <div className="relative z-10 p-5 sm:p-6 space-y-4">
                  <div className="text-center space-y-1">
                    <p className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase text-[#F5C77C]"><Send className="w-3.5 h-3.5" /><span>{isAr ? "طائرة التهاني" : "SEND A PAPER PLANE"}</span></p>
                    <h2 className="text-lg font-bold text-[#FAFCFF]">{isAr ? "أرسل تهنئة تطير إلى الغيوم" : "Fold a wish into a paper plane"}</h2>
                    <p className="inline-flex items-center gap-1 text-[10px] text-[#A8D8F0]"><Lock className="w-3 h-3" /><span>{isAr ? "الرسائل خاصة بحساب الوالدين فقط" : "Messages are private to parents"}</span></p>
                  </div>

                  {planeSent !== "idle" ? (
                    <div data-testid="la-plane-sent" className="rounded-2xl bg-[#F8EEDD] text-[#163F68] p-4 text-center space-y-1.5">
                      <Send className="w-6 h-6 text-[#936044] mx-auto" />
                      <p className="text-sm font-bold">{isAr ? "وصلت تهنئتك إلى عائلة الطيار الصغير" : "Your wish landed with Little Aviator's family"}</p>
                      <p className="text-[10px] text-[#936044]">
                        {planeSent === "live" ? (isAr ? "تم الحفظ في حساب الوالدين" : "Saved") : (isAr ? "معاينة محلية فقط" : "Preview only")}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSendPlane} className="space-y-2.5">
                      <input value={wishSender} onChange={(e) => setWishSender(e.target.value)} placeholder={isAr ? "اسمك (اختياري)" : "Your name (optional)"} className={inputClass} />
                      <textarea required rows={3} value={wishMessage} onChange={(e) => setWishMessage(e.target.value)} data-testid="la-wish-input" placeholder={isAr ? "اكتب تهنئتك الرقيقة للمولود ووالديه..." : "Write a wish for baby & parents..."} className={inputClass} />
                      <button type="submit" data-testid="la-wish-submit" className="w-full py-2.5 rounded-full bg-[#F5C77C] text-[#163F68] text-xs font-bold inline-flex items-center justify-center gap-1.5">
                        <Send className="w-3.5 h-3.5" />
                        <span>{isAr ? "اطوِ الورقة وأرسل التهنئة" : "Fold & Send Wish"}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* OPTIONAL LETTERS FOR THE FUTURE CAPSULE */}
          {data.enableCapsule && data.sections.showCapsule && (
            <section data-testid="la-memory-capsule" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#F8EEDD] text-[#163F68] border-2 border-[#936044]/50 p-5 sm:p-6 space-y-3 shadow-2xl">
                <div className="text-center space-y-1">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#936044] font-bold">{isAr ? "كبسولة الذكريات" : "LETTERS FOR THE FUTURE"}</p>
                  <h2 className="text-lg font-bold">{isAr ? "رسالة لك عندما تكبر" : "A letter for when you grow up"}</h2>
                  <p className="text-[10px] text-[#285A87]/80">
                    {isAr ? "تُحفظ الرسائل وفق سياسة الاحتفاظ الخاصة بالمنصة (ليست إرسالاً تلقائياً مستقبلياً)" : "Stored per platform retention policy (no automated future delivery promised)"}
                  </p>
                </div>
                {capsuleSent !== "idle" ? (
                  <p className="text-center text-xs font-bold text-[#936044]">
                    {capsuleSent === "live" ? (isAr ? "تم حفظ رسالتك في كبسولة الوالدين" : "Saved in parents' capsule") : (isAr ? "معاينة محلية للرسالة" : "Local preview saved")}
                  </p>
                ) : (
                  <form onSubmit={handleSendCapsule} className="space-y-2">
                    <input value={capsuleSender} onChange={(e) => setCapsuleSender(e.target.value)} placeholder={isAr ? "اسم المرسل" : "Sender name"} className={inputClass} />
                    <textarea required rows={2} value={capsuleMessage} onChange={(e) => setCapsuleMessage(e.target.value)} placeholder={isAr ? "اكتب نصيحة أو أمنية للمستقبل..." : "Write a message for the future..."} className={inputClass} />
                    <button type="submit" className="w-full py-2.5 rounded-full bg-[#936044] text-[#FAFCFF] text-xs font-bold">{isAr ? "حفظ في الكبسولة" : "Place in Capsule"}</button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* SCENE 08 — THE JOURNEY BEGINS FINALE (08-heart-sky.webp) */}
          <section data-testid="la-heart-finale" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#F8EEDD]/65 shadow-2xl min-h-[420px] flex items-end">
              <img src={getScene("heartSky")} alt={isAr ? "طائرة ترسم قلباً في السماء" : "Biplane sky heart contrail"} className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#163F68] via-[#163F68]/40 to-transparent" />
              <div className="relative z-10 w-full p-7 text-center space-y-2.5">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#FAFCFF]">{data.closingText}</h2>
                <p className="text-xs text-[#F5C77C]">{isAr ? `شكراً لمشاركتنا فرحة وصول ${data.babyName}` : `Thank you for celebrating ${data.babyName}`}</p>
                <div className="flex flex-wrap justify-center gap-2 pt-3">
                  <button type="button" onClick={handleReplay} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#285A87] border border-[#A8D8F0]/40 text-xs font-semibold">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isAr ? "إعادة المشاهدة" : "Replay"}</span>
                  </button>
                  <button type="button" onClick={handleShare} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5C77C] text-[#163F68] text-xs font-bold">
                    {copiedKey === "share" ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "share" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Lightbox */}
      {mounted && lightboxPhoto && createPortal(
        <div dir={dir} onClick={() => setLightboxPhoto(null)} className="fixed inset-0 z-[120] bg-black/88 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-[#163F68] border border-[#F5C77C]">
            <button type="button" onClick={() => setLightboxPhoto(null)} className="absolute top-3 end-3 p-2 rounded-full bg-[#163F68]/80"><X className="w-4 h-4" /></button>
            <img src={lightboxPhoto.src} alt={lightboxPhoto.caption} className="w-full max-h-[78vh] object-contain bg-black" />
          </div>
        </div>,
        document.body
      )}

      {/* Customizer Drawer */}
      {mounted && drawerOpen && createPortal(
        <div dir={dir} data-testid="la-customize-drawer" className="fixed inset-0 z-[110] flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#163F68] border-s border-[#A8D8F0]/40 flex flex-col">
            <div className="p-4 border-b border-[#A8D8F0]/25 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5C77C]">{isAr ? "تخصيص الطيار الصغير" : "Customize Little Aviator"}</h3>
              <button type="button" onClick={() => setDrawerOpen(false)} data-testid="la-close-drawer-btn" className="p-1.5 rounded-full bg-[#285A87]"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-4 border-b border-[#A8D8F0]/20 text-[11px] font-semibold">
              {[
                { id: "baby", ar: "المولود", en: "Baby" },
                { id: "mode", ar: "الوضع والخصوصية", en: "Mode" },
                { id: "reception", ar: "الاستقبال", en: "Event" },
                { id: "media", ar: "الألبوم", en: "Album" },
              ].map((t) => (
                <button key={t.id} type="button" data-testid={`la-tab-${t.id}`} onClick={() => setDrawerTab(t.id as typeof drawerTab)} className={`py-2.5 border-b-2 ${drawerTab === t.id ? "border-[#F5C77C] bg-[#285A87]" : "border-transparent text-[#A8D8F0]"}`}>
                  {isAr ? t.ar : t.en}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {drawerTab === "baby" && (
                <>
                  <input value={data.babyName} onChange={(e) => setData((p) => ({ ...p, babyName: e.target.value }))} placeholder={isAr ? "اسم المولود" : "Baby name"} className={inputClass} />
                  <select value={data.gender} onChange={(e) => setData((p) => ({ ...p, gender: e.target.value as LaBabyGender }))} className={inputClass}>
                    <option value="boy">{isAr ? "مولود ذكر (وصل)" : "Baby Boy"}</option>
                    <option value="girl">{isAr ? "مولودة أنثى (وصلت)" : "Baby Girl"}</option>
                    <option value="twins">{isAr ? "توائم (وصلا)" : "Twins"}</option>
                  </select>
                  <input value={data.familyName} onChange={(e) => setData((p) => ({ ...p, familyName: e.target.value }))} placeholder={isAr ? "اسم العائلة (اختياري)" : "Family name"} className={inputClass} />
                  <input value={data.parentsNames} onChange={(e) => setData((p) => ({ ...p, parentsNames: e.target.value }))} placeholder={isAr ? "اسم الأب والأم" : "Parents"} className={inputClass} />
                  <input type="date" value={data.birthDate} onChange={(e) => setData((p) => ({ ...p, birthDate: e.target.value }))} className={inputClass} />
                  <input type="time" value={data.birthTime} onChange={(e) => setData((p) => ({ ...p, birthTime: e.target.value }))} className={inputClass} />
                  <input value={data.birthCity} onChange={(e) => setData((p) => ({ ...p, birthCity: e.target.value }))} placeholder={isAr ? "مدينة الولادة" : "Birth city"} className={inputClass} />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={data.birthWeight} onChange={(e) => setData((p) => ({ ...p, birthWeight: e.target.value }))} placeholder={isAr ? "الوزن" : "Weight"} className={inputClass} />
                    <input value={data.birthLength} onChange={(e) => setData((p) => ({ ...p, birthLength: e.target.value }))} placeholder={isAr ? "الطول" : "Length"} className={inputClass} />
                  </div>
                  <select value={data.ageDisplayMode} onChange={(e) => setData((p) => ({ ...p, ageDisplayMode: e.target.value as LaAgeDisplayMode }))} className={inputClass}>
                    <option value="detailed">{isAr ? "عمر تفصيلي (يكشف ساعة الولادة)" : "Detailed age"}</option>
                    <option value="days_only">{isAr ? "الأيام فقط" : "Days only"}</option>
                    <option value="months_years">{isAr ? "أشهر وسنوات" : "Months & Years"}</option>
                    <option value="hidden">{isAr ? "إخفاء عداد العمر" : "Hide counter"}</option>
                  </select>
                </>
              )}
              {drawerTab === "mode" && (
                <>
                  <p className="font-bold text-[#F5C77C]">{isAr ? "نوع الاستخدام" : "Usage Mode"}</p>
                  {[
                    { id: "full", ar: "بشارة مولود مع دعوة استقبال", en: "Announcement + Reception" },
                    { id: "announcement_only", ar: "بشارة مولود فقط", en: "Announcement Only" },
                    { id: "reception_only", ar: "دعوة حفل استقبال فقط", en: "Reception Only" },
                  ].map((m) => (
                    <button key={m.id} type="button" data-testid={`la-mode-${m.id}`} onClick={() => setData((p) => ({ ...p, usageMode: m.id as LaUsageMode }))} className={`w-full text-start px-3 py-2.5 rounded-xl border font-semibold ${data.usageMode === m.id ? "bg-[#F5C77C] text-[#163F68] border-[#FAFCFF]" : "border-[#A8D8F0]/30"}`}>
                      {isAr ? m.ar : m.en}
                    </button>
                  ))}
                  <label className="flex items-center gap-2 pt-2"><input type="checkbox" checked={data.showBirthDetailsToGuests} onChange={(e) => setData((p) => ({ ...p, showBirthDetailsToGuests: e.target.checked }))} /><span>{isAr ? "إظهار تفاصيل الولادة للضيوف" : "Show birth details to guests"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.showBabyPhotoToGuests} onChange={(e) => setData((p) => ({ ...p, showBabyPhotoToGuests: e.target.checked }))} /><span>{isAr ? "إظهار صورة المولود للضيوف" : "Show baby photo to guests"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.allowGuestBookExport} onChange={(e) => setData((p) => ({ ...p, allowGuestBookExport: e.target.checked }))} /><span>{isAr ? "السماح للضيوف بتحميل دفتر التذكار" : "Allow guest book export"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.hideVideo} onChange={(e) => setData((p) => ({ ...p, hideVideo: e.target.checked }))} /><span>{isAr ? "إخفاء الفيديو الافتتاحي" : "Hide intro video"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.enableCapsule} onChange={(e) => setData((p) => ({ ...p, enableCapsule: e.target.checked }))} /><span>{isAr ? "تفعيل كبسولة الذكريات" : "Enable memory capsule"}</span></label>
                </>
              )}
              {drawerTab === "reception" && (
                <>
                  <input type="datetime-local" value={data.eventDate.slice(0, 16)} onChange={(e) => setData((p) => ({ ...p, eventDate: e.target.value ? `${e.target.value}:00.000Z` : p.eventDate }))} className={inputClass} />
                  <select value={data.timezone} onChange={(e) => setData((p) => ({ ...p, timezone: e.target.value }))} className={inputClass}>
                    {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                  <input value={data.venue} onChange={(e) => setData((p) => ({ ...p, venue: e.target.value }))} placeholder={isAr ? "القاعة" : "Venue"} className={inputClass} />
                  <input value={data.city} onChange={(e) => setData((p) => ({ ...p, city: e.target.value }))} placeholder={isAr ? "المدينة" : "City"} className={inputClass} />
                  <input value={data.mapUrl} onChange={(e) => setData((p) => ({ ...p, mapUrl: e.target.value }))} placeholder="Google Maps URL" className={inputClass} />
                  <div className="pt-2 border-t border-[#A8D8F0]/25 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#F5C77C]">{isAr ? "برنامج الاستقبال" : "Program"}</span>
                      <button type="button" onClick={() => setData((p) => ({ ...p, stations: [...p.stations, { id: `st-${Date.now()}`, title: isAr ? "محطة جديدة" : "Station", time: "21:00", visible: true }] }))} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#936044] text-[10px]"><Plus className="w-3 h-3" /><span>{isAr ? "إضافة" : "Add"}</span></button>
                    </div>
                    {data.stations.map((st, idx) => (
                      <div key={st.id} className="flex items-center gap-1">
                        <input value={st.title} onChange={(e) => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, title: e.target.value } : x) }))} className={`${inputClass} flex-1`} />
                        <input value={st.time} onChange={(e) => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, time: e.target.value } : x) }))} className={`${inputClass} w-14`} />
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, visible: !x.visible } : x) }))} className="p-1.5 rounded bg-[#285A87]">{st.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}</button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: moveItem(p.stations, idx, -1) }))} className="p-1.5 rounded bg-[#285A87]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.filter((x) => x.id !== st.id) }))} className="p-1.5 rounded bg-[#285A87]"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {drawerTab === "media" && (
                <>
                  <label className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#F5C77C] text-[#163F68] font-bold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{isAr ? "رفع صورة المولود للدفتر" : "Upload Baby Photo"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleBabyPhotoUpload(e.target.files?.[0])} />
                  </label>
                  <label className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#936044] text-[#FAFCFF] font-bold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{isAr ? "إضافة صورة لألبوم السفر" : "Add Travel Album Photo"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddAlbumPhoto(e.target.files?.[0])} />
                  </label>
                  {data.albumPhotos.map((ph, idx) => (
                    <div key={ph.id} className="flex items-center gap-2">
                      <img src={ph.src} alt="" className="w-9 h-9 rounded object-cover" />
                      <input value={ph.caption} onChange={(e) => setData((p) => ({ ...p, albumPhotos: p.albumPhotos.map((x) => x.id === ph.id ? { ...x, caption: e.target.value } : x) }))} className={`${inputClass} flex-1`} />
                      <button type="button" onClick={() => setData((p) => ({ ...p, albumPhotos: p.albumPhotos.map((x) => ({ ...x, isPrimary: x.id === ph.id })) }))} className="p-1.5 rounded bg-[#285A87]"><Star className="w-3 h-3" /></button>
                      <button type="button" onClick={() => setData((p) => ({ ...p, albumPhotos: moveItem(p.albumPhotos, idx, -1) }))} className="p-1.5 rounded bg-[#285A87]"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => setData((p) => ({ ...p, albumPhotos: p.albumPhotos.filter((x) => x.id !== ph.id) }))} className="p-1.5 rounded bg-[#285A87]"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  ))}
                  <p className="text-[10px] text-[#A8D8F0]">
                    {isAr ? "ملاحظة: لا توجد صور أطفال افتراضية، ورفع الفيديو عبر الخادم غير متاح حالياً (/api/v1/uploads للصور فقط)." : "No default baby photos. Server video upload API is not yet built."}
                  </p>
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
