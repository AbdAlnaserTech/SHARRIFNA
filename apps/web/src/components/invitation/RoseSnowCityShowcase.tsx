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
  Crop,
  Film,
  Shirt,
  Info,
  Globe,
  Maximize2,
  Plus,
  Stamp,
  EyeOff,
  Eye,
  Heart,
  Mail,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface RoseSnowCityShowcaseProps {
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

type RscOccasionType =
  | "WINTER_CELEBRATION"
  | "BIRTHDAY"
  | "ENGAGEMENT"
  | "ANNIVERSARY"
  | "GIRLS_PARTY"
  | "NEWBORN_GIRL"
  | "PRIVATE_DINNER";

type CropFocus = "center" | "top" | "bottom";

type SceneMediaKey =
  | "frenchWindow"
  | "parisSkyline"
  | "burgundyTram"
  | "cafePortrait"
  | "velvetCard"
  | "bridgePanorama";

interface EditorialPhotoItem {
  id: string;
  src: string;
  caption: string;
  crop: CropFocus;
  isCharacter?: boolean;
}

interface RscPersonalization {
  eventType: RscOccasionType;
  eventTitle: string;
  honoreeName: string;
  age: string;
  brideName: string;
  groomName: string;
  guestName: string;
  openingLine: string;
  welcomeMessage: string;
  congratsMessage: string;
  personalMessage: string;
  closingMessage: string;
  date: string;
  time: string;
  timezone: string;
  venue: string;
  address: string;
  mapUrl: string;
  dressCode: string;
  instructions: string;
  hideCharacterScenes: boolean;
  personalPhoto: string | null;
  sceneOverrides: Partial<Record<SceneMediaKey, string>>;
  sceneCrops: Partial<Record<SceneMediaKey, CropFocus>>;
  galleryPhotos: EditorialPhotoItem[];
}

const RSC_BASE_KEY = "invailix:rose-snow-city:v1";

const RSC_ASSETS: Record<SceneMediaKey, string> & { defaultVideo: string } = {
  frenchWindow: "/images/templates/rose-snow-city/french-window.webp",
  parisSkyline: "/images/templates/rose-snow-city/paris-skyline.webp",
  burgundyTram: "/images/templates/rose-snow-city/burgundy-tram.webp",
  cafePortrait: "/images/templates/rose-snow-city/cafe-portrait.webp",
  velvetCard: "/images/templates/rose-snow-city/velvet-card.webp",
  bridgePanorama: "/images/templates/rose-snow-city/bridge-panorama.webp",
  defaultVideo: "/videos/themes/reel_rose_snow_city.mp4",
};

const OCCASION_OPTIONS: Array<{ id: RscOccasionType; ar: string; en: string }> = [
  { id: "WINTER_CELEBRATION", ar: "احتفال شتوي", en: "Winter Celebration" },
  { id: "BIRTHDAY", ar: "عيد ميلاد", en: "Birthday" },
  { id: "ENGAGEMENT", ar: "خطوبة", en: "Engagement" },
  { id: "ANNIVERSARY", ar: "ذكرى سنوية", en: "Anniversary" },
  { id: "GIRLS_PARTY", ar: "حفلة صديقات", en: "Girls' Soirée" },
  { id: "NEWBORN_GIRL", ar: "استقبال مولودة", en: "Baby Girl Welcome" },
  { id: "PRIVATE_DINNER", ar: "حفل عشاء خاص", en: "Private Dinner" },
];

const SCENE_LABELS: Array<{ key: SceneMediaKey; ar: string; en: string; isCharacter?: boolean }> = [
  { key: "frenchWindow", ar: "النافذة الفرنسية (الافتتاحية)", en: "French Window (Opening)" },
  { key: "parisSkyline", ar: "أفق المدينة (العنوان والأسماء)", en: "City Skyline (Cover Title)" },
  { key: "burgundyTram", ar: "الترام العنابي (الترحيب)", en: "Burgundy Tram (Welcome)" },
  { key: "cafePortrait", ar: "صورة السيدة بالمقهى", en: "Café Portrait (Character)", isCharacter: true },
  { key: "velvetCard", ar: "بطاقة المخمل واللؤلؤ (التهاني والتفاصيل)", en: "Velvet Card (Details & Wishes)" },
  { key: "bridgePanorama", ar: "بانوراما الجسر (الخاتمة)", en: "Bridge Panorama (Finale)" },
];

// Deterministic multi-layer snowfall (zero Math.random for SSR hydration parity)
const SNOW_LAYER_FAR = [
  { id: 1, left: 5, size: 3, dur: 14, delay: 0.4, op: 0.42 },
  { id: 2, left: 17, size: 2.5, dur: 16, delay: 2.1, op: 0.38 },
  { id: 3, left: 29, size: 3.5, dur: 13, delay: 1.0, op: 0.45 },
  { id: 4, left: 41, size: 2.5, dur: 17, delay: 3.4, op: 0.36 },
  { id: 5, left: 54, size: 3, dur: 15, delay: 0.7, op: 0.44 },
  { id: 6, left: 68, size: 2.5, dur: 16.5, delay: 2.8, op: 0.4 },
  { id: 7, left: 82, size: 3.5, dur: 14.5, delay: 1.5, op: 0.45 },
  { id: 8, left: 93, size: 3, dur: 15.5, delay: 0.2, op: 0.38 },
];

const SNOW_LAYER_NEAR = [
  { id: 11, left: 11, size: 5, dur: 9.2, delay: 0.6, op: 0.72 },
  { id: 12, left: 24, size: 4.5, dur: 10.5, delay: 2.4, op: 0.65 },
  { id: 13, left: 37, size: 6, dur: 8.8, delay: 1.3, op: 0.78 },
  { id: 14, left: 49, size: 4.5, dur: 11.1, delay: 3.1, op: 0.62 },
  { id: 15, left: 62, size: 5.5, dur: 9.8, delay: 0.3, op: 0.74 },
  { id: 16, left: 76, size: 5, dur: 10.2, delay: 1.9, op: 0.68 },
  { id: 17, left: 88, size: 4.5, dur: 9.4, delay: 2.7, op: 0.7 },
];

const COMMON_TIMEZONES = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Amman",
  "Africa/Cairo",
  "Europe/Paris",
  "Europe/London",
  "America/New_York",
  "UTC",
];

function computeTargetEpochMs(dateIso: string, timeStr: string, timezone: string): number {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso) ? dateIso : "2027-12-25";
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "19:30";
  const [y, m, d] = safeDate.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  const approxUtc = Date.UTC(y || 2027, (m || 12) - 1, d || 25, hh || 19, mm || 30, 0);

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

