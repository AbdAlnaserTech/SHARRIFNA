"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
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
  FileText,
  Lock,
  X,
  Eye,
  EyeOff,
  Save,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  FAVOR_PRODUCTS,
  renderFavorArtworkCanvas,
  buildSinglePagePdfFromCanvas,
  type FavorTemplateId,
  type FavorDesignConfig,
} from "./balloonFavorsDesigner";

export type BaUsageMode = "full" | "announcement_only" | "reception_only";
export type BaGenderMode = "boy" | "girl" | "twins";
export type BaSectionKey =
  | "journey"
  | "family"
  | "infographic"
  | "countdown"
  | "hospitality"
  | "favors"
  | "rsvp"
  | "location";

export interface BaProgramItem {
  id: string;
  time: string;
  titleAr: string;
  titleEn: string;
}

export interface BaRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface BalloonAdventureShowcaseProps {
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
  onRsvpConfirm?: (payload?: BaRsvpPayload) => void | Promise<void>;
}

const DEFAULT_MEDIA = {
  foyerBalloon: "/images/templates/newborn-balloon-adventure/01-foyer-balloon.webp",
  teddyBasket: "/images/templates/newborn-balloon-adventure/02-teddy-basket.webp",
  babyBassinet: "/images/templates/newborn-balloon-adventure/03-baby-bassinet.webp",
  familyBalloon: "/images/templates/newborn-balloon-adventure/04-family-balloon.webp",
  hangingBalloons: "/images/templates/newborn-balloon-adventure/05-hanging-balloons.webp",
  hospitality: "/images/templates/newborn-balloon-adventure/06-hospitality.webp",
  favorsFlatlay: "/images/templates/newborn-balloon-adventure/07-favors-flatlay.webp",
  video: "/videos/themes/reel_balloon_adventure.mp4",
};

const DEFAULT_SECTION_ORDER: BaSectionKey[] = [
  "journey",
  "family",
  "infographic",
  "countdown",
  "hospitality",
  "favors",
  "rsvp",
  "location",
];

const INITIAL_PROGRAM: BaProgramItem[] = [
  { id: "b1", time: "06:30 م", titleAr: "استقبال الضيوف والقهوة السعودية والتمور", titleEn: "Guest Welcome & Saudi Coffee" },
  { id: "b2", time: "07:15 م", titleAr: "كشف الاسم وبشارة المنطاد", titleEn: "Name Reveal & Welcome Toast" },
  { id: "b3", time: "08:00 م", titleAr: "ركن الضيافة والحلويات والكوكيز", titleEn: "Hospitality & Decorated Cookies" },
  { id: "b4", time: "09:15 م", titleAr: "تقديم التوزيعات التذكارية", titleEn: "Keepsake Favors Presentation" },
];

const FAVOR_BG_SWATCHES = [
  { id: "cream", hex: "#FAF4E9", ar: "كريمي", en: "Cream" },
  { id: "linen", hex: "#E9DECC", ar: "كتان", en: "Linen" },
  { id: "sage", hex: "#E3E8DF", ar: "ساج فاتح", en: "Soft Sage" },
  { id: "walnut", hex: "#593D2D", ar: "جوز داكن", en: "Dark Walnut" },
];

const FAVOR_INK_SWATCHES = [
  { id: "walnut", hex: "#593D2D", ar: "جوز", en: "Walnut" },
  { id: "caramel", hex: "#8B5E3C", ar: "كراميل", en: "Caramel" },
  { id: "sage", hex: "#5B6A52", ar: "ساج", en: "Sage" },
  { id: "cream", hex: "#FAF4E9", ar: "كريمي", en: "Cream" },
];

function computeRemaining(targetIso: string, tz: string) {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = Number.isFinite(target) ? Math.max(0, target - now) : 0;
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);
  let formatted = targetIso;
  try {
    formatted = new Intl.DateTimeFormat("ar-SA", {
      timeZone: tz || "Asia/Riyadh",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(targetIso));
  } catch {
    formatted = targetIso;
  }
  return { days, hours, minutes, seconds, ended: diff <= 0, formatted };
}

