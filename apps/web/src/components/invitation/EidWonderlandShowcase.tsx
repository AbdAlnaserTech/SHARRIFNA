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
  X,
  Navigation,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Globe,
  MapPin,
  Clock,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  EyeOff,
  Eye,
  Sparkles,
  Gift,
  Palette,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  DEFAULT_EIDIYAH_CONFIG,
  EID_OCCASION_LABELS,
  EID_PALETTE,
  NEIGHBORHOOD_STATIONS,
  type EidOccasionKind,
  type EidUsageMode,
  type EidiyahConfig,
} from "./eidWonderlandModel";
import {
  EidWonderlandCardDesigner,
  EidWonderlandEidiyaCorner,
  EidWonderlandSweetGame,
} from "./EidWonderlandExtras";

const IMG = {
  gateKids: "/images/templates/anime-eid-wonderland/01-gate-kids.webp",
  lantern: "/images/templates/anime-eid-wonderland/02-turquoise-lantern.webp",
  alleyWalk: "/images/templates/anime-eid-wonderland/03-alley-walk.webp",
  eidiya: "/images/templates/anime-eid-wonderland/04-eidiya-envelopes.webp",
  majlis: "/images/templates/anime-eid-wonderland/05-majlis-niche.webp",
  hospitality: "/images/templates/anime-eid-wonderland/06-hospitality-table.webp",
  officialCard: "/images/templates/anime-eid-wonderland/07-official-card.webp",
} as const;

const DEFAULT_VIDEO = "/videos/themes/reel_eid_wonderland.mp4";

export type EwSectionKey =
  | "neighborhood"
  | "majlis"
  | "countdown"
  | "program"
  | "officialCard"
  | "eidiya"
  | "game"
  | "cardDesigner"
  | "rsvp";

interface EwProgramItem {
  id: string;
  time: string;
  titleAr: string;
  titleEn: string;
}

const DEFAULT_SECTION_ORDER: EwSectionKey[] = [
  "neighborhood",
  "majlis",
  "countdown",
  "program",
  "officialCard",
  "eidiya",
  "game",
  "cardDesigner",
  "rsvp",
];

const DEFAULT_PROGRAM: EwProgramItem[] = [
  { id: "p1", time: "18:30", titleAr: "الاستقبال وإضاءة الحارة", titleEn: "Arrival & Lantern Lighting" },
  { id: "p2", time: "19:00", titleAr: "الضيافة والقهوة السعودية والمعمول", titleEn: "Hospitality, Coffee & Maamoul" },
  { id: "p3", time: "19:45", titleAr: "توزيع العيديات الرقمية والمفاجآت", titleEn: "Digital Eidiya & Surprises" },
  { id: "p4", time: "20:30", titleAr: "الألعاب والمسابقات العائلية", titleEn: "Family Games & Contests" },
  { id: "p5", time: "21:30", titleAr: "الختام والألعاب النارية", titleEn: "Finale & Fireworks" },
];

export interface EidWonderlandShowcaseProps {
  titleAr?: string;
  titleEn?: string;
  headlineAr?: string;
  headlineEn?: string;
  hostsAr?: string;
  hostsEn?: string;
  poemAr?: string;
  poemEn?: string;
  venueAr?: string;
  venueEn?: string;
  cityAr?: string;
  cityEn?: string;
  eventDate?: string;
  dateStrAr?: string;
  dateStrEn?: string;
  timeStrAr?: string;
  timeStrEn?: string;
  mapUrl?: string;
  timezone?: string;
  guestNameProp?: string;
  closingMessageAr?: string;
  closingMessageEn?: string;
  notesAr?: string;
  notesEn?: string;
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  isPreview?: boolean;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

const FIREWORK_BURSTS = [
  { cx: 18, cy: 20, color: "#F4C457", r: 34 },
  { cx: 48, cy: 14, color: "#14A8A2", r: 42 },
  { cx: 79, cy: 22, color: "#F58C42", r: 36 },
  { cx: 33, cy: 32, color: "#FFF1D6", r: 28 },
  { cx: 66, cy: 31, color: "#F4C457", r: 30 },
];

function computeRemaining(targetIso: string) {
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reachedZero: false };
  }
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);
  return { days, hours, minutes, seconds, reachedZero: diff === 0 };
}