function MultiLayerSnowfall({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10 motion-reduce:hidden"
    >
      {SNOW_LAYER_FAR.map((f) => (
        <span
          key={f.id}
          className="rsc-snow-fall absolute -top-3 rounded-full bg-[#FAF5F7]"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: subtle ? f.op * 0.5 : f.op,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
      {SNOW_LAYER_NEAR.map((f) => (
        <span
          key={f.id}
          className="rsc-snow-fall absolute -top-4 rounded-full bg-[#FAF5F7]"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: subtle ? f.op * 0.45 : f.op,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            boxShadow: "0 0 8px rgba(232,162,184,0.65)",
          }}
        />
      ))}
    </div>
  );
}

function ParisianStreetClock({
  days,
  hours,
  minutes,
  seconds,
  arrived,
  isAr,
  dateLabel,
  timeLabel,
  timezone,
}: {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  arrived: boolean;
  isAr: boolean;
  dateLabel: string;
  timeLabel: string;
  timezone: string;
}) {
  const secNum = Number(seconds) || 0;
  const minNum = Number(minutes) || 0;
  const secAngle = secNum * 6;
  const minAngle = minNum * 6;

  return (
    <div
      data-testid="rsc-street-clock"
      className="relative flex flex-col items-center py-6 px-4 text-center"
    >
      <p className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#8C2D42] mb-3">
        {isAr ? "ساعة الشارع الباريسية · العدّ التنازلي" : "HORLOGE DE PARIS · COUNTDOWN"}
      </p>

      {/* Ornate Golden Parisian Street Clock Dial */}
      <div className="relative w-60 h-60 sm:w-64 sm:h-64 rounded-full p-2.5 bg-gradient-to-br from-[#F0D6A0] via-[#D4AF72] to-[#9E7B41] shadow-[0_18px_42px_rgba(59,38,53,0.35)]">
        <div className="relative w-full h-full rounded-full bg-[#FAF5F7] border-[3px] border-[#8C2D42]/80 shadow-[inset_0_4px_16px_rgba(59,38,53,0.16)] flex flex-col items-center justify-center p-4">
          {/* Decorative dial tick marks */}
          <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 w-full h-full">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#D4AF72" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="100" cy="100" r="82" fill="none" stroke="#8C2D42" strokeWidth="0.6" opacity="0.35" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="100"
                y1="14"
                x2="100"
                y2={deg % 90 === 0 ? "24" : "20"}
                stroke="#8C2D42"
                strokeWidth={deg % 90 === 0 ? "2.4" : "1.3"}
                transform={`rotate(${deg} 100 100)`}
              />
            ))}
            {/* Minute subtle hand */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="34"
              stroke="#3B2635"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.22"
              transform={`rotate(${minAngle} 100 100)`}
            />
            {/* Second hand */}
            <line
              x1="100"
              y1="106"
              x2="100"
              y2="24"
              stroke="#D4AF72"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.65"
              transform={`rotate(${secAngle} 100 100)`}
            />
            <circle cx="100" cy="100" r="3.5" fill="#8C2D42" opacity="0.45" />
          </svg>

          {arrived ? (
            <p className="relative z-10 text-base font-bold text-[#8C2D42] px-4">
              {isAr ? "بدأت الحكاية — أهلاً بكم!" : "The Story Has Begun — Welcome!"}
            </p>
          ) : (
            <div className="relative z-10 flex flex-col items-center">
              <div className="flex items-baseline gap-1 text-[#8C2D42]">
                <span className="text-4xl font-bold tabular-nums leading-none">{days}</span>
                <span className="text-[11px] font-bold">{isAr ? "يوم" : "d"}</span>
              </div>
              <div className="my-2 w-16 h-[1px] bg-[#D4AF72]" />
              <div className="grid grid-cols-3 gap-2.5 text-center" dir="ltr">
                <div>
                  <span className="block text-lg font-bold text-[#8C2D42] tabular-nums leading-none">{hours}</span>
                  <span className="text-[9px] text-[#3B2635]/75 uppercase">{isAr ? "ساعة" : "HR"}</span>
                </div>
                <div>
                  <span className="block text-lg font-bold text-[#8C2D42] tabular-nums leading-none">{minutes}</span>
                  <span className="text-[9px] text-[#3B2635]/75 uppercase">{isAr ? "دقيقة" : "MIN"}</span>
                </div>
                <div>
                  <span className="block text-lg font-bold text-[#8C2D42] tabular-nums leading-none">{seconds}</span>
                  <span className="text-[9px] text-[#3B2635]/75 uppercase">{isAr ? "ثانية" : "SEC"}</span>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Clock finial */}
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-[#D4AF72] bg-[#8C2D42]"
        />
      </div>

      <p className="mt-4 text-[11px] text-[#3B2635]/80 font-medium">
        {dateLabel} · {timeLabel} ({timezone})
      </p>
    </div>
  );
}

export function RoseSnowCityShowcase({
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
}: RoseSnowCityShowcaseProps) {
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const storageKey = useMemo(() => {
    const scope = (storageScope || "preview").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${RSC_BASE_KEY}:${scope}`;
  }, [storageScope]);

  const defaultDate = useMemo(() => {
    if (eventDate && /^\d{4}-\d{2}-\d{2}/.test(eventDate)) {
      return eventDate.split("T")[0] || "2027-12-25";
    }
    return "2027-12-25";
  }, [eventDate]);

  const defaultTime = useMemo(() => {
    if (eventDate && eventDate.includes("T")) {
      const part = eventDate.split("T")[1]?.slice(0, 5);
      if (part && /^\d{2}:\d{2}$/.test(part)) return part;
    }
    return "19:30";
  }, [eventDate]);

  const buildInitialData = useCallback((): RscPersonalization => {
    const cleanTitle =
      (isAr ? headlineAr || titleAr : headlineEn || titleEn) ||
      (isAr ? "أمسية مدينة الثلج الوردية" : "Rose Snow City Soirée");

    return {
      eventType: "WINTER_CELEBRATION",
      eventTitle: cleanTitle,
      honoreeName: birthdayNameProp || (isAr ? hostsAr : hostsEn) || "",
      age: (isAr ? ageLabelAr : ageLabelEn) || "",
      brideName: brideNameProp || "",
      groomName: groomNameProp || "",
      guestName: guestNameProp || "",
      openingLine: isAr
        ? "خلف هذه النافذة حكاية جميلة تنتظرك"
        : "Behind this window, a beautiful story awaits you",
      welcomeMessage:
        (isAr ? poemAr : poemEn) ||
        (isAr
          ? "مع هدوء الثلج الوردي ودفء الأضواء الباريسية، يسعدنا دعوتكم لتكونوا جزءاً من أمسية تفيض بالرقي والمحبة."
          : "Amid soft snow rose skies and warm Parisian boulevard lights, we invite you to share an evening of grace and celebration."),
      congratsMessage: isAr
        ? "تتزيّن المدينة بالورود واللؤلؤ احتفاءً بهذه اللحظة الاستثنائية التي تكتمل بابتساماتكم."
        : "The city dresses in blush roses and pearls to celebrate a radiant moment completed by your presence.",
      personalMessage: isAr
        ? "بعض اللحظات تُكتب كصفحات مجلة خالدة... وجودكم معنا هو أجمل فصولها وأكثرها دفئاً."
        : "Some moments belong to timeless editorial pages — your presence writes the warmest chapter.",
      closingMessage:
        (isAr ? closingMessageAr : closingMessageEn) ||
        (isAr
          ? "على جسر الذكريات وتحت سماء الشتاء الوردية... ننتظر لقاءكم بكل شوق."
          : "Beneath the rose-tinted winter sky, we eagerly await the pleasure of welcoming you."),
      date: defaultDate,
      time: defaultTime,
      timezone: timezone || "Asia/Riyadh",
      venue:
        (isAr ? venueAr : venueEn) ||
        (isAr ? "صالون الشانزليزيه الشتوي" : "Winter Salon des Champs"),
      address:
        (isAr ? cityAr : cityEn) ||
        (isAr ? "جدة · الواجهة البحرية" : "Jeddah · Waterfront District"),
      mapUrl:
        mapUrl ||
        "https://www.google.com/maps/search/?api=1&query=Jeddah+Waterfront",
      dressCode:
        (isAr ? dressCodeAr : dressCodeEn) ||
        (isAr
          ? "أناقة شتوية بدرجات الوردي الهادئ، العنابي الملكي، أو اللؤلؤي"
          : "Winter chic in snow rose, royal burgundy, or pearl white"),
      instructions:
        (isAr ? notesAr : notesEn) ||
        (isAr
          ? "يُرجى تأكيد الحضور قبل الموعد بأسبوع لتخصيص بطاقتكم."
          : "Kindly RSVP one week prior so we may reserve your personal seat."),
      hideCharacterScenes: false,
      personalPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      sceneCrops: {},
      galleryPhotos: [
        {
          id: "rsc-g1",
          src: RSC_ASSETS.burgundyTram,
          caption: isAr ? "جولة الترام العنابي في الجادة الثلجية" : "Burgundy Tram Along the Avenue",
          crop: "center",
        },
        {
          id: "rsc-g2",
          src: RSC_ASSETS.cafePortrait,
          caption: isAr ? "إطلالة المقهى الدافئة" : "Warm Café Window Portrait",
          crop: "top",
          isCharacter: true,
        },
        {
          id: "rsc-g3",
          src: RSC_ASSETS.velvetCard,
          caption: isAr ? "تفاصيل اللؤلؤ والشريط المخملي" : "Pearl & Burgundy Velvet Details",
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
    birthdayNameProp,
    ageLabelAr,
    ageLabelEn,
    brideNameProp,
    groomNameProp,
    guestNameProp,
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

  const [data, setData] = useState<RscPersonalization>(buildInitialData);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<"window" | "video" | "editorial">("window");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"details" | "media">("details");
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [characterReplacedNotice, setCharacterReplacedNotice] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<EditorialPhotoItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  // RSVP Postcard State
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Countdown tick
  const [nowMs, setNowMs] = useState<number | null>(null);

  const editorialRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Load scoped draft
  useEffect(() => {
    if (disableLocalDraftOverwrite) return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<RscPersonalization>;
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
      // Ignore corrupt draft
    }
  }, [storageKey, disableLocalDraftOverwrite]);

  const updateData = useCallback(
    (patch: Partial<RscPersonalization>) => {
      setData((prev) => {
        const next = { ...prev, ...patch };
        if (!disableLocalDraftOverwrite) {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // Quota fallback in memory
          }
        }
        return next;
      });
    },
    [storageKey, disableLocalDraftOverwrite]
  );

  // Keep live invitation synchronized with server props
  useEffect(() => {
    if (disableLocalDraftOverwrite) {
      setData(buildInitialData());
    }
  }, [disableLocalDraftOverwrite, buildInitialData]);

  // Revoke local object URL on unmount/change
  useEffect(() => {
    return () => {
      if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(customVideoUrl);
      }
    };
  }, [customVideoUrl]);

  // Track scroll progress for miniature tram indicator
  useEffect(() => {
    if (stage !== "editorial") return;
    const onScroll = () => {
      const el = editorialRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.scrollHeight - window.innerHeight * 0.55, 1);
      const passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), total);
      setScrollProgress(Math.round((passed / total) * 1000) / 1000);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [stage]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || RSC_ASSETS.defaultVideo;
  const getSceneSrc = (key: SceneMediaKey) => data.sceneOverrides[key] || RSC_ASSETS[key];
  const getSceneCrop = (key: SceneMediaKey) => cropToObjectPos(data.sceneCrops[key]);

  // Open window → seamlessly play supplied video (ZERO double window-open animation!)
  const handleOpenWindow = () => {
    setVideoFailed(false);
    setStage("video");
    setIsPlaying(true);
    requestAnimationFrame(() => {
      videoRef.current?.play().catch(() => setIsPlaying(false));
    });
  };

  const handleSkipToEditorial = () => {
    videoRef.current?.pause();
    setIsPlaying(false);
    setStage("editorial");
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

  // Timezone-aware countdown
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

  const calendarStartIso = useMemo(() => new Date(targetMs).toISOString(), [targetMs]);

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

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.eventTitle,
          text: `${data.openingLine} — ${data.eventTitle}`,
          url: window.location.href,
        });
      } catch {
        // cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  const handleSceneUpload = async (key: SceneMediaKey, file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ sceneOverrides: { ...data.sceneOverrides, [key]: url } });
      if (key === "cafePortrait") {
        setCharacterReplacedNotice(true);
      }
      setUploadNotice(isAr ? "تم تحديث صورة المشهد بنجاح." : "Scene image updated.");
      setTimeout(() => setUploadNotice(null), 2800);
    } catch {
      setUploadNotice(isAr ? "تعذر رفع الصورة (الحد الأقصى 4MB)." : "Upload failed (4MB max).");
    }
  };

  const handlePersonalPhotoUpload = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      updateData({ personalPhoto: url });
      setCharacterReplacedNotice(true);
      setUploadNotice(isAr ? "تمت إضافة صورتك الشخصية بنجاح." : "Personal photo uploaded.");
      setTimeout(() => setUploadNotice(null), 2800);
    } catch {
      setUploadNotice(isAr ? "تعذر رفع الصورة (الحد الأقصى 4MB)." : "Upload failed (4MB max).");
    }
  };

  const handleAddGallery = async (file?: File | null) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      const next: EditorialPhotoItem = {
        id: `rsc-g-${Date.now()}`,
        src: url,
        caption: isAr ? "لقطة من الأمسية" : "Editorial Moment",
        crop: "center",
      };
      updateData({ galleryPhotos: [...data.galleryPhotos, next] });
      setUploadNotice(isAr ? "أضيفت الصورة إلى المعرض التحريري." : "Photo added to gallery.");
      setTimeout(() => setUploadNotice(null), 2600);
    } catch {
      setUploadNotice(isAr ? "تعذر رفع الصورة (الحد الأقصى 4MB)." : "Upload failed (4MB max).");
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

  const handleRemoveGallery = (id: string) => {
    updateData({ galleryPhotos: data.galleryPhotos.filter((g) => g.id !== id) });
  };

  const handleVideoUpload = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setUploadNotice(isAr ? "يرجى اختيار ملف فيديو صالح." : "Please pick a valid video file.");
      return;
    }
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(URL.createObjectURL(file));
    setVideoFailed(false);
    setUploadNotice(
      isAr
        ? "تم تعيين الفيديو البديل محلياً دون الكتابة فوق الفيديو الأصلي."
        : "Custom video preview loaded without overwriting template assets."
    );
    setTimeout(() => setUploadNotice(null), 3500);
  };

  const handleRestoreMedia = () => {
    if (customVideoUrl && customVideoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(null);
    setCharacterReplacedNotice(false);
    updateData({
      hideCharacterScenes: false,
      personalPhoto: customPhotoUrl || null,
      sceneOverrides: {},
      sceneCrops: {},
      galleryPhotos: [
        {
          id: "rsc-g1",
          src: RSC_ASSETS.burgundyTram,
          caption: isAr ? "جولة الترام العنابي في الجادة الثلجية" : "Burgundy Tram Along the Avenue",
          crop: "center",
        },
        {
          id: "rsc-g2",
          src: RSC_ASSETS.cafePortrait,
          caption: isAr ? "إطلالة المقهى الدافئة" : "Warm Café Window Portrait",
          crop: "top",
          isCharacter: true,
        },
        {
          id: "rsc-g3",
          src: RSC_ASSETS.velvetCard,
          caption: isAr ? "تفاصيل اللؤلؤ والشريط المخملي" : "Pearl & Burgundy Velvet Details",
          crop: "center",
        },
      ],
    });
    setUploadNotice(isAr ? "تمت استعادة جميع الوسائط الأصلية." : "Original media restored.");
    setTimeout(() => setUploadNotice(null), 2600);
  };

  const showAgeField = data.eventType === "BIRTHDAY";
  const showCoupleFields = data.eventType === "ENGAGEMENT" || data.eventType === "ANNIVERSARY";
  const showHonoreeField =
    data.eventType === "BIRTHDAY" ||
    data.eventType === "NEWBORN_GIRL" ||
    data.eventType === "GIRLS_PARTY" ||
    data.eventType === "WINTER_CELEBRATION" ||
    data.eventType === "PRIVATE_DINNER";

  const visibleGallery = data.hideCharacterScenes
    ? data.galleryPhotos.filter((g) => !g.isCharacter)
    : data.galleryPhotos;

  const arFont = "var(--font-alexandria), var(--font-tajawal), sans-serif";
  const enFont = "var(--font-playfair), var(--font-cormorant), serif";
  const containerWidth = viewportMode === "tablet" ? "max-w-[780px] mx-auto" : "max-w-[560px] mx-auto";

  return (
    <div
      dir={dir}
      className="relative w-full min-h-[680px] bg-[#FAF5F7] text-[#3B2635] overflow-x-hidden"
      style={{ fontFamily: isAr ? arFont : enFont }}
    >
      <style>{`
        @keyframes rsc-snow-fall {
          0% { transform: translateY(-10px) translateX(0px); }
          50% { transform: translateY(45vh) translateX(12px); }
          100% { transform: translateY(105vh) translateX(-10px); }
        }
        @keyframes rsc-curtain-breathe {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(1.03); }
        }
        @keyframes rsc-fade-up {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes rsc-stamp-press {
          0% { transform: scale(2.1) rotate(-18deg); opacity: 0; }
          70% { transform: scale(0.95) rotate(-7deg); opacity: 1; }
          100% { transform: scale(1) rotate(-9deg); opacity: 1; }
        }
        @keyframes rsc-gold-shimmer {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.85; }
        }
        .rsc-snow-fall { animation: rsc-snow-fall linear infinite; }
        .rsc-curtain-soft { animation: rsc-curtain-breathe 7s ease-in-out infinite; }
        .rsc-editorial-enter { animation: rsc-fade-up 0.75s ease-out both; }
        .rsc-postal-stamp { animation: rsc-stamp-press 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .rsc-gold-glow { animation: rsc-gold-shimmer 4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .rsc-snow-fall, .rsc-curtain-soft, .rsc-editorial-enter, .rsc-postal-stamp, .rsc-gold-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================= */}
      {/* OPENING: CLOSED FRENCH WINDOW (NO DUPLICATE WINDOW ANIMATION!)    */}
      {/* ================================================================= */}
      {stage === "window" && (
        <section
          data-testid="rsc-opening-window"
          className="relative min-h-[100svh] flex flex-col items-center justify-end sm:justify-center p-5 sm:p-8 overflow-hidden bg-[#3B2635]"
        >
          <img
            src={getSceneSrc("frenchWindow")}
            alt={isAr ? "النافذة الفرنسية المغلقة" : "Closed French Window"}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: getSceneCrop("frenchWindow") }}
          />
          {/* Soft blush & plum ambient veil + delicate curtain edge breath */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#3B2635]/90 via-[#3B2635]/35 to-[#3B2635]/20"
          />
          <div
            aria-hidden="true"
            className="rsc-curtain-soft pointer-events-none absolute inset-y-0 start-0 w-10 bg-gradient-to-r from-[#8C2D42]/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="rsc-curtain-soft pointer-events-none absolute inset-y-0 end-0 w-10 bg-gradient-to-l from-[#8C2D42]/35 to-transparent"
          />

          <MultiLayerSnowfall />

          {/* Floating top controls */}
          <div className="absolute top-4 inset-x-4 z-30 flex items-center justify-between max-w-3xl mx-auto">
            {onToggleLocale ? (
              <button
                type="button"
                onClick={() => onToggleLocale(isAr ? "en" : "ar")}
                className="px-3 py-1.5 rounded-full bg-[#FAF5F7]/90 border border-[#D4AF72] text-[#3B2635] text-xs font-bold flex items-center gap-1.5 shadow-lg"
              >
                <Globe className="w-3.5 h-3.5 text-[#8C2D42]" />
                {isAr ? "EN" : "AR"}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="rsc-open-customize-btn"
              className="px-3.5 py-1.5 rounded-full bg-[#8C2D42]/90 border border-[#D4AF72] text-[#FAF5F7] text-xs font-bold flex items-center gap-1.5 shadow-lg"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF72]" />
              {isAr ? "تخصيص" : "Customize"}
            </button>
          </div>

          {/* Editorial Masthead & Window CTA */}
          <div className="relative z-20 w-full max-w-[420px] text-center bg-[#FAF5F7]/90 backdrop-blur-md border border-[#D4AF72] rounded-[28px] px-6 py-7 shadow-[0_24px_60px_rgba(59,38,53,0.45)]">
            <p
              className="text-[10px] tracking-[0.32em] uppercase text-[#8C2D42] font-semibold mb-2"
              style={{ fontFamily: enFont }}
            >
              ROSE SNOW CITY · ÉDITION D&apos;HIVER
            </p>
            <div className="w-12 h-[1px] bg-[#D4AF72] mx-auto mb-4 rsc-gold-glow" />

            {data.guestName && (
              <p className="text-xs font-semibold text-[#8C2D42] mb-2">
                {isAr ? `إلى ${data.guestName}` : `Pour ${data.guestName}`}
              </p>
            )}

            <h1 className="text-xl sm:text-2xl font-semibold text-[#3B2635] leading-relaxed mb-5">
              {data.openingLine}
            </h1>

            <button
              type="button"
              onClick={handleOpenWindow}
              data-testid="rsc-open-window-btn"
              className="w-full py-3.5 px-6 rounded-full bg-[#8C2D42] hover:bg-[#702234] text-[#FAF5F7] font-semibold text-sm border border-[#D4AF72] shadow-[0_10px_28px_rgba(140,45,66,0.4)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#D4AF72]" />
              <span>{isAr ? "افتح النافذة" : "Open the Window"}</span>
            </button>

            <button
              type="button"
              onClick={handleSkipToEditorial}
              className="mt-3.5 text-[11px] font-medium text-[#3B2635]/75 hover:text-[#8C2D42] underline underline-offset-4"
            >
              {isAr ? "تخطي الفيديو والدخول مباشرة" : "Skip video & read editorial"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* VIDEO STAGE (SUPPLIED MP4 OPENS THE WINDOW NATURALLY ONCE!)       */}
      {/* ================================================================= */}
      {stage === "video" && (
        <section
          data-testid="rsc-video-stage"
          className="relative min-h-[100svh] bg-[#3B2635] flex flex-col items-center justify-center overflow-hidden"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={getSceneSrc("frenchWindow")}
              playsInline
              muted={isMuted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setStage("editorial")}
              onError={() => setVideoFailed(true)}
              className="w-full h-full min-h-[100svh] object-cover"
            />
          ) : (
            <div className="relative w-full min-h-[100svh] flex flex-col items-center justify-center p-6 text-center">
              <img
                src={getSceneSrc("parisSkyline")}
                alt={data.eventTitle}
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div className="relative z-10 max-w-sm rounded-3xl bg-[#FAF5F7]/95 border border-[#D4AF72] p-6 text-[#3B2635]">
                <p className="text-sm font-semibold mb-3">
                  {isAr
                    ? "تم عرض الغلاف الثابت لضمان سرعة التحميل."
                    : "Showing editorial cover for fast loading."}
                </p>
                <button
                  type="button"
                  onClick={handleSkipToEditorial}
                  className="px-5 py-2.5 rounded-full bg-[#8C2D42] text-[#FAF5F7] text-xs font-semibold"
                >
                  {isAr ? "استكشف الدعوة" : "Enter Invitation"}
                </button>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="absolute bottom-6 inset-x-4 z-20 max-w-lg mx-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#3B2635]/85 border border-[#D4AF72]/70 px-4 py-2 backdrop-blur-md shadow-2xl">
            <button
              type="button"
              onClick={handleTogglePlay}
              data-testid="rsc-video-play-toggle"
              className="px-3 py-1.5 rounded-full bg-[#FAF5F7]/15 text-[#FAF5F7] text-xs font-semibold flex items-center gap-1"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#D4AF72]" /> : <Play className="w-3.5 h-3.5 text-[#D4AF72]" />}
              {isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              data-testid="rsc-video-mute-toggle"
              className="px-3 py-1.5 rounded-full bg-[#FAF5F7]/15 text-[#FAF5F7] text-xs font-semibold flex items-center gap-1"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#D4AF72]" /> : <Volume2 className="w-3.5 h-3.5 text-[#D4AF72]" />}
              {isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
            </button>
            <button
              type="button"
              onClick={handleReplayVideo}
              data-testid="rsc-video-replay"
              className="px-3 py-1.5 rounded-full bg-[#FAF5F7]/15 text-[#FAF5F7] text-xs font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D4AF72]" />
              {isAr ? "إعادة" : "Replay"}
            </button>
            <button
              type="button"
              onClick={handleSkipToEditorial}
              data-testid="rsc-video-skip"
              className="px-3.5 py-1.5 rounded-full bg-[#8C2D42] border border-[#D4AF72] text-[#FAF5F7] text-xs font-semibold flex items-center gap-1"
            >
              <SkipForward className="w-3.5 h-3.5 text-[#D4AF72]" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* FRENCH FASHION MAGAZINE EDITORIAL CANVAS (SCENES 01–08)           */}
      {/* ================================================================= */}
      {stage === "editorial" && (
        <div ref={editorialRef} data-testid="rsc-editorial-canvas" className="relative pb-12">
          {/* Sticky Contained Masthead + Scroll-Tracked Miniature Tram Track */}
          <header className="sticky top-0 z-40 bg-[#FAF5F7]/95 border-b border-[#D4AF72]/50 backdrop-blur-md">
            <div className={`${containerWidth} px-4 py-2.5 flex items-center justify-between gap-2`}>
              <div className="min-w-0">
                <p
                  className="text-[10px] tracking-[0.26em] uppercase text-[#8C2D42] font-semibold truncate"
                  style={{ fontFamily: enFont }}
                >
                  {isAr ? "مدينة الثلج الوردية" : "ROSE SNOW CITY"}
                </p>
                <p className="text-xs font-semibold text-[#3B2635] truncate">{data.eventTitle}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleReplayVideo}
                  aria-label={isAr ? "إعادة الفيديو" : "Replay video"}
                  className="p-1.5 rounded-full border border-[#D4AF72] text-[#8C2D42] bg-white"
                >
                  <Film className="w-3.5 h-3.5" />
                </button>
                {onToggleLocale && (
                  <button
                    type="button"
                    onClick={() => onToggleLocale(isAr ? "en" : "ar")}
                    className="px-2.5 py-1 rounded-full border border-[#D4AF72] text-[10px] font-bold text-[#3B2635] bg-white"
                  >
                    {isAr ? "EN" : "AR"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  data-testid="rsc-editorial-customize-btn"
                  className="px-3 py-1 rounded-full bg-[#8C2D42] text-[#FAF5F7] text-[10px] font-bold border border-[#D4AF72] flex items-center gap-1"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#D4AF72]" />
                  {isAr ? "تخصيص" : "Edit"}
                </button>
              </div>
            </div>

            {/* Contained Miniature Tram Progress Line (NEVER fixed outside frame!) */}
            <div className={`${containerWidth} px-4 pb-2`}>
              <div className="relative h-1 rounded-full bg-[#E8A2B8]/35">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8C2D42] via-[#E8A2B8] to-[#D4AF72] transition-all duration-150"
                  style={{ width: `${Math.max(4, scrollProgress * 100)}%` }}
                />
                {/* Miniature burgundy tram car indicator tracking scroll */}
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-3.5 rounded-sm bg-[#8C2D42] border border-[#D4AF72] shadow-sm transition-all duration-150"
                  style={{
                    [isAr ? "right" : "left"]: `calc(${Math.min(Math.max(scrollProgress * 92, 0), 92)}%)`,
                  }}
                >
                  <span className="w-3 h-1 rounded-[1px] bg-[#FAF5F7]/85" />
                </span>
              </div>
            </div>
          </header>

          {/* SCENE 02 — MAGAZINE COVER & TITLE SPREAD (paris-skyline.webp) */}
          <section
            data-testid="rsc-scene-cover"
            className={`${containerWidth} relative px-0 sm:px-4 sm:pt-5 rsc-editorial-enter`}
          >
            <div className="relative overflow-hidden sm:rounded-[32px] border-y sm:border border-[#D4AF72]/70 bg-[#3B2635] shadow-2xl">
              <div className="relative h-[500px] sm:h-[540px]">
                <img
                  src={getSceneSrc("parisSkyline")}
                  alt={isAr ? "أفق مدينة الثلج الوردية" : "Rose Snow City Skyline"}
                  className="w-full h-full object-cover"
                  style={{
                    objectPosition: getSceneCrop("parisSkyline"),
                    transform: `translateY(${Math.min(scrollProgress * 28, 22)}px) scale(1.04)`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#3B2635]/90 via-[#3B2635]/20 to-[#E8A2B8]/25"
                />
                <MultiLayerSnowfall subtle />

                {/* Top Magazine Issue Label */}
                <div className="absolute top-5 inset-x-6 flex items-center justify-between text-[#FAF5F7] text-[10px] tracking-[0.28em] uppercase font-semibold z-20">
                  <span style={{ fontFamily: enFont }}>NO. 01 · HIVER</span>
                  <span style={{ fontFamily: enFont }}>PARISIAN EDITION</span>
                </div>

                {/* Editorial Cover Typography */}
                <div className="absolute bottom-8 inset-x-6 text-center z-20 text-[#FAF5F7]">
                  <p className="text-xs tracking-[0.22em] uppercase text-[#E8A2B8] font-semibold mb-2">
                    {OCCASION_OPTIONS.find((o) => o.id === data.eventType)?.[isAr ? "ar" : "en"]}
                  </p>
                  <h2
                    className="text-3xl sm:text-4xl font-bold leading-tight drop-shadow-md"
                    style={{ fontFamily: isAr ? arFont : enFont }}
                  >
                    {data.eventTitle}
                  </h2>

                  {showCoupleFields && (data.groomName || data.brideName) && (
                    <p className="mt-3 text-lg font-semibold text-[#FAF5F7] tracking-wide">
                      {data.groomName} {data.groomName && data.brideName ? "&" : ""} {data.brideName}
                    </p>
                  )}
                  {showHonoreeField && data.honoreeName && (
                    <p className="mt-3 text-base font-medium text-[#FAF5F7]/95">
                      {data.honoreeName}
                      {showAgeField && data.age ? ` · ${data.age}` : ""}
                    </p>
                  )}

                  <div className="w-16 h-[1px] bg-[#D4AF72] mx-auto mt-4 mb-2.5" />
                  <p className="text-xs text-[#FAF5F7]/85">{formattedDateDisplay}</p>
                </div>
              </div>
            </div>
          </section>

          {/* SCENE 03 — WELCOME MESSAGE WITH BURGUNDY TRAM (burgundy-tram.webp) */}
          <section
            data-testid="rsc-scene-tram"
            className={`${containerWidth} px-4 py-12`}
          >
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-7 relative">
                <div className="overflow-hidden rounded-t-[120px] rounded-b-2xl border border-[#D4AF72] shadow-xl bg-[#3B2635]">
                  <img
                    src={getSceneSrc("burgundyTram")}
                    alt={isAr ? "الترام العنابي في شوارع الثلج" : "Burgundy Tram"}
                    className="w-full h-72 sm:h-80 object-cover"
                    style={{ objectPosition: getSceneCrop("burgundyTram") }}
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 -end-2 px-3 py-1 bg-[#8C2D42] text-[#FAF5F7] text-[9px] tracking-[0.22em] uppercase border border-[#D4AF72]"
                  style={{ fontFamily: enFont }}
                >
                  LE TRAMWAY
                </span>
              </div>
              <div className="col-span-5 text-start space-y-3">
                <p
                  className="text-[10px] tracking-[0.26em] uppercase text-[#8C2D42] font-bold"
                  style={{ fontFamily: enFont }}
                >
                  02 · BIENVENUE
                </p>
                <div className="w-8 h-[1.5px] bg-[#D4AF72]" />
                <p className="text-xs sm:text-sm leading-relaxed text-[#3B2635]">
                  {data.welcomeMessage}
                </p>
              </div>
            </div>
          </section>

          {/* SCENE 04 — HONOREE PORTRAIT (cafe-portrait.webp, OPTIONAL HIDE!) */}
          {!data.hideCharacterScenes && (
            <section
              data-testid="rsc-scene-portrait"
              className={`${containerWidth} px-4 pb-12`}
            >
              <div className="relative flex flex-col items-center">
                <div className="relative w-full max-w-[360px] p-2.5 rounded-t-full rounded-b-3xl border-2 border-[#D4AF72] bg-white shadow-xl">
                  <div className="overflow-hidden rounded-t-full rounded-b-2xl h-[390px] sm:h-[420px]">
                    <img
                      src={data.personalPhoto || getSceneSrc("cafePortrait")}
                      alt={isAr ? "الصورة الشخصية لصاحبة المناسبة" : "Featured Portrait"}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: getSceneCrop("cafePortrait") }}
                    />
                  </div>
                </div>
                <div className="mt-4 text-center max-w-xs">
                  <p
                    className="text-[10px] tracking-[0.28em] uppercase text-[#8C2D42] font-bold"
                    style={{ fontFamily: enFont }}
                  >
                    03 · LE PORTRAIT
                  </p>
                  {data.honoreeName && (
                    <p className="text-lg font-semibold text-[#3B2635] mt-1">
                      {data.honoreeName}
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SCENE 05 — CELEBRATION & WISHES FLAT-LAY (velvet-card.webp) */}
          <section
            data-testid="rsc-scene-wishes"
            className={`${containerWidth} px-4 pb-12`}
          >
            <div className="relative rounded-3xl overflow-hidden border border-[#D4AF72] shadow-xl">
              <img
                src={getSceneSrc("velvetCard")}
                alt={isAr ? "رسالة الاحتفال والتهنئة" : "Celebration Card"}
                className="w-full h-[380px] object-cover"
                style={{ objectPosition: getSceneCrop("velvetCard") }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#FAF5F7]/50 backdrop-blur-[1px]"
              />
              <div className="absolute inset-6 sm:inset-10 flex flex-col items-center justify-center text-center border border-[#8C2D42]/35 bg-[#FAF5F7]/85 p-6">
                <Heart className="w-5 h-5 text-[#8C2D42] mb-2" />
                <p
                  className="text-[10px] tracking-[0.28em] uppercase text-[#8C2D42] font-bold mb-2"
                  style={{ fontFamily: enFont }}
                >
                  04 · FÉLICITATIONS
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#3B2635] font-medium">
                  {data.congratsMessage}
                </p>
              </div>
            </div>
          </section>

          {/* SCENE 06 — OCCASION DETAILS CARD + PARISIAN STREET CLOCK */}
          <section
            data-testid="rsc-scene-details"
            className={`${containerWidth} px-4 pb-12`}
          >
            <div className="rounded-[28px] bg-white border border-[#D4AF72] shadow-xl overflow-hidden">
              <div className="bg-[#3B2635] text-[#FAF5F7] px-6 py-4 flex items-center justify-between border-b border-[#D4AF72]/60">
                <span
                  className="text-[10px] tracking-[0.26em] uppercase text-[#E8A2B8] font-semibold"
                  style={{ fontFamily: enFont }}
                >
                  05 · RENDEZ-VOUS
                </span>
                <span className="text-xs font-semibold text-[#D4AF72]">
                  {isAr ? "تفاصيل المناسبة" : "Event Details"}
                </span>
              </div>

              {/* Parisian Street-Clock Countdown */}
              <div className="bg-gradient-to-b from-[#FAF5F7] to-white border-b border-[#E8A2B8]/35">
                <ParisianStreetClock
                  days={countdown.days}
                  hours={countdown.hours}
                  minutes={countdown.minutes}
                  seconds={countdown.seconds}
                  arrived={countdown.arrived}
                  isAr={isAr}
                  dateLabel={formattedDateDisplay}
                  timeLabel={formattedTimeDisplay}
                  timezone={data.timezone}
                />
              </div>

              <div className="p-6 space-y-4 text-sm">
                <div className="flex items-start gap-3 pb-3 border-b border-[#E8A2B8]/30">
                  <Calendar className="w-4 h-4 text-[#8C2D42] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold text-[#8C2D42] uppercase">
                      {isAr ? "التاريخ" : "Date"}
                    </p>
                    <p className="font-semibold text-[#3B2635]">{formattedDateDisplay}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pb-3 border-b border-[#E8A2B8]/30">
                  <Clock className="w-4 h-4 text-[#8C2D42] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold text-[#8C2D42] uppercase">
                      {isAr ? "الوقت" : "Time"}
                    </p>
                    <p className="font-semibold text-[#3B2635]">
                      {formattedTimeDisplay} · <span className="text-xs font-normal">{data.timezone}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pb-3 border-b border-[#E8A2B8]/30">
                  <MapPin className="w-4 h-4 text-[#8C2D42] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold text-[#8C2D42] uppercase">
                      {isAr ? "المكان" : "Venue"}
                    </p>
                    <p className="font-semibold text-[#3B2635]">{data.venue}</p>
                    {data.address && <p className="text-xs text-[#3B2635]/75">{data.address}</p>}
                  </div>
                </div>
                {data.dressCode && (
                  <div className="flex items-start gap-3 pb-3 border-b border-[#E8A2B8]/30">
                    <Shirt className="w-4 h-4 text-[#8C2D42] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-[#8C2D42] uppercase">
                        {isAr ? "قواعد اللباس" : "Dress Code"}
                      </p>
                      <p className="text-[#3B2635]">{data.dressCode}</p>
                    </div>
                  </div>
                )}
                {data.instructions && (
                  <div className="flex items-start gap-3">
                    <Info className="w-4 h-4 text-[#8C2D42] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-[#8C2D42] uppercase">
                        {isAr ? "تعليمات الحضور" : "Attendance Notes"}
                      </p>
                      <p className="text-[#3B2635]">{data.instructions}</p>
                    </div>
                  </div>
                )}

                <div className="pt-3 flex flex-col gap-3">
                  <a
                    href={safeMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="rsc-map-link"
                    className="w-full py-3 rounded-full bg-[#3B2635] hover:bg-[#2a1a26] text-[#FAF5F7] text-xs font-semibold border border-[#D4AF72] flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-4 h-4 text-[#D4AF72]" />
                    <span>{isAr ? "افتح الموقع على خرائط Google" : "Open Location in Google Maps"}</span>
                  </a>
                  <div className="flex justify-center">
                    <AddToCalendar
                      title={data.eventTitle}
                      description={data.welcomeMessage}
                      location={`${data.venue} - ${data.address}`}
                      startDateTime={calendarStartIso}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SCENE 07 — PERSONAL MESSAGE & EDITORIAL PHOTO SPREAD */}
          <section
            data-testid="rsc-scene-personal"
            className={`${containerWidth} px-4 pb-12 space-y-6`}
          >
            <div className="text-center px-4 py-6 border-y border-[#D4AF72]/60 bg-white/70">
              <p
                className="text-[10px] tracking-[0.28em] uppercase text-[#8C2D42] font-bold mb-2"
                style={{ fontFamily: enFont }}
              >
                06 · LETTRE PERSONNELLE
              </p>
              <p className="text-sm sm:text-base leading-loose text-[#3B2635] italic">
                &ldquo;{data.personalMessage}&rdquo;
              </p>
            </div>

            {visibleGallery.length > 0 && (
              <div className="space-y-4">
                {visibleGallery.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className={`group relative block w-full overflow-hidden border border-[#D4AF72]/70 bg-white shadow-lg cursor-pointer ${
                      idx % 2 === 0 ? "rounded-3xl" : "rounded-none sm:rounded-tl-[72px] sm:rounded-br-[72px]"
                    }`}
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        style={{ objectPosition: cropToObjectPos(item.crop) }}
                      />
                      <div className="absolute top-3 end-3 p-1.5 rounded-full bg-[#3B2635]/75 text-[#D4AF72]">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between text-xs text-[#3B2635]">
                      <span className="font-semibold">{item.caption}</span>
                      <span className="text-[#8C2D42] font-mono text-[10px]">0{idx + 1}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* LUXURY FRENCH POSTCARD RSVP */}
          <section className={`${containerWidth} px-4 pb-12`}>
            <div
              data-testid="rsc-postcard-rsvp"
              className="relative rounded-2xl bg-[#FAF5F7] border-2 border-[#D4AF72] shadow-[0_18px_42px_rgba(59,38,53,0.18)] overflow-hidden"
            >
              {/* Airmail thin striped top accent */}
              <div
                aria-hidden="true"
                className="h-2 w-full bg-[repeating-linear-gradient(135deg,#8C2D42_0,#8C2D42_14px,#FAF5F7_14px,#FAF5F7_22px,#E8A2B8_22px,#E8A2B8_36px,#FAF5F7_36px,#FAF5F7_44px)]"
              />
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p
                      className="text-[10px] tracking-[0.28em] uppercase text-[#8C2D42] font-bold"
                      style={{ fontFamily: enFont }}
                    >
                      CARTE POSTALE · RSVP
                    </p>
                    <h3 className="text-xl font-bold text-[#3B2635] mt-1">
                      {isAr ? "بحضوركم تكتمل الحكاية" : "Your Presence Completes the Story"}
                    </h3>
                  </div>
                  <div className="w-12 h-14 border-2 border-dashed border-[#8C2D42]/60 bg-white flex flex-col items-center justify-center text-[#8C2D42] shrink-0">
                    <Mail className="w-4 h-4" />
                    <span className="text-[8px] font-bold mt-0.5">PARIS</span>
                  </div>
                </div>

                {rsvpSubmitted ? (
                  <div
                    data-testid="rsc-rsvp-confirmed"
                    className="relative py-6 px-4 text-center border border-dashed border-[#8C2D42]/45 bg-white/80 rounded-xl"
                  >
                    <div className="rsc-postal-stamp inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-[#8C2D42] bg-[#FAF5F7] text-[#8C2D42] font-bold text-xs shadow-lg mb-3">
                      <Stamp className="w-4 h-4" />
                      <span>
                        {rsvpChoice === "yes"
                          ? isAr
                            ? "بريد مُستلَم · يسعدنا حضوركم"
                            : "STAMPED · CONFIRMED"
                          : isAr
                          ? "تم استلام اعتذاركم"
                          : "STAMPED · NOTED"}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#3B2635]">
                      {rsvpChoice === "yes"
                        ? isAr
                          ? `يسعدنا استقبالك يا ${rsvpName || data.guestName || "ضيفنا الكريم"} (${rsvpGuests}).`
                          : `Delighted to welcome you, ${rsvpName || data.guestName || "Honored Guest"} (${rsvpGuests}).`
                        : isAr
                        ? "نشكرك على الرد، ونتمنى لقاءك قريباً."
                        : "Thank you for replying — we hope to celebrate with you soon."}
                    </p>
                    {!onRsvpConfirm && (
                      <p className="text-[11px] text-[#3B2635]/70 mt-2">
                        {isAr
                          ? "ملاحظة: في وضع المعاينة يُحفظ الرد محلياً في هذه الجلسة فقط حتى ربطه بالخادم."
                          : "Note: Preview mode stores confirmation locally in this session until connected to server RSVP."}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setRsvpSubmitted(false)}
                      className="mt-3 text-xs font-semibold text-[#8C2D42] underline underline-offset-4"
                    >
                      {isAr ? "تعديل الرد" : "Edit Reply"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpChoice("yes")}
                        data-testid="rsc-rsvp-yes"
                        className={`py-3 px-3 rounded-full border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          rsvpChoice === "yes"
                            ? "bg-[#8C2D42] border-[#D4AF72] text-[#FAF5F7]"
                            : "bg-white border-[#D4AF72]/70 text-[#3B2635]"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{isAr ? "يسعدني الحضور" : "Delighted to Attend"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpChoice("no")}
                        data-testid="rsc-rsvp-no"
                        className={`py-3 px-3 rounded-full border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          rsvpChoice === "no"
                            ? "bg-[#3B2635] border-[#D4AF72] text-[#FAF5F7]"
                            : "bg-white border-[#D4AF72]/70 text-[#3B2635]"
                        }`}
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span>{isAr ? "أعتذر عن الحضور" : "Regretfully Decline"}</span>
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                      className="w-full rounded-xl border border-[#D4AF72]/70 bg-white px-3.5 py-2.5 text-sm text-[#3B2635]"
                    />

                    {rsvpChoice === "yes" && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#8C2D42]" />
                        <select
                          value={rsvpGuests}
                          onChange={(e) => setRsvpGuests(Number(e.target.value))}
                          className="flex-1 rounded-xl border border-[#D4AF72]/70 bg-white px-3 py-2 text-sm text-[#3B2635]"
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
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
                      placeholder={isAr ? "كلمة تهنئة أو ملاحظة..." : "A short wish or note..."}
                      className="w-full rounded-xl border border-[#D4AF72]/70 bg-white px-3.5 py-2 text-sm text-[#3B2635]"
                    />

                    <button
                      type="submit"
                      disabled={!rsvpChoice}
                      data-testid="rsc-rsvp-submit"
                      className="w-full py-3 rounded-full bg-[#8C2D42] hover:bg-[#702234] disabled:opacity-45 text-[#FAF5F7] text-xs font-bold border border-[#D4AF72] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Stamp className="w-4 h-4 text-[#D4AF72]" />
                      <span>{isAr ? "إرسال البطاقة البريدية" : "Stamp & Send Postcard"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* SCENE 08 — PANORAMIC FINALE (bridge-panorama.webp) */}
          <section
            data-testid="rsc-scene-finale"
            className={`${containerWidth} px-0 sm:px-4`}
          >
            <div className="relative sm:rounded-[32px] overflow-hidden border-y sm:border border-[#D4AF72] shadow-2xl bg-[#3B2635]">
              <img
                src={getSceneSrc("bridgePanorama")}
                alt={isAr ? "بانوراما جسر مدينة الثلج الوردية" : "Panoramic Snowy Bridge Finale"}
                className="w-full h-[380px] object-cover"
                style={{ objectPosition: getSceneCrop("bridgePanorama") }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#3B2635]/95 via-[#3B2635]/40 to-transparent"
              />
              <MultiLayerSnowfall subtle />
              <div className="absolute bottom-7 inset-x-6 text-center text-[#FAF5F7] z-20">
                <p className="text-sm sm:text-base leading-relaxed mb-5">{data.closingMessage}</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="px-4 py-2 rounded-full bg-[#8C2D42] border border-[#D4AF72] text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#D4AF72]" />
                    {isAr ? "مشاركة" : "Share"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-4 py-2 rounded-full bg-[#FAF5F7]/15 border border-[#D4AF72]/70 text-xs font-semibold flex items-center gap-1.5"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#D4AF72]" /> : <Copy className="w-3.5 h-3.5 text-[#D4AF72]" />}
                    {copied ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الرابط" : "Copy Link"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplayVideo}
                    className="px-4 py-2 rounded-full bg-[#FAF5F7]/15 border border-[#D4AF72]/70 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#D4AF72]" />
                    {isAr ? "إعادة الفيلم" : "Replay"}
                  </button>
                </div>
                <p
                  className="mt-5 text-[10px] tracking-[0.26em] uppercase text-[#E8A2B8]"
                  style={{ fontFamily: enFont }}
                >
                  INVAILIX · ROSE SNOW CITY
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* PERSONALIZATION & MEDIA DRAWER                                    */}
      {/* ================================================================= */}
      {mounted &&
        drawerOpen &&
        createPortal(
          <div
            dir={dir}
            data-testid="rsc-customize-drawer"
            className="fixed inset-0 z-[100] flex justify-end bg-black/65 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          >
            <div
              className="w-full max-w-md bg-[#FAF5F7] text-[#3B2635] h-full overflow-y-auto border-s-2 border-[#D4AF72] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#D4AF72]/50 pb-3.5 mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#8C2D42]">
                    {isAr ? "تخصيص مدينة الثلج الوردية" : "Customize Rose Snow City"}
                  </h3>
                  <p className="text-[11px] text-[#3B2635]/75">
                    {isAr ? "معاينة فورية داخل نسخة العميل فقط" : "Live updates scoped to this copy"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={isAr ? "إغلاق" : "Close"}
                  className="p-1.5 rounded-full bg-white border border-[#D4AF72]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {uploadNotice && (
                <div className="mb-3 rounded-xl bg-[#8C2D42]/10 border border-[#8C2D42] px-3 py-2 text-xs font-medium text-[#8C2D42]">
                  {uploadNotice}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setDrawerTab("details")}
                  className={`py-2 rounded-full text-xs font-bold border ${
                    drawerTab === "details"
                      ? "bg-[#8C2D42] border-[#D4AF72] text-[#FAF5F7]"
                      : "bg-white border-[#D4AF72]/50 text-[#3B2635]"
                  }`}
                >
                  {isAr ? "البيانات والنصوص" : "Details & Text"}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab("media")}
                  className={`py-2 rounded-full text-xs font-bold border ${
                    drawerTab === "media"
                      ? "bg-[#8C2D42] border-[#D4AF72] text-[#FAF5F7]"
                      : "bg-white border-[#D4AF72]/50 text-[#3B2635]"
                  }`}
                >
                  {isAr ? "الصور والفيديو" : "Media & Video"}
                </button>
              </div>

              {drawerTab === "details" ? (
                <div className="space-y-3 text-xs pb-8">
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "نوع المناسبة" : "Occasion Type"}
                    </label>
                    <select
                      value={data.eventType}
                      onChange={(e) => updateData({ eventType: e.target.value as RscOccasionType })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    >
                      {OCCASION_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {isAr ? o.ar : o.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "عنوان الدعوة" : "Invitation Title"}
                    </label>
                    <input
                      type="text"
                      value={data.eventTitle}
                      onChange={(e) => updateData({ eventTitle: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>

                  {showHonoreeField && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-[#8C2D42] mb-1">
                          {isAr ? "الاسم" : "Honoree Name"}
                        </label>
                        <input
                          type="text"
                          value={data.honoreeName}
                          onChange={(e) => updateData({ honoreeName: e.target.value })}
                          className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                        />
                      </div>
                      {showAgeField && (
                        <div>
                          <label className="block font-bold text-[#8C2D42] mb-1">
                            {isAr ? "العمر" : "Age"}
                          </label>
                          <input
                            type="text"
                            value={data.age}
                            onChange={(e) => updateData({ age: e.target.value })}
                            className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {showCoupleFields && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-[#8C2D42] mb-1">
                          {isAr ? "اسم العريس" : "Groom / Partner 1"}
                        </label>
                        <input
                          type="text"
                          value={data.groomName}
                          onChange={(e) => updateData({ groomName: e.target.value })}
                          className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[#8C2D42] mb-1">
                          {isAr ? "اسم العروس" : "Bride / Partner 2"}
                        </label>
                        <input
                          type="text"
                          value={data.brideName}
                          onChange={(e) => updateData({ brideName: e.target.value })}
                          className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "اسم الضيف" : "Guest Name"}
                    </label>
                    <input
                      type="text"
                      value={data.guestName}
                      onChange={(e) => updateData({ guestName: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "النص الافتتاحي" : "Opening Quote"}
                    </label>
                    <input
                      type="text"
                      value={data.openingLine}
                      onChange={(e) => updateData({ openingLine: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "النص الترحيبي" : "Welcome Message"}
                    </label>
                    <textarea
                      rows={2}
                      value={data.welcomeMessage}
                      onChange={(e) => updateData({ welcomeMessage: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "رسالة التهنئة" : "Congratulations Message"}
                    </label>
                    <textarea
                      rows={2}
                      value={data.congratsMessage}
                      onChange={(e) => updateData({ congratsMessage: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "الرسالة الشخصية" : "Personal Message"}
                    </label>
                    <textarea
                      rows={2}
                      value={data.personalMessage}
                      onChange={(e) => updateData({ personalMessage: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#8C2D42] mb-1">
                        {isAr ? "التاريخ" : "Date"}
                      </label>
                      <input
                        type="date"
                        value={data.date}
                        onChange={(e) => updateData({ date: e.target.value })}
                        className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#8C2D42] mb-1">
                        {isAr ? "الوقت" : "Time"}
                      </label>
                      <input
                        type="time"
                        value={data.time}
                        onChange={(e) => updateData({ time: e.target.value })}
                        className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "المنطقة الزمنية" : "Timezone"}
                    </label>
                    <select
                      value={data.timezone}
                      onChange={(e) => updateData({ timezone: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    >
                      {COMMON_TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>{tz}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "المكان" : "Venue"}
                    </label>
                    <input
                      type="text"
                      value={data.venue}
                      onChange={(e) => updateData({ venue: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "رابط الخريطة" : "Map URL"}
                    </label>
                    <input
                      type="url"
                      value={data.mapUrl}
                      onChange={(e) => updateData({ mapUrl: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "تعليمات الحضور" : "Attendance Instructions"}
                    </label>
                    <input
                      type="text"
                      value={data.instructions}
                      onChange={(e) => updateData({ instructions: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#8C2D42] mb-1">
                      {isAr ? "الرسالة الختامية" : "Closing Message"}
                    </label>
                    <textarea
                      rows={2}
                      value={data.closingMessage}
                      onChange={(e) => updateData({ closingMessage: e.target.value })}
                      className="w-full rounded-xl bg-white border border-[#D4AF72] px-3 py-2"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-xs pb-8">
                  {/* Hide Character Scenes Toggle */}
                  <button
                    type="button"
                    onClick={() => updateData({ hideCharacterScenes: !data.hideCharacterScenes })}
                    data-testid="rsc-toggle-character-scenes"
                    className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#D4AF72] flex items-center justify-between font-semibold"
                  >
                    <span>
                      {isAr ? "إخفاء مشاهد الشخصيات اختيارياً" : "Hide Character Scenes"}
                    </span>
                    {data.hideCharacterScenes ? (
                      <EyeOff className="w-4 h-4 text-[#8C2D42]" />
                    ) : (
                      <Eye className="w-4 h-4 text-[#8C2D42]" />
                    )}
                  </button>

                  {/* Explicit Video Character Notice */}
                  {(characterReplacedNotice || data.hideCharacterScenes) && (
                    <div
                      data-testid="rsc-video-character-notice"
                      className="rounded-xl bg-[#E8A2B8]/25 border border-[#8C2D42]/45 p-3 text-[11px] leading-relaxed text-[#3B2635]"
                    >
                      {isAr
                        ? "ملاحظة مهمة: الشخصية داخل الفيديو الأصلي تبقى كما هي؛ يمكنك رفع فيديو بديل أدناه أو تخطي الفيديو تماماً."
                        : "Note: The character inside the original video stays unchanged; you may upload a replacement video below or skip the film."}
                    </div>
                  )}

                  {/* Personal Photo */}
                  <div className="p-3 rounded-2xl bg-white border border-[#D4AF72]/60 space-y-2">
                    <p className="font-bold text-[#8C2D42]">
                      {isAr ? "رفع صورة شخصية / استبدال صورة السيدة" : "Upload Personal / Portrait Photo"}
                    </p>
                    <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#8C2D42] text-[#FAF5F7] font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#D4AF72]" />
                      <span>{isAr ? "اختر صورة" : "Choose Image"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePersonalPhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  {/* Replacement Video */}
                  <div className="p-3 rounded-2xl bg-white border border-[#D4AF72]/60 space-y-2">
                    <p className="font-bold text-[#8C2D42]">
                      {isAr ? "رفع فيديو شخصي بديل (معاينة محلية)" : "Upload Replacement Video (Local Preview)"}
                    </p>
                    <label className="flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#3B2635] text-[#FAF5F7] font-bold cursor-pointer">
                      <Film className="w-3.5 h-3.5 text-[#D4AF72]" />
                      <span>{isAr ? "اختر فيديو MP4" : "Choose MP4 Video"}</span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => handleVideoUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  {/* Replace any of the 6 unique template images + crop focus */}
                  <div className="p-3 rounded-2xl bg-white border border-[#D4AF72]/60 space-y-2">
                    <p className="font-bold text-[#8C2D42]">
                      {isAr ? "استبدال وقص صور القالب" : "Replace & Crop Scene Images"}
                    </p>
                    {SCENE_LABELS.map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8A2B8]/30">
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={getSceneSrc(s.key)} alt={s.ar} className="w-9 h-9 rounded-lg object-cover border border-[#D4AF72]/60 shrink-0" />
                          <span className="truncate">{isAr ? s.ar : s.en}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const curr = data.sceneCrops[s.key] || "center";
                              const next: CropFocus = curr === "center" ? "top" : curr === "top" ? "bottom" : "center";
                              updateData({ sceneCrops: { ...data.sceneCrops, [s.key]: next } });
                            }}
                            title={isAr ? "تعديل القص" : "Cycle crop"}
                            className="p-1.5 rounded-lg bg-[#FAF5F7] border border-[#D4AF72]/60"
                          >
                            <Crop className="w-3 h-3 text-[#8C2D42]" />
                          </button>
                          <label className="p-1.5 rounded-lg bg-[#8C2D42] text-[#FAF5F7] cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleSceneUpload(s.key, e.target.files?.[0])}
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Gallery add / reorder / delete */}
                  <div className="p-3 rounded-2xl bg-white border border-[#D4AF72]/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-[#8C2D42]">
                        {isAr ? "المعرض التحريري" : "Editorial Gallery"}
                      </p>
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#8C2D42] text-[#FAF5F7] text-[10px] font-bold cursor-pointer">
                        <Plus className="w-3 h-3" />
                        {isAr ? "إضافة" : "Add"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAddGallery(e.target.files?.[0])}
                        />
                      </label>
                    </div>
                    {data.galleryPhotos.map((g, i) => (
                      <div key={g.id} className="flex items-center justify-between gap-2 bg-[#FAF5F7] p-2 rounded-xl border border-[#D4AF72]/40">
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={g.src} alt={g.caption} className="w-8 h-8 rounded object-cover shrink-0" />
                          <span className="truncate">{g.caption}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" onClick={() => handleMoveGallery(i, -1)} className="p-1 text-[#8C2D42]"><ArrowUp className="w-3 h-3" /></button>
                          <button type="button" onClick={() => handleMoveGallery(i, 1)} className="p-1 text-[#8C2D42]"><ArrowDown className="w-3 h-3" /></button>
                          <button type="button" onClick={() => handleRemoveGallery(g.id)} className="p-1 text-red-600"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleRestoreMedia}
                    className="w-full py-2.5 rounded-full bg-[#3B2635] text-[#FAF5F7] border border-[#D4AF72] font-bold flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#D4AF72]" />
                    {isAr ? "استعادة الوسائط الأصلية" : "Restore Original Media"}
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Lightbox */}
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
                className="absolute -top-10 end-0 p-2 rounded-full bg-[#8C2D42] border border-[#D4AF72] text-[#FAF5F7]"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={lightboxItem.caption}
                className="w-full max-h-[80vh] object-contain rounded-2xl border border-[#D4AF72]"
              />
              <p className="mt-3 text-center text-sm font-semibold text-[#FAF5F7]">
                {lightboxItem.caption}
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
