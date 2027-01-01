"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Navigation,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Globe,
  ShieldCheck,
  Download,
  Lock,
  X,
  Sparkles,
  Users,
  Calendar,
  MapPin,
  Clock,
  Eye,
  EyeOff,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  SKY_CITY_PRESETS,
  drawBirthSkyMapCanvas,
  drawBabyStarCardCanvas,
  projectBirthSky,
  seededUnit,
} from "./najmDarnaAstronomy";
import {
  NajmDarnaGalaxy,
  buildDeterministicWishCoords,
  type NajmWishStar,
} from "./NajmDarnaGalaxy";

export type NdUsageMode = "full" | "announcement_only" | "reception_only";
export type NdGenderMode = "boy" | "girl" | "twins";
export type NdStarShape = "five" | "eight" | "sparkle" | "crescent";
export type NdFrameStyle = "double" | "orbital" | "minimal";
export type NdCardBg = "midnight" | "slate" | "ivory";
export type NdSectionKey =
  | "announcement"
  | "family"
  | "infographic"
  | "galaxy"
  | "skymap"
  | "starcard"
  | "hospitality"
  | "officialCard"
  | "countdown"
  | "rsvp";

export interface NdProgramItem {
  id: string;
  time: string;
  titleAr: string;
  titleEn: string;
}

export interface NdRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
}

export interface NajmDarnaShowcaseProps {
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
  viewportMode?: "mobile" | "tablet";
  defaultPaperMode?: "ivory" | "dark";
  isPreview?: boolean;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: (payload?: NdRsvpPayload) => void | Promise<void>;
  /** Optional real DB integration for Family Wish Galaxy */
  initialWishes?: NajmWishStar[];
  onWishSubmit?: (wish: { senderName: string; message: string; color: string }) => Promise<void>;
}

const DEFAULT_MEDIA = {
  foyerCrescent: "/images/templates/newborn-najm-darna/01-foyer-crescent.webp",
  babyHand: "/images/templates/newborn-najm-darna/02-baby-hand.webp",
  familyPortrait: "/images/templates/newborn-najm-darna/03-family-portrait.webp",
  crescentStage: "/images/templates/newborn-najm-darna/04-crescent-stage.webp",
  hospitality: "/images/templates/newborn-najm-darna/05-hospitality.webp",
  favors: "/images/templates/newborn-najm-darna/06-favors.webp",
  invitationCard: "/images/templates/newborn-najm-darna/07-invitation-card.webp",
  finaleHall: "/images/templates/newborn-najm-darna/08-finale-hall.webp",
  video: "/videos/themes/reel_najm_darna.mp4",
};

const DEFAULT_SECTION_ORDER: NdSectionKey[] = [
  "announcement",
  "family",
  "infographic",
  "galaxy",
  "skymap",
  "starcard",
  "hospitality",
  "officialCard",
  "countdown",
  "rsvp",
];

const INITIAL_PROGRAM: NdProgramItem[] = [
  { id: "p1", time: "07:30 م", titleAr: "استقبال الضيوف والقهوة السعودية والتمور", titleEn: "Guest Welcome & Saudi Coffee" },
  { id: "p2", time: "08:15 م", titleAr: "لحظة البشارة وكشف نجم دارنا", titleEn: "Announcement & Star Reveal" },
  { id: "p3", time: "09:00 م", titleAr: "الضيافة الفاخرة والحلويات", titleEn: "Reception Sweets & Hospitality" },
  { id: "p4", time: "10:15 م", titleAr: "توزيعات البشارة وتوديع الأحباب", titleEn: "Keepsake Favors & Farewell" },
];

const STAR_CARD_COLORS = [
  { id: "champagne", hex: "#D7BB87", ar: "شامبانيا", en: "Champagne" },
  { id: "sky", hex: "#B9D9EF", ar: "سماوي", en: "Sky Blue" },
  { id: "silver", hex: "#BFCAD8", ar: "فضي", en: "Silver" },
  { id: "pearl", hex: "#F8F7F2", ar: "لؤلؤي", en: "Pearl" },
];

function computeRemaining(targetIso: string, tz: string) {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = Number.isFinite(target) ? Math.max(0, target - now) : 0;
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);
  let formattedTarget = "";
  try {
    formattedTarget = new Intl.DateTimeFormat("ar-SA", {
      timeZone: tz || "Asia/Riyadh",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(targetIso));
  } catch {
    formattedTarget = targetIso;
  }
  return { days, hours, minutes, seconds, ended: diff <= 0, formattedTarget };
}

function computeBabyAgeLabel(birthDateIso: string, isAr: boolean): string {
  const birth = new Date(`${birthDateIso}T00:00:00`).getTime();
  if (!Number.isFinite(birth)) return isAr ? "حديث الولادة" : "Newborn";
  const diffDays = Math.floor((Date.now() - birth) / 86_400_000);
  if (diffDays <= 0) return isAr ? "يوم ميلاده الأول" : "First day";
  if (diffDays === 1) return isAr ? "يوم واحد" : "1 day old";
  if (diffDays < 30) return isAr ? `${diffDays} يوماً` : `${diffDays} days old`;
  const months = Math.floor(diffDays / 30);
  return isAr
    ? `${months === 1 ? "شهر واحد" : `${months} أشهر`}`
    : `${months} month${months === 1 ? "" : "s"} old`;
}

