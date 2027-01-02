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
  FileText,
  Clock,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  CASE_SCENARIOS,
  DESK_ITEMS,
  EMPTY_DETECTIVE_PROGRESS,
  FUTURE_DETECTIVE_KIT_ITEMS,
  SECRET_MEDIA,
  SECRET_PALETTE,
  formatDetectiveCountdown,
  sanitizeSecretText,
  isSafeHttpUrl,
  type DetectiveDifficulty,
  type DetectiveProgress,
  type SecretMediaSlot,
} from "./secretFileModel";

const InteractiveMagnifyingGlass = dynamic(
  () => import("./SecretFileModules").then((m) => m.InteractiveMagnifyingGlass),
  { ssr: false },
);
const SecretLightReveal = dynamic(
  () => import("./SecretFileModules").then((m) => m.SecretLightReveal),
  { ssr: false },
);
const EvidenceConnectionBoard = dynamic(
  () => import("./SecretFileModules").then((m) => m.EvidenceConnectionBoard),
  { ssr: false },
);
const MechanicalSecretSafe = dynamic(
  () => import("./SecretFileModules").then((m) => m.MechanicalSecretSafe),
  { ssr: false },
);
const DetectiveProfileCard = dynamic(
  () => import("./SecretFileModules").then((m) => m.DetectiveProfileCard),
  { ssr: false },
);

export interface SecretFileRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface SecretFileShowcaseProps {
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
  onRsvpConfirm?: (payload?: SecretFileRsvpPayload) => void | Promise<void>;
}

