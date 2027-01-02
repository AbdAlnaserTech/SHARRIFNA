"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SkipBack,
  SlidersHorizontal,
  X,
  Navigation,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Globe,
  MapPin,
  Disc3,
  Upload,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import { STAR_TRACKS, STUDIO_PALETTE } from "./starStudioModel";
import {
  AlbumCoverDesigner,
  InteractiveVisualMixer,
  PrivateBirthdayAlbum,
  VoiceWaveArtRecorder,
  type StudioTrackWish,
} from "./StarStudioModules";

const SS_IMG = {
  studio: "/images/templates/star-studio-birthday/01-studio.webp",
  mic: "/images/templates/star-studio-birthday/02-microphone.webp",
  vinyl: "/images/templates/star-studio-birthday/03-vinyl.webp",
  photoshoot: "/images/templates/star-studio-birthday/04-photoshoot.webp",
  lounge: "/images/templates/star-studio-birthday/05-lounge.webp",
  mixer: "/images/templates/star-studio-birthday/06-mixer.webp",
  giftBox: "/images/templates/star-studio-birthday/07-gift-box.webp",
  albumReveal: "/images/templates/star-studio-birthday/08-album-reveal.webp",
} as const;

const SS_VIDEO = "/images/templates/star-studio-birthday/intro.mp4";

export interface StarStudioShowcaseProps {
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
  if (!Number.isFinite(target)) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

export function StarStudioShowcase({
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
  eventDate = "2027-07-18T19:00:00.000Z",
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
}: StarStudioShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">(initialLocale);
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => setLocale(initialLocale), [initialLocale]);

  // Intro state
  const [stage, setStage] = useState<"opening" | "video" | "revealed">("opening");
  const [needleOn, setNeedleOn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Active track navigation
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);

  // Guest-only visual mixer controls (do not mutate host defaults)
  const [guestAccent, setGuestAccent] = useState<string>(STUDIO_PALETTE.purple);
  const [glowLevel, setGlowLevel] = useState(65);
  const [spinSeconds, setSpinSeconds] = useState(9);
  const [waveStyle, setWaveStyle] = useState<"radial" | "bars">("radial");

