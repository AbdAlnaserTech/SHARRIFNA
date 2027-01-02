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
  MapPin,
  Share2,
  Check,
  CheckCircle2,
  Package,
  X,
  Globe,
  Eye,
  EyeOff,
  Palette,
  ShieldCheck,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  ARTIST_BRUSH_COLORS,
  ARTIST_MEDIA,
  ARTIST_PALETTE,
  GALLERY_WALLS,
  FUTURE_ARTIST_KIT_ITEMS,
  formatPaintJarCountdown,
  loadArtistGalleryState,
  saveArtistGalleryState,
  getOrCreateLocalGuestId,
  filterApprovedArtworksForScope,
  sanitizeArtistText,
  isSafeHttpUrl,
  type ArtistArtworkContribution,
  type ArtistGalleryState,
  type ArtistMediaSlot,
  type GalleryWallKey,
  type MasterpieceLayoutMode,
} from "./littleArtistModel";

const InteractiveDrawingStudio = dynamic(
  () => import("./LittleArtistModules").then((m) => m.InteractiveDrawingStudio),
  { ssr: false },
);
const CollaborativeMasterpieceBoard = dynamic(
  () => import("./LittleArtistModules").then((m) => m.CollaborativeMasterpieceBoard),
  { ssr: false },
);
const HostGalleryModerationPanel = dynamic(
  () => import("./LittleArtistModules").then((m) => m.HostGalleryModerationPanel),
  { ssr: false },
);

export interface LittleArtistRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface LittleArtistShowcaseProps {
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
  onRsvpConfirm?: (payload?: LittleArtistRsvpPayload) => void | Promise<void>;
}