export function SecretFileShowcase({
  titleAr,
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
}: SecretFileShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const storageKey = `invailix:secret-file:${storageScope || "default"}`;

  // Stage flow: folder -> video -> story -> office
  const [stage, setStage] = useState<"folder" | "video" | "story" | "office">("folder");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  const [showEditor, setShowEditor] = useState(false);
  const [difficulty, setDifficulty] = useState<DetectiveDifficulty>("level2");
  const scenario = CASE_SCENARIOS[difficulty];

  // Editable state
  const [honoreeName, setHonoreeName] = useState(sanitizeSecretText(headlineAr, 48) || "نورة");
  const [honoreeAge, setHonoreeAge] = useState("7");
  const [hideAge, setHideAge] = useState(false);
  const [caseTitle, setCaseTitle] = useState(sanitizeSecretText(titleAr, 64) || "سر الهدية المفقودة");
  const [storyText, setStoryText] = useState(
    "قبل ساعات من الاحتفال اختفت الهدية ولم يتبق سوى ثلاثة أدلة غامضة. هل تستطيع مساعدتنا في العثور عليها؟",
  );
  const [inviteMessage, setInviteMessage] = useState(
    sanitizeSecretText(poemAr, 240) || "ندعوكم للانضمام إلى مكتب التحقيق السري ومشاركتنا الاحتفال.",
  );
  const [guestName, setGuestName] = useState(sanitizeSecretText(guestNameProp, 44));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [venueName, setVenueName] = useState(sanitizeSecretText(venueAr, 80) || "الرياض");
  const [addressText, setAddressText] = useState(sanitizeSecretText(addressAr || cityAr || "", 120));
  const [customMapUrl, setCustomMapUrl] = useState(mapUrl || "");
  const [mediaOverrides, setMediaOverrides] = useState<Partial<Record<SecretMediaSlot, string>>>({});
  const [customVideo, setCustomVideo] = useState<string>(heroVideoUrl || SECRET_MEDIA.video);
  const [surpriseMessage, setSurpriseMessage] = useState(
    "لقد نجحت أيها المحقق! الهدية الحقيقية هي وجودك معنا في هذا اليوم المميز.",
  );
  const [surprisePhoto, setSurprisePhoto] = useState<string>(customPhotoUrl || SECRET_MEDIA.openSafe);
  const [primaryColor, setPrimaryColor] = useState<string>(SECRET_PALETTE.detectiveGreen);
  const [accentColor, setAccentColor] = useState<string>(SECRET_PALETTE.antiqueBrass);
  const [enablePuzzles, setEnablePuzzles] = useState(true);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // Progress persisted locally
  const [progress, setProgress] = useState<DetectiveProgress>(EMPTY_DETECTIVE_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        setProgress({ ...EMPTY_DETECTIVE_PROGRESS, ...(JSON.parse(raw) as Partial<DetectiveProgress>) });
      }
    } catch {
      // Ignore
    }
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // Ignore
    }
  }, [hydrated, storageKey, progress]);

  // Countdown
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const countdown = useMemo(() => formatDetectiveCountdown(eventDateState, nowMs), [eventDateState, nowMs]);

  // RSVP
  const [rsvpName, setRsvpName] = useState(sanitizeSecretText(guestNameProp, 48));
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const mediaOf = (slot: SecretMediaSlot): string => mediaOverrides[slot] || SECRET_MEDIA[slot];

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRsvpConfirm?.({
      status: rsvpStatus,
      companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
      guestName: sanitizeSecretText(rsvpName, 60) || (isAr ? "محقق كريم" : "Honored Detective"),
      wish: sanitizeSecretText(rsvpNotes, 180) || undefined,
    });
    setRsvpDone(true);
  };

  const handleShare = async () => {
    const text = isAr
      ? `ملف سري للغاية: ${caseTitle} — ${honoreeName}`
      : `Top Secret Case: ${caseTitle} — ${honoreeName}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: caseTitle, text, url: window.location.href });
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

  const containerWidth = viewportMode === "tablet" ? "max-w-[740px]" : "max-w-[440px]";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      data-testid="secret-file-showcase"
      style={{
        fontFamily: fontFamilyCss || undefined,
        ["--sec-primary" as string]: primaryColor,
        ["--sec-accent" as string]: accentColor,
      }}
      className={`relative mx-auto w-full ${containerWidth} overflow-hidden rounded-[2rem] border border-[#C59A58]/45 bg-[#191C1B] text-[#EFE1C4] shadow-2xl`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#C59A58]/30 bg-[#193D35] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 shrink-0 text-[#C59A58]" />
          <span className="truncate text-xs font-black">{caseTitle}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = isAr ? "en" : "ar";
              setLocale(next);
              onToggleLocale?.(next);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#C59A58]/45 px-2.5 py-1 text-[10px] font-bold text-[#E2C083]"
          >
            <Globe className="w-3 h-3" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage === "office" && (
            <button type="button" onClick={() => setShowEditor((p) => !p)} className="inline-flex items-center gap-1 rounded-full bg-[#C59A58] px-2.5 py-1 text-[10px] font-black text-[#191C1B]">
              <SlidersHorizontal className="w-3 h-3" />
              {isAr ? "تخصيص" : "Edit"}
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: Closed Leather Secret File */}
      {stage === "folder" && (
        <section data-testid="secret-folder-opener" className="relative h-[600px] w-full overflow-hidden flex flex-col justify-between p-6">
          <img src={mediaOf("file")} alt="Secret leather case file" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191C1B]/95 via-[#191C1B]/35 to-[#191C1B]/45" />

          <div className="relative z-10 rounded-2xl border-2 border-[#C59A58] bg-[#EFE1C4]/95 p-5 text-center text-[#191C1B] shadow-2xl mt-8">
            <span className="inline-block rounded-full bg-[#AE3434] px-3 py-0.5 text-[10px] font-black text-white">
              {isAr ? "ملف سري للغاية" : "TOP SECRET FILE"}
            </span>
            <h1 className="mt-2 text-lg font-black">{caseTitle}</h1>
            <p className="mt-1 text-xs font-bold text-[#593B2B]">
              {isAr
                ? `القضية: اختفاء هدية ${honoreeName}`
                : `Case: Missing gift of ${honoreeName}`}
            </p>
            {guestName && (
              <p className="mt-1 text-xs font-black text-[#193D35]">
                {isAr ? `المحقق المكلف: ${guestName}` : `Assigned Detective: ${guestName}`}
              </p>
            )}
          </div>

          <div className="relative z-10 space-y-2 pb-2">
            <button type="button" onClick={() => setStage("video")} className="w-full rounded-2xl bg-[#AE3434] py-3.5 text-sm font-black text-white shadow-xl">
              {isAr ? "سحب المزلاج وفتح القضية" : "Unlatch & Open Case File"}
            </button>
            <button type="button" onClick={() => setStage("office")} className="w-full rounded-xl bg-[#191C1B]/80 border border-[#C59A58]/40 py-2 text-xs font-bold text-[#EFE1C4]">
              {isAr ? "عرض تفاصيل الدعوة مباشرة" : "Skip straight to details"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 2: Mystery Intro Video (does NOT reveal final gift!) */}
      {stage === "video" && (
        <section data-testid="secret-video-stage" className="relative h-[580px] flex flex-col justify-between bg-[#191C1B]">
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={customVideo}
              poster={mediaOf("file")}
              autoPlay
              muted={videoMuted}
              playsInline
              onEnded={() => setStage("story")}
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img src={mediaOf("file")} alt="Case file" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#191C1B]/90 via-transparent to-[#191C1B]/40" />

          <div className="relative z-10 flex items-center justify-between p-4">
            <span className="rounded-full bg-[#193D35] px-3 py-1 text-[10px] font-bold text-[#E2C083]">CASE OPENING</span>
            <button type="button" onClick={() => setStage("story")} className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold text-white">
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>
          <div className="relative z-10 p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { const el = videoRef.current; if (!el) return; if (el.paused) { void el.play().catch(() => {}); setVideoPlaying(true); } else { el.pause(); setVideoPlaying(false); } }} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {videoPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
              </button>
              <button type="button" onClick={() => setVideoMuted((p) => !p)} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
                {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {videoMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
              </button>
              <button type="button" onClick={() => { const el = videoRef.current; if (!el) return; el.currentTime = 0; void el.play().catch(() => {}); setVideoPlaying(true); }} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
                <RotateCcw className="w-3.5 h-3.5" />
                {isAr ? "إعادة" : "Replay"}
              </button>
            </div>
            <button type="button" onClick={() => setStage("story")} className="w-full rounded-2xl bg-[#C59A58] py-3 text-sm font-black text-[#191C1B]">
              {isAr ? "قراءة مذكرة التحقيق" : "Read Case Brief"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: Narrative Brief */}
      {stage === "story" && (
        <section className="relative min-h-[540px] flex flex-col items-center justify-center p-6 text-center bg-[#191C1B]">
          <img src={mediaOf("office")} alt="Detective office" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="relative z-10 w-full max-w-xs rounded-3xl border-2 border-[#C59A58] bg-[#EFE1C4] p-6 text-[#191C1B] space-y-4 shadow-2xl">
            <h2 className="text-xl font-black">{caseTitle}</h2>
            <p className="text-xs font-semibold leading-relaxed text-[#593B2B]">{storyText}</p>
            <button type="button" onClick={() => setStage("office")} className="w-full rounded-2xl bg-[#193D35] py-3 text-sm font-black text-[#EFE1C4]">
              {isAr ? "ابدأ التحقيق" : "Start Investigation"}
            </button>
            <button type="button" onClick={() => { setStage("office"); window.setTimeout(() => document.getElementById("desk-notebook")?.scrollIntoView({ behavior: "smooth" }), 120); }} className="w-full rounded-xl border border-[#593B2B]/40 py-2 text-xs font-bold text-[#593B2B]">
              {isAr ? "عرض تفاصيل الدعوة مباشرة" : "View Event Details Directly"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 4: Responsive Detective Office Hub */}
      {stage === "office" && (
        <div data-testid="detective-office-hub" className="space-y-4 p-4 pb-8">
          {/* Responsive Desk Map Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DESK_ITEMS.filter((item) => !hiddenSections[item.key]).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => document.getElementById(`desk-${item.key}`)?.scrollIntoView({ behavior: "smooth" })}
                className="rounded-xl border border-[#C59A58]/35 bg-[#193D35] p-2.5 text-center transition hover:border-[#C59A58]"
              >
                <p className="text-[11px] font-black text-[#EFE1C4]">{isAr ? item.labelAr : item.labelEn}</p>
                <p className="text-[9px] text-[#E2C083]">{isAr ? item.roleAr : item.roleEn}</p>
              </button>
            ))}
          </div>

          {/* Case File / Event Info */}
          {!hiddenSections.file && (
            <section id="desk-file" className="rounded-3xl border border-[#C59A58]/35 bg-[#EFE1C4] p-4 text-[#191C1B] space-y-3">
              <img src={mediaOf("office")} alt="Office" className="h-44 w-full rounded-2xl object-cover" />
              <div className="space-y-1">
                <h2 className="text-xl font-black">{honoreeName}</h2>
                {!hideAge && honoreeAge && (
                  <p className="text-xs font-bold text-[#AE3434]">{isAr ? `عيد ميلاد سعيد · ${honoreeAge}` : `Age ${honoreeAge}`}</p>
                )}
                <p className="text-xs leading-relaxed text-[#593B2B]">{inviteMessage}</p>
                {(hostsAr || hostsEn) && <p className="text-[11px] font-bold text-[#193D35]">{isAr ? hostsAr : hostsEn}</p>}
              </div>
            </section>
          )}

          {/* Clue 1: Magnifier */}
          {enablePuzzles && !hiddenSections.magnifier && (
            <section id="desk-magnifier">
              <InteractiveMagnifyingGlass
                isAr={isAr}
                scenario={scenario}
                found={progress.clue1Found}
                onFound={() => setProgress((p) => ({ ...p, clue1Found: true }))}
                onHintUsed={() => setProgress((p) => ({ ...p, hintsUsed: p.hintsUsed + 1 }))}
              />
            </section>
          )}

          {/* Clue 2: Secret Light */}
          {enablePuzzles && !hiddenSections.lamp && (
            <section id="desk-lamp">
              <SecretLightReveal
                isAr={isAr}
                scenario={scenario}
                found={progress.clue2Found}
                onFound={() => setProgress((p) => ({ ...p, clue2Found: true }))}
                onHintUsed={() => setProgress((p) => ({ ...p, hintsUsed: p.hintsUsed + 1 }))}
              />
            </section>
          )}

          {/* Clue 3: Evidence Board */}
          {enablePuzzles && !hiddenSections.board && (
            <section id="desk-board" className="space-y-2">
              <img src={mediaOf("board")} alt="Evidence board" className="h-40 w-full rounded-3xl object-cover border border-[#C59A58]/30" />
              <EvidenceConnectionBoard
                isAr={isAr}
                scenario={scenario}
                found={progress.clue3Found}
                onFound={() => setProgress((p) => ({ ...p, clue3Found: true }))}
              />
            </section>
          )}

          {/* The Mechanical Safe */}
          {enablePuzzles && !hiddenSections.safe && (
            <section id="desk-safe">
              <MechanicalSecretSafe
                isAr={isAr}
                scenario={scenario}
                solved={progress.safeSolved}
                surpriseMessage={surpriseMessage}
                surprisePhoto={surprisePhoto}
                onSolved={() => setProgress((p) => ({ ...p, safeSolved: true }))}
                onHintUsed={() => setProgress((p) => ({ ...p, hintsUsed: p.hintsUsed + 1 }))}
              />
            </section>
          )}

          {/* Desk Clock Countdown */}
          {!hiddenSections.clock && (
            <section id="desk-clock" data-testid="detective-countdown" className="rounded-3xl border border-[#C59A58]/40 bg-[#193D35] p-4 text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#E2C083]">
                <Clock className="w-3.5 h-3.5" />
                <span>{isAr ? "ساعة مكتب المحقق" : "Desk Clock"} · {timezone || "Asia/Riyadh"}</span>
              </div>
              {countdown.expired ? (
                <p className="text-base font-black text-[#E2C083]">{isAr ? "حان وقت الاحتفال!" : "Celebration Time!"}</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: countdown.days, ar: "يوم", en: "D" },
                    { val: countdown.hours, ar: "ساعة", en: "H" },
                    { val: countdown.minutes, ar: "دقيقة", en: "M" },
                    { val: countdown.seconds, ar: "ثانية", en: "S" },
                  ].map((u) => (
                    <div key={u.en} className="rounded-xl border border-[#C59A58]/30 bg-[#191C1B] py-2">
                      <p className="font-mono text-xl font-black text-[#E2C083] tabular-nums">{String(u.val).padStart(2, "0")}</p>
                      <p className="text-[10px] text-[#EFE1C4]/80">{isAr ? u.ar : u.en}</p>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs font-bold">{dateDisplay}</p>
              <AddToCalendar title={caseTitle} description={inviteMessage} location={addressText || venueName} startDateTime={eventDateState} primaryColor={accentColor} />
            </section>
          )}

          {/* Case Map */}
          {!hiddenSections.map && (
            <section id="desk-map" className="rounded-3xl border border-[#C59A58]/35 bg-[#EFE1C4] p-4 text-[#191C1B] space-y-3">
              <img src={mediaOf("closedSafe")} alt={venueName} className="h-44 w-full rounded-2xl object-cover" />
              <div className="text-xs space-y-1">
                <p className="font-black">{venueName}</p>
                {addressText && <p className="text-[#593B2B]">{addressText}</p>}
                {(notesAr || notesEn) && <p className="text-[#593B2B]">{isAr ? notesAr : notesEn}</p>}
              </div>
              <div className="flex gap-2">
                <a href={resolvedMapHref} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#193D35] py-2.5 text-xs font-black text-[#EFE1C4]">
                  <MapPin className="w-3.5 h-3.5" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
                <button type="button" onClick={handleShare} className="inline-flex items-center gap-1 rounded-xl border border-[#593B2B]/30 bg-white px-3 py-2.5 text-xs font-bold text-[#191C1B]">
                  {shareCopied ? <Check className="w-3.5 h-3.5 text-[#193D35]" /> : <Share2 className="w-3.5 h-3.5" />}
                  {shareCopied ? (isAr ? "نُسخ" : "Copied") : isAr ? "مشاركة" : "Share"}
                </button>
              </div>
            </section>
          )}

          {/* Detective Notebook RSVP */}
          {!hiddenSections.notebook && (
            <section id="desk-notebook" data-testid="detective-rsvp-section" className="rounded-3xl border border-[#C59A58]/35 bg-[#EFE1C4] p-4 text-[#191C1B] space-y-3">
              <img src={mediaOf("celebration")} alt="Banquet" className="h-40 w-full rounded-2xl object-cover" />
              {!rsvpDone ? (
                <form onSubmit={handleRsvpSubmit} className="space-y-2.5 text-xs">
                  <input type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "الاسم" : "Detective name"} className="w-full rounded-xl border border-[#593B2B]/30 bg-white px-3 py-2 font-semibold" />
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setRsvpStatus("CONFIRMED")} className={`rounded-xl border py-2 font-black ${rsvpStatus === "CONFIRMED" ? "bg-[#193D35] text-[#EFE1C4]" : "bg-white"}`}>
                      {isAr ? "أنضم للفريق" : "Confirmed"}
                    </button>
                    <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`rounded-xl border py-2 font-black ${rsvpStatus === "DECLINED" ? "bg-[#593B2B] text-white" : "bg-white"}`}>
                      {isAr ? "أعتذر" : "Unable"}
                    </button>
                  </div>
                  {rsvpStatus === "CONFIRMED" && (
                    <label className="flex items-center justify-between rounded-xl border border-[#593B2B]/25 bg-white px-3 py-2">
                      <span>{isAr ? "عدد المرافقين" : "Companions"}</span>
                      <input type="number" min={0} max={10} value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Math.max(0, Number(e.target.value) || 0))} className="w-16 rounded border px-2 py-1 text-center font-mono" />
                    </label>
                  )}
                  <textarea rows={2} value={rsvpNotes} onChange={(e) => setRsvpNotes(e.target.value)} placeholder={isAr ? "ملاحظات اختيارية" : "Notes (optional)"} className="w-full rounded-xl border border-[#593B2B]/30 bg-white px-3 py-2" />
                  <button type="submit" className="w-full rounded-2xl bg-[#AE3434] py-3 text-sm font-black text-white">
                    {isAr ? "تأكيد الانضمام إلى فريق التحقيق" : "Join Investigation Team"}
                  </button>
                </form>
              ) : (
                <div data-testid="detective-rsvp-stamp" className="rounded-2xl border-2 border-dashed border-[#AE3434] bg-white p-5 text-center space-y-2">
                  <CheckCircle2 className="mx-auto w-9 h-9 text-[#193D35]" />
                  <p className="inline-block rounded-full bg-[#AE3434] px-4 py-1 text-xs font-black text-white">
                    {isAr ? "تم قبول انضمامك إلى فريق التحقيق" : "Accepted to the Detective Team"}
                  </p>
                  <button type="button" onClick={() => setRsvpDone(false)} className="block mx-auto text-[11px] font-bold text-[#593B2B] underline">
                    {isAr ? "تعديل" : "Edit"}
                  </button>
                </div>
              )}
              {(closingMessageAr || closingMessageEn) && <p className="text-center text-xs text-[#593B2B]">{isAr ? closingMessageAr : closingMessageEn}</p>}
            </section>
          )}

          {/* Detective Profile Card */}
          <DetectiveProfileCard isAr={isAr} guestName={guestName} caseTitle={caseTitle} progress={progress} dateLabel={dateDisplay} />

          {/* Future Kit Schema */}
          <div className="rounded-3xl border border-[#C59A58]/30 bg-[#193D35] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#C59A58]" />
              <h4 className="text-xs font-black">{isAr ? "تجهيزات المحقق المستقبلية (هيكل قابل للتوسع)" : "Future Detective Kit Schema"}</h4>
            </div>
            <img src={mediaOf("kit")} alt="Detective safe & tools" className="h-44 w-full rounded-2xl object-cover" />
            <ul className="grid grid-cols-1 gap-1.5 text-[11px]">
              {FUTURE_DETECTIVE_KIT_ITEMS.map((item) => (
                <li key={item.id} className="flex items-center justify-between rounded-lg border border-[#C59A58]/20 bg-[#191C1B] px-2.5 py-1.5">
                  <span className="font-bold">{isAr ? item.titleAr : item.titleEn}</span>
                  <span className="text-[10px] text-[#E2C083]">{isAr ? "قريباً" : "Planned"}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-center pt-2">
            <button type="button" onClick={() => setStage("folder")} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#E2C083]">
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة عرض الملف السري والفيديو" : "Replay case file & video"}
            </button>
          </div>
          {isPreview && <p className="text-center text-[10px] text-[#E2C083]/70">{isAr ? "وضع المعاينة النشط" : "Preview mode"}</p>}
        </div>
      )}

      {/* LIVE EDITOR DRAWER */}
      {showEditor && (
        <div data-testid="secret-editor-drawer" className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] max-h-[82vh] overflow-y-auto rounded-t-3xl border-t-4 border-[#C59A58] bg-[#EFE1C4] p-5 shadow-2xl space-y-3 text-xs text-[#191C1B]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black">{isAr ? "محرر سر الهدية المفقودة" : "Secret File Editor"}</h3>
            <button type="button" onClick={() => setShowEditor(false)} className="rounded-full bg-white p-1.5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "صاحب المناسبة" : "Honoree"}</span>
              <input type="text" value={honoreeName} onChange={(e) => setHonoreeName(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5 font-semibold" />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "العمر" : "Age"}</span>
              <div className="flex gap-1">
                <input type="text" value={honoreeAge} onChange={(e) => setHonoreeAge(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5 font-semibold" />
                <button type="button" onClick={() => setHideAge((p) => !p)} className="rounded-xl border bg-white px-2">
                  {hideAge ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "اسم القضية" : "Case title"}</span>
            <input type="text" value={caseTitle} onChange={(e) => setCaseTitle(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5 font-semibold" />
          </label>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "قصة التحقيق" : "Story brief"}</span>
            <textarea rows={2} value={storyText} onChange={(e) => setStoryText(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
          </label>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "مفاجأة الخزنة النهائية" : "Final gift message"}</span>
            <textarea rows={2} value={surpriseMessage} onChange={(e) => setSurpriseMessage(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "مستوى الصعوبة" : "Difficulty"}</span>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as DetectiveDifficulty)} className="w-full rounded-xl border bg-white px-2 py-1.5 font-semibold">
                <option value="level1">{isAr ? "المستوى 1 (أشكال وألوان)" : "Level 1"}</option>
                <option value="level2">{isAr ? "المستوى 2 (عد وربط)" : "Level 2"}</option>
                <option value="level3">{isAr ? "المستوى 3 (تسلسل رموز)" : "Level 3"}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "اسم المدعو" : "Guest"}</span>
              <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "التاريخ والوقت" : "Date & Time"}</span>
              <input type="datetime-local" value={eventDateState.slice(0, 16)} onChange={(e) => setEventDateState(e.target.value)} className="w-full rounded-xl border bg-white px-2 py-1.5" />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{isAr ? "المكان" : "Venue"}</span>
              <input type="text" value={venueName} onChange={(e) => setVenueName(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-bold">{isAr ? "رابط الخريطة" : "Map URL"}</span>
            <input type="url" value={customMapUrl} onChange={(e) => setCustomMapUrl(e.target.value)} className="w-full rounded-xl border bg-white px-2.5 py-1.5" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#593B2B] bg-white py-2 font-bold">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "صورة الهدية" : "Gift photo"}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setSurprisePhoto(URL.createObjectURL(f)); }} />
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#593B2B] bg-white py-2 font-bold">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "استبدال الفيديو" : "Video"}
              <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCustomVideo(URL.createObjectURL(f)); setVideoFailed(false); } }} />
            </label>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(["file", "office", "board", "magnifier", "closedSafe", "celebration", "kit", "openSafe"] as SecretMediaSlot[]).map((slot, idx) => (
              <label key={slot} className="cursor-pointer rounded border bg-white py-1 text-center text-[10px] font-bold">
                {isAr ? `صورة ${idx + 1}` : `Img ${idx + 1}`}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setMediaOverrides((p) => ({ ...p, [slot]: URL.createObjectURL(f) })); }} />
              </label>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border">
              <span>{isAr ? "الأخضر" : "Primary"}</span>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-6 w-8" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border">
              <span>{isAr ? "النحاسي" : "Brass"}</span>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-6 w-8" />
            </label>
          </div>
          <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border">
            <span className="font-bold">{isAr ? "تفعيل الألغاز التفاعلية" : "Enable puzzles"}</span>
            <input type="checkbox" checked={enablePuzzles} onChange={(e) => setEnablePuzzles(e.target.checked)} className="accent-[#193D35]" />
          </label>
          <div className="flex flex-wrap gap-1">
            {DESK_ITEMS.map((it) => {
              const hidden = Boolean(hiddenSections[it.key]);
              return (
                <button key={it.key} type="button" onClick={() => setHiddenSections((p) => ({ ...p, [it.key]: !p[it.key] }))} className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${hidden ? "bg-white text-[#593B2B]/50 line-through" : "bg-[#193D35] text-[#EFE1C4]"}`}>
                  {isAr ? it.labelAr : it.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
