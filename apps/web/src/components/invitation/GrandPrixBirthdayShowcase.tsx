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
  Flag,
  Gauge,
  Upload,
  Trophy,
  EyeOff,
  Eye,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  DEFAULT_CAR_CONFIG,
  GP_CIRCUIT_STATIONS,
  GP_PALETTE,
  type GpCarConfig,
} from "./grandPrixModel";
import {
  CustomRacingGarage,
  DriverCardExporter,
  MiniRacingGame,
  ReactionTimeChallenge,
} from "./GrandPrixModules";

const GP_IMG = {
  garage: "/images/templates/grand-prix-birthday/01-garage.webp",
  circuit: "/images/templates/grand-prix-birthday/02-circuit.webp",
  helmet: "/images/templates/grand-prix-birthday/03-helmet.webp",
  driverView: "/images/templates/grand-prix-birthday/04-driver-view.webp",
  vipLounge: "/images/templates/grand-prix-birthday/05-vip-lounge.webp",
  trophy: "/images/templates/grand-prix-birthday/06-trophy.webp",
  giftKit: "/images/templates/grand-prix-birthday/07-gift-kit.webp",
  startingGrid: "/images/templates/grand-prix-birthday/08-starting-grid.webp",
} as const;

const GP_VIDEO = "/images/templates/grand-prix-birthday/intro.mp4";