export function EidWonderlandShowcase({
  headlineAr = "",
  headlineEn = "",
  hostsAr = "",
  hostsEn = "",
  poemAr = "",
  poemEn = "",
  venueAr = "",
  venueEn = "",
  cityAr = "",
  cityEn = "",
  eventDate = "2027-03-20T18:30:00.000Z",
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  mapUrl = "",
  timezone = "Asia/Riyadh",
  guestNameProp = "",
  closingMessageAr = "",
  closingMessageEn = "",
  notesAr = "",
  notesEn = "",
  customPhotoUrl = null,
  heroVideoUrl = null,
  fontFamilyCss,
  locale: initialLocale = "ar",
  viewportMode = "mobile",
  isPreview = true,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
  onToggleLocale,
  onRsvpConfirm,
}: EidWonderlandShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">(initialLocale);
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => {
    setLocale(initialLocale);
  }, [initialLocale]);

  const storagePrefix = `invailix:eid_wonderland:${storageScope}`;

  // Opening & Video states
  const [stage, setStage] = useState<"opening" | "video" | "revealed">("opening");
  const [lanternLit, setLanternLit] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Editable customer fields
  const [usageMode, setUsageMode] = useState<EidUsageMode>("eid_with_eidiya");
  const [occasionKind, setOccasionKind] = useState<EidOccasionKind>("eid_fitr");
  const [familyName, setFamilyName] = useState(hostsAr || hostsEn || (isPreview ? "آل النور الكرام" : ""));
  const [eventTitle, setEventTitle] = useState(headlineAr || headlineEn || (isPreview ? "فرحة العيد في حارتنا" : ""));
  const [guestName, setGuestName] = useState(guestNameProp || (isPreview ? "ضيفنا العزيز" : ""));
  const [greetingMsg, setGreetingMsg] = useState(
    poemAr || poemEn || (isPreview ? "بوجودكم تكتمل اللمة وتضيء حارتنا بأجمل معاني المحبة والسرور." : "")
  );
  const [closingText, setClosingText] = useState(
    closingMessageAr || closingMessageEn || (isPreview ? "عيدنا أنتم وكل عام وأنتم بخير" : "")
  );
  const [venueText, setVenueText] = useState(venueAr || venueEn || (isPreview ? "حارة العائلة — جدة التاريخية" : ""));
  const [cityText, setCityText] = useState(cityAr || cityEn || (isPreview ? "جدة" : ""));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [tzState, setTzState] = useState(timezone || "Asia/Riyadh");
  const [mapUrlState, setMapUrlState] = useState(mapUrl);
  const [instructionsText, setInstructionsText] = useState(notesAr || notesEn || "");
  const [programItems, setProgramItems] = useState<EwProgramItem[]>(isPreview ? DEFAULT_PROGRAM : []);
  const [eidiyaConfig, setEidiyaConfig] = useState<EidiyahConfig>(DEFAULT_EIDIYAH_CONFIG);
  const [gameEnabled, setGameEnabled] = useState(true);
  const [hideCharacters, setHideCharacters] = useState(false);
  const [sectionOrder, setSectionOrder] = useState<EwSectionKey[]>(DEFAULT_SECTION_ORDER);
  const [privacyNoShare, setPrivacyNoShare] = useState(false);
  const [customCoverUrl, setCustomCoverUrl] = useState<string | null>(customPhotoUrl);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);

  // Interactive UI states
  const [editorOpen, setEditorOpen] = useState(false);
  const [bonusCardUnlocked, setBonusCardUnlocked] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [houseInfoOpen, setHouseInfoOpen] = useState(false);

  // RSVP states (strictly does NOT show other guests' statuses)
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"ATTENDING" | "DECLINED" | null>(null);
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // New program item input
  const [newProgTime, setNewProgTime] = useState("");
  const [newProgTitle, setNewProgTitle] = useState("");

  // Countdown tick
  const [remaining, setRemaining] = useState(() => computeRemaining(eventDate));
  useEffect(() => {
    setRemaining(computeRemaining(eventDateState));
    const timer = window.setInterval(() => {
      setRemaining(computeRemaining(eventDateState));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventDateState]);

  // Sync live props when not allowing local draft overwrite
  useEffect(() => {
    if (disableLocalDraftOverwrite) {
      if (headlineAr || headlineEn) setEventTitle(isAr ? headlineAr || headlineEn : headlineEn || headlineAr);
      if (hostsAr || hostsEn) setFamilyName(isAr ? hostsAr || hostsEn : hostsEn || hostsAr);
      if (venueAr || venueEn) setVenueText(isAr ? venueAr || venueEn : venueEn || venueAr);
      if (eventDate) setEventDateState(eventDate);
      if (mapUrl) setMapUrlState(mapUrl);
      if (guestNameProp) setGuestName(guestNameProp);
    }
  }, [disableLocalDraftOverwrite, headlineAr, headlineEn, hostsAr, hostsEn, venueAr, venueEn, eventDate, mapUrl, guestNameProp, isAr]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || DEFAULT_VIDEO;
  const occasionLabel = EID_OCCASION_LABELS.find((o) => o.key === occasionKind) || EID_OCCASION_LABELS[0]!;

  const formattedDate = useMemo(() => {
    if (isAr && dateStrAr) return dateStrAr;
    if (!isAr && dateStrEn) return dateStrEn;
    const d = new Date(eventDateState);
    if (Number.isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString(isAr ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: tzState || "Asia/Riyadh",
      });
    } catch {
      return d.toISOString().slice(0, 10);
    }
  }, [eventDateState, tzState, isAr, dateStrAr, dateStrEn]);

  const formattedTime = useMemo(() => {
    if (isAr && timeStrAr) return timeStrAr;
    if (!isAr && timeStrEn) return timeStrEn;
    const d = new Date(eventDateState);
    if (Number.isNaN(d.getTime())) return "";
    try {
      return d.toLocaleTimeString(isAr ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tzState || "Asia/Riyadh",
      });
    } catch {
      return "";
    }
  }, [eventDateState, tzState, isAr, timeStrAr, timeStrEn]);

  const handleLightLantern = () => {
    setLanternLit(true);
    window.setTimeout(() => {
      setStage("video");
      setIsPlaying(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          try {
            videoRef.current.currentTime = 1.8;
          } catch {
            // ignore seek error before metadata
          }
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    }, 680);
  };

  const handleSkipToInvitation = () => {
    setStage("revealed");
  };

  const handleReplay = () => {
    setStage("video");
    setVideoError(false);
    setIsPlaying(true);
    window.setTimeout(() => {
      if (videoRef.current) {
        try {
          videoRef.current.currentTime = 1.8;
        } catch {
          // ignore
        }
        videoRef.current.play().catch(() => {});
      }
    }, 60);
  };

  const toggleLocale = () => {
    const next = locale === "ar" ? "en" : "ar";
    setLocale(next);
    onToggleLocale?.(next);
  };

  const scrollToSection = (id: string) => {
    if (id === "ew-opening-replay") {
      handleReplay();
      return;
    }
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomCoverUrl(URL.createObjectURL(file));
  };

  const handleUploadVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomVideoUrl(URL.createObjectURL(file));
    setVideoError(false);
  };

  const handleAddProgramItem = () => {
    if (!newProgTitle.trim()) return;
    setProgramItems((prev) => [
      ...prev,
      {
        id: `prog_${Date.now()}`,
        time: newProgTime.trim() || "—",
        titleAr: newProgTitle.trim(),
        titleEn: newProgTitle.trim(),
      },
    ]);
    setNewProgTime("");
    setNewProgTitle("");
  };

  const moveSection = (key: EwSectionKey, delta: -1 | 1) => {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(key);
      if (idx < 0) return prev;
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const tmp = copy[idx]!;
      copy[idx] = copy[target]!;
      copy[target] = tmp;
      return copy;
    });
  };

  const resolvedMapHref =
    mapUrlState && /^https?:\/\//i.test(mapUrlState)
      ? mapUrlState
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [venueText, cityText].filter(Boolean).join(" ") || "Historic Jeddah Al-Balad"
        )}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText([venueText, cityText].filter(Boolean).join(" - "));
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpStatus || !rsvpName.trim()) return;
    setRsvpSubmitted(true);
    try {
      window.localStorage.setItem(
        `${storagePrefix}:rsvp`,
        JSON.stringify({
          name: rsvpName.trim(),
          status: rsvpStatus,
          companions: rsvpStatus === "ATTENDING" ? rsvpCompanions : 0,
          note: rsvpNote.trim(),
        })
      );
    } catch {
      // ignore
    }
    onRsvpConfirm?.();
  };

  const handleSharePage = async () => {
    if (privacyNoShare) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: eventTitle || (isAr ? "فرحة العيد" : "Eid Wonderland"),
          text: isAr ? `ندعوكم لمشاركتنا فرحة العيد — ${familyName}` : `Join us for Eid Wonderland — ${familyName}`,
          url,
        });
      } else if (url && typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // ignore user cancel
    }
  };

  const showEventLogistics = usageMode !== "greeting_only";
  const showEidiyaSection = usageMode === "eid_with_eidiya";

  const containerMaxW = viewportMode === "tablet" ? "max-w-3xl" : "max-w-xl";

  const renderSection = (key: EwSectionKey) => {
    switch (key) {
      case "neighborhood":
        return (
          <section
            key={key}
            id="ew-neighborhood"
            className="rounded-3xl overflow-hidden border border-[#F4C457]/35 shadow-2xl bg-[#1A1033]"
          >
            <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#F4C457]/20">
              <div>
                <p className="text-[11px] font-bold text-[#14A8A2]">
                  {isAr ? "الحارة التفاعلية · جدة التاريخية" : "Interactive Hejazi Neighborhood"}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold font-amiri text-[#F4C457]">
                  {eventTitle || (isAr ? "فرحة العيد" : "Eid Wonderland")}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHideCharacters((v) => !v)}
                className="px-2.5 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#FFF1D6] inline-flex items-center gap-1 cursor-pointer"
              >
                {hideCharacters ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {hideCharacters
                  ? isAr
                    ? "إظهار المرشدين"
                    : "Show Guides"
                  : isAr
                  ? "إخفاء الشخصيات"
                  : "Hide Guides"}
              </button>
            </div>

            {/* Quick non-mandatory jump bar */}
            <div className="flex gap-1.5 overflow-x-auto px-4 py-2.5 bg-[#27174B]/90 border-b border-[#F4C457]/15">
              {NEIGHBORHOOD_STATIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => scrollToSection(st.targetSectionId)}
                  className="shrink-0 px-3 py-1 rounded-full text-[11px] font-bold border border-[#F4C457]/35 text-[#FFF1D6] hover:bg-[#14A8A2] hover:border-[#14A8A2] transition cursor-pointer"
                >
                  {isAr ? st.labelAr : st.labelEn}
                </button>
              ))}
            </div>

            {/* 2.5D Interactive Neighborhood Map */}
            <div className="relative h-[430px] sm:h-[490px] w-full overflow-hidden">
              <img
                src={customCoverUrl || (hideCharacters ? IMG.majlis : IMG.gateKids)}
                alt={isAr ? "بوابة حارة العيد التاريخية" : "Historic Eid Neighborhood Gate"}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#27174B]/80 via-[#27174B]/15 to-[#172B59]/45" />

              {NEIGHBORHOOD_STATIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => scrollToSection(st.targetSectionId)}
                  style={{ left: `${st.xPct}%`, top: `${st.yPct}%`, borderColor: st.color }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-full bg-[#27174B]/85 backdrop-blur-sm border-2 text-[#FFF1D6] shadow-[0_0_20px_rgba(244,196,87,0.45)] hover:scale-105 transition cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: st.color }} />
                    {isAr ? st.labelAr : st.labelEn}
                  </span>
                </button>
              ))}
            </div>
          </section>
        );

      case "majlis":
        return (
          <section
            key={key}
            id="ew-majlis"
            className="relative rounded-3xl overflow-hidden border border-[#F4C457]/40 shadow-2xl"
          >
            <img
              src={IMG.majlis}
              alt={isAr ? "المجلس الحجازي" : "Hejazi Majlis"}
              className="w-full h-[540px] sm:h-[600px] object-cover object-center"
            />
            {/* Editable typography precisely inside the blank vertical arched Roshan niche */}
            <div className="absolute inset-x-0 top-[15%] flex justify-center px-6">
              <div className="w-[46%] min-w-[180px] max-w-[270px] text-center space-y-2.5 text-[#27174B]">
                <p className="text-[11px] font-bold tracking-wide text-[#14A8A2]">
                  {isAr ? occasionLabel.ar : occasionLabel.en}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold font-amiri leading-snug">
                  {isAr ? "كل عام وأنتم بخير" : "Eid Mubarak"}
                </h3>
                {familyName && (
                  <p className="text-xs sm:text-sm font-bold text-[#4A2E1B]">
                    {isAr
                      ? `يسعد ${familyName} بدعوتكم لمشاركتنا فرحة العيد`
                      : `${familyName} warmly invites you to celebrate Eid`}
                  </p>
                )}
                {greetingMsg && (
                  <p className="text-[11px] sm:text-xs leading-relaxed text-[#27174B]/85">
                    {greetingMsg}
                  </p>
                )}
                {showEventLogistics && formattedDate && (
                  <p className="text-[11px] font-bold text-[#F58C42] pt-1">
                    {formattedDate}
                  </p>
                )}
              </div>
            </div>
          </section>
        );

      case "countdown":
        if (!showEventLogistics) return null;
        return (
          <section
            key={key}
            id="ew-countdown"
            className="rounded-3xl p-5 sm:p-6 border border-[#F4C457]/35 bg-gradient-to-b from-[#172B59] to-[#27174B] text-center space-y-4 shadow-xl"
          >
            <p className="text-xs font-bold text-[#14A8A2]">
              {isAr ? "أعلام زينة العيد · العد التنازلي" : "Festive Bunting Countdown"}
            </p>
            {remaining.reachedZero ? (
              <div className="rounded-2xl bg-[#F4C457]/20 border border-[#F4C457] p-4">
                <p className="text-2xl font-bold font-amiri text-[#F4C457]">
                  {isAr ? "عيد مبارك! أضاءت حارتنا بلقائكم" : "Eid Mubarak! Our neighborhood shines with you"}
                </p>
              </div>
            ) : (
              <div className="relative pt-3">
                <div className="h-0.5 w-full bg-[#F4C457]/60 mb-0.5 rounded-full" />
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { val: remaining.days, ar: "أيام", en: "Days", bg: "#14A8A2", fg: "#FFF1D6" },
                    { val: remaining.hours, ar: "ساعات", en: "Hours", bg: "#F58C42", fg: "#27174B" },
                    { val: remaining.minutes, ar: "دقائق", en: "Mins", bg: "#F4C457", fg: "#27174B" },
                    { val: remaining.seconds, ar: "ثوانٍ", en: "Secs", bg: "#FFF1D6", fg: "#27174B" },
                  ].map((flag, i) => (
                    <div
                      key={flag.en}
                      className="pt-2 pb-5 px-1 rounded-t-md shadow-lg transition-transform motion-safe:hover:-rotate-1"
                      style={{
                        backgroundColor: flag.bg,
                        color: flag.fg,
                        clipPath: "polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)",
                        transform: `rotate(${i % 2 === 0 ? -1.5 : 1.5}deg)`,
                      }}
                    >
                      <div className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                        {String(flag.val).padStart(2, "0")}
                      </div>
                      <div className="text-[11px] font-bold opacity-90">
                        {isAr ? flag.ar : flag.en}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="text-[11px] text-[#FFF1D6]/70">
              {isAr ? `المنطقة الزمنية: ${tzState}` : `Timezone: ${tzState}`}
            </p>
          </section>
        );

      case "program":
        if (programItems.length === 0) return null;
        return (
          <section
            key={key}
            id="ew-program"
            className="rounded-3xl overflow-hidden border border-[#F58C42]/40 bg-[#1F1436] shadow-2xl"
          >
            <div className="relative h-48 sm:h-56 overflow-hidden">
              <img
                src={IMG.hospitality}
                alt={isAr ? "ضيافة وحلويات العيد" : "Eid Hospitality & Sweets"}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F1436] via-[#1F1436]/35 to-transparent" />
              <div className="absolute bottom-3 inset-x-4">
                <p className="text-[11px] font-bold text-[#F4C457]">
                  {isAr ? "متجر حلويات العيد · البرنامج" : "Eid Sweets Shop · Program"}
                </p>
                <h3 className="text-2xl font-bold font-amiri text-[#FFF1D6]">
                  {isAr ? "محطات الضيافة والاحتفال" : "Celebration Plates"}
                </h3>
              </div>
            </div>
            <div className="p-4 sm:p-5 grid sm:grid-cols-2 gap-2.5">
              {programItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl bg-[#27174B] border border-[#F4C457]/30 px-3.5 py-2.5"
                >
                  <span className="shrink-0 w-14 text-center rounded-xl bg-[#14A8A2]/25 border border-[#14A8A2] py-1 text-[11px] font-bold text-[#FFF1D6] tabular-nums">
                    {item.time}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#FFF1D6]">
                    {isAr ? item.titleAr : item.titleEn}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );

      case "officialCard":
        return (
          <section
            key={key}
            id="ew-official-card"
            className="relative rounded-3xl overflow-hidden border border-[#F4C457]/40 shadow-2xl"
          >
            <img
              src={IMG.officialCard}
              alt={isAr ? "بطاقة المعايدة الرسمية" : "Official Eid Greeting Card"}
              className="w-full h-[540px] sm:h-[600px] object-cover object-center"
            />
            <div className="absolute inset-0 flex items-center justify-center p-10 sm:p-14">
              <div className="w-[70%] max-w-[320px] text-center space-y-2.5 text-[#27174B]">
                <p className="text-[11px] font-bold text-[#14A8A2]">
                  {isAr ? occasionLabel.ar : occasionLabel.en}
                </p>
                {guestName && (
                  <p className="text-xs font-bold text-[#4A2E1B]">
                    {isAr ? `إلى: ${guestName}` : `To: ${guestName}`}
                  </p>
                )}
                {eventTitle && (
                  <h3 className="text-xl sm:text-2xl font-bold font-amiri leading-snug">
                    {eventTitle}
                  </h3>
                )}
                {familyName && <p className="text-xs font-bold text-[#27174B]">{familyName}</p>}
                {greetingMsg && (
                  <p className="text-[11px] leading-relaxed text-[#27174B]/85">{greetingMsg}</p>
                )}
                {showEventLogistics && (formattedDate || formattedTime) && (
                  <div className="pt-1 text-[11px] font-bold text-[#F58C42] space-y-0.5">
                    {formattedDate && <p>{formattedDate}</p>}
                    {formattedTime && <p>{formattedTime}</p>}
                  </div>
                )}
                {showEventLogistics && venueText && (
                  <p className="text-[11px] font-bold text-[#172B59]">{venueText}</p>
                )}
                {instructionsText && (
                  <p className="text-[10px] text-[#4A2E1B]/80">{instructionsText}</p>
                )}
              </div>
            </div>
          </section>
        );

      case "eidiya":
        if (!showEidiyaSection) return null;
        return (
          <EidWonderlandEidiyaCorner
            key={key}
            config={eidiyaConfig}
            onChangeConfig={setEidiyaConfig}
            activeGuestName={guestName}
            storageKeyPrefix={storagePrefix}
            isEditorAllowed={isPreview}
            isAr={isAr}
          />
        );

      case "game":
        if (!gameEnabled) return null;
        return (
          <EidWonderlandSweetGame
            key={key}
            onUnlockBonus={() => setBonusCardUnlocked(true)}
            onJumpToCardDesigner={() => scrollToSection("ew-card-designer")}
            isAr={isAr}
          />
        );

      case "cardDesigner":
        return (
          <EidWonderlandCardDesigner
            key={key}
            defaultSender={familyName || (isAr ? "عائلتنا" : "Our Family")}
            hideCharacters={hideCharacters}
            isBonusUnlocked={bonusCardUnlocked}
            isAr={isAr}
          />
        );

      case "rsvp":
        if (!showEventLogistics) return null;
        return (
          <section
            key={key}
            id="ew-rsvp"
            className="rounded-3xl p-5 sm:p-6 border border-[#F4C457]/40 bg-gradient-to-b from-[#172B59] to-[#27174B] space-y-5 shadow-2xl"
          >
            {/* Mini Hejazi Neighborhood Map with Lit Family House */}
            <div className="rounded-2xl p-4 bg-[#0F1B3D] border border-[#14A8A2]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#F4C457] text-sm font-bold">
                  <MapPin className="w-4 h-4 text-[#14A8A2]" />
                  <span>{isAr ? "بيت العائلة · الموقع والوصول" : "Family House · Location"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setHouseInfoOpen((v) => !v)}
                  className="px-3 py-1 rounded-full bg-[#14A8A2]/25 border border-[#14A8A2] text-[11px] font-bold text-[#FFF1D6] cursor-pointer"
                >
                  {isAr ? "اضغط على بيت العائلة" : "Tap Family House"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setHouseInfoOpen(true)}
                className="w-full rounded-2xl p-4 border border-[#F4C457]/35 bg-[#1B123A] flex flex-col items-center gap-2 hover:border-[#F4C457] transition cursor-pointer"
                aria-label={isAr ? "بيت العائلة" : "Family House"}
              >
                <svg viewBox="0 0 260 90" className="w-full max-w-[260px] h-20" aria-hidden="true">
                  <path d="M20 75 Q130 55 240 75" stroke="#14A8A2" strokeDasharray="5 5" strokeWidth="2.5" fill="none" />
                  <rect x="92" y="24" width="76" height="46" rx="4" fill="#3B241A" stroke="#F4C457" strokeWidth="2" />
                  <path d="M84 24 L130 6 L176 24 Z" fill="#F58C42" />
                  {/* Window lights up brightly on RSVP confirmation */}
                  <rect
                    x="105"
                    y="35"
                    width="18"
                    height="18"
                    rx="3"
                    fill={rsvpSubmitted && rsvpStatus === "ATTENDING" ? "#F4C457" : "#27174B"}
                    stroke="#F4C457"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="137"
                    y="35"
                    width="18"
                    height="18"
                    rx="3"
                    fill={rsvpSubmitted && rsvpStatus === "ATTENDING" ? "#F4C457" : "#27174B"}
                    stroke="#F4C457"
                    strokeWidth="1.5"
                  />
                </svg>
                <span className="text-xs font-bold text-[#F4C457]">
                  {rsvpSubmitted && rsvpStatus === "ATTENDING"
                    ? isAr
                      ? "نورت حارتنا"
                      : "You lit up our neighborhood!"
                    : venueText || (isAr ? "بيت العائلة" : "Family House")}
                </span>
              </button>

              {(houseInfoOpen || venueText) && (
                <div className="text-xs text-[#FFF1D6]/90 space-y-2 pt-1">
                  <p className="font-bold">{[venueText, cityText].filter(Boolean).join(" — ")}</p>
                  {instructionsText && <p className="text-[11px] text-[#FFF1D6]/75">{instructionsText}</p>}
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={resolvedMapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-[#14A8A2] text-[#FFF1D6] text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Google Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyAddress()}
                      className="px-3 py-1.5 rounded-xl bg-white/10 text-[#FFF1D6] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#14A8A2]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy Address"}
                    </button>
                  </div>
                  <AddToCalendar
                    title={eventTitle || (isAr ? "فرحة العيد" : "Eid Wonderland")}
                    description={greetingMsg}
                    location={[venueText, cityText].filter(Boolean).join(" - ")}
                    startDateTime={eventDateState}
                    primaryColor={EID_PALETTE.turquoise}
                  />
                </div>
              )}
            </div>

            {/* Private RSVP Form */}
            <form onSubmit={handleRsvpSubmit} className="space-y-3 rounded-2xl bg-[#27174B]/80 p-4 border border-[#F4C457]/30">
              <h3 className="text-lg font-bold font-amiri text-[#F4C457]">
                {isAr ? "تأكيد الحضور إلى بيت العائلة" : "Confirm Attendance"}
              </h3>
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder={isAr ? "الاسم الكريم" : "Your name"}
                className="w-full rounded-xl bg-[#172B59] border border-[#F4C457]/30 px-3 py-2.5 text-xs text-[#FFF1D6]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRsvpStatus("ATTENDING")}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    rsvpStatus === "ATTENDING"
                      ? "bg-[#14A8A2] border-[#F4C457] text-[#FFF1D6]"
                      : "bg-[#172B59] border-[#FFF1D6]/20 text-[#FFF1D6]"
                  }`}
                >
                  {isAr ? "أؤكد حضوري" : "Attending"}
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("DECLINED")}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    rsvpStatus === "DECLINED"
                      ? "bg-[#F58C42] border-[#FFF1D6] text-[#27174B]"
                      : "bg-[#172B59] border-[#FFF1D6]/20 text-[#FFF1D6]"
                  }`}
                >
                  {isAr ? "أعتذر بكل ود" : "Decline"}
                </button>
              </div>
              {rsvpStatus === "ATTENDING" && (
                <div className="flex items-center justify-between gap-2 text-xs text-[#FFF1D6]">
                  <span>{isAr ? "عدد المرافقين" : "Companions"}</span>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={rsvpCompanions}
                    onChange={(e) => setRsvpCompanions(Number(e.target.value) || 0)}
                    className="w-20 rounded-xl bg-[#172B59] border border-[#F4C457]/30 px-2.5 py-1.5 text-center text-[#FFF1D6]"
                  />
                </div>
              )}
              <textarea
                rows={2}
                value={rsvpNote}
                onChange={(e) => setRsvpNote(e.target.value)}
                placeholder={isAr ? "رسالة معايدة اختيارية" : "Optional Eid greeting note"}
                className="w-full rounded-xl bg-[#172B59] border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
              />
              <button
                type="submit"
                disabled={!rsvpStatus || !rsvpName.trim()}
                className="w-full py-2.5 rounded-xl bg-[#F4C457] text-[#27174B] text-sm font-extrabold disabled:opacity-50 cursor-pointer"
              >
                {isAr ? "إرسال الرد" : "Send RSVP"}
              </button>
              {rsvpSubmitted && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14A8A2]/25 border border-[#14A8A2] p-3 text-xs font-bold text-[#FFF1D6]">
                  <CheckCircle2 className="w-4 h-4 text-[#F4C457] shrink-0" />
                  <span>
                    {rsvpStatus === "ATTENDING"
                      ? isAr
                        ? "نورت حارتنا! تم تسجيل حضورك بنجاح (لا تُعرض حالة المدعوين الآخرين)."
                        : "You lit up our neighborhood! Your attendance is saved privately."
                      : isAr
                      ? "تم تسجيل اعتذارك بكل ود — عيدك مبارك."
                      : "Your decline was recorded warmly. Eid Mubarak!"}
                  </span>
                </div>
              )}
            </form>
          </section>
        );
    }
  };

  return (
    <div
      dir={dir}
      style={{
        backgroundColor: EID_PALETTE.deepViolet,
        color: EID_PALETTE.cream,
        fontFamily: fontFamilyCss || undefined,
      }}
      className="relative w-full min-h-[720px] rounded-3xl overflow-hidden shadow-2xl border border-[#F4C457]/30"
    >
      {/* Top Floating Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#27174B]/90 backdrop-blur-md border-b border-[#F4C457]/25">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="px-2.5 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#FFF1D6] inline-flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#F4C457]" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage !== "revealed" && (
            <button
              type="button"
              onClick={handleSkipToInvitation}
              className="px-2.5 py-1.5 rounded-full bg-[#14A8A2]/30 border border-[#14A8A2] text-[11px] font-bold text-[#FFF1D6] inline-flex items-center gap-1 cursor-pointer"
            >
              <SkipForward className="w-3 h-3" />
              {isAr ? "فتح مباشر" : "Open Direct"}
            </button>
          )}
        </div>
        {isPreview && (
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="px-3 py-1.5 rounded-full bg-[#F4C457] text-[#27174B] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isAr ? "تخصيص الدعوة" : "Customize"}
          </button>
        )}
      </div>

      {/* STAGE 1: Interactive Opening — "أضئ حارتنا" */}
      {stage === "opening" && (
        <div className="relative min-h-[640px] flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          <img
            src={IMG.lantern}
            alt={isAr ? "فانوس العيد التركوازي" : "Turquoise Eid Lantern"}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ${
              lanternLit ? "brightness-110 scale-105" : "brightness-50"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#172B59]/75 via-[#27174B]/55 to-[#27174B]/90" />

          {/* Sequential glowing bulbs on tap */}
          {lanternLit && (
            <div className="absolute top-6 inset-x-4 flex justify-between pointer-events-none">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span
                  key={i}
                  className="w-3.5 h-3.5 rounded-full bg-[#F4C457] shadow-[0_0_20px_6px_rgba(244,196,87,0.85)] animate-ping"
                  style={{ animationDelay: `${i * 70}ms` }}
                />
              ))}
            </div>
          )}

          <div className="relative z-10 max-w-sm space-y-5">
            <p className="text-xs font-bold tracking-widest uppercase text-[#14A8A2]">
              {isAr ? occasionLabel.ar : occasionLabel.en}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold font-amiri text-[#F4C457] leading-snug">
              {isAr ? "عيدنا ما يحلى إلا بوجودكم" : "Eid shines brighter with you"}
            </h1>
            <p className="text-sm text-[#FFF1D6]/90">
              {isAr ? "المس الفانوس وأضئ حارتنا" : "Touch the lantern to light our neighborhood"}
            </p>
            <button
              type="button"
              onClick={handleLightLantern}
              data-testid="ew-lantern-trigger"
              className={`mx-auto w-24 h-24 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                lanternLit
                  ? "bg-[#F4C457] border-[#FFF1D6] scale-110 shadow-[0_0_60px_rgba(244,196,87,0.9)]"
                  : "bg-[#14A8A2]/30 border-[#14A8A2] shadow-[0_0_32px_rgba(20,168,162,0.7)] hover:scale-105"
              }`}
              aria-label={isAr ? "المس الفانوس" : "Light the Lantern"}
            >
              <Sparkles className={`w-9 h-9 ${lanternLit ? "text-[#27174B]" : "text-[#F4C457]"}`} />
            </button>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleSkipToInvitation}
                className="px-4 py-2 rounded-full bg-white/15 border border-[#FFF1D6]/35 text-xs font-bold text-[#FFF1D6] cursor-pointer"
              >
                {isAr ? "تخطي المقدمة" : "Skip Intro"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: Cinematic Video Handoff */}
      {stage === "video" && (
        <div className="relative min-h-[620px] flex flex-col items-center justify-center bg-[#0F0920]">
          {!videoError ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={IMG.gateKids}
              playsInline
              autoPlay
              muted={isMuted}
              onEnded={() => setStage("revealed")}
              onError={() => setVideoError(true)}
              className="w-full max-h-[680px] object-cover"
            />
          ) : (
            <img src={IMG.gateKids} alt={isAr ? "حارة العيد" : "Eid Neighborhood"} className="w-full max-h-[640px] object-cover" />
          )}

          <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-2 bg-[#27174B]/80 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-[#F4C457]/35">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  if (isPlaying) {
                    v.pause();
                    setIsPlaying(false);
                  } else {
                    v.play().catch(() => {});
                    setIsPlaying(true);
                  }
                }}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="p-2 rounded-full bg-white/15 text-[#FFF1D6] cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="p-2 rounded-full bg-white/15 text-[#FFF1D6] cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay"
                className="p-2 rounded-full bg-white/15 text-[#FFF1D6] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleSkipToInvitation}
              className="px-4 py-1.5 rounded-full bg-[#F4C457] text-[#27174B] text-xs font-bold cursor-pointer"
            >
              {isAr ? "الدخول إلى الحارة" : "Enter Neighborhood"}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: Full Interactive Neighborhood */}
      {stage === "revealed" && (
        <div className={`mx-auto ${containerMaxW} px-3.5 sm:px-5 py-6 space-y-6`}>
          {sectionOrder.map((k) => renderSection(k))}

          {/* Grand Finale: Square with Animated Fireworks */}
          <section
            id="ew-finale"
            className="relative rounded-3xl overflow-hidden border border-[#F4C457]/45 shadow-2xl min-h-[420px] flex items-end"
          >
            <img
              src={IMG.gateKids}
              alt={isAr ? "ساحة الحارة الختامية" : "Eid Square Finale"}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#27174B] via-[#27174B]/35 to-[#101E42]/55" />

            {/* Deterministic animated fireworks SVG (echoes video 00:08–00:09) */}
            <svg viewBox="0 0 100 50" className="absolute top-0 inset-x-0 w-full h-44 pointer-events-none" aria-hidden="true">
              {FIREWORK_BURSTS.map((b, idx) => (
                <g key={idx} transform={`translate(${b.cx}, ${b.cy})`}>
                  <circle r="1.4" fill={b.color} className="motion-safe:animate-ping" style={{ animationDelay: `${idx * 220}ms` }} />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => {
                    const rad = (ang * Math.PI) / 180;
                    const len = b.r / 6;
                    return (
                      <line
                        key={ang}
                        x1={0}
                        y1={0}
                        x2={Math.cos(rad) * len}
                        y2={Math.sin(rad) * len}
                        stroke={b.color}
                        strokeWidth="0.6"
                        strokeLinecap="round"
                        opacity="0.85"
                      />
                    );
                  })}
                </g>
              ))}
            </svg>

            <div className="relative z-10 w-full p-6 text-center space-y-3">
              <h2 className="text-3xl font-bold font-amiri text-[#F4C457]">
                {closingText || (isAr ? "عيدنا أنتم وكل عام وأنتم بخير" : "You are our Eid — Eid Mubarak")}
              </h2>
              {familyName && <p className="text-sm font-bold text-[#FFF1D6]">{familyName}</p>}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="px-3.5 py-2 rounded-full bg-white/15 border border-[#FFF1D6]/35 text-xs font-bold text-[#FFF1D6] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? "إعادة المشاهدة" : "Replay"}
                </button>
                {showEidiyaSection && (
                  <button
                    type="button"
                    onClick={() => scrollToSection("ew-eidiya")}
                    className="px-3.5 py-2 rounded-full bg-[#14A8A2] text-[#FFF1D6] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    {isAr ? "افتح العيدية" : "Open Eidiya"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => scrollToSection("ew-card-designer")}
                  className="px-3.5 py-2 rounded-full bg-[#F58C42] text-[#27174B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5" />
                  {isAr ? "تصميم بطاقة" : "Design Card"}
                </button>
                {!privacyNoShare && (
                  <button
                    type="button"
                    onClick={() => void handleSharePage()}
                    className="px-3.5 py-2 rounded-full bg-[#F4C457] text-[#27174B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {isAr ? "مشاركة" : "Share"}
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Live Customer Editor Drawer */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#1C1238] border-s border-[#F4C457]/40 p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#F4C457]/25 pb-3">
              <h3 className="text-lg font-bold font-amiri text-[#F4C457]">
                {isAr ? "محرر فرحة العيد" : "Eid Wonderland Editor"}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-[#FFF1D6] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#F4C457] mb-1">
                  {isAr ? "وضع الاستخدام" : "Usage Mode"}
                </label>
                <select
                  value={usageMode}
                  onChange={(e) => setUsageMode(e.target.value as EidUsageMode)}
                  className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
                >
                  <option value="greeting_only">{isAr ? "معايدة رقمية فقط" : "Greeting Only"}</option>
                  <option value="eid_party">{isAr ? "دعوة حفل عيد" : "Eid Party Invitation"}</option>
                  <option value="eid_with_eidiya">{isAr ? "دعوة مع عيدية رقمية ومفاجآت" : "Invitation + Digital Eidiya"}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#F4C457] mb-1">
                  {isAr ? "نوع العيد / المناسبة" : "Occasion Type"}
                </label>
                <select
                  value={occasionKind}
                  onChange={(e) => setOccasionKind(e.target.value as EidOccasionKind)}
                  className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
                >
                  {EID_OCCASION_LABELS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {isAr ? o.ar : o.en}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder={isAr ? "عنوان المناسبة" : "Event Title"}
                className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
              />
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder={isAr ? "اسم العائلة / المضيف" : "Family / Host Name"}
                className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
              />
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isAr ? "اسم المدعو (للمعاينة الشخصية)" : "Guest Name"}
                className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
              />
              <textarea
                rows={2}
                value={greetingMsg}
                onChange={(e) => setGreetingMsg(e.target.value)}
                placeholder={isAr ? "رسالة المعايدة" : "Greeting Message"}
                className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
              />

              {showEventLogistics && (
                <>
                  <input
                    type="text"
                    value={venueText}
                    onChange={(e) => setVenueText(e.target.value)}
                    placeholder={isAr ? "الموقع" : "Venue"}
                    className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
                  />
                  <input
                    type="url"
                    value={mapUrlState}
                    onChange={(e) => setMapUrlState(e.target.value)}
                    placeholder="Google Maps URL"
                    className="w-full rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={eventDateState}
                      onChange={(e) => setEventDateState(e.target.value)}
                      placeholder="2027-03-20T18:30:00Z"
                      className="rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
                    />
                    <input
                      type="text"
                      value={tzState}
                      onChange={(e) => setTzState(e.target.value)}
                      placeholder="Asia/Riyadh"
                      className="rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-3 py-2 text-[#FFF1D6]"
                    />
                  </div>
                </>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <label className="px-3 py-1.5 rounded-xl bg-[#14A8A2]/30 border border-[#14A8A2] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  {isAr ? "رفع صورة" : "Upload Photo"}
                  <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
                </label>
                <label className="px-3 py-1.5 rounded-xl bg-[#F58C42]/30 border border-[#F58C42] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  {isAr ? "رفع فيديو محلي" : "Upload Video"}
                  <input type="file" accept="video/*" onChange={handleUploadVideo} className="hidden" />
                </label>
              </div>

              {/* Editable Program */}
              <div className="border-t border-[#F4C457]/20 pt-3 space-y-2">
                <p className="font-bold text-[#F4C457]">{isAr ? "برنامج العيد" : "Program Items"}</p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newProgTime}
                    onChange={(e) => setNewProgTime(e.target.value)}
                    placeholder="19:00"
                    className="w-20 rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-2 py-1.5 text-[#FFF1D6]"
                  />
                  <input
                    type="text"
                    value={newProgTitle}
                    onChange={(e) => setNewProgTitle(e.target.value)}
                    placeholder={isAr ? "محطة جديدة" : "New item"}
                    className="flex-1 rounded-xl bg-[#27174B] border border-[#F4C457]/30 px-2.5 py-1.5 text-[#FFF1D6]"
                  />
                  <button
                    type="button"
                    onClick={handleAddProgramItem}
                    className="px-2.5 py-1.5 rounded-xl bg-[#14A8A2] text-[#FFF1D6] cursor-pointer"
                    aria-label="Add program item"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                {programItems.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 bg-white/5 rounded-xl px-2.5 py-1.5">
                    <span className="truncate">
                      <Clock className="w-3 h-3 inline me-1 text-[#14A8A2]" />
                      {it.time} — {it.titleAr}
                    </span>
                    <button
                      type="button"
                      onClick={() => setProgramItems((prev) => prev.filter((x) => x.id !== it.id))}
                      className="text-[#F58C42] cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Toggles */}
              <div className="border-t border-[#F4C457]/20 pt-3 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={gameEnabled} onChange={(e) => setGameEnabled(e.target.checked)} />
                  <span>{isAr ? "تفعيل لعبة حلاوة العيد" : "Enable Sweet Hunt Game"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={hideCharacters} onChange={(e) => setHideCharacters(e.target.checked)} />
                  <span>{isAr ? "إخفاء الشخصيات (وضع الخصوصية)" : "Hide Characters"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={privacyNoShare} onChange={(e) => setPrivacyNoShare(e.target.checked)} />
                  <span>{isAr ? "تعطيل زر المشاركة" : "Disable Share Button"}</span>
                </label>
              </div>

              {/* Section Ordering */}
              <div className="border-t border-[#F4C457]/20 pt-3 space-y-1.5">
                <p className="font-bold text-[#F4C457]">{isAr ? "ترتيب الأقسام" : "Section Order"}</p>
                {sectionOrder.map((sk, idx) => (
                  <div key={sk} className="flex items-center justify-between bg-white/5 rounded-xl px-2.5 py-1">
                    <span>{sk}</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(sk, -1)}
                        className="p-1 disabled:opacity-30 cursor-pointer"
                        aria-label="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sectionOrder.length - 1}
                        onClick={() => moveSection(sk, 1)}
                        className="p-1 disabled:opacity-30 cursor-pointer"
                        aria-label="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
