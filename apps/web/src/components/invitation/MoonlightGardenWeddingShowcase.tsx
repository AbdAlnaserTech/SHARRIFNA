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
  Navigation,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Users,
  X,
  Film,
  Globe,
  Plus,
  ShieldCheck,
  Eye,
  EyeOff,
  Pencil,
  MessageCircle,
  CameraOff,
  Anchor,
  Flame,
  Maximize2,
  Moon,
  Mail,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface MoonlightGardenWeddingShowcaseProps {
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
  onRsvpConfirm?: () => void | Promise<void>;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

export type MgwPrivacyMode =
  | "all"
  | "groom_only"
  | "bride_only"
  | "custom_only"
  | "no_people";

type CropFocus = "center" | "top" | "bottom";

type SceneKey =
  | "lake"
  | "boatLetter"
  | "bride"
  | "groom"
  | "coupleBoat"
  | "crescentKosha"
  | "pearlCard"
  | "skyLanterns";

interface LakeStation {
  id: string;
  title: string;
  time: string;
}

interface ExtraPhoto {
  id: string;
  src: string;
  caption: string;
  crop: CropFocus;
}

interface MgwSections {
  showGallery: boolean;
  showLunar: boolean;
  showPearl: boolean;
  showJourney: boolean;
  showDock: boolean;
  showLanternRsvp: boolean;
}

interface MgwPersonalization {
  privacyMode: MgwPrivacyMode;
  brideName: string;
  groomName: string;
  brideFamily: string;
  groomFamily: string;
  guestName: string;
  showBasmala: boolean;
  basmalaText: string;
  boatMessage: string;
  openingPhrase: string;
  invitationText: string;
  date: string;
  hijriDate: string;
  weekdayText: string;
  time: string;
  receptionTime: string;
  zaffaTime: string;
  dinnerTime: string;
  timezone: string;
  city: string;
  venue: string;
  address: string;
  mapUrl: string;
  arrivalInstructions: string;
  showNoPhotoNotice: boolean;
  noPhotoNotice: string;
  extraNotes: string;
  closingHeading: string;
  allowCompanions: boolean;
  maxGuests: number;
  enableEffects: boolean;
  brideCaption: string;
  groomCaption: string;
  coupleCaption: string;
  sceneOverrides: Partial<Record<SceneKey, string>>;
  sceneCrops: Partial<Record<SceneKey, CropFocus>>;
  extraPhotos: ExtraPhoto[];
  journey: LakeStation[];
  sections: MgwSections;
}

interface RippleWave {
  id: number;
  x: number;
  y: number;
}

const MGW_BASE_KEY = "invailix:moonlight-garden-wedding:v1";

const MGW_ASSETS: Record<SceneKey, string> & { defaultVideo: string } = {
  lake: "/images/templates/moonlight-garden-wedding/01-lake.webp",
  boatLetter: "/images/templates/moonlight-garden-wedding/02-boat-letter.webp",
  bride: "/images/templates/moonlight-garden-wedding/03-bride.webp",
  groom: "/images/templates/moonlight-garden-wedding/04-groom.webp",
  coupleBoat: "/images/templates/moonlight-garden-wedding/05-couple-boat.webp",
  crescentKosha: "/images/templates/moonlight-garden-wedding/06-crescent-kosha.webp",
  pearlCard: "/images/templates/moonlight-garden-wedding/07-pearl-card.webp",
  skyLanterns: "/images/templates/moonlight-garden-wedding/08-sky-lanterns.webp",
  defaultVideo: "/videos/themes/reel_moonlight_garden_wedding.mp4",
};

const PRIVACY_OPTIONS: Array<{ id: MgwPrivacyMode; ar: string; en: string }> = [
  { id: "all", ar: "عرض جميع الصور", en: "Show All Photos" },
  { id: "groom_only", ar: "صورة العريس فقط", en: "Groom Only" },
  { id: "bride_only", ar: "صورة العروس فقط", en: "Bride Only" },
  { id: "custom_only", ar: "صور العميل الخاصة فقط", en: "Custom Photos Only" },
  { id: "no_people", ar: "دعوة بدون صور أشخاص", en: "No People Photos (Privacy)" },
];

const SCENE_LABELS: Array<{ key: SceneKey; ar: string; en: string }> = [
  { key: "lake", ar: "بحيرة القمر (البداية)", en: "Moonlit Lake" },
  { key: "boatLetter", ar: "القارب والرسالة", en: "Boat & Letter" },
  { key: "bride", ar: "صورة العروس", en: "Bride Portrait" },
  { key: "groom", ar: "صورة العريس", en: "Groom Portrait" },
  { key: "coupleBoat", ar: "العروسان في القارب", en: "Couple in Boat" },
  { key: "crescentKosha", ar: "الكوشة الهلالية", en: "Crescent Kosha" },
  { key: "pearlCard", ar: "بطاقة اللؤلؤ العاجية", en: "Pearl Card" },
  { key: "skyLanterns", ar: "سماء الفوانيس", en: "Sky of Lanterns" },
];

// Deterministic stars & rising wish lanterns (zero Math.random for hydration safety)
const STAR_POINTS = [
  { id: 1, x: 40, y: 24, r: 2.2 },
  { id: 2, x: 88, y: 42, r: 1.8 },
  { id: 3, x: 145, y: 20, r: 2.6 },
  { id: 4, x: 185, y: 54, r: 2.0 },
  { id: 5, x: 245, y: 26, r: 2.4 },
  { id: 6, x: 295, y: 46, r: 1.9 },
  { id: 7, x: 118, y: 74, r: 2.1 },
  { id: 8, x: 218, y: 76, r: 2.2 },
];

const FLOATING_LANTERNS = [
  { id: 1, left: 10, delay: 0.2, dur: 9.5, size: 12 },
  { id: 2, left: 26, delay: 1.4, dur: 11.2, size: 10 },
  { id: 3, left: 48, delay: 0.7, dur: 10.4, size: 14 },
  { id: 4, left: 72, delay: 1.9, dur: 11.8, size: 11 },
  { id: 5, left: 88, delay: 0.5, dur: 9.8, size: 13 },
];

const COMMON_TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/London",
  "UTC",
];

function cropPos(c?: CropFocus): string {
  if (c === "top") return "center top";
  if (c === "bottom") return "center bottom";
  return "center center";
}

function computeNameFont(name: string): string {
  const len = name.trim().length;
  if (len <= 8) return "clamp(1.85rem, 6.2vw, 2.7rem)";
  if (len <= 16) return "clamp(1.4rem, 4.8vw, 2.1rem)";
  return "clamp(1.15rem, 3.8vw, 1.6rem)";
}

