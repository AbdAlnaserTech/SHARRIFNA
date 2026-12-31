"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  TrainFront,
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
  Crop,
  Film,
  Shirt,
  Info,
  Globe,
  Maximize2,
  Plus,
  Compass,
  Award,
  ArrowRight,
  ArrowLeft,
  Stamp,
  Coffee,
  Mountain,
  Flag,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface AlpineWinterExpressShowcaseProps {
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

type AweOccasionType =
  | "WINTER_CELEBRATION"
  | "BIRTHDAY"
  | "ANNIVERSARY"
  | "ENGAGEMENT"
  | "FAMILY_GATHERING"
  | "PRIVATE_DINNER"
  | "CORPORATE_CELEBRATION";

type CropFocus = "center" | "top" | "bottom";

type SceneMediaKey =
  | "boardingTicket"
  | "departureStation"
  | "alpineValley"
  | "privateCompartment"
  | "afternoonTea"
  | "viaductBridge"
  | "locomotiveWheels"
  | "stationArrival";

interface CompartmentPhotoItem {
  id: string;
  src: string;
  caption: string;
  crop: CropFocus;
}

interface AwePersonalization {
  eventType: AweOccasionType;
  eventTitle: string;
  hostName: string;
  guestName: string;
  birthdayName: string;
  age: string;
  brideName: string;
  groomName: string;
  welcomeMessage: string;
  invitationText: string;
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
  galleryPhotos: CompartmentPhotoItem[];
}

const AWE_BASE_KEY = "invailix:alpine-winter-express:v1";

const AWE_ASSETS: Record<SceneMediaKey, string> & { defaultVideo: string } = {
  boardingTicket: "/images/templates/alpine-winter-express/boarding-ticket.webp",
  departureStation: "/images/templates/alpine-winter-express/departure-station.webp",
  alpineValley: "/images/templates/alpine-winter-express/alpine-valley-train.webp",
  privateCompartment: "/images/templates/alpine-winter-express/private-compartment.webp",
  afternoonTea: "/images/templates/alpine-winter-express/afternoon-tea.webp",
  viaductBridge: "/images/templates/alpine-winter-express/viaduct-bridge.webp",
  locomotiveWheels: "/images/templates/alpine-winter-express/locomotive-wheels.webp",
  stationArrival: "/images/templates/alpine-winter-express/station-arrival.webp",
  defaultVideo: "/videos/themes/reel_alpine_winter_express.mp4",
};

const OCCASION_OPTIONS: Array<{ id: AweOccasionType; ar: string; en: string }> = [
  { id: "WINTER_CELEBRATION", ar: "احتفال شتوي", en: "Winter Celebration" },
  { id: "BIRTHDAY", ar: "عيد ميلاد", en: "Birthday" },
  { id: "ANNIVERSARY", ar: "ذكرى سنوية", en: "Anniversary" },
  { id: "ENGAGEMENT", ar: "خطوبة", en: "Engagement" },
  { id: "FAMILY_GATHERING", ar: "لقاء عائلي", en: "Family Gathering" },
  { id: "PRIVATE_DINNER", ar: "عشاء خاص", en: "Private Dinner" },
  { id: "CORPORATE_CELEBRATION", ar: "احتفال شركات", en: "Corporate Celebration" },
];

const SCENE_LABELS: Array<{ key: SceneMediaKey; ar: string; en: string }> = [
  { key: "boardingTicket", ar: "تذكرة الصعود (الغلاف)", en: "Boarding Ticket (Cover)" },
  { key: "departureStation", ar: "محطة الانطلاق", en: "Departure Station" },
  { key: "alpineValley", ar: "وادي الألب", en: "Alpine Valley" },
  { key: "privateCompartment", ar: "المقصورة الخاصة", en: "Private Compartment" },
  { key: "afternoonTea", ar: "شاي ما بعد الظهيرة", en: "Afternoon Tea" },
  { key: "viaductBridge", ar: "الجسر الحجري", en: "Stone Viaduct Bridge" },
  { key: "locomotiveWheels", ar: "عجلات القاطرة", en: "Locomotive Wheels" },
  { key: "stationArrival", ar: "محطة الوصول", en: "Arrival Station" },
];

// Deterministic steam puffs (zero Math.random for SSR hydration parity)
const STEAM_PUFFS = [
  { id: 1, left: 10, bottom: 8, size: 180, dur: 6.2, delay: 0.0 },
  { id: 2, left: 32, bottom: 18, size: 220, dur: 7.4, delay: 0.4 },
  { id: 3, left: 56, bottom: 10, size: 200, dur: 6.8, delay: 0.2 },
  { id: 4, left: 78, bottom: 16, size: 240, dur: 7.8, delay: 0.6 },
  { id: 5, left: 22, bottom: 26, size: 160, dur: 5.9, delay: 0.8 },
  { id: 6, left: 68, bottom: 24, size: 190, dur: 6.5, delay: 0.3 },
];

const COMMON_TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/Zurich",
  "Europe/London",
  "America/New_York",
  "UTC",
];

function computeTargetEpochMs(dateIso: string, timeStr: string, timezone: string): number {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : "2027-12-18";
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "18:30";
  const [y, m, d] = safeDate.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  const approxUtc = Date.UTC(y || 2027, (m || 12) - 1, d || 18, hh || 18, mm || 30, 0);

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

function playSteamWhistleSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Gentle classic three-chime railway steam whistle chord
    const freqs = [392.0, 493.88, 587.33];
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.08, now + 0.18);
    masterGain.gain.setValueAtTime(0.065, now + 0.72);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
    masterGain.connect(ctx.destination);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f * 0.99, now);
      osc.frequency.linearRampToValueAtTime(f, now + 0.12);
      osc.frequency.setValueAtTime(f, now + 0.9);
      osc.frequency.linearRampToValueAtTime(f * 0.975, now + 1.5);
      osc.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.6);
    });

    // Subtle soft steam hiss burst
    const bufferSize = ctx.sampleRate * 1.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.sin(i * 0.37) * 0.4 + Math.cos(i * 1.13) * 0.6) * 0.12;
    }
    const hiss = ctx.createBufferSource();
    hiss.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, now);
    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.001, now);
    hissGain.gain.linearRampToValueAtTime(0.035, now + 0.25);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    hiss.connect(filter);
    filter.connect(hissGain);
    hissGain.connect(ctx.destination);
    hiss.start(now);

    setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 1800);
  } catch {
    // Gracefully ignore audio restrictions
  }
}

