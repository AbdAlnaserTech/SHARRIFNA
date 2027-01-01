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
  Lock,
  X,
  Eye,
  EyeOff,
  MapPin,
  Clock,
  Users,
  Plus,
  Trash2,
  BookOpen,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { LittleSafariFamilyTree } from "./LittleSafariFamilyTree";
import type {
  FamilyBranchKey,
  FamilyJoinRequest,
  FamilyMember,
} from "./familyTreeModel";

export type LsUsageMode = "full" | "announcement_only" | "reception_only";
export type LsGenderMode = "boy" | "girl" | "twins";
export type LsSectionKey =
  | "nameReveal"
  | "familyTree"
  | "storyBook"
  | "rings"
  | "album"
  | "countdown"
  | "hospitality"
  | "officialCard"
  | "location"
  | "rsvp";

export interface LsProgramItem {
  id: string;
  time: string;
  titleAr: string;
  titleEn: string;
}

export interface LsAlbumPhoto {
  id: string;
  src: string;
  caption: string;
}

export interface LsRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface LittleSafariShowcaseProps {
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
  onRsvpConfirm?: (payload?: LsRsvpPayload) => void | Promise<void>;
}

const DEFAULT_MEDIA = {
  courtyardWide: "/images/templates/newborn-little-safari/01-courtyard-wide.jpg",
  oliveTree: "/images/templates/newborn-little-safari/02-olive-tree.jpg",
  nursery: "/images/templates/newborn-little-safari/03-nursery.jpg",
  safariStage: "/images/templates/newborn-little-safari/04-safari-stage.jpg",
  hospitality: "/images/templates/newborn-little-safari/05-hospitality.jpg",
  invitationCard: "/images/templates/newborn-little-safari/06-invitation-card.jpg",
  video: "/videos/themes/reel_little_safari.mp4",
};

