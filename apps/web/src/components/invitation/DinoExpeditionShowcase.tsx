"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
  Compass,
  MapPin,
  Share2,
  Check,
  CheckCircle2,
  Package,
  X,
  Globe,
  Eye,
  EyeOff,
  Award,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  DINO_MEDIA,
  DINO_PALETTE,
  EXPEDITION_STATIONS,
  FOSSIL_PIECES,
  FUTURE_DINO_KIT_ITEMS,
  formatFieldCountdown,
  loadDinoProgress,
  saveDinoProgress,
  sanitizeDinoText,
  isSafeHttpUrl,
  type DinoDifficulty,
  type DinoMediaSlot,
  type DinoStationKey,
  type FossilPieceId,
} from "./dinoExpeditionModel";

const InteractiveFossilExcavation = dynamic(
  () => import("./DinoExpeditionModules").then((m) => m.InteractiveFossilExcavation),
  { ssr: false },
);
const DinosaurSkeletonLab = dynamic(
  () => import("./DinoExpeditionModules").then((m) => m.DinosaurSkeletonLab),
  { ssr: false },
);
const MyDiscoveryMuseum = dynamic(
  () => import("./DinoExpeditionModules").then((m) => m.MyDiscoveryMuseum),
  { ssr: false },
);
const PaleontologistCard = dynamic(
  () => import("./DinoExpeditionModules").then((m) => m.PaleontologistCard),
  { ssr: false },
);

export interface DinoExpeditionRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface DinoExpeditionShowcaseProps {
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
  cityAr?: string | null;
  cityEn?: string | null;
  addressAr?: string | null;
  addressEn?: string | null;
  mapUrl?: string | null;
  eventDate: string;
  timezone?: string | null;
  guestNameProp?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string | null;
  viewportMode?: "mobile" | "tablet";
  defaultPaperMode?: "ivory" | "dark";
  isPreview?: boolean;
  storageScope?: string | null;
  disableLocalDraftOverwrite?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: (payload?: DinoExpeditionRsvpPayload) => void | Promise<void>;
}

const ALL_PIECE_IDS: FossilPieceId[] = FOSSIL_PIECES.map((item) => item.id);