function safeFormatDate(dateIso: string, isAr: boolean, tz: string): string {
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return dateIso;
  try {
    return new Intl.DateTimeFormat(isAr ? "ar-SA" : "en-US", {
      timeZone: tz || "Asia/Riyadh",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return dateIso;
  }
}

function safeFormatTime(dateIso: string, isAr: boolean, tz: string): string {
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(isAr ? "ar-SA" : "en-US", {
      timeZone: tz || "Asia/Riyadh",
      hour: "numeric",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}

export function NajmDarnaShowcase({
  titleAr,
  titleEn,
  hostsAr,
  hostsEn,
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
  notesAr,
  notesEn,
  customPhotoUrl,
  heroVideoUrl,
  isPreview = true,
  storageScope = "preview",
  onToggleLocale,
  onRsvpConfirm,
  initialWishes,
  onWishSubmit,
}: NajmDarnaShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  // Reduced motion detection
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  // Scene progression: opening -> video -> invitation
  const [stage, setStage] = useState<"opening" | "video" | "invitation">("opening");
  const [starLitPhase, setStarLitPhase] = useState<0 | 1 | 2 | 3>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Editor & Customization state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"data" | "privacy" | "tools" | "layout">("data");

  const [usageMode, setUsageMode] = useState<NdUsageMode>("full");
  const [genderMode, setGenderMode] = useState<NdGenderMode>("boy");
  const [babyName, setBabyName] = useState(isAr ? "فيصل" : "Faisal");
  const [parentsNames, setParentsNames] = useState(hostsAr || "سلمان ونورة آل سعود");
  const [familyName, setFamilyName] = useState("عائلة آل سعود");
  const [customGuestName, setCustomGuestName] = useState(guestNameProp || "");
  const [inviteText, setInviteText] = useState("يتشرف الوالدان بدعوتكم لمشاركتنا فرحة استقبال مولودنا الجديد في أمسية يضيئها حضوركم الكريم");
  const [familyNote, setFamilyNote] = useState("منذ أن أتيت أصبح لعالمنا معنى أجمل");
  const [instructionsText, setInstructionsText] = useState("نرحب بكم بكل محبة، والدعوة خاصة بالأهل والأحباب.");
  const [customVenue, setCustomVenue] = useState(venueAr || "فيلا الضيافة · حي حطين");
  const [customCity, setCustomCity] = useState(cityAr || "الرياض");
  const [customAddress, setCustomAddress] = useState(addressAr || "حي حطين، الرياض، المملكة العربية السعودية");
  const [customDateIso, setCustomDateIso] = useState(eventDate || "2027-08-20T19:30:00+03:00");
  const [customTz, setCustomTz] = useState(timezone || "Asia/Riyadh");
  const [customClosing, setCustomClosing] = useState(closingMessageAr || "أضأت دارنا يا صغيرنا\nواكتملت فرحتنا بوجودكم");
  const [customNotes, setCustomNotes] = useState(notesAr || "مواقف سيارات متوفرة عند البوابة الشرقية.");
  const [customMapUrl, setCustomMapUrl] = useState(
    mapUrl || `https://maps.google.com/?q=${encodeURIComponent(venueAr || "Riyadh Saudi Arabia")}`
  );
  const [program, setProgram] = useState<NdProgramItem[]>(INITIAL_PROGRAM);

  // Privacy & Birth Vitals (hidden by default in published mode until parents approve!)
  const [hidePeoplePhotos, setHidePeoplePhotos] = useState(false);
  const [allowDefaultFamilyPhoto, setAllowDefaultFamilyPhoto] = useState(isPreview);
  const [showBirthVitals, setShowBirthVitals] = useState(isPreview);
  const [birthDateIso, setBirthDateIso] = useState("2027-08-05");
  const [birthTimeHm, setBirthTimeHm] = useState("21:42");
  const [birthWeight, setBirthWeight] = useState("3.4");
  const [weightUnit, setWeightUnit] = useState<"kg" | "lb">("kg");
  const [birthHeight, setBirthHeight] = useState("51");
  const [heightUnit, setHeightUnit] = useState<"cm" | "in">("cm");
  const [birthCityId, setBirthCityId] = useState("riyadh");
  const [activeInfoStarId, setActiveInfoStarId] = useState<string>("date");

  // Media overrides (upload or replace images & video)
  const [customImages, setCustomImages] = useState<Partial<Record<keyof typeof DEFAULT_MEDIA, string>>>(() =>
    customPhotoUrl ? { babyHand: customPhotoUrl } : {}
  );
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(heroVideoUrl || null);
  const [sectionOrder, setSectionOrder] = useState<NdSectionKey[]>(DEFAULT_SECTION_ORDER);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // Sky Map Controls
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [skyShowLabels, setSkyShowLabels] = useState(true);
  const [skyShowConstellations, setSkyShowConstellations] = useState(true);
  const birthCity = useMemo(
    () => SKY_CITY_PRESETS.find((c) => c.id === birthCityId) ?? SKY_CITY_PRESETS[0]!,
    [birthCityId]
  );

  // Star Card Designer Controls
  const starCardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [starCardColor, setStarCardColor] = useState<string>(STAR_CARD_COLORS[0]?.hex ?? "#D7BB87");
  const [starCardShape, setStarCardShape] = useState<NdStarShape>("eight");
  const [starCardFrame, setStarCardFrame] = useState<NdFrameStyle>("double");
  const [starCardBg, setStarCardBg] = useState<NdCardBg>("midnight");
  const [starCardDedication, setStarCardDedication] = useState("نجم جديد أضاء سماء دارنا بالخير والبركة");
  const [starCardPhotoUrl, setStarCardPhotoUrl] = useState<string | null>(null);
  const [starCardPhotoImg, setStarCardPhotoImg] = useState<HTMLImageElement | null>(null);

  // Family Wish Galaxy state (separated from RSVP!)
  const [wishes, setWishes] = useState<NajmWishStar[]>(() => {
    if (initialWishes && initialWishes.length > 0) return initialWishes;
    if (!isPreview) return [];
    return [
      {
        id: "seed-1",
        senderName: "الجد والجدّة",
        message: "بارك الله لكم في الموهوب وجعله قرة عين لكما ومصدر فخر لعائلتنا.",
        color: "#D7BB87",
        createdAt: "2027-08-06T09:00:00Z",
        ...buildDeterministicWishCoords(0),
      },
      {
        id: "seed-2",
        senderName: "خالة سارة",
        message: "ألف مبروك قدوم النجم الصغير، عسى أيامه كلها نور وسعادة وبركة.",
        color: "#B9D9EF",
        createdAt: "2027-08-06T12:15:00Z",
        ...buildDeterministicWishCoords(1),
      },
    ];
  });

  // Countdown tick
  const [countdown, setCountdown] = useState(() => computeRemaining(customDateIso, customTz));
  const [changedKey, setChangedKey] = useState<string | null>(null);
  const prevCountdownRef = useRef(countdown);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeRemaining(customDateIso, customTz);
      const prev = prevCountdownRef.current;
      if (next.seconds !== prev.seconds) setChangedKey("seconds");
      else if (next.minutes !== prev.minutes) setChangedKey("minutes");
      else if (next.hours !== prev.hours) setChangedKey("hours");
      else if (next.days !== prev.days) setChangedKey("days");
      prevCountdownRef.current = next;
      setCountdown(next);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [customDateIso, customTz]);

  // Load optional star card image safely
  useEffect(() => {
    if (!starCardPhotoUrl) {
      setStarCardPhotoImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setStarCardPhotoImg(img);
    img.onerror = () => setStarCardPhotoImg(null);
    img.src = starCardPhotoUrl;
  }, [starCardPhotoUrl]);

  // Draw live Sky Map preview
  useEffect(() => {
    if (stage !== "invitation" || !skyCanvasRef.current) return;
    drawBirthSkyMapCanvas(skyCanvasRef.current, {
      babyName: babyName || (isAr ? "نجم دارنا" : "Najm Darna"),
      dateIso: birthDateIso,
      timeHm: birthTimeHm,
      city: birthCity,
      isAr,
      showLabels: skyShowLabels,
      showConstellations: skyShowConstellations,
    });
  }, [stage, babyName, birthDateIso, birthTimeHm, birthCity, isAr, skyShowLabels, skyShowConstellations]);

  // Draw live Baby Star Card preview
  useEffect(() => {
    if (stage !== "invitation" || !starCardCanvasRef.current) return;
    drawBabyStarCardCanvas(starCardCanvasRef.current, {
      babyName: babyName || (isAr ? "نجم دارنا" : "Najm Darna"),
      dedication: starCardDedication,
      dateLabel: `${birthCity[isAr ? "labelAr" : "labelEn"]} · ${birthDateIso}`,
      starColor: starCardColor,
      starShape: starCardShape,
      frameStyle: starCardFrame,
      backgroundTheme: starCardBg,
      isAr,
      optionalPhoto: hidePeoplePhotos ? null : starCardPhotoImg,
    });
  }, [
    stage,
    babyName,
    starCardDedication,
    birthCity,
    birthDateIso,
    starCardColor,
    starCardShape,
    starCardFrame,
    starCardBg,
    isAr,
    starCardPhotoImg,
    hidePeoplePhotos,
  ]);

  // RSVP state (strictly separate from wishes!)
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpConfirmedMsg, setRsvpConfirmedMsg] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [sharedOk, setSharedOk] = useState(false);
  const [starLitRsvp, setStarLitRsvp] = useState(false);

  // Sync guestName prop
  useEffect(() => {
    if (guestNameProp && !rsvpName) setRsvpName(guestNameProp);
    if (guestNameProp && !customGuestName) setCustomGuestName(guestNameProp);
  }, [guestNameProp]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track object URLs created for uploads so we revoke them cleanly
  const blobUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const ref = blobUrlsRef.current;
    return () => {
      ref.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleImageUpload = (key: keyof typeof DEFAULT_MEDIA, file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    setCustomImages((prev) => ({ ...prev, [key]: url }));
  };

  const handleVideoUpload = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    setCustomVideoUrl(url);
    setVideoError(false);
  };

  const handleStarCardPhotoUpload = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    setStarCardPhotoUrl(url);
  };

  const resolvedMedia = useMemo(() => {
    return {
      foyerCrescent: customImages.foyerCrescent || DEFAULT_MEDIA.foyerCrescent,
      babyHand: customImages.babyHand || DEFAULT_MEDIA.babyHand,
      familyPortrait: customImages.familyPortrait || DEFAULT_MEDIA.familyPortrait,
      crescentStage: customImages.crescentStage || DEFAULT_MEDIA.crescentStage,
      hospitality: customImages.hospitality || DEFAULT_MEDIA.hospitality,
      favors: customImages.favors || DEFAULT_MEDIA.favors,
      invitationCard: customImages.invitationCard || DEFAULT_MEDIA.invitationCard,
      finaleHall: customImages.finaleHall || DEFAULT_MEDIA.finaleHall,
      video: customVideoUrl || DEFAULT_MEDIA.video,
    };
  }, [customImages, customVideoUrl]);

  // Opening star-tap choreography -> light star -> crescent -> ceiling stars -> video
  const handleTouchStar = () => {
    if (starLitPhase > 0) return;
    if (reducedMotion) {
      setStage("invitation");
      return;
    }
    setStarLitPhase(1);
    window.setTimeout(() => setStarLitPhase(2), 450);
    window.setTimeout(() => setStarLitPhase(3), 900);
    window.setTimeout(() => {
      setStage("video");
      setStarLitPhase(0);
    }, 1550);
  };

  // Start video smoothly at 2.0s on auto-handoff so opening hanging star isn't repeated
  useEffect(() => {
    if (stage !== "video") return;
    const v = videoRef.current;
    if (!v) return;
    const onReady = () => {
      if (v.currentTime < 1.5) {
        try {
          v.currentTime = 2.0;
        } catch {
          // ignore if seek disallowed before metadata
        }
      }
      v.play()
        .then(() => setVideoPlaying(true))
        .catch(() => setVideoPlaying(false));
    };
    if (v.readyState >= 1) onReady();
    else v.addEventListener("loadedmetadata", onReady, { once: true });
  }, [stage]);

  const handleReplayVideoFromStart = () => {
    setStage("video");
    window.setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      try {
        v.currentTime = 0;
      } catch {
        // ignore
      }
      v.play()
        .then(() => setVideoPlaying(true))
        .catch(() => setVideoPlaying(false));
    }, 80);
  };

  const handleToggleLocale = () => {
    const next = isAr ? "en" : "ar";
    setLocale(next);
    onToggleLocale?.(next);
  };

  // Add wish handler (uses optional real backend callback, honestly flags preview mode)
  const handleAddWish = useCallback(
    async (payload: { senderName: string; message: string; color: string }) => {
      let persisted = false;
      if (onWishSubmit) {
        await onWishSubmit(payload);
        persisted = true;
      }
      setWishes((prev) => [
        {
          id: `wish-${Date.now()}-${prev.length}`,
          ...payload,
          createdAt: new Date().toISOString(),
          ...buildDeterministicWishCoords(prev.length + 2),
        },
        ...prev,
      ]);
      return { persisted };
    },
    [onWishSubmit]
  );

  const handleDeleteWish = useCallback((id: string) => {
    setWishes((prev) => prev.filter((w) => w.id !== id));
  }, []);

  // RSVP handler (strictly separate from wish galaxy)
  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpSubmitting(true);
    try {
      const payload: NdRsvpPayload = {
        status: rsvpStatus,
        companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
        guestName: rsvpName.trim(),
      };
      if (onRsvpConfirm) {
        await onRsvpConfirm(payload);
        setStarLitRsvp(true);
        setRsvpConfirmedMsg(
          rsvpStatus === "CONFIRMED"
            ? isAr
              ? `شكراً ${rsvpName.trim()}، يسعدنا لقاؤكم وإضاءة ليلتنا بحضوركم.`
              : `Thank you ${rsvpName.trim()}, we look forward to welcoming you.`
            : isAr
              ? `شكراً ${rsvpName.trim()}، وصلنا اعتذاركم ويمكنكم دائماً إرسال نجمة تهنئة من مجرة العائلة.`
              : `Thank you ${rsvpName.trim()}, we received your reply. You may still send a wish in the Family Galaxy.`
        );
      } else {
        setStarLitRsvp(true);
        setRsvpConfirmedMsg(
          isAr
            ? `معاينة محلية: ${rsvpName.trim()} (${
                rsvpStatus === "CONFIRMED" ? `حضور مؤكد · ${rsvpCompanions} مرافق` : "اعتذار مسجّل في المعاينة"
              }) — لا يتم الحفظ في الخادم دون رابط ضيف وقاعدة بيانات PostgreSQL.`
            : `Local preview: ${rsvpName.trim()} (${
                rsvpStatus === "CONFIRMED" ? `Attending · ${rsvpCompanions}` : "Declined"
              }) — server persistence requires a live guest token + PostgreSQL.`
        );
      }
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Download PNG exports
  const downloadSkyMapPng = () => {
    const out = document.createElement("canvas");
    out.width = 1080;
    out.height = 1080;
    drawBirthSkyMapCanvas(out, {
      babyName: babyName || (isAr ? "نجم دارنا" : "Najm Darna"),
      dateIso: birthDateIso,
      timeHm: birthTimeHm,
      city: birthCity,
      isAr,
      showLabels: skyShowLabels,
      showConstellations: skyShowConstellations,
    });
    const link = document.createElement("a");
    link.download = "najm-darna-skymap-1080x1080.png";
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const downloadStarCardPng = (size: "square" | "story") => {
    const out = document.createElement("canvas");
    out.width = 1080;
    out.height = size === "story" ? 1920 : 1080;
    drawBabyStarCardCanvas(out, {
      babyName: babyName || (isAr ? "نجم دارنا" : "Najm Darna"),
      dedication: starCardDedication,
      dateLabel: `${birthCity[isAr ? "labelAr" : "labelEn"]} · ${birthDateIso}`,
      starColor: starCardColor,
      starShape: starCardShape,
      frameStyle: starCardFrame,
      backgroundTheme: starCardBg,
      isAr,
      optionalPhoto: hidePeoplePhotos ? null : starCardPhotoImg,
    });
    const link = document.createElement("a");
    link.download =
      size === "story"
        ? "najm-darna-starcard-1080x1920.png"
        : "najm-darna-starcard-1080x1080.png";
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(customAddress);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    }
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = isAr
      ? `نجم دارنا — ${babyName} · ${customVenue}`
      : `Najm Darna — ${babyName} · ${venueEn || customVenue}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: titleAr, text, url });
        setSharedOk(true);
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setSharedOk(true);
    window.setTimeout(() => setSharedOk(false), 2200);
  };

  const moveSection = (key: NdSectionKey, delta: -1 | 1) => {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(key);
      if (idx === -1) return prev;
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const currentItem = copy[idx];
      const targetItem = copy[target];
      if (!currentItem || !targetItem) return prev;
      copy[idx] = targetItem;
      copy[target] = currentItem;
      return copy;
    });
  };

  const genderSubtitle = useMemo(() => {
    if (genderMode === "girl") return isAr ? "ازدانت دارنا بقدوم مولودتنا" : "Our home shines with our baby girl";
    if (genderMode === "twins") return isAr ? "ازدانت دارنا بقدوم توأمنا" : "Our home shines with our twins";
    return isAr ? "ازدانت دارنا بقدوم مولودنا" : "Our home shines with our baby boy";
  }, [genderMode, isAr]);

  const birthSkyInfo = useMemo(
    () =>
      projectBirthSky({
        dateIso: birthDateIso,
        timeHm: birthTimeHm,
        lat: birthCity.lat,
        lon: birthCity.lon,
        tzOffsetHours: birthCity.tzOffsetHours,
      }),
    [birthDateIso, birthTimeHm, birthCity]
  );

  // Infographic 6 clickable orbital stars
  const infoStars = useMemo(() => {
    const babyAge = computeBabyAgeLabel(birthDateIso, isAr);
    return [
      { id: "date", labelAr: "تاريخ الولادة", labelEn: "Birth Date", value: birthDateIso, angle: -90 },
      { id: "time", labelAr: "ساعة الولادة", labelEn: "Birth Time", value: birthTimeHm, angle: -30 },
      { id: "weight", labelAr: "الوزن", labelEn: "Weight", value: `${birthWeight} ${weightUnit === "kg" ? (isAr ? "كجم" : "kg") : (isAr ? "رطل" : "lb")}`, angle: 30 },
      { id: "height", labelAr: "الطول", labelEn: "Length", value: `${birthHeight} ${heightUnit === "cm" ? (isAr ? "سم" : "cm") : (isAr ? "بوصة" : "in")}`, angle: 90 },
      { id: "city", labelAr: "المدينة", labelEn: "City", value: isAr ? birthCity.labelAr : birthCity.labelEn, angle: 150 },
      { id: "age", labelAr: "عمر المولود", labelEn: "Baby Age", value: babyAge, angle: 210 },
    ];
  }, [birthDateIso, birthTimeHm, birthWeight, weightUnit, birthHeight, heightUnit, birthCity, isAr]);

  const activeInfoStar = infoStars.find((s) => s.id === activeInfoStarId) ?? infoStars[0]!;

  // Should each section render based on usage mode & visibility toggle
  const isSectionVisible = (key: NdSectionKey): boolean => {
    if (hiddenSections[key]) return false;
    if (usageMode === "announcement_only") {
      if (key === "countdown" || key === "rsvp" || key === "hospitality" || key === "officialCard") {
        return false;
      }
    }
    if (usageMode === "reception_only") {
      if (key === "announcement" || key === "family" || key === "infographic") {
        return false;
      }
    }
    return true;
  };

  // Show family photo only if explicitly uploaded OR (in preview/opt-in) and not hidden
  const showFamilyPhoto =
    !hidePeoplePhotos &&
    (Boolean(customImages.familyPortrait) || allowDefaultFamilyPhoto);

  const displayDateLabel = safeFormatDate(customDateIso, isAr, customTz);
  const displayTimeLabel = safeFormatTime(customDateIso, isAr, customTz);

  // Deterministic ceiling stars for opening & finale twinkle
  const ceilingStars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        x: 6 + seededUnit(i + 3) * 88,
        y: 4 + seededUnit(i + 71) * 42,
        size: 1.8 + seededUnit(i + 151) * 3.2,
        delay: (i % 10) * 140,
      })),
    []
  );

  // Section renderers for clean reordering
  const renderSection = (key: NdSectionKey) => {
    if (!isSectionVisible(key)) return null;

    switch (key) {
      case "announcement":
        return (
          <section
            key="announcement"
            data-testid="nd-announcement"
            className="relative rounded-[28px] border border-[#BFCAD8]/25 bg-[#0C1D33] overflow-hidden shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 p-7 sm:p-12 text-center space-y-5 relative">
                {/* Gathering silver stars SVG frame */}
                <svg
                  viewBox="0 0 280 48"
                  className="w-56 h-10 mx-auto text-[#B9D9EF]/80"
                  aria-hidden="true"
                >
                  <line x1="20" y1="24" x2="108" y2="24" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
                  <line x1="172" y1="24" x2="260" y2="24" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
                  <polygon points="140,4 145,18 160,18 148,26 152,40 140,31 128,40 132,26 120,18 135,18" fill="#D7BB87" />
                  <circle cx="96" cy="24" r="3" fill="#B9D9EF" />
                  <circle cx="184" cy="24" r="3" fill="#B9D9EF" />
                  <circle cx="62" cy="14" r="1.8" fill="#F8F7F2" opacity="0.7" />
                  <circle cx="218" cy="34" r="1.8" fill="#F8F7F2" opacity="0.7" />
                </svg>

                <p className="text-xs tracking-[0.2em] text-[#B9D9EF] font-semibold">
                  {isAr ? "لحظة البشارة" : "MOMENT OF ANNOUNCEMENT"}
                </p>
                <p className="text-base sm:text-lg text-[#F1E6D4]/95 font-medium">
                  {isAr ? "الحمد لله الذي بنعمته تتم الصالحات" : "All praise is due to Allah, by whose grace good deeds are completed"}
                </p>
                <p className="text-sm sm:text-base text-[#BFCAD8]">
                  {genderSubtitle}
                </p>
                <div className="relative py-3">
                  <span className="inline-block px-7 py-3 rounded-full border border-[#D7BB87]/45 bg-[#10243E]/85 shadow-[0_0_40px_rgba(185,217,239,0.22)]">
                    <span
                      data-testid="nd-baby-name"
                      className="text-3xl sm:text-5xl font-bold text-[#F8F7F2]"
                      style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                    >
                      {babyName || (isAr ? "اسم المولود" : "Baby Name")}
                    </span>
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#F1E6D4]/85 leading-relaxed max-w-md mx-auto">
                  {isAr
                    ? "اللهم أنبته نباتاً حسناً، واجعله من مواليد السعادة والصلاح، وبارك لنا فيه"
                    : "May he grow in goodness, joy, and blessing, bringing light to our home."}
                </p>
              </div>

              <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[420px] bg-[#081526]">
                {!hidePeoplePhotos ? (
                  <img
                    src={resolvedMedia.babyHand}
                    alt={isAr ? "يد المولود داخل المهد" : "Newborn hand inside bassinet"}
                    className="w-full h-full max-h-[520px] object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#10243E] to-[#081526]">
                    <ShieldCheck className="w-10 h-10 text-[#D7BB87] mb-3" />
                    <p className="text-sm font-semibold text-[#F8F7F2]">
                      {isAr ? "وضع الخصوصية مفعّل — أُخفيت صور الأشخاص" : "Privacy mode active — people photos hidden"}
                    </p>
                    <p className="text-xs text-[#BFCAD8]/75 mt-1 max-w-xs">
                      {isAr
                        ? "يمكن للوالدين رفع صورة خاصة أو إبقاء الدعوة نصية بالكامل."
                        : "Parents may upload a private photo or keep the invitation text-only."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      case "family":
        return (
          <section
            key="family"
            data-testid="nd-family"
            className="rounded-[28px] border border-[#D7BB87]/25 bg-[#F8F7F2] text-[#10243E] overflow-hidden shadow-2xl"
          >
            <div className={`grid grid-cols-1 ${showFamilyPhoto ? "lg:grid-cols-12" : ""}`}>
              {showFamilyPhoto && (
                <div className="lg:col-span-6 relative bg-[#10243E]">
                  <img
                    src={resolvedMedia.familyPortrait}
                    alt={isAr ? "صورة العائلة" : "Family portrait"}
                    className="w-full h-full min-h-[320px] max-h-[540px] object-cover object-top"
                  />
                  {!customImages.familyPortrait && isPreview && (
                    <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-[#10243E]/85 border border-[#D7BB87]/50 px-3 py-1 text-[11px] font-medium text-[#F1E6D4]">
                      <Lock className="w-3 h-3 text-[#D7BB87]" />
                      {isAr ? "للمعاينة فقط — تُخفى تلقائياً عند نشر دعوة العميل" : "Preview only — hidden by default on published invites"}
                    </span>
                  )}
                </div>
              )}

              <div className={`${showFamilyPhoto ? "lg:col-span-6" : "max-w-2xl mx-auto text-center"} p-8 sm:p-12 flex flex-col justify-center space-y-5`}>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#5B708B] uppercase">
                  {isAr ? "عائلتنا اكتملت · OUR FAMILY" : "OUR FAMILY IS COMPLETE"}
                </p>
                <h3
                  className="text-3xl sm:text-4xl font-bold text-[#10243E] leading-snug"
                  style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                >
                  {isAr ? "عائلتنا اكتملت بقدومك" : "Our Family Is Complete"}
                </h3>
                <blockquote className="text-lg sm:text-xl text-[#274060] leading-relaxed border-s-2 border-[#D7BB87] ps-4">
                  “{familyNote}”
                </blockquote>
                <p className="text-sm font-semibold text-[#10243E]/85">
                  — {parentsNames}
                </p>
                <p className="text-[11px] text-[#5B708B]">
                  {isAr
                    ? "ملاحظة خصوصية: لا تُعرض الصورة العائلية الافتراضية داخل دعوة العميل المنشورة دون موافقته أو رفع صورته الخاصة."
                    : "Privacy notice: the default family photo is never shown in a published client invite without explicit opt-in."}
                </p>
              </div>
            </div>
          </section>
        );

      case "infographic":
        return (
          <section
            key="infographic"
            data-testid="nd-infographic"
            className="relative rounded-[28px] border border-[#BFCAD8]/25 bg-[#10243E] overflow-hidden shadow-2xl"
          >
            <img
              src={resolvedMedia.crescentStage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="relative z-10 p-6 sm:p-10 space-y-6">
              <div className="text-center">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B9D9EF] uppercase">
                  {isAr ? "الإنفوغرافيك التفاعلي للمولود" : "INTERACTIVE BABY INFOGRAPHIC"}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
                  {isAr ? "ست نجوم تحكي بداية الحكاية" : "Six Stars of Arrival"}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#BFCAD8]/80">
                  {isAr
                    ? "المس أي نجمة لعرض تفاصيل الولادة — جميع الحقول اختيارية وتُخفى افتراضياً حتى يوافق الوالدان."
                    : "Tap any star to reveal arrival details — all fields stay optional until approved by parents."}
                </p>
              </div>

              {!showBirthVitals ? (
                <div className="rounded-2xl border border-[#D7BB87]/35 bg-[#0A192D]/85 p-8 text-center max-w-md mx-auto">
                  <Lock className="w-7 h-7 text-[#D7BB87] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#F8F7F2]">
                    {isAr ? "معلومات الولادة الدقيقة مخفية حفاظاً على الخصوصية" : "Exact birth details hidden for privacy"}
                  </p>
                  <p className="text-xs text-[#BFCAD8]/75 mt-1">
                    {isAr
                      ? "يمكن للوالدين إظهارها من زر تخصيص الدعوة (تبويب الصور والخصوصية)."
                      : "Parents can enable display from the Customize panel."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* Interactive 6-Star Orbital SVG */}
                  <div className="lg:col-span-7 flex justify-center">
                    <div className="relative w-[290px] h-[290px] sm:w-[340px] sm:h-[340px]">
                      <svg viewBox="0 0 340 340" className="w-full h-full">
                        <circle cx="170" cy="170" r="118" fill="none" stroke="rgba(185,217,239,0.28)" strokeWidth="1" strokeDasharray="4 6" />
                        <circle cx="170" cy="170" r="72" fill="none" stroke="rgba(215,187,135,0.22)" strokeWidth="1" />
                        {infoStars.map((st) => {
                          const rad = (st.angle * Math.PI) / 180;
                          const sx = 170 + Math.cos(rad) * 118;
                          const sy = 170 + Math.sin(rad) * 118;
                          const isActive = st.id === activeInfoStarId;
                          return (
                            <g key={st.id}>
                              <line
                                x1="170"
                                y1="170"
                                x2={sx}
                                y2={sy}
                                stroke={isActive ? "#D7BB87" : "rgba(191,202,216,0.3)"}
                                strokeWidth={isActive ? 1.8 : 1}
                              />
                              <g
                                transform={`translate(${sx}, ${sy})`}
                                className="cursor-pointer"
                                onClick={() => setActiveInfoStarId(st.id)}
                                role="button"
                                tabIndex={0}
                                aria-label={isAr ? st.labelAr : st.labelEn}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") setActiveInfoStarId(st.id);
                                }}
                              >
                                <circle r={isActive ? 24 : 18} fill={isActive ? "rgba(215,187,135,0.24)" : "rgba(185,217,239,0.12)"} />
                                <polygon
                                  points="0,-13 3.4,-4 13,-4 5.2,2.2 8.2,11.5 0,5.8 -8.2,11.5 -5.2,2.2 -13,-4 -3.4,-4"
                                  fill={isActive ? "#D7BB87" : "#BFCAD8"}
                                />
                              </g>
                            </g>
                          );
                        })}
                        {/* Central baby name */}
                        <circle cx="170" cy="170" r="46" fill="#0B1C32" stroke="#D7BB87" strokeOpacity="0.65" strokeWidth="1.5" />
                        <text x="170" y="175" textAnchor="middle" fill="#F8F7F2" fontSize="18" fontWeight="700">
                          {babyName.slice(0, 12)}
                        </text>
                      </svg>
                    </div>
                  </div>

                  {/* Active detail + accessible text version */}
                  <div className="lg:col-span-5 space-y-4">
                    <div
                      data-testid="nd-infographic-active"
                      className="rounded-2xl border border-[#D7BB87]/45 bg-[#0A192D]/95 p-5 text-center"
                    >
                      <p className="text-xs font-semibold text-[#B9D9EF]">
                        {isAr ? activeInfoStar.labelAr : activeInfoStar.labelEn}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#F8F7F2] tabular-nums">
                        {activeInfoStar.value}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {infoStars.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setActiveInfoStarId(st.id)}
                          className={`rounded-xl border p-2.5 text-start transition ${
                            st.id === activeInfoStarId
                              ? "border-[#D7BB87] bg-[#D7BB87]/15"
                              : "border-[#BFCAD8]/20 bg-[#0A192D]/75 hover:border-[#BFCAD8]/50"
                          }`}
                        >
                          <span className="block text-[10px] text-[#B9D9EF]">
                            {isAr ? st.labelAr : st.labelEn}
                          </span>
                          <span className="block text-xs font-bold text-[#F8F7F2] mt-0.5 tabular-nums truncate">
                            {st.value}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case "galaxy":
        return (
          <NajmDarnaGalaxy
            key="galaxy"
            babyName={babyName || (isAr ? "نجم دارنا" : "Najm Darna")}
            isAr={isAr}
            isPreview={isPreview}
            reducedMotion={reducedMotion}
            wishes={wishes}
            onAddWish={handleAddWish}
            onDeleteWish={handleDeleteWish}
            allowParentDashboard={isPreview || Boolean(onWishSubmit)}
          />
        );

      case "skymap":
        return (
          <section
            key="skymap"
            data-testid="nd-skymap"
            className="rounded-[28px] border border-[#BFCAD8]/25 bg-[#0A192D] p-5 sm:p-8 shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B9D9EF] uppercase">
                  {isAr ? "الميزة الحصرية الثانية · للوالدين" : "EXCLUSIVE · PARENTS KEEPSAKE"}
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
                  {isAr ? "خريطة سماء الميلاد" : "Birth Sky Map"}
                </h3>
                <p className="text-xs sm:text-sm text-[#BFCAD8]/80 leading-relaxed">
                  {isAr
                    ? "تُسقط مواضع 38 نجماً لامعاً و8 كوكبات من إحداثيات المدينة والتوقيت باستخدام حسابات J2000 الفلكية التقريبية دون عرض موقع الولادة الدقيق للعامة."
                    : "Projects 38 bright navigation stars and 8 constellations using approximate J2000 city-level LST math without exposing exact birth coordinates."}
                </p>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#F1E6D4]/85 block">{isAr ? "تاريخ الولادة" : "Birth Date"}</span>
                    <input
                      type="date"
                      value={birthDateIso}
                      onChange={(e) => setBirthDateIso(e.target.value)}
                      className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#F1E6D4]/85 block">{isAr ? "ساعة الولادة" : "Birth Time"}</span>
                    <input
                      type="time"
                      value={birthTimeHm}
                      onChange={(e) => setBirthTimeHm(e.target.value)}
                      className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                    />
                  </label>
                </div>

                <label className="space-y-1 block text-xs">
                  <span className="text-[#F1E6D4]/85 block">{isAr ? "المدينة (المنطقة الزمنية تلقائية)" : "City (Auto timezone)"}</span>
                  <select
                    value={birthCityId}
                    onChange={(e) => setBirthCityId(e.target.value)}
                    className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                  >
                    {SKY_CITY_PRESETS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isAr ? c.labelAr : c.labelEn} ({c.timezone})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-wrap gap-3 text-xs text-[#BFCAD8]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skyShowConstellations}
                      onChange={(e) => setSkyShowConstellations(e.target.checked)}
                    />
                    {isAr ? "خطوط الكوكبات" : "Constellations"}
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skyShowLabels}
                      onChange={(e) => setSkyShowLabels(e.target.checked)}
                    />
                    {isAr ? "أسماء النجوم اللامعة" : "Bright Star Labels"}
                  </label>
                </div>

                <div className="rounded-xl border border-[#B9D9EF]/20 bg-[#10243E]/70 px-3.5 py-2.5 text-[11px] text-[#B9D9EF]">
                  {isAr
                    ? `نجوم ظاهرة فوق الأفق: ${birthSkyInfo.visibleCount} من 38 · إضاءة القمر التقريبية: ${birthSkyInfo.moonIllumination}%`
                    : `Stars above horizon: ${birthSkyInfo.visibleCount}/38 · Approx. lunar illumination: ${birthSkyInfo.moonIllumination}%`}
                </div>

                <button
                  type="button"
                  data-testid="nd-export-skymap-btn"
                  onClick={downloadSkyMapPng}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#B9D9EF] px-5 py-2.5 text-sm font-bold text-[#10243E] hover:opacity-95"
                >
                  <Download className="w-4 h-4" />
                  {isAr ? "تحميل خريطة السماء PNG (1080×1080)" : "Download Sky Map PNG"}
                </button>
              </div>

              <div className="lg:col-span-7 flex justify-center">
                <canvas
                  ref={skyCanvasRef}
                  width={540}
                  height={540}
                  className="w-full max-w-[440px] rounded-2xl border border-[#BFCAD8]/30 shadow-2xl"
                />
              </div>
            </div>
          </section>
        );

      case "starcard":
        return (
          <section
            key="starcard"
            data-testid="nd-starcard"
            className="rounded-[28px] border border-[#D7BB87]/30 bg-[#0D1E34] p-5 sm:p-8 shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 flex justify-center">
                <canvas
                  ref={starCardCanvasRef}
                  width={540}
                  height={540}
                  className="w-full max-w-[380px] rounded-2xl border border-[#D7BB87]/35 shadow-2xl"
                />
              </div>

              <div className="lg:col-span-7 space-y-4">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D7BB87] uppercase">
                  {isAr ? "مصمم نجمة المولود · تذكار رمزي" : "BABY STAR CARD DESIGNER"}
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
                  {isAr ? "صمّم بطاقة نجمة مولودك" : "Design Your Baby Star Card"}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#F1E6D4]/85 block">{isAr ? "شكل النجمة" : "Star Shape"}</span>
                    <select
                      value={starCardShape}
                      onChange={(e) => setStarCardShape(e.target.value as NdStarShape)}
                      className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                    >
                      <option value="eight">{isAr ? "نجمة ثمانية ملكية" : "8-Point Royal Star"}</option>
                      <option value="five">{isAr ? "نجمة خماسية كلاسيكية" : "5-Point Classic Star"}</option>
                      <option value="sparkle">{isAr ? "بريق رباعي ناعم" : "4-Point Sparkle"}</option>
                      <option value="crescent">{isAr ? "هلال ونجمة" : "Crescent & Star"}</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-[#F1E6D4]/85 block">{isAr ? "الإطار" : "Frame Style"}</span>
                    <select
                      value={starCardFrame}
                      onChange={(e) => setStarCardFrame(e.target.value as NdFrameStyle)}
                      className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                    >
                      <option value="double">{isAr ? "إطار مزدوج فاخر" : "Double Foil Border"}</option>
                      <option value="orbital">{isAr ? "مسار فلكي" : "Orbital Ring"}</option>
                      <option value="minimal">{isAr ? "بسيط عصري" : "Minimal Lines"}</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-[#F1E6D4]/85 block">{isAr ? "خلفية البطاقة" : "Card Background"}</span>
                    <select
                      value={starCardBg}
                      onChange={(e) => setStarCardBg(e.target.value as NdCardBg)}
                      className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                    >
                      <option value="midnight">{isAr ? "كحلي ليلي" : "Midnight Navy"}</option>
                      <option value="slate">{isAr ? "أزرق سماوي داكن" : "Slate Blue"}</option>
                      <option value="ivory">{isAr ? "عاجي لؤلؤي" : "Warm Ivory"}</option>
                    </select>
                  </label>

                  <div className="space-y-1">
                    <span className="text-[#F1E6D4]/85 block">{isAr ? "لون النجمة" : "Star Color"}</span>
                    <div className="flex items-center gap-2 pt-1">
                      {STAR_CARD_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setStarCardColor(c.hex)}
                          aria-label={isAr ? c.ar : c.en}
                          className={`w-7 h-7 rounded-full border-2 transition ${
                            starCardColor === c.hex ? "border-white scale-110" : "border-transparent"
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <label className="space-y-1 block text-xs">
                  <span className="text-[#F1E6D4]/85 block">{isAr ? "العبارة التذكارية" : "Dedication Line"}</span>
                  <input
                    type="text"
                    value={starCardDedication}
                    onChange={(e) => setStarCardDedication(e.target.value)}
                    className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-full border border-[#BFCAD8]/30 bg-[#10243E] px-3.5 py-2 text-xs text-[#F1E6D4] hover:border-[#D7BB87]">
                    <Upload className="w-3.5 h-3.5" />
                    {isAr ? "صورة اختيارية داخل النجمة" : "Optional Star Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleStarCardPhotoUpload(e.target.files?.[0] || null)}
                    />
                  </label>
                  {starCardPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => setStarCardPhotoUrl(null)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 px-3 py-2 text-xs text-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {isAr ? "إزالة الصورة" : "Remove"}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    data-testid="nd-export-starcard-square"
                    onClick={() => downloadStarCardPng("square")}
                    className="inline-flex items-center gap-2 rounded-full bg-[#D7BB87] px-5 py-2.5 text-sm font-bold text-[#10243E] hover:opacity-95"
                  >
                    <Download className="w-4 h-4" />
                    {isAr ? "تحميل PNG مربع (1080×1080)" : "Download Square PNG"}
                  </button>
                  <button
                    type="button"
                    data-testid="nd-export-starcard-story"
                    onClick={() => downloadStarCardPng("story")}
                    className="inline-flex items-center gap-2 rounded-full border border-[#B9D9EF]/50 bg-[#B9D9EF]/10 px-5 py-2.5 text-sm font-semibold text-[#B9D9EF] hover:bg-[#B9D9EF]/20"
                  >
                    <Download className="w-4 h-4" />
                    {isAr ? "تحميل ستوري (1080×1920)" : "Download Story PNG"}
                  </button>
                </div>

                <p className="text-[11px] text-[#BFCAD8]/65">
                  {isAr
                    ? "النجمة تذكار رقمي رمزي داخل المنصة وليست تسجيلاً فلكياً رسمياً."
                    : "The star is a symbolic digital keepsake inside INVAILIX, not an official astronomical registry."}
                </p>
              </div>
            </div>
          </section>
        );

      case "hospitality":
        return (
          <section
            key="hospitality"
            data-testid="nd-hospitality"
            className="rounded-[28px] border border-[#BFCAD8]/25 bg-[#0C1D33] p-5 sm:p-8 space-y-6 shadow-2xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B9D9EF] uppercase">
                  {isAr ? "الضيافة والتوزيعات" : "HOSPITALITY & FAVORS"}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
                  {isAr ? "تفاصيل ليلة الاستقبال" : "Reception Hospitality"}
                </h3>
              </div>
              <p className="text-[11px] text-[#BFCAD8]/70">
                {isAr
                  ? "الصور توضيحية — التوزيعات والخدمات المادية غير مشمولة بشراء الدعوة الرقمية."
                  : "Illustrative gallery — physical favors & services are not included with the digital invite."}
              </p>
            </div>

            {/* Horizontal Editorial Scroll Gallery */}
            <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
              <div className="snap-start shrink-0 w-[82%] sm:w-[48%] rounded-2xl overflow-hidden border border-[#BFCAD8]/25 bg-[#081526]">
                <img
                  src={resolvedMedia.hospitality}
                  alt={isAr ? "القهوة السعودية والضيافة" : "Saudi coffee and hospitality"}
                  className="w-full h-[260px] sm:h-[320px] object-cover"
                />
                <div className="p-4">
                  <p className="text-sm font-bold text-[#F8F7F2]">
                    {isAr ? "ركن القهوة السعودية والتمور" : "Saudi Coffee & Dates"}
                  </p>
                  <p className="text-xs text-[#BFCAD8]/80 mt-1">
                    {isAr
                      ? "دلّة فضية وفناجين مذهّبة وحلويات البشارة بنكهة الهلال والنجوم."
                      : "Silver dallah service, finjan cups, dates, and crescent-topped sweets."}
                  </p>
                </div>
              </div>
              <div className="snap-start shrink-0 w-[82%] sm:w-[48%] rounded-2xl overflow-hidden border border-[#BFCAD8]/25 bg-[#081526]">
                <img
                  src={resolvedMedia.favors}
                  alt={isAr ? "توزيعات وهدايا البشارة" : "Keepsake favor boxes"}
                  className="w-full h-[260px] sm:h-[320px] object-cover"
                />
                <div className="p-4">
                  <p className="text-sm font-bold text-[#F8F7F2]">
                    {isAr ? "التوزيعات والهدايا التذكارية" : "Keepsake Favor Boxes"}
                  </p>
                  <p className="text-xs text-[#BFCAD8]/80 mt-1">
                    {isAr
                      ? "علب كحلية وعاجية بشرائط سماوية وتعليقات نجوم فضية قابلة للتخصيص."
                      : "Midnight-navy and ivory gift boxes tied with sky-blue ribbons and star charms."}
                  </p>
                </div>
              </div>
            </div>

            {/* Reception Program Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {program.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#BFCAD8]/20 bg-[#10243E]/70 p-4 space-y-1"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D7BB87] tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {item.time}
                  </span>
                  <p className="text-sm font-medium text-[#F8F7F2]">
                    {isAr ? item.titleAr : item.titleEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case "officialCard":
        return (
          <section
            key="officialCard"
            data-testid="nd-official-card"
            className="flex justify-center"
          >
            <div className="relative w-full max-w-[540px] rounded-[24px] overflow-hidden shadow-2xl border border-[#BFCAD8]/30">
              <img
                src={resolvedMedia.invitationCard}
                alt={isAr ? "بطاقة الدعوة الرسمية" : "Official invitation card"}
                className="w-full h-auto block"
              />
              {/* Precision overlay fitted inside the blank midnight-navy card area */}
              <div className="absolute inset-x-[18%] inset-y-[24%] flex flex-col items-center justify-center text-center p-2 sm:p-4 overflow-hidden">
                {customGuestName.trim() && (
                  <p className="text-[11px] sm:text-xs font-semibold text-[#B9D9EF] mb-1 break-words max-w-full">
                    {isAr ? `إلى ضيفنا العزيز: ${customGuestName}` : `Dear ${customGuestName}`}
                  </p>
                )}
                {familyName.trim() && (
                  <p className="text-[10px] sm:text-xs tracking-wide text-[#D7BB87] mb-1.5 break-words max-w-full">
                    {familyName}
                  </p>
                )}
                <h4
                  className="text-xl sm:text-3xl font-bold text-[#F8F7F2] leading-tight break-words max-w-full"
                  style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                >
                  {babyName || (isAr ? "نجم دارنا" : "Najm Darna")}
                </h4>
                {inviteText.trim() && (
                  <p className="mt-2 text-[10px] sm:text-xs text-[#F1E6D4]/90 leading-relaxed max-w-full break-words line-clamp-4">
                    {inviteText}
                  </p>
                )}
                <div className="mt-3 pt-2.5 border-t border-[#BFCAD8]/25 w-full space-y-1 text-[10px] sm:text-[11px] text-[#F1E6D4]">
                  {displayDateLabel && <p className="font-semibold text-[#D7BB87]">{displayDateLabel}</p>}
                  {displayTimeLabel && <p>{displayTimeLabel}</p>}
                  {(customCity || customVenue) && (
                    <p className="text-[#B9D9EF] break-words">
                      {[customVenue, customCity].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {instructionsText.trim() && (
                    <p className="text-[9px] sm:text-[10px] text-[#BFCAD8]/80 pt-1 break-words line-clamp-2">
                      {instructionsText}
                    </p>
                  )}
                  {customNotes.trim() && (
                    <p className="text-[9px] sm:text-[10px] text-[#BFCAD8]/70 break-words line-clamp-2">
                      {customNotes}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        );

      case "countdown":
        return (
          <section
            key="countdown"
            data-testid="nd-countdown"
            className="rounded-[28px] border border-[#BFCAD8]/25 bg-gradient-to-b from-[#0A182B] via-[#10243E] to-[#0A182B] p-6 sm:p-10 text-center shadow-2xl"
          >
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B9D9EF] uppercase">
              {isAr ? "عداد ليلة الاستقبال" : "RECEPTION NIGHT COUNTDOWN"}
            </p>
            <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
              {isAr ? "حتى نلتقي تحت نجوم دارنا" : "Until We Meet Beneath Our Stars"}
            </h3>

            {/* 4 Hanging Crystal Stars */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {[
                { key: "days", value: countdown.days, label: isAr ? "يوم" : "Days", threadH: "h-6" },
                { key: "hours", value: countdown.hours, label: isAr ? "ساعة" : "Hours", threadH: "h-10" },
                { key: "minutes", value: countdown.minutes, label: isAr ? "دقيقة" : "Minutes", threadH: "h-7" },
                { key: "seconds", value: countdown.seconds, label: isAr ? "ثانية" : "Seconds", threadH: "h-11" },
              ].map((unit) => {
                const isPulsing = changedKey === unit.key && !reducedMotion;
                return (
                  <div key={unit.key} className="flex flex-col items-center">
                    <div className={`w-px ${unit.threadH} bg-gradient-to-b from-[#BFCAD8]/20 to-[#BFCAD8]/80`} />
                    <div
                      className={`w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border flex flex-col items-center justify-center transition duration-500 ${
                        isPulsing
                          ? "border-[#D7BB87] bg-[#D7BB87]/15 shadow-[0_0_28px_rgba(215,187,135,0.45)]"
                          : "border-[#BFCAD8]/30 bg-[#0A192D]/90"
                      }`}
                    >
                      <span className="text-3xl sm:text-4xl font-bold text-[#F8F7F2] tabular-nums">
                        {String(unit.value).padStart(2, "0")}
                      </span>
                      <span className="mt-1 text-xs font-medium text-[#B9D9EF]">{unit.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-5 text-xs text-[#BFCAD8]/75">
              {countdown.formattedTarget} ({customTz})
            </p>
          </section>
        );

      case "rsvp":
        return (
          <section
            key="rsvp"
            data-testid="nd-rsvp"
            className="rounded-[28px] border border-[#BFCAD8]/25 bg-[#0C1D33] overflow-hidden shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Silver Star Route to Saudi Villa */}
              <div className="lg:col-span-6 p-6 sm:p-8 border-b lg:border-b-0 lg:border-e border-[#BFCAD8]/15 space-y-5">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B9D9EF] uppercase">
                    {isAr ? "الموقع والوصول" : "LOCATION & DIRECTIONS"}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-[#F8F7F2]">{customVenue}</h3>
                  <p className="text-xs sm:text-sm text-[#BFCAD8]/80 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#D7BB87] shrink-0" />
                    {customAddress}
                  </p>
                </div>

                {/* Bespoke SVG star route ending at an elegant Saudi villa silhouette */}
                <svg viewBox="0 0 380 120" className="w-full h-28 rounded-2xl bg-[#081526] border border-[#BFCAD8]/20">
                  <path
                    d="M 28 84 Q 110 24, 190 66 T 326 60"
                    fill="none"
                    stroke="#B9D9EF"
                    strokeOpacity="0.65"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                  {[
                    [28, 84],
                    [114, 48],
                    [190, 66],
                    [262, 52],
                  ].map(([sx, sy], i) => (
                    <circle key={i} cx={sx} cy={sy} r="4.5" fill={i === 0 ? "#D7BB87" : "#F8F7F2"} />
                  ))}
                  {/* Stylized Saudi Villa silhouette */}
                  <g transform="translate(318,36)">
                    <rect x="0" y="18" width="44" height="32" fill="#10243E" stroke="#D7BB87" strokeWidth="1.5" />
                    <polygon points="0,18 6,10 12,18 18,10 24,18 30,10 36,18 42,10 44,18" fill="#D7BB87" opacity="0.85" />
                    <rect x="17" y="32" width="10" height="18" rx="4" fill="#B9D9EF" opacity="0.7" />
                  </g>
                </svg>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={customMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="nd-maps-link"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#B9D9EF] px-4 py-2 text-xs font-bold text-[#10243E] hover:opacity-95"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {isAr ? "فتح في خرائط Google" : "Google Maps"}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#BFCAD8]/35 px-4 py-2 text-xs font-semibold text-[#F8F7F2] hover:border-[#D7BB87]"
                  >
                    {copiedAddr ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}
                  </button>
                  <AddToCalendar
                    title={isAr ? `استقبال ${babyName} — نجم دارنا` : `${babyName} Reception — Najm Darna`}
                    description={inviteText}
                    location={customAddress}
                    startDateTime={customDateIso}
                    primaryColor="#D7BB87"
                  />
                </div>
              </div>

              {/* Crystal Star RSVP (strictly separate from Wishes!) */}
              <div className="lg:col-span-6 p-6 sm:p-8 bg-[#09172A]/80">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition ${
                      starLitRsvp
                        ? "border-[#D7BB87] bg-[#D7BB87]/25 shadow-[0_0_24px_rgba(215,187,135,0.5)]"
                        : "border-[#BFCAD8]/30 bg-[#10243E]"
                    }`}
                  >
                    <Sparkles className={`w-5 h-5 ${starLitRsvp ? "text-[#FFF6DF]" : "text-[#B9D9EF]"}`} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#F8F7F2]">
                      {isAr ? "تأكيد الحضور بالنجمة الكريستالية" : "Crystal Star RSVP"}
                    </h4>
                    <p className="text-[11px] text-[#BFCAD8]/75">
                      {isAr
                        ? "مستقل عن مجرة العائلة — يمكنك الاعتذار وإرسال تهنئة من المجرة."
                        : "Separate from wishes — you may decline and still send a wish above."}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    data-testid="nd-rsvp-name"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder={isAr ? "الاسم الكريم" : "Full Name"}
                    className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3.5 py-2.5 text-sm text-[#F8F7F2] placeholder:text-[#BFCAD8]/45 focus:outline-none focus:border-[#D7BB87]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("CONFIRMED")}
                      className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                        rsvpStatus === "CONFIRMED"
                          ? "border-[#D7BB87] bg-[#D7BB87] text-[#10243E]"
                          : "border-[#BFCAD8]/30 bg-[#10243E] text-[#F1E6D4]"
                      }`}
                    >
                      {isAr ? "سأتشرف بالحضور" : "Attending"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("DECLINED")}
                      className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                        rsvpStatus === "DECLINED"
                          ? "border-[#B9D9EF] bg-[#B9D9EF] text-[#10243E]"
                          : "border-[#BFCAD8]/30 bg-[#10243E] text-[#F1E6D4]"
                      }`}
                    >
                      {isAr ? "أعتذر مع أطيب التمنيات" : "Regretfully Decline"}
                    </button>
                  </div>

                  {rsvpStatus === "CONFIRMED" && (
                    <label className="flex items-center justify-between text-xs text-[#F1E6D4] rounded-xl border border-[#BFCAD8]/20 bg-[#10243E]/70 px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#D7BB87]" />
                        {isAr ? "عدد المرافقين" : "Companions"}
                      </span>
                      <select
                        value={rsvpCompanions}
                        onChange={(e) => setRsvpCompanions(Number(e.target.value))}
                        className="bg-[#0A192D] border border-[#BFCAD8]/30 rounded-lg px-2 py-1 text-xs text-[#F8F7F2]"
                      >
                        {[0, 1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    data-testid="nd-rsvp-submit"
                    className="w-full rounded-full bg-gradient-to-l from-[#D7BB87] via-[#F1E6D4] to-[#B9D9EF] py-3 text-sm font-bold text-[#10243E] hover:opacity-95 disabled:opacity-60"
                  >
                    {rsvpSubmitting
                      ? isAr ? "جارٍ التأكيد..." : "Submitting..."
                      : isAr ? "تأكيد الرد" : "Submit RSVP"}
                  </button>

                  {rsvpConfirmedMsg && (
                    <div
                      data-testid="nd-rsvp-confirmed"
                      className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-xs text-emerald-100 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                      <span>{rsvpConfirmedMsg}</span>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </section>
        );
    }
  };

  // ==========================================================
  // SCENE 01: OPENING — HANGING SILVER STAR
  // ==========================================================
  if (stage === "opening") {
    return (
      <div
        dir={dir}
        data-testid="nd-opening"
        className="relative w-full min-h-[82vh] sm:min-h-[88vh] rounded-[28px] overflow-hidden bg-[#081322] text-[#F8F7F2] flex flex-col items-center justify-center shadow-2xl border border-[#BFCAD8]/25"
      >
        <img
          src={resolvedMedia.foyerCrescent}
          alt={isAr ? "بهو استقبال المولود بهلال مضيء ونجوم فضية" : "Riyadh villa foyer with illuminated crescent and silver stars"}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
            starLitPhase >= 2 ? "opacity-55 scale-[1.03]" : "opacity-30 scale-100"
          }`}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            starLitPhase >= 2
              ? "bg-gradient-to-b from-[#0A1A30]/55 via-[#10243E]/45 to-[#060F1C]/88"
              : "bg-gradient-to-b from-[#060F1C]/85 via-[#0B1B31]/75 to-[#060F1C]/92"
          }`}
        />

        {/* Sequential ceiling stars twinkling after touch */}
        {ceilingStars.map((st, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#F8F7F2] pointer-events-none transition-all duration-700"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${st.size}px`,
              height: `${st.size}px`,
              opacity: starLitPhase >= 3 ? 0.92 : starLitPhase >= 1 ? 0.45 : 0.16,
              transitionDelay: `${st.delay}ms`,
              boxShadow: starLitPhase >= 3 ? "0 0 10px rgba(185,217,239,0.9)" : "none",
            }}
          />
        ))}

        {/* Swinging silver metallic star suspended by silk ribbon */}
        <button
          type="button"
          data-testid="nd-touch-star"
          onClick={handleTouchStar}
          aria-label={isAr ? "المس النجمة لفتح الدعوة" : "Touch the star to open invitation"}
          className="relative z-10 flex flex-col items-center -mt-20 sm:-mt-28 group focus:outline-none"
          style={{
            transformOrigin: "top center",
            animation: reducedMotion ? "none" : "ndPendulum 4.6s ease-in-out infinite",
          }}
        >
          <span className="w-2 h-28 sm:h-36 bg-gradient-to-b from-[#B9D9EF]/30 via-[#B9D9EF]/75 to-[#F8F7F2]/90 rounded-b-full shadow-lg" />
          <svg
            viewBox="0 0 120 120"
            className={`w-28 h-28 sm:w-36 sm:h-36 -mt-2 transition-all duration-700 ${
              starLitPhase >= 1
                ? "drop-shadow-[0_0_38px_rgba(215,187,135,0.95)] scale-110"
                : "drop-shadow-[0_12px_28px_rgba(185,217,239,0.45)] group-hover:scale-105"
            }`}
          >
            <defs>
              <linearGradient id="ndSilverStar" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={starLitPhase >= 1 ? "#FFF7DF" : "#F8F7F2"} />
                <stop offset="50%" stopColor={starLitPhase >= 1 ? "#D7BB87" : "#BFCAD8"} />
                <stop offset="100%" stopColor={starLitPhase >= 1 ? "#B9D9EF" : "#6F839C"} />
              </linearGradient>
            </defs>
            <polygon
              points="60,8 74,42 110,44 82,67 91,103 60,83 29,103 38,67 10,44 46,42"
              fill="url(#ndSilverStar)"
              stroke="#F8F7F2"
              strokeWidth="1.8"
            />
          </svg>
        </button>

        {/* Opening Arabic Copy */}
        <div className="relative z-10 text-center px-6 mt-4 space-y-3 max-w-lg">
          <p className="text-[11px] font-semibold tracking-[0.26em] text-[#B9D9EF] uppercase">
            {isAr ? "نجم دارنا · NAJM DARNA" : "NAJM DARNA · NEWBORN RECEPTION"}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-bold text-[#F8F7F2] leading-snug"
            style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
          >
            {isAr ? "في سماء بيتنا" : "In the sky of our home"}
            <span className="block text-[#D7BB87] mt-1">
              {isAr ? "أضاء نجم جديد" : "A new star shines"}
            </span>
          </h1>
          <p className="text-sm text-[#F1E6D4]/85">
            {isAr ? "المس النجمة لتكتشف فرحتنا" : "Touch the star to discover our joy"}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-testid="nd-open-direct"
              onClick={handleTouchStar}
              className="rounded-full bg-gradient-to-l from-[#D7BB87] via-[#F1E6D4] to-[#B9D9EF] px-6 py-2.5 text-sm font-bold text-[#10243E] shadow-lg hover:opacity-95"
            >
              {isAr ? "افتح الدعوة" : "Open Invitation"}
            </button>
            <button
              type="button"
              data-testid="nd-skip-intro"
              onClick={() => setStage("invitation")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BFCAD8]/40 bg-[#10243E]/70 px-5 py-2.5 text-xs font-semibold text-[#F8F7F2] hover:border-[#D7BB87]"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي المقدمة" : "Skip Intro"}
            </button>
          </div>
        </div>

        <style>{`
          @keyframes ndPendulum {
            0%, 100% { transform: rotate(-4deg); }
            50% { transform: rotate(4deg); }
          }
        `}</style>
      </div>
    );
  }

  // ==========================================================
  // SCENE 02: CINEMATIC VIDEO
  // ==========================================================
  if (stage === "video") {
    return (
      <div
        dir={dir}
        data-testid="nd-video"
        className="relative w-full min-h-[78vh] rounded-[28px] overflow-hidden bg-[#060F1C] border border-[#BFCAD8]/25 shadow-2xl flex items-center justify-center"
      >
        {!videoError ? (
          <video
            ref={videoRef}
            src={resolvedMedia.video}
            poster={resolvedMedia.finaleHall}
            playsInline
            muted={videoMuted}
            preload="metadata"
            onEnded={() => setStage("invitation")}
            onError={() => setVideoError(true)}
            className="w-full h-[78vh] max-h-[820px] object-cover"
          />
        ) : (
          <img
            src={resolvedMedia.finaleHall}
            alt={titleAr}
            className="w-full h-[78vh] max-h-[820px] object-cover"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#060F1C]/85 via-transparent to-[#060F1C]/45 pointer-events-none" />

        <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) {
                  v.play().then(() => setVideoPlaying(true)).catch(() => {});
                } else {
                  v.pause();
                  setVideoPlaying(false);
                }
              }}
              aria-label={videoPlaying ? "Pause" : "Play"}
              className="p-2.5 rounded-full bg-[#10243E]/85 border border-[#BFCAD8]/35 text-[#F8F7F2]"
            >
              {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setVideoMuted((m) => !m)}
              aria-label={videoMuted ? "Unmute" : "Mute"}
              className="p-2.5 rounded-full bg-[#10243E]/85 border border-[#BFCAD8]/35 text-[#F8F7F2]"
            >
              {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleReplayVideoFromStart}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#10243E]/85 border border-[#BFCAD8]/35 px-3.5 py-2 text-xs font-semibold text-[#F1E6D4]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة من البداية" : "Replay"}
            </button>
          </div>

          <button
            type="button"
            data-testid="nd-video-skip"
            onClick={() => setStage("invitation")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D7BB87] px-5 py-2.5 text-xs font-bold text-[#10243E]"
          >
            <SkipForward className="w-4 h-4" />
            {isAr ? "المتابعة إلى الدعوة" : "Enter Invitation"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // FULL INVITATION EXPERIENCE
  // ==========================================================
  return (
    <div
      dir={dir}
      data-testid="nd-invitation"
      className="relative w-full space-y-8 sm:space-y-12 pb-12 text-[#F8F7F2]"
    >
      {/* Top Toolbar */}
      <div className="rounded-2xl border border-[#BFCAD8]/25 bg-[#0A192D]/95 backdrop-blur px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D7BB87]" />
          <span className="text-sm font-bold text-[#F8F7F2]">
            {isAr ? titleAr || "نجم دارنا" : titleEn || "Najm Darna"}
          </span>
          <span className="hidden sm:inline-flex text-[11px] px-2.5 py-0.5 rounded-full bg-[#B9D9EF]/15 text-[#B9D9EF]">
            {usageMode === "announcement_only"
              ? isAr ? "بشارة فقط" : "Announcement"
              : usageMode === "reception_only"
                ? isAr ? "استقبال فقط" : "Reception"
                : isAr ? "بشارة + استقبال" : "Full Suite"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReplayVideoFromStart}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#BFCAD8]/30 px-3 py-1.5 text-xs font-medium text-[#F1E6D4] hover:border-[#D7BB87]"
          >
            <Play className="w-3.5 h-3.5" />
            {isAr ? "الفيديو" : "Film"}
          </button>
          <button
            type="button"
            onClick={handleToggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#BFCAD8]/30 px-3 py-1.5 text-xs font-medium text-[#B9D9EF] hover:border-[#B9D9EF]"
          >
            <Globe className="w-3.5 h-3.5" />
            {isAr ? "English" : "العربية"}
          </button>
          <button
            type="button"
            data-testid="nd-editor-toggle"
            onClick={() => setEditorOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D7BB87] px-3.5 py-1.5 text-xs font-bold text-[#10243E] hover:opacity-95"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isAr ? "تخصيص الدعوة" : "Customize"}
          </button>
        </div>
      </div>

      {/* Live Inline Customization Drawer */}
      {editorOpen && (
        <div
          data-testid="nd-editor"
          className="rounded-[24px] border border-[#D7BB87]/40 bg-[#0A192D] p-5 sm:p-6 shadow-2xl space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold text-[#F8F7F2]">
              {isAr ? "لوحة تخصيص قالب نجم دارنا" : "Najm Darna Customizer"}
            </h4>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="p-1.5 rounded-full border border-[#BFCAD8]/30 text-[#BFCAD8] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-[#BFCAD8]/15 pb-3">
            {[
              { id: "data", ar: "البيانات والنصوص", en: "Data & Texts" },
              { id: "privacy", ar: "الصور والخصوصية", en: "Media & Privacy" },
              { id: "tools", ar: "التوقيت والموقع", en: "Date & Venue" },
              { id: "layout", ar: "الوضع والأقسام", en: "Mode & Order" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEditorTab(tab.id as typeof editorTab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  editorTab === tab.id
                    ? "bg-[#D7BB87] text-[#10243E]"
                    : "bg-[#10243E] text-[#BFCAD8] hover:text-white"
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            ))}
          </div>

          {editorTab === "data" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "اسم المولود" : "Baby Name"}</span>
                <input
                  type="text"
                  data-testid="nd-input-babyname"
                  value={babyName}
                  onChange={(e) => setBabyName(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "الجنس / التوأم" : "Gender / Twins"}</span>
                <select
                  value={genderMode}
                  onChange={(e) => setGenderMode(e.target.value as NdGenderMode)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                >
                  <option value="boy">{isAr ? "مولود (ذكر)" : "Baby Boy"}</option>
                  <option value="girl">{isAr ? "مولودة (أنثى)" : "Baby Girl"}</option>
                  <option value="twins">{isAr ? "توأم" : "Twins"}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "اسم الضيف على البطاقة" : "Guest Name"}</span>
                <input
                  type="text"
                  value={customGuestName}
                  onChange={(e) => setCustomGuestName(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "أسماء الوالدين" : "Parents"}</span>
                <input
                  type="text"
                  value={parentsNames}
                  onChange={(e) => setParentsNames(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "اسم العائلة" : "Family Name"}</span>
                <input
                  type="text"
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "رسالة العائلة" : "Family Quote"}</span>
                <input
                  type="text"
                  value={familyNote}
                  onChange={(e) => setFamilyNote(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2 lg:col-span-3">
                <span className="text-[#B9D9EF]">{isAr ? "نص الدعوة الرسمية" : "Official Invite Text"}</span>
                <input
                  type="text"
                  value={inviteText}
                  onChange={(e) => setInviteText(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "الوزن" : "Weight"}</span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={birthWeight}
                    onChange={(e) => setBirthWeight(e.target.value)}
                    className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                  />
                  <select
                    value={weightUnit}
                    onChange={(e) => setWeightUnit(e.target.value as "kg" | "lb")}
                    className="rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-2 text-[#F8F7F2]"
                  >
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                  </select>
                </div>
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "الطول" : "Length"}</span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={birthHeight}
                    onChange={(e) => setBirthHeight(e.target.value)}
                    className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                  />
                  <select
                    value={heightUnit}
                    onChange={(e) => setHeightUnit(e.target.value as "cm" | "in")}
                    className="rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-2 text-[#F8F7F2]"
                  >
                    <option value="cm">cm</option>
                    <option value="in">in</option>
                  </select>
                </div>
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "تعليمات الحضور" : "Attendance Note"}</span>
                <input
                  type="text"
                  value={instructionsText}
                  onChange={(e) => setInstructionsText(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
            </div>
          )}

          {editorTab === "privacy" && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#F8F7F2]">
                  <input
                    type="checkbox"
                    checked={hidePeoplePhotos}
                    onChange={(e) => setHidePeoplePhotos(e.target.checked)}
                  />
                  {isAr ? "إخفاء جميع صور الأشخاص (وضع الخصوصية الكامل)" : "Hide all people photos"}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#F8F7F2]">
                  <input
                    type="checkbox"
                    checked={allowDefaultFamilyPhoto}
                    onChange={(e) => setAllowDefaultFamilyPhoto(e.target.checked)}
                  />
                  {isAr ? "السماح بعرض صورة العائلة الافتراضية" : "Allow default family portrait"}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#F8F7F2]">
                  <input
                    type="checkbox"
                    checked={showBirthVitals}
                    onChange={(e) => setShowBirthVitals(e.target.checked)}
                  />
                  {isAr ? "إظهار معلومات الولادة الدقيقة للضيوف" : "Show exact birth details to guests"}
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[
                  { key: "babyHand" as const, ar: "صورة المولود", en: "Baby Photo" },
                  { key: "familyPortrait" as const, ar: "صورة العائلة", en: "Family Photo" },
                  { key: "hospitality" as const, ar: "صورة الضيافة", en: "Hospitality Photo" },
                  { key: "favors" as const, ar: "صورة التوزيعات", en: "Favors Photo" },
                ].map((slot) => (
                  <label
                    key={slot.key}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2.5 cursor-pointer text-[#F1E6D4] hover:border-[#D7BB87]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isAr ? slot.ar : slot.en}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(slot.key, e.target.files?.[0] || null)}
                    />
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#B9D9EF]/40 bg-[#B9D9EF]/10 px-4 py-2 cursor-pointer text-[#B9D9EF] hover:bg-[#B9D9EF]/20">
                  <Upload className="w-3.5 h-3.5" />
                  {isAr ? "رفع فيديو افتتاحي مخصص (معاينة محلية)" : "Upload Custom Video (Local Preview)"}
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => handleVideoUpload(e.target.files?.[0] || null)}
                  />
                </label>
                <span className="text-[11px] text-[#BFCAD8]/70">
                  {isAr
                    ? "ملاحظة: رفع الفيديو والملفات الكبيرة يعمل كمعاينة محلية حالياً؛ خادم /api/v1/uploads يدعم الصور حتى 3 MB."
                    : "Note: video uploads preview locally; /api/v1/uploads currently accepts images up to 3 MB."}
                </span>
              </div>
            </div>
          )}

          {editorTab === "tools" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "تاريخ ووقت الاستقبال" : "Reception Date/Time"}</span>
                <input
                  type="datetime-local"
                  value={customDateIso.slice(0, 16)}
                  onChange={(e) => setCustomDateIso(`${e.target.value}:00+03:00`)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "المنطقة الزمنية" : "Timezone"}</span>
                <input
                  type="text"
                  value={customTz}
                  onChange={(e) => setCustomTz(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "القاعة / الفيلا" : "Venue"}</span>
                <input
                  type="text"
                  value={customVenue}
                  onChange={(e) => setCustomVenue(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "المدينة" : "City"}</span>
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[#B9D9EF]">{isAr ? "رابط خرائط Google" : "Google Maps URL"}</span>
                <input
                  type="url"
                  value={customMapUrl}
                  onChange={(e) => setCustomMapUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[#B9D9EF]">{isAr ? "العنوان التفصيلي" : "Address"}</span>
                <input
                  type="text"
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#B9D9EF]">{isAr ? "ملاحظات" : "Notes"}</span>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#10243E] px-3 py-2 text-[#F8F7F2]"
                />
              </label>
            </div>
          )}

          {editorTab === "layout" && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "full" as NdUsageMode, ar: "بشارة مع استقبال", en: "Full Suite" },
                  { id: "announcement_only" as NdUsageMode, ar: "بشارة مولود فقط", en: "Announcement Only" },
                  { id: "reception_only" as NdUsageMode, ar: "دعوة استقبال فقط", en: "Reception Only" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`nd-mode-${m.id}`}
                    onClick={() => setUsageMode(m.id)}
                    className={`px-3.5 py-2 rounded-full border font-semibold transition ${
                      usageMode === m.id
                        ? "border-[#D7BB87] bg-[#D7BB87] text-[#10243E]"
                        : "border-[#BFCAD8]/30 bg-[#10243E] text-[#F1E6D4]"
                    }`}
                  >
                    {isAr ? m.ar : m.en}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sectionOrder.map((sec, idx) => {
                  const labels: Record<NdSectionKey, [string, string]> = {
                    announcement: ["لحظة البشارة", "Announcement"],
                    family: ["عائلتنا اكتملت", "Our Family"],
                    infographic: ["الإنفوغرافيك التفاعلي", "Baby Infographic"],
                    galaxy: ["مجرة العائلة", "Wish Galaxy"],
                    skymap: ["خريطة سماء الميلاد", "Birth Sky Map"],
                    starcard: ["مصمم نجمة المولود", "Star Card Designer"],
                    hospitality: ["الضيافة والتوزيعات", "Hospitality & Favors"],
                    officialCard: ["بطاقة الدعوة الرسمية", "Official Card"],
                    countdown: ["عداد ليلة الاستقبال", "Countdown"],
                    rsvp: ["الموقع وRSVP", "Map & RSVP"],
                  };
                  const isHidden = Boolean(hiddenSections[sec]);
                  return (
                    <div
                      key={sec}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#BFCAD8]/20 bg-[#10243E] px-3 py-2"
                    >
                      <span className={isHidden ? "text-[#BFCAD8]/40 line-through" : "text-[#F8F7F2]"}>
                        {isAr ? labels[sec][0] : labels[sec][1]}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(sec, -1)}
                          disabled={idx === 0}
                          className="p-1 text-[#B9D9EF] disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(sec, 1)}
                          disabled={idx === sectionOrder.length - 1}
                          className="p-1 text-[#B9D9EF] disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setHiddenSections((prev) => ({ ...prev, [sec]: !prev[sec] }))
                          }
                          className="p-1 text-[#D7BB87]"
                          aria-label="Toggle visibility"
                        >
                          {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#BFCAD8]/65">
                {isAr
                  ? `نطاق الحفظ: ${storageScope} · بيانات كل عميل معزولة ومربوطة بملف الدعوة الفعلي.`
                  : `Storage scope: ${storageScope} · isolated per client invitation.`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Render Ordered Sections */}
      <div className="space-y-8 sm:space-y-12">
        {sectionOrder.map((key) => renderSection(key))}
      </div>

      {/* SCENE 15: FINALE — NIGHT VILLA HALL WITH TWINKLING CEILING STARS */}
      <section
        data-testid="nd-finale"
        className="relative rounded-[28px] border border-[#D7BB87]/35 overflow-hidden bg-[#060F1C] shadow-2xl min-h-[460px] flex items-end"
      >
        <img
          src={resolvedMedia.finaleHall}
          alt={isAr ? "قاعة الاستقبال ليلاً تحت النجوم" : "Evening Riyadh villa hall under starry ceiling"}
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060F1C] via-[#0A192D]/55 to-[#060F1C]/40" />

        {ceilingStars.map((st, idx) => (
          <span
            key={`f-${idx}`}
            className="absolute rounded-full bg-[#F8F7F2] pointer-events-none"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${st.size}px`,
              height: `${st.size}px`,
              opacity: 0.78,
              boxShadow: "0 0 12px rgba(215,187,135,0.85)",
              animation: reducedMotion ? "none" : `ndTwinkle ${2.8 + (idx % 4) * 0.7}s ease-in-out ${st.delay}ms infinite`,
            }}
          />
        ))}

        <div className="relative z-10 w-full p-8 sm:p-12 text-center space-y-4">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#B9D9EF] uppercase">
            {isAr ? "المشهد الختامي" : "FINALE"}
          </p>
          <h3
            className="text-3xl sm:text-5xl font-bold text-[#F8F7F2] whitespace-pre-line leading-snug"
            style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
          >
            {isAr
              ? customClosing
              : closingMessageEn || "You lit up our home, little one\nAnd our joy is complete with you"}
          </h3>
          <p className="text-xl sm:text-2xl font-bold text-[#D7BB87]">{babyName}</p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setStage("opening");
                setStarLitPhase(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BFCAD8]/40 bg-[#10243E]/80 px-5 py-2.5 text-xs font-semibold text-[#F8F7F2] hover:border-[#D7BB87]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة المشاهدة" : "Replay Experience"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D7BB87] px-5 py-2.5 text-xs font-bold text-[#10243E] hover:opacity-95"
            >
              {sharedOk ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {sharedOk
                ? isAr ? "تم نسخ الرابط" : "Link Copied"
                : isAr ? "مشاركة الدعوة" : "Share Invitation"}
            </button>
          </div>
          <p className="text-[11px] text-[#BFCAD8]/65 inline-flex items-center gap-1.5">
            <Calendar className="w-3 h-3" />
            {displayDateLabel} · {customCity}
          </p>
        </div>

        <style>{`
          @keyframes ndTwinkle {
            0%, 100% { opacity: 0.35; transform: scale(0.9); }
            50% { opacity: 1; transform: scale(1.25); }
          }
        `}</style>
      </section>
    </div>
  );
}