const DEFAULT_SECTION_ORDER: LsSectionKey[] = [
  "nameReveal",
  "familyTree",
  "storyBook",
  "rings",
  "album",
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

export function LittleSafariShowcase({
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
}: LittleSafariShowcaseProps) {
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

  // Scene progression
  const [stage, setStage] = useState<"opening" | "video" | "invitation">("opening");
  const [seedPhase, setSeedPhase] = useState<0 | 1 | 2>(0);

  // Video
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Editor
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"data" | "story" | "privacy" | "layout">("data");

  const [usageMode, setUsageMode] = useState<LsUsageMode>("full");
  const [genderMode, setGenderMode] = useState<LsGenderMode>("boy");
  const [babyName, setBabyName] = useState("عبدالله");
  const [familyName, setFamilyName] = useState("عائلة آل عبدالله");
  const [parentsNames, setParentsNames] = useState(hostsAr || "تركي وسارة");
  const [customGuestName, setCustomGuestName] = useState(guestNameProp || "");
  const [inviteText, setInviteText] = useState("الحمد لله الذي أكرمنا بتمام نعمته، أثمرت شجرة عائلتنا بقدوم صغيرنا ويسعدنا لقاؤكم");
  const [parentsNote, setParentsNote] = useState("بمحبتكم ودعائكم تنمو جذورنا وتزهر أيامنا.");
  const [customVenue, setCustomVenue] = useState(venueAr || "حديقة الزيتون · الرياض");
  const [customCity, setCustomCity] = useState(cityAr || "الرياض");
  const [customAddress, setCustomAddress] = useState(addressAr || "الرياض، المملكة العربية السعودية");
  const [customNotes, setCustomNotes] = useState(notesAr || "أجواء خارجية مسائية لطيفة.");
  const [customMapUrl, setCustomMapUrl] = useState(
    mapUrl || `https://maps.google.com/?q=${encodeURIComponent(venueAr || "Riyadh Saudi Arabia")}`
  );
  const [customDateIso, setCustomDateIso] = useState(eventDate || "2027-11-12T18:30:00+03:00");
  const [customTz, setCustomTz] = useState(timezone || "Asia/Riyadh");
  const [customClosing, setCustomClosing] = useState(closingMessageAr || "جذورنا محبة\nوفرحتنا تكبر بوجودكم");

  // Privacy & Birth Vitals (hidden by default in published mode!)
  const [hidePeoplePhotos, setHidePeoplePhotos] = useState(false);
  const [showBirthVitals, setShowBirthVitals] = useState(isPreview);
  const [showStoryBook, setShowStoryBook] = useState(true);
  const [showAlbum, setShowAlbum] = useState(true);
  const [birthDateIso, setBirthDateIso] = useState("2027-10-28");
  const [birthTimeHm, setBirthTimeHm] = useState("19:05");
  const [birthWeight, setBirthWeight] = useState("3.4 كجم");
  const [birthHeight, setBirthHeight] = useState("51 سم");
  const [birthCity, setBirthCity] = useState("الرياض");
  const [activeRingId, setActiveRingId] = useState("date");

  // Story of My Name (strictly client-entered — zero invented meanings!)
  const [storyPages, setStoryPages] = useState([
    { key: "meaning", titleAr: "معنى اسم المولود", titleEn: "Name Meaning", text: "" },
    { key: "reason", titleAr: "سبب اختيار الاسم", titleEn: "Why We Chose It", text: "" },
    { key: "chosenBy", titleAr: "من اختار الاسم", titleEn: "Who Chose It", text: "" },
    { key: "quote", titleAr: "عبارة خاصة بالمولود", titleEn: "Special Note", text: "" },
    { key: "wish", titleAr: "أمنية للمستقبل", titleEn: "Wish for the Future", text: "" },
  ]);
  const [storyPageIdx, setStoryPageIdx] = useState(0);

  // Interactive Family Tree state (5 preview members; zero auto-approved guests!)
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() =>
    isPreview
      ? [
          { id: "fm1", firstName: "الجد محمد", relationLabelAr: "الجد", relationLabelEn: "Grandfather", branch: "grandparents", approved: true, includeInExport: true },
          { id: "fm2", firstName: "الجدة فاطمة", relationLabelAr: "الجدة", relationLabelEn: "Grandmother", branch: "grandparents", approved: true, includeInExport: true },
          { id: "fm3", firstName: "تركي", relationLabelAr: "الأب", relationLabelEn: "Father", branch: "parents", approved: true, includeInExport: true },
          { id: "fm4", firstName: "سارة", relationLabelAr: "الأم", relationLabelEn: "Mother", branch: "parents", approved: true, includeInExport: true },
          { id: "fm5", firstName: "أبو فهد", relationLabelAr: "صديق العائلة", relationLabelEn: "Family Friend", branch: "friends", approved: true, includeInExport: false },
        ]
      : []
  );
  const [pendingRequests, setPendingRequests] = useState<FamilyJoinRequest[]>([]);

  // Family Album (empty by default on live published invites; user uploads own photos!)
  const [albumPhotos, setAlbumPhotos] = useState<LsAlbumPhoto[]>([]);
  const [favorPhotoUrl, setFavorPhotoUrl] = useState<string | null>(null);

  // Hospitality program
  const [program, setProgram] = useState<LsProgramItem[]>([
    { id: "p1", time: "06:30 م", titleAr: "استقبال الضيوف والقهوة السعودية", titleEn: "Welcome & Saudi Coffee" },
    { id: "p2", time: "07:30 م", titleAr: "ضيافة السفاري والحلويات", titleEn: "Safari Hospitality & Sweets" },
    { id: "p3", time: "08:45 م", titleAr: "توزيع الهدايا التذكارية", titleEn: "Favor Presentation" },
  ]);
  const [newProgTime, setNewProgTime] = useState("");
  const [newProgTitle, setNewProgTitle] = useState("");

  // Media overrides
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(heroVideoUrl || null);
  const blobUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);
  useEffect(() => {
    if (customPhotoUrl) {
      setAlbumPhotos((prev) =>
        prev.length === 0 ? [{ id: "custom-init", src: customPhotoUrl, caption: "" }] : prev
      );
    }
  }, [customPhotoUrl]);

  const [sectionOrder, setSectionOrder] = useState<LsSectionKey[]>(DEFAULT_SECTION_ORDER);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // Countdown
  const [countdown, setCountdown] = useState(() => computeRemaining(customDateIso, customTz));
  useEffect(() => {
    const id = window.setInterval(() => setCountdown(computeRemaining(customDateIso, customTz)), 1000);
    return () => window.clearInterval(id);
  }, [customDateIso, customTz]);

  // RSVP (strictly separate from Family Tree!)
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [branchSprouted, setBranchSprouted] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [sharedOk, setSharedOk] = useState(false);

  const handlePlantSeed = () => {
    if (seedPhase > 0) return;
    if (reducedMotion) {
      setStage("invitation");
      return;
    }
    setSeedPhase(1);
    window.setTimeout(() => setSeedPhase(2), 550);
    window.setTimeout(() => {
      setStage("video");
      setSeedPhase(0);
    }, 1450);
  };

  useEffect(() => {
    if (stage !== "video") return;
    const v = videoRef.current;
    if (!v) return;
    const go = () => {
      if (v.currentTime < 1.2) {
        try { v.currentTime = 1.8; } catch {}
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
      try { v.currentTime = 0; } catch {}
      v.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    }, 80);
  };

  const handleAlbumUpload = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    setAlbumPhotos((prev) => [...prev, { id: `ph-${Date.now()}`, src: url, caption: "" }]);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || rsvpSubmitting) return;
    setRsvpSubmitting(true);
    try {
      const payload: LsRsvpPayload = {
        status: rsvpStatus,
        companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
        guestName: rsvpName.trim(),
        wish: rsvpWish.trim() || undefined,
      };
      if (onRsvpConfirm) {
        await onRsvpConfirm(payload);
        setBranchSprouted(true);
        setRsvpMsg(isAr ? `شكراً ${rsvpName.trim()}، نبتت ورقة امتنان بتأكيدكم.` : `Thank you ${rsvpName.trim()}.`);
      } else {
        setBranchSprouted(true);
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

  const moveSection = (key: LsSectionKey, delta: -1 | 1) => {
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

  const isSectionVisible = (key: LsSectionKey): boolean => {
    if (hiddenSections[key]) return false;
    if (key === "storyBook" && !showStoryBook) return false;
    if (key === "album" && (!showAlbum || hidePeoplePhotos)) return false;
    if (usageMode === "announcement_only") {
      if (key === "countdown" || key === "rsvp" || key === "hospitality" || key === "officialCard") return false;
    }
    if (usageMode === "reception_only") {
      if (key === "rings" || key === "storyBook") return false;
    }
    return true;
  };

  const growthRings = [
    { id: "date", labelAr: "تاريخ الولادة", labelEn: "Birth Date", val: birthDateIso },
    { id: "time", labelAr: "ساعة الولادة", labelEn: "Birth Time", val: birthTimeHm },
    { id: "weight", labelAr: "الوزن", labelEn: "Weight", val: birthWeight },
    { id: "height", labelAr: "الطول", labelEn: "Length", val: birthHeight },
    { id: "city", labelAr: "مدينة الولادة", labelEn: "City", val: birthCity },
    { id: "note", labelAr: "رسالة الوالدين", labelEn: "Parents' Note", val: parentsNote },
  ];
  const activeRing = growthRings.find((r) => r.id === activeRingId) ?? growthRings[0]!;
  const currentStoryPage = storyPages[storyPageIdx] ?? storyPages[0]!;

  const genderLine =
    genderMode === "girl"
      ? isAr ? "أثمرت شجرة عائلتنا بقدوم صغيرتنا" : "Our family tree blossomed with our baby girl"
      : genderMode === "twins"
        ? isAr ? "أثمرت شجرة عائلتنا بقدوم توأمنا" : "Our family tree blossomed with twins"
        : isAr ? "أثمرت شجرة عائلتنا بقدوم صغيرنا" : "Our family tree blossomed with our baby boy";

  // ==========================================================
  // SCENE 01: THE FIRST SEED
  // ==========================================================
  if (stage === "opening") {
    return (
      <div
        dir={dir}
        data-testid="ls-opening"
        className="relative w-full min-h-[82vh] sm:min-h-[88vh] rounded-[28px] overflow-hidden bg-[#2E2016] text-[#F8F3E7] flex flex-col items-center justify-center shadow-2xl border border-[#87966C]/35"
      >
        <img
          src={DEFAULT_MEDIA.oliveTree}
          alt={isAr ? "شجرة الزيتون المضيئة" : "Illuminated ancient olive tree"}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
            seedPhase >= 2 ? "opacity-70 scale-[1.03]" : "opacity-22"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2E2016]/85 via-[#244D38]/35 to-[#2E2016]/90" />

        {/* Interactive Seed → Roots → Olive Sprout SVG */}
        <button
          type="button"
          data-testid="ls-plant-seed"
          onClick={handlePlantSeed}
          aria-label={isAr ? "ازرع بذرة الفرح لفتح الدعوة" : "Plant the seed of joy to open invitation"}
          className="relative z-10 flex flex-col items-center focus:outline-none group"
        >
          <svg viewBox="0 0 220 210" className="w-48 sm:w-56 h-auto">
            {/* Soil horizon */}
            <path d="M24 118 Q110 104 196 118 L196 196 L24 196 Z" fill="#4B3221" opacity="0.88" />
            <line x1="24" y1="118" x2="196" y2="118" stroke="#D7BE95" strokeOpacity="0.45" strokeWidth="2" />

            {/* Growing Roots */}
            <g stroke="#D7BE95" strokeWidth="2.5" fill="none" strokeLinecap="round" style={{ opacity: seedPhase >= 1 ? 1 : 0.15, transition: "opacity 700ms ease" }}>
              <path d="M110 120 Q106 150 82 178" />
              <path d="M110 120 Q114 152 138 176" />
              <path d="M110 126 Q92 146 62 162" />
              <path d="M110 126 Q132 146 158 164" />
            </g>

            {/* Sprouting Green Olive Branch */}
            <g style={{ transformOrigin: "110px 118px", transform: seedPhase >= 2 ? "scaleY(1)" : "scaleY(0.1)", opacity: seedPhase >= 2 ? 1 : 0, transition: "all 700ms ease" }}>
              <path d="M110 118 Q108 72 110 34" stroke="#87966C" strokeWidth="4" fill="none" strokeLinecap="round" />
              <ellipse cx="92" cy="78" rx="18" ry="7" transform="rotate(-28 92 78)" fill="#87966C" />
              <ellipse cx="128" cy="68" rx="18" ry="7" transform="rotate(28 128 68)" fill="#244D38" />
              <ellipse cx="96" cy="50" rx="15" ry="6" transform="rotate(-34 96 50)" fill="#87966C" />
              <ellipse cx="124" cy="42" rx="15" ry="6" transform="rotate(34 124 42)" fill="#D7BE95" />
            </g>

            {/* Seed descending into soil */}
            <ellipse
              cx="110"
              cy={seedPhase >= 1 ? 124 : 98}
              rx="14"
              ry="19"
              fill="#BD7047"
              stroke="#F8F3E7"
              strokeWidth="2"
              className="transition-all duration-700 group-hover:scale-105"
            />
          </svg>
        </button>

        <div className="relative z-10 text-center px-6 mt-2 space-y-3 max-w-lg">
          <p className="text-[11px] font-bold tracking-[0.26em] text-[#D7BE95] uppercase">
            {isAr ? "جذور المحبة · LITTLE SAFARI" : "ROOTS OF LOVE"}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#F8F3E7] leading-snug" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
            {isAr ? "لكل حكاية جذور" : "Every story has roots"}
            <span className="block text-[#D7BE95] mt-1">
              {isAr ? "واليوم نبت في عائلتنا فرح جديد" : "And today a new joy blossomed"}
            </span>
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button type="button" data-testid="ls-open-direct" onClick={handlePlantSeed} className="rounded-full bg-[#87966C] px-6 py-2.5 text-sm font-bold text-[#F8F3E7] shadow-lg">
              {isAr ? "ازرع بذرة الفرح" : "Plant the Seed"}
            </button>
            <button type="button" data-testid="ls-skip-intro" onClick={() => setStage("invitation")} className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F3E7]/45 px-5 py-2.5 text-xs font-semibold text-[#F8F3E7]">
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
      <div dir={dir} data-testid="ls-video" className="relative w-full min-h-[78vh] rounded-[28px] overflow-hidden bg-[#1D150F] border border-[#87966C]/35 shadow-2xl flex items-center justify-center">
        {!videoError ? (
          <video ref={videoRef} src={customVideoUrl || DEFAULT_MEDIA.video} poster={DEFAULT_MEDIA.courtyardWide} playsInline muted={videoMuted} preload="metadata" onEnded={() => setStage("invitation")} onError={() => setVideoError(true)} className="w-full h-[78vh] max-h-[820px] object-cover" />
        ) : (
          <img src={DEFAULT_MEDIA.courtyardWide} alt={titleAr} className="w-full h-[78vh] max-h-[820px] object-cover" />
        )}
        <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) v.play().then(() => setVideoPlaying(true)).catch(() => {}); else { v.pause(); setVideoPlaying(false); } }} className="p-2.5 rounded-full bg-[#F8F3E7]/90 text-[#244D38]">{videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</button>
            <button type="button" onClick={() => setVideoMuted((m) => !m)} className="p-2.5 rounded-full bg-[#F8F3E7]/90 text-[#244D38]">{videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}</button>
            <button type="button" onClick={replayVideoFromStart} className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F3E7]/90 px-3.5 py-2 text-xs font-semibold text-[#244D38]"><RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة" : "Replay"}</button>
          </div>
          <button type="button" data-testid="ls-video-skip" onClick={() => setStage("invitation")} className="inline-flex items-center gap-1.5 rounded-full bg-[#D7BE95] px-5 py-2.5 text-xs font-bold text-[#244D38]">
            <SkipForward className="w-4 h-4" /> {isAr ? "الدخول إلى الحديقة" : "Enter Garden"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // FULL SAFARI EXPERIENCE
  // ==========================================================
  const renderSection = (key: LsSectionKey) => {
    if (!isSectionVisible(key)) return null;
    switch (key) {
      case "nameReveal":
        return (
          <section key="nameReveal" data-testid="ls-name-reveal" className="relative rounded-[28px] overflow-hidden border border-[#87966C]/35 shadow-2xl">
            <img src={DEFAULT_MEDIA.safariStage} alt={isAr ? "منصة السفاري الخشبية" : "Safari wooden stage"} className="w-full max-h-[680px] object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F3528]/92 via-[#1F3528]/50 to-transparent p-7 sm:p-10 text-center text-[#F8F3E7] space-y-2">
              <p className="text-xs font-semibold text-[#D7BE95]">{genderLine}</p>
              <h2 data-testid="ls-baby-name" className="text-4xl sm:text-6xl font-bold text-[#F8F3E7]" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>{babyName}</h2>
              <p className="text-sm text-[#D7BE95]">{isAr ? "الحمد لله الذي أكرمنا بتمام نعمته — أهلاً بمن أزهرت به أيامنا" : "Welcome to the one who brightened our days"}</p>
            </div>
          </section>
        );

      case "familyTree":
        return (
          <LittleSafariFamilyTree
            key="familyTree"
            babyName={babyName}
            familyName={familyName}
            dateLabel={birthDateIso}
            isAr={isAr}
            isPreview={isPreview}
            members={familyMembers}
            pendingRequests={pendingRequests}
            onAddMember={(m) => setFamilyMembers((prev) => [...prev, { ...m, id: `fm-${Date.now()}-${prev.length}` }])}
            onDeleteMember={(id) => setFamilyMembers((prev) => prev.filter((x) => x.id !== id))}
            onToggleExportMember={(id) => setFamilyMembers((prev) => prev.map((x) => (x.id === id ? { ...x, includeInExport: !x.includeInExport } : x)))}
            onSubmitRequest={async (req) => {
              setPendingRequests((prev) => [
                { id: `req-${Date.now()}`, ...req, createdAt: new Date().toISOString(), status: "PENDING" },
                ...prev,
              ]);
              return { persisted: false };
            }}
            onApproveRequest={(id, branch: FamilyBranchKey) => {
              const target = pendingRequests.find((r) => r.id === id);
              if (!target) return;
              setPendingRequests((prev) => prev.filter((r) => r.id !== id));
              setFamilyMembers((prev) => [
                ...prev,
                {
                  id: `fm-${Date.now()}`,
                  firstName: target.firstName,
                  relationLabelAr: target.relationLabel,
                  relationLabelEn: target.relationLabel,
                  branch,
                  note: target.note,
                  approved: true,
                  includeInExport: true,
                },
              ]);
            }}
            onRejectRequest={(id) => setPendingRequests((prev) => prev.filter((r) => r.id !== id))}
          />
        );

      case "storyBook":
        return (
          <section key="storyBook" data-testid="ls-story-book" className="rounded-[28px] border border-[#87966C]/35 bg-[#F8F3E7] text-[#244D38] overflow-hidden shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6">
                <img src={DEFAULT_MEDIA.nursery} alt={isAr ? "غرفة المولود" : "Safari nursery"} className="w-full h-full min-h-[300px] max-h-[500px] object-cover" />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.22em] text-[#BD7047] uppercase inline-flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {isAr ? "الميزة الثانية · حكاية اسمي" : "THE STORY OF MY NAME"}</p>
                  <h3 className="mt-1 text-2xl sm:text-3xl font-bold">{isAr ? `كتاب حكاية اسم ${babyName}` : `Story of ${babyName}`}</h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {storyPages.map((pg, idx) => (
                    <button key={pg.key} type="button" onClick={() => setStoryPageIdx(idx)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${storyPageIdx === idx ? "bg-[#244D38] text-[#F8F3E7] border-[#244D38]" : "bg-white border-[#87966C]/35"}`}>
                      {isAr ? pg.titleAr : pg.titleEn}
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl border border-[#D7BE95] bg-white p-6 min-h-[130px] flex flex-col justify-center space-y-2 shadow-inner">
                  <p className="text-xs font-bold text-[#BD7047]">{isAr ? currentStoryPage.titleAr : currentStoryPage.titleEn}</p>
                  <p className="text-sm sm:text-base text-[#244D38] leading-relaxed">
                    {currentStoryPage.text.trim() || (isAr ? "لم يكتب الوالدان هذه الصفحة بعد — أضف النص الخاص بك من تبويب (حكاية الاسم) في المحرر." : "No entry yet — add your own meaning from the Story tab in the customizer.")}
                  </p>
                </div>
              </div>
            </div>
          </section>
        );

      case "rings":
        return (
          <section key="rings" data-testid="ls-rings" className="rounded-[28px] border border-[#87966C]/35 bg-white text-[#244D38] p-6 sm:p-10 shadow-xl space-y-6">
            <div className="text-center">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#BD7047] uppercase">{isAr ? "حلقات نمو الشجرة · معلومات الولادة" : "TREE RINGS INFOGRAPHIC"}</p>
              <h3 className="mt-1 text-2xl sm:text-3xl font-bold">{isAr ? "المس كل حلقة خشبية" : "Tap each growth ring"}</h3>
            </div>
            {!showBirthVitals ? (
              <p className="rounded-2xl border border-[#87966C]/30 bg-[#F8F3E7] p-6 text-center text-xs flex items-center justify-center gap-2"><Lock className="w-4 h-4 text-[#244D38]" /> {isAr ? "تفاصيل الولادة الدقيقة مخفية حتى موافقة الوالدين." : "Exact birth details hidden until approved by parents."}</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 flex justify-center">
                  <svg viewBox="0 0 280 280" className="w-60 h-60">
                    {growthRings.map((r, i) => {
                      const rad = 126 - i * 18;
                      const isActive = r.id === activeRingId;
                      return (
                        <circle
                          key={r.id}
                          cx="140"
                          cy="140"
                          r={rad}
                          fill={isActive ? "rgba(135,150,108,0.22)" : "rgba(215,190,149,0.08)"}
                          stroke={isActive ? "#244D38" : "#D7BE95"}
                          strokeWidth={isActive ? 3 : 1.5}
                          className="cursor-pointer transition-all"
                          onClick={() => setActiveRingId(r.id)}
                        />
                      );
                    })}
                    <text x="140" y="144" textAnchor="middle" fill="#244D38" fontSize="14" fontWeight="700">{babyName.slice(0, 10)}</text>
                  </svg>
                </div>
                <div className="md:col-span-6 space-y-3">
                  <div className="rounded-2xl border border-[#244D38]/25 bg-[#F8F3E7] p-4 text-center">
                    <p className="text-xs font-bold text-[#BD7047]">{isAr ? activeRing.labelAr : activeRing.labelEn}</p>
                    <p className="text-2xl font-bold text-[#244D38] mt-1">{activeRing.val}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {growthRings.map((r) => (
                      <button key={r.id} type="button" onClick={() => setActiveRingId(r.id)} className={`rounded-xl border p-2.5 text-start ${r.id === activeRingId ? "border-[#244D38] bg-[#87966C]/15" : "border-[#87966C]/25 bg-white"}`}>
                        <span className="block text-[10px] text-[#BD7047]">{isAr ? r.labelAr : r.labelEn}</span>
                        <span className="block font-bold truncate">{r.val}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        );

      case "album":
        return (
          <section key="album" data-testid="ls-album" className="rounded-[28px] border border-[#87966C]/35 bg-[#F8F3E7] text-[#244D38] p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-2xl font-bold">{isAr ? "ألبوم العائلة" : "Family Album"}</h3>
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-full bg-[#244D38] text-[#F8F3E7] px-4 py-2 text-xs font-bold">
                <Upload className="w-3.5 h-3.5" /> {isAr ? "رفع صورة" : "Upload Photo"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAlbumUpload(e.target.files?.[0] || null)} />
              </label>
            </div>
            {albumPhotos.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#87966C]/45 p-8 text-center text-xs text-[#66452F]">
                {isAr ? "الألبوم فارغ حفاظاً على الخصوصية — ارفع صورك الخاصة عند الرغبة." : "Album is empty for privacy — upload your own photos."}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {albumPhotos.map((p) => (
                  <div key={p.id} className="rounded-2xl overflow-hidden border-4 border-[#66452F]/25 bg-white shadow">
                    <img src={p.src} alt={p.caption || babyName} className="w-full h-44 object-cover" />
                    <button type="button" onClick={() => setAlbumPhotos((prev) => prev.filter((x) => x.id !== p.id))} className="w-full py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50">{isAr ? "حذف" : "Remove"}</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case "countdown":
        return (
          <section key="countdown" data-testid="ls-countdown" className="relative rounded-[28px] overflow-hidden border border-[#87966C]/35 bg-[#1E3125] text-[#F8F3E7] p-6 sm:p-10 text-center shadow-2xl">
            <img src={DEFAULT_MEDIA.oliveTree} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-28" />
            <div className="relative z-10 space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#D7BE95] uppercase">{isAr ? "عداد موعد الاستقبال" : "COUNTDOWN"}</p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold">{countdown.ended ? (isAr ? "أهلاً بكم اليوم في حديقتنا" : "Welcome today!") : (isAr ? "أربع لوحات خشبية تحسب لحظة اللقاء" : "Counting down to our gathering")}</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
                {[
                  { id: "d", val: countdown.days, ar: "الأيام", en: "Days" },
                  { id: "h", val: countdown.hours, ar: "الساعات", en: "Hours" },
                  { id: "m", val: countdown.minutes, ar: "الدقائق", en: "Minutes" },
                  { id: "s", val: countdown.seconds, ar: "الثواني", en: "Seconds" },
                ].map((u) => (
                  <div key={u.id} className="flex flex-col items-center">
                    <span className="w-px h-6 bg-[#D7BE95]/75" />
                    <div className="w-24 sm:w-28 rounded-xl border-2 border-[#D7BE95]/65 bg-[#66452F] text-[#F8F3E7] py-4 shadow-xl">
                      <span className="text-3xl font-bold tabular-nums block">{String(u.val).padStart(2, "0")}</span>
                      <span className="text-[11px] text-[#D7BE95]">{isAr ? u.ar : u.en}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#D7BE95]/90">{countdown.formatted} ({customTz})</p>
            </div>
          </section>
        );

      case "hospitality":
        return (
          <section key="hospitality" data-testid="ls-hospitality" className="rounded-[28px] border border-[#87966C]/35 bg-[#F8F3E7] text-[#244D38] overflow-hidden shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <img src={DEFAULT_MEDIA.hospitality} alt={isAr ? "ضيافة السفاري" : "Safari hospitality"} className="w-full h-full min-h-[280px] max-h-[460px] object-cover" />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4 flex flex-col justify-center">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#BD7047] uppercase">{isAr ? "ضيافة السفاري" : "HOSPITALITY"}</p>
                <h3 className="text-2xl font-bold">{isAr ? "برنامج الاستقبال" : "Evening Schedule"}</h3>
                <div className="space-y-2">
                  {program.map((p) => (
                    <div key={p.id} className="flex items-center justify-between bg-white rounded-xl border border-[#87966C]/25 px-3.5 py-2.5 text-xs">
                      <span className="font-semibold">{isAr ? p.titleAr : p.titleEn}</span>
                      <span className="font-bold text-[#BD7047] inline-flex items-center gap-1 tabular-nums"><Clock className="w-3.5 h-3.5" /> {p.time}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#66452F]/80">{isAr ? "الخدمات والتجهيزات الفعلية يحددها صاحب المناسبة وليست مشمولة بالدعوة الرقمية." : "Services are illustrative and arranged by the host."}</p>
              </div>
            </div>
          </section>
        );

      case "officialCard":
        return (
          <section key="officialCard" data-testid="ls-official-card" className="flex flex-col items-center gap-4">
            <div className="relative w-full max-w-[540px] rounded-[24px] overflow-hidden shadow-2xl border border-[#87966C]/35">
              <img src={DEFAULT_MEDIA.invitationCard} alt={isAr ? "بطاقة الدعوة" : "Invitation card"} className="w-full h-auto block" />
              <div className="absolute inset-x-[22%] inset-y-[29%] flex flex-col items-center justify-center text-center text-[#244D38] p-2 overflow-hidden">
                {customGuestName.trim() && <p className="text-[10px] sm:text-xs font-bold text-[#BD7047] mb-1 break-words">{isAr ? `إلى ${customGuestName}` : `Dear ${customGuestName}`}</p>}
                <h4 className="text-2xl sm:text-4xl font-bold text-[#244D38] break-words" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>{babyName}</h4>
                <p className="text-[10px] sm:text-xs leading-relaxed mt-1.5 line-clamp-3 break-words">{inviteText}</p>
                <div className="mt-2.5 pt-2 border-t border-[#87966C]/40 w-full space-y-0.5 text-[10px] sm:text-[11px]">
                  <p className="font-bold">{countdown.formatted}</p>
                  <p className="text-[#BD7047]">{[customVenue, customCity].filter(Boolean).join(" · ")}</p>
                  {familyName && <p>{familyName}</p>}
                </div>
              </div>
            </div>
            {favorPhotoUrl && <img src={favorPhotoUrl} alt={isAr ? "صورة التوزيعات" : "Real favors"} className="w-full max-w-[360px] rounded-2xl border border-[#87966C]/30 shadow" />}
          </section>
        );

      case "location":
        return (
          <section key="location" data-testid="ls-location" className="rounded-[28px] border border-[#87966C]/35 bg-white text-[#244D38] p-6 sm:p-9 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#BD7047] uppercase">{isAr ? "اللوحة الإرشادية · الموقع" : "GARDEN SIGNPOST"}</p>
              <h3 className="text-2xl font-bold">{customVenue}</h3>
              <p className="text-xs sm:text-sm text-[#66452F] flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#BD7047]" /> {customAddress}</p>
              {customNotes && <p className="text-xs text-[#66452F]/80">{customNotes}</p>}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a href={customMapUrl} target="_blank" rel="noreferrer" data-testid="ls-maps-link" className="inline-flex items-center gap-1.5 rounded-full bg-[#244D38] px-4 py-2 text-xs font-bold text-[#F8F3E7]"><Navigation className="w-3.5 h-3.5" /> Google Maps</a>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(customAddress).catch(() => {}); setCopiedAddr(true); window.setTimeout(() => setCopiedAddr(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#244D38]/35 px-4 py-2 text-xs font-semibold">
                {copiedAddr ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ الموقع" : "Copy")}
              </button>
              <AddToCalendar
                title={isAr ? `استقبال ${babyName} — جذور المحبة` : `${babyName} — Little Safari`}
                description={inviteText}
                location={customAddress}
                startDateTime={customDateIso}
                primaryColor="#244D38"
              />
            </div>
          </section>
        );

      case "rsvp":
        return (
          <section key="rsvp" data-testid="ls-rsvp" className="rounded-[28px] border border-[#87966C]/35 bg-[#F8F3E7] text-[#244D38] p-6 sm:p-10 shadow-xl">
            <div className="max-w-xl mx-auto space-y-4">
              <div className="text-center space-y-2">
                <svg viewBox="0 0 120 44" className="w-28 h-10 mx-auto">
                  <path d="M12 36 Q60 32 108 18" stroke={branchSprouted ? "#244D38" : "#87966C"} strokeWidth="3" fill="none" strokeLinecap="round" />
                  {branchSprouted && (
                    <>
                      <ellipse cx="64" cy="20" rx="14" ry="6" transform="rotate(-24 64 20)" fill="#87966C" />
                      <ellipse cx="88" cy="14" rx="12" ry="5" transform="rotate(18 88 14)" fill="#244D38" />
                    </>
                  )}
                </svg>
                <h3 className="text-2xl font-bold">{isAr ? "تأكيد الحضور" : "Confirm Attendance"}</h3>
                <p className="text-xs text-[#66452F]/80">{isAr ? "منفصل تماماً عن طلب الانضمام إلى شجرة العائلة." : "Completely separate from Family Tree join requests."}</p>
              </div>
              <form onSubmit={handleRsvpSubmit} className="space-y-3 bg-white border border-[#87966C]/30 rounded-2xl p-5">
                <input required type="text" data-testid="ls-rsvp-name" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسم المدعو الكريم" : "Guest Name"} className="w-full rounded-xl border border-[#87966C]/35 px-3.5 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => setRsvpStatus("CONFIRMED")} className={`rounded-xl border py-2.5 text-xs font-bold ${rsvpStatus === "CONFIRMED" ? "bg-[#244D38] text-[#F8F3E7]" : "border-[#87966C]/35"}`}>{isAr ? "تأكيد الحضور" : "Attending"}</button>
                  <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`rounded-xl border py-2.5 text-xs font-bold ${rsvpStatus === "DECLINED" ? "bg-[#BD7047] text-white" : "border-[#87966C]/35"}`}>{isAr ? "اعتذار" : "Decline"}</button>
                </div>
                {rsvpStatus === "CONFIRMED" && (
                  <label className="flex items-center justify-between text-xs rounded-xl border border-[#87966C]/25 px-3.5 py-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold"><Users className="w-3.5 h-3.5 text-[#87966C]" /> {isAr ? "المرافقون" : "Companions"}</span>
                    <select value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Number(e.target.value))} className="border rounded px-2 py-1">{[0,1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}</select>
                  </label>
                )}
                <textarea rows={2} value={rsvpWish} onChange={(e) => setRsvpWish(e.target.value)} placeholder={isAr ? "رسالة تهنئة اختيارية..." : "Optional wish..."} className="w-full rounded-xl border border-[#87966C]/35 px-3.5 py-2 text-xs" />
                <button type="submit" disabled={rsvpSubmitting} data-testid="ls-rsvp-submit" className="w-full rounded-full bg-[#244D38] py-3 text-sm font-bold text-[#F8F3E7]">{rsvpSubmitting ? (isAr ? "جارٍ التأكيد..." : "Saving...") : (isAr ? "تأكيد الرد" : "Confirm RSVP")}</button>
                {rsvpMsg && (
                  <div data-testid="ls-rsvp-confirmed" className="rounded-xl border border-[#87966C] bg-[#87966C]/15 p-3 text-xs text-[#244D38] flex items-start gap-2">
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
    <div dir={dir} data-testid="ls-invitation" className="w-full space-y-8 pb-12">
      <div className="rounded-2xl border border-[#87966C]/35 bg-[#F8F3E7]/95 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[#244D38] shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#244D38]" />
          <span className="text-sm font-bold">{isAr ? titleAr || "جذور المحبة" : titleEn || "Little Safari"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={replayVideoFromStart} className="inline-flex items-center gap-1.5 rounded-full border border-[#244D38]/30 px-3 py-1.5 text-xs font-semibold"><Play className="w-3.5 h-3.5" /> {isAr ? "الفيديو" : "Film"}</button>
          <button type="button" onClick={() => { const next = isAr ? "en" : "ar"; setLocale(next); onToggleLocale?.(next); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#244D38]/30 px-3 py-1.5 text-xs font-semibold"><Globe className="w-3.5 h-3.5" /> {isAr ? "English" : "العربية"}</button>
          <button type="button" data-testid="ls-editor-toggle" onClick={() => setEditorOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-full bg-[#244D38] px-3.5 py-1.5 text-xs font-bold text-[#F8F3E7]"><SlidersHorizontal className="w-3.5 h-3.5" /> {isAr ? "تخصيص" : "Customize"}</button>
        </div>
      </div>

      {editorOpen && (
        <div data-testid="ls-editor" className="rounded-[24px] border border-[#87966C]/45 bg-[#F8F3E7] text-[#244D38] p-5 shadow-xl space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">{isAr ? "محرر جذور المحبة" : "Little Safari Editor"}</h4>
            <button type="button" onClick={() => setEditorOpen(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex flex-wrap gap-2 border-b border-[#87966C]/25 pb-2.5">
            {([["data", "البيانات"], ["story", "حكاية الاسم"], ["privacy", "الخصوصية والوسائط"], ["layout", "الأوضاع والأقسام"]] as const).map(([id, ar]) => (
              <button key={id} type="button" onClick={() => setEditorTab(id)} className={`px-3.5 py-1.5 rounded-full font-semibold ${editorTab === id ? "bg-[#244D38] text-[#F8F3E7]" : "bg-white text-[#244D38]"}`}>{ar}</button>
            ))}
          </div>
          {editorTab === "data" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <input type="text" data-testid="ls-input-babyname" value={babyName} onChange={(e) => setBabyName(e.target.value)} placeholder={isAr ? "اسم المولود" : "Baby Name"} className="rounded-lg border border-[#87966C]/35 bg-white px-3 py-2" />
              <select value={genderMode} onChange={(e) => setGenderMode(e.target.value as LsGenderMode)} className="rounded-lg border border-[#87966C]/35 bg-white px-3 py-2"><option value="boy">{isAr ? "مولود" : "Boy"}</option><option value="girl">{isAr ? "مولودة" : "Girl"}</option><option value="twins">{isAr ? "توأم" : "Twins"}</option></select>
              <input type="text" value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder={isAr ? "اسم العائلة" : "Family"} className="rounded-lg border border-[#87966C]/35 bg-white px-3 py-2" />
              <input type="text" value={parentsNames} onChange={(e) => setParentsNames(e.target.value)} placeholder={isAr ? "الوالدان" : "Parents"} className="rounded-lg border border-[#87966C]/35 bg-white px-3 py-2" />
              <input type="text" value={customVenue} onChange={(e) => setCustomVenue(e.target.value)} placeholder={isAr ? "المكان" : "Venue"} className="rounded-lg border border-[#87966C]/35 bg-white px-3 py-2" />
              <input type="datetime-local" value={customDateIso.slice(0, 16)} onChange={(e) => setCustomDateIso(`${e.target.value}:00+03:00`)} className="rounded-lg border border-[#87966C]/35 bg-white px-3 py-2" />
              <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-2 pt-1">
                <input type="text" placeholder={isAr ? "الوقت" : "Time"} value={newProgTime} onChange={(e) => setNewProgTime(e.target.value)} className="rounded-lg border px-3 py-1.5 w-28 bg-white" />
                <input type="text" placeholder={isAr ? "إضافة بند للبرنامج" : "Program item"} value={newProgTitle} onChange={(e) => setNewProgTitle(e.target.value)} className="rounded-lg border px-3 py-1.5 flex-1 bg-white" />
                <button type="button" onClick={() => { if (!newProgTitle.trim()) return; setProgram((p) => [...p, { id: `p-${Date.now()}`, time: newProgTime || "09:00 م", titleAr: newProgTitle, titleEn: newProgTitle }]); setNewProgTime(""); setNewProgTitle(""); }} className="inline-flex items-center gap-1 rounded-full bg-[#244D38] text-white px-3.5 py-1.5 font-bold"><Plus className="w-3.5 h-3.5" /> {isAr ? "إضافة" : "Add"}</button>
                {program.map((p) => (
                  <span key={p.id} className="inline-flex items-center gap-1 rounded-full bg-white border px-2.5 py-1">
                    {p.titleAr}
                    <button type="button" onClick={() => setProgram((prev) => prev.filter((x) => x.id !== p.id))} className="text-rose-700"><Trash2 className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            </div>
          )}
          {editorTab === "story" && (
            <div className="space-y-2.5">
              {storyPages.map((pg, idx) => (
                <label key={pg.key} className="block space-y-1">
                  <span className="font-semibold text-[#BD7047]">{isAr ? pg.titleAr : pg.titleEn}</span>
                  <input
                    type="text"
                    value={pg.text}
                    onChange={(e) => setStoryPages((prev) => prev.map((x, i) => (i === idx ? { ...x, text: e.target.value } : x)))}
                    placeholder={isAr ? "اكتب هنا (لا نختلق معاني أسماء)..." : "Write your own story..."}
                    className="w-full rounded-lg border border-[#87966C]/35 bg-white px-3 py-2"
                  />
                </label>
              ))}
            </div>
          )}
          {editorTab === "privacy" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold"><input type="checkbox" checked={hidePeoplePhotos} onChange={(e) => setHidePeoplePhotos(e.target.checked)} /><ShieldCheck className="w-3.5 h-3.5 text-[#244D38]" /> {isAr ? "وضع بدون صور أشخاص" : "No-people mode"}</label>
                <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={showBirthVitals} onChange={(e) => setShowBirthVitals(e.target.checked)} /> {isAr ? "إظهار تفاصيل الولادة الدقيقة" : "Show birth vitals"}</label>
                <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={showStoryBook} onChange={(e) => setShowStoryBook(e.target.checked)} /> {isAr ? "إظهار حكاية الاسم" : "Show Name Story"}</label>
                <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={showAlbum} onChange={(e) => setShowAlbum(e.target.checked)} /> {isAr ? "إظهار ألبوم العائلة" : "Show Album"}</label>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#87966C] bg-white px-3.5 py-2 cursor-pointer"><Upload className="w-3.5 h-3.5" /> {isAr ? "صورة توزيعات حقيقية" : "Upload Favor Photo"}<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFavorPhotoUrl(URL.createObjectURL(f)); }} /></label>
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#87966C] bg-white px-3.5 py-2 cursor-pointer"><Upload className="w-3.5 h-3.5" /> {isAr ? "رفع فيديو (معاينة محلية)" : "Upload Video"}<input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCustomVideoUrl(URL.createObjectURL(f)); setVideoError(false); } }} /></label>
              </div>
            </div>
          )}
          {editorTab === "layout" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(["full", "announcement_only", "reception_only"] as LsUsageMode[]).map((m) => (
                  <button key={m} type="button" onClick={() => setUsageMode(m)} className={`px-3.5 py-1.5 rounded-full border font-bold ${usageMode === m ? "bg-[#244D38] text-[#F8F3E7]" : "bg-white text-[#244D38]"}`}>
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
      <section data-testid="ls-finale" className="relative rounded-[28px] overflow-hidden border border-[#87966C]/35 bg-[#1B2B21] min-h-[440px] flex items-end shadow-2xl">
        <img src={DEFAULT_MEDIA.courtyardWide} alt={isAr ? "الحديقة ليلاً بإضاءة دافئة" : "Evening safari courtyard finale"} className="absolute inset-0 w-full h-full object-cover opacity-82" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B21]/92 via-[#1B2B21]/40 to-transparent" />
        <div className="relative z-10 w-full p-8 sm:p-12 text-center text-[#F8F3E7] space-y-3">
          <p className="text-[11px] font-bold tracking-[0.24em] text-[#D7BE95] uppercase">{isAr ? "ختام الرحلة" : "FINALE"}</p>
          <h3 className="text-3xl sm:text-5xl font-bold whitespace-pre-line leading-snug" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
            {isAr ? customClosing : closingMessageEn || "Our roots are love\nAnd our joy grows with you"}
          </h3>
          <p className="text-2xl font-bold text-[#D7BE95]">{babyName}</p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setStage("opening")} className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F3E7]/50 px-5 py-2.5 text-xs font-semibold"><RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة المشاهدة" : "Replay"}</button>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(typeof window !== "undefined" ? window.location.href : "").catch(() => {}); setSharedOk(true); window.setTimeout(() => setSharedOk(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-full bg-[#D7BE95] px-5 py-2.5 text-xs font-bold text-[#244D38]">
              {sharedOk ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />} {sharedOk ? (isAr ? "تم نسخ الرابط" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