export function DinoExpeditionShowcase({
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
  cityAr,
  addressAr,
  mapUrl,
  eventDate,
  timezone,
  guestNameProp,
  closingMessageAr,
  closingMessageEn,
  notesAr,
  notesEn,
  customPhotoUrl,
  heroVideoUrl,
  fontFamilyCss,
  viewportMode = "mobile",
  isPreview = false,
  storageScope,
  onToggleLocale,
  onRsvpConfirm,
}: DinoExpeditionShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const storageKey = `invailix:dino-expedition:${storageScope || "default"}`;

  // Stage flow: sand-wipe -> video -> leader-reveal -> expedition-map
  const [stage, setStage] = useState<"sand" | "video" | "leader" | "map">("sand");
  const sandCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sandDrawingRef = useRef(false);
  const sandClearedCellsRef = useRef<Set<number>>(new Set());
  const [sandClearedPct, setSandClearedPct] = useState(0);

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  // Editor & station navigation
  const [showEditor, setShowEditor] = useState(false);
  const [activeStation, setActiveStation] = useState<DinoStationKey>("camp");

  // Dynamic editable state
  const [childName, setChildName] = useState(
    sanitizeDinoText(headlineAr, 48) || "ريّان",
  );
  const [childAge, setChildAge] = useState("7");
  const [hideAge, setHideAge] = useState(false);
  const [expeditionName, setExpeditionName] = useState(
    sanitizeDinoText(titleAr, 64) || "بعثة الديناصورات",
  );
  const [inviteMessage, setInviteMessage] = useState(
    sanitizeDinoText(poemAr, 240) ||
      "تم العثور على آثار أقدام قديمة في صحرائنا! انضم إلينا في بعثة تنقيب استكشافية مليئة بالمتعة والمعرفة.",
  );
  const [guestName, setGuestName] = useState(sanitizeDinoText(guestNameProp, 44));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [venueName, setVenueName] = useState(
    sanitizeDinoText(venueAr, 80) || "الرياض",
  );
  const [addressText, setAddressText] = useState(
    sanitizeDinoText(addressAr || cityAr || "", 120),
  );
  const [customMapUrl, setCustomMapUrl] = useState(mapUrl || "");
  const [leaderPhoto, setLeaderPhoto] = useState<string>(
    customPhotoUrl || DINO_MEDIA.fieldCamp,
  );
  const [mediaOverrides, setMediaOverrides] = useState<Partial<Record<DinoMediaSlot, string>>>({});
  const [customVideo, setCustomVideo] = useState<string>(heroVideoUrl || DINO_MEDIA.video);
  const [primaryColor, setPrimaryColor] = useState<string>(DINO_PALETTE.expeditionGreen);
  const [accentColor, setAccentColor] = useState<string>(DINO_PALETTE.adventureOrange);
  const [enableExcavation, setEnableExcavation] = useState(true);
  const [enableLab, setEnableLab] = useState(true);
  const [difficulty, setDifficulty] = useState<DinoDifficulty>("medium");
  const [hiddenStations, setHiddenStations] = useState<Record<string, boolean>>({});

  // Persisted fossil collection & skeleton assembly progress
  const [collectedIds, setCollectedIds] = useState<FossilPieceId[]>([]);
  const [placedIds, setPlacedIds] = useState<FossilPieceId[]>([]);
  const [museumName, setMuseumName] = useState("");
  const [progressHydrated, setProgressHydrated] = useState(false);

  useEffect(() => {
    const saved = loadDinoProgress(storageKey);
    setCollectedIds(saved.collectedIds);
    setPlacedIds(saved.placedIds);
    setMuseumName(saved.museumName);
    setProgressHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (!progressHydrated) return;
    saveDinoProgress(storageKey, { collectedIds, placedIds, museumName });
  }, [storageKey, collectedIds, placedIds, museumName, progressHydrated]);

  // Sand opening canvas setup
  useEffect(() => {
    if (stage !== "sand") return;
    const canvas = sandCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#E2C39A");
    grad.addColorStop(0.5, "#D1AB7D");
    grad.addColorStop(1, "#BA8E5C");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grains + footprint impressions
    ctx.fillStyle = "rgba(101, 67, 50, 0.14)";
    for (let i = 0; i < 320; i += 1) {
      const gx = (i * 89) % canvas.width;
      const gy = (i * 47) % canvas.height;
      ctx.fillRect(gx, gy, 2.5, 2.5);
    }
    const prints = [
      { x: 100, y: 420 },
      { x: 190, y: 310 },
      { x: 260, y: 190 },
    ];
    for (const pt of prints) {
      ctx.fillStyle = "rgba(101, 67, 50, 0.18)";
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, 18, 12, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(pt.x - 16, pt.y - 18, 7, 13, -0.5, 0, Math.PI * 2);
      ctx.ellipse(pt.x, pt.y - 24, 7, 14, -0.2, 0, Math.PI * 2);
      ctx.ellipse(pt.x + 16, pt.y - 18, 7, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [stage]);

  const handleSandWipe = (clientX: number, clientY: number) => {
    const canvas = sandCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(nx * canvas.width, ny * canvas.height, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    const cell = Math.floor(ny * 8) * 8 + Math.floor(nx * 8);
    sandClearedCellsRef.current.add(cell);
    const pct = Math.min(100, Math.round((sandClearedCellsRef.current.size / 64) * 100));
    setSandClearedPct(pct);
    if (pct >= 28) {
      setStage("video");
    }
  };

  // Countdown tick
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const countdown = useMemo(
    () => formatFieldCountdown(eventDateState, nowMs),
    [eventDateState, nowMs],
  );

  // RSVP state
  const [rsvpName, setRsvpName] = useState(sanitizeDinoText(guestNameProp, 48));
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [rsvpStamped, setRsvpStamped] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const mediaOf = (slot: DinoMediaSlot): string => mediaOverrides[slot] || DINO_MEDIA[slot];

  const handleToggleLocale = () => {
    const next = isAr ? "en" : "ar";
    setLocale(next);
    if (next === "en" && expeditionName === "بعثة الديناصورات") {
      setExpeditionName("DINO EXPEDITION — THE LOST FOSSILS");
    } else if (next === "ar" && expeditionName === "DINO EXPEDITION — THE LOST FOSSILS") {
      setExpeditionName("بعثة الديناصورات");
    }
    onToggleLocale?.(next);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRsvpConfirm?.({
      status: rsvpStatus,
      companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
      guestName: sanitizeDinoText(rsvpName, 60) || (isAr ? "مستكشف كريم" : "Honored Explorer"),
      wish: sanitizeDinoText(rsvpNotes, 180) || undefined,
    });
    setRsvpStamped(true);
  };

  const handleShare = async () => {
    const text = isAr
      ? `دعوة للانضمام إلى ${expeditionName} — قائد البعثة: ${childName}`
      : `Join ${expeditionName} — Expedition Leader: ${childName}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: expeditionName, text, url: window.location.href });
        return;
      }
      await navigator.clipboard?.writeText(`${text} ${window.location.href}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // Dismissed
    }
  };

  const jumpToStation = (key: DinoStationKey) => {
    setActiveStation(key);
    const el = document.getElementById(`dino-station-${key}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const visibleStations = useMemo(
    () =>
      EXPEDITION_STATIONS.filter((st) => {
        if (hiddenStations[st.key]) return false;
        if (st.key === "excavation" && !enableExcavation) return false;
        if (st.key === "lab" && !enableLab) return false;
        return true;
      }),
    [hiddenStations, enableExcavation, enableLab],
  );

  const activeStationIdx = Math.max(
    0,
    visibleStations.findIndex((st) => st.key === activeStation),
  );

  const dateDisplay = useMemo(() => {
    const d = new Date(eventDateState);
    if (!Number.isFinite(d.getTime())) return eventDateState;
    return d.toLocaleDateString(isAr ? "ar-SA" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone || "Asia/Riyadh",
    });
  }, [eventDateState, isAr, timezone]);

  const timeDisplay = useMemo(() => {
    const d = new Date(eventDateState);
    if (!Number.isFinite(d.getTime())) return "";
    return d.toLocaleTimeString(isAr ? "ar-SA" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone || "Asia/Riyadh",
    });
  }, [eventDateState, isAr, timezone]);

  const resolvedMapHref = isSafeHttpUrl(customMapUrl)
    ? customMapUrl
    : `https://maps.google.com/?q=${encodeURIComponent(addressText || venueName || "Riyadh")}`;

  const containerWidth = viewportMode === "tablet" ? "max-w-[740px]" : "max-w-[440px]";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      data-testid="dino-expedition-showcase"
      style={{
        fontFamily: fontFamilyCss || undefined,
        ["--dino-primary" as string]: primaryColor,
        ["--dino-accent" as string]: accentColor,
      }}
      className={`relative mx-auto w-full ${containerWidth} overflow-hidden rounded-[2rem] border border-[#654332]/40 bg-[#F1E6CF] text-[#242822] shadow-2xl`}
    >
      {/* Top Expedition Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#242822] px-4 py-2.5 text-[#F1E6CF]">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 shrink-0 text-[#D76A32]" />
          <span className="truncate text-xs font-black">{expeditionName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLocale}
            className="inline-flex items-center gap-1 rounded-full border border-[#D6B38A]/40 px-2.5 py-1 text-[10px] font-bold text-[#D6B38A]"
          >
            <Globe className="w-3 h-3" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage === "map" && (
            <button
              type="button"
              onClick={() => setShowEditor((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full bg-[#D76A32] px-2.5 py-1 text-[10px] font-bold text-white"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {isAr ? "تخصيص" : "Edit"}
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: Interactive Sand Wipe Opening */}
      {stage === "sand" && (
        <section
          data-testid="dino-sand-opener"
          className="relative h-[600px] w-full overflow-hidden bg-[#654332] select-none"
        >
          <img
            src={mediaOf("fossil")}
            alt={isAr ? "أحفورة البعثة" : "Expedition fossil emblem"}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#242822]/30" />
          <canvas
            ref={sandCanvasRef}
            width={400}
            height={600}
            className="absolute inset-0 h-full w-full touch-none cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              sandDrawingRef.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              handleSandWipe(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!sandDrawingRef.current) return;
              handleSandWipe(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              sandDrawingRef.current = false;
            }}
            onPointerCancel={() => {
              sandDrawingRef.current = false;
            }}
          />

          <div className="pointer-events-none absolute inset-x-6 top-14 rounded-2xl border border-[#F1E6CF]/40 bg-[#242822]/80 p-5 text-center text-[#F1E6CF] backdrop-blur">
            <p className="text-[11px] font-bold tracking-widest uppercase text-[#D76A32]">
              {expeditionName}
            </p>
            <h1 className="mt-2 text-2xl font-black">
              {isAr ? "هناك اكتشاف ينتظرك" : "A Discovery Awaits You"}
            </h1>
            <p className="mt-1.5 text-xs font-semibold text-[#D6B38A]">
              {isAr ? "امسح الرمال لتبدأ المغامرة" : "Brush away the sand to begin"}
            </p>
            <p className="mt-2 text-[11px] font-black text-[#F1E6CF] tabular-nums">
              {sandClearedPct}%
            </p>
          </div>

          <div className="absolute inset-x-6 bottom-8 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setStage("video")}
              className="w-full rounded-2xl bg-[#D76A32] px-4 py-3 text-sm font-black text-white shadow-lg"
            >
              {isAr ? "تشغيل فيلم البعثة مباشرة" : "Launch Expedition Film"}
            </button>
            <button
              type="button"
              onClick={() => setStage("map")}
              className="w-full rounded-xl bg-[#242822]/80 px-4 py-2 text-xs font-bold text-[#F1E6CF]"
            >
              {isAr ? "تخطي إلى خريطة الاستكشاف" : "Skip to Expedition Map"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 2: Cinematic Expedition Video */}
      {stage === "video" && (
        <section
          data-testid="dino-video-stage"
          className="relative h-[580px] w-full overflow-hidden bg-[#242822] flex flex-col justify-between"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={customVideo}
              poster={mediaOf("sunset")}
              autoPlay
              muted={videoMuted}
              playsInline
              onEnded={() => setStage("leader")}
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={mediaOf("sunset")}
              alt={expeditionName}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#242822]/90 via-transparent to-[#242822]/45" />

          <div className="relative z-10 flex items-center justify-between p-4">
            <span className="rounded-full bg-[#47543B] px-3 py-1 text-[10px] font-black text-[#F1E6CF]">
              {isAr ? "سجل البعثة المرئي" : "Field Film"}
            </span>
            <button
              type="button"
              onClick={() => setStage("leader")}
              className="inline-flex items-center gap-1 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>

          <div className="relative z-10 p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const el = videoRef.current;
                  if (!el) return;
                  if (el.paused) {
                    void el.play().catch(() => {});
                    setVideoPlaying(true);
                  } else {
                    el.pause();
                    setVideoPlaying(false);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur"
              >
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {videoPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => setVideoMuted((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur"
              >
                {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {videoMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = videoRef.current;
                  if (!el) return;
                  el.currentTime = 0;
                  void el.play().catch(() => {});
                  setVideoPlaying(true);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isAr ? "إعادة" : "Replay"}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setStage("leader")}
              className="w-full rounded-2xl bg-[#D76A32] px-4 py-3 text-sm font-black text-white"
            >
              {isAr ? "تعرّف على قائد البعثة" : "Meet the Expedition Leader"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: Leader Reveal */}
      {stage === "leader" && (
        <section
          data-testid="dino-leader-reveal"
          className="relative min-h-[540px] flex flex-col items-center justify-center bg-[#242822] px-6 py-10 text-center text-[#F1E6CF]"
        >
          <img
            src={mediaOf("gate")}
            alt={expeditionName}
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="relative z-10 w-full max-w-xs space-y-4 rounded-3xl border-2 border-[#D6B38A] bg-[#242822]/90 p-6 shadow-2xl">
            <img
              src={leaderPhoto}
              alt={childName}
              className="mx-auto h-28 w-28 rounded-full border-4 border-[#D76A32] object-cover shadow"
            />
            <p className="text-xs font-bold tracking-widest uppercase text-[#D6B38A]">
              {isAr ? "قائد البعثة" : "Expedition Leader"}
            </p>
            <h2 className="text-3xl font-black text-[#F1E6CF]">{childName}</h2>
            {!hideAge && childAge && (
              <p className="inline-block rounded-full bg-[#47543B] px-4 py-1 text-sm font-bold text-[#F1E6CF]">
                {isAr ? `بمناسبة بلوغه ${childAge} سنوات` : `Celebrating Age ${childAge}`}
              </p>
            )}
            <button
              type="button"
              onClick={() => setStage("map")}
              className="mt-2 w-full rounded-2xl bg-[#D76A32] px-4 py-3 text-sm font-black text-white shadow"
            >
              {isAr ? "ادخل خريطة الاستكشاف الجيولوجية" : "Enter Geological Map"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 4: Geological Expedition Map (8 Stations) */}
      {stage === "map" && (
        <div data-testid="dino-expedition-map" className="space-y-5 p-4 pb-8">
          {/* Interactive SVG Geological Route Header */}
          <div className="rounded-3xl border border-[#654332]/30 bg-[#E7CFAF] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-[#242822]">
                {isAr ? "خريطة البعثة الجيولوجية (8 محطات)" : "Geological Expedition Route"}
              </p>
              <span className="text-[10px] font-bold text-[#47543B] tabular-nums">
                {activeStationIdx + 1} / {visibleStations.length}
              </span>
            </div>

            <svg viewBox="0 0 360 52" className="w-full h-12" aria-hidden="true">
              <path
                d="M16 28 Q90 6 180 28 T344 28"
                fill="none"
                stroke="#654332"
                strokeWidth="3"
                strokeDasharray="6 6"
              />
              {visibleStations.map((st, idx) => {
                const x = 18 + (idx / Math.max(1, visibleStations.length - 1)) * 324;
                const y = idx % 2 === 0 ? 22 : 34;
                const passed = idx <= activeStationIdx;
                return (
                  <g key={st.key}>
                    <circle
                      cx={x}
                      cy={y}
                      r={passed ? 7 : 5}
                      fill={passed ? "#D76A32" : "#F1E6CF"}
                      stroke="#47543B"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap gap-1.5">
              {visibleStations.map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => jumpToStation(st.key)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    activeStation === st.key
                      ? "bg-[#47543B] text-[#F1E6CF]"
                      : "bg-white/80 text-[#654332] hover:bg-white"
                  }`}
                >
                  {st.index}. {isAr ? st.labelAr : st.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Station 1: Base Camp */}
          {!hiddenStations.camp && (
            <section
              id="dino-station-camp"
              className="overflow-hidden rounded-3xl border border-[#654332]/30 bg-white shadow-md"
            >
              <div className="relative h-80 w-full">
                <img
                  src={mediaOf("gate")}
                  alt={isAr ? "بوابة معسكر المستكشفين" : "Expedition camp wooden gate"}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-8 top-24 rounded-lg border-2 border-[#654332] bg-[#F1E6CF]/95 px-3 py-1.5 text-center shadow-lg">
                  <p className="text-sm font-black text-[#242822]">{expeditionName}</p>
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#242822]/90 via-[#242822]/40 to-transparent p-4 text-[#F1E6CF]">
                  <p className="text-[10px] font-bold text-[#D76A32]">
                    {isAr ? "المحطة 01 · معسكر المستكشفين" : "Station 01 · Base Camp"}
                  </p>
                  <p className="text-lg font-black">{isAr ? titleAr : titleEn}</p>
                </div>
              </div>
            </section>
          )}

          {/* Station 2: Expedition Leader */}
          {!hiddenStations.leader && (
            <section
              id="dino-station-leader"
              className="rounded-3xl border border-[#654332]/30 bg-white p-4 shadow-md space-y-3"
            >
              <p className="text-[10px] font-black text-[#D76A32]">
                {isAr ? "المحطة 02 · التعرف على قائد البعثة" : "Station 02 · Expedition Leader"}
              </p>
              <img
                src={leaderPhoto}
                alt={childName}
                className="h-48 w-full rounded-2xl object-cover"
              />
              <div className="space-y-1">
                <h3 className="text-xl font-black text-[#242822]">{childName}</h3>
                {!hideAge && childAge && (
                  <p className="text-xs font-bold text-[#47543B]">
                    {isAr ? `بمناسبة بلوغه ${childAge} سنوات` : `Turning ${childAge}`}
                  </p>
                )}
                {guestName && (
                  <p className="text-xs font-bold text-[#D76A32]">
                    {isAr ? `إلى المستكشف العزيز: ${guestName}` : `To Explorer: ${guestName}`}
                  </p>
                )}
              </div>
              <p className="text-xs leading-relaxed font-semibold text-[#654332]">
                {inviteMessage}
              </p>
              {(hostsAr || hostsEn) && (
                <p className="rounded-xl bg-[#F1E6CF] px-3 py-2 text-[11px] font-bold text-[#242822]">
                  {isAr ? hostsAr : hostsEn}
                </p>
              )}
            </section>
          )}

          {/* Station 3: Excavation Site */}
          {enableExcavation && !hiddenStations.excavation && (
            <section id="dino-station-excavation" className="space-y-3">
              <div className="overflow-hidden rounded-3xl border border-[#654332]/25 bg-white">
                <img
                  src={mediaOf("excavation")}
                  alt={isAr ? "منطقة التنقيب" : "Excavation tables"}
                  className="h-40 w-full object-cover"
                />
                <p className="px-4 py-2 text-[11px] font-black text-[#47543B]">
                  {isAr ? "المحطة 03 · منطقة التنقيب الميدانية" : "Station 03 · Field Excavation"}
                </p>
              </div>
              <InteractiveFossilExcavation
                isAr={isAr}
                difficulty={difficulty}
                collectedIds={collectedIds}
                onCollectPiece={(id) =>
                  setCollectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
                }
                onCollectAllAccessible={() => setCollectedIds([...ALL_PIECE_IDS])}
              />
            </section>
          )}

          {/* Station 4: Skeleton Lab */}
          {enableLab && !hiddenStations.lab && (
            <section id="dino-station-lab" className="space-y-3">
              <div className="overflow-hidden rounded-3xl border border-[#654332]/25 bg-white">
                <img
                  src={mediaOf("museum")}
                  alt={isAr ? "مختبر الهياكل" : "Sauropod skeleton museum pavilion"}
                  className="h-44 w-full object-cover"
                />
                <p className="px-4 py-2 text-[11px] font-black text-[#47543B]">
                  {isAr ? "المحطة 04 · مختبر تركيب الهياكل" : "Station 04 · Skeleton Lab"}
                </p>
              </div>
              <DinosaurSkeletonLab
                isAr={isAr}
                difficulty={difficulty}
                collectedIds={collectedIds}
                placedIds={placedIds}
                onPlacePiece={(id) =>
                  setPlacedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
                }
                onUnlockAll={() => setCollectedIds([...ALL_PIECE_IDS])}
              />
            </section>
          )}

          {/* Station 5: Field Instrument Countdown & Event Details */}
          {!hiddenStations.details && (
            <section
              id="dino-station-details"
              className="rounded-3xl border border-[#654332]/30 bg-white p-4 shadow-md space-y-4"
            >
              <p className="text-[10px] font-black text-[#D76A32]">
                {isAr ? "المحطة 05 · معلومات المناسبة والعد التنازلي" : "Station 05 · Event Details"}
              </p>
              <div
                data-testid="dino-field-countdown"
                className="rounded-2xl border-2 border-[#47543B] bg-[#242822] p-4 text-center text-[#F1E6CF]"
              >
                <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-[#D6B38A]">
                  <Compass className="w-4 h-4 text-[#D76A32] animate-spin" style={{ animationDuration: "14s" }} />
                  <span>{timezone || "Asia/Riyadh"}</span>
                </div>
                {countdown.expired ? (
                  <p className="mt-2 text-base font-black text-[#D76A32]">
                    {isAr ? "انطلقت البعثة الآن!" : "The expedition has begun!"}
                  </p>
                ) : (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {[
                      { val: countdown.days, ar: "يوم", en: "D" },
                      { val: countdown.hours, ar: "ساعة", en: "H" },
                      { val: countdown.minutes, ar: "دقيقة", en: "M" },
                      { val: countdown.seconds, ar: "ثانية", en: "S" },
                    ].map((u) => (
                      <div key={u.en} className="rounded-xl bg-[#47543B]/60 py-2">
                        <p className="text-xl font-black text-[#F1E6CF] tabular-nums">
                          {String(u.val).padStart(2, "0")}
                        </p>
                        <p className="text-[10px] font-bold text-[#D6B38A]">
                          {isAr ? u.ar : u.en}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-black text-[#242822]">
                  {dateDisplay}
                  {timeDisplay ? ` · ${timeDisplay}` : ""}
                </p>
                {(notesAr || notesEn) && (
                  <p className="text-[#654332]">{isAr ? notesAr : notesEn}</p>
                )}
              </div>
              <AddToCalendar
                title={expeditionName}
                description={inviteMessage}
                location={addressText || venueName}
                startDateTime={eventDateState}
                primaryColor={primaryColor}
              />
            </section>
          )}

          {/* Station 6: Location */}
          {!hiddenStations.location && (
            <section
              id="dino-station-location"
              className="rounded-3xl border border-[#654332]/30 bg-white p-4 shadow-md space-y-3"
            >
              <p className="text-[10px] font-black text-[#47543B]">
                {isAr ? "المحطة 06 · موقع المعسكر" : "Station 06 · Camp Location"}
              </p>
              <div className="relative overflow-hidden rounded-2xl">
                <img
                  src={mediaOf("sunset")}
                  alt={venueName}
                  className="h-44 w-full object-cover"
                />
                <div className="absolute top-3 start-3 inline-flex items-center gap-1 rounded-full bg-[#D76A32] px-3 py-1 text-[10px] font-black text-white shadow">
                  <MapPin className="w-3 h-3" />
                  {venueName}
                </div>
              </div>
              {addressText && <p className="text-xs font-semibold text-[#654332]">{addressText}</p>}
              <div className="flex gap-2">
                <a
                  href={resolvedMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#47543B] px-3 py-2.5 text-xs font-black text-[#F1E6CF]"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {isAr ? "الاتجاهات الحقيقية" : "Directions"}
                </a>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#654332]/30 bg-[#F1E6CF] px-3 py-2.5 text-xs font-bold text-[#242822]"
                >
                  {shareCopied ? <Check className="w-3.5 h-3.5 text-[#47543B]" /> : <Share2 className="w-3.5 h-3.5" />}
                  {shareCopied ? (isAr ? "نُسخ" : "Copied") : isAr ? "مشاركة" : "Share"}
                </button>
              </div>
            </section>
          )}

          {/* Station 7: Join Expedition RSVP */}
          {!hiddenStations.rsvp && (
            <section
              id="dino-station-rsvp"
              data-testid="dino-rsvp-section"
              className="rounded-3xl border border-[#654332]/30 bg-white p-4 shadow-md space-y-3"
            >
              <p className="text-[10px] font-black text-[#D76A32]">
                {isAr ? "المحطة 07 · الانضمام إلى فريق المستكشفين" : "Station 07 · Join Expedition"}
              </p>
              <img
                src={mediaOf("celebration")}
                alt={isAr ? "مأدبة المعسكر" : "Camp banquet table"}
                className="h-40 w-full rounded-2xl object-cover"
              />
              {!rsvpStamped ? (
                <form onSubmit={handleRsvpSubmit} className="space-y-2.5 text-xs">
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder={isAr ? "الاسم" : "Explorer name"}
                    className="w-full rounded-xl border border-[#654332]/30 bg-[#F1E6CF]/40 px-3 py-2 font-semibold"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("CONFIRMED")}
                      className={`rounded-xl border px-3 py-2 font-black ${
                        rsvpStatus === "CONFIRMED"
                          ? "border-[#47543B] bg-[#47543B] text-[#F1E6CF]"
                          : "border-[#654332]/25 bg-white text-[#242822]"
                      }`}
                    >
                      {isAr ? "سأنضم للبعثة" : "Joining"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("DECLINED")}
                      className={`rounded-xl border px-3 py-2 font-black ${
                        rsvpStatus === "DECLINED"
                          ? "border-[#654332] bg-[#654332] text-white"
                          : "border-[#654332]/25 bg-white text-[#242822]"
                      }`}
                    >
                      {isAr ? "أعتذر" : "Unable"}
                    </button>
                  </div>
                  {rsvpStatus === "CONFIRMED" && (
                    <label className="flex items-center justify-between rounded-xl border border-[#654332]/25 px-3 py-2">
                      <span className="font-bold">{isAr ? "عدد المرافقين" : "Companions"}</span>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={rsvpCompanions}
                        onChange={(e) => setRsvpCompanions(Math.max(0, Number(e.target.value) || 0))}
                        className="w-16 rounded-lg border border-[#654332]/30 px-2 py-1 text-center font-black tabular-nums"
                      />
                    </label>
                  )}
                  <textarea
                    rows={2}
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder={isAr ? "ملاحظات اختيارية" : "Optional notes"}
                    className="w-full rounded-xl border border-[#654332]/30 bg-[#F1E6CF]/40 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-[#D76A32] px-4 py-3 text-sm font-black text-white shadow"
                  >
                    {isAr ? "تأكيد الانضمام" : "Confirm Join"}
                  </button>
                  {isPreview && (
                    <p className="text-[10px] text-[#654332] text-center">
                      {isAr
                        ? "وضع المعاينة: يتم تسجيل الاستجابة محلياً داخل المتصفح فقط."
                        : "Preview mode: response recorded locally only."}
                    </p>
                  )}
                </form>
              ) : (
                <div
                  data-testid="dino-rsvp-stamp"
                  className="rounded-2xl border-2 border-dashed border-[#47543B] bg-[#F1E6CF] p-5 text-center space-y-2"
                >
                  <CheckCircle2 className="mx-auto w-10 h-10 text-[#47543B]" />
                  <p className="inline-flex items-center gap-1 rounded-full bg-[#D76A32] px-4 py-1 text-xs font-black text-white">
                    <Award className="w-3.5 h-3.5" />
                    {isAr ? "تم تسجيلك ضمن فريق البعثة" : "Registered on Expedition Team"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpStamped(false)}
                    className="block mx-auto text-[11px] font-bold text-[#654332] underline"
                  >
                    {isAr ? "تعديل البيانات" : "Edit response"}
                  </button>
                </div>
              )}
              {(closingMessageAr || closingMessageEn) && (
                <p className="text-center text-xs font-semibold text-[#654332]">
                  {isAr ? closingMessageAr : closingMessageEn}
                </p>
              )}
            </section>
          )}

          {/* Station 8: Discovery Museum + Paleontologist Card + Future Kit Schema */}
          {!hiddenStations.museum && (
            <section id="dino-station-museum" className="space-y-4">
              <MyDiscoveryMuseum
                isAr={isAr}
                collectedIds={collectedIds}
                museumName={museumName}
                onMuseumNameChange={setMuseumName}
              />
              <PaleontologistCard
                isAr={isAr}
                defaultGuestName={guestName}
                expeditionName={expeditionName}
                leaderName={childName}
                discoveredCount={collectedIds.length}
                skeletonComplete={placedIds.length === FOSSIL_PIECES.length}
                dateLabel={dateDisplay}
              />
              {/* Extensible future physical kit schema (zero prices/fake checkout) */}
              <div className="rounded-3xl border border-[#654332]/30 bg-white p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#654332]" />
                  <h4 className="text-xs font-black text-[#242822]">
                    {isAr
                      ? "تجهيزات البعثة المستقبلية (هيكل قابل للتوسع)"
                      : "Future Expedition Kit Schema"}
                  </h4>
                </div>
                <img
                  src={mediaOf("discoveryKit")}
                  alt={isAr ? "صندوق وأدوات الاكتشاف" : "Discovery kit box and tools"}
                  className="h-44 w-full rounded-2xl object-cover"
                />
                <ul className="grid grid-cols-1 gap-1.5 text-[11px]">
                  {FUTURE_DINO_KIT_ITEMS.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border border-[#654332]/15 bg-[#F1E6CF]/60 px-2.5 py-1.5"
                    >
                      <span className="font-bold text-[#242822]">
                        {isAr ? item.titleAr : item.titleEn}
                      </span>
                      <span className="text-[10px] font-semibold text-[#654332]">
                        {isAr ? "قريباً" : "Planned"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                sandClearedCellsRef.current.clear();
                setSandClearedPct(0);
                setStage("sand");
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#654332] hover:text-[#D76A32]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة افتتاحية الرمال والفيلم" : "Replay sand wipe & film"}
            </button>
          </div>
        </div>
      )}

      {/* LIVE EDITOR DRAWER */}
      {showEditor && (
        <div
          data-testid="dino-editor-drawer"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] max-h-[82vh] overflow-y-auto rounded-t-3xl border-t-4 border-[#D76A32] bg-[#F1E6CF] p-5 shadow-2xl space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[#242822]">
              {isAr ? "محرر بعثة الديناصورات" : "Dino Expedition Editor"}
            </h3>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="rounded-full bg-white p-1.5 text-[#242822]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold text-[#654332]">{isAr ? "اسم الطفل" : "Child name"}</span>
              <input
                type="text"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-[#654332]">{isAr ? "العمر" : "Age"}</span>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5 font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setHideAge((prev) => !prev)}
                  className="rounded-xl border border-[#654332]/30 bg-white px-2"
                >
                  {hideAge ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-bold text-[#654332]">{isAr ? "اسم البعثة" : "Expedition name"}</span>
            <input
              type="text"
              value={expeditionName}
              onChange={(e) => setExpeditionName(e.target.value)}
              className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5 font-semibold"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-[#654332]">{isAr ? "رسالة الدعوة" : "Invitation message"}</span>
            <textarea
              rows={2}
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold text-[#654332]">{isAr ? "اسم المدعو" : "Guest name"}</span>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-[#654332]">{isAr ? "مستوى الصعوبة" : "Difficulty"}</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DinoDifficulty)}
                className="w-full rounded-xl border border-[#654332]/30 bg-white px-2 py-1.5 font-semibold"
              >
                <option value="easy">{isAr ? "سهل" : "Easy"}</option>
                <option value="medium">{isAr ? "متوسط" : "Medium"}</option>
                <option value="hard">{isAr ? "تحدي" : "Hard"}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold text-[#654332]">{isAr ? "التاريخ والوقت" : "Date & Time"}</span>
              <input
                type="datetime-local"
                value={eventDateState.slice(0, 16)}
                onChange={(e) => setEventDateState(e.target.value)}
                className="w-full rounded-xl border border-[#654332]/30 bg-white px-2 py-1.5 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-[#654332]">{isAr ? "الموقع" : "Venue"}</span>
              <input
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-bold text-[#654332]">{isAr ? "رابط الخريطة" : "Map URL"}</span>
            <input
              type="url"
              value={customMapUrl}
              onChange={(e) => setCustomMapUrl(e.target.value)}
              className="w-full rounded-xl border border-[#654332]/30 bg-white px-2.5 py-1.5 font-semibold"
            />
          </label>

          {/* Media replacement for leader photo, video, and all 8 slots */}
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#654332] bg-white px-2 py-2 font-bold">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "صورة القائد" : "Leader photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setLeaderPhoto(URL.createObjectURL(file));
                }}
              />
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#654332] bg-white px-2 py-2 font-bold">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "استبدال الفيديو" : "Replace video"}
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setCustomVideo(URL.createObjectURL(file));
                    setVideoFailed(false);
                  }
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {(["gate", "museum", "excavation", "fossil", "fieldCamp", "celebration", "discoveryKit", "sunset"] as DinoMediaSlot[]).map(
              (slot, idx) => (
                <label
                  key={slot}
                  className="cursor-pointer rounded-lg border border-[#654332]/25 bg-white px-1.5 py-1.5 text-center text-[10px] font-bold"
                >
                  {isAr ? `صورة ${idx + 1}` : `Img ${idx + 1}`}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = URL.createObjectURL(file);
                        setMediaOverrides((prev) => ({ ...prev, [slot]: url }));
                      }
                    }}
                  />
                </label>
              ),
            )}
          </div>
          <p className="text-[10px] text-[#654332]">
            {isAr
              ? "استبدال الفيديو والصور هنا للمعاينة المحلية الفورية؛ رفع الخادم الدائم يدعم PNG/JPG/WebP حتى 3 MB."
              : "Video and image slots preview locally; backend upload supports PNG/JPG/WebP up to 3 MB."}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#654332]/20">
              <span>{isAr ? "لون البعثة" : "Primary"}</span>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-6 w-8" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#654332]/20">
              <span>{isAr ? "لون المغامرة" : "Accent"}</span>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-6 w-8" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-[#654332]/20">
              <span>{isAr ? "تجربة التنقيب" : "Excavation"}</span>
              <input type="checkbox" checked={enableExcavation} onChange={(e) => setEnableExcavation(e.target.checked)} className="accent-[#47543B]" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-[#654332]/20">
              <span>{isAr ? "مختبر الهيكل" : "Skeleton Lab"}</span>
              <input type="checkbox" checked={enableLab} onChange={(e) => setEnableLab(e.target.checked)} className="accent-[#47543B]" />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {EXPEDITION_STATIONS.map((st) => {
              const hidden = Boolean(hiddenStations[st.key]);
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() =>
                    setHiddenStations((prev) => ({ ...prev, [st.key]: !prev[st.key] }))
                  }
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                    hidden
                      ? "border-[#654332]/30 bg-white text-[#654332]/50 line-through"
                      : "border-[#47543B] bg-[#47543B] text-[#F1E6CF]"
                  }`}
                >
                  {isAr ? st.labelAr : st.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