export interface GrandPrixBirthdayShowcaseProps {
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
  mapUrl?: string | null;
  timezone?: string | null;
  guestNameProp?: string | null;
  ageLabelAr?: string | null;
  ageLabelEn?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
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

function computeCountdown(iso: string) {
  const target = new Date(iso).getTime();
  if (!Number.isFinite(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

export function GrandPrixBirthdayShowcase({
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
  eventDate = "2027-06-12T16:00:00.000Z",
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  mapUrl = "",
  timezone = "Asia/Riyadh",
  guestNameProp = "",
  ageLabelAr = "",
  ageLabelEn = "",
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
}: GrandPrixBirthdayShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">(initialLocale);
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => {
    setLocale(initialLocale);
  }, [initialLocale]);

  const storagePrefix = `invailix:grand_prix:${storageScope}`;

  // Opening: hold engine button -> intro video -> revealed
  const [stage, setStage] = useState<"opening" | "video" | "revealed">("opening");
  const [rpmPct, setRpmPct] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Scroll-linked circuit position
  const [activeStationIdx, setActiveStationIdx] = useState(0);

  // Editable customer fields
  const [childName, setChildName] = useState(isPreview ? "ريان" : "");
  const [ageNum, setAgeNum] = useState(ageLabelAr || ageLabelEn || (isPreview ? "7" : ""));
  const [raceTitle, setRaceTitle] = useState(headlineAr || headlineEn || (isPreview ? "سباق الأبطال" : ""));
  const [teamName, setTeamName] = useState(hostsAr || hostsEn || (isPreview ? "فريق ريان للسباقات" : ""));
  const [tagline, setTagline] = useState(poemAr || poemEn || (isPreview ? "استعدوا لأقوى سباق لهذا العام" : ""));
  const [venueText, setVenueText] = useState(venueAr || venueEn || (isPreview ? "حلبة السباق الداخلية — الرياض" : ""));
  const [cityText, setCityText] = useState(cityAr || cityEn || (isPreview ? "الرياض" : ""));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [tzState, setTzState] = useState(timezone || "Asia/Riyadh");
  const [mapUrlState, setMapUrlState] = useState(mapUrl || "");
  const [notesText, setNotesText] = useState(notesAr || notesEn || "");
  const [closingText, setClosingText] = useState(
    closingMessageAr || closingMessageEn || (isPreview ? "نراكم على خط الانطلاق!" : "")
  );
  const [driverPhotoUrl, setDriverPhotoUrl] = useState<string | null>(customPhotoUrl);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [showGames, setShowGames] = useState(true);
  const [showDriverCard, setShowDriverCard] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);

  // Car config & real challenge results
  const [car, setCar] = useState<GpCarConfig>(DEFAULT_CAR_CONFIG);
  const [reactionBestMs, setReactionBestMs] = useState<number | null>(null);
  const [miniRaceScore, setMiniRaceScore] = useState<number | null>(null);

  // Load saved car & personal best locally
  useEffect(() => {
    try {
      const savedCar = window.localStorage.getItem(`${storagePrefix}:car`);
      if (savedCar) setCar(JSON.parse(savedCar));
      const savedBest = window.localStorage.getItem(`${storagePrefix}:best_ms`);
      if (savedBest) setReactionBestMs(Number(savedBest));
    } catch {
      // ignore storage errors
    }
  }, [storagePrefix]);

  const handleCarChange = (next: GpCarConfig) => {
    setCar(next);
    try {
      window.localStorage.setItem(`${storagePrefix}:car`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleNewReactionBest = (ms: number) => {
    setReactionBestMs(ms);
    try {
      window.localStorage.setItem(`${storagePrefix}:best_ms`, String(ms));
    } catch {
      // ignore
    }
  };

  // RSVP state
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"ATTENDING" | "DECLINED" | null>(null);
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  // Countdown tick
  const [rem, setRem] = useState(() => computeCountdown(eventDate));
  useEffect(() => {
    setRem(computeCountdown(eventDateState));
    const id = window.setInterval(() => setRem(computeCountdown(eventDateState)), 1000);
    return () => window.clearInterval(id);
  }, [eventDateState]);

  useEffect(() => {
    if (disableLocalDraftOverwrite) {
      if (headlineAr || headlineEn) setRaceTitle(isAr ? headlineAr || headlineEn : headlineEn || headlineAr);
      if (hostsAr || hostsEn) setTeamName(isAr ? hostsAr || hostsEn : hostsEn || hostsAr);
      if (venueAr || venueEn) setVenueText(isAr ? venueAr || venueEn : venueEn || venueAr);
      if (eventDate) setEventDateState(eventDate);
      if (mapUrl) setMapUrlState(mapUrl);
    }
  }, [disableLocalDraftOverwrite, headlineAr, headlineEn, hostsAr, hostsEn, venueAr, venueEn, eventDate, mapUrl, isAr]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || GP_VIDEO;

  const launchVideo = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setRpmPct(100);
    setStage("video");
    window.setTimeout(() => {
      videoRef.current?.play().catch(() => {});
    }, 60);
  };

  const beginHold = () => {
    if (holdTimerRef.current) return;
    holdTimerRef.current = window.setInterval(() => {
      setRpmPct((prev) => {
        if (prev >= 100) {
          launchVideo();
          return 100;
        }
        return prev + 8;
      });
    }, 45);
  };

  const endHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setRpmPct((prev) => (prev >= 100 ? 100 : 0));
  };

  useEffect(() => () => endHold(), []);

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

  const resolvedMapHref =
    mapUrlState && /^https?:\/\//i.test(mapUrlState)
      ? mapUrlState
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [venueText, cityText].filter(Boolean).join(" ") || "Riyadh Karting Circuit"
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
    setRsvpDone(true);
    try {
      window.localStorage.setItem(
        `${storagePrefix}:rsvp`,
        JSON.stringify({
          name: rsvpName.trim(),
          status: rsvpStatus,
          companions: rsvpStatus === "ATTENDING" ? rsvpCompanions : 0,
          note: rsvpNote.trim(),
          carNumber: car.number,
        })
      );
    } catch {
      // ignore
    }
    onRsvpConfirm?.();
  };

  const jumpToStation = (idx: number, targetId: string) => {
    setActiveStationIdx(idx);
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const containerMaxW = viewportMode === "tablet" ? "max-w-3xl" : "max-w-xl";

  return (
    <div
      dir={dir}
      style={{
        backgroundColor: GP_PALETTE.carbon,
        color: GP_PALETTE.white,
        fontFamily: fontFamilyCss || undefined,
      }}
      className="relative w-full min-h-[720px] rounded-3xl overflow-hidden shadow-2xl border border-[#FF5900]/35"
    >
      {/* Top Race Control Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2.5 bg-[#101114]/92 backdrop-blur-md border-b border-[#FF5900]/30">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = locale === "ar" ? "en" : "ar";
              setLocale(next);
              onToggleLocale?.(next);
            }}
            className="px-2.5 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#F5F5F5] inline-flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#C6FF00]" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage !== "revealed" && (
            <button
              type="button"
              onClick={() => setStage("revealed")}
              className="px-2.5 py-1.5 rounded-full bg-[#FF5900] text-[#101114] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
            >
              <SkipForward className="w-3 h-3" />
              {isAr ? "تخطي للدعوة" : "Skip Intro"}
            </button>
          )}
        </div>
        {isPreview && (
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="px-3 py-1.5 rounded-full bg-[#C6FF00] text-[#101114] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isAr ? "تخصيص" : "Customize"}
          </button>
        )}
      </div>

      {/* OPENING: Realistic Engine Start Button (Hold OR Click fallback) */}
      {stage === "opening" && (
        <div className="relative min-h-[640px] flex flex-col items-center justify-center p-6 text-center bg-[#090A0D] overflow-hidden">
          <img src={GP_IMG.garage} alt="Racing Garage" className="absolute inset-0 w-full h-full object-cover opacity-30" />
          <div className="relative z-10 max-w-sm space-y-6">
            <p className="text-[11px] font-extrabold tracking-[0.25em] text-[#C6FF00]">
              {isAr ? "مركز التحكم بالسباق" : "RACE CONTROL CENTER"}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5F5] leading-tight">
              {tagline}
            </h1>

            {/* Circular Engine Start Button with live RPM ring */}
            <div className="relative mx-auto w-36 h-36 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="54" stroke="rgba(191,197,203,0.2)" strokeWidth="6" fill="none" />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  stroke={rpmPct > 65 ? "#C6FF00" : "#FF5900"}
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={339}
                  strokeDashoffset={339 - (339 * rpmPct) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <button
                type="button"
                onMouseDown={beginHold}
                onMouseUp={endHold}
                onMouseLeave={endHold}
                onTouchStart={beginHold}
                onTouchEnd={endHold}
                onClick={() => { if (rpmPct < 10) setRpmPct(20); }}
                className="w-28 h-28 rounded-full bg-gradient-to-br from-[#FF5900] to-[#B23800] border-2 border-[#F5F5F5]/60 shadow-[0_0_40px_rgba(255,89,0,0.65)] flex flex-col items-center justify-center text-[#101114] font-extrabold cursor-pointer select-none"
                aria-label={isAr ? "اضغط مطولاً لتشغيل المحرك" : "Hold to start engine"}
              >
                <Gauge className="w-7 h-7 mb-0.5" />
                <span className="text-[10px] tracking-wider">START</span>
                <span className="text-[10px] font-mono">{rpmPct}%</span>
              </button>
            </div>

            <p className="text-xs font-bold text-[#BFC5CB]">
              {isAr ? "اضغط مطولاً لتشغيل المحرك" : "Press and hold to ignite engine"}
            </p>
            <button
              type="button"
              onClick={launchVideo}
              className="px-5 py-2.5 rounded-full bg-white/15 border border-[#C6FF00]/60 text-xs font-bold text-[#C6FF00] cursor-pointer"
            >
              {isAr ? "تشغيل عادي مباشر" : "Standard Start"}
            </button>
          </div>
        </div>
      )}

      {/* VIDEO STAGE */}
      {stage === "video" && (
        <div className="relative min-h-[620px] flex items-center justify-center bg-black">
          {!videoError ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={GP_IMG.startingGrid}
              playsInline
              autoPlay
              muted={isMuted}
              onEnded={() => setStage("revealed")}
              onError={() => setVideoError(true)}
              className="w-full max-h-[680px] object-cover"
            />
          ) : (
            <img src={GP_IMG.startingGrid} alt="Starting Grid" className="w-full max-h-[640px] object-cover" />
          )}
          <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2 bg-[#101114]/85 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-[#FF5900]/40">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (isPlaying) { v.pause(); setIsPlaying(false); } else { v.play().catch(() => {}); setIsPlaying(true); } }} aria-label="Play/Pause" className="p-2 rounded-full bg-white/15 cursor-pointer">
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => setIsMuted((m) => !m)} aria-label="Mute/Unmute" className="p-2 rounded-full bg-white/15 cursor-pointer">
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => { setRpmPct(0); setStage("opening"); }} aria-label="Replay" className="p-2 rounded-full bg-white/15 cursor-pointer">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <button type="button" onClick={() => setStage("revealed")} className="px-4 py-1.5 rounded-full bg-[#C6FF00] text-[#101114] text-xs font-extrabold cursor-pointer">
              {isAr ? "انطلق إلى الحلبة" : "Enter Circuit"}
            </button>
          </div>
        </div>
      )}

      {/* REVEALED CIRCUIT EXPERIENCE */}
      {stage === "revealed" && (
        <div className={`mx-auto ${containerMaxW} px-3.5 sm:px-5 py-5 space-y-6`}>
          {/* SVG Racetrack Station Navigation Bar */}
          <div className="rounded-2xl bg-[#14161B] border border-[#BFC5CB]/20 p-3 space-y-2">
            <svg viewBox="0 0 360 32" className="w-full h-7" aria-hidden="true">
              <path d="M16 16 L344 16" stroke="rgba(191,197,203,0.25)" strokeWidth="6" strokeLinecap="round" />
              <path
                d="M16 16 L344 16"
                stroke="#FF5900"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={328}
                strokeDashoffset={328 - (328 * (activeStationIdx + 1)) / GP_CIRCUIT_STATIONS.length}
              />
              <circle
                cx={16 + (328 * activeStationIdx) / (GP_CIRCUIT_STATIONS.length - 1)}
                cy="16"
                r="7"
                fill="#C6FF00"
                stroke="#101114"
                strokeWidth="2"
              />
            </svg>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {GP_CIRCUIT_STATIONS.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => jumpToStation(idx, st.targetId)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                    activeStationIdx === idx
                      ? "bg-[#FF5900] border-[#C6FF00] text-[#101114]"
                      : "bg-[#101114] border-[#BFC5CB]/20 text-[#BFC5CB]"
                  }`}
                >
                  {st.code} · {isAr ? st.ar : st.en}
                </button>
              ))}
            </div>
          </div>

          {/* S1: Starting Grid Hero */}
          <section id="gp-hero" className="relative rounded-3xl overflow-hidden border border-[#FF5900]/45 shadow-2xl">
            <img src={GP_IMG.startingGrid} alt="Starting Grid" className="w-full h-[460px] object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/35 to-transparent" />
            <div className="absolute bottom-5 inset-x-5 space-y-2 text-center">
              <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#C6FF00]">
                {tagline}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5F5]">
                {isAr ? `سباق عيد ميلاد ${childName}` : `${childName}'s Grand Prix`}
              </h2>
              <p className="inline-block px-4 py-1 rounded-full bg-[#FF5900] text-[#101114] text-sm font-extrabold">
                {isAr ? `الجولة رقم ${ageNum}` : `LAP #${ageNum}`}
              </p>
            </div>
          </section>

          {/* S2: Driver Profile & Helmet */}
          <section id="gp-driver" className="rounded-3xl overflow-hidden border border-[#BFC5CB]/25 bg-[#14161B] grid sm:grid-cols-2 shadow-xl">
            <img src={driverPhotoUrl || GP_IMG.helmet} alt="Driver Helmet" className="w-full h-56 sm:h-full object-cover" />
            <div className="p-5 flex flex-col justify-center space-y-2.5">
              <p className="text-[11px] font-bold text-[#FF5900]">DRIVER PROFILE</p>
              <h3 className="text-2xl font-extrabold text-[#F5F5F5]">{childName || raceTitle}</h3>
              <p className="text-xs font-bold text-[#C6FF00]">{teamName}</p>
              <img src={GP_IMG.driverView} alt="Cockpit POV" className="w-full h-28 object-cover rounded-xl border border-[#BFC5CB]/20 mt-2" />
            </div>
          </section>

          {/* S3: Custom Racing Garage */}
          <CustomRacingGarage car={car} onChangeCar={handleCarChange} isAr={isAr} />

          {/* S4: Race Challenge (Reaction + Mini-Race) */}
          {showGames && (
            <section id="gp-challenge" className="space-y-4">
              <ReactionTimeChallenge bestMs={reactionBestMs} onNewBest={handleNewReactionBest} isAr={isAr} />
              <MiniRacingGame car={car} onFinishScore={setMiniRaceScore} isAr={isAr} />
            </section>
          )}

          {/* S5: Timing Board Countdown + Race Schedule */}
          <section id="gp-schedule" className="rounded-3xl overflow-hidden border border-[#FF5900]/40 bg-[#14161B] shadow-2xl">
            <div className="relative h-44 overflow-hidden">
              <img src={GP_IMG.circuit} alt="Indoor Circuit" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14161B] via-[#14161B]/35 to-transparent" />
              <div className="absolute bottom-3 inset-x-4">
                <p className="text-[11px] font-bold text-[#C6FF00]">RACE TIMING BOARD</p>
                <h3 className="text-xl font-extrabold text-[#F5F5F5]">{formattedDate}</h3>
              </div>
            </div>
            <div className="p-4 sm:p-5 space-y-4 text-center">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { v: rem.days, ar: "يوم", en: "DAY" },
                  { v: rem.hours, ar: "ساعة", en: "HRS" },
                  { v: rem.minutes, ar: "دقيقة", en: "MIN" },
                  { v: rem.seconds, ar: "ثانية", en: "SEC" },
                ].map((u) => (
                  <div key={u.en} className="rounded-xl bg-[#0C0D10] border border-[#FF5900]/50 py-3">
                    <div className="text-2xl font-mono font-extrabold text-[#C6FF00] tabular-nums">
                      {String(u.v).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-bold text-[#BFC5CB]">{isAr ? u.ar : u.en}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#BFC5CB]">
                {formattedTime} · {tzState}
              </p>
            </div>
          </section>

          {/* S6: Pit Stop Location */}
          <section id="gp-location" className="rounded-3xl overflow-hidden border border-[#BFC5CB]/25 bg-[#14161B] shadow-xl">
            <img src={GP_IMG.vipLounge} alt="VIP Trackside Lounge" className="w-full h-44 object-cover" />
            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-[#FF5900] font-extrabold">
                <MapPin className="w-4 h-4" />
                <span>{isAr ? "منطقة الصيانة · الموقع" : "PIT STOP · LOCATION"}</span>
              </div>
              <p className="text-sm font-bold text-[#F5F5F5]">{[venueText, cityText].filter(Boolean).join(" — ")}</p>
              {notesText && <p className="text-[#BFC5CB]">{notesText}</p>}
              <div className="flex flex-wrap gap-2">
                <a href={resolvedMapHref} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-xl bg-[#FF5900] text-[#101114] font-extrabold inline-flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" />
                  Google Maps
                </a>
                <button type="button" onClick={() => void handleCopyAddress()} className="px-3.5 py-2 rounded-xl bg-white/10 text-[#F5F5F5] font-bold inline-flex items-center gap-1 cursor-pointer">
                  {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#C6FF00]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy"}
                </button>
              </div>
              <AddToCalendar
                title={raceTitle}
                description={tagline}
                location={[venueText, cityText].filter(Boolean).join(" - ")}
                startDateTime={eventDateState}
                primaryColor={GP_PALETTE.orange}
              />
            </div>
          </section>

          {/* S7: Finish Line RSVP */}
          <section id="gp-rsvp" className="rounded-3xl p-5 border border-[#C6FF00]/40 bg-[#14161B] space-y-3 shadow-2xl">
            <h3 className="text-xl font-extrabold text-[#F5F5F5] inline-flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#C6FF00]" />
              {isAr ? "سجّل انضمامك إلى فريق السباق" : "Join the Race Team (RSVP)"}
            </h3>
            <form onSubmit={handleRsvpSubmit} className="space-y-3 text-xs">
              <input required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسم المتسابق / الضيف" : "Guest Name"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2.5 text-[#F5F5F5]" />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setRsvpStatus("ATTENDING")} className={`py-2.5 rounded-xl font-extrabold border cursor-pointer ${rsvpStatus === "ATTENDING" ? "bg-[#C6FF00] text-[#101114] border-[#C6FF00]" : "bg-[#0C0D10] text-[#F5F5F5] border-[#BFC5CB]/25"}`}>
                  {isAr ? "جاهز للانطلاق" : "Attending"}
                </button>
                <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`py-2.5 rounded-xl font-extrabold border cursor-pointer ${rsvpStatus === "DECLINED" ? "bg-[#FF5900] text-[#101114] border-[#FF5900]" : "bg-[#0C0D10] text-[#F5F5F5] border-[#BFC5CB]/25"}`}>
                  {isAr ? "أعتذر هذه الجولة" : "Decline"}
                </button>
              </div>
              {rsvpStatus === "ATTENDING" && (
                <div className="flex items-center justify-between">
                  <span>{isAr ? "عدد المرافقين" : "Companions"}</span>
                  <input type="number" min={0} max={15} value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Number(e.target.value) || 0)} className="w-20 rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-2 py-1 text-center text-[#F5F5F5]" />
                </div>
              )}
              <textarea rows={2} value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} placeholder={isAr ? "ملاحظات اختيارية" : "Optional note"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
              <button type="submit" disabled={!rsvpStatus || !rsvpName.trim()} className="w-full py-2.5 rounded-xl bg-[#FF5900] text-[#101114] font-extrabold disabled:opacity-50 cursor-pointer">
                {isAr ? "اعبر خط النهاية" : "Cross Finish Line"}
              </button>
              {rsvpDone && (
                <p className="flex items-center gap-2 font-extrabold text-[#C6FF00]">
                  <CheckCircle2 className="w-4 h-4" />
                  {isAr ? "تم رفع علم السباق وتسجيل حضورك!" : "Checkered flag raised — RSVP confirmed!"}
                </p>
              )}
            </form>
          </section>

          {/* Driver Card Exporter */}
          {showDriverCard && (
            <DriverCardExporter
              car={car}
              raceTitle={raceTitle}
              dateLabel={formattedDate}
              reactionBestMs={reactionBestMs}
              miniRaceScore={miniRaceScore}
              isAr={isAr}
            />
          )}

          {/* S8: Podium & Gift Kit Finale */}
          <section id="gp-podium" className="rounded-3xl overflow-hidden border border-[#FF5900]/45 bg-[#14161B] shadow-2xl">
            <div className="grid grid-cols-2">
              <img src={GP_IMG.trophy} alt="Championship Trophy" className="w-full h-56 object-cover" />
              <img src={GP_IMG.giftKit} alt="Driver Gift Kit" className="w-full h-56 object-cover" />
            </div>
            <div className="p-6 text-center space-y-3">
              <Trophy className="w-7 h-7 text-[#C6FF00] mx-auto" />
              <h2 className="text-2xl font-extrabold text-[#F5F5F5]">{closingText}</h2>
              <p className="text-xs font-bold text-[#FF5900]">{teamName}</p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button type="button" onClick={() => { setRpmPct(0); setStage("opening"); }} className="px-4 py-2 rounded-full bg-white/10 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? "إعادة السباق" : "Replay"}
                </button>
                <button type="button" onClick={() => { if (typeof navigator !== "undefined" && navigator.share) void navigator.share({ title: raceTitle, url: window.location.href }).catch(() => {}); }} className="px-4 py-2 rounded-full bg-[#C6FF00] text-[#101114] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                  <Share2 className="w-3.5 h-3.5" />
                  {isAr ? "مشاركة" : "Share"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Live Editor Drawer */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#14161B] border-s border-[#FF5900]/45 p-5 overflow-y-auto space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#BFC5CB]/20 pb-3">
              <h3 className="text-lg font-extrabold text-[#C6FF00]">
                {isAr ? "محرر سباق الأبطال" : "Grand Prix Editor"}
              </h3>
              <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full bg-white/10 cursor-pointer" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>
            <input value={childName} onChange={(e) => setChildName(e.target.value)} placeholder={isAr ? "اسم الطفل" : "Child Name"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            <input value={ageNum} onChange={(e) => setAgeNum(e.target.value)} placeholder={isAr ? "العمر / رقم الجولة" : "Age / Lap #"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            <input value={raceTitle} onChange={(e) => setRaceTitle(e.target.value)} placeholder={isAr ? "عنوان السباق" : "Race Title"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            <input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder={isAr ? "اسم الفريق" : "Team Name"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            <input value={venueText} onChange={(e) => setVenueText(e.target.value)} placeholder={isAr ? "الموقع" : "Venue"} className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            <input value={mapUrlState} onChange={(e) => setMapUrlState(e.target.value)} placeholder="Google Maps URL" className="w-full rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            <div className="grid grid-cols-2 gap-2">
              <input value={eventDateState} onChange={(e) => setEventDateState(e.target.value)} placeholder="ISO Date" className="rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
              <input value={tzState} onChange={(e) => setTzState(e.target.value)} placeholder="Asia/Riyadh" className="rounded-xl bg-[#0C0D10] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]" />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <label className="px-3 py-1.5 rounded-xl bg-[#FF5900] text-[#101114] font-bold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                {isAr ? "صورة السائق" : "Driver Photo"}
                <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setDriverPhotoUrl(URL.createObjectURL(f)); }} className="hidden" />
              </label>
              <label className="px-3 py-1.5 rounded-xl bg-white/10 cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                {isAr ? "استبدال الفيديو" : "Replace Video"}
                <input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCustomVideoUrl(URL.createObjectURL(f)); }} className="hidden" />
              </label>
            </div>
            <div className="space-y-2 border-t border-[#BFC5CB]/20 pt-3">
              <button type="button" onClick={() => setShowGames((v) => !v)} className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 cursor-pointer">
                <span>{isAr ? "الألعاب التفاعلية" : "Interactive Games"}</span>
                {showGames ? <Eye className="w-4 h-4 text-[#C6FF00]" /> : <EyeOff className="w-4 h-4 text-[#BFC5CB]" />}
              </button>
              <button type="button" onClick={() => setShowDriverCard((v) => !v)} className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 cursor-pointer">
                <span>{isAr ? "بطاقة السائق" : "Driver Card"}</span>
                {showDriverCard ? <Eye className="w-4 h-4 text-[#C6FF00]" /> : <EyeOff className="w-4 h-4 text-[#BFC5CB]" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
