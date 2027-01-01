"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  KeyRound,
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
  Stamp,
  ShieldCheck,
  Feather,
  Eye,
  EyeOff,
  Pencil,
  MessageCircle,
  Sparkles,
  CameraOff,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface RoyalMidnightWeddingShowcaseProps {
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

export type RmwPrivacyMode =
  | "all"
  | "groom_only"
  | "bride_only"
  | "custom_only"
  | "no_people";

type CropFocus = "center" | "top" | "bottom";

type SceneAssetKey =
  | "gates"
  | "kosha"
  | "bride"
  | "groom"
  | "couple"
  | "rings"
  | "invitation"
  | "finale";

interface JourneyItem {
  id: string;
  title: string;
  time: string;
}

interface ExtraPhotoItem {
  id: string;
  src: string;
  caption: string;
  crop: CropFocus;
}

interface RmwSections {
  showGallery: boolean;
  showTimepiece: boolean;
  showLetter: boolean;
  showJourney: boolean;
  showMap: boolean;
  showGuestbook: boolean;
}

interface RmwPersonalization {
  privacyMode: RmwPrivacyMode;
  groomName: string;
  brideName: string;
  groomFamily: string;
  brideFamily: string;
  guestName: string;
  showBasmala: boolean;
  basmalaText: string;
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
  closingSub: string;
  allowCompanions: boolean;
  maxGuests: number;
  enableEffects: boolean;
  sceneOverrides: Partial<Record<SceneAssetKey, string>>;
  sceneCrops: Partial<Record<SceneAssetKey, CropFocus>>;
  extraPhotos: ExtraPhotoItem[];
  journey: JourneyItem[];
  sections: RmwSections;
}

const RMW_BASE_KEY = "invailix:royal-midnight-wedding:v1";

const RMW_ASSETS: Record<SceneAssetKey, string> & { defaultVideo: string } = {
  gates: "/images/templates/royal-midnight-wedding/01-gates.webp",
  kosha: "/images/templates/royal-midnight-wedding/02-kosha.webp",
  bride: "/images/templates/royal-midnight-wedding/03-bride.webp",
  groom: "/images/templates/royal-midnight-wedding/04-groom.webp",
  couple: "/images/templates/royal-midnight-wedding/05-couple.webp",
  rings: "/images/templates/royal-midnight-wedding/06-rings.webp",
  invitation: "/images/templates/royal-midnight-wedding/07-invitation.webp",
  finale: "/images/templates/royal-midnight-wedding/08-finale.webp",
  defaultVideo: "/videos/themes/reel_royal_midnight_wedding.mp4",
};

const PRIVACY_MODES: Array<{ id: RmwPrivacyMode; ar: string; en: string }> = [
  { id: "all", ar: "عرض جميع الصور", en: "Show All Photos" },
  { id: "groom_only", ar: "صورة العريس فقط", en: "Groom Photo Only" },
  { id: "bride_only", ar: "صورة العروس فقط", en: "Bride Photo Only" },
  { id: "custom_only", ar: "صور العميل الخاصة فقط", en: "Custom Photos Only" },
  { id: "no_people", ar: "دعوة بدون صور أشخاص", en: "No People Photos (Privacy)" },
];

const SCENE_LABELS: Array<{ key: SceneAssetKey; ar: string; en: string; hasPeople?: boolean }> = [
  { key: "gates", ar: "بوابة القصر", en: "Palace Gates" },
  { key: "kosha", ar: "قاعة الكوشة", en: "Kosha Ballroom" },
  { key: "bride", ar: "صورة العروس", en: "Bride Portrait", hasPeople: true },
  { key: "groom", ar: "صورة العريس", en: "Groom Portrait", hasPeople: true },
  { key: "couple", ar: "صورة العروسين", en: "Couple Portrait", hasPeople: true },
  { key: "rings", ar: "الخواتم الملكية", en: "Royal Rings" },
  { key: "invitation", ar: "بطاقة الدعوة", en: "Ivory Letter Card" },
  { key: "finale", ar: "سماء الرياض (الخاتمة)", en: "Riyadh Finale", hasPeople: true },
];

const COMMON_TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Bahrain",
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
  if (len <= 9) return "clamp(1.85rem, 6.2vw, 2.75rem)";
  if (len <= 16) return "clamp(1.45rem, 5vw, 2.15rem)";
  return "clamp(1.2rem, 4vw, 1.7rem)";
}

