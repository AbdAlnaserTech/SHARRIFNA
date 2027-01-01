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
  ArrowUp,
  ArrowDown,
  Navigation,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Globe,
  ShieldCheck,
  Lock,
  X,
  Eye,
  EyeOff,
  MapPin,
  Clock,
  Users,
  Bell,
  Plus,
  Trash2,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { SweetArrivalCookieStudio } from "./SweetArrivalCookieStudio";
import type { SavedCookieWish } from "./cookieStudioModel";

export type SaUsageMode = "full" | "announcement_only" | "reception_only";
export type SaGenderMode = "girl" | "boy" | "twins";
export type SaSectionKey =
  | "nameReveal"
  | "recipe"
  | "family"
  | "cookieStudio"
  | "countdown"
  | "hospitality"
  | "officialCard"
  | "location"
  | "rsvp";

export interface SaMenuItem {
  id: string;
  time: string;
  titleAr: string;
  titleEn: string;
}

export interface SaRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface SweetArrivalShowcaseProps {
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
  onRsvpConfirm?: (payload?: SaRsvpPayload) => void | Promise<void>;
  onCookieWishSubmit?: (wish: Omit<SavedCookieWish, "id" | "createdAt" | "favorite" | "bakerySpecVersion">) => Promise<void>;
}

const DEFAULT_MEDIA = {
  patisserieFacade: "/images/templates/newborn-sweet-arrival/01-patisserie-facade.webp",
  cakeDome: "/images/templates/newborn-sweet-arrival/02-cake-dome.webp",
  recipeFlatlay: "/images/templates/newborn-sweet-arrival/03-recipe-flatlay.webp",
  cookieStudioRef: "/images/templates/newborn-sweet-arrival/04-cookie-studio-ref.webp",
  hospitality: "/images/templates/newborn-sweet-arrival/05-hospitality.webp",
  invitationCard: "/images/templates/newborn-sweet-arrival/06-invitation-card.webp",
  finaleHall: "/images/templates/newborn-sweet-arrival/07-finale-hall.webp",
  familyPortrait: "/images/templates/newborn-sweet-arrival/08-family-portrait.webp",
  video: "/videos/themes/reel_sweet_arrival.mp4",
};