export function BalloonAdventureShowcase({
  titleAr,
  titleEn,
  hostsAr,
  venueAr,
  cityAr,
  addressAr,
  mapUrl,
  eventDate,
  timezone = "Asia/Riyadh",
  guestNameProp,
  closingMessageAr,
  closingMessageEn,
  notesAr,
  customPhotoUrl,
  heroVideoUrl,
  isPreview = true,
  storageScope = "preview",
  onToggleLocale,
  onRsvpConfirm,
}: BalloonAdventureShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", listener);
    return () => mq.removeEventListener?.("change", listener);
  }, []);

  // Stage progression
  const [stage, setStage] = useState<"opening" | "video" | "invitation">("opening");
  const [ropePullPx, setRopePullPx] = useState(0);
  const [openingTriggered, setOpeningTriggered] = useState(false);
  const ropeDragRef = useRef<{ active: boolean; startY: number }>({ active: false, startY: 0 });

  // Video
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Customization editor
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"data" | "privacy" | "venue" | "layout">("data");

  const [usageMode, setUsageMode] = useState<BaUsageMode>("full");
  const [genderMode, setGenderMode] = useState<BaGenderMode>("boy");
  const [babyName, setBabyName] = useState("راكان");
  const [familyName, setFamilyName] = useState("عائلة آل راشد");
  const [parentsNames, setParentsNames] = useState(hostsAr || "فهد ومها");
  const [welcomeMessage, setWelcomeMessage] = useState("الحمد لله على أجمل عطاياه\nوصل إلى دارنا صغيرنا وجاء معه الفرح");
  const [parentsNote, setParentsNote] = useState("بين الكتان والغيوم وصلت أجمل هدية في حياتنا.");
  const [customVenue, setCustomVenue] = useState(venueAr || "فيلا الاستقبال · حي الملقا");
  const [customCity, setCustomCity] = useState(cityAr || "الرياض");
  const [customAddress, setCustomAddress] = useState(addressAr || "حي الملقا، الرياض، المملكة العربية السعودية");
  const [customDirections, setCustomDirections] = useState(notesAr || "الدخول من البوابة الرئيسية، مواقف متوفرة.");
  const [visitHours, setVisitHours] = useState("6:30 م – 10:00 م");
  const [customMapUrl, setCustomMapUrl] = useState(
    mapUrl || `https://maps.google.com/?q=${encodeURIComponent(venueAr || "Riyadh Saudi Arabia")}`
  );
  const [customDateIso, setCustomDateIso] = useState(eventDate || "2027-09-12T18:30:00+03:00");
  const [customTz, setCustomTz] = useState(timezone || "Asia/Riyadh");
  const [customClosing, setCustomClosing] = useState(closingMessageAr || "وصلت أجمل هدية\nواكتملت فرحتنا بوجودكم");
  const [program, setProgram] = useState<BaProgramItem[]>(INITIAL_PROGRAM);

  // Birth vitals & Privacy
  const [hidePeoplePhotos, setHidePeoplePhotos] = useState(false);
  const [allowDefaultFamilyPhoto, setAllowDefaultFamilyPhoto] = useState(isPreview);
  const [showBirthVitals, setShowBirthVitals] = useState(isPreview);
  const [birthDateIso, setBirthDateIso] = useState("2027-09-01");
  const [birthTimeHm, setBirthTimeHm] = useState("08:15");
  const [birthWeight, setBirthWeight] = useState("3.2 كجم");
  const [birthHeight, setBirthHeight] = useState("50 سم");
  const [birthCity, setBirthCity] = useState("الرياض");
  const [flippedTags, setFlippedTags] = useState<Record<string, boolean>>({});

  // Media overrides
  const [customImages, setCustomImages] = useState<Partial<Record<keyof typeof DEFAULT_MEDIA, string>>>(() =>
    customPhotoUrl ? { babyBassinet: customPhotoUrl } : {}
  );
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(heroVideoUrl || null);
  const blobUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Section layout
  const [sectionOrder, setSectionOrder] = useState<BaSectionKey[]>(DEFAULT_SECTION_ORDER);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // 5-Station vertical journey state
  const [activeStation, setActiveStation] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [curtainOpened, setCurtainOpened] = useState(true);
  const [wickerWindowOpen, setWickerWindowOpen] = useState(true);

  // Countdown tick
  const [countdown, setCountdown] = useState(() => computeRemaining(customDateIso, customTz));
  useEffect(() => {
    const id = window.setInterval(() => setCountdown(computeRemaining(customDateIso, customTz)), 1000);
    return () => window.clearInterval(id);
  }, [customDateIso, customTz]);

  // Personal Favors Designer state
  const favorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [favorProductId, setFavorProductId] = useState<FavorTemplateId>("chocolate-box");
  const [favorThankYou, setFavorThankYou] = useState("شكراً لمشاركتنا فرحتنا");
  const [favorFont, setFavorFont] = useState<"serif" | "sans">("serif");
  const [favorBg, setFavorBg] = useState("#FAF4E9");
  const [favorInk, setFavorInk] = useState("#593D2D");
  const [favorAccent, setFavorAccent] = useState("#A6B29A");
  const [favorShowBalloon, setFavorShowBalloon] = useState(true);
  const [favorShowTeddy, setFavorShowTeddy] = useState(false);
  const [favorShowOrnament, setFavorShowOrnament] = useState(true);
  const [favorShowCropMarks, setFavorShowCropMarks] = useState(true);
  const [favorScalePct, setFavorScalePct] = useState(100);
  const [favorSavedNote, setFavorSavedNote] = useState<string | null>(null);

  const favorConfig: FavorDesignConfig = useMemo(
    () => ({
      productId: favorProductId,
      babyName,
      thankYouText: favorThankYou,
      fontStyle: favorFont,
      bgColor: favorBg,
      inkColor: favorInk,
      accentColor: favorAccent,
      showBalloon: favorShowBalloon,
      showTeddy: favorShowTeddy,
      showOrnament: favorShowOrnament,
      showCropMarks: favorShowCropMarks,
      scalePct: favorScalePct,
      isAr,
    }),
    [
      favorProductId,
      babyName,
      favorThankYou,
      favorFont,
      favorBg,
      favorInk,
      favorAccent,
      favorShowBalloon,
      favorShowTeddy,
      favorShowOrnament,
      favorShowCropMarks,
      favorScalePct,
      isAr,
    ]
  );

  const activeFavorProduct = useMemo(
    () => FAVOR_PRODUCTS.find((p) => p.id === favorProductId) ?? FAVOR_PRODUCTS[0]!,
    [favorProductId]
  );

  // Restore saved favor design per client storageScope
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`invailix_ba_favor_${storageScope}`);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<FavorDesignConfig>;
      if (parsed.productId) setFavorProductId(parsed.productId);
      if (typeof parsed.thankYouText === "string") setFavorThankYou(parsed.thankYouText);
      if (parsed.fontStyle === "serif" || parsed.fontStyle === "sans") setFavorFont(parsed.fontStyle);
      if (typeof parsed.bgColor === "string") setFavorBg(parsed.bgColor);
      if (typeof parsed.inkColor === "string") setFavorInk(parsed.inkColor);
      if (typeof parsed.accentColor === "string") setFavorAccent(parsed.accentColor);
      if (typeof parsed.showBalloon === "boolean") setFavorShowBalloon(parsed.showBalloon);
      if (typeof parsed.showTeddy === "boolean") setFavorShowTeddy(parsed.showTeddy);
      if (typeof parsed.showOrnament === "boolean") setFavorShowOrnament(parsed.showOrnament);
      if (typeof parsed.showCropMarks === "boolean") setFavorShowCropMarks(parsed.showCropMarks);
      if (typeof parsed.scalePct === "number") setFavorScalePct(parsed.scalePct);
    } catch {
      // ignore storage errors
    }
  }, [storageScope]);

  // Paint live favor preview canvas
  useEffect(() => {
    if (stage !== "invitation" || !favorCanvasRef.current) return;
    renderFavorArtworkCanvas(favorCanvasRef.current, favorConfig, 5);
  }, [stage, favorConfig]);

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpLanded, setRsvpLanded] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [sharedOk, setSharedOk] = useState(false);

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

  const resolvedMedia = useMemo(
    () => ({
      foyerBalloon: customImages.foyerBalloon || DEFAULT_MEDIA.foyerBalloon,
      teddyBasket: customImages.teddyBasket || DEFAULT_MEDIA.teddyBasket,
      babyBassinet: customImages.babyBassinet || DEFAULT_MEDIA.babyBassinet,
      familyBalloon: customImages.familyBalloon || DEFAULT_MEDIA.familyBalloon,
      hangingBalloons: customImages.hangingBalloons || DEFAULT_MEDIA.hangingBalloons,
      hospitality: customImages.hospitality || DEFAULT_MEDIA.hospitality,
      favorsFlatlay: customImages.favorsFlatlay || DEFAULT_MEDIA.favorsFlatlay,
      video: customVideoUrl || DEFAULT_MEDIA.video,
    }),
    [customImages, customVideoUrl]
  );

  // Trigger opening sequence -> lift basket -> part clouds -> play video
  const triggerOpening = () => {
    if (openingTriggered) return;
    if (reducedMotion) {
      setStage("invitation");
      return;
    }
    setOpeningTriggered(true);
    setRopePullPx(64);
    window.setTimeout(() => {
      setStage("video");
      setOpeningTriggered(false);
      setRopePullPx(0);
    }, 1050);
  };

  const handleRopePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    ropeDragRef.current = { active: true, startY: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const handleRopePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!ropeDragRef.current.active || openingTriggered) return;
    const dy = Math.max(0, Math.min(82, e.clientY - ropeDragRef.current.startY));
    setRopePullPx(dy);
    if (dy >= 48) {
      ropeDragRef.current.active = false;
      triggerOpening();
    }
  };
  const handleRopePointerUp = () => {
    if (!ropeDragRef.current.active) return;
    ropeDragRef.current.active = false;
    if (ropePullPx >= 36) triggerOpening();
    else setRopePullPx(0);
  };

  // Start video at 1.8s after opening handoff so the wicker basket intro isn't repeated
  useEffect(() => {
    if (stage !== "video") return;
    const v = videoRef.current;
    if (!v) return;
    const start = () => {
      if (v.currentTime < 1.2) {
        try {
          v.currentTime = 1.8;
        } catch {
          // ignore
        }
      }
      v.play()
        .then(() => setVideoPlaying(true))
        .catch(() => setVideoPlaying(false));
    };
    if (v.readyState >= 1) start();
    else v.addEventListener("loadedmetadata", start, { once: true });
  }, [stage]);

  const replayVideoFromStart = () => {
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

  // Export PNG (high-res 10 px/mm)
  const handleExportFavorPng = () => {
    const out = document.createElement("canvas");
    renderFavorArtworkCanvas(out, favorConfig, 10);
    const link = document.createElement("a");
    link.download = `balloon-adventure-${favorProductId}.png`;
    link.href = out.toDataURL("image/png");
    link.click();
  };

  // Export PDF (exact physical mm MediaBox!)
  const handleExportFavorPdf = () => {
    const out = document.createElement("canvas");
    const { totalWidthMm, totalHeightMm } = renderFavorArtworkCanvas(out, favorConfig, 10);
    const pdfBlob = buildSinglePagePdfFromCanvas(out, totalWidthMm, totalHeightMm);
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `balloon-adventure-${favorProductId}.pdf`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleSaveFavorDesign = () => {
    try {
      window.localStorage.setItem(
        `invailix_ba_favor_${storageScope}`,
        JSON.stringify(favorConfig)
      );
      setFavorSavedNote(
        isAr
          ? `تم حفظ تصميم "${activeFavorProduct.titleAr}" محلياً ضمن مساحة العميل.`
          : `Saved "${activeFavorProduct.titleEn}" locally in this client workspace.`
      );
      window.setTimeout(() => setFavorSavedNote(null), 3000);
    } catch {
      setFavorSavedNote(isAr ? "تعذّر الحفظ المحلي." : "Local save failed.");
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    if (!rsvpName.trim()) {
      setRsvpError(isAr ? "يرجى إدخال الاسم الكريم." : "Please enter your name.");
      return;
    }
    if (rsvpSubmitting) return;
    setRsvpSubmitting(true);
    try {
      const payload: BaRsvpPayload = {
        status: rsvpStatus,
        companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
        guestName: rsvpName.trim(),
        wish: rsvpWish.trim() || undefined,
      };
      if (onRsvpConfirm) {
        await onRsvpConfirm(payload);
        setRsvpLanded(true);
        setRsvpMsg(isAr ? "وصل تأكيدكم بكل حب" : "Your RSVP landed with love.");
      } else {
        setRsvpLanded(true);
        setRsvpMsg(
          isAr
            ? `وصل تأكيدكم بكل حب (معاينة محلية: ${rsvpName.trim()} — لا يتم الحفظ في الخادم دون رابط ضيف وقاعدة بيانات PostgreSQL).`
            : `Local preview RSVP recorded for ${rsvpName.trim()} — server save requires a live guest token + PostgreSQL.`
        );
      }
    } catch {
      setRsvpError(
        isAr ? "تعذّر الاتصال بالخادم، يرجى المحاولة لاحقاً." : "Connection failed, please retry."
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(customAddress);
    } catch {
      // ignore
    }
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = isAr ? `رحلة المنطاد — ${babyName} · ${customVenue}` : `Balloon Adventure — ${babyName}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: titleAr, text, url });
        setSharedOk(true);
        return;
      } catch {
        // fallback copy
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

  const moveSection = (key: BaSectionKey, delta: -1 | 1) => {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(key);
      const target = idx + delta;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const cur = copy[idx];
      const nxt = copy[target];
      if (!cur || !nxt) return prev;
      copy[idx] = nxt;
      copy[target] = cur;
      return copy;
    });
  };

  const isSectionVisible = (key: BaSectionKey): boolean => {
    if (hiddenSections[key]) return false;
    if (usageMode === "announcement_only") {
      if (key === "countdown" || key === "rsvp" || key === "hospitality" || key === "favors") {
        return false;
      }
    }
    if (usageMode === "reception_only") {
      if (key === "infographic" || key === "family") return false;
    }
    return true;
  };

  // Strict privacy: in no-people mode, BOTH babyBassinet (03) AND familyBalloon (04) are excluded!
  const showBabyPhoto = !hidePeoplePhotos;
  const showFamilyPhoto =
    !hidePeoplePhotos &&
    (Boolean(customImages.familyBalloon) || allowDefaultFamilyPhoto);

  const genderLine =
    genderMode === "girl"
      ? isAr ? "وصلت إلى دارنا صغيرتنا" : "Our baby girl has arrived"
      : genderMode === "twins"
        ? isAr ? "وصل إلى دارنا توأمنا" : "Our twins have arrived"
        : isAr ? "وصل إلى دارنا صغيرنا" : "Our baby boy has arrived";

  const arrivalTags = [
    { id: "date", labelAr: "تاريخ الولادة", labelEn: "Birth Date", val: birthDateIso },
    { id: "time", labelAr: "ساعة الولادة", labelEn: "Birth Time", val: birthTimeHm },
    { id: "weight", labelAr: "الوزن", labelEn: "Weight", val: birthWeight },
    { id: "height", labelAr: "الطول", labelEn: "Length", val: birthHeight },
    { id: "city", labelAr: "المدينة", labelEn: "City", val: birthCity },
    { id: "note", labelAr: "عبارة الوالدين", labelEn: "Parents' Note", val: parentsNote },
  ];

  // ==========================================================
  // SCENE 01: INTERACTIVE PULL-THE-ROPE OPENING
  // ==========================================================
  if (stage === "opening") {
    return (
      <div
        dir={dir}
        data-testid="ba-opening"
        className="relative w-full min-h-[82vh] sm:min-h-[88vh] rounded-[28px] overflow-hidden bg-[#E9DECC] text-[#593D2D] flex flex-col items-center justify-center shadow-2xl border border-[#A8754F]/25"
      >
        <img
          src={resolvedMedia.foyerBalloon}
          alt={isAr ? "منطاد استقبال المولود والدبدوب في سلة الخوص" : "Sage striped hot air balloon and teddy bear basket"}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
            openingTriggered ? "scale-[1.04] brightness-110 opacity-75" : "opacity-55"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF4E9]/70 via-[#E9DECC]/55 to-[#593D2D]/45" />

        {/* Parting Cotton Clouds */}
        <div
          aria-hidden="true"
          className="absolute top-12 start-4 w-44 h-16 rounded-full bg-[#FAF4E9]/90 blur-[2px] shadow-md transition-transform duration-1000"
          style={{ transform: openingTriggered ? "translateX(-110%)" : "translateX(0)" }}
        />
        <div
          aria-hidden="true"
          className="absolute top-20 end-4 w-52 h-16 rounded-full bg-[#FAF4E9]/85 blur-[2px] shadow-md transition-transform duration-1000"
          style={{ transform: openingTriggered ? "translateX(110%)" : "translateX(0)" }}
        />

        {/* Interactive Suspended Balloon Basket + Pull Rope SVG */}
        <div
          className="relative z-10 flex flex-col items-center transition-transform duration-700"
          style={{ transform: `translateY(${openingTriggered ? -36 : -ropePullPx * 0.25}px)` }}
        >
          <svg viewBox="0 0 180 170" className="w-40 h-38 sm:w-48 sm:h-44 drop-shadow-xl">
            <ellipse cx="90" cy="64" rx="54" ry="60" fill="#FAF4E9" stroke="#593D2D" strokeWidth="2" />
            <ellipse cx="90" cy="64" rx="28" ry="59" fill="#A6B29A" opacity="0.72" />
            <ellipse cx="90" cy="64" rx="10" ry="58" fill="#FAF4E9" opacity="0.85" />
            <path d="M38 72 Q90 92 142 72" fill="none" stroke="#A8754F" strokeWidth="2" />
            <line x1="68" y1="118" x2="72" y2="136" stroke="#593D2D" strokeWidth="2" />
            <line x1="112" y1="118" x2="108" y2="136" stroke="#593D2D" strokeWidth="2" />
            <rect x="66" y="136" width="48" height="28" rx="6" fill="#A8754F" stroke="#593D2D" strokeWidth="2" />
            <line x1="66" y1="146" x2="114" y2="146" stroke="#D8C2A5" strokeWidth="1.4" />
            <line x1="66" y1="154" x2="114" y2="154" stroke="#D8C2A5" strokeWidth="1.4" />
          </svg>

          {/* Draggable natural rope */}
          <button
            type="button"
            data-testid="ba-pull-rope"
            onPointerDown={handleRopePointerDown}
            onPointerMove={handleRopePointerMove}
            onPointerUp={handleRopePointerUp}
            onClick={triggerOpening}
            aria-label={isAr ? "اسحب الحبل لاكتشاف المفاجأة" : "Pull the rope to discover the surprise"}
            className="flex flex-col items-center cursor-grab active:cursor-grabbing touch-none focus:outline-none -mt-2"
          >
            <span
              className="w-1.5 rounded-full bg-gradient-to-b from-[#A8754F] to-[#593D2D] transition-all duration-150"
              style={{ height: `${52 + ropePullPx}px` }}
            />
            <span className="w-9 h-9 rounded-full border-2 border-[#593D2D] bg-[#D7AD72] shadow-md flex items-center justify-center text-[#593D2D]">
              <ArrowDown className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Copy & Controls */}
        <div className="relative z-10 text-center px-6 mt-5 space-y-2.5 max-w-lg rounded-3xl bg-[#FAF4E9]/82 backdrop-blur-sm border border-[#A8754F]/25 py-5 shadow-lg">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
            {isAr ? "رحلة المنطاد · BALLOON ADVENTURE" : "BALLOON ADVENTURE · NEWBORN"}
          </p>
          <h1
            className="text-2xl sm:text-4xl font-bold text-[#593D2D] leading-snug"
            style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
          >
            {isAr ? "هناك هدية جميلة وصلت إلى دارنا" : "A precious gift has arrived at our home"}
          </h1>
          <p className="text-sm text-[#6E513F]">
            {isAr ? "اسحب الحبل لاكتشاف المفاجأة" : "Pull the rope to reveal the surprise"}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              data-testid="ba-open-direct"
              onClick={triggerOpening}
              className="rounded-full bg-[#593D2D] px-6 py-2.5 text-sm font-bold text-[#FAF4E9] hover:bg-[#6E4D39] shadow"
            >
              {isAr ? "اكتشف المفاجأة" : "Discover Surprise"}
            </button>
            <button
              type="button"
              data-testid="ba-skip-intro"
              onClick={() => setStage("invitation")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#593D2D]/35 bg-[#FAF4E9] px-4 py-2.5 text-xs font-semibold text-[#593D2D]"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي المقدمة" : "Skip Intro"}
            </button>
          </div>
        </div>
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
        data-testid="ba-video"
        className="relative w-full min-h-[78vh] rounded-[28px] overflow-hidden bg-[#2E2018] border border-[#A8754F]/30 shadow-2xl flex items-center justify-center"
      >
        {!videoError ? (
          <video
            ref={videoRef}
            src={resolvedMedia.video}
            poster={resolvedMedia.hangingBalloons}
            playsInline
            muted={videoMuted}
            preload="metadata"
            onEnded={() => setStage("invitation")}
            onError={() => setVideoError(true)}
            className="w-full h-[78vh] max-h-[820px] object-cover"
          />
        ) : (
          <img
            src={resolvedMedia.hangingBalloons}
            alt={titleAr}
            className="w-full h-[78vh] max-h-[820px] object-cover"
          />
        )}

        <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) v.play().then(() => setVideoPlaying(true)).catch(() => {});
                else { v.pause(); setVideoPlaying(false); }
              }}
              aria-label={videoPlaying ? "Pause" : "Play"}
              className="p-2.5 rounded-full bg-[#FAF4E9]/90 text-[#593D2D]"
            >
              {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setVideoMuted((m) => !m)}
              aria-label={videoMuted ? "Unmute" : "Mute"}
              className="p-2.5 rounded-full bg-[#FAF4E9]/90 text-[#593D2D]"
            >
              {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={replayVideoFromStart}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF4E9]/90 px-3.5 py-2 text-xs font-semibold text-[#593D2D]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة" : "Replay"}
            </button>
          </div>
          <button
            type="button"
            data-testid="ba-video-skip"
            onClick={() => setStage("invitation")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D7AD72] px-5 py-2.5 text-xs font-bold text-[#593D2D]"
          >
            <SkipForward className="w-4 h-4" />
            {isAr ? "الدخول إلى الدعوة" : "Enter Invitation"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // FULL INVITATION JOURNEY
  // ==========================================================
  const renderSection = (key: BaSectionKey) => {
    if (!isSectionVisible(key)) return null;

    switch (key) {
      case "journey":
        return (
          <section
            key="journey"
            data-testid="ba-journey"
            className="rounded-[28px] border border-[#A8754F]/25 bg-[#FAF4E9] text-[#593D2D] p-6 sm:p-10 shadow-xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
                  {isAr ? "الميزة الحصرية · THE BALLOON DISCOVERY JOURNEY" : "THE BALLOON DISCOVERY JOURNEY"}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#593D2D]">
                  {isAr ? "رحلة المفاجآت عبر خمس محطات" : "Five-Station Discovery Journey"}
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 0, ar: "1. الاسم", en: "1. Name" },
                  { id: 1, ar: "2. الصورة", en: "2. Photo" },
                  { id: 2, ar: "3. الوصول", en: "3. Arrival" },
                  { id: 3, ar: "4. الموعد", en: "4. Date" },
                  { id: 4, ar: "5. الوجهة", en: "5. Venue" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    data-testid={`ba-station-btn-${st.id}`}
                    onClick={() => setActiveStation(st.id as 0 | 1 | 2 | 3 | 4)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      activeStation === st.id
                        ? "bg-[#593D2D] text-[#FAF4E9] border-[#593D2D]"
                        : "bg-[#E9DECC] text-[#593D2D] border-[#A8754F]/25 hover:border-[#A8754F]"
                    }`}
                  >
                    {isAr ? st.ar : st.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Vertical companion rail + station display */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="hidden md:flex md:col-span-2 flex-col items-center relative h-[280px] justify-between py-2">
                <div className="w-px h-full bg-dashed border-s-2 border-dashed border-[#A6B29A]" />
                <div
                  className="absolute transition-all duration-700"
                  style={{ top: `${activeStation * 21}%` }}
                >
                  <svg viewBox="0 0 64 76" className="w-12 h-14 drop-shadow-md">
                    <ellipse cx="32" cy="26" rx="22" ry="24" fill="#A6B29A" stroke="#593D2D" strokeWidth="1.8" />
                    <ellipse cx="32" cy="26" rx="9" ry="23" fill="#FAF4E9" />
                    <line x1="23" y1="48" x2="25" y2="57" stroke="#593D2D" strokeWidth="1.5" />
                    <line x1="41" y1="48" x2="39" y2="57" stroke="#593D2D" strokeWidth="1.5" />
                    <rect x="22" y="57" width="20" height="12" rx="3" fill="#A8754F" stroke="#593D2D" strokeWidth="1.4" />
                  </svg>
                </div>
              </div>

              <div className="md:col-span-10 rounded-3xl border border-[#A8754F]/25 bg-[#E9DECC]/55 p-6 sm:p-8 min-h-[260px] flex items-center justify-center">
                {activeStation === 0 && (
                  <div className="text-center space-y-4 w-full max-w-md relative overflow-hidden py-4">
                    <button
                      type="button"
                      onClick={() => setCurtainOpened((c) => !c)}
                      className="text-xs font-semibold text-[#A8754F] underline"
                    >
                      {curtainOpened
                        ? isAr ? "إغلاق الستائر الكتانية" : "Close Linen Drapes"
                        : isAr ? "سحب القماش لكشف الاسم" : "Part Linen Drapes"}
                    </button>
                    <div className="relative rounded-2xl border border-[#A8754F]/30 bg-[#FAF4E9] py-8 px-4 overflow-hidden">
                      <p className="text-xs text-[#A8754F] mb-1">{genderLine}</p>
                      <p
                        data-testid="ba-baby-name"
                        className="text-4xl sm:text-5xl font-bold text-[#593D2D]"
                        style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                      >
                        {babyName}
                      </p>
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 start-0 w-1/2 bg-[#D8C2A5] border-e border-[#A8754F]/40 transition-transform duration-700"
                        style={{ transform: curtainOpened ? "translateX(-96%)" : "translateX(0)" }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 end-0 w-1/2 bg-[#D8C2A5] border-s border-[#A8754F]/40 transition-transform duration-700"
                        style={{ transform: curtainOpened ? "translateX(96%)" : "translateX(0)" }}
                      />
                    </div>
                  </div>
                )}

                {activeStation === 1 && (
                  <div className="flex flex-col items-center gap-3 text-center">
                    <button
                      type="button"
                      onClick={() => setWickerWindowOpen((o) => !o)}
                      className="text-xs font-semibold text-[#A8754F] underline"
                    >
                      {wickerWindowOpen
                        ? isAr ? "إغلاق نافذة الخوص" : "Close Wicker Window"
                        : isAr ? "فتح نافذة الخوص" : "Open Wicker Window"}
                    </button>
                    <div className="w-60 h-60 rounded-[36px] border-[8px] border-[#A8754F] bg-[#D8C2A5] overflow-hidden shadow-inner relative">
                      <img
                        src={showBabyPhoto ? resolvedMedia.babyBassinet : resolvedMedia.teddyBasket}
                        alt={isAr ? "نافذة المولود" : "Baby wicker window"}
                        className={`w-full h-full object-cover transition-opacity duration-700 ${
                          wickerWindowOpen ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      {!wickerWindowOpen && (
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#593D2D]">
                          {isAr ? "اضغط لفتح نافذة الخوص" : "Tap to open window"}
                        </div>
                      )}
                    </div>
                    {!showBabyPhoto && (
                      <span className="text-[11px] text-[#6E513F]">
                        {isAr ? "وضع بدون أشخاص مفعّل — يظهر الدبدوب والمنطاد كبديل فني" : "No-people mode active — teddy fallback shown"}
                      </span>
                    )}
                  </div>
                )}

                {activeStation === 2 && (
                  <div className="text-center space-y-3 max-w-md">
                    <p className="text-xs font-bold text-[#A8754F]">
                      {isAr ? "المحطة الثالثة · تفاصيل الوصول" : "Station 3 · Arrival Details"}
                    </p>
                    {showBirthVitals ? (
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-2xl bg-[#FAF4E9] p-3 border border-[#A8754F]/20">
                          <span className="text-[#A8754F] block">{isAr ? "التاريخ" : "Date"}</span>
                          <span className="font-bold text-[#593D2D]">{birthDateIso}</span>
                        </div>
                        <div className="rounded-2xl bg-[#FAF4E9] p-3 border border-[#A8754F]/20">
                          <span className="text-[#A8754F] block">{isAr ? "الساعة" : "Time"}</span>
                          <span className="font-bold text-[#593D2D]">{birthTimeHm}</span>
                        </div>
                        <div className="rounded-2xl bg-[#FAF4E9] p-3 border border-[#A8754F]/20">
                          <span className="text-[#A8754F] block">{isAr ? "الوزن" : "Weight"}</span>
                          <span className="font-bold text-[#593D2D]">{birthWeight}</span>
                        </div>
                        <div className="rounded-2xl bg-[#FAF4E9] p-3 border border-[#A8754F]/20">
                          <span className="text-[#A8754F] block">{isAr ? "الطول" : "Length"}</span>
                          <span className="font-bold text-[#593D2D]">{birthHeight}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#6E513F] flex items-center justify-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        {isAr ? "معلومات الولادة الدقيقة مخفية حتى موافقة الوالدين." : "Exact birth details hidden until parent approval."}
                      </p>
                    )}
                  </div>
                )}

                {activeStation === 3 && (
                  <div className="text-center space-y-2">
                    <p className="text-xs font-bold text-[#A8754F]">
                      {isAr ? "المحطة الرابعة · موعد الاستقبال" : "Station 4 · Reception Date"}
                    </p>
                    <p className="text-2xl font-bold text-[#593D2D]">{countdown.formatted}</p>
                    <p className="text-sm text-[#6E513F] tabular-nums">
                      {countdown.days} {isAr ? "يوم" : "d"} · {countdown.hours} {isAr ? "ساعة" : "h"} · {countdown.minutes} {isAr ? "دقيقة" : "m"}
                    </p>
                  </div>
                )}

                {activeStation === 4 && (
                  <div className="text-center space-y-3">
                    <p className="text-xs font-bold text-[#A8754F]">
                      {isAr ? "المحطة الخامسة · وجهة المنطاد" : "Station 5 · Destination"}
                    </p>
                    <p className="text-xl font-bold text-[#593D2D]">{customVenue}</p>
                    <p className="text-xs text-[#6E513F]">{customAddress}</p>
                    <a
                      href={customMapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#593D2D] px-4 py-2 text-xs font-bold text-[#FAF4E9]"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      {isAr ? "افتح الموقع على الخريطة" : "Open Map"}
                    </a>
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
            data-testid="ba-family"
            className="rounded-[28px] border border-[#A8754F]/25 bg-[#E9DECC] text-[#593D2D] overflow-hidden shadow-xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 p-7 sm:p-11 space-y-4">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
                  {isAr ? "لحظة البشارة والعائلة" : "ANNOUNCEMENT & FAMILY"}
                </p>
                <p className="text-base sm:text-lg whitespace-pre-line text-[#593D2D]/90 leading-relaxed">
                  {welcomeMessage}
                </p>
                <h3
                  className="text-4xl sm:text-5xl font-bold text-[#593D2D]"
                  style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                >
                  {babyName}
                </h3>
                <p className="text-sm text-[#6E513F] border-s-2 border-[#A6B29A] ps-3">
                  {parentsNote}
                </p>
                <p className="text-xs font-bold text-[#A8754F]">
                  {parentsNames} · {familyName}
                </p>
              </div>

              <div className="lg:col-span-6 relative bg-[#D8C2A5] min-h-[320px]">
                {showFamilyPhoto ? (
                  <>
                    <img
                      src={resolvedMedia.familyBalloon}
                      alt={isAr ? "صورة العائلة أمام المنطاد" : "Family portrait beside balloon"}
                      className="w-full h-full max-h-[500px] object-cover object-top"
                    />
                    {!customImages.familyBalloon && isPreview && (
                      <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 rounded-full bg-[#593D2D]/90 px-3 py-1 text-[11px] text-[#FAF4E9]">
                        <Lock className="w-3 h-3 text-[#D7AD72]" />
                        {isAr ? "معاينة فقط — تُخفى تلقائياً عند النشر" : "Preview only — hidden on live publish"}
                      </span>
                    )}
                  </>
                ) : (
                  <img
                    src={resolvedMedia.teddyBasket}
                    alt={isAr ? "الدبدوب وسلة المنطاد بديل فني" : "Teddy bear and wicker basket fallback"}
                    className="w-full h-full max-h-[500px] object-cover"
                  />
                )}
              </div>
            </div>
          </section>
        );

      case "infographic":
        return (
          <section
            key="infographic"
            data-testid="ba-infographic"
            className="rounded-[28px] border border-[#A8754F]/25 bg-[#FAF4E9] text-[#593D2D] p-6 sm:p-10 shadow-xl space-y-6"
          >
            <div className="text-center">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
                {isAr ? "سلة الوصول · بطاقات كتانية قابلة للقلب" : "ARRIVAL BASKET INFOGRAPHIC"}
              </p>
              <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#593D2D]">
                {isAr ? "المس البطاقة الكتانية لعرض المعلومة" : "Tap any linen tag to reveal details"}
              </h3>
            </div>

            {!showBirthVitals ? (
              <div className="rounded-2xl border border-[#A8754F]/30 bg-[#E9DECC]/55 p-8 text-center max-w-md mx-auto">
                <Lock className="w-6 h-6 text-[#A8754F] mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#593D2D]">
                  {isAr ? "معلومات الولادة الدقيقة مخفية حتى موافقة الوالدين من لوحة التخصيص." : "Birth vitals stay hidden until approved by parents."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
                {arrivalTags.map((tag) => {
                  const flipped = Boolean(flippedTags[tag.id]);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      data-testid={`ba-tag-${tag.id}`}
                      onClick={() =>
                        setFlippedTags((prev) => ({ ...prev, [tag.id]: !prev[tag.id] }))
                      }
                      className="group flex flex-col items-center focus:outline-none"
                    >
                      <span className="w-px h-5 bg-[#A8754F]/70" />
                      <span
                        className={`w-full min-h-[96px] rounded-2xl border p-4 flex flex-col items-center justify-center text-center transition duration-500 ${
                          flipped
                            ? "bg-[#593D2D] text-[#FAF4E9] border-[#593D2D]"
                            : "bg-[#E9DECC] text-[#593D2D] border-[#A8754F]/35 hover:border-[#A8754F]"
                        }`}
                      >
                        <span className={`text-[11px] font-semibold ${flipped ? "text-[#D7AD72]" : "text-[#A8754F]"}`}>
                          {isAr ? tag.labelAr : tag.labelEn}
                        </span>
                        <span className="mt-1.5 text-sm font-bold leading-snug">
                          {flipped ? tag.val : (isAr ? "المس للكشف" : "Tap to reveal")}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );

      case "countdown":
        return (
          <section
            key="countdown"
            data-testid="ba-countdown"
            className="relative rounded-[28px] overflow-hidden border border-[#A8754F]/30 bg-[#3B291E] text-[#FAF4E9] p-6 sm:p-10 shadow-2xl text-center"
          >
            <img
              src={resolvedMedia.hangingBalloons}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="relative z-10 space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#D7AD72] uppercase">
                  {isAr ? "عداد الاستقبال" : "RECEPTION COUNTDOWN"}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#FAF4E9]">
                  {countdown.ended
                    ? isAr ? "أهلاً بكم اليوم في حفل استقبالنا" : "Welcome to our celebration today!"
                    : isAr ? "أربعة مناطيد تحسب لحظة اللقاء" : "Counting Down to Our Reception"}
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
                {[
                  { id: "d", val: countdown.days, ar: "الأيام", en: "Days", delay: "0s" },
                  { id: "h", val: countdown.hours, ar: "الساعات", en: "Hours", delay: "0.4s" },
                  { id: "m", val: countdown.minutes, ar: "الدقائق", en: "Minutes", delay: "0.8s" },
                  { id: "s", val: countdown.seconds, ar: "الثواني", en: "Seconds", delay: "1.2s" },
                ].map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-col items-center"
                    style={{
                      transform: countdown.ended ? "translateY(12px)" : "translateY(0)",
                      animation: reducedMotion || countdown.ended ? "none" : `baFloat 4s ease-in-out ${u.delay} infinite`,
                    }}
                  >
                    <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-t-full rounded-b-[28px] border-2 border-[#D7AD72]/60 bg-[#FAF4E9]/92 text-[#593D2D] flex flex-col items-center justify-center shadow-xl">
                      <span className="text-3xl font-bold tabular-nums">{String(u.val).padStart(2, "0")}</span>
                      <span className="text-xs font-semibold text-[#A8754F] mt-1">{isAr ? u.ar : u.en}</span>
                    </div>
                    <span className="w-px h-4 bg-[#D7AD72]/70" />
                    <span className="w-7 h-3 rounded-sm bg-[#A8754F] border border-[#593D2D]" />
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#E9DECC]/85">
                {countdown.formatted} ({customTz})
              </p>
            </div>
            <style>{`
              @keyframes baFloat {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-7px); }
              }
            `}</style>
          </section>
        );

      case "hospitality":
        return (
          <section
            key="hospitality"
            data-testid="ba-hospitality"
            className="rounded-[28px] border border-[#A8754F]/25 bg-[#FAF4E9] text-[#593D2D] overflow-hidden shadow-xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <img
                  src={resolvedMedia.hospitality}
                  alt={isAr ? "طاولة الضيافة والقهوة السعودية" : "Hospitality table and Saudi coffee"}
                  className="w-full h-full min-h-[280px] max-h-[460px] object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-5 flex flex-col justify-center">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
                    {isAr ? "ضيافة الاستقبال" : "RECEPTION HOSPITALITY"}
                  </p>
                  <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#593D2D]">
                    {isAr ? "برنامج الأمسية والضيافة" : "Evening Program"}
                  </h3>
                  <p className="mt-1 text-xs text-[#6E513F]">
                    {isAr ? `أوقات الزيارة: ${visitHours}` : `Visiting hours: ${visitHours}`}
                  </p>
                </div>
                <div className="space-y-2.5">
                  {program.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#A8754F]/20 bg-[#E9DECC]/55 px-3.5 py-2.5 text-xs sm:text-sm"
                    >
                      <span className="font-medium text-[#593D2D]">{isAr ? item.titleAr : item.titleEn}</span>
                      <span className="font-bold text-[#A8754F] tabular-nums inline-flex items-center gap-1 shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#6E513F]">
                  {isAr
                    ? "ملاحظة: صور الضيافة والمنتجات توضيحية وليست مشمولة بشراء الدعوة الرقمية."
                    : "Note: hospitality & product visuals are illustrative and not included with the digital invite."}
                </p>
              </div>
            </div>
          </section>
        );

      case "favors":
        return (
          <section
            key="favors"
            data-testid="ba-favors"
            className="rounded-[28px] border border-[#A8754F]/30 bg-[#E9DECC] text-[#593D2D] p-5 sm:p-8 shadow-xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
                  {isAr ? "الميزة التجارية الحصرية · 5 نماذج للطباعة" : "EXCLUSIVE PRINTABLE FAVOR DESIGNER"}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#593D2D]">
                  {isAr ? "صمّم توزيعات مولودك" : "Design Your Baby Favors"}
                </h3>
                <p className="mt-1 text-xs text-[#6E513F]">
                  {isAr
                    ? "الملصق القابل للطباعة منفصل تماماً عن صورة العرض التوضيحية ويدعم التصدير بقياس الملليمتر (PNG وPDF)."
                    : "Printable artwork is cleanly decoupled from the mockup preview with millimeter-accurate PNG & PDF exports."}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF4E9] border border-[#A8754F]/30 px-3 py-1.5 text-[11px] font-bold text-[#593D2D]">
                {activeFavorProduct.widthMm}×{activeFavorProduct.heightMm} mm · {activeFavorProduct.skuPlaceholder}
              </span>
            </div>

            {/* 5 Printable Product Tabs */}
            <div className="flex flex-wrap gap-2">
              {FAVOR_PRODUCTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`ba-favor-tab-${p.id}`}
                  onClick={() => setFavorProductId(p.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                    favorProductId === p.id
                      ? "bg-[#593D2D] text-[#FAF4E9] border-[#593D2D]"
                      : "bg-[#FAF4E9] text-[#593D2D] border-[#A8754F]/30 hover:border-[#A8754F]"
                  }`}
                >
                  {isAr ? p.titleAr : p.titleEn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Decoupled Printable Artwork Canvas + Mockup reference */}
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-2xl bg-[#FAF4E9] border border-[#A8754F]/30 p-4 flex flex-col items-center justify-center shadow-inner">
                  <canvas
                    ref={favorCanvasRef}
                    data-testid="ba-favor-canvas"
                    className="max-w-full h-auto max-h-[320px] rounded-lg shadow border border-[#A8754F]/20"
                  />
                  <p className="mt-2 text-[11px] text-[#6E513F]">
                    {isAr ? activeFavorProduct.descriptionAr : activeFavorProduct.descriptionEn}
                  </p>
                </div>

                {/* Product reference photo clearly separated */}
                <div className="flex items-center gap-3 rounded-2xl bg-[#FAF4E9]/80 border border-[#A8754F]/20 p-2.5">
                  <img
                    src={resolvedMedia.favorsFlatlay}
                    alt={isAr ? "مرجع نماذج التوزيعات" : "Favor product mockup reference"}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="text-[11px] text-[#6E513F] leading-relaxed">
                    <strong className="text-[#593D2D] block">
                      {isAr ? "معاينة شكل التوزيعات (صورة مرجعية)" : "Product Reference Photo"}
                    </strong>
                    {isAr
                      ? "التصميم المصدر يكون ملفاً نظيفاً للطباعة بدون صورة الطاولة أو المنتج. الطلب التجاري والشحن مخفيان لحين ربط المورد."
                      : "Exported file contains clean print artwork only. Commercial ordering stays hidden until supplier catalog is wired."}
                  </div>
                </div>
              </div>

              {/* Controls & Exports */}
              <div className="lg:col-span-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold text-[#593D2D]">{isAr ? "اسم المولود على التوزيعة" : "Baby Name"}</span>
                    <input
                      type="text"
                      data-testid="ba-favor-name"
                      value={babyName}
                      onChange={(e) => setBabyName(e.target.value)}
                      className="w-full rounded-xl border border-[#A8754F]/30 bg-[#FAF4E9] px-3 py-2 text-[#593D2D]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[#593D2D]">{isAr ? "نوع الخط" : "Font Style"}</span>
                    <select
                      value={favorFont}
                      onChange={(e) => setFavorFont(e.target.value as "serif" | "sans")}
                      className="w-full rounded-xl border border-[#A8754F]/30 bg-[#FAF4E9] px-3 py-2 text-[#593D2D]"
                    >
                      <option value="serif">{isAr ? "نسخ كلاسيكي (Amiri)" : "Classic Serif (Amiri)"}</option>
                      <option value="sans">{isAr ? "عصري نظيف (Tajawal)" : "Modern Sans (Tajawal)"}</option>
                    </select>
                  </label>
                </div>

                <label className="space-y-1 block">
                  <span className="font-semibold text-[#593D2D]">{isAr ? "عبارة الشكر" : "Thank-You Line"}</span>
                  <input
                    type="text"
                    value={favorThankYou}
                    onChange={(e) => setFavorThankYou(e.target.value)}
                    className="w-full rounded-xl border border-[#A8754F]/30 bg-[#FAF4E9] px-3 py-2 text-[#593D2D]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="font-semibold text-[#593D2D] block mb-1.5">{isAr ? "لون الخلفية" : "Background"}</span>
                    <div className="flex gap-2">
                      {FAVOR_BG_SWATCHES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setFavorBg(s.hex);
                            if (s.id === "walnut") setFavorInk("#FAF4E9");
                            else if (favorInk === "#FAF4E9") setFavorInk("#593D2D");
                          }}
                          aria-label={isAr ? s.ar : s.en}
                          className={`w-7 h-7 rounded-full border-2 ${favorBg === s.hex ? "border-[#593D2D] scale-110" : "border-[#A8754F]/30"}`}
                          style={{ backgroundColor: s.hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-semibold text-[#593D2D] block mb-1.5">{isAr ? "لون الكتابة" : "Ink Color"}</span>
                    <div className="flex gap-2">
                      {FAVOR_INK_SWATCHES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setFavorInk(s.hex)}
                          aria-label={isAr ? s.ar : s.en}
                          className={`w-7 h-7 rounded-full border-2 ${favorInk === s.hex ? "border-[#D7AD72] scale-110" : "border-[#A8754F]/30"}`}
                          style={{ backgroundColor: s.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-[#593D2D]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={favorShowBalloon} onChange={(e) => setFavorShowBalloon(e.target.checked)} />
                    {isAr ? "رسم المنطاد" : "Balloon"}
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={favorShowTeddy} onChange={(e) => setFavorShowTeddy(e.target.checked)} />
                    {isAr ? "رسم الدبدوب" : "Teddy"}
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={favorShowOrnament} onChange={(e) => setFavorShowOrnament(e.target.checked)} />
                    {isAr ? "الزخرفة" : "Border"}
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={favorShowCropMarks} onChange={(e) => setFavorShowCropMarks(e.target.checked)} />
                    {isAr ? "هوامش القص (3mm)" : "Crop Marks"}
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-[#593D2D]">
                    {isAr ? `مقاس الطباعة: ${favorScalePct}%` : `Print Scale: ${favorScalePct}%`}
                  </span>
                  <input
                    type="range"
                    min={80}
                    max={120}
                    step={5}
                    value={favorScalePct}
                    onChange={(e) => setFavorScalePct(Number(e.target.value))}
                    className="w-full accent-[#593D2D]"
                  />
                </label>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    data-testid="ba-export-favor-png"
                    onClick={handleExportFavorPng}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#593D2D] px-4 py-2.5 font-bold text-[#FAF4E9]"
                  >
                    <Download className="w-4 h-4" />
                    {isAr ? "تصدير PNG للطباعة" : "Export Print PNG"}
                  </button>
                  <button
                    type="button"
                    data-testid="ba-export-favor-pdf"
                    onClick={handleExportFavorPdf}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#A6B29A] px-4 py-2.5 font-bold text-[#2F3A29]"
                  >
                    <FileText className="w-4 h-4" />
                    {isAr ? "تصدير PDF (مقاس مم)" : "Export Print PDF"}
                  </button>
                  <button
                    type="button"
                    data-testid="ba-save-favor-btn"
                    onClick={handleSaveFavorDesign}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#593D2D]/40 bg-[#FAF4E9] px-4 py-2.5 font-semibold text-[#593D2D]"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {isAr ? "حفظ التصميم" : "Save Design"}
                  </button>
                </div>

                {favorSavedNote && (
                  <p data-testid="ba-favor-saved" className="text-[11px] font-semibold text-emerald-800">
                    {favorSavedNote}
                  </p>
                )}
              </div>
            </div>
          </section>
        );

      case "rsvp":
        return (
          <section
            key="rsvp"
            data-testid="ba-rsvp"
            className="rounded-[28px] border border-[#A8754F]/25 bg-[#FAF4E9] text-[#593D2D] p-6 sm:p-10 shadow-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Tethered Balloon Landing on Wooden Base */}
              <div className="md:col-span-5 flex flex-col items-center text-center">
                <svg viewBox="0 0 180 210" className="w-44 h-52">
                  <g
                    style={{
                      transform: rsvpLanded ? "translateY(26px)" : "translateY(0px)",
                      transition: "transform 900ms cubic-bezier(0.22,1,0.36,1)",
                    }}
                  >
                    <ellipse cx="90" cy="60" rx="46" ry="50" fill="#A6B29A" stroke="#593D2D" strokeWidth="2" />
                    <ellipse cx="90" cy="60" rx="22" ry="49" fill="#FAF4E9" />
                    <line x1="72" y1="106" x2="76" y2="124" stroke="#593D2D" strokeWidth="1.8" />
                    <line x1="108" y1="106" x2="104" y2="124" stroke="#593D2D" strokeWidth="1.8" />
                    <rect x="70" y="124" width="40" height="24" rx="5" fill="#A8754F" stroke="#593D2D" strokeWidth="1.8" />
                  </g>
                  <line x1="90" y1={rsvpLanded ? 174 : 148} x2="90" y2="184" stroke="#A8754F" strokeWidth="2" strokeDasharray="3 3" />
                  <rect x="44" y="182" width="92" height="14" rx="7" fill="#593D2D" />
                </svg>
                <p className="text-xs font-semibold text-[#A8754F]">
                  {rsvpLanded
                    ? isAr ? "هبط المنطاد بسلام — وصل تأكيدكم" : "Landed safely with your reply"
                    : isAr ? "ننتظركم لتكتمل فرحتنا" : "Waiting for your reply"}
                </p>
              </div>

              <form onSubmit={handleRsvpSubmit} className="md:col-span-7 space-y-3.5">
                <h3 className="text-2xl font-bold text-[#593D2D]">
                  {isAr ? "ننتظركم لتكتمل فرحتنا" : "Confirm Your Attendance"}
                </h3>
                <input
                  type="text"
                  required
                  data-testid="ba-rsvp-name"
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder={isAr ? "اسم المدعو الكريم" : "Guest Name"}
                  className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/45 px-3.5 py-2.5 text-sm text-[#593D2D]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus("CONFIRMED")}
                    className={`rounded-xl border py-2.5 text-xs font-bold ${
                      rsvpStatus === "CONFIRMED"
                        ? "bg-[#593D2D] text-[#FAF4E9] border-[#593D2D]"
                        : "bg-[#E9DECC]/60 text-[#593D2D] border-[#A8754F]/30"
                    }`}
                  >
                    {isAr ? "تأكيد الحضور" : "Attending"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus("DECLINED")}
                    className={`rounded-xl border py-2.5 text-xs font-bold ${
                      rsvpStatus === "DECLINED"
                        ? "bg-[#A6B29A] text-[#2B3626] border-[#A6B29A]"
                        : "bg-[#E9DECC]/60 text-[#593D2D] border-[#A8754F]/30"
                    }`}
                  >
                    {isAr ? "الاعتذار بلطف" : "Decline"}
                  </button>
                </div>
                {rsvpStatus === "CONFIRMED" && (
                  <label className="flex items-center justify-between text-xs rounded-xl border border-[#A8754F]/25 bg-[#E9DECC]/45 px-3.5 py-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Users className="w-3.5 h-3.5 text-[#A8754F]" />
                      {isAr ? "عدد المرافقين" : "Companions"}
                    </span>
                    <select
                      value={rsvpCompanions}
                      onChange={(e) => setRsvpCompanions(Number(e.target.value))}
                      className="rounded-lg border border-[#A8754F]/30 bg-[#FAF4E9] px-2 py-1 text-xs"
                    >
                      {[0, 1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                )}
                <textarea
                  rows={2}
                  value={rsvpWish}
                  onChange={(e) => setRsvpWish(e.target.value)}
                  placeholder={isAr ? "رسالة تهنئة اختيارية..." : "Optional congratulations note..."}
                  className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/45 px-3.5 py-2 text-xs text-[#593D2D]"
                />
                {rsvpError && <p className="text-xs text-rose-700">{rsvpError}</p>}
                <button
                  type="submit"
                  disabled={rsvpSubmitting}
                  data-testid="ba-rsvp-submit"
                  className="w-full rounded-full bg-[#593D2D] py-3 text-sm font-bold text-[#FAF4E9] hover:bg-[#6E4D39] disabled:opacity-60"
                >
                  {rsvpSubmitting
                    ? isAr ? "جارٍ الإرسال..." : "Submitting..."
                    : isAr ? "إرسال الرد" : "Send RSVP"}
                </button>
                {rsvpMsg && (
                  <div
                    data-testid="ba-rsvp-confirmed"
                    className="rounded-xl border border-emerald-700/30 bg-emerald-50 p-3 text-xs text-emerald-900 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{rsvpMsg}</span>
                  </div>
                )}
              </form>
            </div>
          </section>
        );

      case "location":
        return (
          <section
            key="location"
            data-testid="ba-location"
            className="rounded-[28px] border border-[#A8754F]/25 bg-[#E9DECC] text-[#593D2D] p-6 sm:p-10 shadow-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 space-y-3">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#A8754F] uppercase">
                  {isAr ? "موقع الاحتفال" : "CELEBRATION VENUE"}
                </p>
                <h3 className="text-2xl font-bold text-[#593D2D]">{customVenue}</h3>
                <p className="text-sm text-[#6E513F] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#A8754F] shrink-0" />
                  {customCity} — {customAddress}
                </p>
                {customDirections && (
                  <p className="text-xs text-[#6E513F]">{customDirections}</p>
                )}
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <a
                    href={customMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="ba-maps-link"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#593D2D] px-4 py-2 text-xs font-bold text-[#FAF4E9]"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {isAr ? "فتح في Google Maps" : "Google Maps"}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#593D2D]/35 bg-[#FAF4E9] px-4 py-2 text-xs font-semibold text-[#593D2D]"
                  >
                    {copiedAddr ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}
                  </button>
                  <AddToCalendar
                    title={isAr ? `استقبال ${babyName} — رحلة المنطاد` : `${babyName} — Balloon Adventure`}
                    description={welcomeMessage}
                    location={customAddress}
                    startDateTime={customDateIso}
                    primaryColor="#A8754F"
                  />
                </div>
              </div>

              <div className="md:col-span-6 flex justify-center">
                {/* Mini Saudi villa illustration where the balloon lands */}
                <svg viewBox="0 0 360 150" className="w-full max-w-sm rounded-2xl bg-[#FAF4E9] border border-[#A8754F]/25">
                  <path d="M26 70 Q110 20 198 62 T282 54" fill="none" stroke="#A6B29A" strokeWidth="2.5" strokeDasharray="6 6" />
                  <g transform="translate(36,36)">
                    <ellipse cx="16" cy="18" rx="14" ry="16" fill="#A6B29A" stroke="#593D2D" strokeWidth="1.4" />
                    <rect x="11" y="36" width="10" height="7" rx="2" fill="#A8754F" />
                  </g>
                  <g transform="translate(262,62)">
                    <rect x="0" y="20" width="70" height="48" fill="#E9DECC" stroke="#593D2D" strokeWidth="1.8" />
                    <polygon points="0,20 10,8 20,20 30,8 40,20 50,8 60,20 70,8 70,20" fill="#A8754F" />
                    <rect x="27" y="42" width="16" height="26" rx="7" fill="#593D2D" />
                    <rect x="10" y="34" width="10" height="12" rx="2" fill="#D7AD72" />
                    <rect x="50" y="34" width="10" height="12" rx="2" fill="#D7AD72" />
                  </g>
                </svg>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div dir={dir} data-testid="ba-invitation" className="w-full space-y-8 pb-12">
      {/* Top Toolbar */}
      <div className="rounded-2xl border border-[#A8754F]/30 bg-[#FAF4E9]/95 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[#593D2D] shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#A6B29A]" />
          <span className="text-sm font-bold">{isAr ? titleAr || "رحلة المنطاد" : titleEn || "Balloon Adventure"}</span>
          <span className="hidden sm:inline-flex text-[11px] px-2.5 py-0.5 rounded-full bg-[#E9DECC] text-[#A8754F] font-semibold">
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
            onClick={replayVideoFromStart}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A8754F]/35 px-3 py-1.5 text-xs font-semibold text-[#593D2D]"
          >
            <Play className="w-3.5 h-3.5" />
            {isAr ? "الفيديو" : "Film"}
          </button>
          <button
            type="button"
            onClick={handleToggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A8754F]/35 px-3 py-1.5 text-xs font-semibold text-[#593D2D]"
          >
            <Globe className="w-3.5 h-3.5" />
            {isAr ? "English" : "العربية"}
          </button>
          <button
            type="button"
            data-testid="ba-editor-toggle"
            onClick={() => setEditorOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#593D2D] px-3.5 py-1.5 text-xs font-bold text-[#FAF4E9]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isAr ? "تخصيص الدعوة" : "Customize"}
          </button>
        </div>
      </div>

      {/* Inline Editor Drawer */}
      {editorOpen && (
        <div
          data-testid="ba-editor"
          className="rounded-[24px] border border-[#A8754F]/40 bg-[#FAF4E9] text-[#593D2D] p-5 sm:p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold">{isAr ? "محرر قالب رحلة المنطاد" : "Balloon Adventure Editor"}</h4>
            <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full border border-[#A8754F]/30">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-[#A8754F]/20 pb-3">
            {[
              { id: "data", ar: "البيانات", en: "Data" },
              { id: "privacy", ar: "الصور والخصوصية", en: "Privacy & Media" },
              { id: "venue", ar: "الموعد والموقع", en: "Date & Venue" },
              { id: "layout", ar: "الوضع والأقسام", en: "Mode & Order" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setEditorTab(t.id as typeof editorTab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                  editorTab === t.id ? "bg-[#593D2D] text-[#FAF4E9]" : "bg-[#E9DECC] text-[#593D2D]"
                }`}
              >
                {isAr ? t.ar : t.en}
              </button>
            ))}
          </div>

          {editorTab === "data" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "اسم المولود" : "Baby Name"}</span>
                <input
                  type="text"
                  data-testid="ba-input-babyname"
                  value={babyName}
                  onChange={(e) => setBabyName(e.target.value)}
                  className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "الجنس" : "Gender"}</span>
                <select
                  value={genderMode}
                  onChange={(e) => setGenderMode(e.target.value as BaGenderMode)}
                  className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2"
                >
                  <option value="boy">{isAr ? "مولود" : "Boy"}</option>
                  <option value="girl">{isAr ? "مولودة" : "Girl"}</option>
                  <option value="twins">{isAr ? "توأم" : "Twins"}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "اسم العائلة" : "Family Name"}</span>
                <input type="text" value={familyName} onChange={(e) => setFamilyName(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "أسماء الوالدين" : "Parents"}</span>
                <input type="text" value={parentsNames} onChange={(e) => setParentsNames(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "الوزن" : "Weight"}</span>
                <input type="text" value={birthWeight} onChange={(e) => setBirthWeight(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "الطول" : "Length"}</span>
                <input type="text" value={birthHeight} onChange={(e) => setBirthHeight(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1 sm:col-span-2 lg:col-span-3">
                <span className="font-semibold text-[#A8754F]">{isAr ? "عبارة البشارة" : "Announcement Message"}</span>
                <input type="text" value={welcomeMessage.replace(/\n/g, " — ")} onChange={(e) => setWelcomeMessage(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
            </div>
          )}

          {editorTab === "privacy" && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    data-testid="ba-toggle-hide-people"
                    checked={hidePeoplePhotos}
                    onChange={(e) => setHidePeoplePhotos(e.target.checked)}
                  />
                  <ShieldCheck className="w-3.5 h-3.5 text-[#A6B29A]" />
                  {isAr ? "وضع بدون أشخاص (إخفاء الصورتين 3 و4 واستخدام الدبدوب والمنطاد)" : "No-people mode (hide baby & family photos)"}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={allowDefaultFamilyPhoto} onChange={(e) => setAllowDefaultFamilyPhoto(e.target.checked)} />
                  {isAr ? "عرض صورة العائلة الافتراضية" : "Allow default family photo"}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showBirthVitals} onChange={(e) => setShowBirthVitals(e.target.checked)} />
                  {isAr ? "إظهار معلومات الولادة الدقيقة" : "Show exact birth vitals"}
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "babyBassinet" as const, ar: "رفع صورة المولود", en: "Baby Photo" },
                  { key: "familyBalloon" as const, ar: "رفع صورة الوالدين", en: "Family Photo" },
                  { key: "hospitality" as const, ar: "رفع صورة الضيافة", en: "Hospitality Photo" },
                ].map((slot) => (
                  <label key={slot.key} className="inline-flex items-center gap-1.5 cursor-pointer rounded-full border border-[#A8754F]/35 bg-[#E9DECC] px-3.5 py-2 font-semibold">
                    <Upload className="w-3.5 h-3.5" />
                    {isAr ? slot.ar : slot.en}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(slot.key, e.target.files?.[0] || null)} />
                  </label>
                ))}
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-full border border-[#593D2D]/40 bg-[#FAF4E9] px-3.5 py-2 font-semibold">
                  <Upload className="w-3.5 h-3.5" />
                  {isAr ? "رفع فيديو شخصي (معاينة محلية)" : "Upload Video (Local Preview)"}
                  <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0] || null)} />
                </label>
              </div>
            </div>
          )}

          {editorTab === "venue" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "تاريخ ووقت الاستقبال" : "Date & Time"}</span>
                <input type="datetime-local" value={customDateIso.slice(0, 16)} onChange={(e) => setCustomDateIso(`${e.target.value}:00+03:00`)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "القاعة / الفيلا" : "Venue"}</span>
                <input type="text" value={customVenue} onChange={(e) => setCustomVenue(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "المدينة" : "City"}</span>
                <input type="text" value={customCity} onChange={(e) => setCustomCity(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-[#A8754F]">{isAr ? "رابط خرائط Google" : "Maps URL"}</span>
                <input type="url" value={customMapUrl} onChange={(e) => setCustomMapUrl(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#A8754F]">{isAr ? "أوقات الزيارة" : "Visit Hours"}</span>
                <input type="text" value={visitHours} onChange={(e) => setVisitHours(e.target.value)} className="w-full rounded-xl border border-[#A8754F]/30 bg-[#E9DECC]/40 px-3 py-2" />
              </label>
            </div>
          )}

          {editorTab === "layout" && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "full" as BaUsageMode, ar: "بشارة مع استقبال", en: "Full Suite" },
                  { id: "announcement_only" as BaUsageMode, ar: "بشارة مولود فقط", en: "Announcement Only" },
                  { id: "reception_only" as BaUsageMode, ar: "دعوة استقبال فقط", en: "Reception Only" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`ba-mode-${m.id}`}
                    onClick={() => setUsageMode(m.id)}
                    className={`px-3.5 py-2 rounded-full border font-bold ${
                      usageMode === m.id ? "bg-[#593D2D] text-[#FAF4E9] border-[#593D2D]" : "bg-[#E9DECC] text-[#593D2D] border-[#A8754F]/30"
                    }`}
                  >
                    {isAr ? m.ar : m.en}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sectionOrder.map((sec, idx) => {
                  const hidden = Boolean(hiddenSections[sec]);
                  const names: Record<BaSectionKey, string> = {
                    journey: isAr ? "رحلة المفاجآت" : "Discovery Journey",
                    family: isAr ? "لحظة البشارة والعائلة" : "Announcement & Family",
                    infographic: isAr ? "سلة الوصول" : "Arrival Basket",
                    countdown: isAr ? "عداد الاستقبال" : "Countdown",
                    hospitality: isAr ? "ضيافة الاستقبال" : "Hospitality",
                    favors: isAr ? "مصمم التوزيعات" : "Favor Designer",
                    rsvp: isAr ? "تأكيد الحضور" : "RSVP",
                    location: isAr ? "موقع الاحتفال" : "Location",
                  };
                  return (
                    <div key={sec} className="flex items-center justify-between rounded-xl border border-[#A8754F]/25 bg-[#E9DECC]/45 px-3 py-2">
                      <span className={hidden ? "line-through opacity-50" : "font-semibold"}>{names[sec]}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveSection(sec, -1)} disabled={idx === 0} className="p-1 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => moveSection(sec, 1)} disabled={idx === sectionOrder.length - 1} className="p-1 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setHiddenSections((p) => ({ ...p, [sec]: !p[sec] }))} className="p-1 text-[#A8754F]">
                          {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ordered Main Journey */}
      <div className="space-y-8">{sectionOrder.map((k) => renderSection(k))}</div>

      {/* SCENE 13: FINALE */}
      <section
        data-testid="ba-finale"
        className="relative rounded-[28px] overflow-hidden border border-[#A8754F]/35 bg-[#3D2B20] min-h-[440px] flex items-end shadow-2xl"
      >
        <img
          src={resolvedMedia.hangingBalloons}
          alt={isAr ? "المشهد الكامل لحفل استقبال المنطاد" : "Full balloon reception hall"}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3B281D]/92 via-[#3B281D]/45 to-transparent" />
        <div className="relative z-10 w-full p-8 sm:p-12 text-center space-y-4 text-[#FAF4E9]">
          <p className="text-[11px] font-bold tracking-[0.24em] text-[#D7AD72] uppercase">
            {isAr ? "خاتمة الرحلة" : "FINALE"}
          </p>
          <h3
            className="text-3xl sm:text-5xl font-bold whitespace-pre-line leading-snug"
            style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
          >
            {isAr ? customClosing : closingMessageEn || "The sweetest gift arrived\nAnd our joy is complete with you"}
          </h3>
          <p className="text-2xl font-bold text-[#D7AD72]">{babyName}</p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setStage("opening")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF4E9]/45 bg-[#3B281D]/70 px-5 py-2.5 text-xs font-semibold text-[#FAF4E9]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة المشاهدة" : "Replay"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D7AD72] px-5 py-2.5 text-xs font-bold text-[#593D2D]"
            >
              {sharedOk ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {sharedOk ? (isAr ? "تم نسخ الرابط" : "Link Copied") : (isAr ? "مشاركة الدعوة" : "Share")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