export function LittleArtistShowcase({
  titleAr,
  titleEn,
  headlineAr,
  hostsAr,
  hostsEn,
  poemAr,
  venueAr,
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
}: LittleArtistShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const invitationScope = storageScope || "default-gallery";

  // Stage flow: brush-mask canvas -> video -> card -> gallery walls
  const [stage, setStage] = useState<"canvas" | "video" | "card" | "gallery">("canvas");
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushDownRef = useRef(false);
  const brushCellsRef = useRef<Set<number>>(new Set());
  const [brushColor, setBrushColor] = useState<string>(ARTIST_PALETTE.cobaltBlue);
  const [maskClearedPct, setMaskClearedPct] = useState(0);

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  // Editor & moderation toggles
  const [showEditor, setShowEditor] = useState(false);
  const [showHostPanel, setShowHostPanel] = useState(isPreview);

  // Editable fields
  const [childName, setChildName] = useState(sanitizeArtistText(headlineAr, 48) || "ياسر");
  const [childAge, setChildAge] = useState("6");
  const [hideAge, setHideAge] = useState(false);
  const [exhibitionTitle, setExhibitionTitle] = useState(
    sanitizeArtistText(titleAr, 64) || "معرض الفنان الصغير",
  );
  const [inviteMessage, setInviteMessage] = useState(
    sanitizeArtistText(poemAr, 240) ||
      "كل ذكرى جميلة تبدأ بلون — نرحب بكم في معرضنا الفني الأول لنرسم معاً لوحة لا تُنسى.",
  );
  const [guestName, setGuestName] = useState(sanitizeArtistText(guestNameProp, 44));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [venueName, setVenueName] = useState(sanitizeArtistText(venueAr, 80) || "الرياض");
  const [addressText, setAddressText] = useState(sanitizeArtistText(addressAr || cityAr || "", 120));
  const [customMapUrl, setCustomMapUrl] = useState(mapUrl || "");
  const [artistPhoto, setArtistPhoto] = useState<string>(customPhotoUrl || ARTIST_MEDIA.materials);
  const [mediaOverrides, setMediaOverrides] = useState<Partial<Record<ArtistMediaSlot, string>>>({});
  const [customVideo, setCustomVideo] = useState<string>(heroVideoUrl || ARTIST_MEDIA.video);
  const [primaryColor, setPrimaryColor] = useState<string>(ARTIST_PALETTE.cobaltBlue);
  const [accentColor, setAccentColor] = useState<string>(ARTIST_PALETTE.coralPink);
  const [enableDrawing, setEnableDrawing] = useState(true);
  const [enableMasterpiece, setEnableMasterpiece] = useState(true);
  const [hiddenWalls, setHiddenWalls] = useState<Record<string, boolean>>({});
  const [confirmMessage, setConfirmMessage] = useState("شكراً لحضوركم — تركتم بصمة لونية جميلة في معرضنا!");

  // Collaborative gallery state (strictly scoped by invitationScope, zero fake drawings!)
  const [guestOwnerId, setGuestOwnerId] = useState("guest-local");
  const [galleryState, setGalleryState] = useState<ArtistGalleryState>({
    submissionsOpen: true,
    layoutMode: "grid",
    artworks: [],
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setGuestOwnerId(getOrCreateLocalGuestId(invitationScope));
    setGalleryState(loadArtistGalleryState(invitationScope));
    setHydrated(true);
  }, [invitationScope]);

  useEffect(() => {
    if (!hydrated) return;
    saveArtistGalleryState(invitationScope, galleryState);
  }, [hydrated, invitationScope, galleryState]);

  // Paint white gallery mask on opening canvas
  useEffect(() => {
    if (stage !== "canvas") return;
    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = ARTIST_PALETTE.canvasWhite;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Subtle paper grain
    ctx.fillStyle = "rgba(27,34,48,0.03)";
    for (let i = 0; i < 200; i += 1) {
      ctx.fillRect((i * 83) % canvas.width, (i * 47) % canvas.height, 2, 2);
    }
  }, [stage]);

  const handleMaskBrush = (clientX: number, clientY: number) => {
    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const cx = nx * canvas.width;
      const cy = ny * canvas.height;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Leave colored brushstroke edge halo
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = brushColor;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }
    const cell = Math.floor(ny * 8) * 8 + Math.floor(nx * 8);
    brushCellsRef.current.add(cell);
    const pct = Math.min(100, Math.round((brushCellsRef.current.size / 64) * 100));
    setMaskClearedPct(pct);
    if (pct >= 26) {
      setStage("video");
    }
  };

  // Paint jar countdown
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const countdown = useMemo(
    () => formatPaintJarCountdown(eventDateState, nowMs),
    [eventDateState, nowMs],
  );

  // RSVP state
  const [rsvpName, setRsvpName] = useState(sanitizeArtistText(guestNameProp, 48));
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const mediaOf = (slot: ArtistMediaSlot): string => mediaOverrides[slot] || ARTIST_MEDIA[slot];
  const approvedArtworks = useMemo(
    () => filterApprovedArtworksForScope(galleryState.artworks, invitationScope),
    [galleryState.artworks, invitationScope],
  );

  const handleToggleLocale = () => {
    const next = isAr ? "en" : "ar";
    setLocale(next);
    if (next === "en" && exhibitionTitle === "معرض الفنان الصغير") {
      setExhibitionTitle("THE LITTLE ARTIST — OUR MASTERPIECE");
    } else if (next === "ar" && exhibitionTitle === "THE LITTLE ARTIST — OUR MASTERPIECE") {
      setExhibitionTitle("معرض الفنان الصغير");
    }
    onToggleLocale?.(next);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRsvpConfirm?.({
      status: rsvpStatus,
      companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
      guestName: sanitizeArtistText(rsvpName, 60) || (isAr ? "ضيف كريم" : "Honored Guest"),
      wish: sanitizeArtistText(rsvpNotes, 180) || undefined,
    });
    setRsvpDone(true);
  };

  const handleShare = async () => {
    const text = isAr
      ? `دعوة إلى ${exhibitionTitle} — الفنان الصغير: ${childName}`
      : `Invited to ${exhibitionTitle} — Little Artist: ${childName}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: exhibitionTitle, text, url: window.location.href });
        return;
      }
      await navigator.clipboard?.writeText(`${text} ${window.location.href}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // Dismissed
    }
  };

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

  const resolvedMapHref = isSafeHttpUrl(customMapUrl)
    ? customMapUrl
    : `https://maps.google.com/?q=${encodeURIComponent(addressText || venueName || "Riyadh")}`;

  const jumpToWall = (key: GalleryWallKey) => {
    document.getElementById(`artist-wall-${key}`)?.scrollIntoView({ behavior: "smooth" });
  };

  const containerWidth = viewportMode === "tablet" ? "max-w-[740px]" : "max-w-[440px]";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      data-testid="little-artist-showcase"
      style={{
        fontFamily: fontFamilyCss || undefined,
        ["--artist-primary" as string]: primaryColor,
        ["--artist-accent" as string]: accentColor,
      }}
      className={`relative mx-auto w-full ${containerWidth} overflow-hidden rounded-[2rem] border border-[#E5DFD2] bg-[#FAF8F2] text-[#1B2230] shadow-2xl`}
    >
      {/* Top Gallery Bar */}
      <div className="flex items-center justify-between gap-2 bg-white border-b border-[#E5DFD2] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Palette className="w-4 h-4 shrink-0 text-[#2455E6]" />
          <span className="truncate text-xs font-black">{exhibitionTitle}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLocale}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD2] px-2.5 py-1 text-[10px] font-bold text-[#1B2230]"
          >
            <Globe className="w-3 h-3" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage === "gallery" && (
            <button
              type="button"
              onClick={() => setShowEditor((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full bg-[#2455E6] px-2.5 py-1 text-[10px] font-bold text-white"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {isAr ? "تخصيص" : "Edit"}
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: White Canvas Brush-Mask Opening */}
      {stage === "canvas" && (
        <section
          data-testid="artist-canvas-opener"
          className="relative h-[600px] w-full overflow-hidden bg-white select-none"
        >
          <img
            src={mediaOf("texture")}
            alt={isAr ? "نسيج الألوان الفنية" : "Impasto paint texture"}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <canvas
            ref={maskCanvasRef}
            width={400}
            height={600}
            className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
            onPointerDown={(e) => {
              brushDownRef.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              handleMaskBrush(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!brushDownRef.current) return;
              handleMaskBrush(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              brushDownRef.current = false;
            }}
            onPointerCancel={() => {
              brushDownRef.current = false;
            }}
          />

          <div className="pointer-events-none absolute inset-x-6 top-12 rounded-2xl border border-[#E5DFD2] bg-white/90 p-5 text-center shadow-lg">
            <h1 className="text-xl font-black text-[#1B2230]">
              {isAr ? "كل ذكرى جميلة تبدأ بلون" : "Every Beautiful Memory Begins with Color"}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[#5A6270]">
              {isAr ? "اختر لونك وابدأ الرسم لكشف المعرض" : "Pick your color and brush to reveal"}
            </p>
            <p className="mt-1.5 text-[11px] font-black text-[#2455E6] tabular-nums">{maskClearedPct}%</p>
          </div>

          <div className="absolute inset-x-6 bottom-6 space-y-3">
            <div className="flex justify-center gap-2 rounded-full bg-white/95 p-2 shadow-lg">
              {ARTIST_BRUSH_COLORS.slice(0, 5).map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setBrushColor(c.hex)}
                  aria-label={isAr ? c.ar : c.en}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    brushColor === c.hex ? "scale-110 border-[#1B2230]" : "border-white"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStage("video")}
              className="w-full rounded-2xl bg-[#2455E6] px-4 py-3 text-sm font-black text-white shadow-lg"
            >
              {isAr ? "تشغيل فيلم المعرض" : "Play Gallery Film"}
            </button>
            <button
              type="button"
              onClick={() => setStage("gallery")}
              className="w-full rounded-xl bg-white/90 border border-[#E5DFD2] px-4 py-2 text-xs font-bold text-[#1B2230]"
            >
              {isAr ? "تخطي إلى جدران المعرض" : "Skip to Gallery"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 2: Video Film */}
      {stage === "video" && (
        <section
          data-testid="artist-video-stage"
          className="relative h-[580px] w-full overflow-hidden bg-[#1B2230] flex flex-col justify-between"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={customVideo}
              poster={mediaOf("exhibition")}
              autoPlay
              muted={videoMuted}
              playsInline
              onEnded={() => setStage("card")}
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img src={mediaOf("exhibition")} alt={exhibitionTitle} className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B2230]/85 via-transparent to-[#1B2230]/35" />

          <div className="relative z-10 flex items-center justify-between p-4">
            <span className="rounded-full bg-[#FFD43B] px-3 py-1 text-[10px] font-black text-[#1B2230]">
              {isAr ? "جولة داخل المعرض" : "Gallery Tour"}
            </span>
            <button
              type="button"
              onClick={() => setStage("card")}
              className="inline-flex items-center gap-1 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-bold text-white"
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
              onClick={() => setStage("card")}
              className="w-full rounded-2xl bg-[#2455E6] px-4 py-3 text-sm font-black text-white"
            >
              {isAr ? "بطاقة الفنان صاحب المعرض" : "View Artist Placard"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: Gallery Exhibition Placard */}
      {stage === "card" && (
        <section
          data-testid="artist-placard-reveal"
          className="relative min-h-[540px] flex flex-col items-center justify-center bg-[#FAF8F2] p-6 text-center"
        >
          <div className="w-full max-w-xs rounded-3xl border border-[#E5DFD2] bg-white p-6 shadow-xl space-y-4">
            <div className="flex justify-center gap-1.5">
              {ARTIST_BRUSH_COLORS.slice(0, 5).map((c) => (
                <span key={c.hex} className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
              ))}
            </div>
            <img src={artistPhoto} alt={childName} className="mx-auto h-28 w-28 rounded-2xl object-cover shadow" />
            <p className="text-[11px] font-bold tracking-widest uppercase text-[#2455E6]">
              {isAr ? "الفنان الصغير" : "The Little Artist"}
            </p>
            <h2 className="text-3xl font-black text-[#1B2230]">{childName}</h2>
            {!hideAge && childAge && (
              <p className="inline-block rounded-full bg-[#FFD43B] px-4 py-1 text-xs font-black text-[#1B2230]">
                {isAr ? `معرضي الأول بمناسبة عيد ميلادي ${childAge}` : `My First Exhibition · Age ${childAge}`}
              </p>
            )}
            <button
              type="button"
              onClick={() => setStage("gallery")}
              className="w-full rounded-2xl bg-[#2455E6] px-4 py-3 text-sm font-black text-white shadow"
            >
              {isAr ? "ادخل جدران المعرض" : "Enter Gallery Walls"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 4: 6 Contemporary Gallery Walls */}
      {stage === "gallery" && (
        <div data-testid="artist-gallery-walls" className="space-y-5 p-4 pb-8">
          {/* Wall navigation strip */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E5DFD2] bg-white p-2">
            {GALLERY_WALLS.filter((w) => {
              if (hiddenWalls[w.key]) return false;
              if (w.key === "studio" && !enableDrawing) return false;
              if (w.key === "masterpiece" && !enableMasterpiece) return false;
              return true;
            }).map((wall) => (
              <button
                key={wall.key}
                type="button"
                onClick={() => jumpToWall(wall.key)}
                className="rounded-xl bg-[#FAF8F2] px-2.5 py-1.5 text-[10px] font-bold text-[#1B2230] hover:bg-[#2455E6] hover:text-white transition"
              >
                {wall.wallNumber}. {isAr ? wall.labelAr : wall.labelEn}
              </button>
            ))}
          </div>

          {/* Wall 1: The Artist */}
          {!hiddenWalls.artist && (
            <section id="artist-wall-artist" className="overflow-hidden rounded-3xl border border-[#E5DFD2] bg-white shadow-md">
              <div className="relative h-80 w-full">
                <img src={mediaOf("entrance")} alt={exhibitionTitle} className="h-full w-full object-cover" />
                <div className="absolute inset-x-10 bottom-10 rounded-xl border border-[#E5DFD2] bg-white/95 px-4 py-3 text-center shadow-lg">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#2455E6]">
                    {isAr ? "الجدار 01 · الفنان الصغير" : "Wall 01 · The Artist"}
                  </p>
                  <h2 className="text-lg font-black text-[#1B2230]">{childName}</h2>
                  {!hideAge && childAge && (
                    <p className="text-[11px] font-bold text-[#FF783D]">
                      {isAr ? `عيد ميلادي ${childAge}` : `Age ${childAge}`}
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Wall 2: Invitation */}
          {!hiddenWalls.invite && (
            <section id="artist-wall-invite" className="rounded-3xl border border-[#E5DFD2] bg-white p-5 shadow-md space-y-3">
              <p className="text-[10px] font-black text-[#FF647C]">
                {isAr ? "الجدار 02 · رسالة الدعوة" : "Wall 02 · Invitation"}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <img src={mediaOf("workshop")} alt="Workshop" className="h-36 w-full rounded-2xl object-cover" />
                <img src={mediaOf("texture")} alt="Texture" className="h-36 w-full rounded-2xl object-cover" />
              </div>
              {guestName && (
                <p className="text-xs font-black text-[#2455E6]">
                  {isAr ? `ضيفنا العزيز ${guestName}` : `Dear ${guestName}`}
                </p>
              )}
              <p className="text-sm font-semibold leading-relaxed text-[#1B2230]">{inviteMessage}</p>
              {(hostsAr || hostsEn) && (
                <p className="rounded-xl bg-[#FAF8F2] px-3 py-2 text-xs font-bold text-[#5A6270]">
                  {isAr ? hostsAr : hostsEn}
                </p>
              )}
            </section>
          )}

          {/* Wall 3: Guest Drawing Studio */}
          {enableDrawing && !hiddenWalls.studio && (
            <section id="artist-wall-studio">
              <InteractiveDrawingStudio
                isAr={isAr}
                invitationScope={invitationScope}
                guestOwnerId={guestOwnerId}
                defaultGuestName={guestName}
                submissionsOpen={galleryState.submissionsOpen}
                onSubmitArtwork={(art: ArtistArtworkContribution) =>
                  setGalleryState((prev) => ({ ...prev, artworks: [...prev.artworks, art] }))
                }
              />
            </section>
          )}

          {/* Wall 4: Collaborative Masterpiece + Host Moderation */}
          {enableMasterpiece && !hiddenWalls.masterpiece && (
            <section id="artist-wall-masterpiece" className="space-y-3">
              <img src={mediaOf("masterpiece")} alt="Gallery mosaic wall" className="h-44 w-full rounded-3xl object-cover shadow" />
              <CollaborativeMasterpieceBoard
                isAr={isAr}
                approvedArtworks={approvedArtworks}
                layout={galleryState.layoutMode}
                artistName={childName}
                artistAge={childAge}
              />
              <button
                type="button"
                onClick={() => setShowHostPanel((prev) => !prev)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#2455E6]/35 bg-white px-4 py-2.5 text-xs font-black text-[#2455E6]"
              >
                <ShieldCheck className="w-4 h-4" />
                {showHostPanel
                  ? isAr
                    ? "إخفاء لوحة تحكم صاحب المعرض"
                    : "Hide Host Moderation"
                  : isAr
                    ? "إدارة المعرض واعتماد الرسومات والتصدير"
                    : "Host Moderation & High-Res Export"}
              </button>
              {showHostPanel && (
                <HostGalleryModerationPanel
                  isAr={isAr}
                  artworks={galleryState.artworks}
                  submissionsOpen={galleryState.submissionsOpen}
                  layoutMode={galleryState.layoutMode}
                  exhibitionTitle={exhibitionTitle}
                  artistName={childName}
                  artistAge={childAge}
                  hideAge={hideAge}
                  onToggleSubmissions={() =>
                    setGalleryState((prev) => ({ ...prev, submissionsOpen: !prev.submissionsOpen }))
                  }
                  onChangeLayout={(layout: MasterpieceLayoutMode) =>
                    setGalleryState((prev) => ({ ...prev, layoutMode: layout }))
                  }
                  onUpdateStatus={(id, status) =>
                    setGalleryState((prev) => ({
                      ...prev,
                      artworks: prev.artworks.map((a) => (a.id === id ? { ...a, status } : a)),
                    }))
                  }
                  onDelete={(id) =>
                    setGalleryState((prev) => ({
                      ...prev,
                      artworks: prev.artworks.filter((a) => a.id !== id),
                    }))
                  }
                  onReorder={(id, direction) =>
                    setGalleryState((prev) => {
                      const list = [...prev.artworks];
                      const idx = list.findIndex((a) => a.id === id);
                      if (idx < 0) return prev;
                      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
                      if (swapIdx < 0 || swapIdx >= list.length) return prev;
                      const a = list[idx]!;
                      const b = list[swapIdx]!;
                      list[idx] = { ...b, orderIndex: idx };
                      list[swapIdx] = { ...a, orderIndex: swapIdx };
                      return { ...prev, artworks: list };
                    })
                  }
                />
              )}
            </section>
          )}

          {/* Wall 5: 4 Transparent Paint Jars Countdown */}
          {!hiddenWalls.date && (
            <section id="artist-wall-date" className="rounded-3xl border border-[#E5DFD2] bg-white p-5 shadow-md space-y-4">
              <p className="text-[10px] font-black text-[#2455E6]">
                {isAr ? "الجدار 05 · موعد افتتاح المعرض" : "Wall 05 · Exhibition Countdown"} · {timezone || "Asia/Riyadh"}
              </p>
              <div data-testid="paint-jar-countdown" className="grid grid-cols-4 gap-2">
                {[
                  { val: countdown.days, lvl: countdown.daysLevel, col: ARTIST_PALETTE.cobaltBlue, ar: "يوم", en: "D" },
                  { val: countdown.hours, lvl: countdown.hoursLevel, col: ARTIST_PALETTE.sunYellow, ar: "ساعة", en: "H" },
                  { val: countdown.minutes, lvl: countdown.minutesLevel, col: ARTIST_PALETTE.coralPink, ar: "دقيقة", en: "M" },
                  { val: countdown.seconds, lvl: countdown.secondsLevel, col: ARTIST_PALETTE.pistachioGreen, ar: "ثانية", en: "S" },
                ].map((jar) => (
                  <div key={jar.en} className="flex flex-col items-center gap-1">
                    <div className="relative h-24 w-full overflow-hidden rounded-b-2xl rounded-t-lg border-2 border-[#1B2230]/20 bg-[#FAF8F2]">
                      <div
                        className="absolute inset-x-0 bottom-0 transition-all duration-500"
                        style={{ height: `${Math.round(jar.lvl * 100)}%`, backgroundColor: jar.col, opacity: 0.78 }}
                      />
                      <span className="relative z-10 flex h-full items-center justify-center text-lg font-black text-[#1B2230] tabular-nums drop-shadow-sm">
                        {String(jar.val).padStart(2, "0")}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-[#5A6270]">{isAr ? jar.ar : jar.en}</span>
                  </div>
                ))}
              </div>
              <p className="text-center text-xs font-black text-[#1B2230]">{dateDisplay}</p>
              {(notesAr || notesEn) && <p className="text-center text-[11px] text-[#5A6270]">{isAr ? notesAr : notesEn}</p>}
              <AddToCalendar
                title={exhibitionTitle}
                description={inviteMessage}
                location={addressText || venueName}
                startDateTime={eventDateState}
                primaryColor={primaryColor}
              />
            </section>
          )}

          {/* Wall 6: Location & Opening RSVP + Future Artist Kit Schema */}
          {!hiddenWalls.location && (
            <section id="artist-wall-location" className="space-y-4">
              <div className="rounded-3xl border border-[#E5DFD2] bg-white p-4 shadow-md space-y-3">
                <img src={mediaOf("exhibition")} alt={venueName} className="h-44 w-full rounded-2xl object-cover" />
                <div className="text-xs space-y-1">
                  <p className="font-black text-[#1B2230]">{venueName}</p>
                  {addressText && <p className="text-[#5A6270]">{addressText}</p>}
                </div>
                <div className="flex gap-2">
                  <a href={resolvedMapHref} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#2455E6] px-3 py-2.5 text-xs font-black text-white">
                    <MapPin className="w-3.5 h-3.5" />
                    {isAr ? "الاتجاهات" : "Maps"}
                  </a>
                  <button type="button" onClick={handleShare} className="inline-flex items-center gap-1 rounded-xl border border-[#E5DFD2] bg-[#FAF8F2] px-3 py-2.5 text-xs font-bold">
                    {shareCopied ? <Check className="w-3.5 h-3.5 text-[#2455E6]" /> : <Share2 className="w-3.5 h-3.5" />}
                    {shareCopied ? (isAr ? "نُسخ" : "Copied") : isAr ? "مشاركة" : "Share"}
                  </button>
                </div>
              </div>

              <div data-testid="artist-rsvp-card" className="rounded-3xl border border-[#E5DFD2] bg-white p-4 shadow-md space-y-3">
                <img src={mediaOf("celebration")} alt="Exhibition reception" className="h-40 w-full rounded-2xl object-cover" />
                {!rsvpDone ? (
                  <form onSubmit={handleRsvpSubmit} className="space-y-2.5 text-xs">
                    <input type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "الاسم" : "Guest name"} className="w-full rounded-xl border border-[#E5DFD2] bg-[#FAF8F2] px-3 py-2 font-semibold" />
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setRsvpStatus("CONFIRMED")} className={`rounded-xl border py-2 font-black ${rsvpStatus === "CONFIRMED" ? "bg-[#2455E6] text-white" : "bg-white"}`}>
                        {isAr ? "سأحضر الافتتاح" : "Attending"}
                      </button>
                      <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`rounded-xl border py-2 font-black ${rsvpStatus === "DECLINED" ? "bg-[#5A6270] text-white" : "bg-white"}`}>
                        {isAr ? "أعتذر" : "Unable"}
                      </button>
                    </div>
                    {rsvpStatus === "CONFIRMED" && (
                      <label className="flex items-center justify-between rounded-xl border border-[#E5DFD2] px-3 py-2">
                        <span className="font-bold">{isAr ? "عدد المرافقين" : "Companions"}</span>
                        <input type="number" min={0} max={10} value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Math.max(0, Number(e.target.value) || 0))} className="w-16 rounded-lg border px-2 py-1 text-center font-black tabular-nums" />
                      </label>
                    )}
                    <textarea rows={2} value={rsvpNotes} onChange={(e) => setRsvpNotes(e.target.value)} placeholder={isAr ? "ملاحظات اختيارية" : "Notes (optional)"} className="w-full rounded-xl border border-[#E5DFD2] bg-[#FAF8F2] px-3 py-2" />
                    <button type="submit" className="w-full rounded-2xl bg-[#FF783D] px-4 py-3 text-sm font-black text-white shadow">
                      {isAr ? "تأكيد حضور الافتتاح" : "Confirm Opening RSVP"}
                    </button>
                  </form>
                ) : (
                  <div className="rounded-2xl border-2 border-dashed border-[#2455E6] bg-[#FAF8F2] p-5 text-center space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#2455E6] via-[#FF647C] to-[#FFD43B] text-white shadow">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-black text-[#1B2230]">{confirmMessage}</p>
                    <button type="button" onClick={() => setRsvpDone(false)} className="text-[11px] font-bold text-[#2455E6] underline">
                      {isAr ? "تعديل" : "Edit"}
                    </button>
                  </div>
                )}
                {(closingMessageAr || closingMessageEn) && (
                  <p className="text-center text-xs font-semibold text-[#5A6270]">{isAr ? closingMessageAr : closingMessageEn}</p>
                )}
              </div>

              {/* Future Artist Kit Schema (Zero prices/checkout) */}
              <div className="rounded-3xl border border-[#E5DFD2] bg-white p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#2455E6]" />
                  <h4 className="text-xs font-black text-[#1B2230]">
                    {isAr ? "منتجات المعرض المستقبلية (هيكل قابل للتوسع)" : "Future Gallery Products Schema"}
                  </h4>
                </div>
                <img src={mediaOf("artistKit")} alt="Little artist kit box" className="h-44 w-full rounded-2xl object-cover" />
                <ul className="grid grid-cols-1 gap-1.5 text-[11px]">
                  {FUTURE_ARTIST_KIT_ITEMS.map((item) => (
                    <li key={item.id} className="flex items-center justify-between rounded-lg border border-[#E5DFD2] bg-[#FAF8F2] px-2.5 py-1.5">
                      <span className="font-bold">{isAr ? item.titleAr : item.titleEn}</span>
                      <span className="text-[10px] font-semibold text-[#5A6270]">{isAr ? "قريباً" : "Planned"}</span>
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
                brushCellsRef.current.clear();
                setMaskClearedPct(0);
                setStage("canvas");
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5A6270] hover:text-[#2455E6]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة افتتاحية الرسم والفيلم" : "Replay brush intro & film"}
            </button>
          </div>
        </div>
      )}

      {/* LIVE EDITOR DRAWER */}
      {showEditor && (
        <div
          data-testid="artist-editor-drawer"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] max-h-[82vh] overflow-y-auto rounded-t-3xl border-t-4 border-[#2455E6] bg-[#FAF8F2] p-5 shadow-2xl space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black">{isAr ? "محرر معرض الفنان الصغير" : "Little Artist Editor"}</h3>
            <button type="button" onClick={() => setShowEditor(false)} className="rounded-full bg-white p-1.5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "اسم الطفل" : "Child name"}</span>
              <input type="text" value={childName} onChange={(e) => setChildName(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5 font-semibold" />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "العمر" : "Age"}</span>
              <div className="flex gap-1">
                <input type="text" value={childAge} onChange={(e) => setChildAge(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5 font-semibold" />
                <button type="button" onClick={() => setHideAge((p) => !p)} className="rounded-xl border bg-white px-2">
                  {hideAge ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "عنوان المعرض" : "Exhibition title"}</span>
            <input type="text" value={exhibitionTitle} onChange={(e) => setExhibitionTitle(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5 font-semibold" />
          </label>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "رسالة الدعوة" : "Invite message"}</span>
            <textarea rows={2} value={inviteMessage} onChange={(e) => setInviteMessage(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
          </label>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "رسالة تأكيد الحضور" : "RSVP confirmation message"}</span>
            <input type="text" value={confirmMessage} onChange={(e) => setConfirmMessage(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "اسم المدعو" : "Guest name"}</span>
              <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "التاريخ والوقت" : "Date & Time"}</span>
              <input type="datetime-local" value={eventDateState.slice(0, 16)} onChange={(e) => setEventDateState(e.target.value)} className="w-full rounded-xl border bg-white px-2 py-1.5" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "المكان" : "Venue"}</span>
              <input type="text" value={venueName} onChange={(e) => setVenueName(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "رابط الخريطة" : "Map URL"}</span>
              <input type="url" value={customMapUrl} onChange={(e) => setCustomMapUrl(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#2455E6] bg-white py-2 font-bold">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "صورة الفنان" : "Artist photo"}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setArtistPhoto(URL.createObjectURL(f)); }} />
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#2455E6] bg-white py-2 font-bold">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "استبدال الفيديو" : "Replace video"}
              <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCustomVideo(URL.createObjectURL(f)); setVideoFailed(false); } }} />
            </label>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(["entrance", "workshop", "texture", "masterpiece", "materials", "celebration", "artistKit", "exhibition"] as ArtistMediaSlot[]).map((slot, idx) => (
              <label key={slot} className="cursor-pointer rounded-lg border bg-white py-1 text-center text-[10px] font-bold">
                {isAr ? `صورة ${idx + 1}` : `Img ${idx + 1}`}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setMediaOverrides((p) => ({ ...p, [slot]: URL.createObjectURL(f) })); }} />
              </label>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border">
              <span>{isAr ? "اللون الأساسي" : "Primary"}</span>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-6 w-8" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border">
              <span>{isAr ? "لون اللمسة" : "Accent"}</span>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-6 w-8" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border">
              <span>{isAr ? "مرسم الضيوف" : "Studio"}</span>
              <input type="checkbox" checked={enableDrawing} onChange={(e) => setEnableDrawing(e.target.checked)} className="accent-[#2455E6]" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border">
              <span>{isAr ? "اللوحة الجماعية" : "Masterpiece"}</span>
              <input type="checkbox" checked={enableMasterpiece} onChange={(e) => setEnableMasterpiece(e.target.checked)} className="accent-[#2455E6]" />
            </label>
          </div>
          <div className="flex flex-wrap gap-1">
            {GALLERY_WALLS.map((w) => {
              const hidden = Boolean(hiddenWalls[w.key]);
              return (
                <button key={w.key} type="button" onClick={() => setHiddenWalls((p) => ({ ...p, [w.key]: !p[w.key] }))} className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${hidden ? "bg-white text-[#5A6270] line-through" : "bg-[#2455E6] text-white"}`}>
                  {isAr ? w.labelAr : w.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