  // Host editable data
  const [starName, setStarName] = useState(isPreview ? "نجمنا الغالي" : "");
  const [albumTitle, setAlbumTitle] = useState(headlineAr || headlineEn || "STAR STUDIO");
  const [ageLabel, setAgeLabel] = useState(ageLabelAr || ageLabelEn || (isPreview ? "الإصدار 18" : ""));
  const [hideAge, setHideAge] = useState(false);
  const [hostsName, setHostsName] = useState(hostsAr || hostsEn || (isPreview ? "أهلاً بكم في استوديو النجوم" : ""));
  const [messageText, setMessageText] = useState(poemAr || poemEn || (isPreview ? "نحتفي معاً بليلة استثنائية تمزج الموسيقى والذكريات والإضاءة." : ""));
  const [venueText, setVenueText] = useState(venueAr || venueEn || (isPreview ? "استوديو النجوم — الرياض" : ""));
  const [cityText, setCityText] = useState(cityAr || cityEn || (isPreview ? "الرياض" : ""));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [tzState, setTzState] = useState(timezone || "Asia/Riyadh");
  const [mapUrlState, setMapUrlState] = useState(mapUrl || "");
  const [notesText, setNotesText] = useState(notesAr || notesEn || "");
  const [closingText, setClosingText] = useState(closingMessageAr || closingMessageEn || (isPreview ? "تبقى هذه الليلة أجمل مسار في الألبوم" : ""));
  const [starPhotoUrl, setStarPhotoUrl] = useState<string | null>(customPhotoUrl);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [recordingEnabled, setRecordingEnabled] = useState(true);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);

  // Private birthday album tracks
  const [wishes, setWishes] = useState<StudioTrackWish[]>([]);

  // RSVP
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"ATTENDING" | "DECLINED" | null>(null);
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const [rem, setRem] = useState(() => computeCountdown(eventDate));
  useEffect(() => {
    setRem(computeCountdown(eventDateState));
    const id = window.setInterval(() => setRem(computeCountdown(eventDateState)), 1000);
    return () => window.clearInterval(id);
  }, [eventDateState]);

  useEffect(() => {
    if (disableLocalDraftOverwrite) {
      if (headlineAr || headlineEn) setAlbumTitle(isAr ? headlineAr || headlineEn : headlineEn || headlineAr);
      if (hostsAr || hostsEn) setHostsName(isAr ? hostsAr || hostsEn : hostsEn || hostsAr);
      if (venueAr || venueEn) setVenueText(isAr ? venueAr || venueEn : venueEn || venueAr);
      if (eventDate) setEventDateState(eventDate);
      if (mapUrl) setMapUrlState(mapUrl);
    }
  }, [disableLocalDraftOverwrite, headlineAr, headlineEn, hostsAr, hostsEn, venueAr, venueEn, eventDate, mapUrl, isAr]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || SS_VIDEO;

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

  const handleStartExperience = () => {
    setNeedleOn(true);
    window.setTimeout(() => {
      setStage("video");
      window.setTimeout(() => {
        videoRef.current?.play().catch(() => {});
      }, 60);
    }, 620);
  };

  const jumpToTrack = (idx: number) => {
    const safe = Math.max(0, Math.min(STAR_TRACKS.length - 1, idx));
    setActiveTrackIdx(safe);
    document.getElementById(STAR_TRACKS[safe]!.targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resolvedMapHref =
    mapUrlState && /^https?:\/\//i.test(mapUrlState)
      ? mapUrlState
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [venueText, cityText].filter(Boolean).join(" ") || "Riyadh Star Studio"
        )}`;

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpStatus || !rsvpName.trim()) return;
    setRsvpDone(true);
    try {
      window.localStorage.setItem(
        `invailix:star_studio:${storageScope}:rsvp`,
        JSON.stringify({ name: rsvpName.trim(), status: rsvpStatus, companions: rsvpStatus === "ATTENDING" ? rsvpCompanions : 0, note: rsvpNote.trim() })
      );
    } catch {
      // ignore
    }
    onRsvpConfirm?.();
  };

  const containerMaxW = viewportMode === "tablet" ? "max-w-3xl" : "max-w-xl";

  return (
    <div
      dir={dir}
      style={{
        backgroundColor: STUDIO_PALETTE.midnight,
        color: STUDIO_PALETTE.chrome,
        fontFamily: fontFamilyCss || undefined,
      }}
      className="relative w-full min-h-[720px] rounded-3xl overflow-hidden shadow-2xl border border-[#8547FF]/40"
    >
      {/* Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2.5 bg-[#0B0914]/92 backdrop-blur-md border-b border-[#8547FF]/30">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = locale === "ar" ? "en" : "ar";
              setLocale(next);
              onToggleLocale?.(next);
            }}
            className="px-2.5 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#D9DBE7] inline-flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#30EAF2]" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage !== "revealed" && (
            <button type="button" onClick={() => setStage("revealed")} className="px-2.5 py-1.5 rounded-full bg-[#8547FF] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
              <SkipForward className="w-3 h-3" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          )}
        </div>
        {isPreview && (
          <button type="button" onClick={() => setEditorOpen(true)} className="px-3 py-1.5 rounded-full bg-[#30EAF2] text-[#0B0914] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isAr ? "تخصيص" : "Customize"}
          </button>
        )}
      </div>

      {/* OPENING: Spinning Purple Vinyl Turntable */}
      {stage === "opening" && (
        <div className="relative min-h-[640px] flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          <img src={SS_IMG.studio} alt="Star Studio" className="absolute inset-0 w-full h-full object-cover opacity-25" />
          <div className="relative z-10 flex flex-col items-center gap-5 max-w-sm">
            <div className="relative w-60 h-60 flex items-center justify-center">
              <img
                src={SS_IMG.vinyl}
                alt="Purple Vinyl Turntable"
                style={{
                  animationDuration: `${spinSeconds}s`,
                  boxShadow: effectsEnabled ? `0 0 ${Math.round(glowLevel * 0.6)}px ${guestAccent}88` : undefined,
                }}
                className={`w-56 h-56 rounded-full object-cover border-2 border-[#D9DBE7]/50 ${
                  needleOn ? "motion-safe:animate-spin" : ""
                }`}
              />
              {/* Tonearm indicator */}
              <div
                className={`absolute top-2 end-2 w-24 h-2 bg-[#D9DBE7] rounded-full origin-right transition-transform duration-500 ${
                  needleOn ? "rotate-[-32deg]" : "rotate-[-58deg]"
                }`}
              />
              <button
                type="button"
                onClick={handleStartExperience}
                className="absolute w-16 h-16 rounded-full bg-[#8547FF] border-2 border-[#30EAF2] flex items-center justify-center text-white shadow-xl hover:scale-105 transition cursor-pointer"
                aria-label={isAr ? "اضغط لتبدأ التجربة" : "Tap to start experience"}
              >
                <Play className="w-7 h-7 fill-white" />
              </button>
            </div>
            <p className="text-xs font-bold tracking-widest text-[#30EAF2]">STAR STUDIO</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#D9DBE7]">
              {isAr ? "اضغط لتبدأ التجربة" : "Press Play to Begin"}
            </h1>
            <button type="button" onClick={() => setStage("revealed")} className="px-4 py-2 rounded-full bg-white/10 border border-[#D9DBE7]/25 text-xs font-bold cursor-pointer">
              {isAr ? "فتح الألبوم مباشرة" : "Open Album Directly"}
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
              poster={SS_IMG.albumReveal}
              playsInline
              autoPlay
              muted={isMuted}
              onEnded={() => setStage("revealed")}
              onError={() => setVideoError(true)}
              className="w-full max-h-[680px] object-cover"
            />
          ) : (
            <img src={SS_IMG.albumReveal} alt="Album Reveal" className="w-full max-h-[640px] object-cover" />
          )}
          <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2 bg-[#0B0914]/85 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-[#8547FF]/45">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (isPlaying) { v.pause(); setIsPlaying(false); } else { v.play().catch(() => {}); setIsPlaying(true); } }} aria-label="Play/Pause" className="p-2 rounded-full bg-white/15 cursor-pointer">
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => setIsMuted((m) => !m)} aria-label="Mute/Unmute" className="p-2 rounded-full bg-white/15 cursor-pointer">
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => { setNeedleOn(false); setStage("opening"); }} aria-label="Replay" className="p-2 rounded-full bg-white/15 cursor-pointer">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <button type="button" onClick={() => setStage("revealed")} className="px-4 py-1.5 rounded-full bg-[#30EAF2] text-[#0B0914] text-xs font-extrabold cursor-pointer">
              {isAr ? "افتح الألبوم" : "Open Album"}
            </button>
          </div>
        </div>
      )}

      {/* REVEALED: 7-Track Album Player Interface */}
      {stage === "revealed" && (
        <div className={`mx-auto ${containerMaxW} px-3.5 sm:px-5 py-5 space-y-6`}>
          {/* Album Track Controller & Progress Bar */}
          <div className="rounded-2xl bg-[#120E20] border border-[#8547FF]/35 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <button type="button" onClick={() => jumpToTrack(activeTrackIdx - 1)} className="p-1.5 rounded-full bg-white/10 cursor-pointer" aria-label="Previous Track">
                <SkipBack className="w-4 h-4" />
              </button>
              <span className="font-bold text-[#30EAF2]">
                Track {STAR_TRACKS[activeTrackIdx]!.num} · {isAr ? STAR_TRACKS[activeTrackIdx]!.ar : STAR_TRACKS[activeTrackIdx]!.en}
              </span>
              <button type="button" onClick={() => jumpToTrack(activeTrackIdx + 1)} className="p-1.5 rounded-full bg-white/10 cursor-pointer" aria-label="Next Track">
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${((activeTrackIdx + 1) / STAR_TRACKS.length) * 100}%`,
                  backgroundColor: guestAccent,
                }}
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {STAR_TRACKS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => jumpToTrack(idx)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                    activeTrackIdx === idx ? "bg-[#8547FF] border-[#30EAF2] text-white" : "bg-[#0B0914] border-[#D9DBE7]/20 text-[#D9DBE7]"
                  }`}
                >
                  {t.num} · {isAr ? t.ar : t.en}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Visual Mixer */}
          {effectsEnabled && (
            <InteractiveVisualMixer
              accentHex={guestAccent}
              onAccentChange={setGuestAccent}
              glowLevel={glowLevel}
              onGlowChange={setGlowLevel}
              spinSeconds={spinSeconds}
              onSpinChange={setSpinSeconds}
              waveStyle={waveStyle}
              onWaveStyleChange={setWaveStyle}
              isAr={isAr}
            />
          )}

          {/* Track 01: The Star + Album Cover Designer */}
          <section id="ss-track-01" className="space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-[#8547FF]/45 shadow-2xl">
              <img src={SS_IMG.albumReveal} alt="Star Studio Album Atrium" className="w-full h-[380px] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0914] via-[#0B0914]/35 to-transparent" />
              <div className="absolute bottom-5 inset-x-5 text-center space-y-1.5">
                <p className="text-xs font-bold tracking-widest text-[#30EAF2]">{albumTitle}</p>
                <h2 className="text-3xl font-extrabold text-[#D9DBE7]">{starName}</h2>
                {!hideAge && ageLabel && <p className="text-sm font-bold text-[#FF459D]">{ageLabel}</p>}
              </div>
            </div>
            <AlbumCoverDesigner
              starName={starName}
              albumTitle={albumTitle}
              ageLabel={ageLabel}
              hideAge={hideAge}
              initialPhotoUrl={starPhotoUrl}
              onPhotoChange={setStarPhotoUrl}
              accentHex={guestAccent}
              isAr={isAr}
            />
          </section>

          {/* Track 02: Invitation Message */}
          <section id="ss-track-02" className="rounded-3xl overflow-hidden border border-[#D9DBE7]/20 bg-[#120E20] grid sm:grid-cols-2">
            <img src={SS_IMG.photoshoot} alt="Studio Photoshoot" className="w-full h-56 sm:h-full object-cover" />
            <div className="p-5 flex flex-col justify-center space-y-2.5">
              <span className="text-[11px] font-bold text-[#30EAF2]">TRACK 02 · {isAr ? "رسالة الدعوة" : "INVITATION"}</span>
              <h3 className="text-xl font-extrabold text-[#D9DBE7]">{hostsName}</h3>
              <p className="text-sm text-[#D9DBE7]/85 leading-relaxed">{messageText}</p>
            </div>
          </section>

          {/* Track 03: Digital Recorder Countdown */}
          <section id="ss-track-03" className="rounded-3xl overflow-hidden border border-[#30EAF2]/35 bg-[#120E20] shadow-xl">
            <img src={SS_IMG.mixer} alt="Audio Mixer Console" className="w-full h-40 object-cover opacity-80" />
            <div className="p-5 text-center space-y-3">
              <p className="text-xs font-bold text-[#30EAF2]">{formattedDate} · {formattedTime}</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { v: rem.days, ar: "يوم", en: "DAY" },
                  { v: rem.hours, ar: "ساعة", en: "HRS" },
                  { v: rem.minutes, ar: "دقيقة", en: "MIN" },
                  { v: rem.seconds, ar: "ثانية", en: "SEC" },
                ].map((u) => (
                  <div key={u.en} className="rounded-xl bg-[#0B0914] border border-[#8547FF]/50 py-3">
                    <div className="text-2xl font-mono font-extrabold text-[#30EAF2] tabular-nums">{String(u.v).padStart(2, "0")}</div>
                    <div className="text-[10px] font-bold text-[#D9DBE7]/80">{isAr ? u.ar : u.en}</div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-[#D9DBE7]/60">{tzState}</p>
            </div>
          </section>

          {/* Track 04: Studio Location */}
          <section id="ss-track-04" className="rounded-3xl overflow-hidden border border-[#D9DBE7]/20 bg-[#120E20]">
            <img src={SS_IMG.lounge} alt="Studio Lounge" className="w-full h-44 object-cover" />
            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 text-[#FF459D] font-extrabold">
                <MapPin className="w-4 h-4" />
                <span>{isAr ? "وجهتك إلى الحفل" : "YOUR WAY TO THE STUDIO"}</span>
              </div>
              <p className="text-sm font-bold text-[#D9DBE7]">{[venueText, cityText].filter(Boolean).join(" — ")}</p>
              {notesText && <p className="text-[#D9DBE7]/75">{notesText}</p>}
              <div className="flex flex-wrap gap-2">
                <a href={resolvedMapHref} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-xl bg-[#8547FF] text-white font-bold inline-flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" /> Google Maps
                </a>
                <button type="button" onClick={() => { void navigator.clipboard.writeText([venueText, cityText].filter(Boolean).join(" - ")); setCopiedAddr(true); window.setTimeout(() => setCopiedAddr(false), 2000); }} className="px-3.5 py-2 rounded-xl bg-white/10 text-[#D9DBE7] font-bold inline-flex items-center gap-1 cursor-pointer">
                  {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#30EAF2]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy"}
                </button>
              </div>
              <AddToCalendar title={albumTitle} description={messageText} location={[venueText, cityText].filter(Boolean).join(" - ")} startDateTime={eventDateState} primaryColor={guestAccent} />
            </div>
          </section>

          {/* Track 05: Real Voice Wave Art Recorder */}
          <section id="ss-track-05" className="space-y-3">
            <img src={SS_IMG.mic} alt="Recording Microphone" className="w-full h-44 object-cover rounded-3xl border border-[#8547FF]/35" />
            <VoiceWaveArtRecorder
              enabled={recordingEnabled}
              waveStyle={waveStyle}
              accentHex={guestAccent}
              onSaveWish={(w) => setWishes((prev) => [w, ...prev])}
              isAr={isAr}
            />
          </section>

          {/* Track 06: Studio Guestlist RSVP */}
          <section id="ss-track-06" className="rounded-3xl p-5 border border-[#FF459D]/40 bg-[#120E20] space-y-3">
            <h3 className="text-xl font-extrabold text-[#D9DBE7]">
              {isAr ? "الانضمام إلى قائمة ضيوف الاستوديو" : "Studio Guestlist RSVP"}
            </h3>
            <form onSubmit={handleRsvpSubmit} className="space-y-3 text-xs">
              <input required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسمك" : "Your name"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2.5 text-[#D9DBE7]" />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setRsvpStatus("ATTENDING")} className={`py-2.5 rounded-xl font-bold border cursor-pointer ${rsvpStatus === "ATTENDING" ? "bg-[#30EAF2] text-[#0B0914] border-[#30EAF2]" : "bg-[#0B0914] border-[#D9DBE7]/25"}`}>
                  {isAr ? "سأحضر" : "Attending"}
                </button>
                <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`py-2.5 rounded-xl font-bold border cursor-pointer ${rsvpStatus === "DECLINED" ? "bg-[#FF459D] text-white border-[#FF459D]" : "bg-[#0B0914] border-[#D9DBE7]/25"}`}>
                  {isAr ? "أعتذر" : "Decline"}
                </button>
              </div>
              {rsvpStatus === "ATTENDING" && (
                <div className="flex items-center justify-between">
                  <span>{isAr ? "المرافقون" : "Companions"}</span>
                  <input type="number" min={0} max={15} value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Number(e.target.value) || 0)} className="w-20 rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-2 py-1 text-center" />
                </div>
              )}
              <textarea rows={2} value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} placeholder={isAr ? "ملاحظات اختيارية" : "Optional note"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
              <button type="submit" disabled={!rsvpStatus || !rsvpName.trim()} className="w-full py-2.5 rounded-xl bg-[#8547FF] text-white font-extrabold disabled:opacity-50 cursor-pointer">
                {isAr ? "تأكيد الانضمام" : "Confirm Spot"}
              </button>
              {rsvpDone && (
                <div className="flex items-center gap-2 text-[#30EAF2] font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isAr ? "تم تسجيلك في قائمة ضيوف الاستوديو!" : "You're on the studio guestlist!"}</span>
                </div>
              )}
            </form>
          </section>

          {/* Track 07: Private Birthday Album & Keepsake Box */}
          <section id="ss-track-07" className="space-y-4">
            <PrivateBirthdayAlbum wishes={wishes} onDelete={(id) => setWishes((prev) => prev.filter((x) => x.id !== id))} isAr={isAr} />
            <div className="relative rounded-3xl overflow-hidden border border-[#8547FF]/45 min-h-[280px] flex items-end">
              <img src={SS_IMG.giftBox} alt="Keepsake Vinyl Gift Box" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0914] via-[#0B0914]/45 to-transparent" />
              <div className="relative z-10 w-full p-6 text-center space-y-3">
                <Disc3 className="w-6 h-6 text-[#30EAF2] mx-auto" />
                <h2 className="text-2xl font-extrabold text-[#D9DBE7]">{closingText}</h2>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={() => { setNeedleOn(false); setStage("opening"); }} className="px-4 py-2 rounded-full bg-white/10 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة العرض" : "Replay"}
                  </button>
                  <button type="button" onClick={() => { if (typeof navigator !== "undefined" && navigator.share) void navigator.share({ title: albumTitle, url: window.location.href }).catch(() => {}); }} className="px-4 py-2 rounded-full bg-[#30EAF2] text-[#0B0914] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
                    <Share2 className="w-3.5 h-3.5" /> {isAr ? "مشاركة" : "Share"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Live Editor Drawer */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#120E20] border-s border-[#8547FF]/45 p-5 overflow-y-auto space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#8547FF]/25 pb-3">
              <h3 className="text-lg font-extrabold text-[#30EAF2]">{isAr ? "محرر استوديو النجوم" : "Star Studio Editor"}</h3>
              <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full bg-white/10 cursor-pointer" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>
            <input value={starName} onChange={(e) => setStarName(e.target.value)} placeholder={isAr ? "اسم صاحب المناسبة" : "Star Name"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <input value={albumTitle} onChange={(e) => setAlbumTitle(e.target.value)} placeholder={isAr ? "عنوان الألبوم" : "Album Title"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <input value={ageLabel} onChange={(e) => setAgeLabel(e.target.value)} placeholder={isAr ? "العمر" : "Age"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={hideAge} onChange={(e) => setHideAge(e.target.checked)} />
              <span>{isAr ? "إخفاء العمر" : "Hide Age"}</span>
            </label>
            <input value={hostsName} onChange={(e) => setHostsName(e.target.value)} placeholder={isAr ? "المضيف" : "Host"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <textarea rows={2} value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder={isAr ? "رسالة الدعوة" : "Message"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <input value={venueText} onChange={(e) => setVenueText(e.target.value)} placeholder={isAr ? "الموقع" : "Venue"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <input value={mapUrlState} onChange={(e) => setMapUrlState(e.target.value)} placeholder="Google Maps URL" className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            <div className="grid grid-cols-2 gap-2">
              <input value={eventDateState} onChange={(e) => setEventDateState(e.target.value)} placeholder="ISO Date" className="rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
              <input value={tzState} onChange={(e) => setTzState(e.target.value)} placeholder="Asia/Riyadh" className="rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2" />
            </div>
            <label className="px-3 py-1.5 rounded-xl bg-[#8547FF] text-white font-bold cursor-pointer inline-flex items-center gap-1">
              <Upload className="w-3.5 h-3.5" /> {isAr ? "استبدال الفيديو" : "Replace Video"}
              <input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCustomVideoUrl(URL.createObjectURL(f)); }} className="hidden" />
            </label>
            <div className="space-y-2 border-t border-[#D9DBE7]/15 pt-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={recordingEnabled} onChange={(e) => setRecordingEnabled(e.target.checked)} />
                <span>{isAr ? "تفعيل التسجيل الصوتي" : "Enable Voice Recording"}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={effectsEnabled} onChange={(e) => setEffectsEnabled(e.target.checked)} />
                <span>{isAr ? "تفعيل لوحة المؤثرات البصرية" : "Enable Visual Mixer"}</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