function computeTargetEpochMs(dateIso: string, timeStr: string, timezone: string): number {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : "2027-11-19";
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "20:00";
  const [y, m, d] = safeDate.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  const approxUtc = Date.UTC(y || 2027, (m || 11) - 1, d || 19, hh || 20, mm || 0, 0);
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

function RoyalTimepieceDial({
  days,
  hours,
  minutes,
  seconds,
  done,
  isAr,
  bgSrc,
  bgCrop,
}: {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  done: boolean;
  isAr: boolean;
  bgSrc: string;
  bgCrop: string;
}) {
  const secAngle = (Number(seconds) || 0) * 6;
  const minAngle = (Number(minutes) || 0) * 6;

  return (
    <div
      data-testid="rmw-royal-timepiece"
      className="relative rounded-3xl overflow-hidden border border-[#D9AF70]/55 bg-[#090807] shadow-2xl"
    >
      <img
        src={bgSrc}
        alt={isAr ? "خواتم ليلة العمر" : "Royal Wedding Rings"}
        className="w-full h-[430px] object-cover opacity-50"
        style={{ objectPosition: bgCrop }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#090807]/80 via-[#090807]/55 to-[#090807]/95"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center">
        <p className="text-[11px] font-bold tracking-[0.26em] uppercase text-[#D9AF70] mb-4">
          {isAr ? "كل لحظة تقرّبنا من ليلة العمر" : "EVERY MOMENT BRINGS US CLOSER"}
        </p>

        {/* Swiss-Inspired Mechanical Gold Dial */}
        <div className="relative w-64 h-64 rounded-full p-2 bg-gradient-to-br from-[#F1D29B] via-[#D9AF70] to-[#7B5A28] shadow-[0_22px_50px_rgba(0,0,0,0.85)]">
          <div className="relative w-full h-full rounded-full bg-[#090807] border border-[#D9AF70]/70 flex flex-col items-center justify-center p-4 shadow-[inset_0_0_24px_rgba(217,175,112,0.18)]">
            <svg viewBox="0 0 220 220" aria-hidden="true" className="absolute inset-0 w-full h-full">
              <circle cx="110" cy="110" r="102" fill="none" stroke="#D9AF70" strokeWidth="0.8" opacity="0.5" />
              <circle cx="110" cy="110" r="92" fill="none" stroke="#B88948" strokeWidth="0.6" strokeDasharray="2 5" />
              {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
                <line
                  key={deg}
                  x1="110"
                  y1="14"
                  x2="110"
                  y2={deg % 90 === 0 ? "26" : "21"}
                  stroke="#D9AF70"
                  strokeWidth={deg % 90 === 0 ? "2.4" : "1.1"}
                  transform={`rotate(${deg} 110 110)`}
                />
              ))}
              {/* Minute hand */}
              <line
                x1="110"
                y1="110"
                x2="110"
                y2="36"
                stroke="#FAF1E2"
                strokeWidth="1.4"
                opacity="0.22"
                strokeLinecap="round"
                transform={`rotate(${minAngle} 110 110)`}
              />
              {/* Second sweep hand */}
              <line
                x1="110"
                y1="118"
                x2="110"
                y2="24"
                stroke="#D9AF70"
                strokeWidth="1.1"
                opacity="0.55"
                strokeLinecap="round"
                transform={`rotate(${secAngle} 110 110)`}
              />
              <circle cx="110" cy="110" r="3" fill="#D9AF70" opacity="0.5" />
            </svg>

            {done ? (
              <p className="relative z-10 text-base font-bold text-[#D9AF70] px-4">
                {isAr ? "بدأت ليلة العمر — مبارك للعروسين" : "The Royal Night Has Begun"}
              </p>
            ) : (
              <div className="relative z-10 flex flex-col items-center">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold text-[#FAF1E2] tabular-nums leading-none">
                    {days}
                  </span>
                  <span className="text-[11px] font-semibold text-[#D9AF70]">
                    {isAr ? "يوم" : "DAYS"}
                  </span>
                </div>
                <div className="w-16 h-[1px] bg-[#D9AF70]/55 my-2.5" />
                <div className="grid grid-cols-3 gap-3 text-center" dir="ltr">
                  <div>
                    <span className="block text-lg font-bold text-[#FAF1E2] tabular-nums leading-none">
                      {hours}
                    </span>
                    <span className="text-[9px] text-[#D9AF70] uppercase">
                      {isAr ? "ساعة" : "HR"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-lg font-bold text-[#FAF1E2] tabular-nums leading-none">
                      {minutes}
                    </span>
                    <span className="text-[9px] text-[#D9AF70] uppercase">
                      {isAr ? "دقيقة" : "MIN"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-lg font-bold text-[#FAF1E2] tabular-nums leading-none">
                      {seconds}
                    </span>
                    <span className="text-[9px] text-[#D9AF70] uppercase">
                      {isAr ? "ثانية" : "SEC"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RoyalMidnightWeddingShowcase({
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
}: RoyalMidnightWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const storageKey = useMemo(() => {
    const scope = (storageScope || "preview").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${RMW_BASE_KEY}:${scope}`;
  }, [storageScope]);

  const defaultDate = useMemo(() => {
    if (eventDate && /^\d{4}-\d{2}-\d{2}/.test(eventDate)) {
      return eventDate.split("T")[0] || "2027-11-19";
    }
    return "2027-11-19";
  }, [eventDate]);

  const defaultTime = useMemo(() => {
    if (eventDate && eventDate.includes("T")) {
      const part = eventDate.split("T")[1]?.slice(0, 5);
      if (part && /^\d{2}:\d{2}$/.test(part)) return part;
    }
    return "20:00";
  }, [eventDate]);

  const buildInitialData = useCallback((): RmwPersonalization => {
    return {
      privacyMode: "all",
      groomName: groomNameProp || (isAr ? "عبدالعزيز" : "Abdulaziz"),
      brideName: brideNameProp || (isAr ? "الجوهرة" : "Aljawharah"),
      groomFamily: isAr ? "آل سعود الكرام" : "Al Saud Family",
      brideFamily: isAr ? "آل منصور الكرام" : "Al Mansour Family",
      guestName: guestNameProp || "",
      showBasmala: true,
      basmalaText: "بسم الله الرحمن الرحيم",
      openingPhrase: isAr
        ? "بكل الحب والسرور نتشرف بدعوتكم لحضور حفل زفاف"
        : "With endless love and honor, we invite you to the wedding of",
      invitationText:
        (isAr ? poemAr : poemEn) ||
        (isAr
          ? "في ليلةٍ يزدان فيها قصر المملكة بضياء الكريستال وأريج الأوركيد الأبيض، نرجو تشريفكم لمشاركتنا أجمل ليالي العمر."
          : "Beneath the crystal chandeliers and white orchids of Riyadh, join us in celebrating our royal union."),
      date: defaultDate,
      hijriDate: isAr ? "19 جمادى الآخرة 1449 هـ" : "19 Jumada II 1449 H",
      weekdayText: isAr ? "الجمعة" : "Friday",
      time: defaultTime,
      receptionTime: "19:30",
      zaffaTime: "21:30",
      dinnerTime: "22:30",
      timezone: timezone || "Asia/Riyadh",
      city: (isAr ? cityAr : cityEn) || (isAr ? "الرياض" : "Riyadh"),
      venue:
        (isAr ? venueAr : venueEn) ||
        (isAr ? "قصر المملكة للاحتفالات الملكية" : "Kingdom Royal Palace Hall"),
      address: isAr ? "طريق الملك فهد · العليا، الرياض" : "King Fahd Rd · Olaya, Riyadh",
      mapUrl: mapUrl || "https://www.google.com/maps/search/?api=1&query=Riyadh+Kingdom+Centre",
      arrivalInstructions:
        (isAr ? notesAr : notesEn) ||
        (isAr ? "تتوفر خدمة صف السيارات الملكية عند البوابة الرئيسية." : "Complimentary valet service at the grand entrance."),
      showNoPhotoNotice: true,
      noPhotoNotice: isAr
        ? "حفاظاً على الخصوصية، يُرجى عدم التصوير الشخصي داخل القاعة."
        : "For family privacy, kindly refrain from personal photography.",
      extraNotes: (isAr ? hostsAr : hostsEn) || "",
      closingHeading:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr ? "بوجودكم تكتمل حكايتنا" : "With Your Presence, Our Story Is Complete"),
      closingSub: isAr
        ? "شكراً لمشاركتنا أجمل ليالي العمر"
        : "Thank you for sharing the most unforgettable night of our lives",
      allowCompanions: true,
      maxGuests: 4,
      enableEffects: true,
      sceneOverrides: customPhotoUrl ? { couple: customPhotoUrl } : {},
      sceneCrops: { bride: "top", groom: "top", couple: "top" },
      extraPhotos: [],
      journey: [
        { id: "j1", title: isAr ? "استقبال الضيوف" : "Royal Reception", time: "19:30" },
        { id: "j2", title: isAr ? "بداية الحفل" : "Evening Opening", time: "20:30" },
        { id: "j3", title: isAr ? "زفة العروسين" : "The Royal Zaffa", time: "21:30" },
        { id: "j4", title: isAr ? "مأدبة العشاء" : "Gala Dinner", time: "22:30" },
        { id: "j5", title: isAr ? "الختام وتوديع الضيوف" : "Grand Farewell", time: "23:45" },
      ],
      sections: {
        showGallery: true,
        showTimepiece: true,
        showLetter: true,
        showJourney: true,
        showMap: true,
        showGuestbook: true,
      },
    };
  }, [
    isAr,
    groomNameProp,
    brideNameProp,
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

  // Extract unused props cleanly for future compatibility
  void headlineAr;
  void headlineEn;

  const [data, setData] = useState<RmwPersonalization>(buildInitialData);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<"key" | "unlocking" | "video" | "palace">("key");
  const [keyDragPct, setKeyDragPct] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"names" | "details" | "privacy">("names");
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedLoc, setCopiedLoc] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState("");
  const [newStepTime, setNewStepTime] = useState("23:00");
  const [editingStepId, setEditingStepId] = useState<string | null>(null);

  // Guestbook RSVP state
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpConfirmed, setRsvpConfirmed] = useState(false);

  const [nowMs, setNowMs] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const letterRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const guestbookRef = useRef<HTMLElement>(null);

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
        const parsed = JSON.parse(saved) as Partial<RmwPersonalization>;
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
    (patch: Partial<RmwPersonalization>) => {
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

  // Saudi Privacy Logic — NEVER load/render original couple footage or people photos when privacy hides them!
  const allowOriginalVideo =
    data.privacyMode === "all" && !customVideoUrl;
  const canPlayVideo = Boolean(customVideoUrl) || allowOriginalVideo;
  const activeVideoSrc = customVideoUrl || (allowOriginalVideo ? heroVideoUrl || RMW_ASSETS.defaultVideo : "");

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
    (data.privacyMode === "custom_only" && Boolean(data.sceneOverrides.couple));
  const showPeopleFinale =
    data.privacyMode === "all" ||
    (data.privacyMode === "custom_only" && Boolean(data.sceneOverrides.finale));

  const getScene = (k: SceneAssetKey) => data.sceneOverrides[k] || RMW_ASSETS[k];

  // Key unlock → direct handoff to video (NO duplicate door animation!) or straight to Palace if privacy hides video
  const handleUnlockPalace = () => {
    if (stage !== "key") return;
    setKeyDragPct(100);
    setStage("unlocking");
    setVideoFailed(false);
    setTimeout(() => {
      if (canPlayVideo && activeVideoSrc) {
        setStage("video");
        setIsPlaying(true);
        requestAnimationFrame(() => {
          videoRef.current?.play().catch(() => setIsPlaying(false));
        });
      } else {
        setStage("palace");
      }
    }, 850);
  };

  const handleSkipIntro = () => {
    videoRef.current?.pause();
    setIsPlaying(false);
    setStage("palace");
  };

  const handleReplay = () => {
    if (!canPlayVideo) {
      setStage("key");
      setKeyDragPct(0);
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

  const formattedTime = useMemo(() => {
    if (isAr && timeStrAr) return timeStrAr;
    if (!isAr && timeStrEn) return timeStrEn;
    return data.time;
  }, [isAr, timeStrAr, timeStrEn, data.time]);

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
    } catch {
      setRsvpError(
        isAr
          ? "تعذر تسجيل الرد حالياً. يرجى المحاولة مرة أخرى."
          : "Could not save your response. Please try again."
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
          title: `${data.groomName} & ${data.brideName}`,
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

  const handleSceneUpload = async (key: SceneAssetKey, file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ sceneOverrides: { ...data.sceneOverrides, [key]: url } });
      showTempNotice(isAr ? "تم تحديث الصورة بنجاح." : "Image updated.");
    } catch {
      showTempNotice(isAr ? "تعذر الرفع (4MB كحد أقصى)." : "Upload failed (4MB max).");
    }
  };

  const handleAddExtraPhoto = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({
        extraPhotos: [
          ...data.extraPhotos,
          { id: `rmw-p-${Date.now()}`, src: url, caption: isAr ? "لقطة من ليلة العمر" : "Royal Moment", crop: "center" },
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

  const handleSaveJourneyItem = () => {
    if (!newStepTitle.trim()) return;
    if (editingStepId) {
      updateData({
        journey: data.journey.map((j) =>
          j.id === editingStepId ? { ...j, title: newStepTitle.trim(), time: newStepTime } : j
        ),
      });
      setEditingStepId(null);
    } else {
      updateData({
        journey: [...data.journey, { id: `j-${Date.now()}`, title: newStepTitle.trim(), time: newStepTime }],
      });
    }
    setNewStepTitle("");
  };

  const moveJourney = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= data.journey.length) return;
    const copy = [...data.journey];
    const [m] = copy.splice(idx, 1);
    if (m) {
      copy.splice(nextIdx, 0, m);
      updateData({ journey: copy });
    }
  };

  const calligraphyFont = "var(--font-amiri), var(--font-playfair), serif";
  const bodyFont = "var(--font-tajawal), var(--font-inter), sans-serif";
  const containerWidth = viewportMode === "tablet" ? "max-w-[780px] mx-auto" : "max-w-[560px] mx-auto";

  return (
    <div
      dir={dir}
      className="relative w-full min-h-[680px] bg-[#090807] text-[#FFFDF8] overflow-x-hidden"
      style={{ fontFamily: bodyFont }}
    >
      <style>{`
        @keyframes rmw-key-turn {
          0% { transform: rotate(0deg) scale(1); }
          100% { transform: rotate(90deg) scale(1.1); }
        }
        @keyframes rmw-sunburst-glow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.9; }
        }
        @keyframes rmw-gold-draw {
          0% { opacity: 0; transform: scale(0.96); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes rmw-seal-press {
          0% { transform: scale(2) rotate(-14deg); opacity: 0; }
          70% { transform: scale(0.95) rotate(-4deg); opacity: 1; }
          100% { transform: scale(1) rotate(-5deg); opacity: 1; }
        }
        @keyframes rmw-firework {
          0% { transform: scale(0.2); opacity: 0; }
          45% { opacity: 0.9; }
          100% { transform: scale(1.45); opacity: 0; }
        }
        .rmw-key-unlock { animation: rmw-key-turn 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .rmw-glow-pulse { animation: rmw-sunburst-glow 2.4s ease-in-out infinite; }
        .rmw-mirror-reveal { animation: rmw-gold-draw 0.9s ease-out both; }
        .rmw-seal-animate { animation: rmw-seal-press 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .rmw-firework { animation: rmw-firework 3s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .rmw-key-unlock, .rmw-glow-pulse, .rmw-mirror-reveal, .rmw-seal-animate, .rmw-firework {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* SCENE 01 — THE ROYAL KEY (01-gates.webp)                          */}
      {/* ================================================================= */}
      {(stage === "key" || stage === "unlocking") && (
        <section
          data-testid="rmw-royal-key-screen"
          className="relative min-h-[100svh] flex flex-col items-center justify-between p-5 sm:p-8 overflow-hidden bg-[#090807]"
        >
          <img
            src={getScene("gates")}
            alt={isAr ? "بوابة ليلة العمر" : "Royal Palace Gates"}
            className="absolute inset-0 w-full h-full object-cover opacity-75"
            style={{ objectPosition: cropPos(data.sceneCrops.gates) }}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-700 ${
              stage === "unlocking"
                ? "bg-[radial-gradient(circle_at_center,rgba(217,175,112,0.38)_0%,rgba(9,8,7,0.72)_58%,rgba(9,8,7,0.94)_100%)]"
                : "bg-gradient-to-b from-[#090807]/85 via-[#090807]/55 to-[#090807]/95"
            }`}
          />

          {/* Top Bar */}
          <div className="relative z-20 w-full max-w-3xl flex items-center justify-between">
            {onToggleLocale ? (
              <button
                type="button"
                onClick={() => onToggleLocale(isAr ? "en" : "ar")}
                className="px-3 py-1.5 rounded-full bg-[#151210]/90 border border-[#D9AF70]/60 text-[#FAF1E2] text-xs font-semibold flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#D9AF70]" />
                {isAr ? "EN" : "AR"}
              </button>
            ) : <span />}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="rmw-open-customize-btn"
              className="px-3.5 py-1.5 rounded-full bg-[#151210]/90 border border-[#D9AF70] text-[#FAF1E2] text-xs font-semibold flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#D9AF70]" />
              {isAr ? "تخصيص والخصوصية" : "Customize & Privacy"}
            </button>
          </div>

          {/* Center Royal Key Interactive Panel */}
          <div className="relative z-20 w-full max-w-[400px] text-center bg-[#090807]/80 border border-[#D9AF70]/60 rounded-3xl p-6 sm:p-7 backdrop-blur-md shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
            <p className="text-[10px] tracking-[0.32em] uppercase text-[#D9AF70] font-semibold mb-2">
              THE ROYAL KEY · ليلة العمر
            </p>
            <div className="w-12 h-[1px] bg-[#D9AF70]/70 mx-auto mb-4 rmw-glow-pulse" />

            <p className="text-xs text-[#FAF1E2]/80">
              {isAr
                ? `إلى ضيفنا العزيز ${data.guestName || ""}`.trim()
                : `To our honored guest ${data.guestName || ""}`.trim()}
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold text-[#FAF1E2] mt-2 mb-5 leading-snug"
              style={{ fontFamily: calligraphyFont }}
            >
              {isAr ? "لك مفتاح الدخول إلى ليلة العمر" : "Your Key to the Royal Midnight"}
            </h1>

            {/* Engraved SVG Key & Keyhole */}
            <div className="flex flex-col items-center gap-4 mb-5">
              <div
                className={`w-20 h-20 rounded-full border-2 border-[#D9AF70] bg-[#151210] flex items-center justify-center shadow-[0_0_26px_rgba(217,175,112,0.3)] ${
                  stage === "unlocking" ? "rmw-key-unlock" : ""
                }`}
              >
                <KeyRound className="w-9 h-9 text-[#D9AF70]" strokeWidth={1.5} />
              </div>

              {/* Optional smooth slider to drag key into lock */}
              <div className="w-full px-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={keyDragPct}
                  aria-label={isAr ? "اسحب المفتاح لفتح الدعوة" : "Slide key to unlock"}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setKeyDragPct(v);
                    if (v >= 90) handleUnlockPalace();
                  }}
                  className="w-full accent-[#D9AF70] cursor-pointer"
                />
                <p className="text-[10px] text-[#D9AF70]/80 mt-1">
                  {isAr ? "اسحب المفتاح أو اضغط مباشرة أدناه" : "Slide the key or tap below"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleUnlockPalace}
              disabled={stage === "unlocking"}
              data-testid="rmw-unlock-btn"
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#B88948] via-[#D9AF70] to-[#B88948] text-[#090807] font-bold text-sm tracking-wide shadow-[0_10px_28px_rgba(217,175,112,0.35)] hover:brightness-110 transition-all cursor-pointer"
            >
              {stage === "unlocking"
                ? isAr ? "جارٍ فتح أبواب القصر..." : "Unlocking Palace..."
                : isAr ? "فتح الدعوة" : "Open Invitation"}
            </button>

            <button
              type="button"
              onClick={handleSkipIntro}
              className="mt-3.5 text-[11px] text-[#FAF1E2]/70 hover:text-[#D9AF70] underline underline-offset-4"
            >
              {isAr ? "تخطي المقدمة والانتقال للتفاصيل" : "Skip intro"}
            </button>
          </div>
          <div className="h-3" />
        </section>
      )}

      {/* ================================================================= */}
      {/* SCENE 02 — CINEMATIC DOOR-OPENING VIDEO (RESPECTS PRIVACY!)       */}
      {/* ================================================================= */}
      {stage === "video" && (
        <section
          data-testid="rmw-video-stage"
          className="relative min-h-[100svh] bg-[#090807] flex flex-col items-center justify-center overflow-hidden"
        >
          {!videoFailed && canPlayVideo ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={getScene("gates")}
              playsInline
              muted={isMuted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setStage("palace")}
              onError={() => setVideoFailed(true)}
              className="w-full h-full min-h-[100svh] object-cover"
            />
          ) : (
            <div className="relative w-full min-h-[100svh] flex flex-col items-center justify-center p-6 text-center">
              <img src={getScene("kosha")} alt={isAr ? "القاعة الملكية" : "Ballroom"} className="absolute inset-0 w-full h-full object-cover opacity-55" />
              <div className="relative z-10 max-w-sm rounded-3xl bg-[#090807]/90 border border-[#D9AF70] p-6">
                <p className="text-sm font-semibold mb-3">
                  {isAr ? "تم عرض القاعة الملكية مباشرة." : "Entering the Royal Ballroom."}
                </p>
                <button type="button" onClick={handleSkipIntro} className="px-5 py-2.5 rounded-full bg-[#D9AF70] text-[#090807] text-xs font-bold">
                  {isAr ? "متابعة الرحلة" : "Continue"}
                </button>
              </div>
            </div>
          )}

          <div className="absolute bottom-6 inset-x-4 z-20 max-w-lg mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#090807]/85 border border-[#D9AF70]/60 px-4 py-2 backdrop-blur-md">
            <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) v.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false)); else { v.pause(); setIsPlaying(false); } }} className="px-3 py-1.5 rounded-full bg-[#151210] text-[#FAF1E2] text-xs font-semibold flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#D9AF70]" /> : <Play className="w-3.5 h-3.5 text-[#D9AF70]" />}
              {isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
            </button>
            <button type="button" onClick={() => { const next = !isMuted; setIsMuted(next); if (videoRef.current) videoRef.current.muted = next; }} className="px-3 py-1.5 rounded-full bg-[#151210] text-[#FAF1E2] text-xs font-semibold flex items-center gap-1">
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#D9AF70]" /> : <Volume2 className="w-3.5 h-3.5 text-[#D9AF70]" />}
              {isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
            </button>
            <button type="button" onClick={handleReplay} className="px-3 py-1.5 rounded-full bg-[#151210] text-[#FAF1E2] text-xs font-semibold flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5 text-[#D9AF70]" />
              {isAr ? "إعادة" : "Replay"}
            </button>
            <button type="button" onClick={handleSkipIntro} data-testid="rmw-video-skip" className="px-3.5 py-1.5 rounded-full bg-[#D9AF70] text-[#090807] text-xs font-bold flex items-center gap-1">
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* PALACE JOURNEY (SCENES 03 → 09 → FINALE)                          */}
      {/* ================================================================= */}
      {stage === "palace" && (
        <div data-testid="rmw-palace-canvas" className="relative pb-14">
          {/* Contained Crystal-Chain Quick Navigation Bar */}
          <header className="sticky top-0 z-40 bg-[#090807]/95 border-b border-[#D9AF70]/35 backdrop-blur-md">
            <div className={`${containerWidth} px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2`}>
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#D9AF70] shrink-0" />
                <span className="text-xs font-semibold text-[#FAF1E2] truncate" style={{ fontFamily: calligraphyFont }}>
                  {data.groomName} {isAr ? "و" : "&"} {data.brideName}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] shrink-0">
                <button type="button" onClick={() => letterRef.current?.scrollIntoView({ behavior: "smooth" })} className="px-2 py-1 rounded-full border border-[#D9AF70]/35 text-[#FAF1E2]/85 hover:border-[#D9AF70]">
                  {isAr ? "التفاصيل" : "Details"}
                </button>
                <button type="button" onClick={() => mapRef.current?.scrollIntoView({ behavior: "smooth" })} className="px-2 py-1 rounded-full border border-[#D9AF70]/35 text-[#FAF1E2]/85 hover:border-[#D9AF70]">
                  {isAr ? "الموقع" : "Map"}
                </button>
                <button type="button" onClick={() => guestbookRef.current?.scrollIntoView({ behavior: "smooth" })} className="px-2 py-1 rounded-full bg-[#D9AF70] text-[#090807] font-bold">
                  {isAr ? "تأكيد" : "RSVP"}
                </button>
                <button type="button" onClick={() => setDrawerOpen(true)} data-testid="rmw-palace-customize-btn" className="p-1.5 rounded-full border border-[#D9AF70]/60 text-[#D9AF70]">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </header>

          {/* Privacy status strip if people are hidden */}
          {data.privacyMode !== "all" && (
            <div className={`${containerWidth} px-3 sm:px-4 pt-4`}>
              <div data-testid="rmw-privacy-active-banner" className="rounded-xl bg-[#151210] border border-[#D9AF70]/50 px-4 py-2 text-[11px] text-[#D9AF70] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? `وضع الخصوصية مُفعّل: ${PRIVACY_MODES.find((m) => m.id === data.privacyMode)?.ar}`
                    : `Privacy active: ${PRIVACY_MODES.find((m) => m.id === data.privacyMode)?.en}`}
                </span>
              </div>
            </div>
          )}

          {/* SCENE 03 — THE ROYAL MIRROR (02-kosha.webp) */}
          <section data-testid="rmw-royal-mirror" className={`${containerWidth} px-3 sm:px-4 pt-5 pb-10`}>
            <div className="relative rounded-[32px] overflow-hidden border border-[#D9AF70]/70 bg-[#090807] shadow-2xl rmw-mirror-reveal">
              <img
                src={getScene("kosha")}
                alt={isAr ? "قاعة الكوشة الملكية" : "Royal Ballroom Kosha"}
                className="w-full h-[540px] object-cover opacity-80"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#090807]/85 via-[#090807]/30 to-[#090807]/90" />

              {/* Arched Art Deco Mirror Frame */}
              <div className="absolute inset-5 sm:inset-8 rounded-t-[160px] rounded-b-3xl border-2 border-[#D9AF70]/75 bg-[#090807]/40 backdrop-blur-[2px] flex flex-col items-center justify-center text-center px-5">
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#D9AF70] mb-3">
                  THE ROYAL MIRROR
                </p>
                <p className="text-xs sm:text-sm text-[#FAF1E2]/90 max-w-xs leading-relaxed">
                  {data.openingPhrase}
                </p>

                <div className="my-5 space-y-1">
                  <h2
                    className="font-bold text-[#FAF1E2] leading-tight break-words"
                    style={{ fontFamily: calligraphyFont, fontSize: computeNameFont(data.groomName) }}
                  >
                    {data.groomName}
                  </h2>
                  <p className="text-xl text-[#D9AF70]" style={{ fontFamily: calligraphyFont }}>
                    {isAr ? "و" : "&"}
                  </p>
                  <h2
                    className="font-bold text-[#FAF1E2] leading-tight break-words"
                    style={{ fontFamily: calligraphyFont, fontSize: computeNameFont(data.brideName) }}
                  >
                    {data.brideName}
                  </h2>
                </div>

                <div className="w-14 h-[1px] bg-[#D9AF70]/75 mb-3" />
                <p className="text-xs text-[#D9AF70] font-semibold">{formattedDate}</p>
              </div>
            </div>
          </section>

          {/* SCENE 04 — THE PALACE PORTRAIT GALLERY (PRIVACY-AWARE!) */}
          {data.sections.showGallery && (showBride || showGroom || showCouple || data.extraPhotos.length > 0) && (
            <section data-testid="rmw-portrait-gallery" className={`${containerWidth} px-3 sm:px-4 pb-10 space-y-5`}>
              <div className="text-center">
                <p className="text-[10px] tracking-[0.28em] uppercase text-[#D9AF70]">
                  THE PALACE PORTRAIT GALLERY
                </p>
                <h3 className="text-xl font-bold text-[#FAF1E2] mt-1" style={{ fontFamily: calligraphyFont }}>
                  {isAr ? "ممر الحكاية" : "Corridor of Stories"}
                </h3>
              </div>

              {(showBride || showGroom) && (
                <div className={`grid gap-4 ${showBride && showGroom ? "grid-cols-2" : "grid-cols-1 max-w-[300px] mx-auto"}`}>
                  {showBride && (
                    <figure data-testid="rmw-bride-frame" className="rounded-t-full rounded-b-2xl p-2 bg-[#151210] border border-[#D9AF70]/70 shadow-xl">
                      <img
                        src={getScene("bride")}
                        alt={data.brideName}
                        className="w-full h-64 sm:h-72 object-cover rounded-t-full rounded-b-xl"
                        style={{ objectPosition: cropPos(data.sceneCrops.bride) }}
                      />
                      <figcaption className="text-center py-2 text-sm font-bold text-[#FAF1E2]" style={{ fontFamily: calligraphyFont }}>
                        {data.brideName}
                      </figcaption>
                    </figure>
                  )}
                  {showGroom && (
                    <figure data-testid="rmw-groom-frame" className="rounded-t-full rounded-b-2xl p-2 bg-[#151210] border border-[#D9AF70]/70 shadow-xl">
                      <img
                        src={getScene("groom")}
                        alt={data.groomName}
                        className="w-full h-64 sm:h-72 object-cover rounded-t-full rounded-b-xl"
                        style={{ objectPosition: cropPos(data.sceneCrops.groom) }}
                      />
                      <figcaption className="text-center py-2 text-sm font-bold text-[#FAF1E2]" style={{ fontFamily: calligraphyFont }}>
                        {data.groomName}
                      </figcaption>
                    </figure>
                  )}
                </div>
              )}

              {showCouple && (
                <figure data-testid="rmw-couple-frame" className="relative rounded-3xl p-2.5 bg-[#151210] border border-[#D9AF70] shadow-2xl">
                  <img
                    src={getScene("couple")}
                    alt={`${data.groomName} & ${data.brideName}`}
                    className="w-full h-96 object-cover rounded-2xl"
                    style={{ objectPosition: cropPos(data.sceneCrops.couple) }}
                  />
                </figure>
              )}

              {data.extraPhotos.map((p) => (
                <figure key={p.id} className="rounded-2xl p-2 bg-[#151210] border border-[#D9AF70]/55">
                  <img src={p.src} alt={p.caption} className="w-full h-72 object-cover rounded-xl" style={{ objectPosition: cropPos(p.crop) }} />
                  <figcaption className="text-center text-xs text-[#D9AF70] py-2">{p.caption}</figcaption>
                </figure>
              ))}
            </section>
          )}

          {/* SCENE 05 — THE ROYAL TIMEPIECE (06-rings.webp) */}
          {data.sections.showTimepiece && (
            <section className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <RoyalTimepieceDial
                days={countdown.days}
                hours={countdown.hours}
                minutes={countdown.minutes}
                seconds={countdown.seconds}
                done={countdown.done}
                isAr={isAr}
                bgSrc={getScene("rings")}
                bgCrop={cropPos(data.sceneCrops.rings)}
              />
            </section>
          )}

          {/* SCENE 06 — THE ROYAL LETTER (07-invitation.webp, EXPANDABLE PAPER) */}
          {data.sections.showLetter && (
            <section ref={letterRef} data-testid="rmw-royal-letter" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              {!letterOpened ? (
                <button
                  type="button"
                  onClick={() => setLetterOpened(true)}
                  data-testid="rmw-open-letter-btn"
                  className="w-full rounded-3xl bg-[#151210] border-2 border-[#D9AF70] p-8 text-center shadow-2xl hover:bg-[#1e1916] transition-colors cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full mx-auto mb-4 bg-gradient-to-br from-[#F1D29B] via-[#D9AF70] to-[#7B5A28] flex items-center justify-center shadow-lg">
                    <Stamp className="w-7 h-7 text-[#090807]" />
                  </div>
                  <p className="text-[10px] tracking-[0.26em] uppercase text-[#D9AF70] mb-1">
                    THE ROYAL LETTER
                  </p>
                  <p className="text-lg font-bold text-[#FAF1E2]" style={{ fontFamily: calligraphyFont }}>
                    {isAr ? "المس الختم لفتح الدعوة الملكية" : "Tap the Seal to Open the Letter"}
                  </p>
                </button>
              ) : (
                <div className="relative rounded-3xl overflow-hidden border-2 border-[#D9AF70] bg-[#FAF1E2] text-[#151210] shadow-2xl">
                  <div className="p-6 sm:p-8 text-center space-y-3 border-8 border-double border-[#B88948]/50 m-2 rounded-2xl">
                    {data.showBasmala && data.basmalaText && (
                      <p className="text-sm font-bold text-[#7B5A28]" style={{ fontFamily: calligraphyFont }}>
                        {data.basmalaText}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-[#3A2F27]">{data.invitationText}</p>

                    {(data.groomFamily || data.brideFamily) && (
                      <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#B88948]/30">
                        <div>
                          <p className="text-[10px] text-[#7B5A28]">{isAr ? "عائلة العريس" : "Groom's Family"}</p>
                          <p className="font-bold">{data.groomFamily}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#7B5A28]">{isAr ? "عائلة العروس" : "Bride's Family"}</p>
                          <p className="font-bold">{data.brideFamily}</p>
                        </div>
                      </div>
                    )}

                    <div className="py-3">
                      <p className="text-2xl font-bold text-[#090807]" style={{ fontFamily: calligraphyFont }}>
                        {data.groomName} <span className="text-[#B88948]">{isAr ? "و" : "&"}</span> {data.brideName}
                      </p>
                    </div>

                    <div className="text-xs space-y-1.5 border-y border-[#B88948]/35 py-3">
                      <p className="font-bold">
                        {data.weekdayText} · {formattedDate}
                      </p>
                      {data.hijriDate && <p className="text-[#7B5A28]">{data.hijriDate}</p>}
                      <p>{data.venue} — {data.city}</p>
                      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-[11px]">
                        {data.receptionTime && <span>{isAr ? `الاستقبال: ${data.receptionTime}` : `Reception: ${data.receptionTime}`}</span>}
                        {data.zaffaTime && <span>{isAr ? `الزفة: ${data.zaffaTime}` : `Zaffa: ${data.zaffaTime}`}</span>}
                        {data.dinnerTime && <span>{isAr ? `العشاء: ${data.dinnerTime}` : `Dinner: ${data.dinnerTime}`}</span>}
                      </div>
                    </div>

                    {data.arrivalInstructions && (
                      <p className="text-[11px] text-[#3A2F27]">{data.arrivalInstructions}</p>
                    )}

                    {data.showNoPhotoNotice && data.noPhotoNotice && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7B5A28] bg-[#EDE3D2] px-3 py-1 rounded-full">
                        <CameraOff className="w-3.5 h-3.5" />
                        <span>{data.noPhotoNotice}</span>
                      </p>
                    )}

                    {data.extraNotes && <p className="text-[11px] text-[#3A2F27]">{data.extraNotes}</p>}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* SCENE 07 — THE EVENING JOURNEY */}
          {data.sections.showJourney && data.journey.length > 0 && (
            <section data-testid="rmw-evening-journey" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#151210] border border-[#D9AF70]/50 p-6 shadow-2xl">
                <div className="text-center mb-5">
                  <p className="text-[10px] tracking-[0.26em] uppercase text-[#D9AF70]">THE EVENING JOURNEY</p>
                  <h3 className="text-xl font-bold text-[#FAF1E2] mt-1" style={{ fontFamily: calligraphyFont }}>
                    {isAr ? "برنامج الليلة" : "Evening Timeline"}
                  </h3>
                </div>
                <ol className="relative border-s border-[#D9AF70]/50 ms-3 space-y-4">
                  {data.journey.map((step) => (
                    <li key={step.id} className="ms-5 relative flex items-center justify-between gap-2">
                      <span className="absolute -start-[26px] w-3 h-3 rounded-full bg-[#D9AF70] border-2 border-[#090807] shadow-[0_0_8px_#D9AF70]" />
                      <span className="text-sm font-semibold text-[#FAF1E2]">{step.title}</span>
                      <span className="text-xs font-mono text-[#D9AF70]">{step.time}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          {/* SCENE 08 — THE GOLDEN ROUTE (PALACE BLUEPRINT) */}
          {data.sections.showMap && (
            <section ref={mapRef} data-testid="rmw-golden-route" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#090807] border border-[#D9AF70]/60 p-6 shadow-2xl">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#D9AF70] text-center mb-3">
                  THE GOLDEN ROUTE
                </p>
                <svg viewBox="0 0 340 88" className="w-full h-20 mb-4" role="img" aria-label="Golden architectural route to palace">
                  <rect x="6" y="6" width="328" height="76" rx="12" fill="#151210" stroke="#D9AF70" strokeWidth="0.6" opacity="0.7" />
                  <path d="M 32 62 C 110 62, 130 26, 200 42 C 250 54, 275 28, 304 34" fill="none" stroke="#D9AF70" strokeWidth="2.2" strokeDasharray="6 5" />
                  <circle cx="32" cy="62" r="5" fill="#FAF1E2" />
                  <polygon points="304,18 292,38 316,38" fill="#D9AF70" />
                  <text x="32" y="76" textAnchor="middle" fill="#D9AF70" fontSize="8">{isAr ? "البداية" : "START"}</text>
                  <text x="304" y="54" textAnchor="middle" fill="#FAF1E2" fontSize="8">{isAr ? "القصر" : "PALACE"}</text>
                </svg>

                <div className="text-center mb-4">
                  <h4 className="text-base font-bold text-[#FAF1E2]">{data.venue}</h4>
                  <p className="text-xs text-[#D9AF70] mt-0.5">{data.address}</p>
                  {data.arrivalInstructions && (
                    <p className="text-[11px] text-[#FAF1E2]/70 mt-1">{data.arrivalInstructions}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={safeMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="rmw-map-link"
                    className="py-3 rounded-full bg-[#D9AF70] text-[#090807] text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isAr ? "فتح خرائط Google" : "Open Google Maps"}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(`${data.venue} — ${data.address}`, "loc")}
                    className="py-3 rounded-full bg-[#151210] border border-[#D9AF70]/60 text-[#FAF1E2] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    {copiedLoc ? <Check className="w-3.5 h-3.5 text-[#D9AF70]" /> : <Copy className="w-3.5 h-3.5 text-[#D9AF70]" />}
                    <span>{copiedLoc ? (isAr ? "تم نسخ الموقع" : "Copied") : isAr ? "نسخ الموقع" : "Copy Location"}</span>
                  </button>
                </div>
                <div className="mt-3 flex justify-center">
                  <AddToCalendar
                    title={`${data.groomName} & ${data.brideName}`}
                    description={data.invitationText}
                    location={`${data.venue} - ${data.city}`}
                    startDateTime={calendarStartIso}
                  />
                </div>
              </div>
            </section>
          )}

          {/* SCENE 09 — THE ROYAL GUESTBOOK RSVP */}
          {data.sections.showGuestbook && (
            <section ref={guestbookRef} data-testid="rmw-royal-guestbook" className={`${containerWidth} px-3 sm:px-4 pb-10`}>
              <div className="rounded-3xl bg-[#151210] border-2 border-[#D9AF70] shadow-2xl overflow-hidden">
                <div className="bg-[#090807] px-5 py-4 border-b border-[#D9AF70]/50 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] tracking-[0.26em] uppercase text-[#D9AF70]">THE ROYAL GUESTBOOK</p>
                    <h4 className="text-lg font-bold text-[#FAF1E2] mt-0.5" style={{ fontFamily: calligraphyFont }}>
                      {isAr ? "فرحتنا تكتمل بحضوركم" : "Our Joy Is Complete With You"}
                    </h4>
                  </div>
                  <Feather className="w-5 h-5 text-[#D9AF70]" />
                </div>

                <div className="p-5 sm:p-6 bg-[#FAF1E2] text-[#151210]">
                  {rsvpConfirmed ? (
                    <div data-testid="rmw-rsvp-confirmed" className="text-center py-5 space-y-3">
                      <div className="rmw-seal-animate inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#090807] border border-[#D9AF70] text-[#D9AF70] text-xs font-bold">
                        <Stamp className="w-4 h-4" />
                        <span>{rsvpChoice === "yes" ? (isAr ? "سُجِّل حضوركم" : "REGISTERED") : isAr ? "تم استلام الاعتذار" : "NOTED"}</span>
                      </div>
                      <p className="text-2xl font-bold text-[#090807]" style={{ fontFamily: calligraphyFont }}>
                        {rsvpName}
                      </p>
                      <p className="text-xs text-[#3A2F27]">
                        {rsvpChoice === "yes"
                          ? isAr ? `نتشرف بحضوركم (${rsvpGuests}) في ليلة العمر.` : `We are honored to welcome you (${rsvpGuests}).`
                          : isAr ? "نقدّر اعتذاركم ونشكركم على مشاعركم الطيبة." : "Thank you for your warm wishes."}
                      </p>
                      {!onRsvpConfirm && (
                        <p className="text-[10px] text-[#7B5A28]">
                          {isAr ? "ملاحظة: وضع المعاينة محلي داخل الجلسة فقط حتى ربطه بقاعدة البيانات." : "Preview mode is local until published."}
                        </p>
                      )}
                      <button type="button" onClick={() => setRsvpConfirmed(false)} className="text-xs underline text-[#7B5A28]">
                        {isAr ? "تعديل التوقيع" : "Edit Entry"}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-2.5">
                        <button type="button" onClick={() => setRsvpChoice("yes")} data-testid="rmw-rsvp-yes" className={`py-2.5 rounded-full border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${rsvpChoice === "yes" ? "bg-[#090807] text-[#D9AF70] border-[#D9AF70]" : "bg-white text-[#151210] border-[#B88948]/50"}`}>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{isAr ? "سأتشرف بالحضور" : "Attending"}</span>
                        </button>
                        <button type="button" onClick={() => setRsvpChoice("no")} data-testid="rmw-rsvp-no" className={`py-2.5 rounded-full border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${rsvpChoice === "no" ? "bg-[#3A2F27] text-[#FAF1E2] border-[#D9AF70]" : "bg-white text-[#151210] border-[#B88948]/50"}`}>
                          <X className="w-4 h-4" />
                          <span>{isAr ? "أعتذر" : "Declining"}</span>
                        </button>
                      </div>
                      <input type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسم المدعو الكريم" : "Guest Name"} className="w-full rounded-xl border border-[#B88948]/60 bg-white px-3.5 py-2.5 text-sm" />
                      {rsvpChoice === "yes" && data.allowCompanions && (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#7B5A28]" />
                          <select value={rsvpGuests} onChange={(e) => setRsvpGuests(Number(e.target.value))} className="flex-1 rounded-xl border border-[#B88948]/60 bg-white px-3 py-2 text-sm">
                            {Array.from({ length: Math.max(1, data.maxGuests) }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>{n} {isAr ? (n === 1 ? "ضيف" : "ضيوف") : n === 1 ? "Guest" : "Guests"}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      <textarea rows={2} value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} placeholder={isAr ? "كلمة تهنئة للعروسين..." : "Warm wishes..."} className="w-full rounded-xl border border-[#B88948]/60 bg-white px-3.5 py-2 text-sm" />
                      {rsvpError && <p className="text-xs font-bold text-red-700">{rsvpError}</p>}
                      <button type="submit" disabled={!rsvpChoice || rsvpSubmitting} data-testid="rmw-rsvp-submit" className="w-full py-3 rounded-full bg-[#090807] text-[#D9AF70] border border-[#D9AF70] text-xs font-bold disabled:opacity-45 cursor-pointer">
                        {rsvpSubmitting ? (isAr ? "جارٍ التوثيق..." : "Saving...") : isAr ? "توقيع سجل الضيوف" : "Sign the Guestbook"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* FINALE — RIYADH MIDNIGHT SKYLINE (OR CRYSTAL BALLROOM IN PRIVACY MODE!) */}
          <section data-testid="rmw-midnight-finale" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-3xl overflow-hidden border border-[#D9AF70]/70 bg-[#090807] shadow-2xl">
              <img
                src={showPeopleFinale ? getScene("finale") : getScene("kosha")}
                alt={showPeopleFinale ? (isAr ? "العروسان فوق سماء الرياض" : "Riyadh Skyline Finale") : (isAr ? "القاعة الملكية والكريستال" : "Royal Crystal Ballroom")}
                className="w-full h-[460px] object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#090807]/90 via-transparent to-[#090807]/95" />

              {data.enableEffects && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
                  <span className="rmw-firework absolute top-14 start-6 w-14 h-14 rounded-full border border-dashed border-[#D9AF70]/80" />
                  <span className="rmw-firework absolute top-16 end-6 w-16 h-16 rounded-full border border-dashed border-[#FAF1E2]/70" style={{ animationDelay: "1.2s" }} />
                </div>
              )}

              <div className="absolute top-8 inset-x-6 text-center z-10">
                <p className="text-xl sm:text-2xl font-bold text-[#FAF1E2]" style={{ fontFamily: calligraphyFont }}>
                  {data.closingHeading}
                </p>
                <p className="text-xs text-[#FAF1E2]/80 mt-2">{data.closingSub}</p>
                <p className="text-sm font-bold text-[#D9AF70] mt-2" style={{ fontFamily: calligraphyFont }}>
                  {data.groomName} {isAr ? "و" : "&"} {data.brideName}
                </p>
              </div>

              <div className="absolute bottom-5 inset-x-4 text-center z-10">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${data.groomName} & ${data.brideName} — ${formattedDate}`)}`} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#25D366] text-[#0b2a14] text-xs font-bold flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {isAr ? "واتساب" : "WhatsApp"}
                  </a>
                  <button type="button" onClick={handleShare} className="px-3.5 py-2 rounded-full bg-[#D9AF70] text-[#090807] text-xs font-bold flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5" />
                    {isAr ? "مشاركة" : "Share"}
                  </button>
                  <button type="button" onClick={() => handleCopy(window.location.href, "link")} className="px-3.5 py-2 rounded-full bg-[#151210] border border-[#D9AF70]/60 text-[#FAF1E2] text-xs font-semibold flex items-center gap-1">
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[#D9AF70]" /> : <Copy className="w-3.5 h-3.5 text-[#D9AF70]" />}
                    {copiedLink ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy"}
                  </button>
                  <button type="button" onClick={handleReplay} className="px-3.5 py-2 rounded-full bg-[#151210] border border-[#D9AF70]/60 text-[#FAF1E2] text-xs font-semibold flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5 text-[#D9AF70]" />
                    {isAr ? "إعادة" : "Replay"}
                  </button>
                </div>
                <p className="mt-3 text-[10px] tracking-[0.28em] uppercase text-[#D9AF70]/80">
                  INVAILIX · ROYAL MIDNIGHT
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* COMMERCIAL CUSTOMIZATION & SAUDI PRIVACY DRAWER                   */}
      {/* ================================================================= */}
      {mounted &&
        drawerOpen &&
        createPortal(
          <div dir={dir} data-testid="rmw-customize-drawer" className="fixed inset-0 z-[100] flex justify-end bg-black/75 backdrop-blur-sm" onClick={() => setDrawerOpen(false)}>
            <div className="w-full max-w-md bg-[#090807] text-[#FAF1E2] h-full overflow-y-auto border-s border-[#D9AF70]/60 p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[#D9AF70]/30 pb-3 mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#D9AF70]">{isAr ? "تخصيص ليلة العمر" : "Customize Royal Midnight"}</h3>
                  <p className="text-[11px] text-[#FAF1E2]/70">{isAr ? "يشمل إعدادات خصوصية الأعراس السعودية" : "Includes Saudi privacy controls"}</p>
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-full bg-[#151210] border border-[#D9AF70]/50"><X className="w-4 h-4" /></button>
              </div>

              {notice && <div className="mb-3 rounded-xl bg-[#151210] border border-[#D9AF70] px-3 py-2 text-xs text-[#D9AF70]">{notice}</div>}

              <div className="grid grid-cols-3 gap-1.5 mb-4 text-[11px]">
                {(["names", "details", "privacy"] as const).map((tab) => (
                  <button key={tab} type="button" onClick={() => setDrawerTab(tab)} className={`py-2 rounded-full font-bold border ${drawerTab === tab ? "bg-[#D9AF70] text-[#090807] border-[#D9AF70]" : "bg-[#151210] text-[#FAF1E2] border-[#D9AF70]/35"}`}>
                    {tab === "names" ? (isAr ? "الأسماء والبرنامج" : "Names") : tab === "details" ? (isAr ? "التفاصيل" : "Details") : isAr ? "الخصوصية والوسائط" : "Privacy"}
                  </button>
                ))}
              </div>

              {drawerTab === "names" && (
                <div className="space-y-3 text-xs pb-8">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "اسم العريس" : "Groom"}</label>
                      <input type="text" value={data.groomName} onChange={(e) => updateData({ groomName: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "اسم العروس" : "Bride"}</label>
                      <input type="text" value={data.brideName} onChange={(e) => updateData({ brideName: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "عائلة العريس" : "Groom Family"}</label>
                      <input type="text" value={data.groomFamily} onChange={(e) => updateData({ groomFamily: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "عائلة العروس" : "Bride Family"}</label>
                      <input type="text" value={data.brideFamily} onChange={(e) => updateData({ brideFamily: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "اسم المدعو" : "Guest Name"}</label>
                    <input type="text" value={data.guestName} onChange={(e) => updateData({ guestName: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "العبارة الافتتاحية" : "Opening Phrase"}</label>
                    <input type="text" value={data.openingPhrase} onChange={(e) => updateData({ openingPhrase: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "نص الدعوة" : "Invitation Text"}</label>
                    <textarea rows={2} value={data.invitationText} onChange={(e) => updateData({ invitationText: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "برنامج الليلة" : "Evening Timeline"}</label>
                    <div className="flex gap-1.5 mb-2">
                      <input type="text" value={newStepTitle} onChange={(e) => setNewStepTitle(e.target.value)} placeholder={isAr ? "اسم المحطة..." : "Step..."} className="flex-1 rounded-lg bg-[#151210] border border-[#D9AF70]/45 px-2.5 py-1.5" />
                      <input type="time" value={newStepTime} onChange={(e) => setNewStepTime(e.target.value)} className="rounded-lg bg-[#151210] border border-[#D9AF70]/45 px-2 py-1.5" />
                      <button type="button" onClick={handleSaveJourneyItem} className="px-3 rounded-lg bg-[#D9AF70] text-[#090807] font-bold"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                    {data.journey.map((j, i) => (
                      <div key={j.id} className="flex items-center justify-between gap-1.5 bg-[#151210] px-2.5 py-1.5 rounded-lg mb-1.5 border border-[#D9AF70]/25">
                        <span className="truncate flex-1">{j.title}</span>
                        <span className="text-[#D9AF70] font-mono">{j.time}</span>
                        <button type="button" onClick={() => moveJourney(i, -1)} className="text-[#D9AF70]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => moveJourney(i, 1)} className="text-[#D9AF70]"><ArrowDown className="w-3 h-3" /></button>
                        <button type="button" onClick={() => { setEditingStepId(j.id); setNewStepTitle(j.title); setNewStepTime(j.time); }} className="text-[#D9AF70]"><Pencil className="w-3 h-3" /></button>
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
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "التاريخ الميلادي" : "Date"}</label>
                      <input type="date" value={data.date} onChange={(e) => updateData({ date: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "الوقت" : "Time"}</label>
                      <input type="time" value={data.time} onChange={(e) => updateData({ time: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "التاريخ الهجري" : "Hijri Date"}</label>
                      <input type="text" value={data.hijriDate} onChange={(e) => updateData({ hijriDate: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
                      <select value={data.timezone} onChange={(e) => updateData({ timezone: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2">
                        {COMMON_TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "القاعة" : "Venue"}</label>
                    <input type="text" value={data.venue} onChange={(e) => updateData({ venue: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "المدينة والعنوان" : "City & Address"}</label>
                    <input type="text" value={data.address} onChange={(e) => updateData({ address: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "رابط Google Maps" : "Maps URL"}</label>
                    <input type="url" value={data.mapUrl} onChange={(e) => updateData({ mapUrl: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[#D9AF70] mb-1 text-[10px]">{isAr ? "الاستقبال" : "Reception"}</label>
                      <input type="time" value={data.receptionTime} onChange={(e) => updateData({ receptionTime: e.target.value })} className="w-full rounded-lg bg-[#151210] border border-[#D9AF70]/45 px-2 py-1.5" />
                    </div>
                    <div>
                      <label className="block text-[#D9AF70] mb-1 text-[10px]">{isAr ? "الزفة" : "Zaffa"}</label>
                      <input type="time" value={data.zaffaTime} onChange={(e) => updateData({ zaffaTime: e.target.value })} className="w-full rounded-lg bg-[#151210] border border-[#D9AF70]/45 px-2 py-1.5" />
                    </div>
                    <div>
                      <label className="block text-[#D9AF70] mb-1 text-[10px]">{isAr ? "العشاء" : "Dinner"}</label>
                      <input type="time" value={data.dinnerTime} onChange={(e) => updateData({ dinnerTime: e.target.value })} className="w-full rounded-lg bg-[#151210] border border-[#D9AF70]/45 px-2 py-1.5" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[#D9AF70] mb-1 font-bold">{isAr ? "الرسالة الختامية" : "Closing Message"}</label>
                    <input type="text" value={data.closingHeading} onChange={(e) => updateData({ closingHeading: e.target.value })} className="w-full rounded-xl bg-[#151210] border border-[#D9AF70]/45 px-3 py-2" />
                  </div>
                </div>
              )}

              {drawerTab === "privacy" && (
                <div className="space-y-4 text-xs pb-8">
                  <div data-testid="rmw-privacy-mode" className="p-3.5 rounded-2xl bg-[#151210] border border-[#D9AF70]/60 space-y-2">
                    <p className="font-bold text-[#D9AF70] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      {isAr ? "خصوصية الأعراس السعودية" : "Saudi Wedding Privacy"}
                    </p>
                    {PRIVACY_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        data-testid={`rmw-privacy-${m.id}`}
                        onClick={() => updateData({ privacyMode: m.id })}
                        className={`w-full text-start px-3 py-2 rounded-xl border font-semibold ${
                          data.privacyMode === m.id
                            ? "bg-[#D9AF70] text-[#090807] border-[#D9AF70]"
                            : "bg-[#090807] text-[#FAF1E2] border-[#D9AF70]/30"
                        }`}
                      >
                        {isAr ? m.ar : m.en}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#151210] border border-[#D9AF70] font-bold cursor-pointer">
                    <Film className="w-3.5 h-3.5 text-[#D9AF70]" />
                    <span>{isAr ? "رفع فيديو افتتاحي شخصي (ObjectURL)" : "Upload Custom Video"}</span>
                    <input type="file" accept="video/*" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0])} />
                  </label>

                  <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#D9AF70] text-[#090807] font-bold cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? "رفع صور إضافية" : "Upload Extra Photos"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddExtraPhoto(e.target.files?.[0])} />
                  </label>

                  <div className="p-3 rounded-2xl bg-[#151210] border border-[#D9AF70]/40 space-y-2">
                    <p className="font-bold text-[#D9AF70]">{isAr ? "استبدال الصور الافتراضية" : "Replace Default Scenes"}</p>
                    {SCENE_LABELS.map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#D9AF70]/15">
                        <span className="truncate">{isAr ? s.ar : s.en}</span>
                        <label className="p-1.5 rounded-lg bg-[#D9AF70] text-[#090807] cursor-pointer shrink-0">
                          <Upload className="w-3 h-3" />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSceneUpload(s.key, e.target.files?.[0])} />
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-2xl bg-[#151210] border border-[#D9AF70]/40 space-y-2">
                    <p className="font-bold text-[#D9AF70]">{isAr ? "إظهار / إخفاء الأقسام" : "Section Toggles"}</p>
                    {([["showGallery", isAr ? "ممر الصور" : "Gallery"], ["showTimepiece", isAr ? "الساعة الملكية" : "Timepiece"], ["showLetter", isAr ? "الدعوة الملكية" : "Letter"], ["showJourney", isAr ? "برنامج الليلة" : "Timeline"], ["showMap", isAr ? "الموقع" : "Map"], ["showGuestbook", isAr ? "سجل الضيوف" : "Guestbook"]] as const).map(([k, l]) => (
                      <button key={k} type="button" onClick={() => updateData({ sections: { ...data.sections, [k]: !data.sections[k] } })} className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#090807] border border-[#D9AF70]/25">
                        <span>{l}</span>
                        {data.sections[k] ? <Eye className="w-3.5 h-3.5 text-[#D9AF70]" /> : <EyeOff className="w-3.5 h-3.5 text-gray-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