const DEFAULT_SECTION_ORDER: SaSectionKey[] = [
  "nameReveal",
  "recipe",
  "family",
  "cookieStudio",
  "countdown",
  "hospitality",
  "officialCard",
  "location",
  "rsvp",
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

export function SweetArrivalShowcase({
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
  onToggleLocale,
  onRsvpConfirm,
  onCookieWishSubmit,
}: SweetArrivalShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", fn);
    return () => mq.removeEventListener?.("change", fn);
  }, []);

  // Scene flow: opening -> video -> invitation
  const [stage, setStage] = useState<"opening" | "video" | "invitation">("opening");
  const [domeLiftPx, setDomeLiftPx] = useState(0);
  const [domeOpened, setDomeOpened] = useState(false);
  const dragRef = useRef<{ active: boolean; startY: number }>({ active: false, startY: 0 });

  // Video
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Editor
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"data" | "privacy" | "menu" | "layout">("data");

  const [usageMode, setUsageMode] = useState<SaUsageMode>("full");
  const [genderMode, setGenderMode] = useState<SaGenderMode>("girl");
  const [babyName, setBabyName] = useState("تالا");
  const [familyName, setFamilyName] = useState("عائلة آل قاسم");
  const [parentsNames, setParentsNames] = useState(hostsAr || "ريم وعمر");
  const [customGuestName, setCustomGuestName] = useState(guestNameProp || "");
  const [inviteText, setInviteText] = useState("الحمد لله على جميل عطاياه، وصلتنا أحلى من السكر فازدادت أيامنا حلاوة، ويسعدنا استقبالكم");
  const [parentsNote, setParentsNote] = useState("ملعقة من الفرح ورشة من الدعاء... واكتملت وصفتنا بقدومك.");
  const [customVenue, setCustomVenue] = useState(venueAr || "مخبز السعادة · فيلا حي النرجس");
  const [customCity, setCustomCity] = useState(cityAr || "الرياض");
  const [customAddress, setCustomAddress] = useState(addressAr || "حي النرجس، الرياض، المملكة العربية السعودية");
  const [customNotes, setCustomNotes] = useState(notesAr || "أهلاً بكم، مواقف الضيوف متوفرة.");
  const [customMapUrl, setCustomMapUrl] = useState(
    mapUrl || `https://maps.google.com/?q=${encodeURIComponent(venueAr || "Riyadh Saudi Arabia")}`
  );
  const [customDateIso, setCustomDateIso] = useState(eventDate || "2027-10-22T18:30:00+03:00");
  const [customTz, setCustomTz] = useState(timezone || "Asia/Riyadh");
  const [customClosing, setCustomClosing] = useState(closingMessageAr || "ازدادت أيامنا حلاوة\nواكتملت فرحتنا بوجودكم");

  // Privacy & Birth Vitals (hidden by default on live published invites!)
  const [hidePeoplePhotos, setHidePeoplePhotos] = useState(false);
  const [allowDefaultFamilyPhoto, setAllowDefaultFamilyPhoto] = useState(isPreview);
  const [showBirthVitals, setShowBirthVitals] = useState(isPreview);
  const [birthDateIso, setBirthDateIso] = useState("2027-10-10");
  const [birthTimeHm, setBirthTimeHm] = useState("11:20");
  const [birthWeight, setBirthWeight] = useState("3.3 كجم");
  const [birthHeight, setBirthHeight] = useState("50 سم");
  const [birthCity, setBirthCity] = useState("الرياض");

  // Editable & reorderable Patisserie Menu
  const [menu, setMenu] = useState<SaMenuItem[]>([
    { id: "m1", time: "06:30 م", titleAr: "موعد الاستقبال", titleEn: "Guest Welcome" },
    { id: "m2", time: "07:15 م", titleAr: "الضيافة والقهوة السعودية والحلويات", titleEn: "Saudi Coffee & Pastries" },
    { id: "m3", time: "08:30 م", titleAr: "توزيع الهدايا التذكارية", titleEn: "Favor Presentation" },
    { id: "m4", time: "09:45 م", titleAr: "الختام وتوديع الضيوف", titleEn: "Evening Farewell" },
  ]);
  const [newMenuTime, setNewMenuTime] = useState("");
  const [newMenuTitle, setNewMenuTitle] = useState("");

  // Cookie Wishes Tray
  const [cookieWishes, setCookieWishes] = useState<SavedCookieWish[]>(() =>
    isPreview
      ? [
          {
            id: "cw-seed-1",
            senderName: "خالة لين",
            message: "ألف مبروك قدوم أحلى من السكر، عسى أيامها كلها فرح وبركة.",
            design: {
              shape: "heart",
              icing: "butter",
              toppings: [
                { id: "s1", kind: "ring", x: 0, y: 0, scale: 1.1, color: "#FFF9EE" },
                { id: "s2", kind: "sugar_pearl", x: 0, y: 0, scale: 1.1, color: "#D7AF69" },
              ],
            },
            createdAt: "2027-10-12T10:00:00Z",
            favorite: true,
            bakerySpecVersion: "1.0",
          },
        ]
      : []
  );

  // Media overrides
  const [customImages, setCustomImages] = useState<Partial<Record<keyof typeof DEFAULT_MEDIA, string>>>(() =>
    customPhotoUrl ? { familyPortrait: customPhotoUrl } : {}
  );
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(heroVideoUrl || null);
  const blobUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const [sectionOrder, setSectionOrder] = useState<SaSectionKey[]>(DEFAULT_SECTION_ORDER);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // Countdown
  const [countdown, setCountdown] = useState(() => computeRemaining(customDateIso, customTz));
  useEffect(() => {
    const id = window.setInterval(() => setCountdown(computeRemaining(customDateIso, customTz)), 1000);
    return () => window.clearInterval(id);
  }, [customDateIso, customTz]);

  // RSVP (Counter Bell)
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [bellRing, setBellRing] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);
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
      patisserieFacade: customImages.patisserieFacade || DEFAULT_MEDIA.patisserieFacade,
      cakeDome: customImages.cakeDome || DEFAULT_MEDIA.cakeDome,
      recipeFlatlay: customImages.recipeFlatlay || DEFAULT_MEDIA.recipeFlatlay,
      cookieStudioRef: customImages.cookieStudioRef || DEFAULT_MEDIA.cookieStudioRef,
      hospitality: customImages.hospitality || DEFAULT_MEDIA.hospitality,
      invitationCard: customImages.invitationCard || DEFAULT_MEDIA.invitationCard,
      finaleHall: customImages.finaleHall || DEFAULT_MEDIA.finaleHall,
      familyPortrait: customImages.familyPortrait || DEFAULT_MEDIA.familyPortrait,
      video: customVideoUrl || DEFAULT_MEDIA.video,
    }),
    [customImages, customVideoUrl]
  );

  // Lift glass dome opening -> play video from 4.2s so cake dome shot isn't repeated
  const triggerDomeOpen = () => {
    if (domeOpened) return;
    if (reducedMotion) {
      setStage("invitation");
      return;
    }
    setDomeOpened(true);
    setDomeLiftPx(180);
    window.setTimeout(() => {
      setStage("video");
      setDomeOpened(false);
      setDomeLiftPx(0);
    }, 950);
  };

  const handleDomePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = { active: true, startY: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const handleDomePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active || domeOpened) return;
    const dy = Math.max(0, Math.min(180, dragRef.current.startY - e.clientY));
    setDomeLiftPx(dy);
    if (dy >= 52) {
      dragRef.current.active = false;
      triggerDomeOpen();
    }
  };
  const handleDomePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (domeLiftPx >= 36) triggerDomeOpen();
    else setDomeLiftPx(0);
  };

  useEffect(() => {
    if (stage !== "video") return;
    const v = videoRef.current;
    if (!v) return;
    const go = () => {
      if (v.currentTime < 3.5) {
        try {
          v.currentTime = 4.2;
        } catch {
          // ignore
        }
      }
      v.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    };
    if (v.readyState >= 1) go();
    else v.addEventListener("loadedmetadata", go, { once: true });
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
      v.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    }, 80);
  };

  const handleAddCookieWish = useCallback(
    async (payload: Omit<SavedCookieWish, "id" | "createdAt" | "favorite" | "bakerySpecVersion">) => {
      let persisted = false;
      if (onCookieWishSubmit) {
        await onCookieWishSubmit(payload);
        persisted = true;
      }
      setCookieWishes((prev) => [
        {
          id: `cw-${Date.now()}-${prev.length}`,
          ...payload,
          createdAt: new Date().toISOString(),
          favorite: false,
          bakerySpecVersion: "1.0",
        },
        ...prev,
      ]);
      return { persisted };
    },
    [onCookieWishSubmit]
  );

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || rsvpSubmitting) return;
    setRsvpSubmitting(true);
    try {
      const payload: SaRsvpPayload = {
        status: rsvpStatus,
        companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
        guestName: rsvpName.trim(),
        wish: rsvpWish.trim() || undefined,
      };
      if (onRsvpConfirm) {
        await onRsvpConfirm(payload);
        setBellRing(true);
        setRsvpMsg(isAr ? `شكراً ${rsvpName.trim()}، رنّ جرس المخبز بوصول تأكيدكم.` : `Thank you ${rsvpName.trim()}, reply received.`);
      } else {
        setBellRing(true);
        setRsvpMsg(
          isAr
            ? `معاينة محلية: ${rsvpName.trim()} — لا يتم الحفظ في الخادم دون رابط ضيف وقاعدة بيانات PostgreSQL.`
            : `Local preview for ${rsvpName.trim()} — server save requires a live guest token + PostgreSQL.`
        );
      }
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const moveSection = (key: SaSectionKey, delta: -1 | 1) => {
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

  const isSectionVisible = (key: SaSectionKey): boolean => {
    if (hiddenSections[key]) return false;
    if (usageMode === "announcement_only") {
      if (key === "countdown" || key === "rsvp" || key === "hospitality" || key === "officialCard") return false;
    }
    if (usageMode === "reception_only") {
      if (key === "recipe" || key === "family") return false;
    }
    return true;
  };

  const showFamilyPhoto =
    !hidePeoplePhotos &&
    (Boolean(customImages.familyPortrait) || allowDefaultFamilyPhoto);

  const genderLine =
    genderMode === "boy"
      ? isAr ? "وصلنا أحلى من السكر" : "Our sweetest baby boy arrived"
      : genderMode === "twins"
        ? isAr ? "وصلنا أحلى توأم" : "Our sweetest twins arrived"
        : isAr ? "وصلتنا أحلى من السكر" : "Our sweetest baby girl arrived";

  // ==========================================================
  // SCENE 01: LIFT THE GLASS CLOCHE DOME
  // ==========================================================
  if (stage === "opening") {
    return (
      <div
        dir={dir}
        data-testid="sa-opening"
        className="relative w-full min-h-[82vh] sm:min-h-[88vh] rounded-[28px] overflow-hidden bg-[#FCFAF4] text-[#684835] flex flex-col items-center justify-center shadow-2xl border border-[#A6BB91]/35"
      >
        <img
          src={resolvedMedia.cakeDome}
          alt={isAr ? "كعكة استقبال المولود تحت غطاء زجاجي" : "Newborn cake under glass cloche dome"}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FCFAF4]/35 via-transparent to-[#3B261A]/82" />

        {/* Interactive Liftable Glass Cloche Overlay */}
        <button
          type="button"
          data-testid="sa-lift-dome"
          onPointerDown={handleDomePointerDown}
          onPointerMove={handleDomePointerMove}
          onPointerUp={handleDomePointerUp}
          onClick={triggerDomeOpen}
          aria-label={isAr ? "ارفعي الغطاء الزجاجي لفتح الدعوة" : "Lift the glass dome to open invitation"}
          className="relative z-10 cursor-grab active:cursor-grabbing touch-none focus:outline-none transition-transform duration-700"
          style={{ transform: `translateY(${-domeLiftPx}px)`, opacity: domeOpened ? 0 : 1 }}
        >
          <svg viewBox="0 0 220 190" className="w-48 sm:w-60 h-auto drop-shadow-[0_10px_30px_rgba(255,244,222,0.55)]">
            <circle cx="110" cy="24" r="14" fill="rgba(255,255,255,0.45)" stroke="#FCFAF4" strokeWidth="2.5" />
            <path d="M32 162 C32 68, 188 68, 188 162 Z" fill="rgba(255,252,245,0.2)" stroke="#FCFAF4" strokeWidth="3" />
            <path d="M58 140 C62 96, 86 78, 102 74" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="4" strokeLinecap="round" />
            <line x1="22" y1="162" x2="198" y2="162" stroke="#F6D77B" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>

        <div className="relative z-10 text-center px-6 mt-2 space-y-2.5 max-w-lg text-[#FCFAF4]">
          <p className="text-[11px] font-bold tracking-[0.26em] text-[#F6D77B] uppercase">
            {isAr ? "مخبز السعادة · SWEET ARRIVAL" : "THE LITTLE PATISSERIE"}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold leading-snug" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
            {isAr ? "في بيتنا حلاوة جديدة" : "A sweet new blessing in our home"}
          </h1>
          <p className="text-sm text-[#FFF4DE]/90">
            {isAr ? "ارفعي الغطاء لتكتشفي المفاجأة" : "Lift the glass dome to discover the surprise"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button type="button" data-testid="sa-open-direct" onClick={triggerDomeOpen} className="rounded-full bg-[#F6D77B] px-6 py-2.5 text-sm font-bold text-[#684835] shadow-lg">
              {isAr ? "اكتشفي المفاجأة" : "Lift Dome"}
            </button>
            <button type="button" data-testid="sa-skip-intro" onClick={() => setStage("invitation")} className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF4DE]/55 bg-[#684835]/55 px-5 py-2.5 text-xs font-semibold text-[#FFF4DE]">
              <SkipForward className="w-3.5 h-3.5" /> {isAr ? "تخطي المقدمة" : "Skip Intro"}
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
      <div dir={dir} data-testid="sa-video" className="relative w-full min-h-[78vh] rounded-[28px] overflow-hidden bg-[#3B261A] border border-[#A6BB91]/35 shadow-2xl flex items-center justify-center">
        {!videoError ? (
          <video ref={videoRef} src={resolvedMedia.video} poster={resolvedMedia.finaleHall} playsInline muted={videoMuted} preload="metadata" onEnded={() => setStage("invitation")} onError={() => setVideoError(true)} className="w-full h-[78vh] max-h-[820px] object-cover" />
        ) : (
          <img src={resolvedMedia.finaleHall} alt={titleAr} className="w-full h-[78vh] max-h-[820px] object-cover" />
        )}
        <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) v.play().then(() => setVideoPlaying(true)).catch(() => {}); else { v.pause(); setVideoPlaying(false); } }} className="p-2.5 rounded-full bg-[#FFF4DE]/90 text-[#684835]">{videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</button>
            <button type="button" onClick={() => setVideoMuted((m) => !m)} className="p-2.5 rounded-full bg-[#FFF4DE]/90 text-[#684835]">{videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}</button>
            <button type="button" onClick={replayVideoFromStart} className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4DE]/90 px-3.5 py-2 text-xs font-semibold text-[#684835]"><RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة" : "Replay"}</button>
          </div>
          <button type="button" data-testid="sa-video-skip" onClick={() => setStage("invitation")} className="inline-flex items-center gap-1.5 rounded-full bg-[#F6D77B] px-5 py-2.5 text-xs font-bold text-[#684835]">
            <SkipForward className="w-4 h-4" /> {isAr ? "الدخول إلى المخبز" : "Enter Bakery"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // FULL PATISSERIE INVITATION
  // ==========================================================
  const renderSection = (key: SaSectionKey) => {
    if (!isSectionVisible(key)) return null;
    switch (key) {
      case "nameReveal":
        return (
          <section key="nameReveal" data-testid="sa-name-reveal" className="relative rounded-[28px] overflow-hidden border border-[#A6BB91]/35 shadow-2xl">
            <img src={resolvedMedia.patisserieFacade} alt={isAr ? "واجهة مخبز السعادة" : "Sweet Arrival patisserie facade"} className="w-full max-h-[680px] object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3D291C]/90 via-[#3D291C]/45 to-transparent p-7 sm:p-10 text-center text-[#FCFAF4] space-y-2">
              <p className="text-xs font-semibold text-[#F6D77B]">{genderLine}</p>
              <h2 data-testid="sa-baby-name" className="text-4xl sm:text-6xl font-bold text-[#FFF4DE]" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
                {babyName}
              </h2>
              <p className="text-sm text-[#FFF4DE]/90 max-w-md mx-auto">
                {isAr ? "الحمد لله على جميل عطاياه — فازدادت أيامنا حلاوة" : "Our days just grew sweeter with your arrival"}
              </p>
            </div>
          </section>
        );

      case "recipe":
        return (
          <section key="recipe" data-testid="sa-recipe" className="rounded-[28px] border border-[#A6BB91]/35 bg-[#FCFAF4] text-[#684835] overflow-hidden shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6">
                <img src={resolvedMedia.recipeFlatlay} alt={isAr ? "وصفة سعادتنا" : "Happiness recipe"} className="w-full h-full min-h-[300px] max-h-[520px] object-cover" />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.22em] text-[#7D9668] uppercase">{isAr ? "بطاقة الوصفة · RECIPE CARD" : "RECIPE OF HAPPINESS"}</p>
                  <h3 className="mt-1 text-3xl font-bold" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
                    {isAr ? "وصفة سعادتنا" : "Our Recipe of Joy"}
                  </h3>
                </div>
                {!showBirthVitals ? (
                  <p className="rounded-2xl border border-[#A6BB91]/35 bg-[#FFF4DE] p-5 text-xs flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#7D9668]" /> {isAr ? "معلومات الولادة الدقيقة مخفية حتى موافقة الوالدين." : "Exact birth details hidden until parent approval."}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {[
                      [isAr ? "اسم المولود" : "Baby Name", babyName],
                      [isAr ? "تاريخ الولادة" : "Date", birthDateIso],
                      [isAr ? "وقت الولادة" : "Time", birthTimeHm],
                      [isAr ? "الوزن" : "Weight", birthWeight],
                      [isAr ? "الطول" : "Length", birthHeight],
                      [isAr ? "المدينة" : "City", birthCity],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="rounded-xl border border-[#A6BB91]/30 bg-[#FFF4DE]/70 p-3">
                        <span className="block text-[10px] font-semibold text-[#7D9668]">{lbl}</span>
                        <span className="block text-sm font-bold text-[#684835] mt-0.5">{val}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-[#866855] border-s-2 border-[#EEA783] ps-3">{parentsNote}</p>
              </div>
            </div>
          </section>
        );

      case "family":
        return (
          <section key="family" data-testid="sa-family" className="rounded-[28px] border border-[#A6BB91]/35 bg-[#FFF4DE] text-[#684835] overflow-hidden shadow-xl">
            <div className={`grid grid-cols-1 ${showFamilyPhoto ? "lg:grid-cols-12" : ""}`}>
              {showFamilyPhoto && (
                <div className="lg:col-span-6 relative">
                  <img src={resolvedMedia.familyPortrait} alt={isAr ? "حكاية العائلة" : "Family portrait"} className="w-full h-full min-h-[320px] max-h-[520px] object-cover object-top" />
                  {!customImages.familyPortrait && isPreview && (
                    <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 rounded-full bg-[#684835]/90 px-3 py-1 text-[10px] text-[#FCFAF4]">
                      <Lock className="w-3 h-3 text-[#F6D77B]" /> {isAr ? "معاينة فقط — تُخفى تلقائياً عند النشر" : "Preview only — hidden on live publish"}
                    </span>
                  )}
                </div>
              )}
              <div className={`${showFamilyPhoto ? "lg:col-span-6" : "max-w-2xl mx-auto text-center"} p-8 sm:p-12 flex flex-col justify-center space-y-4`}>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#7D9668] uppercase">{isAr ? "حكاية العائلة" : "OUR FAMILY STORY"}</p>
                <p className="text-lg sm:text-xl leading-relaxed" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>“{parentsNote}”</p>
                <p className="text-xs font-bold text-[#EEA783]">— {parentsNames} · {familyName}</p>
              </div>
            </div>
          </section>
        );

      case "cookieStudio":
        return (
          <SweetArrivalCookieStudio
            key="cookieStudio"
            babyName={babyName}
            showBabyNameOnExport={showBirthVitals || isPreview}
            dateLabel={birthDateIso}
            isAr={isAr}
            isPreview={isPreview}
            refImageUrl={resolvedMedia.cookieStudioRef}
            wishes={cookieWishes}
            onAddWish={handleAddCookieWish}
            onToggleFavorite={(id) => setCookieWishes((prev) => prev.map((w) => (w.id === id ? { ...w, favorite: !w.favorite } : w)))}
            onDeleteWish={(id) => setCookieWishes((prev) => prev.filter((w) => w.id !== id))}
          />
        );

      case "countdown":
        return (
          <section key="countdown" data-testid="sa-countdown" className="rounded-[28px] border border-[#A6BB91]/35 bg-[#FCFAF4] text-[#684835] p-6 sm:p-10 text-center shadow-xl space-y-6">
            <div>
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#7D9668] uppercase">{isAr ? "عداد الاستقبال" : "COUNTDOWN"}</p>
              <h3 className="mt-1 text-2xl sm:text-3xl font-bold">
                {countdown.ended ? (isAr ? "أهلاً بكم اليوم في مخبز السعادة" : "Welcome today!") : (isAr ? "أربعة أكواب كب كيك تعدّ لحظة اللقاء" : "Sweet Countdown")}
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {[
                { id: "d", val: countdown.days, frosting: "#A6BB91", ar: "الأيام", en: "Days" },
                { id: "h", val: countdown.hours, frosting: "#EEA783", ar: "الساعات", en: "Hours" },
                { id: "m", val: countdown.minutes, frosting: "#F6D77B", ar: "الدقائق", en: "Minutes" },
                { id: "s", val: countdown.seconds, frosting: "#F3CFD3", ar: "الثواني", en: "Seconds" },
              ].map((cup) => (
                <div key={cup.id} className="flex flex-col items-center">
                  {/* Frosting cap + chocolate plaque digit */}
                  <div className="w-24 sm:w-28 h-16 rounded-t-full border-2 border-[#FFF4DE] flex items-center justify-center shadow" style={{ backgroundColor: cup.frosting }}>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#684835] text-[#FFF4DE] text-xl font-bold tabular-nums shadow">
                      {String(cup.val).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="w-20 sm:w-24 py-2 rounded-b-xl bg-[#FFF4DE] border border-[#DFCAA4] text-[11px] font-bold text-[#684835]">
                    {isAr ? cup.ar : cup.en}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#866855]">{countdown.formatted} ({customTz})</p>
          </section>
        );

      case "hospitality":
        return (
          <section key="hospitality" data-testid="sa-hospitality" className="rounded-[28px] border border-[#A6BB91]/35 bg-[#FFF4DE] text-[#684835] overflow-hidden shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <img src={resolvedMedia.hospitality} alt={isAr ? "الضيافة وبرنامج الاحتفال" : "Patisserie hospitality"} className="w-full h-full min-h-[280px] max-h-[460px] object-cover" />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4 flex flex-col justify-center">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#7D9668] uppercase">{isAr ? "قائمة المخبز والضيافة" : "PATISSERIE MENU"}</p>
                <h3 className="text-2xl font-bold">{isAr ? "برنامج الاستقبال" : "Reception Menu"}</h3>
                <div className="space-y-2">
                  {menu.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#A6BB91]/35 bg-[#FCFAF4] px-3.5 py-2.5 text-xs">
                      <span className="font-semibold">{isAr ? item.titleAr : item.titleEn}</span>
                      <span className="font-bold text-[#7D9668] inline-flex items-center gap-1 tabular-nums"><Clock className="w-3.5 h-3.5" /> {item.time}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#866855]">{isAr ? "الصور توضيحية — الحلويات والخدمات المادية غير مشمولة بالدعوة الرقمية." : "Illustrative imagery — physical sweets & services are not included."}</p>
              </div>
            </div>
          </section>
        );

      case "officialCard":
        return (
          <section key="officialCard" data-testid="sa-official-card" className="flex justify-center">
            <div className="relative w-full max-w-[540px] rounded-[24px] overflow-hidden shadow-2xl border border-[#A6BB91]/35">
              <img src={resolvedMedia.invitationCard} alt={isAr ? "بطاقة الدعوة الرسمية" : "Official invitation card"} className="w-full h-auto block" />
              <div className="absolute inset-x-[23%] inset-y-[28%] flex flex-col items-center justify-center text-center text-[#684835] p-2 overflow-hidden">
                {customGuestName.trim() && (
                  <p className="text-[10px] sm:text-xs font-bold text-[#7D9668] mb-1 break-words">{isAr ? `إلى ${customGuestName}` : `Dear ${customGuestName}`}</p>
                )}
                <h4 className="text-2xl sm:text-4xl font-bold text-[#684835] break-words" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>{babyName}</h4>
                <p className="text-[10px] sm:text-xs leading-relaxed mt-1.5 line-clamp-3 break-words">{inviteText}</p>
                <div className="mt-2.5 pt-2 border-t border-[#A6BB91]/40 w-full space-y-0.5 text-[10px] sm:text-[11px]">
                  <p className="font-bold">{countdown.formatted}</p>
                  <p className="text-[#7D9668]">{[customVenue, customCity].filter(Boolean).join(" · ")}</p>
                  {familyName && <p>{familyName}</p>}
                </div>
              </div>
            </div>
          </section>
        );

      case "location":
        return (
          <section key="location" data-testid="sa-location" className="rounded-[28px] border border-[#A6BB91]/35 bg-[#FCFAF4] text-[#684835] p-6 sm:p-9 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#7D9668] uppercase">{isAr ? "موقع المخبز" : "VENUE"}</p>
              <h3 className="text-2xl font-bold">{customVenue}</h3>
              <p className="text-xs sm:text-sm text-[#866855] flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#EEA783]" /> {customAddress}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a href={customMapUrl} target="_blank" rel="noreferrer" data-testid="sa-maps-link" className="inline-flex items-center gap-1.5 rounded-full bg-[#684835] px-4 py-2 text-xs font-bold text-[#FCFAF4]">
                <Navigation className="w-3.5 h-3.5" /> {isAr ? "خرائط Google" : "Google Maps"}
              </a>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(customAddress).catch(() => {}); setCopiedAddr(true); window.setTimeout(() => setCopiedAddr(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#684835]/35 px-4 py-2 text-xs font-semibold">
                {copiedAddr ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}
              </button>
              <AddToCalendar
                title={isAr ? `استقبال ${babyName} — مخبز السعادة` : `${babyName} — Sweet Arrival`}
                description={inviteText}
                location={customAddress}
                startDateTime={customDateIso}
                primaryColor="#A6BB91"
              />
            </div>
          </section>
        );

      case "rsvp":
        return (
          <section key="rsvp" data-testid="sa-rsvp" className="rounded-[28px] border border-[#A6BB91]/35 bg-[#FFF4DE] text-[#684835] p-6 sm:p-10 shadow-xl">
            <div className="max-w-xl mx-auto space-y-4">
              <div className="text-center space-y-2">
                <div className={`w-14 h-14 mx-auto rounded-full border-2 flex items-center justify-center transition ${
                  bellRing ? "bg-[#F6D77B] border-[#684835] scale-110 shadow-lg" : "bg-[#FCFAF4] border-[#A6BB91]"
                }`}>
                  <Bell className="w-6 h-6 text-[#684835]" />
                </div>
                <h3 className="text-2xl font-bold">{isAr ? "جرس الاستقبال · تأكيد الحضور" : "Counter Bell RSVP"}</h3>
                <p className="text-xs text-[#866855]">{isAr ? "تأكيد الحضور مستقل عن تصميم الكوكيز." : "RSVP is completely separate from the cookie studio."}</p>
              </div>
              <form onSubmit={handleRsvpSubmit} className="space-y-3 bg-[#FCFAF4] border border-[#A6BB91]/35 rounded-2xl p-5">
                <input required type="text" data-testid="sa-rsvp-name" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسم المدعو الكريم" : "Guest Name"} className="w-full rounded-xl border border-[#A6BB91]/45 px-3.5 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => setRsvpStatus("CONFIRMED")} className={`rounded-xl border py-2.5 text-xs font-bold ${rsvpStatus === "CONFIRMED" ? "bg-[#684835] text-[#FCFAF4]" : "border-[#A6BB91]/45"}`}>{isAr ? "تأكيد الحضور" : "Attending"}</button>
                  <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`rounded-xl border py-2.5 text-xs font-bold ${rsvpStatus === "DECLINED" ? "bg-[#EEA783] text-white" : "border-[#A6BB91]/45"}`}>{isAr ? "اعتذار" : "Decline"}</button>
                </div>
                {rsvpStatus === "CONFIRMED" && (
                  <label className="flex items-center justify-between text-xs rounded-xl border border-[#A6BB91]/30 px-3.5 py-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold"><Users className="w-3.5 h-3.5 text-[#7D9668]" /> {isAr ? "المرافقون" : "Companions"}</span>
                    <select value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Number(e.target.value))} className="border rounded px-2 py-1">{[0,1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}</select>
                  </label>
                )}
                <textarea rows={2} value={rsvpWish} onChange={(e) => setRsvpWish(e.target.value)} placeholder={isAr ? "رسالة اختيارية..." : "Optional note..."} className="w-full rounded-xl border border-[#A6BB91]/45 px-3.5 py-2 text-xs" />
                <button type="submit" disabled={rsvpSubmitting} data-testid="sa-rsvp-submit" className="w-full rounded-full bg-[#684835] py-3 text-sm font-bold text-[#FCFAF4]">{rsvpSubmitting ? (isAr ? "جارٍ الحفظ..." : "Saving...") : (isAr ? "اضغط جرس التأكيد" : "Ring Bell & Confirm")}</button>
                {rsvpMsg && (
                  <div data-testid="sa-rsvp-confirmed" className="rounded-xl border border-[#A6BB91] bg-[#A6BB91]/20 p-3 text-xs text-[#3E4F33] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> <span>{rsvpMsg}</span>
                  </div>
                )}
              </form>
            </div>
          </section>
        );
    }
  };

  return (
    <div dir={dir} data-testid="sa-invitation" className="w-full space-y-8 pb-12">
      <div className="rounded-2xl border border-[#A6BB91]/35 bg-[#FCFAF4]/95 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[#684835] shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#A6BB91]" />
          <span className="text-sm font-bold">{isAr ? titleAr || "مخبز السعادة" : titleEn || "Sweet Arrival"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={replayVideoFromStart} className="inline-flex items-center gap-1.5 rounded-full border border-[#684835]/30 px-3 py-1.5 text-xs font-semibold"><Play className="w-3.5 h-3.5" /> {isAr ? "الفيديو" : "Film"}</button>
          <button type="button" onClick={() => { const next = isAr ? "en" : "ar"; setLocale(next); onToggleLocale?.(next); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#684835]/30 px-3 py-1.5 text-xs font-semibold"><Globe className="w-3.5 h-3.5" /> {isAr ? "English" : "العربية"}</button>
          <button type="button" data-testid="sa-editor-toggle" onClick={() => setEditorOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-full bg-[#684835] px-3.5 py-1.5 text-xs font-bold text-[#FCFAF4]"><SlidersHorizontal className="w-3.5 h-3.5" /> {isAr ? "تخصيص" : "Customize"}</button>
        </div>
      </div>

      {editorOpen && (
        <div data-testid="sa-editor" className="rounded-[24px] border border-[#A6BB91]/45 bg-[#FCFAF4] text-[#684835] p-5 shadow-xl space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">{isAr ? "محرر مخبز السعادة" : "Sweet Arrival Editor"}</h4>
            <button type="button" onClick={() => setEditorOpen(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex flex-wrap gap-2 border-b border-[#A6BB91]/25 pb-2.5">
            {([["data", "البيانات"], ["privacy", "الخصوصية والوسائط"], ["menu", "قائمة المخبز"], ["layout", "الأوضاع والأقسام"]] as const).map(([id, ar]) => (
              <button key={id} type="button" onClick={() => setEditorTab(id)} className={`px-3.5 py-1.5 rounded-full font-semibold ${editorTab === id ? "bg-[#684835] text-[#FCFAF4]" : "bg-[#FFF4DE] text-[#684835]"}`}>{ar}</button>
            ))}
          </div>
          {editorTab === "data" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <input type="text" data-testid="sa-input-babyname" value={babyName} onChange={(e) => setBabyName(e.target.value)} placeholder={isAr ? "اسم المولود" : "Baby Name"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2" />
              <select value={genderMode} onChange={(e) => setGenderMode(e.target.value as SaGenderMode)} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2"><option value="girl">{isAr ? "مولودة" : "Girl"}</option><option value="boy">{isAr ? "مولود" : "Boy"}</option><option value="twins">{isAr ? "توأم" : "Twins"}</option></select>
              <input type="text" value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder={isAr ? "اسم العائلة" : "Family"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2" />
              <input type="text" value={parentsNames} onChange={(e) => setParentsNames(e.target.value)} placeholder={isAr ? "الوالدان" : "Parents"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2" />
              <input type="text" value={birthWeight} onChange={(e) => setBirthWeight(e.target.value)} placeholder={isAr ? "الوزن" : "Weight"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2" />
              <input type="text" value={birthHeight} onChange={(e) => setBirthHeight(e.target.value)} placeholder={isAr ? "الطول" : "Length"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2" />
              <input type="text" value={customVenue} onChange={(e) => setCustomVenue(e.target.value)} placeholder={isAr ? "المكان" : "Venue"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2" />
              <input type="text" value={inviteText} onChange={(e) => setInviteText(e.target.value)} placeholder={isAr ? "نص الدعوة" : "Invite text"} className="rounded-lg border border-[#A6BB91]/45 bg-white px-3 py-2 sm:col-span-2" />
            </div>
          )}
          {editorTab === "privacy" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold"><input type="checkbox" checked={hidePeoplePhotos} onChange={(e) => setHidePeoplePhotos(e.target.checked)} /><ShieldCheck className="w-3.5 h-3.5 text-[#7D9668]" /> {isAr ? "وضع بدون صور أشخاص" : "Hide people photos"}</label>
                <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={allowDefaultFamilyPhoto} onChange={(e) => setAllowDefaultFamilyPhoto(e.target.checked)} /> {isAr ? "السماح بصورة العائلة الافتراضية" : "Allow default family photo"}</label>
                <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={showBirthVitals} onChange={(e) => setShowBirthVitals(e.target.checked)} /> {isAr ? "إظهار معلومات الولادة الدقيقة" : "Show exact birth details"}</label>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#A6BB91] bg-white px-3.5 py-2 cursor-pointer"><Upload className="w-3.5 h-3.5" /> {isAr ? "رفع صورة العائلة" : "Upload Family Photo"}<input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload("familyPortrait", e.target.files?.[0] || null)} /></label>
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#A6BB91] bg-white px-3.5 py-2 cursor-pointer"><Upload className="w-3.5 h-3.5" /> {isAr ? "رفع فيديو (معاينة محلية)" : "Upload Video"}<input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0] || null)} /></label>
              </div>
            </div>
          )}
          {editorTab === "menu" && (
            <div className="space-y-2.5">
              {menu.map((m) => (
                <div key={m.id} className="flex items-center justify-between bg-white rounded-lg border px-3 py-2">
                  <span><b>{m.time}</b> — {isAr ? m.titleAr : m.titleEn}</span>
                  <button type="button" onClick={() => setMenu((prev) => prev.filter((x) => x.id !== m.id))} className="text-rose-700"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <input type="text" placeholder={isAr ? "الوقت" : "Time"} value={newMenuTime} onChange={(e) => setNewMenuTime(e.target.value)} className="rounded-lg border px-3 py-1.5 w-28" />
                <input type="text" placeholder={isAr ? "بند البرنامج" : "Item title"} value={newMenuTitle} onChange={(e) => setNewMenuTitle(e.target.value)} className="rounded-lg border px-3 py-1.5 flex-1" />
                <button type="button" onClick={() => { if (!newMenuTitle.trim()) return; setMenu((prev) => [...prev, { id: `m-${Date.now()}`, time: newMenuTime || "08:00 م", titleAr: newMenuTitle, titleEn: newMenuTitle }]); setNewMenuTime(""); setNewMenuTitle(""); }} className="inline-flex items-center gap-1 rounded-full bg-[#684835] text-white px-3.5 py-1.5 font-bold"><Plus className="w-3.5 h-3.5" /> {isAr ? "إضافة" : "Add"}</button>
              </div>
            </div>
          )}
          {editorTab === "layout" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(["full", "announcement_only", "reception_only"] as SaUsageMode[]).map((m) => (
                  <button key={m} type="button" onClick={() => setUsageMode(m)} className={`px-3.5 py-1.5 rounded-full border font-bold ${usageMode === m ? "bg-[#684835] text-[#FCFAF4]" : "bg-white text-[#684835]"}`}>
                    {m === "full" ? (isAr ? "بشارة مع استقبال" : "Full") : m === "announcement_only" ? (isAr ? "بشارة فقط" : "Announcement") : (isAr ? "استقبال فقط" : "Reception")}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sectionOrder.map((sec, idx) => (
                  <div key={sec} className="flex items-center justify-between bg-white rounded-lg border px-3 py-1.5">
                    <span className={hiddenSections[sec] ? "line-through opacity-50" : "font-semibold"}>{sec}</span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => moveSection(sec, -1)} disabled={idx === 0}><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveSection(sec, 1)} disabled={idx === sectionOrder.length - 1}><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => setHiddenSections((p) => ({ ...p, [sec]: !p[sec] }))}>{hiddenSections[sec] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-8">{sectionOrder.map((k) => renderSection(k))}</div>

      {/* Finale */}
      <section data-testid="sa-finale" className="relative rounded-[28px] overflow-hidden border border-[#A6BB91]/35 bg-[#3D291C] min-h-[440px] flex items-end shadow-2xl">
        <img src={resolvedMedia.finaleHall} alt={isAr ? "واجهة مخبز السعادة والضيافة مساءً" : "Evening patisserie reception finale"} className="absolute inset-0 w-full h-full object-cover opacity-82" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3D291C]/92 via-[#3D291C]/40 to-transparent" />
        <div className="relative z-10 w-full p-8 sm:p-12 text-center text-[#FCFAF4] space-y-3">
          <p className="text-[11px] font-bold tracking-[0.24em] text-[#F6D77B] uppercase">{isAr ? "ختام الحكاية" : "FINALE"}</p>
          <h3 className="text-3xl sm:text-5xl font-bold whitespace-pre-line leading-snug" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
            {isAr ? customClosing : closingMessageEn || "Our days grew sweeter\nAnd our joy is complete with you"}
          </h3>
          <p className="text-2xl font-bold text-[#F6D77B]">{babyName}</p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setStage("opening")} className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF4DE]/50 px-5 py-2.5 text-xs font-semibold"><RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة المشاهدة" : "Replay"}</button>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(typeof window !== "undefined" ? window.location.href : "").catch(() => {}); setSharedOk(true); window.setTimeout(() => setSharedOk(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-full bg-[#F6D77B] px-5 py-2.5 text-xs font-bold text-[#684835]">
              {sharedOk ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />} {sharedOk ? (isAr ? "تم نسخ الرابط" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