function computeTargetEpochMs(dateIso: string, timeStr: string, timezone: string): number {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : "2027-11-26";
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "20:00";
  const [y, m, d] = safeDate.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  const approxUtc = Date.UTC(y || 2027, (m || 11) - 1, d || 26, hh || 20, mm || 0, 0);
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

function LunarPhaseOrb({ value, label, fillPct }: { value: string; label: string; fillPct: number }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] rounded-full border border-[#C9D8E8]/75 bg-[#030C19] shadow-[0_0_24px_rgba(169,214,236,0.22)] flex items-center justify-center overflow-hidden">
        {/* Decorative moon phase illumination gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(125deg, rgba(201,216,232,0.38) 0%, rgba(169,214,236,0.16) ${fillPct}%, rgba(3,12,25,0.92) ${Math.min(100, fillPct + 20)}%)`,
          }}
        />
        <span className="relative z-10 text-xl sm:text-2xl font-bold text-[#F8F8F5] tabular-nums drop-shadow">
          {value}
        </span>
      </div>
      <span className="text-[11px] font-semibold text-[#C9D8E8]">{label}</span>
    </div>
  );
}

export function MoonlightGardenWeddingShowcase({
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
  brideNameProp = null,
  groomNameProp = null,
  closingMessageAr = null,
  closingMessageEn = null,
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
}: MoonlightGardenWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const storageKey = useMemo(() => {
    const scope = (storageScope || "preview").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${MGW_BASE_KEY}:${scope}`;
  }, [storageScope]);

  const defaultDate = useMemo(() => {
    if (eventDate && /^\d{4}-\d{2}-\d{2}/.test(eventDate)) {
      return eventDate.split("T")[0] || "2027-11-26";
    }
    return "2027-11-26";
  }, [eventDate]);

  const defaultTime = useMemo(() => {
    if (eventDate && eventDate.includes("T")) {
      const part = eventDate.split("T")[1]?.slice(0, 5);
      if (part && /^\d{2}:\d{2}$/.test(part)) return part;
    }
    return "20:00";
  }, [eventDate]);

  const buildInitialData = useCallback((): MgwPersonalization => {
    return {
      privacyMode: "all",
      brideName: brideNameProp || (isAr ? "نورة" : "Noura"),
      groomName: groomNameProp || (isAr ? "سلمان" : "Salman"),
      brideFamily: isAr ? "آل منصور الكرام" : "Al Mansour Family",
      groomFamily: isAr ? "آل راشد الكرام" : "Al Rashid Family",
      guestName: guestNameProp || "",
      showBasmala: true,
      basmalaText: "بسم الله الرحمن الرحيم",
      boatMessage: isAr
        ? "في ليلة يضيئها القمر، نتشرف بدعوتكم لمشاركتنا فرحة العمر"
        : "Under the silver moonlight, join us in celebrating our forever night",
      openingPhrase: isAr
        ? "بكل محبة وهدوء، ندعوكم لتشريف حفل زفاف"
        : "With serenity and love, we invite you to the wedding of",
      invitationText:
        (isAr ? poemAr : poemEn) ||
        (isAr
          ? "على ضفاف البحيرة الهادئة وتحت ضوء القمر الفضي، تجتمع قلوبنا لنبدأ حكايتنا الجديدة بحضوركم الكريم."
          : "Beside the calm moonlit lake, our hearts gather beneath silver stars to begin our new chapter with you."),
      date: defaultDate,
      hijriDate: isAr ? "26 جمادى الآخرة 1449 هـ" : "26 Jumada II 1449 H",
      weekdayText: isAr ? "الجمعة" : "Friday",
      time: defaultTime,
      receptionTime: "19:30",
      zaffaTime: "21:15",
      dinnerTime: "22:15",
      timezone: timezone || "Asia/Riyadh",
      city: (isAr ? cityAr : cityEn) || (isAr ? "الرياض" : "Riyadh"),
      venue:
        (isAr ? venueAr : venueEn) ||
        (isAr ? "منتجع بحيرة القمر للاحتفالات" : "Moonlight Lake Garden Resort"),
      address: isAr ? "شمال الرياض · طريق الملك سلمان" : "North Riyadh · King Salman Rd",
      mapUrl: mapUrl || "https://www.google.com/maps/search/?api=1&query=North+Riyadh",
      arrivalInstructions:
        (isAr ? notesAr : notesEn) ||
        (isAr ? "الاستقبال عند مرسى البحيرة الرئيسي، مع خدمة عربات التوصيل." : "Welcome at the lakeside dock with golf-cart transfers."),
      showNoPhotoNotice: true,
      noPhotoNotice: isAr
        ? "حرصاً على خصوصية العائلتين، يُرجى عدم التصوير داخل الحفل."
        : "Kindly refrain from personal photography to honor family privacy.",
      extraNotes: (isAr ? hostsAr : hostsEn) || "",
      closingHeading:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr ? "وفي ليلة جمعنا فيها القمر اكتملت فرحتنا بوجودكم" : "On the night the moon united us, your presence completed our joy"),
      allowCompanions: true,
      maxGuests: 4,
      enableEffects: true,
      brideCaption: isAr ? "على مرسى الضوء" : "On the moonlit pier",
      groomCaption: isAr ? "ممر الفوانيس البيضاء" : "Lantern garden path",
      coupleCaption: isAr ? "رحلة العمر فوق الماء" : "Forever across the lake",
      sceneOverrides: customPhotoUrl ? { coupleBoat: customPhotoUrl } : {},
      sceneCrops: { bride: "top", groom: "top", coupleBoat: "top" },
      extraPhotos: [],
      journey: [
        { id: "l1", title: isAr ? "الاستقبال على المرسى" : "Dock Reception", time: "19:30" },
        { id: "l2", title: isAr ? "بداية الحفل" : "Ceremony Opening", time: "20:15" },
        { id: "l3", title: isAr ? "الزفة تحت القمر" : "Moonlit Zaffa", time: "21:15" },
        { id: "l4", title: isAr ? "مأدبة العشاء" : "Lakeside Dinner", time: "22:15" },
        { id: "l5", title: isAr ? "إطلاق الفوانيس والختام" : "Lantern Release", time: "23:30" },
      ],
      sections: {
        showGallery: true,
        showLunar: true,
        showPearl: true,
        showJourney: true,
        showDock: true,
        showLanternRsvp: true,
      },
    };
  }, [
    isAr,
    brideNameProp,
    groomNameProp,
    guestNameProp,
    poemAr,
    poemEn,
    defaultDate,
    defaultTime,
    timezone,
    cityAr,
    cityEn,
    venueAr,
    venueEn,
    mapUrl,
    notesAr,
    notesEn,
    hostsAr,
    hostsEn,
    closingMessageAr,
    closingMessageEn,
    customPhotoUrl,
  ]);

  const [data, setData] = useState<MgwPersonalization>(buildInitialData);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<"lake" | "boat" | "video" | "stars">("lake");
  const [ripples, setRipples] = useState<RippleWave[]>([]);
  const [boatOpened, setBoatOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [lanternModalOpen, setLanternModalOpen] = useState(false);
  const [lanternReleased, setLanternReleased] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; caption: string } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"names" | "details" | "privacy">("names");
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedLoc, setCopiedLoc] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [newStationTitle, setNewStationTitle] = useState("");
  const [newStationTime, setNewStationTime] = useState("22:45");
  const [editingStationId, setEditingStationId] = useState<string | null>(null);

  // RSVP state
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpConfirmed, setRsvpConfirmed] = useState(false);
  const [releasedGuestLabel, setReleasedGuestLabel] = useState<string | null>(null);

  const [nowMs, setNowMs] = useState<number | null>(null);
  const journeyContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rippleCounter = useRef(0);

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
        const parsed = JSON.parse(saved) as Partial<MgwPersonalization>;
        setData((prev) => ({
          ...prev,
          ...parsed,
          sections: { ...prev.sections, ...(parsed.sections || {}) },
          journey: Array.isArray(parsed.journey) ? parsed.journey : prev.journey,
          extraPhotos: Array.isArray(parsed.extraPhotos) ? parsed.extraPhotos : prev.extraPhotos,
        }));
      }
    } catch {
      // ignore corrupt storage
    }
  }, [storageKey, disableLocalDraftOverwrite]);

  useEffect(() => {
    if (disableLocalDraftOverwrite) setData(buildInitialData());
  }, [disableLocalDraftOverwrite, buildInitialData]);

  const updateData = useCallback(
    (patch: Partial<MgwPersonalization>) => {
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
    if (stage !== "stars") return;
    const onScroll = () => {
      const el = journeyContainerRef.current;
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

  // Privacy guards: NEVER load/render original couple photos or video when privacy hides people!
  const allowOriginalVideo = data.privacyMode === "all" && !customVideoUrl;
  const canPlayVideo = Boolean(customVideoUrl) || allowOriginalVideo;
  const activeVideoSrc = customVideoUrl || (allowOriginalVideo ? heroVideoUrl || MGW_ASSETS.defaultVideo : "");

  const showBride =
    data.privacyMode === "all" ||
    data.privacyMode === "bride_only" ||
    (data.privacyMode === "custom_only" && Boolean(data.sceneOverrides.bride));
  const showGroom =
    data.privacyMode === "all" ||
    data.privacyMode === "groom_only" ||
    (data.privacyMode === "custom_only" && Boolean(data.sceneOverrides.groom));
  const showCouple =
    data.privacyMode === "all" ||
    (data.privacyMode === "custom_only" && Boolean(data.sceneOverrides.coupleBoat));
  const showPeopleFinale =
    data.privacyMode === "all" ||
    (data.privacyMode === "custom_only" && Boolean(data.sceneOverrides.skyLanterns));

  const getScene = (k: SceneKey) => data.sceneOverrides[k] || MGW_ASSETS[k];

  // Touch the moonlit water → create live concentric ripple right where user touched!
  const handleWaterTouch = (e: React.MouseEvent<HTMLElement>) => {
    if (!data.enableEffects) {
      setStage("boat");
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    rippleCounter.current += 1;
    const id = rippleCounter.current;
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((w) => w.id !== id));
    }, 1100);
  };

  const handleOpenMoonReflection = () => {
    setStage("boat");
  };

  const handleOpenBoatLetter = () => {
    setBoatOpened(true);
    setVideoFailed(false);
    setTimeout(() => {
      if (canPlayVideo && activeVideoSrc) {
        setStage("video");
        setIsPlaying(true);
        requestAnimationFrame(() => {
          videoRef.current?.play().catch(() => setIsPlaying(false));
        });
      } else {
        setStage("stars");
      }
    }, 950);
  };

  const handleSkipToStars = () => {
    videoRef.current?.pause();
    setIsPlaying(false);
    setStage("stars");
  };

  const handleReplay = () => {
    if (!canPlayVideo) {
      setStage("lake");
      setBoatOpened(false);
      return;
    }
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

  const safeMapHref = useMemo(() => {
    if (data.mapUrl && /^https?:\/\//i.test(data.mapUrl)) return data.mapUrl;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${data.venue} ${data.city}`
    )}`;
  }, [data.mapUrl, data.venue, data.city]);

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
      setLanternModalOpen(false);
      if (rsvpChoice === "yes") {
        setLanternReleased(true);
        setReleasedGuestLabel(rsvpName.trim());
        setTimeout(() => setReleasedGuestLabel(null), 4500);
      }
    } catch {
      setRsvpError(
        isAr
          ? "تعذر تسجيل الرد حالياً. يرجى المحاولة مرة أخرى."
          : "Could not save your RSVP right now. Please try again."
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleCopy = async (txt: string, kind: "loc" | "link") => {
    try {
      await navigator.clipboard.writeText(txt);
      if (kind === "loc") {
        setCopiedLoc(true);
        setTimeout(() => setCopiedLoc(false), 2000);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${data.brideName} & ${data.groomName}`,
          text: data.openingPhrase,
          url: window.location.href,
        });
      } catch {
        // cancelled
      }
    } else {
      handleCopy(window.location.href, "link");
    }
  };

  const showTempNotice = (m: string) => {
    setNotice(m);
    setTimeout(() => setNotice(null), 2800);
  };

  const handleSceneUpload = async (key: SceneKey, file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ sceneOverrides: { ...data.sceneOverrides, [key]: url } });
      showTempNotice(isAr ? "تم تحديث صورة المشهد." : "Image updated.");
    } catch {
      showTempNotice(isAr ? "تعذر الرفع (4MB كحد أقصى)." : "Upload failed.");
    }
  };

  const handleAddExtraPhoto = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({
        extraPhotos: [
          ...data.extraPhotos,
          { id: `mgw-p-${Date.now()}`, src: url, caption: isAr ? "تحت ضوء القمر" : "Moonlit Memory", crop: "center" },
        ],
      });
      showTempNotice(isAr ? "أضيفت الصورة بنجاح." : "Photo added.");
    } catch {
      showTempNotice(isAr ? "تعذر الرفع (4MB كحد أقصى)." : "Upload failed.");
    }
  };

  const handleVideoUpload = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      showTempNotice(isAr ? "يرجى اختيار ملف فيديو صالح." : "Choose a valid video file.");
      return;
    }
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(URL.createObjectURL(file));
    setVideoFailed(false);
    showTempNotice(isAr ? "تم تعيين فيديو شخصي محلياً دون المساس بالأصل." : "Custom video set locally.");
  };

  const handleSaveStation = () => {
    if (!newStationTitle.trim()) return;
    if (editingStationId) {
      updateData({
        journey: data.journey.map((j) =>
          j.id === editingStationId ? { ...j, title: newStationTitle.trim(), time: newStationTime } : j
        ),
      });
      setEditingStationId(null);
    } else {
      updateData({
        journey: [...data.journey, { id: `l-${Date.now()}`, title: newStationTitle.trim(), time: newStationTime }],
      });
    }
    setNewStationTitle("");
  };

  const moveStation = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= data.journey.length) return;
    const copy = [...data.journey];
    const [m] = copy.splice(idx, 1);
    if (m) {
      copy.splice(nextIdx, 0, m);
      updateData({ journey: copy });
    }
  };

  const calligraphyFont = "var(--font-amiri), var(--font-cormorant), serif";
  const bodyFont = "var(--font-tajawal), var(--font-inter), sans-serif";
  const containerWidth = viewportMode === "tablet" ? "max-w-[780px] mx-auto" : "max-w-[560px] mx-auto";

  const clampedScroll = Math.min(Math.max(scrollRatio, 0), 1);
  const boatPosX = data.enableEffects ? Math.round(clampedScroll * 220) : 110;

  return (
    <div
      dir={dir}
      className="relative w-full min-h-[680px] bg-[#07182E] text-[#F8F8F5] overflow-x-hidden"
      style={{ fontFamily: bodyFont }}
    >
      <style>{`
        @keyframes mgw-ripple {
          0% { transform: translate(-50%, -50%) scale(0.2); opacity: 0.85; }
          100% { transform: translate(-50%, -50%) scale(4.5); opacity: 0; }
        }
        @keyframes mgw-boat-bob {
          0%, 100% { transform: translateY(0px) rotate(-0.6deg); }
          50% { transform: translateY(-7px) rotate(0.6deg); }
        }
        @keyframes mgw-lantern-rise {
          0% { transform: translateY(0px) scale(1); opacity: 0.9; }
          100% { transform: translateY(-180px) scale(0.72); opacity: 0; }
        }
        @keyframes mgw-star-twinkle {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
        @keyframes mgw-silver-ink {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .mgw-ripple-wave { animation: mgw-ripple 1.05s ease-out forwards; }
        .mgw-boat-float { animation: mgw-boat-bob 4.5s ease-in-out infinite; }
        .mgw-lantern-float { animation: mgw-lantern-rise linear infinite; }
        .mgw-twinkle { animation: mgw-star-twinkle 2.8s ease-in-out infinite; }
        .mgw-ink-reveal { animation: mgw-silver-ink 0.85s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .mgw-ripple-wave, .mgw-boat-float, .mgw-lantern-float, .mgw-twinkle, .mgw-ink-reveal {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* SCENE 01 — TOUCH THE MOON (01-lake.webp + INTERACTIVE RIPPLES)    */}
      {/* ================================================================= */}
      {stage === "lake" && (
        <section
          data-testid="mgw-moon-screen"
          onClick={handleWaterTouch}
          className="relative min-h-[100svh] flex flex-col items-center justify-between p-5 sm:p-8 overflow-hidden bg-[#030C19] cursor-pointer"
        >
          <img
            src={getScene("lake")}
            alt={isAr ? "بحيرة القمر الهادئة" : "Moonlit Lake Garden"}
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#030C19]/55 via-[#07182E]/25 to-[#030C19]/90" />

          {/* Expanding concentric water ripples at exact touch point */}
          {ripples.map((w) => (
            <span
              key={w.id}
              aria-hidden="true"
              className="mgw-ripple-wave pointer-events-none absolute w-24 h-24 rounded-full border border-[#C9D8E8]/85 z-20"
              style={{ left: w.x, top: w.y }}
            />
          ))}

          {/* Top Controls */}
          <div
            className="relative z-30 w-full max-w-3xl flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {onToggleLocale ? (
              <button type="button" onClick={() => onToggleLocale(isAr ? "en" : "ar")} className="px-3 py-1.5 rounded-full bg-[#07182E]/85 border border-[#C9D8E8]/55 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#A9D6EC]" />
                {isAr ? "EN" : "AR"}
              </button>
            ) : <span />}
            <button type="button" onClick={() => setDrawerOpen(true)} data-testid="mgw-open-customize-btn" className="px-3.5 py-1.5 rounded-full bg-[#07182E]/85 border border-[#C9D8E8]/65 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#A9D6EC]" />
              {isAr ? "تخصيص والخصوصية" : "Customize & Privacy"}
            </button>
          </div>

          {/* Center Poetic Copy & Keyboard-Accessible Moon CTA */}
          <div className="relative z-20 text-center max-w-sm mt-auto pb-8" onClick={(e) => e.stopPropagation()}>
            <Moon className="w-7 h-7 text-[#C9D8E8] mx-auto mb-3 opacity-90" strokeWidth={1.3} />
            {data.guestName && (
              <p className="text-xs text-[#A9D6EC] mb-1">
                {isAr ? `إلى ضيفنا العزيز ${data.guestName}` : `To our dear guest ${data.guestName}`}
              </p>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F8F5] leading-snug mb-5" style={{ fontFamily: calligraphyFont }}>
              {isAr ? "في هذه الليلة تبدأ حكايتنا" : "Tonight, Our Story Begins"}
            </h1>

            <button
              type="button"
              onClick={handleOpenMoonReflection}
              data-testid="mgw-touch-moon-btn"
              className="w-full py-3.5 px-7 rounded-full bg-[#C9D8E8]/95 hover:bg-[#F8F8F5] text-[#07182E] font-bold text-sm shadow-[0_10px_32px_rgba(169,214,236,0.35)] transition-colors cursor-pointer"
            >
              {isAr ? "المس انعكاس القمر" : "Touch the Moon Reflection"}
            </button>

            <button
              type="button"
              onClick={handleSkipToStars}
              className="mt-3.5 text-[11px] text-[#C9D8E8]/85 hover:text-[#F8F8F5] underline underline-offset-4"
            >
              {isAr ? "تخطي والانتقال إلى الدعوة" : "Skip straight to invitation"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* SCENE 02 — THE FLOATING BOAT LETTER (02-boat-letter.webp)         */}
      {/* ================================================================= */}
      {stage === "boat" && (
        <section
          data-testid="mgw-boat-screen"
          className="relative min-h-[100svh] flex flex-col items-center justify-center p-5 overflow-hidden bg-[#030C19]"
        >
          <img
            src={getScene("boatLetter")}
            alt={isAr ? "قارب رسالة البحيرة" : "Floating Boat Letter"}
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#030C19]/65 via-transparent to-[#030C19]/90" />

          <div className={`relative z-20 max-w-sm w-full text-center ${data.enableEffects ? "mgw-boat-float" : ""}`}>
            <div className="rounded-3xl bg-[#07182E]/85 border border-[#C9D8E8]/60 p-6 backdrop-blur-md shadow-2xl">
              <Mail className="w-7 h-7 text-[#A9D6EC] mx-auto mb-3" strokeWidth={1.4} />
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#A9D6EC] mb-2">
                THE FLOATING LETTER
              </p>
              <p className="text-base sm:text-lg font-medium text-[#F8F8F5] leading-relaxed mb-5" style={{ fontFamily: calligraphyFont }}>
                {data.boatMessage}
              </p>

              <button
                type="button"
                onClick={handleOpenBoatLetter}
                data-testid="mgw-open-boat-btn"
                className="w-full py-3 rounded-full bg-[#C9D8E8] text-[#07182E] font-bold text-sm hover:bg-[#F8F8F5] transition-colors cursor-pointer"
              >
                {boatOpened
                  ? isAr ? "جارٍ فتح الرسالة..." : "Opening Letter..."
                  : isAr ? "افتح رسالة البحيرة" : "Open the Floating Letter"}
              </button>
              <button type="button" onClick={handleSkipToStars} className="mt-3 text-[11px] text-[#C9D8E8]/80 underline">
                {isAr ? "تخطي الفيديو" : "Skip video"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* VIDEO STAGE (PRIVACY-AWARE)                                       */}
      {/* ================================================================= */}
      {stage === "video" && (
        <section data-testid="mgw-video-stage" className="relative min-h-[100svh] bg-[#030C19] flex flex-col items-center justify-center overflow-hidden">
          {!videoFailed && canPlayVideo ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={getScene("lake")}
              playsInline
              muted={isMuted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setStage("stars")}
              onError={() => setVideoFailed(true)}
              className="w-full h-full min-h-[100svh] object-cover"
            />
          ) : (
            <div className="relative w-full min-h-[100svh] flex items-center justify-center p-6 text-center">
              <img src={getScene("crescentKosha")} alt="Moonlight Garden" className="absolute inset-0 w-full h-full object-cover opacity-55" />
              <div className="relative z-10 max-w-sm rounded-3xl bg-[#07182E]/90 border border-[#C9D8E8]/55 p-6">
                <p className="text-sm mb-3">{isAr ? "تم الانتقال إلى حديقة القمر." : "Continuing to Moonlight Garden."}</p>
                <button type="button" onClick={handleSkipToStars} className="px-5 py-2.5 rounded-full bg-[#C9D8E8] text-[#07182E] text-xs font-bold">
                  {isAr ? "المتابعة" : "Continue"}
                </button>
              </div>
            </div>
          )}

          <div className="absolute bottom-6 inset-x-4 z-20 max-w-lg mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#07182E]/85 border border-[#C9D8E8]/50 px-4 py-2 backdrop-blur-md">
            <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) v.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false)); else { v.pause(); setIsPlaying(false); } }} className="px-3 py-1.5 rounded-full bg-[#164B50]/60 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#A9D6EC]" /> : <Play className="w-3.5 h-3.5 text-[#A9D6EC]" />}
              {isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
            </button>
            <button type="button" onClick={() => { const next = !isMuted; setIsMuted(next); if (videoRef.current) videoRef.current.muted = next; }} className="px-3 py-1.5 rounded-full bg-[#164B50]/60 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1">
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#A9D6EC]" /> : <Volume2 className="w-3.5 h-3.5 text-[#A9D6EC]" />}
              {isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
            </button>
            <button type="button" onClick={handleReplay} className="px-3 py-1.5 rounded-full bg-[#164B50]/60 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5 text-[#A9D6EC]" />
              {isAr ? "إعادة" : "Replay"}
            </button>
            <button type="button" onClick={handleSkipToStars} data-testid="mgw-video-skip" className="px-3.5 py-1.5 rounded-full bg-[#C9D8E8] text-[#07182E] text-xs font-bold flex items-center gap-1">
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MOONLIGHT JOURNEY CANVAS                                          */}
      {/* ================================================================= */}
      {stage === "stars" && (
        <div ref={journeyContainerRef} data-testid="mgw-journey-canvas" className="relative pb-14">
          {/* Contained Top Bar */}
          <header className="sticky top-0 z-40 bg-[#030C19]/92 border-b border-[#C9D8E8]/25 backdrop-blur-md">
            <div className={`${containerWidth} px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2`}>
              <div className="flex items-center gap-2 min-w-0">
                <Moon className="w-4 h-4 text-[#A9D6EC] shrink-0" strokeWidth={1.5} />
                <span className="text-xs font-semibold text-[#F8F8F5] truncate" style={{ fontFamily: calligraphyFont }}>
                  {data.brideName} {isAr ? "و" : "&"} {data.groomName}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={handleReplay} className="p-1.5 rounded-full border border-[#C9D8E8]/35 text-[#A9D6EC]">
                  <Film className="w-3.5 h-3.5" />
                </button>
                {onToggleLocale && (
                  <button type="button" onClick={() => onToggleLocale(isAr ? "en" : "ar")} className="px-2 py-1 rounded-full border border-[#C9D8E8]/35 text-[10px] font-bold">
                    {isAr ? "EN" : "AR"}
                  </button>
                )}
                <button type="button" onClick={() => setDrawerOpen(true)} data-testid="mgw-journey-customize-btn" className="px-2.5 py-1 rounded-full bg-[#C9D8E8] text-[#07182E] text-[10px] font-bold flex items-center gap-1">
                  <SlidersHorizontal className="w-3 h-3" />
                  {isAr ? "تخصيص" : "Edit"}
                </button>
              </div>
            </div>
          </header>

          {/* Privacy Active Banner */}
          {data.privacyMode !== "all" && (
            <div className={`${containerWidth} px-3 sm:px-4 pt-4`}>
              <div data-testid="mgw-privacy-active-banner" className="rounded-xl bg-[#164B50]/40 border border-[#A9D6EC]/50 px-4 py-2 text-[11px] text-[#A9D6EC] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{isAr ? `وضع الخصوصية: ${PRIVACY_OPTIONS.find((p) => p.id === data.privacyMode)?.ar}` : `Privacy: ${PRIVACY_OPTIONS.find((p) => p.id === data.privacyMode)?.en}`}</span>
              </div>
            </div>
          )}

          {/* SCENE 03 — WRITTEN IN THE STARS (CONSTELLATION NAMES) */}
          <section data-testid="mgw-constellation" className={`${containerWidth} px-3 sm:px-4 pt-6 pb-10`}>
            <div className="relative rounded-3xl overflow-hidden border border-[#C9D8E8]/35 bg-gradient-to-b from-[#030C19] via-[#07182E] to-[#164B50]/65 px-6 py-12 text-center shadow-2xl">
              <svg viewBox="0 0 340 96" aria-hidden="true" className="w-full h-24 mb-2 opacity-85">
                <polyline points="40,24 88,42 145,20 185,54 245,26 295,46" fill="none" stroke="#C9D8E8" strokeWidth="0.8" opacity="0.5" />
                <line x1="145" y1="20" x2="118" y2="74" stroke="#A9D6EC" strokeWidth="0.6" opacity="0.4" />
                <line x1="185" y1="54" x2="218" y2="76" stroke="#A9D6EC" strokeWidth="0.6" opacity="0.4" />
                {STAR_POINTS.map((s, idx) => (
                  <circle key={s.id} cx={s.x} cy={s.y} r={s.r} fill="#F8F8F5" className={data.enableEffects ? "mgw-twinkle" : ""} style={{ animationDelay: `${idx * 0.35}s` }} />
                ))}
              </svg>

              <p className="text-[10px] tracking-[0.28em] uppercase text-[#A9D6EC] mb-2">
                WRITTEN IN THE STARS
              </p>
              <p className="text-xs sm:text-sm text-[#C9D8E8] max-w-xs mx-auto leading-relaxed mb-5">
                {data.openingPhrase}
              </p>

              <div className="space-y-1 mgw-ink-reveal">
                <h2 className="font-bold text-[#F8F8F5] break-words" style={{ fontFamily: calligraphyFont, fontSize: computeNameFont(data.brideName) }}>
                  {data.brideName}
                </h2>
                <p className="text-xl text-[#A9D6EC]" style={{ fontFamily: calligraphyFont }}>
                  {isAr ? "و" : "&"}
                </p>
                <h2 className="font-bold text-[#F8F8F5] break-words" style={{ fontFamily: calligraphyFont, fontSize: computeNameFont(data.groomName) }}>
                  {data.groomName}
                </h2>
              </div>

              <div className="w-16 h-[1px] bg-[#C9D8E8]/50 mx-auto my-5" />
              <p className="text-xs text-[#A9D6EC] font-medium">{formattedDate}</p>
            </div>
          </section>

          {/* SCENE 04 — REFLECTIONS OF LOVE (PRIVACY-AWARE) */}
          {data.sections.showGallery && (showBride || showGroom || showCouple || data.extraPhotos.length > 0) && (
            <section data-testid="mgw-reflections-gallery" className={`${containerWidth} px-3 sm:px-4 pb-10 space-y-5`}>
              <div className="text-center">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#A9D6EC]">REFLECTIONS OF LOVE</p>
                <h3 className="text-xl font-bold text-[#F8F8F5] mt-1" style={{ fontFamily: calligraphyFont }}>
                  {isAr ? "حكايتنا على الماء" : "Stories Reflected in Water"}
                </h3>
              </div>

              {(showBride || showGroom) && (
                <div className={`grid gap-4 ${showBride && showGroom ? "grid-cols-2" : "grid-cols-1 max-w-[300px] mx-auto"}`}>
                  {showBride && (
                    <figure data-testid="mgw-bride-frame" className="rounded-3xl overflow-hidden border border-[#C9D8E8]/40 bg-[#030C19]">
                      <button type="button" onClick={() => setLightboxSrc({ src: getScene("bride"), caption: data.brideCaption })} className="relative block w-full cursor-pointer">
                        <img src={getScene("bride")} alt={data.brideName} className="w-full h-64 sm:h-72 object-cover" style={{ objectPosition: cropPos(data.sceneCrops.bride) }} />
                        <span className="absolute top-2 end-2 p-1 rounded-full bg-[#030C19]/70 text-[#C9D8E8]"><Maximize2 className="w-3 h-3" /></span>
                      </button>
                      <figcaption className="p-3 text-center">
                        <p className="text-sm font-bold text-[#F8F8F5]" style={{ fontFamily: calligraphyFont }}>{data.brideName}</p>
                        {data.brideCaption && <p className="text-[10px] text-[#A9D6EC] mt-0.5">{data.brideCaption}</p>}
                      </figcaption>
                    </figure>
                  )}
                  {showGroom && (
                    <figure data-testid="mgw-groom-frame" className="rounded-3xl overflow-hidden border border-[#C9D8E8]/40 bg-[#030C19]">
                      <button type="button" onClick={() => setLightboxSrc({ src: getScene("groom"), caption: data.groomCaption })} className="relative block w-full cursor-pointer">
                        <img src={getScene("groom")} alt={data.groomName} className="w-full h-64 sm:h-72 object-cover" style={{ objectPosition: cropPos(data.sceneCrops.groom) }} />
                        <span className="absolute top-2 end-2 p-1 rounded-full bg-[#030C19]/70 text-[#C9D8E8]"><Maximize2 className="w-3 h-3" /></span>
                      </button>
                      <figcaption className="p-3 text-center">
                        <p className="text-sm font-bold text-[#F8F8F5]" style={{ fontFamily: calligraphyFont }}>{data.groomName}</p>
                        {data.groomCaption && <p className="text-[10px] text-[#A9D6EC] mt-0.5">{data.groomCaption}</p>}
                      </figcaption>
                    </figure>
                  )}
                </div>
              )}

              {showCouple && (
                <figure data-testid="mgw-couple-frame" className="rounded-3xl overflow-hidden border border-[#A9D6EC]/50 bg-[#030C19] shadow-2xl">
                  <img src={getScene("coupleBoat")} alt={`${data.brideName} & ${data.groomName}`} className="w-full h-96 object-cover" style={{ objectPosition: cropPos(data.sceneCrops.coupleBoat) }} />
                  {data.coupleCaption && <figcaption className="py-3 text-center text-xs text-[#C9D8E8]">{data.coupleCaption}</figcaption>}
                </figure>
              )}

              {data.extraPhotos.map((p) => (
                <figure key={p.id} className="rounded-3xl overflow-hidden border border-[#C9D8E8]/35 bg-[#030C19]">
                  <img src={p.src} alt={p.caption} className="w-full h-72 object-cover" style={{ objectPosition: cropPos(p.crop) }} />
                  <figcaption className="py-2 text-center text-xs text-[#A9D6EC]">{p.caption}</figcaption>
                </figure>
              ))}
            </section>
          )}

          {/* SCENE 05 — THE LUNAR COUNTDOWN (06-crescent-kosha.webp) */}
          {data.sections.showLunar && (
            <section data-testid="mgw-lunar-countdown" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl overflow-hidden border border-[#C9D8E8]/45 bg-[#030C19] shadow-2xl">
                <img src={getScene("crescentKosha")} alt={isAr ? "الكوشة الهلالية فوق البحيرة" : "Crescent Kosha"} className="w-full h-[410px] object-cover opacity-70" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#030C19]/95 via-[#07182E]/50 to-[#030C19]/55" />
                <div className="absolute inset-x-4 bottom-6 text-center">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#A9D6EC] mb-4">
                    {isAr ? "حتى تكتمل فرحتنا" : "UNTIL OUR JOY IS FULL"}
                  </p>
                  {countdown.done ? (
                    <p className="text-lg font-bold text-[#F8F8F5]" style={{ fontFamily: calligraphyFont }}>
                      {isAr ? "اكتمل القمر وبدأت ليلتنا!" : "The Moon Is Full — Welcome!"}
                    </p>
                  ) : (
                    <div className="flex items-center justify-center gap-2 sm:gap-3" dir="ltr">
                      <LunarPhaseOrb value={countdown.days} label={isAr ? "الأيام" : "DAYS"} fillPct={78} />
                      <LunarPhaseOrb value={countdown.hours} label={isAr ? "الساعات" : "HRS"} fillPct={62} />
                      <LunarPhaseOrb value={countdown.minutes} label={isAr ? "الدقائق" : "MIN"} fillPct={46} />
                      <LunarPhaseOrb value={countdown.seconds} label={isAr ? "الثواني" : "SEC"} fillPct={32} />
                    </div>
                  )}
                  <p className="text-[10px] text-[#C9D8E8]/70 mt-3">{formattedDate} ({data.timezone})</p>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 06 — THE PEARL INVITATION (07-pearl-card.webp, PEARL SILK FRAME) */}
          {data.sections.showPearl && (
            <section data-testid="mgw-pearl-card" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="relative rounded-3xl bg-[#030C19] border border-[#C9D8E8]/45 shadow-2xl overflow-hidden">
                <img
                  src={getScene("pearlCard")}
                  alt={isAr ? "بطاقة الدعوة اللؤلؤية" : "Pearl invitation card"}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-[#030C19]/15" />
                <div className="relative z-10 py-14 px-9 sm:py-16 sm:px-14">
                  <div className="rounded-2xl bg-[#F8F8F5]/95 backdrop-blur-[1px] text-[#07182E] border-2 border-[#C9D8E8] shadow-xl p-5 sm:p-7 text-center space-y-3">
                    {data.showBasmala && data.basmalaText && (
                      <p className="text-sm font-bold text-[#164B50]" style={{ fontFamily: calligraphyFont }}>
                        {data.basmalaText}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-[#164B50]">{data.invitationText}</p>
                    {(data.groomFamily || data.brideFamily) && (
                      <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#C9D8E8]">
                        <div>
                          <p className="text-[10px] text-[#164B50]/80">{isAr ? "عائلة العريس" : "Groom's Family"}</p>
                          <p className="font-bold">{data.groomFamily}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#164B50]/80">{isAr ? "عائلة العروس" : "Bride's Family"}</p>
                          <p className="font-bold">{data.brideFamily}</p>
                        </div>
                      </div>
                    )}
                    <p className="text-2xl font-bold text-[#07182E] py-2" style={{ fontFamily: calligraphyFont }}>
                      {data.brideName} <span className="text-[#164B50]">{isAr ? "و" : "&"}</span> {data.groomName}
                    </p>
                    <div className="text-xs space-y-1.5 border-y border-[#C9D8E8] py-3">
                      <p className="font-bold">{formattedDate}</p>
                      {data.hijriDate && <p className="text-[#164B50]">{data.hijriDate}</p>}
                      <p>{data.venue} — {data.city}</p>
                      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-1 text-[11px]">
                        {data.receptionTime && <span>{isAr ? `الاستقبال: ${data.receptionTime}` : `Reception: ${data.receptionTime}`}</span>}
                        {data.zaffaTime && <span>{isAr ? `الزفة: ${data.zaffaTime}` : `Zaffa: ${data.zaffaTime}`}</span>}
                        {data.dinnerTime && <span>{isAr ? `العشاء: ${data.dinnerTime}` : `Dinner: ${data.dinnerTime}`}</span>}
                      </div>
                    </div>
                    {data.showNoPhotoNotice && data.noPhotoNotice && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#164B50] bg-[#E8F1F5] px-3 py-1 rounded-full">
                        <CameraOff className="w-3.5 h-3.5" />
                        <span>{data.noPhotoNotice}</span>
                      </p>
                    )}
                    {data.extraNotes && <p className="text-[11px] text-[#07182E]/80">{data.extraNotes}</p>}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 07 — THE LAKE JOURNEY (WINDING WATERWAY + BOAT) */}
          {data.sections.showJourney && data.journey.length > 0 && (
            <section data-testid="mgw-lake-journey" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#030C19] border border-[#C9D8E8]/35 p-5 shadow-2xl">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#A9D6EC] text-center">THE LAKE JOURNEY</p>
                <h3 className="text-xl font-bold text-center text-[#F8F8F5] mt-1 mb-4" style={{ fontFamily: calligraphyFont }}>
                  {isAr ? "محطات الليلة" : "Evening Stations"}
                </h3>

                {/* Scroll-driven boat on SVG waterway */}
                <svg viewBox="0 0 340 66" className="w-full h-16 mb-4" role="img" aria-label="Lake journey boat">
                  <path d="M 16 40 Q 95 16, 170 42 T 324 34" fill="none" stroke="#164B50" strokeWidth="8" strokeLinecap="round" />
                  <path d="M 16 40 Q 95 16, 170 42 T 324 34" fill="none" stroke="#A9D6EC" strokeWidth="1.4" strokeDasharray="5 5" opacity="0.7" />
                  <g transform={`translate(${18 + boatPosX}, ${28})`} style={{ transition: "transform 280ms ease-out" }}>
                    <polygon points="0,8 28,8 22,17 6,17" fill="#F8F8F5" />
                    <circle cx="14" cy="4" r="3" fill="#A9D6EC" />
                  </g>
                </svg>

                <div className="space-y-2.5">
                  {data.journey.map((st) => (
                    <div key={st.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[#07182E] border border-[#A9D6EC]/25 px-4 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Flame className="w-3.5 h-3.5 text-[#A9D6EC] shrink-0" />
                        <span className="text-sm font-semibold text-[#F8F8F5] truncate">{st.title}</span>
                      </div>
                      <span className="text-xs font-mono text-[#C9D8E8] shrink-0">{st.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* THE ARRIVAL DOCK (MAP & CALENDAR) */}
          {data.sections.showDock && (
            <section data-testid="mgw-arrival-dock" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#164B50]/35 border border-[#C9D8E8]/40 p-6 text-center shadow-2xl">
                <Anchor className="w-6 h-6 text-[#A9D6EC] mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#A9D6EC] mb-1">THE ARRIVAL DOCK</p>
                <h4 className="text-lg font-bold text-[#F8F8F5]">{data.venue}</h4>
                <p className="text-xs text-[#C9D8E8] mt-1">{data.address}</p>
                {data.arrivalInstructions && (
                  <p className="text-[11px] text-[#A9D6EC]/85 mt-1">{data.arrivalInstructions}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
                  <a href={safeMapHref} target="_blank" rel="noopener noreferrer" data-testid="mgw-map-link" className="py-3 rounded-full bg-[#C9D8E8] text-[#07182E] text-xs font-bold flex items-center justify-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isAr ? "فتح Google Maps" : "Open Google Maps"}</span>
                  </a>
                  <button type="button" onClick={() => handleCopy(`${data.venue} — ${data.address}`, "loc")} className="py-3 rounded-full bg-[#07182E] border border-[#C9D8E8]/50 text-[#F8F8F5] text-xs font-semibold flex items-center justify-center gap-1.5">
                    {copiedLoc ? <Check className="w-3.5 h-3.5 text-[#A9D6EC]" /> : <Copy className="w-3.5 h-3.5 text-[#A9D6EC]" />}
                    <span>{copiedLoc ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الموقع" : "Copy Location"}</span>
                  </button>
                </div>
                <div className="mt-3 flex justify-center">
                  <AddToCalendar
                    title={`${data.brideName} & ${data.groomName}`}
                    description={data.invitationText}
                    location={`${data.venue} - ${data.city}`}
                    startDateTime={calendarStartIso}
                  />
                </div>
              </div>
            </section>
          )}

          {/* SCENE 13 — THE WISH LANTERN RSVP */}
          {data.sections.showLanternRsvp && (
            <section data-testid="mgw-wish-lantern" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-gradient-to-b from-[#030C19] to-[#164B50]/55 border border-[#A9D6EC]/45 p-7 text-center shadow-2xl">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#A9D6EC] mb-2">THE WISH LANTERN</p>
                <h4 className="text-xl font-bold text-[#F8F8F5] mb-4" style={{ fontFamily: calligraphyFont }}>
                  {isAr ? "أضيء ليلتنا بحضورك" : "Light Up Our Night With Your Presence"}
                </h4>

                {/* Interactive Floating Wish Lantern */}
                <button
                  type="button"
                  onClick={() => setLanternModalOpen(true)}
                  data-testid="mgw-lantern-trigger"
                  className={`mx-auto mb-4 w-24 h-28 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    lanternReleased
                      ? "bg-[#F8F8F5]/25 border-[#F8F8F5] shadow-[0_0_40px_rgba(248,248,245,0.55)]"
                      : "bg-[#07182E]/85 border-[#A9D6EC]/70 hover:border-[#F8F8F5] shadow-[0_0_24px_rgba(169,214,236,0.3)]"
                  } ${data.enableEffects ? "mgw-boat-float" : ""}`}
                >
                  <Flame className={`w-7 h-7 ${lanternReleased ? "text-[#F8F8F5]" : "text-[#A9D6EC]"}`} />
                  <span className="text-[10px] font-bold text-[#F8F8F5]">
                    {rsvpConfirmed ? (isAr ? "مُضيء" : "LIT") : isAr ? "المسني" : "Tap"}
                  </span>
                </button>

                {rsvpConfirmed ? (
                  <div data-testid="mgw-rsvp-confirmed" className="space-y-1.5">
                    <p className="text-sm font-bold text-[#F8F8F5]">
                      {rsvpChoice === "yes"
                        ? isAr ? "أضأت ليلتنا بحضورك · بانتظارك بكل حب" : "You lit up our night — awaiting you with love"
                        : isAr ? "نقدّر إبلاغنا ونشكرك على مشاعرك الطيبة" : "Thank you for your warm wishes"}
                    </p>
                    {releasedGuestLabel && rsvpChoice === "yes" && (
                      <p className="text-xs text-[#A9D6EC]">{releasedGuestLabel}</p>
                    )}
                    {!onRsvpConfirm && (
                      <p className="text-[10px] text-[#C9D8E8]/70">
                        {isAr ? "ملاحظة: وضع المعاينة محلي فقط حتى نشر الدعوة وربطها بقاعدة البيانات." : "Preview mode is local until published."}
                      </p>
                    )}
                    <button type="button" onClick={() => setLanternModalOpen(true)} className="text-[11px] underline text-[#A9D6EC]">
                      {isAr ? "تعديل الرد" : "Edit RSVP"}
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setLanternModalOpen(true)} className="px-6 py-2.5 rounded-full bg-[#C9D8E8] text-[#07182E] text-xs font-bold cursor-pointer">
                    {isAr ? "تأكيد الحضور وإطلاق الفانوس" : "RSVP & Release Lantern"}
                  </button>
                )}
              </div>
            </section>
          )}

          {/* FINALE — A SKY FULL OF WISHES (08-sky-lanterns.webp OR CRESCENT KOSHA) */}
          <section data-testid="mgw-sky-finale" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-3xl overflow-hidden border border-[#C9D8E8]/45 bg-[#030C19] shadow-2xl">
              <img
                src={showPeopleFinale ? getScene("skyLanterns") : getScene("crescentKosha")}
                alt={showPeopleFinale ? (isAr ? "سماء الأمنيات" : "Sky Full of Wishes") : (isAr ? "الكوشة الهلالية" : "Crescent Kosha")}
                className="w-full h-[460px] object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#030C19]/85 via-transparent to-[#030C19]/90" />

              {data.enableEffects && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
                  {FLOATING_LANTERNS.map((l) => (
                    <span
                      key={l.id}
                      className="mgw-lantern-float absolute bottom-20 rounded-md bg-[#F8F8F5]/80 shadow-[0_0_12px_rgba(248,248,245,0.75)]"
                      style={{
                        left: `${l.left}%`,
                        width: `${l.size}px`,
                        height: `${l.size * 1.25}px`,
                        animationDuration: `${l.dur}s`,
                        animationDelay: `${l.delay}s`,
                      }}
                    />
                  ))}
                </div>
              )}

              <div className="absolute top-8 inset-x-6 text-center z-10">
                <p className="text-lg sm:text-xl font-bold text-[#F8F8F5] leading-snug" style={{ fontFamily: calligraphyFont }}>
                  {data.closingHeading}
                </p>
                <p className="text-sm font-semibold text-[#A9D6EC] mt-2" style={{ fontFamily: calligraphyFont }}>
                  {data.brideName} {isAr ? "و" : "&"} {data.groomName}
                </p>
              </div>

              <div className="absolute bottom-5 inset-x-4 text-center z-10">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${data.brideName} & ${data.groomName} — ${formattedDate}`)}`} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#25D366] text-[#0b2a14] text-xs font-bold flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {isAr ? "واتساب" : "WhatsApp"}
                  </a>
                  <button type="button" onClick={handleShare} className="px-3.5 py-2 rounded-full bg-[#C9D8E8] text-[#07182E] text-xs font-bold flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5" />
                    {isAr ? "مشاركة" : "Share"}
                  </button>
                  <button type="button" onClick={() => handleCopy(window.location.href, "link")} className="px-3.5 py-2 rounded-full bg-[#07182E]/85 border border-[#C9D8E8]/50 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1">
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[#A9D6EC]" /> : <Copy className="w-3.5 h-3.5 text-[#A9D6EC]" />}
                    {copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ" : "Copy"}
                  </button>
                  <button type="button" onClick={handleReplay} className="px-3.5 py-2 rounded-full bg-[#07182E]/85 border border-[#C9D8E8]/50 text-[#F8F8F5] text-xs font-semibold flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5 text-[#A9D6EC]" />
                    {isAr ? "إعادة" : "Replay"}
                  </button>
                </div>
                <p className="mt-3 text-[10px] tracking-[0.26em] uppercase text-[#C9D8E8]/80">
                  INVAILIX · MOONLIGHT GARDEN
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* WISH LANTERN RSVP MODAL */}
      {mounted &&
        lanternModalOpen &&
        createPortal(
          <div dir={dir} data-testid="mgw-rsvp-modal" className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setLanternModalOpen(false)}>
            <div className="w-full max-w-sm rounded-3xl bg-[#07182E] border border-[#C9D8E8]/60 p-6 text-[#F8F8F5] shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold" style={{ fontFamily: calligraphyFont }}>
                  {isAr ? "أضيء ليلتنا بحضورك" : "Light Up Our Night"}
                </h4>
                <button type="button" onClick={() => setLanternModalOpen(false)} className="p-1.5 rounded-full bg-[#164B50]/50"><X className="w-4 h-4" /></button>
              </div>

              <form onSubmit={handleRsvpSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setRsvpChoice("yes")} data-testid="mgw-rsvp-yes" className={`py-2.5 rounded-full border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${rsvpChoice === "yes" ? "bg-[#C9D8E8] text-[#07182E] border-[#C9D8E8]" : "bg-[#030C19] text-[#F8F8F5] border-[#C9D8E8]/40"}`}>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isAr ? "سأحضر" : "Attending"}</span>
                  </button>
                  <button type="button" onClick={() => setRsvpChoice("no")} data-testid="mgw-rsvp-no" className={`py-2.5 rounded-full border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${rsvpChoice === "no" ? "bg-[#164B50] text-[#F8F8F5] border-[#A9D6EC]" : "bg-[#030C19] text-[#F8F8F5] border-[#C9D8E8]/40"}`}>
                    <X className="w-4 h-4" />
                    <span>{isAr ? "أعتذر" : "Declining"}</span>
                  </button>
                </div>

                <input type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسم المدعو الكريم" : "Your Full Name"} className="w-full rounded-xl bg-[#030C19] border border-[#C9D8E8]/45 px-3.5 py-2.5 text-sm text-[#F8F8F5]" />

                {rsvpChoice === "yes" && data.allowCompanions && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#A9D6EC]" />
                    <select value={rsvpGuests} onChange={(e) => setRsvpGuests(Number(e.target.value))} className="flex-1 rounded-xl bg-[#030C19] border border-[#C9D8E8]/45 px-3 py-2 text-sm">
                      {Array.from({ length: Math.max(1, data.maxGuests) }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} {isAr ? (n === 1 ? "ضيف" : "ضيوف") : n === 1 ? "Guest" : "Guests"}</option>
                      ))}
                    </select>
                  </div>
                )}

                <textarea rows={2} value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} placeholder={isAr ? "رسالة تهنئة اختيارية..." : "Optional wish..."} className="w-full rounded-xl bg-[#030C19] border border-[#C9D8E8]/45 px-3.5 py-2 text-sm" />
                {rsvpError && <p className="text-xs text-red-400">{rsvpError}</p>}

                <button type="submit" disabled={!rsvpChoice || rsvpSubmitting} data-testid="mgw-rsvp-submit" className="w-full py-3 rounded-full bg-[#C9D8E8] text-[#07182E] text-xs font-bold disabled:opacity-45 flex items-center justify-center gap-1.5 cursor-pointer">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{rsvpSubmitting ? (isAr ? "جارٍ الإطلاق..." : "Releasing...") : isAr ? "تأكيد وإطلاق الفانوس" : "Confirm & Release"}</span>
                </button>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* CUSTOMIZER & PRIVACY DRAWER */}
      {mounted &&
        drawerOpen &&
        createPortal(
          <div dir={dir} data-testid="mgw-customize-drawer" className="fixed inset-0 z-[100] flex justify-end bg-black/75 backdrop-blur-sm" onClick={() => setDrawerOpen(false)}>
            <div className="w-full max-w-md bg-[#030C19] text-[#F8F8F5] h-full overflow-y-auto border-s border-[#C9D8E8]/45 p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[#C9D8E8]/25 pb-3 mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#C9D8E8]">{isAr ? "تخصيص تحت ضوء القمر" : "Customize Moonlight Garden"}</h3>
                  <p className="text-[11px] text-[#A9D6EC]/80">{isAr ? "مستقل لكل عميل · يشمل خصوصية الصور" : "Isolated & privacy-aware"}</p>
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-full bg-[#07182E] border border-[#C9D8E8]/40"><X className="w-4 h-4" /></button>
              </div>

              {notice && <div className="mb-3 rounded-xl bg-[#164B50]/60 border border-[#A9D6EC] px-3 py-2 text-xs">{notice}</div>}

              <div className="grid grid-cols-3 gap-1.5 mb-4 text-[11px]">
                {(["names", "details", "privacy"] as const).map((tab) => (
                  <button key={tab} type="button" onClick={() => setDrawerTab(tab)} className={`py-2 rounded-full font-bold border ${drawerTab === tab ? "bg-[#C9D8E8] text-[#07182E] border-[#C9D8E8]" : "bg-[#07182E] text-[#F8F8F5] border-[#C9D8E8]/30"}`}>
                    {tab === "names" ? (isAr ? "الأسماء والمحطات" : "Names") : tab === "details" ? (isAr ? "التفاصيل" : "Details") : isAr ? "الخصوصية والوسائط" : "Privacy"}
                  </button>
                ))}
              </div>

              {drawerTab === "names" && (
                <div className="space-y-3 text-xs pb-8">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "اسم العروس" : "Bride"}</label>
                      <input type="text" value={data.brideName} onChange={(e) => updateData({ brideName: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "اسم العريس" : "Groom"}</label>
                      <input type="text" value={data.groomName} onChange={(e) => updateData({ groomName: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "عائلة العروس" : "Bride Family"}</label>
                      <input type="text" value={data.brideFamily} onChange={(e) => updateData({ brideFamily: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "عائلة العريس" : "Groom Family"}</label>
                      <input type="text" value={data.groomFamily} onChange={(e) => updateData({ groomFamily: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "اسم المدعو" : "Guest Name"}</label>
                    <input type="text" value={data.guestName} onChange={(e) => updateData({ guestName: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "نص الدعوة" : "Invitation Text"}</label>
                    <textarea rows={2} value={data.invitationText} onChange={(e) => updateData({ invitationText: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "محطات الليلة" : "Lake Stations"}</label>
                    <div className="flex gap-1.5 mb-2">
                      <input type="text" value={newStationTitle} onChange={(e) => setNewStationTitle(e.target.value)} placeholder={isAr ? "محطة..." : "Station..."} className="flex-1 rounded-lg bg-[#07182E] border border-[#C9D8E8]/35 px-2.5 py-1.5" />
                      <input type="time" value={newStationTime} onChange={(e) => setNewStationTime(e.target.value)} className="rounded-lg bg-[#07182E] border border-[#C9D8E8]/35 px-2 py-1.5" />
                      <button type="button" onClick={handleSaveStation} className="px-3 rounded-lg bg-[#C9D8E8] text-[#07182E] font-bold"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                    {data.journey.map((j, i) => (
                      <div key={j.id} className="flex items-center justify-between gap-1.5 bg-[#07182E] px-2.5 py-1.5 rounded-lg mb-1.5 border border-[#C9D8E8]/20">
                        <span className="truncate flex-1">{j.title}</span>
                        <span className="text-[#A9D6EC] font-mono">{j.time}</span>
                        <button type="button" onClick={() => moveStation(i, -1)} className="text-[#C9D8E8]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => moveStation(i, 1)} className="text-[#C9D8E8]"><ArrowDown className="w-3 h-3" /></button>
                        <button type="button" onClick={() => { setEditingStationId(j.id); setNewStationTitle(j.title); setNewStationTime(j.time); }} className="text-[#A9D6EC]"><Pencil className="w-3 h-3" /></button>
                        <button type="button" onClick={() => updateData({ journey: data.journey.filter((x) => x.id !== j.id) })} className="text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {drawerTab === "details" && (
                <div className="space-y-3 text-xs pb-8">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "التاريخ" : "Date"}</label>
                      <input type="date" value={data.date} onChange={(e) => updateData({ date: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "الوقت" : "Time"}</label>
                      <input type="time" value={data.time} onChange={(e) => updateData({ time: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "التاريخ الهجري" : "Hijri"}</label>
                      <input type="text" value={data.hijriDate} onChange={(e) => updateData({ hijriDate: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
                      <select value={data.timezone} onChange={(e) => updateData({ timezone: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2">
                        {COMMON_TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "المكان" : "Venue"}</label>
                    <input type="text" value={data.venue} onChange={(e) => updateData({ venue: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "العنوان" : "Address"}</label>
                    <input type="text" value={data.address} onChange={(e) => updateData({ address: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "رابط Google Maps" : "Maps URL"}</label>
                    <input type="url" value={data.mapUrl} onChange={(e) => updateData({ mapUrl: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#A9D6EC] mb-1 font-bold">{isAr ? "الرسالة الختامية" : "Closing Message"}</label>
                    <input type="text" value={data.closingHeading} onChange={(e) => updateData({ closingHeading: e.target.value })} className="w-full rounded-xl bg-[#07182E] border border-[#C9D8E8]/35 px-3 py-2" />
                  </div>
                </div>
              )}

              {drawerTab === "privacy" && (
                <div className="space-y-4 text-xs pb-8">
                  <div className="p-3.5 rounded-2xl bg-[#07182E] border border-[#A9D6EC]/45 space-y-2">
                    <p className="font-bold text-[#C9D8E8] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#A9D6EC]" />
                      {isAr ? "خصوصية الأعراس السعودية" : "Privacy Mode"}
                    </p>
                    {PRIVACY_OPTIONS.map((m) => (
                      <button key={m.id} type="button" data-testid={`mgw-privacy-${m.id}`} onClick={() => updateData({ privacyMode: m.id })} className={`w-full text-start px-3 py-2 rounded-xl border font-semibold ${data.privacyMode === m.id ? "bg-[#C9D8E8] text-[#07182E] border-[#C9D8E8]" : "bg-[#030C19] text-[#F8F8F5] border-[#C9D8E8]/25"}`}>
                        {isAr ? m.ar : m.en}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#07182E] border border-[#C9D8E8]/55 font-bold cursor-pointer">
                    <Film className="w-3.5 h-3.5 text-[#A9D6EC]" />
                    <span>{isAr ? "رفع فيديو شخصي (ObjectURL)" : "Upload Custom Video"}</span>
                    <input type="file" accept="video/*" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0])} />
                  </label>

                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#C9D8E8] text-[#07182E] font-bold cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? "رفع صور إضافية" : "Add Extra Photos"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddExtraPhoto(e.target.files?.[0])} />
                  </label>

                  <div className="p-3 rounded-2xl bg-[#07182E] border border-[#C9D8E8]/30 space-y-2">
                    <p className="font-bold text-[#A9D6EC]">{isAr ? "استبدال الصور الافتراضية" : "Replace Default Scenes"}</p>
                    {SCENE_LABELS.map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#C9D8E8]/15">
                        <span className="truncate">{isAr ? s.ar : s.en}</span>
                        <label className="p-1.5 rounded-lg bg-[#C9D8E8] text-[#07182E] cursor-pointer shrink-0">
                          <Upload className="w-3 h-3" />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSceneUpload(s.key, e.target.files?.[0])} />
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-2xl bg-[#07182E] border border-[#C9D8E8]/30 space-y-2">
                    <p className="font-bold text-[#A9D6EC]">{isAr ? "الأقسام الاختيارية" : "Sections"}</p>
                    {([["showGallery", isAr ? "حكايتنا على الماء" : "Gallery"], ["showLunar", isAr ? "اكتمال القمر" : "Lunar Countdown"], ["showPearl", isAr ? "رسالة اللؤلؤ" : "Pearl Letter"], ["showJourney", isAr ? "محطات الليلة" : "Lake Journey"], ["showDock", isAr ? "مرسى الوصول" : "Dock Map"], ["showLanternRsvp", isAr ? "فانوس الأمنيات" : "Wish Lantern"]] as const).map(([k, l]) => (
                      <button key={k} type="button" onClick={() => updateData({ sections: { ...data.sections, [k]: !data.sections[k] } })} className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#030C19] border border-[#C9D8E8]/20">
                        <span>{l}</span>
                        {data.sections[k] ? <Eye className="w-3.5 h-3.5 text-[#A9D6EC]" /> : <EyeOff className="w-3.5 h-3.5 text-gray-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Lightbox */}
      {mounted &&
        lightboxSrc &&
        createPortal(
          <div className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxSrc(null)}>
            <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setLightboxSrc(null)} className="absolute -top-10 end-0 p-2 rounded-full bg-[#C9D8E8] text-[#07182E]">
                <X className="w-4 h-4" />
              </button>
              <img src={lightboxSrc.src} alt={lightboxSrc.caption} className="w-full max-h-[80vh] object-contain rounded-2xl border border-[#C9D8E8]/60" />
              <p className="mt-3 text-center text-sm text-[#F8F8F5]">{lightboxSrc.caption}</p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