function SplitFlapUnit({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [flipKey, setFlipKey] = useState(0);
  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      prevValue.current = value;
      setFlipKey((k) => k + 1);
    }
  }, [value]);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="relative min-w-[3.75rem] h-16 sm:min-w-[4.5rem] sm:h-[4.5rem] px-2 rounded-lg border border-[#E5A952]/55 bg-[#1B232C] shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_6px_14px_rgba(0,0,0,0.45)] flex items-center justify-center overflow-hidden"
        style={{ perspective: "400px" }}
      >
        {/* Top/Bottom flap split hinge */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-[1.5px] bg-[#0F1419] z-20 shadow-[0_1px_0_rgba(229,169,82,0.22)]"
        />
        <span
          aria-hidden="true"
          className="absolute left-0.5 top-1/2 -translate-y-1/2 w-1.5 h-2.5 rounded-sm bg-[#493126] border border-[#E5A952]/40 z-30"
        />
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-1.5 h-2.5 rounded-sm bg-[#493126] border border-[#E5A952]/40 z-30"
        />
        <span
          key={flipKey}
          className="awe-flap-flip font-mono text-2xl sm:text-3xl font-bold tracking-wider text-[#F7F1E6] tabular-nums select-none"
          style={{ textShadow: "0 1px 0 rgba(0,0,0,0.6)" }}
        >
          {value}
        </span>
      </div>
      <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#E5A952]">
        {label}
      </span>
    </div>
  );
}

export function AlpineWinterExpressShowcase({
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
  customPhotoUrl = null,
  heroVideoUrl = null,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
  storageScope,
  disableLocalDraftOverwrite = false,
}: AlpineWinterExpressShowcaseProps) {
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const storageKey = useMemo(() => {
    const scope = (storageScope || "preview").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${AWE_BASE_KEY}:${scope}`;
  }, [storageScope]);

  const defaultDate = useMemo(() => {
    if (eventDate && /^\d{4}-\d{2}-\d{2}/.test(eventDate)) {
      return eventDate.split("T")[0] || "2027-12-18";
    }
    return "2027-12-18";
  }, [eventDate]);

  const defaultTime = useMemo(() => {
    if (eventDate && eventDate.includes("T")) {
      const timePart = eventDate.split("T")[1]?.slice(0, 5);
      if (timePart && /^\d{2}:\d{2}$/.test(timePart)) return timePart;
    }
    return "18:30";
  }, [eventDate]);

  const buildInitialData = useCallback((): AwePersonalization => {
    const cleanTitle = (isAr ? headlineAr || titleAr : headlineEn || titleEn) || (
      isAr ? "رحلة قطار الشتاء الذهبي" : "Alpine Winter Express Soiree"
    );
    return {
      eventType: "WINTER_CELEBRATION",
      eventTitle: cleanTitle,
      hostName:
        (isAr ? hostsAr : hostsEn) ||
        (isAr ? "بدعوة كريمة من العائلة الكريمة" : "Hosted with warm regards"),
      guestName: guestNameProp || (isAr ? "ضيفنا الكريم" : "Honored Guest"),
      birthdayName: birthdayNameProp || "",
      age: (isAr ? ageLabelAr : ageLabelEn) || "",
      brideName: brideNameProp || "",
      groomName: groomNameProp || "",
      welcomeMessage: isAr
        ? "رحلة استثنائية تنتظر حضوركم"
        : "An extraordinary journey awaits your presence",
      invitationText:
        (isAr ? poemAr : poemEn) ||
        (isAr
          ? "بين قمم الألب المكللة بالثلوج ودفء المقصورة الملكية، ندعوكم لمرافقتنا في أمسية دافئة تجمعنا بالمحبة والفرح."
          : "Across snow-crowned alpine peaks and the warmth of a private mahogany compartment, join us for an unforgettable evening of warmth and celebration."),
      closingMessage:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr
          ? "حضوركم هو أجمل ما يكتمل به وصولنا... ننتظركم على رصيف المحطة."
          : "Your presence completes our arrival — we await you on the station platform."),
      date: defaultDate,
      time: defaultTime,
      timezone: timezone || "Asia/Riyadh",
      venue:
        (isAr ? venueAr : venueEn) ||
        (isAr ? "فندق القمة الألبي الكبير" : "Grand Alpine Summit Hotel"),
      address:
        (isAr ? cityAr : cityEn) ||
        (isAr ? "الرياض · حي السفارات" : "Riyadh · Diplomatic Quarter"),
      mapUrl:
        mapUrl ||
        "https://www.google.com/maps/search/?api=1&query=Riyadh+Diplomatic+Quarter",
      dressCode:
        (isAr ? dressCodeAr : dressCodeEn) ||
        (isAr
          ? "إطلالة شتوية أنيقة بدرجات القرمزي والذهبي والكحلي"
          : "Winter formal elegance — crimson, gold, or midnight navy"),
      instructions:
        (isAr ? notesAr : notesEn) ||
        (isAr
          ? "تُفتح بوابات الرصيف قبل موعد الانطلاق بثلاثين دقيقة."
          : "Platform gates open thirty minutes prior to departure."),
      personalPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      sceneCrops: {},
      galleryPhotos: [
        {
          id: "win-1",
          src: AWE_ASSETS.privateCompartment,
          caption: isAr ? "إطلالة المقصورة الخاصة" : "Private Compartment View",
          crop: "center",
        },
        {
          id: "win-2",
          src: AWE_ASSETS.viaductBridge,
          caption: isAr ? "عبور الجسر الحجري فوق الشلال" : "Stone Viaduct Crossing",
          crop: "center",
        },
        {
          id: "win-3",
          src: AWE_ASSETS.locomotiveWheels,
          caption: isAr ? "انطلاق القاطرة البخارية" : "Steam Locomotive Craft",
          crop: "center",
        },
      ],
    };
  }, [
    isAr,
    headlineAr,
    headlineEn,
    titleAr,
    titleEn,
    hostsAr,
    hostsEn,
    guestNameProp,
    birthdayNameProp,
    ageLabelAr,
    ageLabelEn,
    brideNameProp,
    groomNameProp,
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

  const [data, setData] = useState<AwePersonalization>(buildInitialData);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<"ticket" | "punching" | "video" | "journey">("ticket");
  const [whistleEnabled, setWhistleEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeStation, setActiveStation] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"details" | "media">("details");
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<CompartmentPhotoItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  // RSVP state
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Countdown state
  const [nowMs, setNowMs] = useState<number | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stationRefs = useRef<Array<HTMLElement | null>>([null, null, null, null, null]);

  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load scoped draft only when allowed
  useEffect(() => {
    if (disableLocalDraftOverwrite) return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AwePersonalization>;
        setData((prev) => ({
          ...prev,
          ...parsed,
          galleryPhotos:
            Array.isArray(parsed.galleryPhotos) && parsed.galleryPhotos.length > 0
              ? parsed.galleryPhotos
              : prev.galleryPhotos,
        }));
      }
    } catch {
      // Ignore corrupt storage
    }
  }, [storageKey, disableLocalDraftOverwrite]);

  // Persist scoped draft safely
  const updateData = useCallback(
    (patch: Partial<AwePersonalization>) => {
      setData((prev) => {
        const next = { ...prev, ...patch };
        if (!disableLocalDraftOverwrite) {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // Quota exceeded (e.g. huge base64) — keep in memory safely
          }
        }
        return next;
      });
    },
    [storageKey, disableLocalDraftOverwrite]
  );

  // Sync incoming editor prop changes into live preview when not locked to draft
  useEffect(() => {
    if (disableLocalDraftOverwrite) {
      setData(buildInitialData());
    }
  }, [disableLocalDraftOverwrite, buildInitialData]);

  // Cleanup object URL for local custom video preview
  useEffect(() => {
    return () => {
      if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(customVideoUrl);
      }
    };
  }, [customVideoUrl]);

  // Scroll-tracked railway indicator across 5 stations
  useEffect(() => {
    if (stage !== "journey") return;
    const handleScroll = () => {
      const container = journeyRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const total = Math.max(container.scrollHeight - window.innerHeight * 0.5, 1);
      const passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
      setScrollProgress(Math.round((passed / total) * 1000) / 1000);

      let nearest = 0;
      let minDist = Infinity;
      stationRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(el.getBoundingClientRect().top - window.innerHeight * 0.32);
        if (dist < minDist) {
          minDist = dist;
          nearest = idx;
        }
      });
      setActiveStation(nearest);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [stage]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || AWE_ASSETS.defaultVideo;
  const getSceneSrc = (key: SceneMediaKey) => data.sceneOverrides[key] || AWE_ASSETS[key];
  const getSceneCrop = (key: SceneMediaKey) => cropToObjectPos(data.sceneCrops[key]);

  // Trigger ticket punch → stamp → whistle → steam → video
  const handleStartJourney = () => {
    if (stage !== "ticket") return;
    if (whistleEnabled) playSteamWhistleSound();
    setStage("punching");
    setVideoFailed(false);
    setTimeout(() => {
      setStage("video");
      setIsPlaying(true);
      requestAnimationFrame(() => {
        videoRef.current?.play().catch(() => {
          setIsPlaying(false);
        });
      });
    }, 1150);
  };

  const handleSkipVideo = () => {
    videoRef.current?.pause();
    setIsPlaying(false);
    setStage("journey");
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
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (v) v.muted = nextMuted;
  };

  // Countdown calculation
  const targetMs = useMemo(
    () => computeTargetEpochMs(data.date, data.time, data.timezone),
    [data.date, data.time, data.timezone]
  );

  const countdown = useMemo(() => {
    if (nowMs === null) {
      return { days: "00", hours: "00", minutes: "00", seconds: "00", arrived: false };
    }
    const diff = targetMs - nowMs;
    if (diff <= 0) {
      return { days: "00", hours: "00", minutes: "00", seconds: "00", arrived: true };
    }
    const d = Math.floor(diff / 86_400_000);
    const h = Math.floor((diff % 86_400_000) / 3_600_000);
    const m = Math.floor((diff % 3_600_000) / 60_000);
    const s = Math.floor((diff % 60_000) / 1000);
    return {
      days: String(d).padStart(2, "0"),
      hours: String(h).padStart(2, "0"),
      minutes: String(m).padStart(2, "0"),
      seconds: String(s).padStart(2, "0"),
      arrived: false,
    };
  }, [nowMs, targetMs]);

  const calendarStartIso = useMemo(() => {
    return new Date(targetMs).toISOString();
  }, [targetMs]);

  const formattedDateDisplay = useMemo(() => {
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

  const formattedTimeDisplay = useMemo(() => {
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

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpChoice) return;
    setRsvpSubmitted(true);
    if (rsvpChoice === "yes" && onRsvpConfirm) {
      onRsvpConfirm();
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.eventTitle,
          text: `${data.welcomeMessage} — ${data.eventTitle}`,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      handleCopyShareLink();
    }
  };

  const handleSceneFileUpload = async (key: SceneMediaKey, file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ sceneOverrides: { ...data.sceneOverrides, [key]: url } });
      setUploadNotice(isAr ? "تم تحديث صورة المشهد بنجاح." : "Scene image updated.");
      setTimeout(() => setUploadNotice(null), 2600);
    } catch (err) {
      setUploadNotice(
        err instanceof Error && err.message === "FILE_TOO_LARGE"
          ? isAr
            ? "حجم الملف أكبر من 4MB."
            : "File exceeds 4MB limit."
          : isAr
          ? "تعذر قراءة الصورة."
          : "Could not read image."
      );
    }
  };

  const handlePersonalPhotoUpload = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ personalPhoto: url });
      setUploadNotice(isAr ? "تمت إضافة صورتك الشخصية داخل المقصورة." : "Personal photo added to compartment.");
      setTimeout(() => setUploadNotice(null), 2600);
    } catch {
      setUploadNotice(isAr ? "تعذر رفع الصورة (الحد الأقصى 4MB)." : "Upload failed (4MB max).");
    }
  };

  const handleAddGalleryPhoto = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      const nextItem: CompartmentPhotoItem = {
        id: `win-${Date.now()}`,
        src: url,
        caption: isAr ? "لقطة من الرحلة" : "Journey Snapshot",
        crop: "center",
      };
      updateData({ galleryPhotos: [...data.galleryPhotos, nextItem] });
      setUploadNotice(isAr ? "أضيفت الصورة إلى نوافذ المقصورة." : "Photo added to compartment windows.");
      setTimeout(() => setUploadNotice(null), 2600);
    } catch {
      setUploadNotice(isAr ? "تعذر رفع الصورة (4MB كحد أقصى)." : "Upload failed (4MB max).");
    }
  };

  const handleMoveGallery = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= data.galleryPhotos.length) return;
    const copy = [...data.galleryPhotos];
    const [moved] = copy.splice(index, 1);
    if (moved) {
      copy.splice(nextIdx, 0, moved);
      updateData({ galleryPhotos: copy });
    }
  };

  const handleRemoveGallery = (id: string) => {
    updateData({ galleryPhotos: data.galleryPhotos.filter((g) => g.id !== id) });
  };

  const handleCustomVideoUpload = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setUploadNotice(isAr ? "يرجى اختيار ملف فيديو صالح." : "Please select a valid video file.");
      return;
    }
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    const objUrl = URL.createObjectURL(file);
    setCustomVideoUrl(objUrl);
    setVideoFailed(false);
    setUploadNotice(
      isAr
        ? "تم تعيين معاينة الفيديو محلياً دون المساس بالفيديو الأصلي للقالب."
        : "Local video preview loaded without overwriting template assets."
    );
    setTimeout(() => setUploadNotice(null), 3500);
  };

  const handleRestoreMedia = () => {
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(null);
    updateData({
      personalPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      sceneCrops: {},
      galleryPhotos: [
        {
          id: "win-1",
          src: AWE_ASSETS.privateCompartment,
          caption: isAr ? "إطلالة المقصورة الخاصة" : "Private Compartment View",
          crop: "center",
        },
        {
          id: "win-2",
          src: AWE_ASSETS.viaductBridge,
          caption: isAr ? "عبور الجسر الحجري فوق الشلال" : "Stone Viaduct Crossing",
          crop: "center",
        },
        {
          id: "win-3",
          src: AWE_ASSETS.locomotiveWheels,
          caption: isAr ? "انطلاق القاطرة البخارية" : "Steam Locomotive Craft",
          crop: "center",
        },
      ],
    });
    setUploadNotice(isAr ? "تمت استعادة الوسائط الأصلية للقالب." : "Original template media restored.");
    setTimeout(() => setUploadNotice(null), 2600);
  };

  const showBirthdayFields = data.eventType === "BIRTHDAY";
  const showCoupleFields = data.eventType === "ENGAGEMENT" || data.eventType === "ANNIVERSARY";

  const STATIONS = [
    { id: "departure", code: "01", ar: "الانطلاق", en: "DEPARTURE" },
    { id: "valley", code: "02", ar: "وادي الألب", en: "ALPINE VALLEY" },
    { id: "compartment", code: "03", ar: "المقصورة", en: "COMPARTMENT" },
    { id: "tea", code: "04", ar: "الضيافة", en: "AFTERNOON TEA" },
    { id: "arrival", code: "05", ar: "الوصول", en: "ARRIVAL" },
  ];

  const jumpToStation = (idx: number) => {
    stationRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const arabicFontFamily = "var(--font-ibm-plex-arabic), var(--font-tajawal), sans-serif";
  const englishFontFamily = "var(--font-cinzel), var(--font-cormorant), serif";

  const containerWidthClass =
    viewportMode === "tablet" ? "max-w-[780px] mx-auto" : "max-w-[560px] mx-auto";

  const displayGuest = data.guestName.trim() || (isAr ? "[اسم الضيف]" : "[Guest Name]");

  const NavArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div
      ref={rootRef}
      dir={dir}
      className="relative w-full min-h-[680px] bg-[#26323E] text-[#F7F1E6] overflow-x-hidden select-none sm:select-auto"
      style={{
        fontFamily: isAr ? arabicFontFamily : englishFontFamily,
      }}
    >
      {/* Inline scoped railway animations */}
      <style>{`
        @keyframes awe-steam-drift {
          0% { transform: translate(-8%, 12%) scale(0.85); opacity: 0; }
          30% { opacity: 0.55; }
          100% { transform: translate(12%, -38%) scale(1.45); opacity: 0; }
        }
        @keyframes awe-stamp-slam {
          0% { transform: scale(2.2) rotate(-18deg); opacity: 0; }
          65% { transform: scale(0.94) rotate(-8deg); opacity: 1; }
          100% { transform: scale(1) rotate(-9deg); opacity: 1; }
        }
        @keyframes awe-punch-drop {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(65px) rotate(140deg) scale(0.5); opacity: 0; }
        }
        @keyframes awe-flap-flip {
          0% { transform: rotateX(-80deg); opacity: 0.3; }
          100% { transform: rotateX(0deg); opacity: 1; }
        }
        @keyframes awe-pan-scenery {
          0% { transform: scale(1.06) translateX(-1.5%); }
          50% { transform: scale(1.09) translateX(1.5%); }
          100% { transform: scale(1.06) translateX(-1.5%); }
        }
        @keyframes awe-route-pulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 1; }
        }
        .awe-steam-puff { animation: awe-steam-drift 6.5s ease-out infinite; }
        .awe-stamp-animate { animation: awe-stamp-slam 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .awe-punch-disc { animation: awe-punch-drop 0.65s ease-in forwards; }
        .awe-flap-flip { animation: awe-flap-flip 0.42s ease-out forwards; display: inline-block; }
        .awe-scenery-pan { animation: awe-pan-scenery 18s ease-in-out infinite; }
        .awe-route-glow { animation: awe-route-pulse 2.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .awe-steam-puff, .awe-stamp-animate, .awe-punch-disc, .awe-flap-flip, .awe-scenery-pan, .awe-route-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* OPENING STAGE 1 & 2: FULL-SCREEN BOARDING TICKET + PUNCH + STEAM  */}
      {/* ================================================================= */}
      {(stage === "ticket" || stage === "punching") && (
        <section
          data-testid="awe-opening-ticket"
          className="relative min-h-[100svh] flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden bg-[#26323E]"
        >
          {/* Ambient background cover image */}
          <img
            src={getSceneSrc("boardingTicket")}
            alt={isAr ? "تذكرة قطار الشتاء الذهبي" : "Alpine Winter Express Boarding Ticket"}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
            style={{ objectPosition: getSceneCrop("boardingTicket") }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#26323E]/85 via-[#493126]/65 to-[#1A222B]/95"
          />

          {/* Top Floating Controls */}
          <div className="absolute top-4 inset-x-4 z-30 flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              {onToggleLocale && (
                <button
                  type="button"
                  onClick={() => onToggleLocale(isAr ? "en" : "ar")}
                  className="px-3 py-1.5 rounded-full border border-[#E5A952]/55 bg-[#26323E]/85 text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:bg-[#7A1F24] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-[#E5A952]" />
                  {isAr ? "EN" : "AR"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setWhistleEnabled((w) => !w)}
                aria-label={isAr ? "صوت صافرة القطار" : "Train whistle sound"}
                className="px-3 py-1.5 rounded-full border border-[#E5A952]/50 bg-[#26323E]/85 text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:border-[#E5A952] transition-colors"
              >
                {whistleEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#E5A952]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#F7F1E6]/60" />
                )}
                <span className="hidden sm:inline">
                  {isAr ? "صافرة البخار" : "Whistle"}
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="awe-open-customize-btn"
              className="px-3.5 py-1.5 rounded-full border border-[#E5A952]/65 bg-[#493126]/90 text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:bg-[#7A1F24] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5A952]" />
              {isAr ? "تخصيص" : "Customize"}
            </button>
          </div>

          {/* Perforated Vintage Boarding Ticket Card */}
          <div className="relative z-20 w-full max-w-[460px]">
            <div className="relative rounded-2xl border-2 border-[#E5A952] bg-[#F7F1E6] text-[#26323E] shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden">
              {/* Royal crimson railway header bar */}
              <div className="bg-[#7A1F24] text-[#F7F1E6] px-5 py-3.5 flex items-center justify-between border-b-2 border-[#E5A952]">
                <div className="flex items-center gap-2">
                  <TrainFront className="w-5 h-5 text-[#E5A952]" />
                  <div>
                    <p
                      className="text-[10px] tracking-[0.2em] uppercase text-[#E5A952] font-bold"
                      style={{ fontFamily: englishFontFamily }}
                    >
                      ALPINE WINTER EXPRESS
                    </p>
                    <p className="text-xs font-bold">
                      {isAr ? "تذكرة صعود الدرجة الملكية" : "Royal Class Boarding Pass"}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono border border-[#E5A952]/70 px-2 py-0.5 rounded bg-[#493126]/60 text-[#E5A952]">
                  CAR 01 · NO. 18
                </span>
              </div>

              {/* Ticket Body */}
              <div className="relative px-6 py-7 text-center">
                {/* Brass filigree inner frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-xl border border-dashed border-[#493126]/35"
                />

                {/* Punch notch effect when punching */}
                {stage === "punching" && (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#26323E] border-2 border-[#E5A952] z-30 shadow-inner"
                    />
                    <span
                      aria-hidden="true"
                      className="awe-punch-disc absolute left-1 top-1/2 w-5 h-5 rounded-full bg-[#F7F1E6] border border-[#E5A952] z-30"
                    />
                    <div
                      aria-hidden="true"
                      className="awe-stamp-animate absolute top-6 end-5 z-30 px-3.5 py-2 rounded-lg border-2 border-[#7A1F24] bg-[#F7F1E6]/90 text-[#7A1F24] font-bold text-xs tracking-wider shadow-lg"
                    >
                      <div className="flex items-center gap-1">
                        <Stamp className="w-3.5 h-3.5" />
                        <span>{isAr ? "مُعتَمد للانطلاق" : "VALIDATED"}</span>
                      </div>
                    </div>
                  </>
                )}

                <p className="relative z-10 text-xs font-bold tracking-[0.18em] uppercase text-[#7A1F24] mb-2">
                  {data.welcomeMessage}
                </p>

                <p className="relative z-10 text-sm text-[#493126] font-medium mb-1">
                  {isAr
                    ? `إلى ضيفنا العزيز ${displayGuest}`
                    : `To our honored guest, ${displayGuest}`}
                </p>

                <h1
                  className="relative z-10 text-2xl sm:text-3xl font-bold text-[#26323E] leading-snug mt-3 mb-4"
                  style={{ fontFamily: isAr ? arabicFontFamily : englishFontFamily }}
                >
                  {data.eventTitle}
                </h1>

                {/* Perforated Divider Line */}
                <div className="relative z-10 my-5 flex items-center gap-2">
                  <span className="-ms-9 w-5 h-5 rounded-full bg-[#26323E] border border-[#E5A952]/70 shrink-0" />
                  <div className="flex-1 border-t-2 border-dashed border-[#493126]/35" />
                  <Ticket className="w-4 h-4 text-[#7A1F24] shrink-0" />
                  <div className="flex-1 border-t-2 border-dashed border-[#493126]/35" />
                  <span className="-me-9 w-5 h-5 rounded-full bg-[#26323E] border border-[#E5A952]/70 shrink-0" />
                </div>

                {/* Route stub info */}
                <div className="relative z-10 grid grid-cols-2 gap-3 text-start text-xs mb-6 bg-[#EDE3D2]/70 p-3 rounded-lg border border-[#493126]/15">
                  <div>
                    <p className="text-[10px] font-bold text-[#7A1F24] uppercase">
                      {isAr ? "الموعد" : "DEPARTURE"}
                    </p>
                    <p className="font-bold text-[#26323E] mt-0.5 truncate">
                      {data.date}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#7A1F24] uppercase">
                      {isAr ? "الوجهة" : "DESTINATION"}
                    </p>
                    <p className="font-bold text-[#26323E] mt-0.5 truncate">
                      {data.venue}
                    </p>
                  </div>
                </div>

                {/* Main CTA Button */}
                <button
                  type="button"
                  onClick={handleStartJourney}
                  disabled={stage === "punching"}
                  data-testid="awe-start-journey-btn"
                  className="relative z-10 w-full py-3.5 px-6 rounded-xl bg-[#7A1F24] hover:bg-[#5E161A] disabled:opacity-80 text-[#F7F1E6] font-bold text-base border-2 border-[#E5A952] shadow-[0_8px_22px_rgba(122,31,36,0.45)] flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                >
                  <TrainFront className="w-5 h-5 text-[#E5A952]" />
                  <span>
                    {stage === "punching"
                      ? isAr
                        ? "جارٍ ختم التذكرة..."
                        : "Validating Ticket..."
                      : isAr
                      ? "ابدأ الرحلة"
                      : "Begin the Journey"}
                  </span>
                  <NavArrow className="w-4 h-4 text-[#E5A952]" />
                </button>
              </div>
            </div>

            {/* Subtle skip directly to stations */}
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={handleSkipVideo}
                className="text-xs font-bold text-[#F7F1E6]/80 hover:text-[#E5A952] underline underline-offset-4 transition-colors"
              >
                {isAr ? "تخطي الفيديو والانتقال للمحطات" : "Skip film & view stations"}
              </button>
            </div>
          </div>

          {/* Moving Steam Clouds During Punch Transition */}
          {stage === "punching" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 overflow-hidden motion-reduce:hidden"
            >
              {STEAM_PUFFS.map((p) => (
                <div
                  key={p.id}
                  className="awe-steam-puff absolute rounded-full bg-[#F7F1E6]/65 blur-2xl"
                  style={{
                    left: `${p.left}%`,
                    bottom: `${p.bottom}%`,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    animationDelay: `${p.delay}s`,
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* OPENING STAGE 3: CINEMATIC TRAIN VIDEO WITH FULL CONTROLS         */}
      {/* ================================================================= */}
      {stage === "video" && (
        <section
          data-testid="awe-video-stage"
          className="relative min-h-[100svh] bg-[#141B22] flex flex-col items-center justify-center overflow-hidden"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={getSceneSrc("alpineValley")}
              playsInline
              muted={isMuted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setStage("journey")}
              onError={() => setVideoFailed(true)}
              className="w-full h-full min-h-[100svh] object-cover"
            />
          ) : (
            <div className="relative w-full min-h-[100svh] flex flex-col items-center justify-center p-6 text-center">
              <img
                src={getSceneSrc("alpineValley")}
                alt={data.eventTitle}
                className="absolute inset-0 w-full h-full object-cover opacity-50"
              />
              <div className="relative z-10 max-w-sm rounded-2xl bg-[#26323E]/90 border border-[#E5A952]/55 p-6">
                <p className="text-sm font-bold text-[#F7F1E6] mb-3">
                  {isAr
                    ? "تم عرض مشهد الألب الثابت لضمان سرعة التصفح."
                    : "Showing alpine still frame for smooth viewing."}
                </p>
                <button
                  type="button"
                  onClick={handleSkipVideo}
                  className="px-5 py-2.5 rounded-xl bg-[#7A1F24] border border-[#E5A952] text-[#F7F1E6] text-xs font-bold"
                >
                  {isAr ? "الدخول إلى محطات الرحلة" : "Enter the Stations"}
                </button>
              </div>
            </div>
          )}

          {/* Top cinematic gradient & label */}
          <div className="pointer-events-none absolute top-0 inset-x-0 p-5 bg-gradient-to-b from-[#141B22]/85 to-transparent flex items-center justify-center">
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#E5A952]">
              {isAr ? "قطار الشتاء الذهبي · العرض الافتتاحي" : "Alpine Winter Express · Opening Film"}
            </p>
          </div>

          {/* Bottom Video Playback Controls */}
          <div className="absolute bottom-6 inset-x-4 z-20 max-w-lg mx-auto flex flex-wrap items-center justify-center gap-2.5 bg-[#26323E]/85 border border-[#E5A952]/55 rounded-2xl px-4 py-2.5 shadow-2xl">
            <button
              type="button"
              onClick={handleTogglePlay}
              data-testid="awe-video-play-toggle"
              className="px-3 py-1.5 rounded-lg bg-[#493126] text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:bg-[#7A1F24] transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#E5A952]" /> : <Play className="w-3.5 h-3.5 text-[#E5A952]" />}
              {isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              data-testid="awe-video-mute-toggle"
              className="px-3 py-1.5 rounded-lg bg-[#493126] text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:bg-[#7A1F24] transition-colors"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#E5A952]" /> : <Volume2 className="w-3.5 h-3.5 text-[#E5A952]" />}
              {isMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : isAr ? "كتم" : "Mute"}
            </button>
            <button
              type="button"
              onClick={handleReplayVideo}
              data-testid="awe-video-replay"
              className="px-3 py-1.5 rounded-lg bg-[#493126] text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:bg-[#7A1F24] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E5A952]" />
              {isAr ? "إعادة" : "Replay"}
            </button>
            <button
              type="button"
              onClick={handleSkipVideo}
              data-testid="awe-video-skip"
              className="px-3.5 py-1.5 rounded-lg bg-[#7A1F24] border border-[#E5A952] text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5 hover:bg-[#5E161A] transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5 text-[#E5A952]" />
              {isAr ? "تخطي إلى الدعوة" : "Skip"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* STAGE 4: 5-STATION INTERACTIVE RAILWAY JOURNEY                    */}
      {/* ================================================================= */}
      {stage === "journey" && (
        <div ref={journeyRef} data-testid="awe-journey-canvas" className="relative pb-16">
          {/* Sticky Top Railway Brass Bar */}
          <header className="sticky top-0 z-40 bg-[#1B242E]/95 border-b border-[#E5A952]/40 backdrop-blur-md">
            <div className={`${containerWidthClass} px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2`}>
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-[#7A1F24] border border-[#E5A952] flex items-center justify-center shrink-0">
                  <TrainFront className="w-3.5 h-3.5 text-[#E5A952]" />
                </span>
                <div className="truncate">
                  <p className="text-[11px] font-bold text-[#F7F1E6] truncate">
                    {data.eventTitle}
                  </p>
                  <p className="text-[10px] text-[#E5A952]">
                    {STATIONS[activeStation]?.code} — {isAr ? STATIONS[activeStation]?.ar : STATIONS[activeStation]?.en}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleReplayVideo}
                  aria-label={isAr ? "إعادة فيديو القطار" : "Replay film"}
                  className="p-1.5 rounded-lg border border-[#E5A952]/40 bg-[#26323E] text-[#E5A952] hover:bg-[#7A1F24] hover:text-[#F7F1E6] transition-colors"
                >
                  <Film className="w-3.5 h-3.5" />
                </button>
                {onToggleLocale && (
                  <button
                    type="button"
                    onClick={() => onToggleLocale(isAr ? "en" : "ar")}
                    className="px-2 py-1 rounded-lg border border-[#E5A952]/40 bg-[#26323E] text-[10px] font-bold text-[#F7F1E6]"
                  >
                    {isAr ? "EN" : "AR"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  data-testid="awe-journey-customize-btn"
                  className="px-2.5 py-1 rounded-lg border border-[#E5A952]/65 bg-[#7A1F24] text-[#F7F1E6] text-[10px] font-bold flex items-center gap-1"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#E5A952]" />
                  {isAr ? "تخصيص" : "Edit"}
                </button>
              </div>
            </div>

            {/* Interactive 5-Station Railway Track with Scroll-Tracked Locomotive Indicator */}
            <div className="relative bg-[#12181F] px-3 sm:px-5 pt-2 pb-2.5 border-t border-[#E5A952]/20">
              <div className={`${containerWidthClass} relative`}>
                <div
                  aria-hidden="true"
                  className="relative h-1.5 w-full rounded-full bg-[#26323E] overflow-visible"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7A1F24] via-[#E5A952] to-[#F7F1E6] transition-all duration-150"
                    style={{ width: `${Math.max(4, scrollProgress * 100)}%` }}
                  />
                  {/* Moving locomotive dot along the horizontal track */}
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#E5A952] border-2 border-[#7A1F24] shadow-[0_0_8px_#E5A952] transition-all duration-150"
                    style={{
                      [isAr ? "right" : "left"]: `calc(${Math.min(Math.max(scrollProgress * 100, 0), 96)}%)`,
                    }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  {STATIONS.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => jumpToStation(idx)}
                      title={`${st.code} — ${isAr ? st.ar : st.en}`}
                      className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                        activeStation === idx
                          ? "bg-[#7A1F24] text-[#F7F1E6] border border-[#E5A952]/80"
                          : "text-[#F7F1E6]/60 hover:text-[#E5A952]"
                      }`}
                    >
                      {st.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </header>

          {/* =============================================================== */}
          {/* STATION 01 — DEPARTURE                                          */}
          {/* =============================================================== */}
          <section
            ref={(el) => { stationRefs.current[0] = el; }}
            data-testid="awe-station-departure"
            className={`${containerWidthClass} px-3 sm:px-4 pt-6 pb-8`}
          >
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#E5A952]/65 bg-[#1B242E] shadow-2xl">
              <div className="relative h-[430px] sm:h-[480px] overflow-hidden">
                <img
                  src={getSceneSrc("departureStation")}
                  alt={isAr ? "محطة الانطلاق" : "Departure Station"}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: getSceneCrop("departureStation") }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1B242E] via-[#26323E]/45 to-[#26323E]/25"
                />

                {/* Top station brass plaque */}
                <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                  <span
                    className="px-3 py-1 rounded-md bg-[#7A1F24] border border-[#E5A952] text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7F1E6]"
                    style={{ fontFamily: englishFontFamily }}
                  >
                    STATION 01 — DEPARTURE
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#26323E]/85 border border-[#E5A952]/40 text-[10px] font-bold text-[#E5A952]">
                    {isAr ? "رصيف ١" : "PLATFORM 1"}
                  </span>
                </div>

                {/* Hero Departure Copy */}
                <div className="absolute bottom-6 inset-x-5 text-center">
                  <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#E5A952] mb-2">
                    {data.welcomeMessage}
                  </p>
                  <h2
                    className="text-3xl sm:text-4xl font-bold text-[#F7F1E6] leading-tight drop-shadow-lg"
                    style={{ fontFamily: isAr ? arabicFontFamily : englishFontFamily }}
                  >
                    {data.eventTitle}
                  </h2>
                  {data.hostName && (
                    <p className="text-sm text-[#F7F1E6]/90 mt-2 font-medium">
                      {data.hostName}
                    </p>
                  )}

                  {/* Conditional occasion badge */}
                  {showBirthdayFields && (data.birthdayName || data.age) && (
                    <p className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1 rounded-full bg-[#7A1F24]/90 border border-[#E5A952] text-xs font-bold text-[#F7F1E6]">
                      <Award className="w-3.5 h-3.5 text-[#E5A952]" />
                      {data.birthdayName}
                      {data.age ? ` · ${data.age}` : ""}
                    </p>
                  )}
                  {showCoupleFields && (data.groomName || data.brideName) && (
                    <p className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1 rounded-full bg-[#7A1F24]/90 border border-[#E5A952] text-xs font-bold text-[#F7F1E6]">
                      {data.groomName} {data.groomName && data.brideName ? "&" : ""} {data.brideName}
                    </p>
                  )}
                </div>
              </div>

              {/* Station 01 Strip */}
              <div className="bg-[#493126] border-t border-[#E5A952]/50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#F7F1E6] flex items-center gap-1.5 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#E5A952]" />
                  {formattedDateDisplay}
                </span>
                <button
                  type="button"
                  onClick={() => jumpToStation(4)}
                  className="px-3 py-1 rounded-lg bg-[#7A1F24] border border-[#E5A952]/70 text-[#F7F1E6] font-bold hover:bg-[#5E161A] transition-colors"
                >
                  {isAr ? "تأكيد المقعد" : "Confirm Seat"}
                </button>
              </div>
            </div>
          </section>

          {/* Animated Railway Sleeper Connector */}
          <div aria-hidden="true" className={`${containerWidthClass} flex flex-col items-center py-2`}>
            <div className="w-6 h-10 border-x-2 border-[#E5A952]/55 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,#493126_6px,#493126_10px)]" />
          </div>

          {/* =============================================================== */}
          {/* STATION 02 — THE ALPINE VALLEY                                  */}
          {/* =============================================================== */}
          <section
            ref={(el) => { stationRefs.current[1] = el; }}
            data-testid="awe-station-valley"
            className={`${containerWidthClass} px-3 sm:px-4 py-4`}
          >
            <div className="rounded-3xl bg-[#F7F1E6] text-[#26323E] border-2 border-[#493126] shadow-2xl overflow-hidden">
              <div className="bg-[#26323E] px-5 py-3 flex items-center justify-between border-b-2 border-[#E5A952]">
                <span
                  className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E5A952] flex items-center gap-1.5"
                  style={{ fontFamily: englishFontFamily }}
                >
                  <Mountain className="w-3.5 h-3.5" />
                  STATION 02 — THE ALPINE VALLEY
                </span>
                <span className="text-[10px] text-[#F7F1E6]/80 font-bold">
                  {isAr ? "قصة المناسبة" : "THE STORY"}
                </span>
              </div>

              <div className="relative h-64 sm:h-72 overflow-hidden">
                <img
                  src={getSceneSrc("alpineValley")}
                  alt={isAr ? "القطار في وادي الألب الثلجي" : "Alpine Valley Train"}
                  className="w-full h-full object-cover awe-scenery-pan"
                  style={{ objectPosition: getSceneCrop("alpineValley") }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#F7F1E6] via-transparent to-transparent"
                />
              </div>

              <div className="px-6 pb-8 pt-2 text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-[#7A1F24] mb-3">
                  {isAr ? "رحلة تُحكى تفاصيلها معكم" : "A Story Written Along the Tracks"}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#493126] max-w-md mx-auto">
                  {data.invitationText}
                </p>

                {data.personalPhoto && (
                  <div className="mt-6 inline-block rounded-2xl p-2 bg-[#493126] border-2 border-[#E5A952] shadow-xl">
                    <img
                      src={data.personalPhoto}
                      alt={isAr ? "الصورة الشخصية" : "Personal Feature Photo"}
                      className="w-48 h-48 sm:w-56 sm:h-56 object-cover rounded-xl"
                    />
                  </div>
                )}

                <div className="mt-6 flex items-center justify-center gap-3 text-[11px] font-bold text-[#7A1F24]">
                  <span className="w-10 h-[1px] bg-[#E5A952]" />
                  <span>{isAr ? `الضيف المكرّم: ${displayGuest}` : `Honored Guest: ${displayGuest}`}</span>
                  <span className="w-10 h-[1px] bg-[#E5A952]" />
                </div>
              </div>
            </div>
          </section>

          {/* Animated Railway Sleeper Connector */}
          <div aria-hidden="true" className={`${containerWidthClass} flex flex-col items-center py-2`}>
            <div className="w-6 h-10 border-x-2 border-[#E5A952]/55 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,#493126_6px,#493126_10px)]" />
          </div>

          {/* =============================================================== */}
          {/* STATION 03 — THE PRIVATE COMPARTMENT (WINDOW GALLERY)           */}
          {/* =============================================================== */}
          <section
            ref={(el) => { stationRefs.current[2] = el; }}
            data-testid="awe-station-compartment"
            className={`${containerWidthClass} px-3 sm:px-4 py-4`}
          >
            <div className="rounded-3xl bg-[#493126] border-2 border-[#E5A952]/70 shadow-2xl overflow-hidden">
              <div className="px-5 py-4 bg-[#36231B] border-b border-[#E5A952]/40 flex items-center justify-between">
                <div>
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E5A952]"
                    style={{ fontFamily: englishFontFamily }}
                  >
                    STATION 03 — THE PRIVATE COMPARTMENT
                  </p>
                  <h3 className="text-lg font-bold text-[#F7F1E6] mt-0.5">
                    {isAr ? "نوافذ المقصورة الخاصة" : "Private Compartment Windows"}
                  </h3>
                </div>
                <span className="text-[10px] px-2.5 py-1 rounded bg-[#7A1F24] border border-[#E5A952]/60 text-[#F7F1E6] font-bold">
                  {data.galleryPhotos.length} {isAr ? "مشاهد" : "VIEWS"}
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-5">
                {data.galleryPhotos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxItem(photo)}
                    className="group relative block w-full text-start rounded-[28px] p-2.5 bg-gradient-to-b from-[#6B4736] via-[#493126] to-[#2B1B14] border-2 border-[#E5A952]/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6),0_12px_26px_rgba(0,0,0,0.4)] hover:border-[#F7F1E6] transition-all cursor-pointer"
                  >
                    {/* Brass curtain rod accent */}
                    <div
                      aria-hidden="true"
                      className="h-1.5 mx-6 mb-2 rounded-full bg-gradient-to-r from-[#8E6428] via-[#E5A952] to-[#8E6428]"
                    />
                    <div className="relative h-60 sm:h-72 rounded-[20px] overflow-hidden border border-[#26323E]">
                      <img
                        src={photo.src}
                        alt={photo.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        style={{ objectPosition: cropToObjectPos(photo.crop) }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#1A110D]/80 via-transparent to-transparent"
                      />
                      <div className="absolute top-3 end-3 p-1.5 rounded-full bg-[#26323E]/75 border border-[#E5A952]/50 text-[#E5A952]">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="absolute bottom-3 inset-x-4 flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-bold text-[#F7F1E6]">
                          {photo.caption}
                        </p>
                        <span className="text-[10px] font-mono text-[#E5A952]">
                          0{index + 1}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Animated Railway Sleeper Connector */}
          <div aria-hidden="true" className={`${containerWidthClass} flex flex-col items-center py-2`}>
            <div className="w-6 h-10 border-x-2 border-[#E5A952]/55 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,#493126_6px,#493126_10px)]" />
          </div>

          {/* =============================================================== */}
          {/* STATION 04 — AFTERNOON TEA (OCCASION DETAILS MENU CARD)         */}
          {/* =============================================================== */}
          <section
            ref={(el) => { stationRefs.current[3] = el; }}
            data-testid="awe-station-tea"
            className={`${containerWidthClass} px-3 sm:px-4 py-4`}
          >
            <div className="rounded-3xl bg-[#F7F1E6] text-[#26323E] border-2 border-[#E5A952] shadow-2xl overflow-hidden">
              <div className="relative h-56 overflow-hidden">
                <img
                  src={getSceneSrc("afternoonTea")}
                  alt={isAr ? "عربة الضيافة والشاي" : "Afternoon Tea Carriage"}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: getSceneCrop("afternoonTea") }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#F7F1E6] via-[#26323E]/20 to-transparent"
                />
                <span
                  className="absolute top-4 start-4 px-3 py-1 rounded-md bg-[#7A1F24] border border-[#E5A952] text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7F1E6] flex items-center gap-1.5"
                  style={{ fontFamily: englishFontFamily }}
                >
                  <Coffee className="w-3.5 h-3.5 text-[#E5A952]" />
                  STATION 04 — AFTERNOON TEA
                </span>
              </div>

              <div className="px-6 pb-7 pt-2">
                <div className="text-center mb-5">
                  <h3 className="text-xl sm:text-2xl font-bold text-[#7A1F24]">
                    {isAr ? "بطاقة تفاصيل الرحلة والمناسبة" : "Journey & Occasion Program"}
                  </h3>
                  <p className="text-xs text-[#493126]/80 mt-1">
                    {isAr ? "عربة الضيافة الملكية · برنامج الأمسية" : "Royal Dining Car · Event Details"}
                  </p>
                </div>

                <div className="divide-y divide-[#493126]/15 border-y border-[#493126]/20 text-sm">
                  <div className="py-3 flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#7A1F24] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#7A1F24]">
                        {isAr ? "التاريخ" : "DATE"}
                      </p>
                      <p className="font-bold text-[#26323E]">{formattedDateDisplay}</p>
                    </div>
                  </div>
                  <div className="py-3 flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#7A1F24] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#7A1F24]">
                        {isAr ? "الوقت والمنطقة الزمنية" : "TIME & TIMEZONE"}
                      </p>
                      <p className="font-bold text-[#26323E]">
                        {formattedTimeDisplay} · <span className="text-xs font-normal text-[#493126]">{data.timezone}</span>
                      </p>
                    </div>
                  </div>
                  <div className="py-3 flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#7A1F24] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#7A1F24]">
                        {isAr ? "المكان والعنوان" : "VENUE & ADDRESS"}
                      </p>
                      <p className="font-bold text-[#26323E]">{data.venue}</p>
                      {data.address && (
                        <p className="text-xs text-[#493126] mt-0.5">{data.address}</p>
                      )}
                    </div>
                  </div>
                  {data.dressCode && (
                    <div className="py-3 flex items-start gap-3">
                      <Shirt className="w-4 h-4 text-[#7A1F24] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#7A1F24]">
                          {isAr ? "قواعد اللباس" : "DRESS CODE"}
                        </p>
                        <p className="text-[#26323E] font-medium">{data.dressCode}</p>
                      </div>
                    </div>
                  )}
                  {data.instructions && (
                    <div className="py-3 flex items-start gap-3">
                      <Info className="w-4 h-4 text-[#7A1F24] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#7A1F24]">
                          {isAr ? "إرشادات الصعود" : "BOARDING NOTES"}
                        </p>
                        <p className="text-[#26323E] font-medium">{data.instructions}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Add to Calendar */}
                <div className="mt-5 flex justify-center">
                  <AddToCalendar
                    title={data.eventTitle}
                    description={data.invitationText}
                    location={`${data.venue} - ${data.address}`}
                    startDateTime={calendarStartIso}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Animated Railway Sleeper Connector */}
          <div aria-hidden="true" className={`${containerWidthClass} flex flex-col items-center py-2`}>
            <div className="w-6 h-10 border-x-2 border-[#E5A952]/55 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_6px,#493126_6px,#493126_10px)]" />
          </div>

          {/* =============================================================== */}
          {/* STATION 05 — ARRIVAL (COUNTDOWN, ROUTE MAP, RSVP, FINALE)       */}
          {/* =============================================================== */}
          <section
            ref={(el) => { stationRefs.current[4] = el; }}
            data-testid="awe-station-arrival"
            className={`${containerWidthClass} px-3 sm:px-4 py-4 space-y-6`}
          >
            {/* Arrival Header Banner */}
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#E5A952]/70 shadow-2xl bg-[#1B242E]">
              <img
                src={getSceneSrc("stationArrival")}
                alt={isAr ? "محطة الوصول الألبية" : "Alpine Arrival Station"}
                className="w-full h-56 sm:h-64 object-cover"
                style={{ objectPosition: getSceneCrop("stationArrival") }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1B242E] via-[#1B242E]/40 to-transparent"
              />
              <div className="absolute bottom-4 inset-x-5 text-center">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#7A1F24] border border-[#E5A952] text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7F1E6] mb-2"
                  style={{ fontFamily: englishFontFamily }}
                >
                  <Flag className="w-3.5 h-3.5 text-[#E5A952]" />
                  STATION 05 — ARRIVAL
                </span>
                <h3 className="text-2xl font-bold text-[#F7F1E6]">
                  {isAr ? "موعد الوصول واللقاء" : "Time Until Arrival"}
                </h3>
              </div>
            </div>

            {/* 1. Mechanical Split-Flap Departure-Board Countdown */}
            <div
              data-testid="awe-splitflap-countdown"
              className="rounded-3xl bg-[#182029] border-2 border-[#E5A952]/65 p-5 sm:p-6 shadow-2xl text-center"
            >
              <div className="flex items-center justify-center gap-2 mb-4">
                <Compass className="w-4 h-4 text-[#E5A952]" />
                <p
                  className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E5A952]"
                  style={{ fontFamily: englishFontFamily }}
                >
                  {isAr ? "لوحة المغادرة الميكانيكية" : "DEPARTURE BOARD COUNTDOWN"}
                </p>
              </div>

              {countdown.arrived ? (
                <div className="py-4 px-5 rounded-xl bg-[#7A1F24]/30 border border-[#E5A952]">
                  <p className="text-lg font-bold text-[#E5A952]">
                    {isAr ? "وصل القطار — أهلاً بكم في الأمسية!" : "The Train Has Arrived — Welcome!"}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2.5 sm:gap-4" dir="ltr">
                  <SplitFlapUnit value={countdown.days} label={isAr ? "يوم" : "DAYS"} />
                  <SplitFlapUnit value={countdown.hours} label={isAr ? "ساعة" : "HOURS"} />
                  <SplitFlapUnit value={countdown.minutes} label={isAr ? "دقيقة" : "MIN"} />
                  <SplitFlapUnit value={countdown.seconds} label={isAr ? "ثانية" : "SEC"} />
                </div>
              )}
              <p className="mt-4 text-[11px] text-[#F7F1E6]/70">
                {formattedDateDisplay} · {formattedTimeDisplay} ({data.timezone})
              </p>
            </div>

            {/* 2. Railway-Inspired Route Map & Functional Google Maps Link */}
            <div
              data-testid="awe-route-map"
              className="rounded-3xl bg-[#26323E] border-2 border-[#E5A952]/55 p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-bold text-[#F7F1E6] flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-[#E5A952]" />
                  {isAr ? "خريطة مسار القطار إلى الوجهة" : "Railway Route to Venue"}
                </h4>
                <span className="text-[10px] font-mono text-[#E5A952]">
                  EXPRESS LINE
                </span>
              </div>

              {/* Stylized Alpine Track SVG with animated moving train dot */}
              <div className="rounded-2xl bg-[#19212A] border border-[#E5A952]/30 p-3 mb-4">
                <svg
                  viewBox="0 0 360 110"
                  className="w-full h-24 sm:h-28"
                  role="img"
                  aria-label={isAr ? "مسار الرحلة إلى موقع الحفل" : "Route map to venue"}
                >
                  <path
                    id="awe-track-path"
                    d="M 28 82 C 95 82, 115 28, 185 45 C 245 60, 275 24, 330 32"
                    fill="none"
                    stroke="#493126"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 28 82 C 95 82, 115 28, 185 45 C 245 60, 275 24, 330 32"
                    fill="none"
                    stroke="#E5A952"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    className="awe-route-glow"
                  />
                  {/* Departure station */}
                  <circle cx="28" cy="82" r="6" fill="#F7F1E6" stroke="#7A1F24" strokeWidth="2.5" />
                  <text x="28" y="102" textAnchor="middle" fill="#F7F1E6" fontSize="9">
                    {isAr ? "الانطلاق" : "START"}
                  </text>
                  {/* Viaduct midpoint */}
                  <circle cx="185" cy="45" r="4.5" fill="#E5A952" />
                  <text x="185" y="66" textAnchor="middle" fill="#E5A952" fontSize="8">
                    {isAr ? "الجسر" : "VIADUCT"}
                  </text>
                  {/* Destination */}
                  <circle cx="330" cy="32" r="7" fill="#7A1F24" stroke="#E5A952" strokeWidth="2.5" />
                  <text x="322" y="54" textAnchor="middle" fill="#F7F1E6" fontSize="9" fontWeight="bold">
                    {isAr ? "الوصول" : "ARRIVAL"}
                  </text>
                  {/* Moving train dot */}
                  <circle r="5" fill="#E5A952">
                    <animateMotion dur="5s" repeatCount="indefinite" path="M 28 82 C 95 82, 115 28, 185 45 C 245 60, 275 24, 330 32" />
                  </circle>
                </svg>
              </div>

              <div className="mb-4">
                <p className="font-bold text-[#F7F1E6] text-sm">{data.venue}</p>
                <p className="text-xs text-[#F7F1E6]/75 mt-0.5">{data.address}</p>
              </div>

              <a
                href={safeMapHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="awe-google-maps-link"
                className="w-full py-3 px-5 rounded-xl bg-[#E5A952] hover:bg-[#d8983e] text-[#26323E] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>{isAr ? "الوصول إلى وجهتنا" : "Navigate to Destination"}</span>
              </a>
            </div>

            {/* 3. Vintage Engraved Boarding-Pass RSVP */}
            <div
              data-testid="awe-rsvp-board"
              className="rounded-3xl bg-[#F7F1E6] text-[#26323E] border-2 border-[#E5A952] shadow-2xl overflow-hidden"
            >
              <div className="bg-[#7A1F24] text-[#F7F1E6] px-5 py-4 border-b-2 border-[#E5A952] flex items-center justify-between">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#E5A952] font-bold">
                    {isAr ? "بطاقة مقعد الرحلة · RSVP" : "BOARDING PASS · RSVP"}
                  </p>
                  <h4 className="text-lg font-bold mt-0.5">
                    {isAr ? "أكد مقعدك في رحلتنا" : "Confirm Your Seat on Board"}
                  </h4>
                </div>
                <Ticket className="w-6 h-6 text-[#E5A952]" />
              </div>

              <div className="relative p-5 sm:p-6">
                {rsvpSubmitted ? (
                  <div
                    data-testid="awe-rsvp-confirmed"
                    className="relative py-6 px-4 text-center rounded-2xl border-2 border-dashed border-[#7A1F24]/45 bg-[#EDE3D2]/60"
                  >
                    <div className="awe-stamp-animate inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-[#E5A952] bg-[#7A1F24] text-[#F7F1E6] font-bold text-sm shadow-xl mb-4">
                      <Stamp className="w-4 h-4 text-[#E5A952]" />
                      <span>
                        {rsvpChoice === "yes"
                          ? isAr
                            ? "مقعدك محجوز ومُعتمَد"
                            : "SEAT CONFIRMED"
                          : isAr
                          ? "تم استلام اعتذاركم"
                          : "RESPONSE NOTED"}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#26323E]">
                      {rsvpChoice === "yes"
                        ? isAr
                          ? `يسعدنا انضمامك يا ${rsvpName || displayGuest} (${rsvpGuests} ${rsvpGuests > 1 ? "مقاعد" : "مقعد"}).`
                          : `We look forward to welcoming you, ${rsvpName || displayGuest} (${rsvpGuests} seat${rsvpGuests > 1 ? "s" : ""}).`
                        : isAr
                        ? "نقدّر إبلاغنا ونتمنى رؤيتكم في رحلات قادمة."
                        : "Thank you for letting us know. You will be missed."}
                    </p>
                    {!onRsvpConfirm && (
                      <p className="text-[11px] text-[#493126]/80 mt-2">
                        {isAr
                          ? "ملاحظة: وضع المعاينة يحفظ الرد مؤقتاً في هذه الجلسة فقط ولا يرسله لخادم خارجي."
                          : "Note: Preview mode confirms locally in this session without sending to an external server."}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setRsvpSubmitted(false)}
                      className="mt-4 text-xs font-bold text-[#7A1F24] underline underline-offset-4"
                    >
                      {isAr ? "تعديل الرد" : "Edit Response"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRsvpChoice("yes")}
                        data-testid="awe-rsvp-yes"
                        className={`py-3 px-3 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          rsvpChoice === "yes"
                            ? "bg-[#7A1F24] border-[#E5A952] text-[#F7F1E6] shadow-lg"
                            : "bg-white border-[#493126]/25 text-[#26323E] hover:border-[#7A1F24]"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{isAr ? "سأكون معكم" : "I Will Join"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpChoice("no")}
                        data-testid="awe-rsvp-no"
                        className={`py-3 px-3 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          rsvpChoice === "no"
                            ? "bg-[#26323E] border-[#E5A952] text-[#F7F1E6] shadow-lg"
                            : "bg-white border-[#493126]/25 text-[#26323E] hover:border-[#26323E]"
                        }`}
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span>{isAr ? "أعتذر عن الحضور" : "Cannot Attend"}</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#493126] mb-1">
                        {isAr ? "اسم الضيف" : "Guest Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder={isAr ? "أدخل اسمك الكريم" : "Enter your full name"}
                        className="w-full rounded-xl border border-[#493126]/30 bg-white px-3.5 py-2.5 text-sm text-[#26323E] focus:outline-none focus:border-[#7A1F24]"
                      />
                    </div>

                    {rsvpChoice === "yes" && (
                      <div>
                        <label className="block text-[11px] font-bold text-[#493126] mb-1">
                          {isAr ? "عدد المقاعد" : "Number of Guests"}
                        </label>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#7A1F24]" />
                          <select
                            value={rsvpGuests}
                            onChange={(e) => setRsvpGuests(Number(e.target.value))}
                            className="flex-1 rounded-xl border border-[#493126]/30 bg-white px-3 py-2 text-sm text-[#26323E]"
                          >
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                              <option key={n} value={n}>
                                {n} {isAr ? (n === 1 ? "ضيف" : "ضيوف") : n === 1 ? "Guest" : "Guests"}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-[#493126] mb-1">
                        {isAr ? "رسالة أو تهنئة (اختياري)" : "Note or Wishes (Optional)"}
                      </label>
                      <textarea
                        rows={2}
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        placeholder={isAr ? "اكتب كلمتك لأصحاب المناسبة..." : "Leave a short message..."}
                        className="w-full rounded-xl border border-[#493126]/30 bg-white px-3.5 py-2 text-sm text-[#26323E] focus:outline-none focus:border-[#7A1F24]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!rsvpChoice}
                      data-testid="awe-rsvp-submit"
                      className="w-full py-3.5 rounded-xl bg-[#7A1F24] hover:bg-[#5E161A] disabled:opacity-45 text-[#F7F1E6] font-bold text-sm border-2 border-[#E5A952] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Stamp className="w-4 h-4 text-[#E5A952]" />
                      <span>{isAr ? "اعتماد وختم بطاقة المقعد" : "Stamp & Confirm Seat"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* 4. Closing Note & Share Bar */}
            <div className="rounded-3xl bg-[#493126] border border-[#E5A952]/55 p-6 text-center shadow-2xl">
              <p className="text-sm sm:text-base leading-relaxed text-[#F7F1E6] mb-5">
                {data.closingMessage}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="px-4 py-2 rounded-xl bg-[#7A1F24] border border-[#E5A952] text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#E5A952]" />
                  {isAr ? "مشاركة الدعوة" : "Share"}
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="px-4 py-2 rounded-xl bg-[#26323E] border border-[#E5A952]/55 text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#E5A952]" /> : <Copy className="w-3.5 h-3.5 text-[#E5A952]" />}
                  {copied ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy Link"}
                </button>
                <button
                  type="button"
                  onClick={handleReplayVideo}
                  className="px-4 py-2 rounded-xl bg-[#26323E] border border-[#E5A952]/55 text-[#F7F1E6] text-xs font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#E5A952]" />
                  {isAr ? "إعادة الرحلة" : "Replay Film"}
                </button>
              </div>

              <p
                className="mt-6 text-[10px] tracking-[0.22em] uppercase text-[#E5A952]/80"
                style={{ fontFamily: englishFontFamily }}
              >
                INVAILIX · ALPINE WINTER EXPRESS
              </p>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* PERSONALIZATION & MEDIA CUSTOMIZATION DRAWER (PORTAL)             */}
      {/* ================================================================= */}
      {mounted &&
        drawerOpen &&
        createPortal(
          <div
            dir={dir}
            data-testid="awe-customize-drawer"
            className="fixed inset-0 z-[100] flex justify-end bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          >
            <div
              className="w-full max-w-md bg-[#1B242E] text-[#F7F1E6] h-full overflow-y-auto border-s-2 border-[#E5A952]/65 p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E5A952]/35 pb-3.5 mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#F7F1E6]">
                    {isAr ? "تخصيص قطار الشتاء الذهبي" : "Customize Alpine Express"}
                  </h3>
                  <p className="text-[11px] text-[#E5A952]">
                    {isAr ? "تتحدث الدعوة مباشرة أثناء التعديل" : "Live updates across all stations"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={isAr ? "إغلاق" : "Close"}
                  className="p-1.5 rounded-lg bg-[#26323E] text-[#F7F1E6] hover:bg-[#7A1F24]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {uploadNotice && (
                <div className="mb-3 rounded-xl bg-[#7A1F24]/50 border border-[#E5A952] px-3 py-2 text-xs text-[#F7F1E6] font-medium">
                  {uploadNotice}
                </div>
              )}

              {/* Drawer Tabs */}
              <div className="grid grid-cols-2 gap-2 mb-5">
                <button
                  type="button"
                  onClick={() => setDrawerTab("details")}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    drawerTab === "details"
                      ? "bg-[#7A1F24] border-[#E5A952] text-[#F7F1E6]"
                      : "bg-[#26323E] border-[#E5A952]/30 text-[#F7F1E6]/80"
                  }`}
                >
                  {isAr ? "النصوص والبيانات" : "Details & Text"}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab("media")}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    drawerTab === "media"
                      ? "bg-[#7A1F24] border-[#E5A952] text-[#F7F1E6]"
                      : "bg-[#26323E] border-[#E5A952]/30 text-[#F7F1E6]/80"
                  }`}
                >
                  {isAr ? "الصور والفيديو" : "Media & Photos"}
                </button>
              </div>

              {drawerTab === "details" ? (
                <div className="space-y-3.5 text-xs pb-8">
                  {/* Event Type */}
                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "نوع المناسبة" : "Occasion Type"}
                    </label>
                    <select
                      value={data.eventType}
                      onChange={(e) => updateData({ eventType: e.target.value as AweOccasionType })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    >
                      {OCCASION_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "عنوان المناسبة" : "Event Title"}
                    </label>
                    <input
                      type="text"
                      value={data.eventTitle}
                      onChange={(e) => updateData({ eventTitle: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-[#E5A952] mb-1">
                        {isAr ? "اسم المضيف" : "Host Name"}
                      </label>
                      <input
                        type="text"
                        value={data.hostName}
                        onChange={(e) => updateData({ hostName: e.target.value })}
                        className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#E5A952] mb-1">
                        {isAr ? "اسم الضيف" : "Guest Name"}
                      </label>
                      <input
                        type="text"
                        value={data.guestName}
                        onChange={(e) => updateData({ guestName: e.target.value })}
                        className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                      />
                    </div>
                  </div>

                  {/* Dynamic Birthday Fields */}
                  {showBirthdayFields && (
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#7A1F24]/25 border border-[#E5A952]/40">
                      <div>
                        <label className="block font-bold text-[#E5A952] mb-1">
                          {isAr ? "اسم صاحب الميلاد" : "Birthday Name"}
                        </label>
                        <input
                          type="text"
                          value={data.birthdayName}
                          onChange={(e) => updateData({ birthdayName: e.target.value })}
                          className="w-full rounded-lg bg-[#26323E] border border-[#E5A952]/40 px-2.5 py-1.5 text-[#F7F1E6]"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#E5A952] mb-1">
                          {isAr ? "العمر" : "Age"}
                        </label>
                        <input
                          type="text"
                          value={data.age}
                          onChange={(e) => updateData({ age: e.target.value })}
                          className="w-full rounded-lg bg-[#26323E] border border-[#E5A952]/40 px-2.5 py-1.5 text-[#F7F1E6]"
                        />
                      </div>
                    </div>
                  )}

                  {/* Dynamic Couple Fields */}
                  {showCoupleFields && (
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#7A1F24]/25 border border-[#E5A952]/40">
                      <div>
                        <label className="block font-bold text-[#E5A952] mb-1">
                          {isAr ? "الاسم الأول / العريس" : "Partner / Groom"}
                        </label>
                        <input
                          type="text"
                          value={data.groomName}
                          onChange={(e) => updateData({ groomName: e.target.value })}
                          className="w-full rounded-lg bg-[#26323E] border border-[#E5A952]/40 px-2.5 py-1.5 text-[#F7F1E6]"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#E5A952] mb-1">
                          {isAr ? "الاسم الثاني / العروس" : "Partner / Bride"}
                        </label>
                        <input
                          type="text"
                          value={data.brideName}
                          onChange={(e) => updateData({ brideName: e.target.value })}
                          className="w-full rounded-lg bg-[#26323E] border border-[#E5A952]/40 px-2.5 py-1.5 text-[#F7F1E6]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "رسالة الترحيب" : "Welcome Message"}
                    </label>
                    <input
                      type="text"
                      value={data.welcomeMessage}
                      onChange={(e) => updateData({ welcomeMessage: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "نص الدعوة" : "Invitation Text"}
                    </label>
                    <textarea
                      rows={3}
                      value={data.invitationText}
                      onChange={(e) => updateData({ invitationText: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-[#E5A952] mb-1">
                        {isAr ? "التاريخ" : "Date"}
                      </label>
                      <input
                        type="date"
                        value={data.date}
                        onChange={(e) => updateData({ date: e.target.value })}
                        className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#E5A952] mb-1">
                        {isAr ? "الوقت" : "Time"}
                      </label>
                      <input
                        type="time"
                        value={data.time}
                        onChange={(e) => updateData({ time: e.target.value })}
                        className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "المنطقة الزمنية" : "Timezone"}
                    </label>
                    <select
                      value={data.timezone}
                      onChange={(e) => updateData({ timezone: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    >
                      {COMMON_TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "اسم المكان" : "Venue Name"}
                    </label>
                    <input
                      type="text"
                      value={data.venue}
                      onChange={(e) => updateData({ venue: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "العنوان" : "Address"}
                    </label>
                    <input
                      type="text"
                      value={data.address}
                      onChange={(e) => updateData({ address: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "رابط خرائط Google" : "Google Maps URL"}
                    </label>
                    <input
                      type="url"
                      value={data.mapUrl}
                      onChange={(e) => updateData({ mapUrl: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "قواعد اللباس" : "Dress Code"}
                    </label>
                    <input
                      type="text"
                      value={data.dressCode}
                      onChange={(e) => updateData({ dressCode: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "إرشادات إضافية" : "Optional Instructions"}
                    </label>
                    <input
                      type="text"
                      value={data.instructions}
                      onChange={(e) => updateData({ instructions: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#E5A952] mb-1">
                      {isAr ? "الرسالة الختامية" : "Closing Message"}
                    </label>
                    <textarea
                      rows={2}
                      value={data.closingMessage}
                      onChange={(e) => updateData({ closingMessage: e.target.value })}
                      className="w-full rounded-xl bg-[#26323E] border border-[#E5A952]/40 px-3 py-2 text-[#F7F1E6]"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-xs pb-8">
                  {/* Personal Photo */}
                  <div className="p-3.5 rounded-2xl bg-[#26323E] border border-[#E5A952]/40">
                    <p className="font-bold text-[#E5A952] mb-2">
                      {isAr ? "صورة شخصية داخل القصة" : "Personal Feature Photo"}
                    </p>
                    <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#7A1F24] border border-[#E5A952] text-[#F7F1E6] font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isAr ? "رفع صورة شخصية" : "Upload Personal Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePersonalPhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  {/* Custom Opening Video */}
                  <div className="p-3.5 rounded-2xl bg-[#26323E] border border-[#E5A952]/40">
                    <p className="font-bold text-[#E5A952] mb-1">
                      {isAr ? "استبدال فيديو الافتتاح (معاينة محلية)" : "Replace Opening Video (Local Preview)"}
                    </p>
                    <p className="text-[10px] text-[#F7F1E6]/70 mb-2">
                      {isAr
                        ? "لا يتم الكتابة فوق الفيديو الأصلي للقالب."
                        : "Original template video asset is never overwritten."}
                    </p>
                    <label className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#493126] border border-[#E5A952]/70 text-[#F7F1E6] font-bold cursor-pointer">
                      <Film className="w-3.5 h-3.5 text-[#E5A952]" />
                      <span>{isAr ? "اختيار فيديو MP4" : "Choose MP4 Video"}</span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => handleCustomVideoUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  {/* Replace Individual Scene Images + Crop Focus */}
                  <div className="p-3.5 rounded-2xl bg-[#26323E] border border-[#E5A952]/40 space-y-2.5">
                    <p className="font-bold text-[#E5A952]">
                      {isAr ? "استبدال وضبط قصّ صور المشاهد (8 مشاهد)" : "Replace & Crop Scene Images (8)"}
                    </p>
                    {SCENE_LABELS.map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-2 border-t border-[#E5A952]/15 pt-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={getSceneSrc(s.key)}
                            alt={s.ar}
                            className="w-9 h-9 rounded-lg object-cover border border-[#E5A952]/40 shrink-0"
                          />
                          <span className="truncate font-medium">
                            {isAr ? s.ar : s.en}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const curr = data.sceneCrops[s.key] || "center";
                              const next: CropFocus =
                                curr === "center" ? "top" : curr === "top" ? "bottom" : "center";
                              updateData({ sceneCrops: { ...data.sceneCrops, [s.key]: next } });
                            }}
                            title={isAr ? "تغيير موضع القص" : "Cycle crop position"}
                            className="p-1.5 rounded-lg bg-[#1B242E] border border-[#E5A952]/35 text-[#E5A952]"
                          >
                            <Crop className="w-3 h-3" />
                          </button>
                          <label className="p-1.5 rounded-lg bg-[#7A1F24] border border-[#E5A952]/55 text-[#F7F1E6] cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleSceneFileUpload(s.key, e.target.files?.[0])}
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Compartment Gallery Add/Reorder/Remove */}
                  <div className="p-3.5 rounded-2xl bg-[#26323E] border border-[#E5A952]/40 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-[#E5A952]">
                        {isAr ? "نوافذ المقصورة (المعرض)" : "Compartment Gallery"}
                      </p>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7A1F24] border border-[#E5A952] text-[10px] font-bold cursor-pointer">
                        <Plus className="w-3 h-3" />
                        {isAr ? "إضافة" : "Add"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAddGalleryPhoto(e.target.files?.[0])}
                        />
                      </label>
                    </div>
                    {data.galleryPhotos.map((g, i) => (
                      <div key={g.id} className="flex items-center justify-between gap-2 bg-[#1B242E] p-2 rounded-xl border border-[#E5A952]/25">
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={g.src} alt={g.caption} className="w-8 h-8 rounded object-cover shrink-0" />
                          <span className="truncate">{g.caption}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" onClick={() => handleMoveGallery(i, -1)} className="p-1 text-[#E5A952] hover:bg-[#26323E] rounded">
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => handleMoveGallery(i, 1)} className="p-1 text-[#E5A952] hover:bg-[#26323E] rounded">
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => handleRemoveGallery(g.id)} className="p-1 text-red-400 hover:bg-[#26323E] rounded">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Restore Original Media */}
                  <button
                    type="button"
                    onClick={handleRestoreMedia}
                    className="w-full py-2.5 rounded-xl bg-[#493126] border border-[#E5A952]/65 text-[#F7F1E6] font-bold flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#E5A952]" />
                    {isAr ? "استعادة الوسائط الأصلية للقالب" : "Restore Original Template Media"}
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* ================================================================= */}
      {/* LIGHTBOX FOR COMPARTMENT WINDOW PHOTOS                            */}
      {/* ================================================================= */}
      {mounted &&
        lightboxItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute -top-10 end-0 p-2 rounded-full bg-[#7A1F24] border border-[#E5A952] text-[#F7F1E6]"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={lightboxItem.caption}
                className="w-full max-h-[80vh] object-contain rounded-2xl border-2 border-[#E5A952]"
              />
              <p className="mt-3 text-center text-sm font-bold text-[#F7F1E6]">
                {lightboxItem.caption}
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
